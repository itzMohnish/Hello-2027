// HELLO 2027 — Web Audio music & sound effects (countdown + energetic post-countdown)
(function () {
  const DIR = "assets/audio/";
  const STORAGE_KEY = "hello2027.sound";
  const MUSIC = {
    countdown: "cosmic-countdown",
    post: "cosmic-celebration"
  };
  const SFX = {
    tick: 0.60,
    "final-tick": 0.90,
    "year-shift": 0.95,
    "firework-pop": 0.60,
    "gift-open": 0.90,
    "reveal-chime": 0.80,
    "ui-click": 0.50,
    download: 0.75,
    celebration: 0.85
  };

  function readSetting(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : Number(raw);
    } catch { return fallback; }
  }
  function saveSetting(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* private mode */ }
  }

  const volume = 0.85;
  let enabled = readSetting(`${STORAGE_KEY}.enabled`, 1) !== 0;
  let unlocked = false;
  let ducked = false;
  let musicMode = "countdown";
  let ctx = null;
  let master = null;
  let musicGain = null;
  let musicNode = null;
  let activeMusicFile = null;
  const buffers = {};
  const listeners = [];
  let pendingPlays = [];

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.connect(master);
    applyGains();
    return ctx;
  }

  function applyGains() {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(enabled ? volume : 0, now, 0.03);
    musicGain.gain.setTargetAtTime(ducked ? 0.42 : 1, now, 0.08);
  }

  function startMusicNode(file, fade = 0.9) {
    if (!ctx || !buffers[file] || activeMusicFile === file) return;
    activeMusicFile = file;
    const now = ctx.currentTime;
    const previous = musicNode;
    const source = ctx.createBufferSource();
    source.buffer = buffers[file];
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1, now + fade);
    source.connect(gain);
    gain.connect(musicGain);
    source.start(now);
    musicNode = { source, gain };

    if (previous) {
      previous.gain.gain.cancelScheduledValues(now);
      previous.gain.gain.setValueAtTime(previous.gain.gain.value, now);
      previous.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
      try { previous.source.stop(now + fade + 0.08); } catch { /* already stopped */ }
    }
  }

  function startMusic() {
    if (!enabled || !unlocked || !ctx) return;
    startMusicNode(MUSIC[musicMode], 0.7);
  }

  let loadPromise = null;
  function loadAll() {
    if (loadPromise) return loadPromise;
    const c = ensureContext();
    if (!c) return Promise.resolve();
    const names = [...Object.keys(SFX), MUSIC.countdown, MUSIC.post];
    loadPromise = Promise.all(names.map(async (name) => {
      try {
        const response = await fetch(`${DIR}${name}.mp3`);
        if (!response.ok) return;
        const bytes = await response.arrayBuffer();
        buffers[name] = await c.decodeAudioData(bytes);
      } catch { /* one bad file never blocks the rest */ }
    })).then(() => {
      if (enabled && unlocked) startMusic();
      const queued = pendingPlays;
      pendingPlays = [];
      if (enabled && unlocked && ctx && ctx.state === "running") {
        queued.forEach((item) => playNow(item.name, item.options));
      }
    });
    return loadPromise;
  }

  function unlock() {
    unlocked = true;
    const c = ensureContext();
    if (c && c.state === "suspended") {
      const resumed = c.resume();
      if (resumed && typeof resumed.then === "function") resumed.then(() => startMusic()).catch(() => {});
    }
    startMusic();
    loadAll();
    document.removeEventListener("pointerdown", unlock);
    document.removeEventListener("keydown", unlock);
  }
  document.addEventListener("pointerdown", unlock, { passive: true });
  document.addEventListener("keydown", unlock);
  ensureContext();
  loadAll();

  function playNow(name, options = {}) {
    const buffer = buffers[name];
    if (!buffer) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = options.rate || 1;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, Math.max(0, SFX[name] * volume * (options.gain ?? 1)));
    source.connect(gain);
    gain.connect(master);
    source.start();
  }

  function play(name, options = {}) {
    if (!enabled || !unlocked || !ctx) return;
    if (ctx.state !== "running") {
      const resumed = ctx.resume();
      if (resumed && typeof resumed.then === "function") resumed.then(() => playNow(name, options)).catch(() => {});
      return;
    }
    if (!buffers[name]) {
      // First gesture may happen before decoding completes; keep only the latest
      // request per sound so it still plays as soon as the MP3 is ready.
      pendingPlays = pendingPlays.filter((item) => item.name !== name);
      pendingPlays.push({ name, options });
      loadAll();
      return;
    }
    playNow(name, options);
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    saveSetting(`${STORAGE_KEY}.enabled`, enabled ? 1 : 0);
    applyGains();
    if (enabled) unlock();
    else pendingPlays = [];
    listeners.forEach((fn) => fn({ enabled, musicMode }));
  }

  function duckMusic(value) {
    ducked = Boolean(value);
    applyGains();
  }

  function setMusicMode(mode) {
    if (!MUSIC[mode] || musicMode === mode) return;
    musicMode = mode;
    if (!buffers[MUSIC[mode]]) loadAll().then(() => { if (musicMode === mode && enabled && unlocked) startMusic(); });
    else if (enabled && unlocked) startMusicNode(MUSIC[mode], 1.2);
    listeners.forEach((fn) => fn({ enabled, musicMode }));
  }

  function onStateChange(fn) {
    listeners.push(fn);
    fn({ enabled, musicMode });
  }

  window.HELLO_AUDIO = {
    unlock,
    play,
    setEnabled,
    isEnabled: () => enabled,
    setMusicMode,
    getMusicMode: () => musicMode,
    duckMusic,
    onStateChange,
    isReady: () => Boolean(ctx && buffers[MUSIC.countdown] && buffers[MUSIC.post])
  };
})();
