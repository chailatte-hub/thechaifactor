/* Decode: text that resolves out of symbols. Letters near the cursor scramble and drift away, then settle.
   Decode(el, {hover: true, cycle: {match: 'word', words: [...] , every: 2600}, onView: true}) */
(function () {
  const SET = '$%+×=*#&?!/<>[]{}¥€£0123456789';
  const rnd = () => SET[(Math.random() * SET.length) | 0];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Decode = function (h, opt) {
    opt = opt || {};
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text); h.textContent = '';
    let t0 = performance.now(), running = false, started = !opt.onView;
    const L = [], mouse = {x: -9999, y: -9999};
    const fill = (word, w, delay) => {
      word.textContent = '';
      for (const ch of w) {
        const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; word.appendChild(c);
        L.push({el: c, ch, ox: 0, oy: 0, cx: 0, cy: 0, until: delay, sym: false, word, pick: Math.random() < 0.35, still: word.dataset.still === '1'});
      }
    };
    const cycles = opt.cycles || (opt.cycle ? [opt.cycle] : []);
    const cycEls = cycles.map(() => null);
    text.split(' ').forEach((w, i, arr) => {
      const word = document.createElement('span'); word.className = 'w'; word.setAttribute('aria-hidden', 'true');
      if (i < (opt.still || 0)) word.dataset.still = '1';
      cycles.forEach((c, k) => { if (w === c.match && !cycEls[k]) { word.classList.add('cyc'); cycEls[k] = word; } });
      fill(word, w, 0);
      h.appendChild(word); if (i < arr.length - 1) h.appendChild(document.createTextNode(' '));
    });
    const measure = () => { const hr = h.getBoundingClientRect(); for (const l of L) { const r = l.el.getBoundingClientRect(); l.cx = r.left - hr.left + r.width / 2 - l.ox; l.cy = r.top - hr.top + r.height / 2 - l.oy; } };
    const sym = (l, on) => { if (on) { l.el.textContent = rnd(); l.el.classList.add('s'); } else if (l.sym) { l.el.textContent = l.ch; l.el.classList.remove('s'); } l.sym = on; };
    const scramble = (list, spread) => { const now = performance.now() - t0; list.filter(l => !l.still && (opt.intro !== 'cyc' || l.word.classList.contains('cyc'))).forEach((l, i) => { l.until = now + 150 + Math.random() * spread + i * 8; sym(l, true); }); };
    function frame() {
      if (!running) return;
      const t = performance.now() - t0, hr = h.getBoundingClientRect(), mx = mouse.x - hr.left, my = mouse.y - hr.top;
      const R = opt.subtle ? Math.max(40, Math.min(70, hr.height * 0.22)) : Math.max(90, Math.min(160, hr.height * 0.5));
      for (const l of L) {
        if (l.still) continue;
        const dx = l.cx - mx, dy = l.cy - my, d = Math.hypot(dx, dy), near = opt.hover !== false && d < R;
        let tx = 0, ty = 0;
        if (near) { const f = (1 - d / R) * Math.min(opt.subtle ? 8 : 34, hr.height * 0.12); tx = dx / (d || 1) * f; ty = dy / (d || 1) * f; }
        l.ox += (tx - l.ox) * 0.18; l.oy += (ty - l.oy) * 0.18;
        l.el.style.transform = (Math.abs(l.ox) + Math.abs(l.oy) > 0.2) ? `translate(${l.ox.toFixed(1)}px,${l.oy.toFixed(1)}px)` : '';
        if (t < l.until || (near && d < R * 0.65 && (!opt.subtle || l.pick))) { if (!l.sym || Math.random() < 0.25) sym(l, true); }
        else if (l.sym && Math.random() < 0.22) sym(l, false);
      }
      requestAnimationFrame(frame);
    }
    const host = opt.host || h;
    host.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    host.addEventListener('touchend', () => setTimeout(() => { mouse.x = mouse.y = -9999; }, 300));
    const start = () => {
      measure();
      if (reduce) return;
      if (!started) { started = true; t0 = performance.now(); if (opt.intro !== false) scramble(L, 700); }
      if (!running) { running = true; requestAnimationFrame(frame); }
    };
    if (!reduce && !opt.onView && opt.intro !== false) scramble(L, 900);
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) start(); else { running = false; for (const l of L) { sym(l, false); l.ox = l.oy = 0; l.el.style.transform = ''; } } }), {threshold: opt.onView ? 0.4 : 0}).observe(h);
    addEventListener('resize', measure);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
    if (cycles.length && !reduce && cycEls.every(Boolean)) {
      let wi = 0; const n = cycles[0].words.length;
      setInterval(() => {
        if (!running) return;
        const prev = wi; wi = (wi + 1) % n;
        cycles.forEach((c, k) => {
          const el = cycEls[k];
          if (c.words[wi] === c.words[prev]) return;
          for (let i = L.length - 1; i >= 0; i--) if (L[i].word === el) L.splice(i, 1);
          fill(el, c.words[wi], 0);
          scramble(L.filter(l => l.word === el), 450);
        });
        requestAnimationFrame(measure);
      }, cycles[0].every || opt.every || 2600);
    }
  };
})();
