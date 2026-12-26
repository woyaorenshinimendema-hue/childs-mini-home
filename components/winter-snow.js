(() => {
  const canvas = document.getElementById('winterSnowCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const toggleBtn = document.getElementById('snowToggle');
  const STORAGE_KEY = 'mini_home_snow_enabled';
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = mql.matches;

  function readEnabled() {
    try {
      const val = window.localStorage.getItem(STORAGE_KEY);
      if (val === '0') return false;
      if (val === '1') return true;
    } catch {
      // Ignore storage access failures
    }
    return true;
  }

  function saveEnabled(flag) {
    try {
      window.localStorage.setItem(STORAGE_KEY, flag ? '1' : '0');
    } catch {
      // Ignore storage access failures
    }
  }

  function drawCrystalPath(targetCtx, r, variant) {
    const lineWidth = variant === 2 ? Math.max(1.0, r * 0.095) : Math.max(1.1, r * 0.11);
    targetCtx.lineWidth = lineWidth;
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    // Inner hexagonal ring for variants 0 and 1
    if (variant === 0 || variant === 1) {
      const ringR = variant === 0 ? r * 0.24 : r * 0.30;
      targetCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * ringR;
        const py = Math.sin(a) * ringR;
        if (i === 0) targetCtx.moveTo(px, py);
        else targetCtx.lineTo(px, py);
      }
      targetCtx.closePath();
      targetCtx.stroke();
    } else {
      // Crisp center star for variant 2
      const innerR = r * 0.16;
      const outerR = r * 0.32;
      targetCtx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        const rad = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) targetCtx.moveTo(px, py);
        else targetCtx.lineTo(px, py);
      }
      targetCtx.closePath();
      targetCtx.stroke();
    }

    for (let i = 0; i < 6; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI) / 3);
      targetCtx.beginPath();
      // Main arm
      targetCtx.moveTo(0, 0);
      targetCtx.lineTo(0, -r);

      if (variant === 0) {
        // Classic branched dendrite: two pairs of angled V-branches
        targetCtx.moveTo(0, -r * 0.48);
        targetCtx.lineTo(-r * 0.28, -r * 0.72);
        targetCtx.moveTo(0, -r * 0.48);
        targetCtx.lineTo(r * 0.28, -r * 0.72);

        targetCtx.moveTo(0, -r * 0.74);
        targetCtx.lineTo(-r * 0.18, -r * 0.90);
        targetCtx.moveTo(0, -r * 0.74);
        targetCtx.lineTo(r * 0.18, -r * 0.90);
      } else if (variant === 1) {
        // Star crystal: wide V-branches + delicate tip forks
        targetCtx.moveTo(0, -r * 0.62);
        targetCtx.lineTo(-r * 0.32, -r * 0.80);
        targetCtx.moveTo(0, -r * 0.62);
        targetCtx.lineTo(r * 0.32, -r * 0.80);

        targetCtx.moveTo(0, -r * 0.86);
        targetCtx.lineTo(-r * 0.12, -r * 0.98);
        targetCtx.moveTo(0, -r * 0.86);
        targetCtx.lineTo(r * 0.12, -r * 0.98);
      } else {
        // Delicate frost asterisk: crisp mid-arm V-branches
        targetCtx.moveTo(0, -r * 0.55);
        targetCtx.lineTo(-r * 0.24, -r * 0.77);
        targetCtx.moveTo(0, -r * 0.55);
        targetCtx.lineTo(r * 0.24, -r * 0.77);
      }

      targetCtx.stroke();
      targetCtx.restore();
    }
  }

  function buildSprites() {
    if (typeof document.createElement !== 'function') return [];
    const list = [];
    for (let variant = 0; variant < 3; variant++) {
      const off = document.createElement('canvas');
      if (!off) return [];
      off.width = 64;
      off.height = 64;
      const octx = off.getContext && off.getContext('2d');
      if (!octx) return [];
      octx.save();
      octx.translate(32, 32);
      octx.shadowColor = 'rgba(66, 108, 158, 0.42)';
      octx.shadowBlur = 5;
      octx.strokeStyle = '#FFFFFF';
      drawCrystalPath(octx, 22, variant);
      octx.shadowBlur = 0;
      octx.shadowColor = 'transparent';
      octx.restore();
      list.push(off);
    }
    return list;
  }

  const sprites = buildSprites();

  let enabled = readEnabled();
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let lastTime = performance.now();
  let wind = 0;
  let targetWind = 0;
  let flakes = [];

  function targetCount() {
    return width < 680 ? 68 : width < 1200 ? 105 : 145;
  }

  function createFlake(randomY) {
    const roll = Math.random();
    let r;
    let speedY;
    let driftAmp;
    let alpha;

    if (roll < 0.35) {
      // Far layer
      r = 4.6 + Math.random() * 2.6;
      speedY = 26 + Math.random() * 18;
      driftAmp = 10 + Math.random() * 10;
      alpha = 0.50 + Math.random() * 0.22;
    } else if (roll < 0.77) {
      // Mid layer
      r = 7.4 + Math.random() * 4.2;
      speedY = 42 + Math.random() * 26;
      driftAmp = 18 + Math.random() * 14;
      alpha = 0.70 + Math.random() * 0.20;
    } else {
      // Near layer
      r = 11.8 + Math.random() * 5.8;
      speedY = 64 + Math.random() * 34;
      driftAmp = 26 + Math.random() * 18;
      alpha = 0.80 + Math.random() * 0.16;
    }

    return {
      x: Math.random() * (width + 40) - 20,
      y: randomY ? Math.random() * height : -r * 2 - Math.random() * 42,
      r,
      speedY,
      driftAmp,
      driftFreq: 0.45 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      alpha,
      variant: Math.floor(Math.random() * 3),
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.15
    };
  }

  function seedFlakes() {
    const count = targetCount();
    flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push(createFlake(true));
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desired = targetCount();
    while (flakes.length < desired) flakes.push(createFlake(true));
    if (flakes.length > desired) flakes.length = desired;
    drawFrame();
  }

  function drawCrystal(targetCtx, x, y, r, angle, alpha, variant) {
    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(angle);
    targetCtx.globalAlpha = alpha;
    targetCtx.shadowColor = 'rgba(66, 108, 158, 0.42)';
    targetCtx.shadowBlur = 5;
    targetCtx.strokeStyle = '#FFFFFF';
    drawCrystalPath(targetCtx, r, variant);
    targetCtx.shadowBlur = 0;
    targetCtx.shadowColor = 'transparent';
    targetCtx.restore();
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    if (!enabled) return;

    const useSprites = sprites.length === 3;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (useSprites) {
        const size = f.r * 2.6;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprites[f.variant], -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        drawCrystal(ctx, f.x, f.y, f.r, f.angle, f.alpha, f.variant);
      }
    }
  }

  function step(dt) {
    // Keep snowfall gently alive even when OS reduced-motion is enabled
    // (users can always pause/resume via the snow toggle button).
    const speedScale = reducedMotion ? 0.45 : 1;
    const stepDt = dt * speedScale;

    if (reducedMotion) {
      wind = 0;
      targetWind = 0;
    } else {
      wind += (targetWind - wind) * Math.min(1, dt * 1.8);
      targetWind *= Math.pow(0.25, dt);
    }

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.driftFreq * stepDt;
      f.y += f.speedY * stepDt;
      const drift = Math.sin(f.phase) * f.driftAmp * (reducedMotion ? 0.6 : 1);
      f.x += (drift + wind) * stepDt;
      f.angle += f.spin * stepDt;

      if (f.y > height + f.r * 2 + 12) {
        flakes[i] = createFlake(false);
      } else if (f.x < -f.r * 2 - 16) {
        f.x = width + f.r * 2 + 16;
      } else if (f.x > width + f.r * 2 + 16) {
        f.x = -f.r * 2 - 16;
      }
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loop(now) {
    rafId = null;
    if (!enabled || document.hidden) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    step(dt);
    drawFrame();
    rafId = requestAnimationFrame(loop);
  }

  function syncLoop() {
    stopLoop();
    if (!enabled) {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    drawFrame();
    if (!document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function syncToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(enabled));
    toggleBtn.classList.toggle('is-paused', !enabled);
    toggleBtn.textContent = enabled ? '❄ 飘雪' : '❄ 已暂停';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      enabled = !enabled;
      saveEnabled(enabled);
      syncToggleUI();
      syncLoop();
    });
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    if (!enabled || reducedMotion) return;
    const norm = (e.clientX / (width || 1) - 0.5) * 2;
    targetWind = norm * 24;
  }, { passive: true });

  document.addEventListener('visibilitychange', syncLoop);

  if (mql.addEventListener) {
    mql.addEventListener('change', (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        wind = 0;
        targetWind = 0;
      }
      syncLoop();
    });
  } else if (mql.addListener) {
    mql.addListener((e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        wind = 0;
        targetWind = 0;
      }
      syncLoop();
    });
  }

  seedFlakes();
  resize();
  syncToggleUI();
  syncLoop();
})();
