(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.kd-c').forEach(cv => {
    const ctx = cv.getContext('2d'); let pts = [], w = 0, h = 0, run = false, mx = -1e4, my = -1e4, raf = 0;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const build = () => {
      const r = cv.getBoundingClientRect(); w = Math.round(r.width); h = Math.round(r.height); if (!w || !h) return;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const o = document.createElement('canvas'), oc = o.getContext('2d'); o.width = w; o.height = h;
      const mob = w < 700, fs = mob ? Math.min(h * .62, w / 3.3) : Math.min(h * .44, w * .44 / 3); oc.font = `900 ${fs}px Inter, "Inter var", system-ui, sans-serif`; oc.textAlign = 'center'; oc.textBaseline = 'middle';
      const cx = mob ? w * .5 : w * .76, cy = mob ? h * .32 : h * .3; oc.fillText(cv.dataset.word || 'DEALS', cx, cy);
      const d = oc.getImageData(0, 0, w, h).data, step = w < 700 ? 6 : 7; pts = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 128) pts.push({ x: Math.random() * w, y: Math.random() * h, tx: x + (Math.random() - .5) * 3, ty: y + (Math.random() - .5) * 3, r: Math.random() * 1.6 + 1.1, c: Math.random() < .18 ? '#ffd2c2' : (Math.random() < .5 ? '#ff6b4a' : '#ff8a6a') });
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) { const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy; if (dd < 4200) { const f = 18 / Math.sqrt(dd + 1); p.x += dx * f * .08; p.y += dy * f * .08; } p.x += (p.tx - p.x) * .06; p.y += (p.ty - p.y) * .06; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      if (run) raf = requestAnimationFrame(draw);
    };
    const start = () => { if (run) return; run = true; raf = requestAnimationFrame(draw); };
    const stop = () => { run = false; cancelAnimationFrame(raf); };
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -1e4; });
    const go = () => { build(); if (reduced) { pts.forEach(p => { p.x = p.tx; p.y = p.ty; }); run = false; draw(); } };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(go);
    addEventListener('resize', () => { clearTimeout(cv._t); cv._t = setTimeout(go, 200); });
    if (!reduced) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), { rootMargin: '100px' }).observe(cv);
  });
})();
