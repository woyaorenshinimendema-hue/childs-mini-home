/**
 * child’s MINI home — 冬日听雪环境音（纯 Web Audio API 合成，零外部依赖）
 * 默认静音，点击顶部「♪ 听雪」后柔和淡入：轻柔风声 + 壁炉微响 + 稀疏五声八音盒。
 */
(() => {
  const toggleBtn = document.getElementById('audioToggle');
  if (!toggleBtn) return;

  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  let ctx = null;
  let masterGain = null;
  let playing = false;
  let chimeTimer = null;
  let crackleTimer = null;

  function syncUI() {
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.textContent = playing ? '♪ 听雪中' : '♪ 听雪';
  }

  function createNoiseBuffer(audioCtx, seconds, mode) {
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * seconds));
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (mode === 'brown') {
        last = (last + 0.025 * white) / 1.025;
        data[i] = last * 3.0;
      } else {
        data[i] = white * (Math.random() < 0.0025 ? 0.9 : 0.04);
      }
    }
    return buffer;
  }

  function buildAudioGraph() {
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // 1. Soft breathing winter wind (brown noise + slow LFO lowpass sweep)
    const windSource = ctx.createBufferSource();
    windSource.buffer = createNoiseBuffer(ctx, 4, 'brown');
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(300, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.8, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.24, ctx.currentTime);

    if (typeof ctx.createOscillator === 'function') {
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      lfoDepth.gain.setValueAtTime(110, ctx.currentTime);
      lfo.connect(lfoDepth);
      lfoDepth.connect(windFilter.frequency);
      lfo.start();
    }

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSource.start();
    return true;
  }

  function playChimeNote() {
    if (!playing || !ctx || !masterGain || document.hidden) return;
    const now = ctx.currentTime;
    const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.08, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 3.3);
    overtone.stop(now + 3.3);
  }

  function playHearthCrackle() {
    if (!playing || !ctx || !masterGain || document.hidden) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.06, 'white');

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900 + Math.random() * 1400, now);
    bp.Q.setValueAtTime(1.6, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.032 + Math.random() * 0.025, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    src.connect(bp);
    bp.connect(env);
    env.connect(masterGain);
    src.start(now);
    src.stop(now + 0.06);
  }

  function clearTimers() {
    if (chimeTimer !== null) {
      clearTimeout(chimeTimer);
      chimeTimer = null;
    }
    if (crackleTimer !== null) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }
  }

  function scheduleChime() {
    if (!playing) return;
    const delay = 2800 + Math.random() * 2600;
    chimeTimer = setTimeout(() => {
      playChimeNote();
      scheduleChime();
    }, delay);
  }

  function scheduleCrackle() {
    if (!playing) return;
    const delay = 900 + Math.random() * 2200;
    crackleTimer = setTimeout(() => {
      playHearthCrackle();
      scheduleCrackle();
    }, delay);
  }

  async function startAudio() {
    if (!AudioCtx) {
      toggleBtn.title = '当前浏览器不支持环境音合成';
      return;
    }
    if (!ctx) {
      const ok = buildAudioGraph();
      if (!ok) return;
    }
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      await ctx.resume();
    }
    playing = true;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value || 0.0001), now);
    masterGain.gain.linearRampToValueAtTime(0.6, now + 0.8);
    clearTimers();
    playChimeNote();
    scheduleChime();
    scheduleCrackle();
    syncUI();
  }

  function stopAudio() {
    playing = false;
    clearTimers();
    syncUI();
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value || 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    const localCtx = ctx;
    setTimeout(() => {
      if (!playing && localCtx && typeof localCtx.suspend === 'function' && localCtx.state === 'running') {
        localCtx.suspend().catch(() => {});
      }
    }, 480);
  }

  toggleBtn.addEventListener('click', () => {
    if (playing) stopAudio();
    else startAudio().catch(() => stopAudio());
  });

  syncUI();
})();
