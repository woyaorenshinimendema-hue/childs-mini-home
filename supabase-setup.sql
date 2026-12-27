-- child’s MINI home · 免登录小屋留言本建表脚本
-- 使用方式：打开 Supabase 项目后台 -> 左侧 SQL Editor -> 新建查询粘贴全部内容 -> 点击 Run

create table if not exists public.guestbook_notes (
  id bigint generated always as identity primary key,
  nickname text not null default '路过的旅人' check (char_length(nickname) <= 24),
  mood text not null default '微风' check (mood in ('微风', '灵感', '抹茶', '晴空', '暖阳')),
  message text not null check (char_length(trim(message)) between 1 and 300),
  likes integer not null default 0 check (likes >= 0),
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

-- 开启行级安全策略（RLS）
alter table public.guestbook_notes enable row level security;

-- 允许匿名访客读取已通过的留言
drop policy if exists "Allow anon read approved notes" on public.guestbook_notes;
create policy "Allow anon read approved notes"
  on public.guestbook_notes
  for select
  to anon
  using (approved = true);

-- 允许匿名访客新增留言（限制长度、初始点赞数为 0、不可伪造审核字段）
drop policy if exists "Allow anon insert notes" on public.guestbook_notes;
create policy "Allow anon insert notes"
  on public.guestbook_notes
  for insert
  to anon
  with check (
    char_length(trim(message)) between 1 and 300
    and char_length(nickname) <= 24
    and mood in ('微风', '灵感', '抹茶', '晴空', '暖阳')
    and likes = 0
    and approved = true
  );

-- 安全的点赞递增函数（匿名访客无法直接修改或删除他人的留言内容）
create or replace function public.increment_note_likes(note_id bigint)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.guestbook_notes
  set likes = likes + 1
  where id = note_id
    and approved = true
  returning likes;
$$;

grant execute on function public.increment_note_likes(bigint) to anon;

-- =========================================================
-- 拍立得相册 · 站长专属云端上传（Auth + Storage + RLS）
-- 访客免登录读取公开照片；仅 app_metadata.role = 'admin' 的站长账号可上传、修改与删除
-- =========================================================

create table if not exists public.album_photos (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  storage_path text not null unique check (char_length(trim(storage_path)) between 1 and 300),
  public_url text not null check (public_url ~ '^https://'),
  caption text not null default '' check (char_length(caption) <= 120),
  photo_date text not null default '' check (char_length(photo_date) <= 24),
  created_at timestamptz not null default now()
);

create index if not exists idx_album_photos_created_at
  on public.album_photos (created_at desc);

create index if not exists idx_album_photos_owner_id
  on public.album_photos (owner_id);

alter table public.album_photos enable row level security;

grant select on public.album_photos to anon, authenticated;
grant insert, update, delete on public.album_photos to authenticated;

drop policy if exists "Public read album photos" on public.album_photos;
create policy "Public read album photos"
  on public.album_photos
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin insert album photos" on public.album_photos;
create policy "Admin insert album photos"
  on public.album_photos
  for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin update album photos" on public.album_photos;
create policy "Admin update album photos"
  on public.album_photos
  for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    (select auth.uid()) = owner_id
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin delete album photos" on public.album_photos;
create policy "Admin delete album photos"
  on public.album_photos
  for delete
  to authenticated
  using (
    (select auth.uid()) = owner_id
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 创建公开存储桶（仅通过公网 URL 读取，不开放匿名列目录，防止触发 0025 提示）
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'album-photos',
  'album-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin select album storage" on storage.objects;
create policy "Admin select album storage"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'album-photos'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin insert album storage" on storage.objects;
create policy "Admin insert album storage"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'album-photos'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin update album storage" on storage.objects;
create policy "Admin update album storage"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'album-photos'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'album-photos'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin delete album storage" on storage.objects;
create policy "Admin delete album storage"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'album-photos'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- =========================================================
-- 小屋此刻（Now）、热可可 / 访客计数、相册分类与留言本屋主回复
-- =========================================================

create table if not exists public.site_state (
  id text primary key check (id = 'home'),
  now_listening text not null default '' check (char_length(now_listening) <= 80),
  now_doing text not null default '' check (char_length(now_doing) <= 120),
  now_mood text not null default '冬日暖灯' check (char_length(now_mood) <= 32),
  cocoa_count integer not null default 0 check (cocoa_count >= 0),
  visitor_count integer not null default 0 check (visitor_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.site_state enable row level security;

grant select on public.site_state to anon, authenticated;
grant update on public.site_state to authenticated;

drop policy if exists "Public read site state" on public.site_state;
create policy "Public read site state"
  on public.site_state
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin update site state" on public.site_state;
create policy "Admin update site state"
  on public.site_state
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (
    id = 'home'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

insert into public.site_state (id, now_listening, now_doing, now_mood, cocoa_count, visitor_count)
values ('home', '《情书》原声 · A Winter Story', '整理拍立得照片墙，听着雪声发呆', '冬日暖灯', 1, 1)
on conflict (id) do nothing;

create or replace function public.increment_site_cocoa()
returns integer
language sql
security definer
set search_path = ''
as $$
  update public.site_state
  set cocoa_count = cocoa_count + 1
  where id = 'home'
  returning cocoa_count;
$$;

create or replace function public.increment_site_visit()
returns integer
language sql
security definer
set search_path = ''
as $$
  update public.site_state
  set visitor_count = visitor_count + 1
  where id = 'home'
  returning visitor_count;
$$;

grant execute on function public.increment_site_cocoa() to anon, authenticated;
grant execute on function public.increment_site_visit() to anon, authenticated;

alter table public.album_photos
  add column if not exists tag text not null default '日常' check (char_length(tag) <= 20);

alter table public.guestbook_notes
  add column if not exists owner_reply text not null default '' check (char_length(owner_reply) <= 300),
  add column if not exists owner_replied_at timestamptz;

grant select, update, delete on public.guestbook_notes to authenticated;

drop policy if exists "Allow anon read approved notes" on public.guestbook_notes;
create policy "Allow anon read approved notes"
  on public.guestbook_notes
  for select
  to anon, authenticated
  using (approved = true);

drop policy if exists "Allow anon insert notes" on public.guestbook_notes;
create policy "Allow anon insert notes"
  on public.guestbook_notes
  for insert
  to anon, authenticated
  with check (
    char_length(trim(message)) between 1 and 300
    and char_length(nickname) <= 24
    and mood in ('微风', '灵感', '抹茶', '晴空', '暖阳')
    and likes = 0
    and approved = true
    and owner_reply = ''
    and owner_replied_at is null
  );

drop policy if exists "Admin update guestbook notes" on public.guestbook_notes;
create policy "Admin update guestbook notes"
  on public.guestbook_notes
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin delete guestbook notes" on public.guestbook_notes;
create policy "Admin delete guestbook notes"
  on public.guestbook_notes
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
