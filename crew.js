// The five of him under "Where I'm heading". They talk to each other, build a website together, dance dabke, and can be picked up and thrown.
const crew = (() => {
  const box = $('#lineup'), host = $('#skills'), G = window.gsap, small = () => innerWidth < 860, wait = s => new Promise(ok => setTimeout(ok, s * 1000)), size = () => small() ? .84 : 1.5;
  const team = $$('button', box).map((b, i) => { const p = new Pal($('canvas', b), { fit: +b.dataset.fit, size: size() }); return { i, b, p, c: p.c, hx: 0, hy: 0, x: 0, y: 0, u: 0, v: 0, air: null, goal: null, hop: null, eye: null, z: 0 }; });
  const by = Object.fromEntries(team.map(m => [m.p.fit, m])), [W, S, V, C, M] = [GREEN, SUIT, TEE, SWEATER, HOODIE].map(f => by[f]); // web, search, video, content, multimedia
  let k = 1, token = 0, mode = null, inView = false, held = null, moved = false, hits = 0, talked = [];

  /* ---- where everybody is, in pixels inside the line-up ---- */
  function measure() { k = team[0].p.k; for (const m of team) { const ox = m.x - m.hx, oy = m.y - m.hy; let e = m.c, x = 0, y = 0; while (e && e !== box) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } m.hx = x + m.c.offsetWidth / 2; m.hy = y + PAL.GY * k; m.x = m.hx + ox; m.y = m.hy + oy; } }
  const put = m => { const x = m.x - m.hx, y = m.y - m.hy; m.c.style.transform = Math.abs(x) + Math.abs(y) > .2 ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` : ''; m.b.style.zIndex = m.z || ''; if (m.say) seat(m); };
  const rows = () => [...new Set(team.map(m => Math.round(m.hy)))].sort((a, b) => a - b), base = () => rows().pop();
  const go = (m, x, y = m.y, o = {}) => new Promise(ok => { m.goal = { x, y, v: o.v || 190, dir: o.dir, ok }; }), home = (m, v) => go(m, m.hx, m.hy, { v, dir: 1 });

  /* ---- speech ---- */
  function seat(m) { const e = m.say, r = box.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, x = Math.max(10 - r.left, Math.min(document.documentElement.clientWidth - r.left - w - 10, m.x - w / 2)); e.style.transform = `translate(${x.toFixed(1)}px,${(m.y - (m.up || 150 * k) - h).toFixed(1)}px)`; }
  function say2(m, text, secs, up = 0) { hush(m); m.up = up; const e = m.say = el('p', { className: 'say', textContent: text }); e.setAttribute('aria-hidden', 'true'); box.append(e); snug(e); seat(m); secs ??= 1.3 + text.length / 19; m.p.talk(Math.min(secs, text.length / 17)); m.sayT = setTimeout(() => hush(m), secs * 1000); return wait(secs * .92); }
  const hush = m => { clearTimeout(m.sayT); m.say?.remove(); m.say = null; }, watch = who => team.forEach(m => m.eye = m === who ? null : who);

  /* ---- every frame ---- */
  function tick(t, ms) {
    const dt = Math.min(.05, ms / 1000); if (!inView && !mode && !team.some(m => m.air || m.goal || m.held)) return;
    for (const m of team) {
      const p = m.p; if (m.held) { m.x = m.tx; m.y = m.ty; const du = (m.x - m.lx) / Math.max(dt, .001), dv = (m.y - m.ly) / Math.max(dt, .001); m.u += (du - m.u) * .25; m.v += (dv - m.v) * .25; m.lx = m.x; m.ly = m.y; p.pull = m.u * p.dir; }
      else if (m.air) fall(m, dt);
      else if (m.goal) travel(m, dt);
      if (m.eye) { const e = m.eye, dx = e.x - m.x; p.look = Math.abs(dx) < 14 ? 0 : Math.max(-1, Math.min(1, dx / (110 * k))); p.lookY = e.p ? 0 : Math.max(-1, Math.min(1, (e.y - (m.y - 112 * k)) / (90 * k))); }
      put(m);
    }
    mode?.step?.(dt);
  }
  function travel(m, dt) {
    const g = m.goal, p = m.p, dx = g.x - m.x, dy = g.y - m.y;
    if (Math.abs(dy) > 4 || g.leap) { const q = g.leap ??= { t: 0, x: m.x, y: m.y, d: .46 + Math.hypot(dx, dy) / 1500 }; if (!q.t && p.act !== 'leap') { p.dust(3); } q.t = Math.min(1, q.t + dt / q.d); const e = q.t; m.x = q.x + (g.x - q.x) * e; m.y = q.y + (g.y - q.y) * e * e * (3 - 2 * e) - 4 * e * (1 - e) * 74 * k; if (Math.abs(g.x - q.x) > 6) p.dir = Math.sign(g.x - q.x); p.act = 'leap'; p.vy = (e - .45) * 2.1; if (e >= 1) { p.rest(); p.V.sq = -9; p.dust(4); done(m); } return; }
    const v = g.v * k, st = Math.sign(dx) * Math.min(Math.abs(dx), v * dt); if (p.act !== 'idle') p.rest(); m.x += st; if (Math.abs(st) > .05) { p.dir = Math.sign(st); p.walk(st, dt); } if (Math.abs(g.x - m.x) < .4) done(m);
  }
  const done = m => { const g = m.goal; m.goal = null; m.x = g.x; m.y = g.y; m.p.walk(0, .03); if (g.dir) m.p.dir = g.dir; g.ok(); };

  /* ---- pick one up, throw him, knock the others over ---- */
  function fall(m, dt) {
    const a = m.air, p = m.p, r = box.getBoundingClientRect(), l = 34 * k - r.left, e = document.documentElement.clientWidth - r.left - 34 * k; if (a.down) { a.down -= dt; m.u *= Math.exp(-dt * 6); m.x = Math.max(l + 14 * k, Math.min(e - 14 * k, m.x + m.u * dt)); if (a.down <= 0) { m.air = null; m.z = 1; home(m, 230).then(() => { m.z = 0; settle(); }); } return; }
    m.v += 2500 * dt; m.x += m.u * dt; m.y += m.v * dt; if (m.x < l || m.x > e) { m.x = Math.max(l, Math.min(e, m.x)); m.u *= -.5; p.spark(3); drum.hit('ka'); }
    if (Math.abs(m.u) > 60) p.dir = Math.sign(m.u); p.act = 'fall';
    if (Math.hypot(m.u, m.v) > 330) for (const o of team) if (o !== m && !o.air && !o.held && Math.abs(o.x - m.x) < 30 * k && m.y > o.y - 120 * k && m.y < o.y + 90 * k) { hits++; o.goal = null; o.u = m.u * .62 + (Math.random() - .5) * 90; o.v = -(230 + Math.random() * 170) * Math.sqrt(k); o.air = { floor: o.y }; o.z = 2; o.p.do('fall', 9e3); o.p.spark(6); hush(o); m.u *= .74; drum.hit('tek'); }
    if (m.v > 0 && m.y >= a.floor) { const hard = m.v > 1150 || Math.abs(m.u) > 520 || !a.thrown; m.y = a.floor; p.dust(8); p.V.sq = -12; drum.hit('dum', .8); p.do(hard ? 'splat' : 'idle', hard ? 1.7 : .3); a.down = hard ? 1.65 + Math.random() * .3 : .35; if (hard && !a.thrown) p.dir = -Math.sign(m.u) || 1; }
  }
  function grab(d) { stop(); measure(); const m = held = d.m; d.on = true; m.goal = null; m.air = null; m.held = true; m.z = 5; m.tx = m.lx = d.x - d.l; m.ty = m.ly = d.y - d.t + 104 * k; m.u = m.v = 0; m.p.do('held', 9e3); hits = 0; team.forEach(o => { if (o !== m && !o.air) { o.goal = null; if (o.p.act === 'link') o.p.rest(); o.p.do('gasp', .8); o.eye = m; } }); box.classList.add('grabbing'); navigator.vibrate?.(12); }
  function drop() { const m = held; held = null; box.classList.remove('grabbing'); m.held = false; m.u = Math.max(-1700, Math.min(1700, m.u * .8)); m.v = Math.max(-1400, Math.min(900, m.v * .7)); const R = rows(), f = R.find(y => y >= m.y - 6) ?? R[R.length - 1]; m.y = Math.min(m.y, f); m.air = { floor: f, thrown: true }; m.p.do('fall', 9e3); moved = true; setTimeout(() => moved = false, 60); }
  function settle() { if (team.some(m => m.air || m.goal || m.held)) return; team.forEach(m => m.eye = null); const list = hits > 2 ? LINES.strike : hits ? LINES.bumped : LINES.thrown, t = list[Math.floor(Math.random() * list.length)], who = team[Math.floor(Math.random() * 5)]; say2(who, t[L]); team.forEach((m, i) => m !== who && setTimeout(() => m.p.act === 'idle' && m.p.do(hits > 2 ? 'cheer' : 'laugh', 1.4), i * 90)); talkSoon(9); }
  let d = null; box.addEventListener('pointerdown', e => { const b = e.target.closest('button'), m = b && team.find(q => q.b === b); if (!m || e.target !== m.c || e.button) return; const r = box.getBoundingClientRect(); d = { m, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, l: r.left, t: r.top, id: e.pointerId, touch: e.pointerType !== 'mouse' }; if (d.touch) d.wait = setTimeout(() => d && !d.on && grab(d), 190); });
  addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; d.x = e.clientX; d.y = e.clientY; const dx = d.x - d.x0, dy = d.y - d.y0; if (!d.on) { if (d.touch) { if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.6) grab(d); else if (Math.hypot(dx, dy) > 10) { clearTimeout(d.wait); if (Math.abs(dy) > 12) d = null; return; } } else if (Math.hypot(dx, dy) > 6) grab(d); } if (d?.on) { const r = box.getBoundingClientRect(); d.m.tx = d.x - r.left; d.m.ty = d.y - r.top + 104 * k; } }, { passive: true });
  const let_go = e => { if (!d || (e.pointerId !== undefined && e.pointerId !== d.id)) return; clearTimeout(d.wait); if (d.on) drop(); d = null; }; addEventListener('pointerup', let_go); addEventListener('pointercancel', let_go);
  box.addEventListener('touchmove', e => { if (d?.on) e.preventDefault(); }, { passive: false }); box.addEventListener('contextmenu', e => e.target.tagName === 'CANVAS' && e.preventDefault()); box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---- they talk to each other while nobody is doing anything ---- */
  let talkT; const talkSoon = s => { clearTimeout(talkT); if (!calm) talkT = setTimeout(() => talk(), s * 1000); };
  async function talk(n) {
    if (!inView || mode || held || document.hidden || team.some(m => m.air || m.goal)) return talkSoon(4); if (!talked.length) talked = LINES.crew.map((_, i) => i).sort(() => Math.random() - .5); const id = ++token, S0 = LINES.crew[n ?? talked.pop()]; measure(); clear();
    for (const [who, text, act] of S0) { if (token !== id) return; if (!inView) return clear(); const m = by[who]; if (act === 'left' || act === 'right') { const q = (act === 'left' ? -1 : 1) * 26 * k; await Promise.all(team.map((o, i) => o === m ? 0 : wait(.12 * i).then(() => token === id && go(o, o.hx + (act === 'left' ? q : q), o.y, { v: 80, dir: 1 })))); continue; } if (act === 'point') { team.forEach((o, i) => { const to = team[(i + 1 + (i > 2 ? 1 : 0)) % 5] === o ? team[0] : team[(i + 2) % 5]; o.p.aim = [Math.sign(to.x - o.x), .12]; o.p.dir = Math.sign(to.x - o.x) || 1; o.p.do('point', 2.2); }); await wait(1.9); if (token !== id) return; team.forEach(o => o.p.dir = 1); continue; } watch(m); if (act) m.p.do(act); await say2(m, text[L]); }
    if (token !== id) return; team.forEach(m => { m.eye = null; if (Math.abs(m.x - m.hx) > 1) home(m, 80); }); talkSoon(6.5);
  }
  const clear = () => team.forEach(m => { hush(m); m.eye = null; });

  /* ---- "put them to work": a page goes from hand to hand and comes out as a real website ---- */
  const thing = { x: 0, y: 0, z: 1, r: 0, e: el('canvas', { className: 'thing', width: 28, height: 19 }) }; const show4 = n => { const im = PROP['page' + n], g = thing.e.getContext('2d'); g.putImageData(new ImageData(new Uint8ClampedArray(im.d.buffer.slice(0)), im.w, im.h), 0, 0); };
  const place = () => { thing.e.style.width = 28 * k + 'px'; thing.e.style.transform = `translate(${(thing.x - 14 * k).toFixed(1)}px,${(thing.y - 9.5 * k).toFixed(1)}px) rotate(${thing.r.toFixed(1)}deg) scale(${thing.z.toFixed(3)})`; };
  const hold = m => [m.x, m.y - 63 * k], ahead = m => { const r = box.getBoundingClientRect(), x = m.x + 38 * k; return [x + r.left > innerWidth - 22 * k ? m.x - 38 * k : x, m.y - 74 * k]; };
  const move = (o, secs, ease = 'power2.inOut') => new Promise(ok => G.to(thing, { ...o, duration: secs, ease, onComplete: ok, overwrite: true }));
  async function toss(a, b, id) { a.p.do('toss'); team.forEach(m => m.eye = thing); await wait(.24); if (token !== id) return; drum.hit('ka'); const [x, y] = hold(b), x0 = thing.x, y0 = thing.y, o = { t: 0 }, high = 86 * k + Math.abs(x - x0) * .12; b.p.do('catch', 3); await new Promise(ok => G.to(o, { t: 1, duration: .5 + Math.abs(x - x0) / 1500, ease: 'none', onUpdate: () => { const t = o.t; thing.x = x0 + (x - x0) * t; thing.y = y0 + (y - y0) * t - 4 * t * (1 - t) * high; thing.r = 360 * t * Math.sign(x - x0); }, onComplete: ok })); thing.r = 0; if (token !== id) return; b.p.do('hold2'); b.p.V.sq = -6; drum.hit('tek', .7); await wait(.3); }
  async function craft(m, act, secs, n, line, id) { if (token !== id) return; const [x, y] = ahead(m); m.p.dir = x < m.x ? -1 : 1; m.p.do(act, secs); say2(m, line[L], secs + .5); await move({ x, y }, .35); await wait(secs * .55); if (token !== id) return; show4(n); G.fromTo(thing, { z: 1.45 }, { z: 1, duration: .5, ease: 'back.out(3)' }); m.p.spark(6); drum.hit('riq'); await wait(secs * .45); if (token !== id) return; m.p.dir = 1; m.p.do('hold2'); const [a, b] = hold(m); await move({ x: a, y: b }, .28); }
  async function build() {
    const id = begin('work'); if (!id) return; const T = LINES.work, F = PROJECTS.filter(p => p.done), site = F[(build.n = (build.n ?? -1) + 1) % F.length], card = el('a', { className: 'made', href: '#' + site.id });
    card.append(el('span', { className: 'mbar' }, el('i'), el('i'), el('i'), el('b', { textContent: site.name[L] })), el('img', { src: `img/${site.id}.webp`, alt: '' }), el('span', { className: 'mgo', textContent: say('madeGo') }));
    if (calm || !G) { box.append(card); card.classList.add('on', 'still'); mode.end = () => card.remove(); return; }
    show4(0); box.append(thing.e); thing.z = 0; mode.end = () => { G.killTweensOf(thing); thing.e.remove(); card.classList.remove('on'); setTimeout(() => card.remove(), 400); }; mode.step = place;
    watch(W); W.p.seat = 0; W.p.do('type', 2.3); say2(W, T[0][L], 2.6); await wait(2.1); if (token !== id) return; [thing.x, thing.y] = [W.x + 6 * k, W.y - 40 * k]; W.p.do('hold2'); drum.hit('dum'); const [hx, hy] = hold(W); await move({ x: hx, y: hy, z: 1 }, .5, 'back.out(2)'); await wait(.35); if (token !== id) return;
    for (const [a, m, act, secs, n, line] of [[W, C, 'write', 2.1, 1, T[1]], [C, M, 'photo', 1.7, 2, T[2]], [M, V, 'film', 2, 3, T[3]], [V, S, 'inspect', 2.1, 4, T[4]]]) { await toss(a, m, id); await craft(m, act, secs, n, line, id); if (token !== id) return; }
    // everybody under it
    S.p.do('toss'); const cx = box.clientWidth * (small() ? .5 : L ? .33 : .67), gy = base(), gap = Math.min(56 * k, (box.clientWidth - 50 * k) / 4), w = small() ? Math.min(300, box.clientWidth - 24) : 360; team.forEach(m => m.eye = null); move({ x: cx, y: gy - 190 * k, r: 360 * 2 }, .9, 'power2.out');
    await Promise.all([...team].sort((a, b) => a.x - b.x || a.i - b.i).map((m, i) => go(m, cx + (i - 2) * gap, gy, { v: 250, dir: 1 }))); if (token !== id) return; thing.r = 0; team.forEach(m => m.p.do('lift', 99)); card.style.cssText = `width:${w}px;left:${cx - w / 2}px;top:${gy - 133 * k}px`; box.append(card); await move({ y: gy - 140 * k }, .3, 'power2.in'); if (token !== id) return; drum.hit('dum'); drum.hit('clap'); thing.e.remove(); card.classList.add('on'); team.forEach(m => { m.p.spark(10); m.p.V.sq = -8; }); say2(team[2], T[5][L], 5, gy - (gy - 133 * k) + card.offsetHeight + 12);
    await wait(9); if (token !== id) return; finish();
  }

  /* ---- dabke: hand in hand, six steps, with a drum ---- */
  const lights = el('canvas', { className: 'lights' }), lq = lights.getContext('2d'), floor = el('i', { className: 'floor' });
  function hang() { const n = 2, w = lights.width = Math.ceil(document.documentElement.clientWidth / n), h = lights.height = 44; lights.style.left = -box.getBoundingClientRect().left + 'px'; lights.style.width = w * n + 'px'; lights.bulbs = []; const spans = small() ? 2 : 5, col = ['#c8202f', '#f6f2e9', '#0f9a53', '#f0b23c']; for (let s = 0, c = 0; s < spans; s++) { const a = w * s / spans, l = w / spans, m = Math.round(l / 19); for (let i = 0; i < m; i++) { const t = (i + .5) / m; lights.bulbs.push([a + l * t | 0, 5 + 4 * t * (1 - t) * 19 | 0, col[c++ % 4]]); } } lights.span = [spans, w]; }
  function glow(b) { const [spans, w] = lights.span; lq.clearRect(0, 0, lights.width, 44); lq.fillStyle = '#5b4a3c'; for (let x = 0; x < w; x++) { const t = x * spans / w % 1; lq.fillRect(x, 3 + 4 * t * (1 - t) * 19 | 0, 1, 1); } lights.bulbs.forEach(([x, y, c], i) => { const lit = b < 0 || (i + Math.floor(b)) % 2 === 0; lq.fillStyle = c; if (lit) for (let r = 7; r > 2; r--) { lq.globalAlpha = .07 + (7 - r) * .025; for (let j = -r; j <= r; j++) { const q = Math.round(Math.sqrt(r * r - j * j)); lq.fillRect(x - q, y + 6 + j, q * 2 + 1, 1); } } lq.globalAlpha = 1; lq.fillStyle = '#5b4a3c'; lq.fillRect(x - 1, y, 3, 3); lq.fillStyle = c; lq.globalAlpha = lit ? 1 : .42; lq.fillRect(x - 2, y + 3, 5, 5); lq.fillRect(x - 1, y + 8, 3, 1); lq.fillRect(x, y + 9, 1, 1); if (lit) { lq.fillStyle = '#fff'; lq.globalAlpha = .9; lq.fillRect(x - 1, y + 4, 1, 2); } lq.globalAlpha = 1; }); }
  async function dance() {
    const id = begin('dance'); if (!id) return; drum.party(); const gy = base(), cx = box.clientWidth / 2, D = Math.min(77 * k, (box.clientWidth - 58 * k) / 4), row = [...team].sort((a, b) => a.x - b.x || a.i - b.i), lead = row[4], way = [1, 1, -1, -1, -1, -1, 1, 1], reach = Math.min(26 * k, Math.max(3, (box.clientWidth - 4 * D - 58 * k) / 4)); let song = null;
    hang(); box.append(lights, floor); lights.style.top = '-88px'; floor.style.cssText = `top:${gy}px;left:${cx}px;width:${4 * D + 170 * k}px`; host.classList.add('party'); requestAnimationFrame(() => { lights.classList.add('on'); floor.classList.add('on'); });
    mode.end = () => { drum.stop(); host.classList.remove('party'); lights.classList.remove('on'); floor.classList.remove('on'); setTimeout(() => { if (mode?.name !== 'dance') { lights.remove(); floor.remove(); } }, 600); team.forEach(m => { m.p.beat = 0; if (m.p.act === 'link') m.p.rest(); }); }; mode.step = () => glow(song ? song.beat() : -1);
    say2(lead, LINES.yalla[L], 1.5); lead.p.do('cheer', 1.2); await wait(.5); await Promise.all(row.map((m, i) => go(m, cx + (i - 2) * D, gy, { v: 260, dir: 1 }))); if (token !== id) return;
    row.forEach((m, i) => { Object.assign(m.p, { gap: D / 2 / k + 1, ends: i === 0 ? -1 : i === 4 ? 1 : 0, lead: i === 4, way: 1, beat: 0 }); m.p.do('link'); m.z = i === 4 ? 1 : 0; }); await wait(.5); if (token !== id) return; song = drum.play(112); let told = 0;
    await new Promise(ok => { mode.stop = ok; mode.step = () => { if (token !== id) return ok(); const b = song.beat(); glow(b); if (b >= 48) return ok(); const c = Math.max(0, b), n = Math.floor(c / 6), q = c - n * 6, e = Math.min(4, Math.floor(q) + SOFT((q % 1) * 1.7)) / 4, off = way.slice(0, n).reduce((a, v) => a + v, 0) * reach + way[n] * reach * (q < 4 ? e : 1); row.forEach((m, i) => { m.x = cx + (i - 2) * D + off; m.p.beat = c; m.p.way = way[n]; }); if (!told && b > 7) { told = 1; say2(lead, LINES.dabke[L], 5); } }; }); if (token !== id) return;
    drum.stop(); drum.hit('dum'); drum.hit('clap'); team.forEach((m, i) => { m.p.rest(); m.p.jump(190); m.p.spark(8); }); say2(row[2], LINES.hey[L], 1.4); await wait(1.3); if (token !== id) return; finish();
  }

  /* ---- starting and stopping ---- */
  const buttons = { work: $('#c-build'), dance: $('#c-dabke') }, label = () => { for (const [n, b] of Object.entries(buttons)) { const on = mode?.name === n; $('span', b).textContent = say(on ? 'crewStop' : n === 'work' ? 'crewWork' : 'crewDance'); b.setAttribute('aria-pressed', on); } };
  function begin(name) { const same = mode?.name === name; stop(); if (same) return 0; measure(); team.forEach(m => { m.goal = null; m.air = null; m.held = false; m.p.rest(); m.p.quiet = true; }); mode = { name, end() {}, step: null }; label(); return ++token; }
  function finish() { const m0 = mode; if (!m0) return; m0.end(); mode = null; token++; label(); clear(); team.forEach(m => { if (m.p.act !== 'idle') m.p.rest(); m.p.quiet = false; m.z = 0; if (Math.abs(m.x - m.hx) + Math.abs(m.y - m.hy) > 1 && !m.held && !m.air) home(m, 200); }); talkSoon(8); }
  function stop() { token++; clearTimeout(talkT); if (mode) finish(); else { clear(); team.forEach(m => { if (!m.air && !m.held && Math.abs(m.x - m.hx) > 1 && !m.goal) home(m, 120); }); } }
  buttons.work.onclick = build; buttons.dance.onclick = dance;

  /* ---- hello, hover, language, resizing ---- */
  const hello = { [TEE]: 'film', [GREEN]: 'specs', [SUIT]: 'lapels', [SWEATER]: 'sip', [HOODIE]: 'peace' };
  team.forEach(m => { m.b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || mode || held || m.air || m.goal) return; token++; clear(); m.p.do(hello[m.p.fit], 1.8); talkSoon(10); }); m.b.addEventListener('focus', () => { if (m.b.matches(':focus-visible') && !mode) m.p.jump(110); }); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !inView) return; for (const m of team) { if (m.eye) continue; const r = m.c.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2; m.p.look = Math.abs(dx) < 40 ? 0 : Math.sign(dx); m.p.lookY = 0; } }, { passive: true });
  new IntersectionObserver(([e]) => { const was = inView; inView = e.isIntersecting; if (inView && !was) talkSoon(calm ? 9e5 : 3.4); if (!inView && was) { stop(); team.forEach(m => { m.goal = null; m.air = null; m.x = m.hx; m.y = m.hy; m.z = 0; m.p.rest(); m.p.quiet = false; put(m); }); } }, { threshold: .2 }).observe(box);
  addEventListener('resize', () => { stop(); team.forEach(m => m.p.scale(size())); requestAnimationFrame(() => { measure(); team.forEach(m => { m.goal = null; m.x = m.hx; m.y = m.hy; put(m); }); }); }); bus.on('beforelang', stop); bus.on('lang', () => { label(); requestAnimationFrame(measure); }); bus.on('open', () => setTimeout(measure, 400)); label();
  if (G) { G.ticker.add(tick); if (!calm) G.from('#lineup button', { y: -260, opacity: 0, duration: .8, ease: 'bounce.out', stagger: .13, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#lineup', start: 'top 82%', once: true, onEnter: () => team.forEach((m, i) => setTimeout(() => { measure(); if (mode) return; m.p.do(i % 2 ? 'wave' : 'idle', 1.6); m.p.spark(4); }, 700 + i * 130)) } }); }
  return { team, by, build, dance, stop, talk, measure, get mode() { return mode?.name; }, grabTest: (i, x, y) => { d = { m: team[i], x, y, l: 0, t: 0 }; grab(d); }, get box() { return box; } };
})();
