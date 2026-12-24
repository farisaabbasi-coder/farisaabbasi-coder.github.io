// About: the photo breaks into blocks and becomes the pixel character, and back. Tap the sun for night. The underlined words in the text are things he acts out.
(() => {
  const box = $('.portrait'), img = $('img', box), c = $('#blocks'), g = c.getContext('2d'), B = $('#bigpal'), big = new Pal(B, { fit: guide.pal.fit, size: 3 }), N = 18, cells = [], G = window.gsap, small = () => innerWidth < 860, wait = s => new Promise(ok => setTimeout(ok, s * 1000));
  let k = 0, n = 0, on = false, touched = false, night = false, bx = 0, act = 0, backT;

  /* ---- a small pixel desert for him to stand in, by day and by night ---- */
  const spread = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }, STARS = Array.from({ length: 38 }, (_, i) => [spread(i) * 71 | 0, spread(i + 60) ** 1.4 * 48 | 0, i]), desert = P => { const e = document.createElement('canvas'); e.width = 72; e.height = 100; const q = e.getContext('2d'), px = (col, x, y, w, h) => { q.fillStyle = col; q.fillRect(x, y, w, h); }; P.sky.forEach((v, i) => px(v, 0, i * 8, 72, 9));
    if (P.stars) STARS.forEach(([x, y, i]) => px(i % 4 ? '#b9b6d6' : '#fffbe6', x, y, 1, 1)); px(P.sun, 50, 30, 10, 10); px(P.sun, 48, 32, 14, 6); px(P.sun, 52, 28, 6, 14); if (P.stars) { px(P.sky[4], 47, 28, 8, 8); px(P.sky[4], 46, 30, 9, 4); }
    const pyr = (x, y, m) => { for (let i = 0; i < m; i++) { px(P.a, x - i * 2, y + i * 2, i * 2 + 2, 2); px(P.b, x + 2, y + i * 2, i * 2, 2); } }; pyr(20, 36, 11); pyr(38, 44, 7); px(P.s[0], 0, 57, 72, 43); px(P.s[1], 0, 62, 72, 2); px(P.s[2], 0, 68, 72, 3); px(P.s[3], 0, 76, 72, 24); for (let i = 0; i < 26; i++) px(i % 2 ? P.s[4] : P.s[5], (i * 29) % 72, 60 + (i * 17) % 38, 2, 1); return e; };
  const DAY = desert({ sky: ['#3a1c2a', '#54222e', '#7a252b', '#9b3f33', '#b9603e', '#cf8449', '#dfa65a'], sun: '#f2d28c', a: '#a8743c', b: '#6e4327', s: ['#c98b4b', '#b97a40', '#a86a37', '#935a30', '#dba566', '#7d4a28'] }), DARK = desert({ stars: true, sky: ['#0b0d1e', '#10132a', '#171a37', '#1f2145', '#2a2850', '#3a3159', '#4b3c60'], sun: '#f4ecd2', a: '#4a3f58', b: '#262238', s: ['#4d4058', '#43384f', '#3a3047', '#2e2739', '#6a5a70', '#241e30'] });

  function size() { const w = c.width = box.clientWidth, h = c.height = box.clientHeight; cells.length = 0; const s = w / N, m = Math.ceil(h / s); for (let y = 0; y < m; y++) for (let x = 0; x < N; x++) cells.push([x, y, (1 - y / m) * .55 + Math.random() * .45]); big.scale(Math.max(1.6, h * .60 / 135)); draw(); }
  const crop = () => { const W = c.width, H = c.height, s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = W / s, h = H / s; return [(img.naturalWidth - w) / 2, (img.naturalHeight - h) * .14, w, h]; }, tiny = document.createElement('canvas'), tq = tiny.getContext('2d');
  function draw() { // k: photo (0) to pixels (1). n: day (0) to night (1)
    const W = c.width, H = c.height; g.clearRect(0, 0, W, H); if (k <= 0 || !img.naturalWidth) return; const s = W / N, a = Math.min(1, k / .5), z = Math.max(N, Math.round(N * Math.pow(2, Math.round((1 - a) * 5)))), m = Math.ceil(z * H / W); g.imageSmoothingEnabled = false;
    if (k < 1) { tiny.width = z; tiny.height = m; tq.imageSmoothingQuality = 'high'; tq.filter = 'brightness(1.25)'; tq.drawImage(img, ...crop(), 0, 0, z, m); g.drawImage(tiny, 0, 0, W, W * m / z); }
    const b = (k - .5) / .5; if (b > 0) for (const [x, y, t] of cells) if (t < b * 1.02) g.drawImage(t < n * 1.02 && n > 0 ? DARK : DAY, x * 4, y * 4, 4, 4, Math.floor(x * s), Math.floor(y * s), Math.ceil(s) + 1, Math.ceil(s) + 1);
    if (n >= 1 && k >= 1) for (let i = 0; i < 4; i++) { const [x, y] = STARS[Math.random() * STARS.length | 0], q = s / 4; g.fillStyle = '#fff'; g.fillRect(x * q - q * .5, y * q - q * .5, q * 2, q * 2); } }
  const fade = (from, to, secs, set) => new Promise(ok => { if (!G || calm) { set(to); draw(); return ok(); } const o = { v: from }; G.to(o, { v: to, duration: secs, ease: 'none', onUpdate: () => { set(o.v); draw(); }, onComplete: ok }); });
  function turn(v, slow = 1.1) { if (v === on) return Promise.resolve(); on = v; $$('#real button').forEach((b, i) => b.setAttribute('aria-pressed', !!i === v)); $('.switch').classList.toggle('px', v); sun.hidden = !v; hush(); if (v) setTimeout(() => { if (!on) return; B.classList.add('on'); calm || big.jump(150); if (!act) setTimeout(() => !act && big.do('wave', 2.2), 500); big.spark(10); }, calm ? 0 : slow * 800); else B.classList.remove('on'); return fade(k, v ? 1 : 0, slow, x => k = x); }
  $$('#real button').forEach((b, i) => b.onclick = () => { touched = true; clearTimeout(backT); act++; turn(!!i); });

  /* ---- the sun is a switch ---- */
  const sun = el('button', { type: 'button', className: 'sunb', hidden: true }); box.append(sun); const sunName = () => sun.setAttribute('aria-label', say(night ? 'sunUp' : 'sunDown')); bus.on('lang', sunName); sunName();
  sun.onclick = () => { night = !night; touched = true; act++; sunName(); drum.hit(night ? 'dum' : 'riq'); fade(n, night ? 1 : 0, .9, x => n = x); big.do(night ? 'yawn' : 'stretch', 1.9); talk2(LINES[night ? 'stars' : 'morning'], 2.8); if (night) setTimeout(() => night && big.act === 'idle' && big.do('awe', 3), 2300); };
  setInterval(() => { if (night && n >= 1 && k >= 1 && big.on && !document.hidden) draw(); }, 420);

  /* ---- speech, and small pokes ---- */
  const bub = el('p', { className: 'say big2' }); bub.setAttribute('aria-hidden', 'true'); let bubT; const hush = () => { clearTimeout(bubT); bub.remove(); }; function talk2(t, secs = 2.4) { bub.textContent = typeof t === 'string' ? t : t[L]; box.append(bub); snug(bub); big.talk(Math.min(secs, bub.textContent.length / 17)); clearTimeout(bubT); bubT = setTimeout(hush, secs * 1000); }
  B.onclick = e => { touched = true; const r = B.getBoundingClientRect(), y = (e.clientY - (r.bottom - (PAL.H - PAL.GY) * big.k - 142 * big.k)) / (142 * big.k), z = y < .42 ? 'head' : y < .78 ? 'body' : 'feet'; drum.hit('ka'); act++; big.do({ head: 'scratch', body: 'laugh', feet: 'jump' }[z]); talk2(LINES.poke[z]); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !big.on) return; const r = B.getBoundingClientRect(), d = e.clientX - r.left - r.width / 2; big.look = Math.abs(d) < 60 ? 0 : Math.sign(d); }, { passive: true });

  /* ---- the underlined words ---- */
  const place = x => { bx = x; B.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px),0)`; }, each = f => new Promise(ok => { let t0 = performance.now(), last = t0; const q = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; f((now - t0) / 1000, dt) === false ? ok() : requestAnimationFrame(q); }; requestAnimationFrame(q); });
  async function moonwalk(id) { const was = big.fit, w = Math.min(box.clientWidth * .24, 90), v = 46 * big.k; box.classList.add('lit'); big.wear(STAGE); await wait(.55); await each((t, dt) => { if (act !== id) return false; place(Math.max(-w, bx - 130 * dt)); big.dir = -1; big.walk(130 * dt, dt); return bx > -w; }); big.walk(0, .03); big.speed = 0; if (act !== id) return end(was); await each((t, dt) => { if (act !== id) return false; const st = v * dt; big.dir = -1; big.glide(st, dt); place(bx + st); return bx < w; }); if (act !== id) return end(was); big.do('encore'); big.spark(14); talk2(LINES.moon, 3); drum.hit('riq'); await wait(3.3); end(was);
    async function end(f) { box.classList.remove('lit'); big.wear(f); if (big.act === 'moonwalk') big.rest(); const d = Math.sign(-bx) || 1; await each((t, dt) => { const st = Math.min(Math.abs(bx), 120 * dt); if (Math.abs(bx) < .6) return false; big.dir = d; big.walk(st, dt); place(bx + d * st); return true; }); big.walk(0, .03); big.dir = 1; place(0); } }
  const DO = { ads: p => p.do('megaphone', 3.2), grad: p => p.do('grad', 2.5), code: p => { p.seat = 0; p.do('type', 3.4); }, seo: p => p.do('inspect', 3), ball: p => p.do('juggle', 4.6), scarf: p => p.do('scarf', 3.6) };
  async function perform(name) { const id = ++act, r = box.getBoundingClientRect(), here = r.bottom > innerHeight * .34 && r.top < innerHeight * .8; touched = true;
    if (!here) { if (guide.mode || guide.held) return; if (name === 'moon') return guide.moonwalk(); if (name === 'talk') { guide.do('wave', 2.4); guide.speak('أهلًا!', 1.2, 1); await wait(1.3); return guide.speak('Hello!', 1.4, 0); } DO[name]?.(guide.pal); return; }
    clearTimeout(backT); const photo = !on; if (photo) { turn(true, .8); await wait(calm ? 0 : 1.05); if (act !== id) return; } if (name === 'talk') { big.do('wave', 2.6); talk2('أهلًا!', 1.3); await wait(1.4); if (act === id) talk2('Hello!', 1.5); } else if (name === 'moon' && !calm) await moonwalk(id); else DO[name]?.(big);
    if (photo && act === id) backT = setTimeout(() => act === id && turn(false, 1.4), 14000); }
  $('.bio').addEventListener('click', e => { const b = e.target.closest('.do'); if (b) { drum.hit('tek', .6); perform(b.dataset.do); } });

  /* ---- clothes ---- */
  $('#fits2').append(...$$('#fits button').map((b, i) => { const e = b.cloneNode(); e.onclick = () => { touched = true; turn(true); guide.wear(i); }; return e; })); const names = () => $$('#fits2 button').forEach((b, i) => { b.setAttribute('aria-label', FITS[i][L]); b.title = FITS[i][L]; }); bus.on('lang', names); names();
  bus.on('fit', f => { big.wear(f); if (on) big.jump(); $$('#fits2 button').forEach((b, i) => b.setAttribute('aria-pressed', i === f)); }); bus.on('lang', hush);

  // arrive as the pixel version, then turn into the photo
  const boot = () => { size(); new ResizeObserver(size).observe(box); if (calm) return; on = true; k = 1; sun.hidden = false; draw(); $('.switch').classList.add('px'); $$('#real button').forEach((b, i) => b.setAttribute('aria-pressed', !!i)); B.classList.add('on'); new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); big.do('wave', 2); setTimeout(() => touched || turn(false, 1.5), 3000); }, { threshold: .55 }).observe(box); };
  img.complete && img.naturalWidth ? boot() : img.addEventListener('load', boot, { once: true }); window.about = { big, perform, turn, sun };
})();
