/* A glyph mountain range with falling snow and a tiny snowboarder who keeps riding past. */
(function () {
  window.Snow = function (cv, opt) {
    opt = opt || {};
    const ctx = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RED = opt.red || '#e5322d';
    let W, H, cell, rowH, cols, back = [], front = [], flakes = [], spray = [], t0 = performance.now(), last = 0, running = false;
    const mouse = {x: -9999, y: -9999};
    const ridge = (x, base, amp, seed) => base
      - amp * (0.55 * Math.sin(x * 0.0042 + seed) + 0.3 * Math.sin(x * 0.011 + seed * 2.1) + 0.15 * Math.sin(x * 0.027 + seed * 3.7))
      - amp * 0.9 * Math.max(0, 1 - Math.abs(x - W * (0.3 + seed * 0.1)) / (W * 0.16));
    function build() {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W >= 760;
      cell = wide ? 14 : 11; rowH = cell * 1.3; cols = Math.ceil(W / cell) + 1;
      const amp = wide ? H * 0.14 : H * 0.1;
      back = []; front = [];
      for (let i = 0; i < cols; i++) { const x = i * cell; back.push(ridge(x, H * (opt.back || (wide ? 0.36 : 0.42)), amp * 1.3, 0.7)); front.push(ridge(x, H * (opt.front || (wide ? 0.64 : 0.68)), amp * 0.65, 2.3)); }
      flakes = Array.from({length: Math.round(W * H / (wide ? 9000 : 7000))}, () => ({x: Math.random() * W, y: Math.random() * H, v: 14 + Math.random() * 26, s: Math.random(), ox: 0, oy: 0}));
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      draw(performance.now());
    }
    const ridgeAt = (arr, x) => { const i = Math.max(0, Math.min(arr.length - 2, Math.floor(x / cell))), f = x / cell - i; return arr[i] * (1 - f) + arr[i + 1] * f; };
    function drawRange(arr, ink, fillA) {
      ctx.font = `600 ${cell * 1.05}px "Geist Mono", ui-monospace, monospace`;
      let prev = Math.round(arr[0] / rowH);
      for (let i = 0; i < arr.length; i++) {
        const x = i * cell + cell / 2, row = Math.round(arr[i] / rowH), nxt = Math.round((arr[i + 1] ?? arr[i]) / rowH);
        // the ridge: a staircase of / and \ so steep slopes stay joined up
        const top = Math.min(prev, row), bot = Math.max(prev, row);
        for (let k = top; k <= bot; k++) {
          let ch = row < prev ? '/' : row > prev ? '\\' : (row < nxt ? '\\' : row > nxt ? '/' : '_');
          if (row === prev && row < nxt && row <= Math.round((arr[i - 1] ?? arr[i]) / rowH) && row < nxt) ch = '^';
          const yy = k * rowH, near = Math.hypot(x - mouse.x, yy - mouse.y) < 60;
          ctx.fillStyle = ink; ctx.fillText(near ? '*' : ch, x, yy);
        }
        // snow just under the ridge, then sparse dots
        for (let k = bot + 1, n = 0; k * rowH < H + rowH; k++, n++) {
          if (n > 1 && ((i * 7 + k * 13) % 4)) continue;
          ctx.fillStyle = `rgba(30,28,26,${(fillA * Math.max(0.3, 1 - n * 0.07)).toFixed(3)})`;
          ctx.fillText(n < 2 ? '*' : (i + k) % 3 ? '.' : ':', x, k * rowH);
        }
        prev = row;
      }
    }
    function drawRider(t) {
      const loop = 11, p = (t % loop) / loop, x = -60 + p * (W + 120);
      const y = ridgeAt(back, Math.max(0, Math.min(W - 1, x))) - cell * 0.6;
      const y2 = ridgeAt(back, Math.max(0, Math.min(W - 1, x + 10)));
      const ang = Math.max(-0.7, Math.min(0.7, Math.atan2(y2 - ridgeAt(back, Math.max(0, Math.min(W - 1, x - 10))), 20)));
      if (!reduce && Math.random() < 0.7) spray.push({x: x - Math.cos(ang) * cell * 1.6, y: y + cell * 0.6, vx: -20 - Math.random() * 40, vy: -30 - Math.random() * 40, age: 0, life: 0.5 + Math.random() * 0.5});
      ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(x, y); ctx.rotate(ang);
      ctx.font = `700 ${cell * 1.5}px "Geist Mono", ui-monospace, monospace`; ctx.fillStyle = RED;
      const S = [' o ', '/|\\', '/ \\'], lh = cell * 1.4;
      S.forEach((line, i) => ctx.fillText(line, 0, -lh * (3 - i)));
      ctx.fillText('<====>', 0, -lh * 0.05);
      ctx.restore();
    }
    function draw(now) {
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - (last || now)) / 1000);
      ctx.clearRect(0, 0, W, H);
      ctx.font = `500 ${cell}px "Geist Mono", ui-monospace, monospace`;
      for (const f of flakes) {
        if (!reduce) { f.y += f.v * dt; f.x += Math.sin(t + f.s * 6) * 8 * dt; }
        if (f.y > H) { f.y = -10; f.x = Math.random() * W; }
        const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy);
        const tx = d < 110 ? dx / (d || 1) * (110 - d) * 0.6 : 0, ty = d < 110 ? dy / (d || 1) * (110 - d) * 0.6 : 0;
        f.ox += (tx - f.ox) * 0.12; f.oy += (ty - f.oy) * 0.12;
        ctx.fillStyle = `rgba(30,28,26,${(0.12 + f.s * 0.18).toFixed(3)})`;
        ctx.fillText(f.s > 0.6 ? '*' : '.', f.x + f.ox, f.y + f.oy);
      }
      drawRange(back, 'rgba(30,28,26,.28)', 0.07);
      drawRange(front, 'rgba(30,28,26,.45)', 0.1);
      ctx.font = `600 ${cell}px "Geist Mono", ui-monospace, monospace`; ctx.fillStyle = 'rgba(30,28,26,.35)';
      for (const s of spray) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 90 * dt; ctx.globalAlpha = Math.max(0, 1 - s.age / s.life); ctx.fillText('*', s.x, s.y); }
      ctx.globalAlpha = 1; spray = spray.filter(s => s.age < s.life);
      drawRider(reduce ? 4 : t);
    }
    function loop(now) { if (!running) return; if (now - last > 30) { draw(now); last = now; } requestAnimationFrame(loop); }
    const host = opt.host || cv.parentElement;
    host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(es => es.forEach(e => { running = e.isIntersecting && !reduce; if (running) { last = 0; requestAnimationFrame(loop); } })).observe(cv);
    const go = () => new ResizeObserver(build).observe(cv);
    document.fonts ? document.fonts.ready.then(go) : go();
  };
})();
