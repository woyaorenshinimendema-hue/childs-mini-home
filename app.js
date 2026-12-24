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
  document.getElementById('ownerBadge').textContent = `Curated by ${site.owner} · ${site.year}`;
  document.getElementById('footerCopy').textContent = `© ${site.year} ${site.title} · Made gently with AI`;

  const ghLink = document.getElementById('githubLink');
  if (site.githubUrl && site.githubUrl.trim()) {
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
      arrow.textContent = `${meta.cta} →`;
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

  function buildArticleContent(work) {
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
    const container = document.getElementById('giscus-container');
    const loadingEl = document.getElementById('giscus-loading');
    if (!container) return;

    const giscusCfg = DATA.giscus || {};
    const repoId = String(giscusCfg.repoId || '').trim();
    const categoryId = String(giscusCfg.categoryId || '').trim();
    const isUnconfigured =
      !giscusCfg.repo ||
      !repoId ||
      !categoryId ||
      repoId.includes('填入') ||
      categoryId.includes('填入');

    if (isUnconfigured) {
      container.innerHTML =
        '<div class="giscus-placeholder">' +
        '留言本已就位，还差最后一步配置：<br />' +
        '请在 GitHub 仓库开启 <code>Discussions</code>，前往 ' +
        '<a href="https://giscus.app/zh-CN" target="_blank" rel="noopener noreferrer">giscus.app</a> ' +
        '获取 <code>repoId</code> 和 <code>categoryId</code>，填入 <code>data/works.js</code> 的 ' +
        '<code>giscus</code> 配置后即可启用。' +
        '</div>';
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', String(giscusCfg.repo));
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', String(giscusCfg.category || 'General'));
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', String(giscusCfg.mapping || 'specific'));
    script.setAttribute('data-term', String(giscusCfg.term || '小屋留言本'));
    script.setAttribute('data-strict', String(giscusCfg.strict ?? '0'));
    script.setAttribute('data-reactions-enabled', String(giscusCfg.reactionsEnabled ?? '1'));
    script.setAttribute('data-emit-metadata', String(giscusCfg.emitMetadata ?? '0'));
    script.setAttribute('data-input-position', String(giscusCfg.inputPosition || 'top'));
    script.setAttribute('data-theme', String(giscusCfg.theme || 'light'));
    script.setAttribute('data-lang', String(giscusCfg.lang || 'zh-CN'));
    script.setAttribute('data-loading', String(giscusCfg.loading || 'lazy'));

    function onGiscusMessage(event) {
      if (event.origin === 'https://giscus.app' && loadingEl) {
        loadingEl.remove();
        window.removeEventListener('message', onGiscusMessage);
      }
    }

    script.onerror = function () {
      window.removeEventListener('message', onGiscusMessage);
      if (loadingEl) {
        loadingEl.textContent = '留言本暂时加载失败，请检查网络或稍后刷新重试。';
      }
    };

    window.addEventListener('message', onGiscusMessage);
    container.appendChild(script);
  }

  renderStatsAndFilters();
  renderWorks();
  initGuestbook();
})();
