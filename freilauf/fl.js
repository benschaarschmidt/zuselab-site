(() => {
  'use strict';
  const root = document.documentElement;
  const de = root.lang === 'de', LOC = de ? 'de-DE' : 'en-US';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('rm');
  const q = (s, r = document) => [...r.querySelectorAll(s)];
  const observe = (selector, cls = 'in', threshold = .12) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); } }), { threshold });
    q(selector).forEach(el => io.observe(el));
  };
  const split = el => { if (el.dataset.splitDone) return; el.dataset.splitDone = '1'; el.innerHTML = el.innerHTML.trim().split(/<br\s*\/?>/i).map(line => { const t = document.createElement('div'); t.innerHTML = line; return t.textContent.trim().split(/(\s+)/).map((w, i) => w.trim() ? `<span class="w" style="--i:${i}"><span>${w}</span></span>` : w).join(''); }).join(' <br>'); };
  q('[data-split]').forEach(split);
  observe('[data-split]'); observe('.reveal'); observe('.steps'); observe('.term'); observe('.ch'); observe('.crew', 'in', .15);
  const crew = document.querySelector('.crew-i');
  if (crew && !reduced) { const upd = () => { const r = crew.getBoundingClientRect(); crew.style.setProperty('--cp', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))); }; addEventListener('scroll', upd, { passive: true }); upd(); }

  // Keep the long, pinned loop readable on touch screens too. The old page
  // rendered the step layers but never activated one, leaving a large empty
  // section between the heading and the clock on mobile.
  const loop = document.querySelector('.loop');
  const steps = q('.steps li');
  const dial = document.querySelector('.clock');
  const dayn = document.querySelector('#dayn');
  const stacked = matchMedia('(max-width: 900px)');
  const updateLoop = () => {
    if (!loop || !steps.length) return;
    if (stacked.matches) { steps.forEach(step => step.classList.remove('on', 'past')); dial?.style.setProperty('--lp', 1); if (typeof window.__flSetDay === 'function') window.__flSetDay(); return; }
    const start = loop.offsetTop;
    const travel = Math.max(1, loop.offsetHeight - innerHeight);
    const progress = Math.min(1, Math.max(0, (scrollY - start) / travel));
    const index = Math.min(steps.length - 1, Math.floor(progress * steps.length));
    steps.forEach((step, i) => {
      step.classList.toggle('on', i === index);
      step.classList.toggle('past', i < index);
    });
    dial?.style.setProperty('--lp', progress);
    if (dayn) dayn.textContent = String(index + 1).padStart(2, '0');
  };
  addEventListener('scroll', updateLoop, { passive: true });
  addEventListener('resize', updateLoop, { passive: true });
  updateLoop();
  q('.term li').forEach((el, i) => el.style.setProperty('--i', i));
  const clock = document.querySelector('#clock');
  const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString(de ? 'de-DE' : 'en-GB', { hour12: false }); };
  tick(); setInterval(tick, 1000);
  const started = Date.UTC(2026, 11, 22);
  const day = document.querySelector('#dayn');
  const setDay = () => { if (day) day.textContent = String(Math.min(14, Math.max(1, Math.floor((Date.now() - started) / 864e5) + 1))).padStart(2, '0'); };
  window.__flSetDay = setDay;
  setDay();
  q('[data-count]').forEach(el => { const target = Number(el.dataset.count); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.disconnect(); if (reduced) { el.textContent = (el.dataset.pre || '') + target.toLocaleString(LOC) + (el.dataset.suf || ''); return; } let n = 0, t = performance.now(); const run = now => { n = Math.min(1, (now - t) / 1200); const v = Math.round(target * (1 - Math.pow(1 - n, 3))); el.textContent = (el.dataset.pre || '') + v.toLocaleString(LOC) + (el.dataset.suf || ''); if (n < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }), { threshold: .6 }); io.observe(el); });
  // Reduced motion: never load or play the screen recordings, the poster image stays.
  const videos = reduced ? [] : q('video[data-src]');
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) { const base = v.dataset.src; v.src = base + (v.canPlayType('video/webm') ? '.webm' : '.mp4'); v.load(); } v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '200px' });
  videos.forEach(v => vio.observe(v));
  const bar = document.querySelector('.prog i');
  addEventListener('scroll', () => { const max = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.transform = `scaleX(${max ? scrollY / max : 0})`; }, { passive: true });
  const canvas = document.querySelector('#gl');
  if (canvas && !reduced) { const c = canvas.getContext('2d'); let w, h, dots = []; const resize = () => { w = canvas.width = innerWidth * devicePixelRatio; h = canvas.height = innerHeight * devicePixelRatio; canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'; dots = Array.from({ length: Math.min(90, Math.ceil(innerWidth / 18)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + .4, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18 })); }; const draw = () => { c.clearRect(0, 0, w, h); c.fillStyle = '#e8762c'; dots.forEach(a => { a.x = (a.x + a.vx + w) % w; a.y = (a.y + a.vy + h) % h; c.globalAlpha = .25; c.beginPath(); c.arc(a.x, a.y, a.r * devicePixelRatio, 0, Math.PI * 2); c.fill(); }); requestAnimationFrame(draw); }; addEventListener('resize', resize); resize(); draw(); }
  q('[data-mag]').forEach(a => a.addEventListener('click', () => { document.querySelector('.cur')?.classList.add('away'); }));
})();
