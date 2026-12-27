(() => {
  const DATA = window.MINI_HOME_DATA;
  if (!DATA) return;

  const { site, works } = DATA;

  const TYPE_META = {
    all: { label: '全部', dotClass: 'dot-all', badgeClass: '' },
    article: { label: '图文', dotClass: 'dot-article', badgeClass: 'type-article', cta: '翻阅图文' },
    video: { label: '视频', dotClass: 'dot-video', badgeClass: 'type-video', cta: '放映短片' },
    tool: { label: '工具', dotClass: 'dot-tool', badgeClass: 'type-tool', cta: '立即体验' }
  };

  let activeFilter = 'all';
  let searchQuery = '';
  let cleanupModalEffect = null;

  // Header, Hero & About population
  document.title = `${site.title} · 个人 AI 作品小屋`;
  document.getElementById('headerTitle').textContent = site.title;
  document.getElementById('heroTitle').textContent = site.title;
  document.getElementById('heroSubtitle').textContent = site.subtitle;
  document.getElementById('heroGreeting').textContent = site.greeting;
  document.getElementById('aboutTitle').textContent = site.aboutTitle;
  document.getElementById('aboutText').textContent = site.aboutText;
  const ownerBadgeEl = document.getElementById('ownerBadge');
  if (ownerBadgeEl) ownerBadgeEl.textContent = `Curated by ${site.owner} · ${site.year}`;
  document.getElementById('footerCopy').textContent = `© ${site.year} ${site.title} · Made gently with AI`;

  const ghLink = document.getElementById('githubLink');
  if (ghLink && site.githubUrl && site.githubUrl.trim()) {
    ghLink.href = site.githubUrl.trim();
    ghLink.hidden = false;
  }

  const statsRow = document.getElementById('statsRow');
  const filterGroup = document.getElementById('filterGroup');
  const worksGrid = document.getElementById('worksGrid');
  const emptyState = document.getElementById('emptyState');
  const searchInput = document.getElementById('searchInput');
  const clearFilterBtn = document.getElementById('clearFilterBtn');

  const workModal = document.getElementById('workModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBadge = document.getElementById('modalBadge');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function getCounts() {
    const counts = { all: works.length, article: 0, video: 0, tool: 0 };
    works.forEach((w) => {
      if (counts[w.type] !== undefined) counts[w.type]++;
    });
    return counts;
  }

  function renderStatsAndFilters() {
    const counts = getCounts();
    statsRow.innerHTML = '';
    ['all', 'article', 'video', 'tool'].forEach((key) => {
      const pill = document.createElement('span');
      pill.className = 'stat-pill';
      const dot = document.createElement('span');
      dot.className = `dot ${TYPE_META[key].dotClass}`;
      const label = document.createTextNode(key === 'all' ? '共收录 ' : `${TYPE_META[key].label} `);
      const num = document.createElement('strong');
      num.textContent = String(counts[key]);
      const unit = document.createTextNode(key === 'all' ? ' 件作品' : ' 件');
      pill.append(dot, label, num, unit);
      statsRow.appendChild(pill);
    });

    filterGroup.innerHTML = '';
    ['all', 'article', 'video', 'tool'].forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.setAttribute('aria-selected', String(activeFilter === key));
      btn.className = 'filter-btn' + (activeFilter === key ? ' active' : '');
      btn.append(document.createTextNode(TYPE_META[key].label));
      const cnt = document.createElement('span');
      cnt.className = 'filter-count';
      cnt.textContent = String(counts[key]);
      btn.append(cnt);
      btn.addEventListener('click', () => {
        activeFilter = key;
        renderStatsAndFilters();
        renderWorks();
      });
      filterGroup.appendChild(btn);
    });
  }

  function matchesFilter(work) {
    if (activeFilter !== 'all' && work.type !== activeFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      work.title,
      work.summary,
      work.no,
      ...(work.tags || []),
      ...(work.aiTools || [])
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  }

  function renderWorks() {
    const filtered = works.filter(matchesFilter);
    worksGrid.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;

    filtered.forEach((work) => {
      const meta = TYPE_META[work.type] || TYPE_META.article;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'work-card';
      card.addEventListener('click', () => openWorkModal(work));

      const media = document.createElement('div');
      media.className = 'card-media';
      const img = document.createElement('img');
      img.src = work.cover;
      img.alt = work.title;
      img.loading = 'lazy';
      media.appendChild(img);

      if (work.no) {
        const noEl = document.createElement('span');
        noEl.className = 'card-no';
        noEl.textContent = work.no;
        media.appendChild(noEl);
      }

      const badge = document.createElement('span');
      badge.className = `type-badge ${meta.badgeClass}`;
      badge.textContent = meta.label;
      media.appendChild(badge);

      const body = document.createElement('div');
      body.className = 'card-body';

      const head = document.createElement('div');
      head.className = 'card-head';
      const title = document.createElement('h3');
      title.className = 'card-title';
      title.textContent = work.title;
      const date = document.createElement('span');
      date.className = 'card-date';
      date.textContent = work.date || '';
      head.append(title, date);

      const summary = document.createElement('p');
      summary.className = 'card-summary';
      summary.textContent = work.summary || '';

      const footer = document.createElement('div');
      footer.className = 'card-footer';
      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'tag-list';
      (work.tags || []).slice(0, 3).forEach((t) => {
        const chip = document.createElement('span');
        chip.className = 'tag-chip';
        chip.textContent = t;
        tagsWrap.appendChild(chip);
      });
      const arrow = document.createElement('span');
      arrow.className = 'card-arrow';
      const ctaLabel = work.layout === 'polaroid' ? '翻看相册' : meta.cta;
      arrow.textContent = `${ctaLabel} →`;
      footer.append(tagsWrap, arrow);

      body.append(head, summary, footer);
      card.append(media, body);
      worksGrid.appendChild(card);
    });
  }

  function createNotesCard(work) {
    const card = document.createElement('div');
    card.className = 'notes-card';
    if (work.notes) {
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = work.notes;
      card.appendChild(p);
    }
    const meta = document.createElement('div');
    meta.className = 'notes-meta';
    (work.aiTools || []).forEach((tool) => {
      const pill = document.createElement('span');
      pill.className = 'ai-pill';
      pill.textContent = `AI · ${tool}`;
      meta.appendChild(pill);
    });
    if (work.date) {
      const d = document.createElement('span');
      d.className = 'ai-pill';
      d.textContent = `归档 · ${work.date}`;
      meta.appendChild(d);
    }
    card.appendChild(meta);
    return card;
  }

  function buildToolContent(work) {
    const frag = document.createDocumentFragment();

    const bar = document.createElement('div');
    bar.className = 'tool-toolbar';
    const desc = document.createElement('span');
    desc.style.fontSize = '13.5px';
    desc.style.color = 'var(--ink-soft)';
    desc.textContent = work.summary || '';
    const link = document.createElement('a');
    link.className = 'open-new-btn';
    link.href = work.toolUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '新窗口全屏打开 ↗';
    bar.append(desc, link);

    const frameWrap = document.createElement('div');
    frameWrap.className = 'tool-frame-wrap';
    const iframe = document.createElement('iframe');
    iframe.className = 'tool-frame';
    iframe.src = work.toolUrl;
    iframe.title = work.title;
    frameWrap.appendChild(iframe);

    frag.append(bar, frameWrap, createNotesCard(work));

    cleanupModalEffect = () => {
      iframe.src = 'about:blank';
    };
    return frag;
  }

  function buildPolaroidContent(work) {
    const frag = document.createDocumentFragment();
    const albumCloud = window.MINI_HOME_ALBUM || null;
    const cloudEnabled = Boolean(albumCloud && typeof albumCloud.isEnabled === 'function' && albumCloud.isEnabled());

    const baseGallery = Array.isArray(work.gallery) && work.gallery.length > 0
      ? work.gallery.slice()
      : [{ src: work.cover, caption: work.title, date: work.date || '' }];

    let cloudPhotos = [];
    let mergedGallery = baseGallery.slice();
    let idx = 0;
    let panelOpen = false;
    let isMounted = true;
    let previewUrls = [];
    let selectedFiles = [];

    function revokePreviews() {
      previewUrls.forEach((u) => {
        try { URL.revokeObjectURL(u); } catch { /* ignore */ }
      });
      previewUrls = [];
    }

    cleanupModalEffect = () => {
      isMounted = false;
      revokePreviews();
    };

    function isAdmin() {
      return Boolean(cloudEnabled && albumCloud.isAdminSession());
    }

    function currentMonthStr() {
      if (albumCloud && typeof albumCloud.formatYM === 'function') return albumCloud.formatYM();
      const d = new Date();
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    function rebuildGallery(preferNewest) {
      const prevCurrent = mergedGallery[idx] || null;
      mergedGallery = [...cloudPhotos, ...baseGallery];
      if (mergedGallery.length === 0) {
        mergedGallery = [{ src: work.cover, caption: work.title, date: work.date || '' }];
      }
      if (preferNewest) {
        idx = 0;
      } else if (prevCurrent) {
        const found = mergedGallery.findIndex((item) => (
          item.isCloud && prevCurrent.isCloud
            ? item.cloudId === prevCurrent.cloudId
            : item.src === prevCurrent.src
        ));
        idx = found >= 0 ? found : Math.min(idx, mergedGallery.length - 1);
      } else {
        idx = 0;
      }
    }

    // --- Top bar (photo count + owner upload toggle) ---
    const topBar = document.createElement('div');
    topBar.className = 'polaroid-topbar';

    const statusBadge = document.createElement('span');
    statusBadge.className = 'polaroid-status-badge';
    topBar.appendChild(statusBadge);

    const adminActions = document.createElement('div');
    adminActions.className = 'polaroid-admin-actions';

    const adminToggleBtn = document.createElement('button');
    adminToggleBtn.type = 'button';
    adminToggleBtn.className = 'polaroid-admin-btn';

    const topLogoutBtn = document.createElement('button');
    topLogoutBtn.type = 'button';
    topLogoutBtn.className = 'polaroid-ghost-btn';
    topLogoutBtn.textContent = '退出';

    if (cloudEnabled) {
      adminActions.append(adminToggleBtn, topLogoutBtn);
      topBar.appendChild(adminActions);
    }

    // --- Collapsible owner panel (login or upload) ---
    const adminPanel = document.createElement('div');
    adminPanel.className = 'polaroid-admin-panel';
    adminPanel.hidden = true;

    // --- Main Polaroid stage ---
    const stage = document.createElement('div');
    stage.className = 'polaroid-stage';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'gallery-nav gallery-prev';
    prevBtn.setAttribute('aria-label', '上一张照片');
    prevBtn.textContent = '‹';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'gallery-nav gallery-next';
    nextBtn.setAttribute('aria-label', '下一张照片');
    nextBtn.textContent = '›';

    const frame = document.createElement('figure');
    frame.className = 'polaroid-frame';

    const photoWrap = document.createElement('div');
    photoWrap.className = 'polaroid-photo-wrap';
    const mainImg = document.createElement('img');
    photoWrap.appendChild(mainImg);

    const chin = document.createElement('figcaption');
    chin.className = 'polaroid-chin';
    const capText = document.createElement('span');
    capText.className = 'polaroid-caption';

    const chinRight = document.createElement('div');
    chinRight.className = 'polaroid-chin-right';
    const capMeta = document.createElement('span');
    capMeta.className = 'polaroid-meta';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'polaroid-delete-btn';
    deleteBtn.textContent = '删除';
    deleteBtn.hidden = true;

    chinRight.append(capMeta, deleteBtn);
    chin.append(capText, chinRight);
    frame.append(photoWrap, chin);

    stage.append(prevBtn, frame, nextBtn);

    const grid = document.createElement('div');
    grid.className = 'polaroid-grid';
    let tileBtns = [];

    function syncTopBar() {
      const cloudCount = cloudPhotos.length;
      statusBadge.textContent = cloudCount > 0
        ? `共 ${mergedGallery.length} 张照片（含 ${cloudCount} 张云端新图）`
        : `共 ${mergedGallery.length} 张照片`;

      if (!cloudEnabled) return;
      const loggedIn = isAdmin();
      adminToggleBtn.textContent = loggedIn ? '📷 上传照片' : '📷 站长上传';
      adminToggleBtn.classList.toggle('is-active', panelOpen);
      topLogoutBtn.hidden = !loggedIn;
    }

    function setSlide(nextIdx) {
      if (mergedGallery.length === 0) return;
      idx = (nextIdx + mergedGallery.length) % mergedGallery.length;
      const item = mergedGallery[idx];
      mainImg.src = item.src;
      mainImg.alt = item.caption || work.title;
      capText.textContent = item.caption || '（未填配文）';
      const dateStr = item.date || work.date || '';
      capMeta.textContent = dateStr
        ? `${dateStr} · ${idx + 1} / ${mergedGallery.length}`
        : `${idx + 1} / ${mergedGallery.length}`;
      deleteBtn.hidden = !(isAdmin() && item.isCloud && item.cloudId !== null && item.cloudId !== undefined);
      tileBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    }

    function renderWall() {
      const hasMultiple = mergedGallery.length > 1;
      prevBtn.hidden = !hasMultiple;
      nextBtn.hidden = !hasMultiple;

      grid.innerHTML = '';
      grid.hidden = !hasMultiple;

      if (hasMultiple) {
        tileBtns = mergedGallery.map((item, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'polaroid-tile' + (i === idx ? ' active' : '');
          btn.setAttribute('aria-label', `查看照片 ${i + 1}：${item.caption || work.title}`);

          const imgWrap = document.createElement('span');
          imgWrap.className = 'polaroid-tile-photo';
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.caption || `${work.title} ${i + 1}`;
          img.loading = 'lazy';
          imgWrap.appendChild(img);

          if (item.isCloud) {
            const cloudTag = document.createElement('span');
            cloudTag.className = 'polaroid-cloud-tag';
            cloudTag.textContent = '云端';
            imgWrap.appendChild(cloudTag);
          }

          const label = document.createElement('span');
          label.className = 'polaroid-tile-caption';
          label.textContent = item.caption || `照片 ${i + 1}`;

          btn.append(imgWrap, label);
          btn.addEventListener('click', () => {
            setSlide(i);
            stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
          grid.appendChild(btn);
          return btn;
        });
      } else {
        tileBtns = [];
      }

      setSlide(idx);
      syncTopBar();
    }

    function renderAdminPanel() {
      revokePreviews();
      selectedFiles = [];
      adminPanel.innerHTML = '';
      adminPanel.hidden = !panelOpen || !cloudEnabled;
      syncTopBar();
      if (adminPanel.hidden) return;

      if (!isAdmin()) {
        // --- Login view ---
        const tip = document.createElement('p');
        tip.className = 'polaroid-panel-tip';
        tip.textContent = '仅站长登录后可上传或删除照片，访客无需登录即可浏览整面相册。';

        const form = document.createElement('form');
        form.className = 'polaroid-login-row';
        form.noValidate = true;

        const emailInput = document.createElement('input');
        emailInput.type = 'email';
        emailInput.className = 'polaroid-input';
        emailInput.placeholder = '站长邮箱';
        emailInput.autocomplete = 'username';
        emailInput.setAttribute('aria-label', '站长邮箱');
        emailInput.required = true;

        const pwdInput = document.createElement('input');
        pwdInput.type = 'password';
        pwdInput.className = 'polaroid-input';
        pwdInput.placeholder = '站长密码';
        pwdInput.autocomplete = 'current-password';
        pwdInput.setAttribute('aria-label', '站长密码');
        pwdInput.required = true;

        const loginBtn = document.createElement('button');
        loginBtn.type = 'submit';
        loginBtn.className = 'polaroid-primary-btn';
        loginBtn.textContent = '登录站长账号';

        form.append(emailInput, pwdInput, loginBtn);

        const msgEl = document.createElement('p');
        msgEl.className = 'polaroid-upload-status';
        msgEl.setAttribute('role', 'status');
        msgEl.setAttribute('aria-live', 'polite');

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          loginBtn.disabled = true;
          msgEl.className = 'polaroid-upload-status';
          msgEl.textContent = '正在验证站长账号…';
          try {
            await albumCloud.login(emailInput.value, pwdInput.value);
            if (!isMounted) return;
            renderAdminPanel();
            setSlide(idx);
          } catch (err) {
            if (!isMounted) return;
            msgEl.className = 'polaroid-upload-status is-err';
            msgEl.textContent = (err && err.message) || '登录失败，请重试';
          } finally {
            loginBtn.disabled = false;
          }
        });

        adminPanel.append(tip, form, msgEl);
        return;
      }

      // --- Logged-in upload view ---
      const session = albumCloud.getSession();
      const head = document.createElement('div');
      head.className = 'polaroid-panel-head';

      const who = document.createElement('span');
      who.className = 'polaroid-panel-tip';
      who.textContent = `已登录站长：${(session && session.email) || 'admin'}`;

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'polaroid-ghost-btn';
      logoutBtn.textContent = '退出登录';
      logoutBtn.addEventListener('click', async () => {
        await albumCloud.logout();
        if (!isMounted) return;
        renderAdminPanel();
        setSlide(idx);
      });

      head.append(who, logoutBtn);

      const dropzone = document.createElement('div');
      dropzone.className = 'polaroid-dropzone';
      dropzone.setAttribute('role', 'button');
      dropzone.setAttribute('tabindex', '0');
      dropzone.setAttribute('aria-label', '选择或拖拽图片到此处上传');

      const dropText = document.createElement('span');
      dropText.className = 'polaroid-dropzone-text';
      dropText.textContent = '点击这里选照片，或直接把图片拖进来（支持多选，自动压缩）';
      dropzone.appendChild(dropText);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.multiple = true;
      fileInput.hidden = true;

      const previewStrip = document.createElement('div');
      previewStrip.className = 'polaroid-preview-strip';
      previewStrip.hidden = true;

      const metaRow = document.createElement('div');
      metaRow.className = 'polaroid-upload-row';

      const captionInput = document.createElement('input');
      captionInput.type = 'text';
      captionInput.className = 'polaroid-input';
      captionInput.maxLength = 120;
      captionInput.placeholder = '可选：给这组照片写一句配文（最多 120 字）';
      captionInput.setAttribute('aria-label', '照片配文');

      const dateInput = document.createElement('input');
      dateInput.type = 'text';
      dateInput.className = 'polaroid-input polaroid-date-input';
      dateInput.maxLength = 24;
      dateInput.value = currentMonthStr();
      dateInput.placeholder = '2026.12';
      dateInput.setAttribute('aria-label', '拍摄日期');

      const uploadBtn = document.createElement('button');
      uploadBtn.type = 'button';
      uploadBtn.className = 'polaroid-primary-btn';
      uploadBtn.textContent = '上传到相册';
      uploadBtn.disabled = true;

      metaRow.append(captionInput, dateInput, uploadBtn);

      const statusEl = document.createElement('p');
      statusEl.className = 'polaroid-upload-status';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');

      function updateSelection(fileList) {
        revokePreviews();
        selectedFiles = Array.from(fileList || []).filter((f) => f && f.type && f.type.startsWith('image/'));
        previewStrip.innerHTML = '';

        if (selectedFiles.length === 0) {
          previewStrip.hidden = true;
          uploadBtn.disabled = true;
          dropText.textContent = '点击这里选照片，或直接把图片拖进来（支持多选，自动压缩）';
          return;
        }

        const totalBytes = selectedFiles.reduce((sum, f) => sum + (Number(f.size) || 0), 0);
        const totalLabel = albumCloud.formatBytes ? albumCloud.formatBytes(totalBytes) : `${Math.round(totalBytes / 1024)} KB`;
        dropText.textContent = `已选择 ${selectedFiles.length} 张照片（原图共 ${totalLabel}，上传前自动压缩）`;
        uploadBtn.disabled = false;
        previewStrip.hidden = false;

        selectedFiles.slice(0, 8).forEach((file) => {
          const item = document.createElement('div');
          item.className = 'polaroid-preview-item';
          const thumb = document.createElement('img');
          const url = URL.createObjectURL(file);
          previewUrls.push(url);
          thumb.src = url;
          thumb.alt = file.name;
          item.appendChild(thumb);
          previewStrip.appendChild(item);
        });

        if (selectedFiles.length > 8) {
          const more = document.createElement('div');
          more.className = 'polaroid-preview-more';
          more.textContent = `+${selectedFiles.length - 8}`;
          previewStrip.appendChild(more);
        }
      }

      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener('change', () => updateSelection(fileInput.files));

      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove('is-dragover');
        });
      });
      dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files) {
          updateSelection(e.dataTransfer.files);
        }
      });

      uploadBtn.addEventListener('click', async () => {
        if (selectedFiles.length === 0) return;
        uploadBtn.disabled = true;
        dropzone.style.pointerEvents = 'none';
        const captionBase = captionInput.value.trim();
        const photoDate = dateInput.value.trim() || currentMonthStr();
        const total = selectedFiles.length;
        const added = [];
        let failedCount = 0;
        let lastErrMsg = '';

        for (let i = 0; i < total; i++) {
          if (!isMounted) break;
          statusEl.className = 'polaroid-upload-status';
          statusEl.textContent = `正在压缩并上传第 ${i + 1} / ${total} 张…`;
          try {
            const uploaded = await albumCloud.uploadPhoto(selectedFiles[i], {
              caption: captionBase,
              photoDate
            });
            added.push(uploaded);
          } catch (err) {
            failedCount++;
            lastErrMsg = (err && err.message) || '上传失败';
            if (/请先登录|登录已过期|站长上传权限/.test(lastErrMsg)) break;
          }
        }

        if (!isMounted) return;
        dropzone.style.pointerEvents = '';

        if (added.length > 0) {
          cloudPhotos = [...added.reverse(), ...cloudPhotos];
          rebuildGallery(true);
          renderWall();
          captionInput.value = '';
          fileInput.value = '';
          updateSelection([]);
        } else {
          uploadBtn.disabled = selectedFiles.length === 0;
        }

        if (failedCount === 0 && added.length > 0) {
          const origSum = added.reduce((s, p) => s + (p.originalSize || 0), 0);
          const finalSum = added.reduce((s, p) => s + (p.finalSize || 0), 0);
          const sizeNote = origSum > 0 && finalSum < origSum
            ? `（${albumCloud.formatBytes(origSum)} → ${albumCloud.formatBytes(finalSum)}）`
            : '';
          statusEl.className = 'polaroid-upload-status is-ok';
          statusEl.textContent = `上传成功！新增 ${added.length} 张照片${sizeNote}，全网已同步可见。`;
        } else if (added.length > 0) {
          statusEl.className = 'polaroid-upload-status is-err';
          statusEl.textContent = `已上传 ${added.length} 张，${failedCount} 张失败：${lastErrMsg}`;
        } else {
          statusEl.className = 'polaroid-upload-status is-err';
          statusEl.textContent = `上传失败：${lastErrMsg || '请稍后重试'}`;
          if (!isAdmin()) {
            renderAdminPanel();
            setSlide(idx);
          }
        }
      });

      adminPanel.append(head, fileInput, dropzone, previewStrip, metaRow, statusEl);
    }

    prevBtn.addEventListener('click', () => setSlide(idx - 1));
    nextBtn.addEventListener('click', () => setSlide(idx + 1));

    adminToggleBtn.addEventListener('click', () => {
      panelOpen = !panelOpen;
      renderAdminPanel();
    });

    topLogoutBtn.addEventListener('click', async () => {
      await albumCloud.logout();
      if (!isMounted) return;
      renderAdminPanel();
      setSlide(idx);
    });

    deleteBtn.addEventListener('click', async () => {
      const target = mergedGallery[idx];
      if (!target || !target.isCloud || !isAdmin()) return;
      const ok = window.confirm('确定要从云端相册删除这张照片吗？删除后无法恢复。');
      if (!ok) return;
      deleteBtn.disabled = true;
      try {
        await albumCloud.deletePhoto(target);
        if (!isMounted) return;
        cloudPhotos = cloudPhotos.filter((p) => p.cloudId !== target.cloudId);
        rebuildGallery(false);
        renderWall();
      } catch (err) {
        if (!isMounted) return;
        window.alert((err && err.message) || '删除失败，请稍后重试');
      } finally {
        deleteBtn.disabled = false;
      }
    });

    frag.append(topBar, adminPanel, stage, grid, createNotesCard(work));
    renderWall();

    // Asynchronously load cloud-uploaded photos and prepend them above static photos
    if (cloudEnabled) {
      albumCloud.fetchPhotos()
        .then((rows) => {
          if (!isMounted || !Array.isArray(rows) || rows.length === 0) return;
          cloudPhotos = rows;
          rebuildGallery(true);
          renderWall();
        })
        .catch(() => {
          // Silently fall back to static local gallery if cloud request fails
        });
    }

    return frag;
  }

  function buildArticleContent(work) {
    if (work.layout === 'polaroid') {
      return buildPolaroidContent(work);
    }
    const frag = document.createDocumentFragment();
    const gallery = Array.isArray(work.gallery) && work.gallery.length > 0
      ? work.gallery
      : [{ src: work.cover, caption: work.title }];

    let idx = 0;

    const stage = document.createElement('div');
    stage.className = 'gallery-stage';
    const mainImg = document.createElement('img');
    mainImg.src = gallery[0].src;
    mainImg.alt = gallery[0].caption || work.title;
    stage.appendChild(mainImg);

    const captionEl = document.createElement('p');
    captionEl.className = 'gallery-caption';
    captionEl.textContent = gallery[0].caption || '';

    let thumbBtns = [];

    function setSlide(nextIdx) {
      idx = (nextIdx + gallery.length) % gallery.length;
      mainImg.src = gallery[idx].src;
      mainImg.alt = gallery[idx].caption || work.title;
      captionEl.textContent = gallery[idx].caption || '';
      thumbBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    }

    if (gallery.length > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'gallery-nav gallery-prev';
      prevBtn.setAttribute('aria-label', '上一张');
      prevBtn.textContent = '‹';
      prevBtn.addEventListener('click', () => setSlide(idx - 1));

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'gallery-nav gallery-next';
      nextBtn.setAttribute('aria-label', '下一张');
      nextBtn.textContent = '›';
      nextBtn.addEventListener('click', () => setSlide(idx + 1));

      stage.append(prevBtn, nextBtn);
    }

    frag.append(stage, captionEl);

    if (gallery.length > 1) {
      const strip = document.createElement('div');
      strip.className = 'thumb-strip';
      thumbBtns = gallery.map((item, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'thumb-btn' + (i === 0 ? ' active' : '');
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.caption || `${work.title} ${i + 1}`;
        btn.appendChild(img);
        btn.addEventListener('click', () => setSlide(i));
        strip.appendChild(btn);
        return btn;
      });
      frag.appendChild(strip);
    }

    if (Array.isArray(work.paragraphs) && work.paragraphs.length > 0) {
      const prose = document.createElement('div');
      prose.className = 'prose-block';
      work.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        prose.appendChild(p);
      });
      frag.appendChild(prose);
    }

    if (work.prompt) {
      const promptCard = document.createElement('div');
      promptCard.className = 'prompt-card';
      const label = document.createElement('div');
      label.className = 'prompt-label';
      label.textContent = 'PROMPT · 创作提示词示例';
      const text = document.createElement('p');
      text.className = 'prompt-text';
      text.textContent = work.prompt;
      promptCard.append(label, text);
      frag.appendChild(promptCard);
    }

    frag.appendChild(createNotesCard(work));
    return frag;
  }

  function startWindchimeDemo(canvas) {
    const ctx = canvas.getContext('2d');
    const W = 960;
    const H = 540;
    canvas.width = W;
    canvas.height = H;

    let playing = true;
    let rafId = null;
    let t = 0;
    let last = performance.now();

    const breeze = Array.from({ length: 14 }, (_, i) => ({
      x: (i * 110) % W,
      y: 90 + (i * 37) % 340,
      len: 70 + (i % 4) * 35,
      sp: 45 + (i % 5) * 14,
      op: 0.25 + (i % 3) * 0.14
    }));

    const clouds = [
      { x: 180, y: 390, s: 1.0, sp: 10 },
      { x: 540, y: 410, s: 1.25, sp: 7 },
      { x: 840, y: 376, s: 0.9, sp: 12 }
    ];

    function drawFrame(dt) {
      if (playing) t += dt;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#7AA0B8');
      sky.addColorStop(0.56, '#C2D9E5');
      sky.addColorStop(1, '#FAF6F0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft warm sun glow
      const sun = ctx.createRadialGradient(780, 96, 18, 780, 96, 220);
      sun.addColorStop(0, 'rgba(255, 252, 240, 0.72)');
      sun.addColorStop(1, 'rgba(255, 252, 240, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);

      // Drifting cumulus clouds
      clouds.forEach((c) => {
        if (playing) {
          c.x += c.sp * dt;
          if (c.x - 160 > W) c.x = -160;
        }
        ctx.fillStyle = 'rgba(255, 253, 249, 0.85)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 58 * c.s, 0, Math.PI * 2);
        ctx.arc(c.x + 58 * c.s, c.y - 18 * c.s, 66 * c.s, 0, Math.PI * 2);
        ctx.arc(c.x + 122 * c.s, c.y + 4 * c.s, 52 * c.s, 0, Math.PI * 2);
        ctx.arc(c.x - 54 * c.s, c.y + 16 * c.s, 44 * c.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Lower misty hill line
      ctx.fillStyle = 'rgba(250, 246, 240, 0.94)';
      ctx.fillRect(0, 424, W, 116);

      // Breeze streaks
      ctx.lineCap = 'round';
      breeze.forEach((b) => {
        if (playing) {
          b.x += b.sp * dt;
          if (b.x - b.len > W) b.x = -b.len;
        }
        ctx.strokeStyle = `rgba(255, 253, 249, ${b.op})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + Math.sin(t * 1.4 + b.y) * 5);
        ctx.quadraticCurveTo(
          b.x + b.len * 0.5,
          b.y - 8 + Math.sin(t * 1.8 + b.y) * 6,
          b.x + b.len,
          b.y + Math.sin(t * 1.4 + b.y) * 5
        );
        ctx.stroke();
      });

      // Wooden eave
      ctx.fillStyle = '#D2B48C';
      ctx.fillRect(0, 0, W, 28);
      ctx.fillStyle = 'rgba(155, 122, 82, 0.35)';
      ctx.fillRect(0, 28, W, 8);

      // Swaying glass wind chime (furin)
      const sway = Math.sin(t * 2.1) * 0.08 + Math.sin(t * 3.7) * 0.03;
      const slipSway = Math.sin(t * 2.1 - 0.65) * 0.19 + Math.sin(t * 4.3) * 0.06;

      ctx.save();
      ctx.translate(W / 2, 32);
      ctx.rotate(sway);

      // Hanging string
      ctx.strokeStyle = 'rgba(55, 51, 46, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 62);
      ctx.stroke();

      // Glass bell
      const bell = ctx.createRadialGradient(-22, 102, 8, 0, 122, 74);
      bell.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      bell.addColorStop(0.55, 'rgba(220, 236, 245, 0.52)');
      bell.addColorStop(1, 'rgba(124, 161, 184, 0.3)');
      ctx.fillStyle = bell;
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 124, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Painted petals inside glass
      ctx.fillStyle = 'rgba(217, 140, 108, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-18, 134, 18, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(111, 146, 123, 0.55)';
      ctx.beginPath();
      ctx.arc(20, 118, 9, 0, Math.PI * 2);
      ctx.fill();

      // Shine arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 124, 46, Math.PI * 1.15, Math.PI * 1.48);
      ctx.stroke();

      // Clapper cord & wooden bead
      ctx.strokeStyle = 'rgba(55, 51, 46, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 142);
      ctx.lineTo(0, 214);
      ctx.stroke();
      ctx.fillStyle = '#E8C99B';
      ctx.beginPath();
      ctx.arc(0, 182, 6, 0, Math.PI * 2);
      ctx.fill();

      // Swaying tanzaku paper slip
      ctx.save();
      ctx.translate(0, 214);
      ctx.rotate(slipSway);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = '#E5DCD0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-24, 0, 48, 152, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(111, 146, 123, 0.28)';
      ctx.fillRect(-24, 118, 48, 34);
      ctx.strokeStyle = 'rgba(212, 133, 102, 0.72)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, 98);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.restore();

      // Expanding gentle chime pulse
      const phase = (t % 3.2) / 3.2;
      ctx.strokeStyle = `rgba(255, 253, 249, ${(1 - phase) * 0.52})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, 156, 66 + phase * 110, 0, Math.PI * 2);
      ctx.stroke();

      // Minimal corner caption
      ctx.fillStyle = 'rgba(55, 51, 46, 0.62)';
      ctx.font = '500 18px "Songti SC", Georgia, serif';
      ctx.fillText('DEMO · 微风与风铃（动态占位短片）', 34, H - 30);
    }

    function loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
      toggle() {
        playing = !playing;
        return playing;
      },
      destroy() {
        if (rafId !== null) cancelAnimationFrame(rafId);
      }
    };
  }

  function buildVideoContent(work) {
    const frag = document.createDocumentFragment();
    const box = document.createElement('div');
    box.className = 'video-box';

    if (work.embedUrl && work.embedUrl.trim()) {
      const iframe = document.createElement('iframe');
      iframe.src = work.embedUrl.trim();
      iframe.title = work.title;
      iframe.allowFullscreen = true;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      box.appendChild(iframe);
      frag.appendChild(box);
      cleanupModalEffect = () => {
        iframe.src = 'about:blank';
      };
    } else if (work.videoSrc && work.videoSrc.trim()) {
      const video = document.createElement('video');
      video.src = work.videoSrc.trim();
      video.poster = work.cover;
      video.controls = true;
      video.playsInline = true;
      box.appendChild(video);
      frag.appendChild(box);
      cleanupModalEffect = () => {
        video.pause();
        video.removeAttribute('src');
      };
    } else {
      const canvas = document.createElement('canvas');
      box.appendChild(canvas);
      frag.appendChild(box);

      const controls = document.createElement('div');
      controls.className = 'demo-controls';
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'demo-play-btn';
      playBtn.textContent = '暂停演示';
      const tip = document.createElement('span');
      tip.className = 'demo-tip';
      tip.textContent = '在 data/works.js 填入 B站 embedUrl 或本地 videoSrc 即可替换为你的真实短片';
      controls.append(playBtn, tip);
      frag.appendChild(controls);

      const demo = startWindchimeDemo(canvas);
      playBtn.addEventListener('click', () => {
        const isPlaying = demo.toggle();
        playBtn.textContent = isPlaying ? '暂停演示' : '继续播放';
      });
      cleanupModalEffect = () => demo.destroy();
    }

    frag.appendChild(createNotesCard(work));
    return frag;
  }

  function openWorkModal(work) {
    if (cleanupModalEffect) {
      cleanupModalEffect();
      cleanupModalEffect = null;
    }

    const meta = TYPE_META[work.type] || TYPE_META.article;
    modalTitle.textContent = work.title;
    modalBadge.className = `type-badge ${meta.badgeClass}`;
    modalBadge.textContent = `${work.no ? work.no + ' · ' : ''}${meta.label}`;
    modalBody.innerHTML = '';

    if (work.type === 'tool') {
      modalBody.appendChild(buildToolContent(work));
    } else if (work.type === 'video') {
      modalBody.appendChild(buildVideoContent(work));
    } else {
      modalBody.appendChild(buildArticleContent(work));
    }

    workModal.classList.add('open');
    workModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalClose.focus();
  }

  function closeModal() {
    if (!workModal.classList.contains('open')) return;
    workModal.classList.remove('open');
    workModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (cleanupModalEffect) {
      cleanupModalEffect();
      cleanupModalEffect = null;
    }
    modalBody.innerHTML = '';
  }

  modalClose.addEventListener('click', closeModal);
  workModal.addEventListener('click', (e) => {
    if (e.target === workModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderWorks();
  });

  clearFilterBtn.addEventListener('click', () => {
    activeFilter = 'all';
    searchQuery = '';
    searchInput.value = '';
    renderStatsAndFilters();
    renderWorks();
  });

  function initGuestbook() {
    const form = document.getElementById('guestbookForm');
    const modePill = document.getElementById('gbModePill');
    const hpInput = document.getElementById('gbWebsite');
    const nickInput = document.getElementById('gbNickname');
    const moodGroup = document.getElementById('gbMoodGroup');
    const msgInput = document.getElementById('gbMessage');
    const counterEl = document.getElementById('gbCounter');
    const statusEl = document.getElementById('gbStatus');
    const submitBtn = document.getElementById('gbSubmit');
    const countEl = document.getElementById('gbCount');
    const refreshBtn = document.getElementById('gbRefresh');
    const listEl = document.getElementById('gbList');
    const emptyEl = document.getElementById('gbEmpty');
    const mailboxBtn = document.getElementById('gbMailbox');
    let mailboxTimer = null;
    if (!form || !listEl) return;

    function raiseMailboxFlag(durationMs) {
      if (!mailboxBtn) return;
      mailboxBtn.classList.add('is-sent');
      clearTimeout(mailboxTimer);
      mailboxTimer = setTimeout(() => {
        mailboxBtn.classList.remove('is-sent');
      }, durationMs);
    }

    if (mailboxBtn) {
      mailboxBtn.addEventListener('click', () => {
        raiseMailboxFlag(1200);
        if (msgInput) msgInput.focus();
      });
    }

    const cfg = DATA.guestbook || {};
    const supabaseUrl = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const supabaseKey = String(cfg.supabaseAnonKey || '').trim();
    const table = String(cfg.table || 'guestbook_notes').trim();
    const pageSize = Math.max(1, Math.min(100, Number(cfg.pageSize) || 40));
    const cooldownMs = Math.max(0, Number(cfg.cooldownSeconds ?? 15)) * 1000;
    const isCloud = /^https:\/\//i.test(supabaseUrl) && supabaseKey.length > 0;

    const LOCAL_NOTES_KEY = 'mini_home_local_notes';
    const LIKED_KEY = 'mini_home_liked_notes';
    const LAST_POST_KEY = 'mini_home_last_post_ts';
    const ALLOWED_MOODS = ['微风', '灵感', '抹茶', '晴空', '暖阳'];

    let activeMood = '微风';
    let notes = [];

    const SEED_NOTES = [
      {
        id: 'seed-1',
        nickname: 'child',
        mood: '抹茶',
        message: '欢迎来小屋做客！不用登录，留下一句话或者告诉我你最想看什么新的 AI 小工具吧。',
        likes: 3,
        created_at: '2026-12-24T12:00:00.000Z'
      },
      {
        id: 'seed-2',
        nickname: '路过的旅人',
        mood: '微风',
        message: '星尘引力琴的暖昼配色好舒服，顺手贴一张小便签在这里～',
        likes: 1,
        created_at: '2026-12-24T14:20:00.000Z'
      }
    ];

    function readStorage(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function writeStorage(key, val) {
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch {
        // Ignore storage quota or private-mode failures
      }
    }

    function getLikedSet() {
      const arr = readStorage(LIKED_KEY, []);
      return new Set(Array.isArray(arr) ? arr.map(String) : []);
    }

    function saveLikedId(id) {
      const set = getLikedSet();
      set.add(String(id));
      writeStorage(LIKED_KEY, Array.from(set));
    }

    function setStatus(text, kind) {
      if (!statusEl) return;
      statusEl.textContent = text || '';
      statusEl.className = 'gb-status' + (kind ? ` is-${kind}` : '');
    }

    function formatTime(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${y}.${m}.${day} ${hh}:${mm}`;
    }

    function cloudHeaders(extra) {
      return Object.assign(
        {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        extra || {}
      );
    }

    function updateCounter() {
      if (!counterEl || !msgInput) return;
      counterEl.textContent = `${msgInput.value.length} / 300`;
    }

    function renderNotes() {
      listEl.innerHTML = '';
      if (countEl) countEl.textContent = `共 ${notes.length} 张便签`;
      if (emptyEl) emptyEl.hidden = notes.length > 0;

      const likedSet = getLikedSet();

      notes.forEach((note) => {
        const card = document.createElement('article');
        const safeMood = ALLOWED_MOODS.includes(note.mood) ? note.mood : '微风';
        card.className = 'gb-note';
        card.setAttribute('data-mood', safeMood);

        const head = document.createElement('div');
        head.className = 'gb-note-head';

        const author = document.createElement('div');
        author.className = 'gb-note-author';

        const nameEl = document.createElement('span');
        nameEl.className = 'gb-note-name';
        nameEl.textContent = note.nickname || '路过的旅人';

        const moodEl = document.createElement('span');
        moodEl.className = 'gb-note-mood';
        moodEl.textContent = safeMood;

        author.append(nameEl, moodEl);

        const timeEl = document.createElement('span');
        timeEl.className = 'gb-note-time';
        timeEl.textContent = formatTime(note.created_at);

        head.append(author, timeEl);

        const body = document.createElement('p');
        body.className = 'gb-note-body';
        body.textContent = note.message || '';

        const foot = document.createElement('div');
        foot.className = 'gb-note-foot';

        const likeBtn = document.createElement('button');
        const idStr = String(note.id);
        const alreadyLiked = likedSet.has(idStr);
        likeBtn.type = 'button';
        likeBtn.className = 'gb-like-btn' + (alreadyLiked ? ' is-liked' : '');
        likeBtn.disabled = alreadyLiked;
        likeBtn.setAttribute('aria-label', alreadyLiked ? `已点赞，当前 ${note.likes || 0}` : `给这条留言点赞，当前 ${note.likes || 0}`);

        const heart = document.createElement('span');
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = alreadyLiked ? '♥' : '♡';

        const num = document.createElement('span');
        num.textContent = String(Math.max(0, Number(note.likes) || 0));

        likeBtn.append(heart, num);
        likeBtn.addEventListener('click', () => handleLike(note, likeBtn, heart, num));

        foot.appendChild(likeBtn);
        card.append(head, body, foot);
        listEl.appendChild(card);
      });
    }

    async function loadNotes() {
      if (isCloud) {
        try {
          const url = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}?select=id,nickname,mood,message,likes,created_at&approved=eq.true&order=created_at.desc&limit=${pageSize}`;
          const res = await fetch(url, { headers: cloudHeaders() });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const rows = await res.json();
          notes = Array.isArray(rows) ? rows : [];
          renderNotes();
        } catch {
          setStatus('云端留言暂时加载失败，请稍后点「刷新」重试。', 'err');
        }
        return;
      }

      const saved = readStorage(LOCAL_NOTES_KEY, null);
      if (Array.isArray(saved) && saved.length > 0) {
        notes = saved;
      } else {
        notes = SEED_NOTES.map((item) => Object.assign({}, item));
        writeStorage(LOCAL_NOTES_KEY, notes);
      }
      renderNotes();
    }

    async function handleLike(note, btn, heart, num) {
      const idStr = String(note.id);
      if (getLikedSet().has(idStr)) return;

      btn.disabled = true;
      if (isCloud) {
        try {
          const rpcUrl = `${supabaseUrl}/rest/v1/rpc/increment_note_likes`;
          const res = await fetch(rpcUrl, {
            method: 'POST',
            headers: cloudHeaders(),
            body: JSON.stringify({ note_id: note.id })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const updatedLikes = await res.json();
          note.likes = typeof updatedLikes === 'number' ? updatedLikes : (Number(note.likes) || 0) + 1;
        } catch {
          btn.disabled = false;
          setStatus('点赞没送出去，请稍后再试一次。', 'err');
          return;
        }
      } else {
        note.likes = (Number(note.likes) || 0) + 1;
        writeStorage(LOCAL_NOTES_KEY, notes);
      }

      saveLikedId(idStr);
      heart.textContent = '♥';
      num.textContent = String(note.likes);
      btn.classList.add('is-liked');
      btn.setAttribute('aria-label', `已点赞，当前 ${note.likes}`);
    }

    if (modePill) {
      if (isCloud) {
        modePill.textContent = '免登录 · 云端同步中';
        modePill.classList.add('is-cloud');
      } else {
        modePill.textContent = '本地预览模式 · 配置 Supabase 后全网可见';
        modePill.classList.remove('is-cloud');
      }
    }

    if (moodGroup) {
      const moodBtns = moodGroup.querySelectorAll('.gb-mood-btn');
      moodBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-mood') || '微风';
          activeMood = ALLOWED_MOODS.includes(next) ? next : '微风';
          moodBtns.forEach((b) => {
            const selected = b === btn;
            b.classList.toggle('active', selected);
            b.setAttribute('aria-checked', String(selected));
          });
        });
      });
    }

    if (msgInput) msgInput.addEventListener('input', updateCounter);
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        setStatus('正在刷新留言墙…', '');
        await loadNotes();
        setStatus('已刷新到最新状态。', 'ok');
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (hpInput && hpInput.value.trim()) {
        // Silent honeypot success for bots
        msgInput.value = '';
        updateCounter();
        setStatus('已经贴上留言墙啦～', 'ok');
        return;
      }

      const message = (msgInput ? msgInput.value : '').trim();
      if (!message) {
        setStatus('先写一句话再贴上去吧。', 'err');
        if (msgInput) msgInput.focus();
        return;
      }
      if (message.length > 300) {
        setStatus('留言请保持在 300 字以内哦。', 'err');
        return;
      }

      const nowTs = Date.now();
      const lastTs = Number(readStorage(LAST_POST_KEY, 0)) || 0;
      if (cooldownMs > 0 && nowTs - lastTs < cooldownMs) {
        const waitSec = Math.ceil((cooldownMs - (nowTs - lastTs)) / 1000);
        setStatus(`刚贴过一张便签，休息 ${waitSec} 秒再发吧～`, 'err');
        return;
      }

      const rawNick = (nickInput ? nickInput.value : '').trim();
      const nickname = (rawNick || '路过的旅人').slice(0, 24);
      const mood = ALLOWED_MOODS.includes(activeMood) ? activeMood : '微风';

      if (submitBtn) submitBtn.disabled = true;
      setStatus('正在贴上留言…', '');

      try {
        let created;
        if (isCloud) {
          const postUrl = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}`;
          const res = await fetch(postUrl, {
            method: 'POST',
            headers: cloudHeaders({ Prefer: 'return=representation' }),
            body: JSON.stringify({ nickname, mood, message })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const inserted = await res.json();
          created = Array.isArray(inserted) && inserted[0]
            ? inserted[0]
            : { id: `tmp-${nowTs}`, nickname, mood, message, likes: 0, created_at: new Date(nowTs).toISOString() };
        } else {
          created = {
            id: `local-${nowTs}`,
            nickname,
            mood,
            message,
            likes: 0,
            created_at: new Date(nowTs).toISOString()
          };
        }

        notes.unshift(created);
        if (!isCloud) writeStorage(LOCAL_NOTES_KEY, notes);
        writeStorage(LAST_POST_KEY, nowTs);
        renderNotes();

        if (msgInput) msgInput.value = '';
        updateCounter();
        raiseMailboxFlag(1800);
        setStatus(isCloud ? '已经贴上留言墙，大家都能看到啦～' : '已保存在当前浏览器预览墙，填入 Supabase 配置后即可全网同步。', 'ok');
      } catch {
        setStatus('留言没有发出去，请检查网络或稍后重试。', 'err');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    updateCounter();
    loadNotes();
  }

  renderStatsAndFilters();
  renderWorks();
  initGuestbook();
})();
