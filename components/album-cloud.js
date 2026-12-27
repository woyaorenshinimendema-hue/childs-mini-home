/**
 * child’s MINI home — 拍立得相册云端上传模块（Supabase Auth + Storage + REST）
 * 访客免登录读取公开照片；仅 app_metadata.role === 'admin' 的站长账号可上传/删除照片。
 */
(() => {
  const DATA = window.MINI_HOME_DATA || {};
  const cfg = DATA.albumCloud || {};

  const supabaseUrl = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
  const supabaseKey = String(cfg.supabaseAnonKey || '').trim();
  const table = String(cfg.table || 'album_photos').trim();
  const bucket = String(cfg.bucket || 'album-photos').trim();
  const maxEdge = Math.max(400, Math.min(3200, Number(cfg.maxEdge) || 1600));
  const jpegQuality = Math.max(0.4, Math.min(0.95, Number(cfg.jpegQuality) || 0.85));

  const SESSION_KEY = 'mini_home_admin_session';
  const DIRECT_MAX_BYTES = 350 * 1024;

  function isEnabled() {
    return /^https:\/\//i.test(supabaseUrl) && supabaseKey.length > 0 && table.length > 0 && bucket.length > 0;
  }

  function formatYM(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatBytes(bytes) {
    const n = Math.max(0, Number(bytes) || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getSession() {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.access_token || !parsed.refresh_token) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota or private-mode failures
    }
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage failures
    }
  }

  function isAdminSession() {
    const s = getSession();
    return Boolean(s && s.role === 'admin' && s.access_token);
  }

  function buildAuthHeaders(token, extra) {
    return Object.assign(
      {
        apikey: supabaseKey,
        Authorization: `Bearer ${token || supabaseKey}`
      },
      extra || {}
    );
  }

  function normalizeRow(row) {
    return {
      src: row.public_url,
      caption: row.caption || '',
      date: row.photo_date || formatYM(row.created_at),
      isCloud: true,
      cloudId: row.id,
      storagePath: row.storage_path
    };
  }

  async function extractErrorMessage(res, fallback) {
    try {
      const data = await res.json();
      if (data && (data.error_description || data.msg || data.message || data.error)) {
        return String(data.error_description || data.msg || data.message || data.error);
      }
    } catch {
      // Ignore JSON parse failures
    }
    return fallback;
  }

  async function revokeTokenBestEffort(token) {
    if (!token) return;
    try {
      await fetch(`${supabaseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: buildAuthHeaders(token)
      });
    } catch {
      // Best-effort sign out
    }
  }

  async function login(email, password) {
    if (!isEnabled()) throw new Error('云端相册尚未配置');
    const cleanEmail = String(email || '').trim();
    const cleanPassword = String(password || '');
    if (!cleanEmail || !cleanPassword) {
      throw new Error('请输入站长邮箱和密码');
    }

    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
    });

    if (!res.ok) {
      const msg = await extractErrorMessage(res, '');
      if (/invalid login/i.test(msg)) {
        throw new Error('邮箱或密码不正确，请重试');
      }
      throw new Error(msg || `登录失败（HTTP ${res.status}）`);
    }

    const data = await res.json();
    const role = data && data.user && data.user.app_metadata ? data.user.app_metadata.role : '';
    if (role !== 'admin') {
      await revokeTokenBestEffort(data && data.access_token);
      clearSession();
      throw new Error('该账号尚未开通站长上传权限');
    }

    const expiresIn = Number(data.expires_in) || 3600;
    const expiresAt = data.expires_at
      ? Number(data.expires_at) * 1000
      : Date.now() + expiresIn * 1000;

    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: expiresAt,
      email: (data.user && data.user.email) || cleanEmail,
      role
    };
    saveSession(session);
    return { email: session.email };
  }

  async function getValidAccessToken() {
    const session = getSession();
    if (!session || session.role !== 'admin') {
      clearSession();
      throw new Error('请先登录站长账号');
    }

    if (session.expires_at && session.expires_at - Date.now() > 60 * 1000) {
      return session.access_token;
    }

    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });

    if (!res.ok) {
      clearSession();
      throw new Error('登录已过期，请重新登录');
    }

    const data = await res.json();
    const role = data && data.user && data.user.app_metadata ? data.user.app_metadata.role : session.role;
    if (role !== 'admin') {
      await revokeTokenBestEffort(data && data.access_token);
      clearSession();
      throw new Error('该账号尚未开通站长上传权限');
    }

    const expiresIn = Number(data.expires_in) || 3600;
    const updated = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || session.refresh_token,
      expires_at: data.expires_at ? Number(data.expires_at) * 1000 : Date.now() + expiresIn * 1000,
      email: (data.user && data.user.email) || session.email,
      role
    };
    saveSession(updated);
    return updated.access_token;
  }

  async function logout() {
    const session = getSession();
    clearSession();
    if (session && session.access_token && isEnabled()) {
      await revokeTokenBestEffort(session.access_token);
    }
  }

  async function fetchPhotos() {
    if (!isEnabled()) return [];
    const url = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}?select=id,storage_path,public_url,caption,photo_date,created_at&order=created_at.desc&limit=200`;
    const res = await fetch(url, { headers: buildAuthHeaders(supabaseKey) });
    if (!res.ok) {
      throw new Error(`加载云端相册失败（HTTP ${res.status}）`);
    }
    const rows = await res.json();
    return Array.isArray(rows) ? rows.map(normalizeRow) : [];
  }

  function loadImageSource(file) {
    if (typeof window.createImageBitmap === 'function') {
      return window.createImageBitmap(file).then((bitmap) => ({
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => {
          if (typeof bitmap.close === 'function') bitmap.close();
        }
      }));
    }

    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          source: img,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          cleanup: () => URL.revokeObjectURL(objectUrl)
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('无法读取该图片文件'));
      };
      img.src = objectUrl;
    });
  }

  async function compressImage(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      throw new Error('请选择图片文件（JPG / PNG / WebP / GIF）');
    }

    const originalSize = Number(file.size) || 0;
    const loaded = await loadImageSource(file);

    try {
      const srcW = loaded.width || 1;
      const srcH = loaded.height || 1;
      const longest = Math.max(srcW, srcH);

      if (
        originalSize <= DIRECT_MAX_BYTES &&
        longest <= maxEdge &&
        (file.type === 'image/jpeg' || file.type === 'image/webp')
      ) {
        return {
          blob: file,
          ext: file.type === 'image/webp' ? 'webp' : 'jpg',
          contentType: file.type,
          originalSize,
          finalSize: originalSize,
          width: srcW,
          height: srcH
        };
      }

      const scale = longest > maxEdge ? maxEdge / longest : 1;
      const targetW = Math.max(1, Math.round(srcW * scale));
      const targetH = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('浏览器不支持图片压缩');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(loaded.source, 0, 0, targetW, targetH);

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('图片压缩失败'));
          },
          'image/jpeg',
          jpegQuality
        );
      });

      return {
        blob,
        ext: 'jpg',
        contentType: 'image/jpeg',
        originalSize,
        finalSize: blob.size,
        width: targetW,
        height: targetH
      };
    } finally {
      loaded.cleanup();
    }
  }

  function buildStoragePath(ext) {
    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rand = Math.random().toString(36).slice(2, 8);
    return `${ym}/${Date.now()}-${rand}.${ext}`;
  }

  function encodeStoragePath(storagePath) {
    return storagePath.split('/').map(encodeURIComponent).join('/');
  }

  async function deleteStorageObjectBestEffort(storagePath, accessToken) {
    if (!storagePath) return;
    try {
      await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeStoragePath(storagePath)}`, {
        method: 'DELETE',
        headers: buildAuthHeaders(accessToken)
      });
    } catch {
      // Best-effort cleanup
    }
  }

  async function uploadPhoto(file, options) {
    if (!isEnabled()) throw new Error('云端相册尚未配置');
    const opts = options || {};
    const accessToken = await getValidAccessToken();
    const compressed = await compressImage(file);

    const storagePath = buildStoragePath(compressed.ext);
    const encodedPath = encodeStoragePath(storagePath);
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;

    const uploadRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: buildAuthHeaders(accessToken, {
        'Content-Type': compressed.contentType,
        'cache-control': '31536000',
        'x-upsert': 'false'
      }),
      body: compressed.blob
    });

    if (!uploadRes.ok) {
      const msg = await extractErrorMessage(uploadRes, '');
      throw new Error(msg || `图片上传失败（HTTP ${uploadRes.status}）`);
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
    const trimmedCaption = String(opts.caption || '').trim().slice(0, 120);
    const trimmedDate = String(opts.photoDate || formatYM()).trim().slice(0, 24);

    const insertRes = await fetch(`${supabaseUrl}/rest/v1/${encodeURIComponent(table)}`, {
      method: 'POST',
      headers: buildAuthHeaders(accessToken, {
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      }),
      body: JSON.stringify({
        storage_path: storagePath,
        public_url: publicUrl,
        caption: trimmedCaption,
        photo_date: trimmedDate
      })
    });

    if (!insertRes.ok) {
      await deleteStorageObjectBestEffort(storagePath, accessToken);
      const msg = await extractErrorMessage(insertRes, '');
      throw new Error(msg || `保存照片信息失败（HTTP ${insertRes.status}）`);
    }

    const rows = await insertRes.json();
    const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
    const mapped = row
      ? normalizeRow(row)
      : {
          src: publicUrl,
          caption: trimmedCaption,
          date: trimmedDate,
          isCloud: true,
          cloudId: null,
          storagePath
        };

    return Object.assign(mapped, {
      originalSize: compressed.originalSize,
      finalSize: compressed.finalSize
    });
  }

  async function deletePhoto(photo) {
    if (!isEnabled()) throw new Error('云端相册尚未配置');
    if (!photo || !photo.isCloud || photo.cloudId === undefined || photo.cloudId === null) {
      throw new Error('只有云端上传的照片支持在此删除');
    }

    const accessToken = await getValidAccessToken();
    const delRes = await fetch(`${supabaseUrl}/rest/v1/${encodeURIComponent(table)}?id=eq.${encodeURIComponent(photo.cloudId)}`, {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken)
    });

    if (!delRes.ok) {
      const msg = await extractErrorMessage(delRes, '');
      throw new Error(msg || `删除照片失败（HTTP ${delRes.status}）`);
    }

    if (photo.storagePath) {
      await deleteStorageObjectBestEffort(photo.storagePath, accessToken);
    }
    return true;
  }

  window.MINI_HOME_ALBUM = {
    isEnabled,
    getSession,
    clearSession,
    isAdminSession,
    login,
    logout,
    getValidAccessToken,
    fetchPhotos,
    compressImage,
    uploadPhoto,
    deletePhoto,
    formatBytes,
    formatYM
  };
})();
