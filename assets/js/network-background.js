(() => {
  'use strict';

  const canvas = document.getElementById('networkCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) return;

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia?.('(max-width: 760px)');
  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    raf: 0,
    lastFrame: 0,
    visible: !document.hidden,
    reduced: motionQuery?.matches === true,
    mobile: mobileQuery?.matches === true,
    stars: [],
    time: 0,
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const fract = value => value - Math.floor(value);
  const seeded = index => fract(Math.sin(index * 127.1 + 311.7) * 43758.5453123);

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    state.width = width;
    state.height = height;
    state.dpr = Math.min(window.devicePixelRatio || 1, state.mobile ? 1.15 : 1.35);
    canvas.width = Math.round(width * state.dpr);
    canvas.height = Math.round(height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const starCount = clamp(Math.round((width * height) / (state.mobile ? 24000 : 19000)), 20, 76);
    state.stars = Array.from({ length: starCount }, (_, index) => ({
      x: seeded(index + 1) * width,
      y: seeded(index + 211) * height,
      r: .35 + seeded(index + 521) * .85,
      alpha: .12 + seeded(index + 821) * .34,
      phase: seeded(index + 1021) * Math.PI * 2,
    }));
    render(0, true);
  }

  function ribbonY(u, band, time) {
    const { height, width } = state;
    const scale = Math.min(1, width / 1100);
    const center = height * band.center;
    const amplitude = Math.min(height * band.amplitude, 92) * scale;
    const primary = Math.sin((u * band.frequency + time * band.speed + band.phase) * Math.PI * 2);
    const secondary = Math.sin((u * (band.frequency * .54) - time * band.speed * .62 + band.phase * 1.7) * Math.PI * 2);
    const tertiary = Math.sin((u * 1.15 + time * .055 + band.phase) * Math.PI * 2);
    return center + amplitude * (primary * .64 + secondary * .25 + tertiary * .11);
  }

  const ribbons = [
    { center: .25, amplitude: .11, frequency: 1.15, speed: .018, phase: .08, colorA: 'rgba(44, 213, 255, .0)', colorB: 'rgba(48, 202, 255, .58)', colorC: 'rgba(72, 116, 255, .0)', width: 2.2, phaseOffset: .13 },
    { center: .43, amplitude: .145, frequency: 1.35, speed: -.014, phase: .39, colorA: 'rgba(111, 105, 255, .0)', colorB: 'rgba(110, 131, 255, .46)', colorC: 'rgba(0, 212, 213, .0)', width: 1.65, phaseOffset: .61 },
    { center: .69, amplitude: .105, frequency: 1.05, speed: .011, phase: .72, colorA: 'rgba(0, 226, 199, .0)', colorB: 'rgba(0, 216, 209, .42)', colorC: 'rgba(90, 142, 255, .0)', width: 1.8, phaseOffset: .34 },
  ];

  function strokeRibbon(band, time, glow) {
    const { width, height } = state;
    const segments = state.mobile ? 70 : 110;
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, band.colorA);
    gradient.addColorStop(.48, band.colorB);
    gradient.addColorStop(1, band.colorC);

    ctx.beginPath();
    for (let i = 0; i <= segments; i += 1) {
      const u = i / segments;
      const x = u * width;
      const y = ribbonY(u, band, time);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = gradient;
    ctx.lineWidth = glow ? band.width * 8 : band.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = glow ? 24 : 0;
    ctx.shadowColor = glow ? band.colorB : 'transparent';
    ctx.globalAlpha = glow ? .24 : .92;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  function drawPackets(band, time, index) {
    const count = state.mobile ? 1 : 2;
    for (let packet = 0; packet < count; packet += 1) {
      const progress = fract(time * (band.speed >= 0 ? .075 : -.065) + band.phaseOffset + packet * .47);
      const x = progress * state.width;
      const y = ribbonY(progress, band, time);
      const radius = state.mobile ? 1.8 : 2.25;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 6.5);
      gradient.addColorStop(0, index === 1 ? 'rgba(174, 182, 255, .95)' : 'rgba(177, 246, 255, .98)');
      gradient.addColorStop(.2, band.colorB);
      gradient.addColorStop(1, 'rgba(60, 160, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius * 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(231, 250, 255, .92)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStars(time, staticFrame) {
    for (const star of state.stars) {
      const pulse = staticFrame || state.reduced ? 1 : .72 + Math.sin(time * .7 + star.phase) * .22;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(171, 219, 255, ${star.alpha * pulse})`;
      ctx.fill();
    }
  }

  function drawAtmosphere() {
    const { width, height } = state;
    const glow = ctx.createRadialGradient(width * .52, height * .45, 0, width * .52, height * .45, Math.max(width, height) * .72);
    glow.addColorStop(0, 'rgba(12, 50, 83, .04)');
    glow.addColorStop(.58, 'rgba(22, 35, 83, .035)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  function render(delta, staticFrame = false) {
    const { width, height } = state;
    ctx.clearRect(0, 0, width, height);
    if (!staticFrame && !state.reduced) state.time += Math.min(delta, 70) / 1000;
    const time = state.reduced ? 0 : state.time;

    drawAtmosphere();
    drawStars(time, staticFrame);
    ribbons.forEach((band, index) => {
      strokeRibbon(band, time, true);
      strokeRibbon(band, time, false);
      if (!state.reduced) drawPackets(band, time, index);
    });
  }

  function animate(timestamp) {
    state.raf = 0;
    if (!state.visible || state.reduced) return;
    const frameInterval = state.mobile ? 42 : 34;
    if (timestamp - state.lastFrame < frameInterval) {
      state.raf = requestAnimationFrame(animate);
      return;
    }
    const delta = state.lastFrame ? timestamp - state.lastFrame : 16;
    state.lastFrame = timestamp;
    render(delta);
    state.raf = requestAnimationFrame(animate);
  }

  function start() {
    if (!state.visible || state.reduced || state.raf) return;
    state.lastFrame = 0;
    state.raf = requestAnimationFrame(animate);
  }

  function stop() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  const observer = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (observer) observer.observe(document.documentElement);
  else window.addEventListener('resize', resize, { passive: true });

  document.addEventListener('visibilitychange', () => {
    state.visible = !document.hidden;
    if (state.visible) start();
    else stop();
  }, { passive: true });

  const onPreferenceChange = () => {
    state.reduced = motionQuery?.matches === true;
    if (state.reduced) {
      stop();
      render(0, true);
    } else start();
  };
  motionQuery?.addEventListener?.('change', onPreferenceChange);
  mobileQuery?.addEventListener?.('change', () => {
    state.mobile = mobileQuery.matches;
    resize();
  });

  resize();
  start();
  window.addEventListener('pagehide', () => {
    stop();
    observer?.disconnect();
    motionQuery?.removeEventListener?.('change', onPreferenceChange);
  }, { once: true, passive: true });
})();
