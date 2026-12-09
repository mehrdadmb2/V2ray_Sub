(() => {
  'use strict';
  const canvas = document.getElementById('networkCanvas');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!context) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const finePointer = window.matchMedia?.('(pointer: fine)').matches === true;
  const state = { width: 0, height: 0, dpr: 1, points: [], raf: 0, lastFrame: 0, visible: !document.hidden };
  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    state.width = width;
    state.height = height;
    state.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * state.dpr);
    canvas.height = Math.round(height * state.dpr);
    context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const areaCount = Math.round((width * height) / (finePointer ? 23000 : 34000));
    const count = Math.min(finePointer ? 44 : 26, Math.max(12, areaCount));
    state.points = Array.from({ length: count }, () => ({
      x: random(0, width), y: random(0, height),
      vx: random(-.10, .10), vy: random(-.08, .08),
      radius: random(.8, 1.65), phase: random(0, Math.PI * 2),
    }));
    draw(0, true);
  }

  function draw(delta, staticFrame = false) {
    const { width, height, points } = state;
    context.clearRect(0, 0, width, height);
    const maxDistance = Math.min(170, Math.max(105, width * .13));
    const seconds = delta / 1000;

    if (!staticFrame) {
      for (const point of points) {
        point.x += point.vx * seconds * 60;
        point.y += point.vy * seconds * 60;
        if (point.x < -8) point.x = width + 8;
        if (point.x > width + 8) point.x = -8;
        if (point.y < -8) point.y = height + 8;
        if (point.y > height + 8) point.y = -8;
      }
    }

    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j += 1) {
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance >= maxDistance) continue;
        const alpha = (1 - distance / maxDistance) * .15;
        context.strokeStyle = `rgba(70, 190, 239, ${alpha})`;
        context.lineWidth = .65;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }

    for (const point of points) {
      const pulse = reducedMotion ? 1 : .72 + Math.sin(seconds * .65 + point.phase) * .18;
      context.beginPath();
      context.arc(point.x, point.y, point.radius * pulse, 0, Math.PI * 2);
      context.fillStyle = `rgba(111, 214, 255, ${.48 * pulse})`;
      context.shadowBlur = 8;
      context.shadowColor = 'rgba(37, 174, 235, .38)';
      context.fill();
    }
    context.shadowBlur = 0;
  }

  function animate(timestamp) {
    state.raf = 0;
    if (!state.visible || reducedMotion) return;
    if (timestamp - state.lastFrame < 34) {
      state.raf = requestAnimationFrame(animate);
      return;
    }
    const elapsed = state.lastFrame ? Math.min(timestamp - state.lastFrame, 80) : 16;
    state.lastFrame = timestamp;
    draw(elapsed);
    state.raf = requestAnimationFrame(animate);
  }

  function start() {
    if (reducedMotion || !state.visible || state.raf) return;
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
    if (state.visible) start(); else stop();
  }, { passive: true });
  resize();
  start();
  window.addEventListener('pagehide', () => { stop(); observer?.disconnect(); }, { once: true, passive: true });
})();
