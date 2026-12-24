// The two Tetas from the Teta & Teta website. On that project's page they climb out of the picture of the site and feed pixel Faris until he can't move.
const TATLAS = {"tb_jo":[0,0,62,60],"tb_eg":[63,0,62,60],"th_jo":[126,0,54,56],"th_eg":[181,0,54,56],"ta_jo":[236,0,17,38],"ta_eg":[0,61,17,38],"pot":[18,61,34,26],"mansaf":[53,61,40,24],"tray":[94,61,42,16],"sp":[137,61,24,13],"sp_rice":[162,61,24,13],"sp_green":[187,61,24,13],"sp_sweet":[212,61,24,13],"ts_jo":[237,61,14,5],"ts_eg":[0,100,14,5]};
const TETA = { img: {}, get ready() { return this.wait ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => PAL.ready.then(() => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); for (const [n, [x, y, w, h]] of Object.entries(TATLAS)) this.img[n] = { w, h, d: new Uint32Array(g.getImageData(x, y, w, h).data.buffer.slice(0)) };
  // her hands are his hands, a little lighter
  for (const n of ['fist', 'open', 'point', 'flat']) { const s = PAL.img['h_' + n]; this.img['h_' + n] = { w: s.w, h: s.h, d: s.d.map(v => { if (v >>> 24 < 128) return 0; const r = v & 255, q = v >> 8 & 255, b = v >> 16 & 255; return rgba(Math.min(255, r * .98 + 14), Math.min(255, q * 1.06 + 18), Math.min(255, b * 1.2 + 24)); }) }; } this.ok = true; ok(); }); i.onerror = no; i.src = 'img/teta-rig.png'; }); } };
const TC = { lash: hex('#2a1712'), iris: hex('#38221a'), lit: hex('#fffdf2'), white: hex('#fff6e6'), brow: hex('#a3958a'), browE: hex('#8b7466'), line: hex('#c08562'), fold: hex('#a9694a'), blush: hex('#ec9483'), blush2: hex('#e27f70'), lip: hex('#a8483a'), lip2: hex('#cf7a66'), hole: hex('#5a1f1a'), tongue: hex('#d9705f'), tooth: hex('#fffaf0'), gold: hex('#d9a441'), gold2: hex('#f8dc92'), gold3: hex('#9a6b22') };

class Teta extends Pal {
  constructor(canvas, who, size = 1) { super(canvas, { size, still: true }); this.who = who; this.aim = [40, -92]; this.dish = null; this.load = null; this.len = 1.3; this.at1 = this.at2 = null; }
  scale(size) { super.scale(size); this.c.style.margin = '0'; }
  feed(load, len = 1.3) { this.load = null; this.next_ = load; this.len = len; this.from = this.w2 ? [this.w2[0] - PAL.GX, this.w2[1] - PAL.GY] : [24, -42]; this.do('feed', len); }
  pose(T, S, dt) {
    const t = this.t, a = this.at, A = this.act, s = Math.sin, eye = this.look * this.dir, br = calm ? 0 : s(t * 1.9 + this.who * 2.2), dish = this.dish, near = (x, y, b = 1) => { S.t1 = [x, y, b]; }, far = (x, y, b = 1) => { S.t2 = [x, y, b]; };
    Object.assign(T, { turn: .3, a1: -.14, e1: .16, a2: .14, e2: -.16, f1x: -9, f2x: 9, y: .4 + br * .4, hy: -br * .5, hx: 0, yaw: 10 + CLAMP(eye, -1, 1) * 22, ly: CLAMP(this.lookY, -1, 1) * 1.6, w1: 0, w2: 0 }); S.h1 = S.h2 = 'fist'; S.brow = 0; S.sp = 0; if (eye < -.25) S.eyes = 'left'; else if (eye > .25) S.eyes = 'right';
    const hold = () => { if (dish === 'tray') { near(4, -36, 1); far(33, -36, 1); S.dish = [18, -37]; } else if (dish) { const pot = dish === 'pot'; near(pot ? 7 : 6, pot ? -34 : -31, 1); far(pot ? 30 : 31, pot ? -36 : -31, 1); S.dish = [18, -33]; } };
    if (this.wind > 0) { T.y = 9; T.sq = -7; T.a1 = -.9; T.a2 = .9; hold(); return; }
    if (A === 'leap' || this.hop > 0) { const v = A === 'leap' ? this.vy ?? 0 : -this.hv / 165, q = CLAMP(v * .5 + .5); T.turn = .5; T.lean = LERP(.14, -.04, q); T.a1 = LERP(-2.3, -1.7, q); T.a2 = LERP(2.3, 1.7, q); T.e1 = -.3; T.e2 = .3; S.h1 = S.h2 = 'open'; T.f1x = -7; T.f2x = 7; T.f1y = LERP(9, 1, q); T.f2y = LERP(6, 0, q); T.sq = 4; T.bag = LERP(-.8, .9, q); S.eyes = 'happy'; S.mouth = 'grin'; S.snap = 26; if (dish) { S.h1 = 'fist'; hold(); } return; }
    hold();
    if (this.speed > 6) { // small quick steps, and the whole dress swings
      this.phase = (this.phase + (this.gone || 0) / 27) % 1; const f = this.phase * TAU, st = 7; S.snap = 60; T.turn = .75; T.f1x = -4 + Math.cos(f) * st; T.f1y = Math.max(0, -s(f)) * 3.4; T.f2x = 4 - Math.cos(f) * st; T.f2y = Math.max(0, s(f)) * 3.4; T.y = -Math.abs(s(f)) * 1.6 + 1; T.lean = .05 + s(f) * .05; T.tilt = -s(f) * .05; T.bag = s(f) * .55; T.yaw = 24; S.eyes = 'right'; if (!dish) { T.a1 = s(f) * .5; T.e1 = .5; } T.a2 = -s(f) * .5; T.e2 = .5; if (this.speed > 120 && Math.random() < dt * 7) this.dust(1); this.over_(T, S, t, s); return; }
    switch (A) {
      case 'feed': { // down to the plate, a good scoop, and all the way to his mouth
        const u = CLAMP(a / this.len), [mx, my] = this.aim, P0 = this.from, py = dish === 'tray' ? -46 : dish === 'pot' ? -52 : -47, px = dish === 'tray' ? 15 : 17; let x, y, g; S.sp = 1; S.exact = true; T.turn = .42; T.yaw = 20;
        const at = (bx, by, ang) => [bx - 14.5 * Math.cos(ang), by - 14.5 * Math.sin(ang), ang];
        if (u < .22) { const e = SOFT(u / .22), q = at(px + 6, py, .75); x = LERP(P0[0], q[0], e); y = LERP(P0[1], q[1], e) - s(e * Math.PI) * 9; g = LERP(-.2, .75, e); T.ly = 1.8; }
        else if (u < .36) { const e = (u - .22) / .14; [x, y, g] = at(px + 6 + s(e * Math.PI) * 3, py + s(e * Math.PI) * 5, LERP(.75, -.1, SOFT(e))); T.ly = 1.8; if (e > .5) this.load = this.next_; }
        else if (u < .68) { const e = SOFT((u - .36) / .32), q0 = at(px + 6, py, -.1), q1 = at(mx - 3, my + 1, -.32); x = LERP(q0[0], q1[0], e); y = LERP(q0[1], q1[1], e) - s(e * Math.PI) * 7; g = LERP(-.1, -.32, e) + s(e * 20) * .05 * (1 - e); T.lean = .07 * e; T.y = -3 * e; S.mouth = 'o'; }
        else if (u < .84) { [x, y, g] = at(mx - 3, my + 1, -.32); T.lean = .07; T.y = -3; S.mouth = 'o'; if (u > .75) this.load = null; }
        else { const e = SOFT((u - .84) / .16), q1 = at(mx - 3, my + 1, -.32); x = LERP(q1[0], 25, e); y = LERP(q1[1], -44, e); g = LERP(-.32, -.5, e); S.eyes = 'happy'; S.mouth = 'grin'; }
        far(x, y, -1); S.ang = g; if (u > .4 && u < .84) S.eyes = 'right'; break; }
      case 'wag': far(26 + s(a * 10) * 2, -60, -1); S.sp = 1; S.ang = -1.25 + s(a * 10) * .32; T.lean = .06; T.hx = 1.5; T.yaw = 22; S.brow = 1; S.mouth = 'flat'; T.hy = Math.max(0, s(a * 10)) * 1.2; if (!dish) { near(-17, -30, -1); } break;
      case 'offer': T.lean = .05 + s(a * 5) * .02; T.yaw = 20; S.eyes = 'happy'; S.mouth = 'grin'; far(27, -39, 1); if (dish) S.dish = [22 + s(a * 5) * 1.5, -42]; near(10, -40, 1); break;
      case 'look': T.lean = .09; T.hx = 3; T.yaw = 26; near(-6, -30, -1); far(8, -30, 1); S.eyes = 'right'; S.brow = -1; break; // leaning in to have a good look at him
      case 'pinch': far(this.aim[0] - 3 + s(a * 16) * 1.6, this.aim[1] + 3, -1); S.h2 = 'flat'; T.lean = .06; T.y = -3; T.yaw = 20; S.eyes = 'happy'; S.mouth = 'grin'; break;
      case 'cheer': { const u = Math.abs(s(a * 7.5)); T.a2 = 2.1 + u * .25; T.e2 = .35; S.t2 = null; if (!dish) { T.a1 = -2.1 - u * .25; T.e1 = -.35; } T.y = 4 * (1 - u) - 1; T.f1y = T.f2y = u > .55 ? (u - .55) * 16 : 0; T.sq = u * 4 - 2; S.snap = 30; S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'clap': { const u = Math.abs(s(a * 11)) * 5; near(4 - u, -36, 1); far(7 + u, -36, -1); S.h1 = S.h2 = 'flat'; S.eyes = 'happy'; S.mouth = 'grin'; T.bag = s(a * 11) * .15; break; }
      case 'wave': S.t2 = null; T.a2 = 2.05 + s(a * 2) * .05; T.e2 = .45 + s(a * 12) * .4; S.h2 = 'open'; T.tilt = .04; S.eyes = 'happy'; S.mouth = 'grin'; break;
      case 'laugh': if (!dish) near(6, -32, 1); T.y = 1 + Math.abs(s(a * 14)) * 1.8; T.hy = Math.abs(s(a * 14 + .6)) * 1.6 - 1; T.lean = -.05; S.eyes = 'happy'; S.mouth = 'grin'; T.bag = s(a * 14) * .2; break;
      case 'gasp': if (!dish) { near(1, -62, 1); far(20, -58, -1); S.over = true; } S.h1 = S.h2 = 'open'; T.y = -2; S.eyes = 'wide'; S.mouth = 'o'; S.brow = -1; break;
      default: { const w = calm ? 0 : s(t * .7 + this.who); T.x += w * .9; T.lean += w * .014; if (this.spoon) { far(27, -44 + br, -1); S.sp = 1; S.ang = -.55; } }
    }
    this.over_(T, S, t, s);
  }
  over_(T, S, t, s) { if (this.say > 0) { const m = Math.floor(t * 9) % 4; S.mouth = m === 0 ? 'smile' : m === 2 ? 'o' : 'talk'; T.hy += Math.max(0, s(t * 6.3)) * 1; T.tilt += s(t * 2.7) * .03; if (S.eyes === 'happy' && S.brow === 1) S.eyes = ''; } if (this.shut > 0 && !/happy|blink/.test(S.eyes)) S.eyes = 'blink'; if (T.bag === 0) T.bag = T.lean * -1.6 + s(t * 1.3) * .05; }

  /* ---- drawing ---- */
  bell(D, im, x, by, lean, sway, sq) { const { w, h, d } = im, W = PAL.W, n = Math.round(h * sq); for (let j = 0; j < n; j++) { const Y = Math.min(h - 1, j / sq | 0), yy = Math.round(by - n + j), q = Y / h, off = Math.round(x + (h - Y) * lean + sway * q * q * 7) - (w >> 1); if (yy < 0 || yy >= PAL.H) continue; for (let i = 0; i < w; i++) { const p = d[Y * w + i], xx = off + i; if (p && xx >= 0 && xx < W) D[yy * W + xx] = p; } } }
  look_(D, cx, cy, tilt, yaw, nod, eyes, mouth, brow) { // her face: everything slides a little inside the scarf when she turns
    const o = Math.round(CLAMP(yaw, -34, 34) / 34 * 4.4), v = Math.round(nod), eg = this.who === 1, put = (i, j, c) => { if ((i / 12.4) ** 2 + (j / 14.8) ** 2 < 1) this.put(D, Math.round(cx + i - j * tilt), Math.round(cy + j), c); }, side = s => s * 5 + (s * o > 0 ? Math.round(o * .62) : o), B = eg ? TC.browE : TC.brow;
    for (const s of [-1, 1]) { const e = side(s), c = s * 8 + Math.round(o * .8);
      for (const [i, j, k] of [[-1, 4, 1], [0, 4, 1], [1, 4, 1], [-2, 5, 1], [-1, 5, 0], [0, 5, 0], [1, 5, 0], [2, 5, 1], [-1, 6, 1], [0, 6, 1], [1, 6, 1]]) put(c + i, j + v, k ? TC.blush : TC.blush2);
      put(s * 5 + o, 8 + v, TC.line); put(s * 6 + o, 7 + v, TC.line);
      const b = brow === 1 ? [-7, -7, -6, -6, -5] : brow === -1 ? [-8, -9, -9, -9, -8] : [-7, -8, -8, -8, -7]; for (let i = -2; i <= 2; i++) put(e + i * s * -1, b[brow === 1 ? i + 2 : i + 2] + v, B);
      if (eyes === 'happy' || eyes === 'blink') { const up = eyes === 'happy'; put(e - 2, up ? 0 : -1 + v, TC.lash); put(e + 2, up ? 0 : -1 + v, TC.lash); for (let i = -1; i <= 1; i++) put(e + i, (up ? -1 : 0) + v, TC.lash); if (!up) { put(e - 2, -1 + v, TC.fold); put(e + 2, -1 + v, TC.fold); } }
      else { const g = eyes === 'left' ? -1 : eyes === 'right' ? 1 : 0, w = eyes === 'wide', y0 = w ? -4 : -3; for (let i = -2; i <= 2; i++) put(e + i, y0 + v, Math.abs(i) === 2 && !w ? TC.fold : TC.lash); for (let j = y0 + 1; j <= 1; j++) for (let i = -2; i <= 2; i++) put(e + i, j + v, j === 1 && !w ? (Math.abs(i) < 2 ? TC.line : 0) || TC.line : TC.white); for (let j = y0 + 1; j <= 0; j++) for (let i = -1; i <= 1; i++) put(e + i + g, j + v, TC.iris); put(e + g, -1 + v, TC.lit); if (w) for (let i = -2; i <= 2; i++) put(e + i, 1 + v, TC.white); }
      put(e + s * 3, 2 + v, TC.line); put(e, 3 + v, TC.line); if (Math.abs(o) < 4 || s * o < 0) put(e + s * 4, -1 + v, TC.line);
      if (eg) { for (let q = 0; q < 26; q++) { const u = q / 26 * TAU, i = Math.round(Math.cos(u) * 4.6), j = Math.round(Math.sin(u) * 4.4) - 1; put(e + i, j + v, u > 3.3 && u < 5 ? TC.gold2 : u > .3 && u < 1.8 ? TC.gold3 : TC.gold); } put(e - 2, -3 + v, TC.lit); } }
    if (eg) for (let i = side(-1) + 5; i <= side(1) - 5; i++) put(i, -2 + v, TC.gold);
    put(o - 1 + (o > 0), 3 + v, TC.line); put(o + (o > 0), 3 + v, TC.fold); put(o + 1 + (o > 0), 3 + v, TC.line); put(o + (o > 0), 1 + v, hex('#ffe2c6'));
    const m = Math.round(o * .9), y = 9 + v, row = (a, b, j, c) => { for (let i = a; i <= b; i++) put(m + i, y + j, c); };
    if (mouth === 'talk') { row(-2, 2, -1, TC.lip); row(-2, 2, 0, TC.hole); row(-1, 1, 1, TC.tongue); row(-1, 1, 2, TC.lip2); put(m - 1, y, TC.tooth); put(m + 1, y, eg ? TC.gold : TC.tooth); }
    else if (mouth === 'o') { row(-1, 1, -1, TC.lip); row(-1, 1, 0, TC.hole); row(-1, 1, 1, TC.hole); row(-1, 1, 2, TC.lip2); }
    else if (mouth === 'grin') { row(-4, 4, -1, TC.lip); row(-3, 3, 0, TC.tooth); put(m + (eg ? 2 : -1), y, eg ? TC.gold : TC.hole); row(-2, 2, 1, TC.hole); row(-1, 1, 2, TC.lip2); put(m - 4, y - 2, TC.line); put(m + 4, y - 2, TC.line); }
    else if (mouth === 'flat') row(-2, 2, 0, TC.lip);
    else { put(m - 3, y - 1, TC.lip); put(m + 3, y - 1, TC.lip); row(-2, 2, 0, TC.lip); row(-1, 1, 1, TC.lip2); }
  }
  body(D) {
    if (!TETA.ok) return; const P = this.P, S = this.S, I = TETA.img, id = this.who ? '_eg' : '_jo', sq = CLAMP(1 + P.sq * .012, .82, 1.14), gx = PAL.GX, gy = PAL.GY, tn = CLAMP(P.turn), ln = P.lean, rx = gx + P.x, by = gy - 2 + Math.min(1, P.y), sin = Math.sin, cos = Math.cos;
    for (const [x, y] of [[P.f2x, P.f2y], [P.f1x, P.f1y]]) { const im = I['ts' + id]; for (let j = 0; j < im.h; j++) for (let i = 0; i < im.w; i++) { const p = im.d[j * im.w + i]; if (p) this.put(D, Math.round(rx + x - 6 + i), Math.round(gy - 5 - y + j), p); } }
    this.bell(D, I['tb' + id], rx, by, ln, P.bag, sq); const nx = rx + 50 * ln + P.hx, ny = by - 47 * sq + P.hy, tilt = P.tilt + ln * .5, th = I['th' + id], hands = [], front = [], head = () => { this.slab(D, th, nx, ny, tilt, th.h); this.look_(D, nx + 33.5 * tilt - .5, ny - 33.5, tilt, P.yaw, P.ly, S.eyes, S.mouth, S.brow); };
    const arm = (n, ox, a, e, to, hand) => { // either swinging freely, or reaching for a point with as much sleeve as it takes
      const A = [rx + ox + 49 * ln, by - 49 * sq], key = n === 'w1' ? 'at1' : 'at2'; let E, W, L = 15;
      if (to) { let h = this[key] || (this[n] ? [this[n][0] - gx, this[n][1] - gy] : [to[0], to[1]]); const m = S.exact && n === 'w2' ? 1 : .38; h = this[key] = [h[0] + (to[0] - h[0]) * m, h[1] + (to[1] - h[1]) * m]; W = [gx + h[0], gy + h[1]]; const X = W[0] - A[0], Y = W[1] - A[1], d = Math.max(4, Math.hypot(X, Y)); L = 15 * Math.max(1, d / 29.4); const u = Math.atan2(X, Y) - Math.acos(CLAMP(d / (2 * L), -1, 1)) * to[2]; E = [A[0] + sin(u) * L, A[1] + cos(u) * L]; }
      else { this[key] = null; const f = a + e; E = [A[0] + sin(a) * L, A[1] + cos(a) * L]; W = [E[0] + sin(f) * L, E[1] + cos(f) * L]; }
      const f = Math.atan2(W[0] - E[0], W[1] - E[1]), go = () => this.limb(D, I['ta' + id], A, E, W, 19); W[1] < A[1] - 4 ? front.push(go) : go(); this[n] = [W[0], W[1], f]; const h = I['h_' + hand]; if (h) hands.push(() => this.spin(D, h, h.w / 2 - .5, 1, W[0], W[1], -f, 1, n === 'w1' && f < 0)); };
    const plate = () => { if (!S.dish || !this.dish) return; const im = I[this.dish], [x, y] = S.dish, X = Math.round(rx + x + 34 * ln - im.w / 2), Y = Math.round(by + 2 + y - im.h + 8 + sin(this.t * 2) * .4); for (let j = 0; j < im.h; j++) for (let i = 0; i < im.w; i++) { const p = im.d[j * im.w + i]; if (p) this.put(D, X + i, Y + j, p); } if (Math.random() < .10 && this.dish !== 'tray') this.bits.push({ x: X + im.w * (.3 + Math.random() * .4), y: Y + 2, vx: rnd(-3, 3), vy: -rnd(9, 15), life: rnd(.5, .9), c: '#fff4e2', s: 2 }); };
    const spoon = () => { if (!S.sp) return; const w = this.w2, im = I[this.load ? 'sp_' + this.load : 'sp'], g = S.ang; this.spin(D, im, 3, 8.5, w[0], w[1], g); const h = I.h_fist; this.spin(D, h, h.w / 2 - .5, 4, w[0], w[1], g - Math.PI / 2); };
    arm('w1', LERP(-15, -9, tn), P.a1, P.e1, S.t1, S.h1); arm('w2', LERP(15, 11, tn), P.a2, P.e2, S.t2, S.sp ? null : S.h2); plate(); if (!S.over && !front.length) hands.forEach(f => f()); head(); front.forEach(f => f()); if (S.over || front.length) hands.forEach(f => f()); spoon();
  }
}

const tetas = (() => {
  const G = window.gsap, root = $('#guide'), { pal, at, small } = guide, W = () => innerWidth, H = () => innerHeight, lerp = LERP, soft = SOFT; let on = false, site = null;

  /* ---- the two small ones in the picture of his website, square for square as that site draws them ---- */
  const K = { skin: '#e8b48f', skinD: '#c98d6a', eye: '#2a1e17', blush: '#e8897a', mouth: '#8e3b2c', line: '#2a1e17', shoe: '#3a2a22', glass: '#c58f3a' }, DRESS = [{ h: '#f6f1e7', hd: '#d8cdb9', d: '#2a2320', dd: '#1c1715' }, { h: '#b5532e', hd: '#88391c', d: '#2c6a61', dd: '#1f4d47' }];
  function mini(c, who, pose, f, look = 0) {
    const w = 20, h = 26, P = DRESS[who], g = Array.from({ length: h }, () => Array(w).fill(null)), put = (x, y, q) => { if (x >= 0 && x < w && y >= 0 && y < h) g[y][x] = q; }, box = (a, b, x, y, q) => { for (let j = b; j <= y; j++) for (let i = a; i <= x; i++) put(i, j, q); };
    box(5, 12, 14, 17, P.d); box(4, 18, 15, 22, P.d); box(4, 22, 15, 22, P.dd); if (!who) { [[8, 13], [10, 13], [9, 14], [11, 14], [8, 15], [10, 15], [9, 16], [11, 16]].forEach(([x, y]) => put(x, y, '#c0392b')); for (let x = 4; x <= 15; x += 2) put(x, 21, '#c0392b'); } else [[6, 14], [13, 16], [8, 19], [12, 20], [10, 17], [6, 20], [14, 13]].forEach(([x, y]) => put(x, y, '#f6f1e7'));
    box(6, 23, 8, 23, K.shoe); box(11, 23, 13, 23, K.shoe); box(7, 1, 12, 1, P.h); box(6, 2, 13, 2, P.h); box(5, 3, 14, 9, P.h); box(4, 10, 15, 11, P.h); box(4, 11, 15, 11, P.hd); put(5, 9, P.hd); put(14, 9, P.hd); box(8, 3, 11, 3, K.skin); box(7, 4, 12, 8, K.skin); box(8, 9, 11, 9, K.skin);
    if (who) [[7, 4], [8, 4], [11, 4], [12, 4], [7, 5], [12, 5], [9, 5], [10, 5]].forEach(([x, y]) => put(x, y, K.glass)); const shut = f % 19 === 0; put(8 + (who ? 0 : look), 5, shut ? K.skinD : K.eye); put(11 + (who ? 0 : look), 5, shut ? K.skinD : K.eye); put(7, 7, K.blush); put(12, 7, K.blush); if (/talk|cheer/.test(pose) && f % 2) box(9, 7, 10, 8, K.mouth); else { put(9, 8, K.mouth); put(10, 8, K.mouth); put(8, 7, K.skinD); put(11, 7, K.skinD); }
    const arm = (p, e) => { p.forEach(([x, y]) => put(x, y, P.d)); put(e[0], e[1], K.skin); }, l = [[[4, 12], [4, 13], [4, 14], [4, 15], [4, 16]], [4, 17]], r = [[[15, 12], [15, 13], [15, 14], [15, 15], [15, 16]], [15, 17]], b = f % 2;
    if (pose === 'cheer') { arm(b ? [[4, 11], [3, 10], [3, 9]] : [[4, 11], [4, 10], [4, 9]], b ? [3, 8] : [4, 8]); arm(b ? [[15, 11], [16, 10], [16, 9]] : [[15, 11], [15, 10], [15, 9]], b ? [16, 8] : [15, 8]); } else { arm(...l); if (pose === 'wave') arm(b ? [[15, 12], [16, 11], [16, 10], [17, 9]] : [[15, 12], [16, 11], [17, 10], [18, 9]], b ? [17, 8] : [18, 8]); else if (pose === 'point') { arm([[15, 12], [16, 11], [17, 10]], [17 + b, 9]); put(17 + b, 8, K.skin); } else arm(...r); }
    const q = c.getContext('2d'); q.clearRect(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = g[y][x] || (g[y - 1]?.[x] || g[y + 1]?.[x] || g[y][x - 1] || g[y][x + 1] ? K.line : null); if (v) { q.fillStyle = v; q.fillRect(x, y, 1, 1); } }
  }
  bus.on('case', i => { site = null; if (PROJECTS[i].id !== 'teta' || calm || !G) return; TETA.ready; const img = $('.win img', page), box = el('div', { className: 'pane' }), gap = el('img', { className: 'gap', src: 'img/teta-gap.webp', alt: '' }); img.replaceWith(box); const M = [0, 1].map(w => { const c = el('canvas', { width: 20, height: 26 }), b = el('button', { type: 'button', className: 'mini m' + w }, c); b.setAttribute('aria-label', L_(LINES.tetas.call)); b.onclick = () => visit(); return { b, c, w, pose: 'stand', look: 0 }; }); box.append(img, gap, el('i', { className: 'gap2' }), ...M.map(m => m.b)); site = { box, gap, M, win: box.parentNode, awake: false, f: 0, t: 0 }; const p = $('.chead > p', page), b = site.btn = el('button', { type: 'button', className: 'btn ink', onclick: () => visit() }, el('span', { textContent: L_(LINES.tetas.call) })), d = el('div', { className: 'pcall' }); p.replaceWith(d); d.append(p, b); });
  const L_ = t => t[L], wake = v => { if (site) { site.awake = v; site.box.classList.toggle('awake', v); site.t = 1; } };

  /* ---- a Teta outside the picture ---- */
  let two = [], Z = 1; const u = () => pal.k * Z;
  function come(who, x, y, z, dish) { const c = el('canvas', { className: 'runner tetac' }); root.append(c); const p = new Teta(c, who, pal.size); p.on = true; p.dish = dish; p.spoon = true; return { who, c, p, x, y, z, goal: null, say: null }; }
  const place = m => { const k = m.p.k; m.c.style.transformOrigin = `${PAL.GX * k}px ${PAL.GY * k}px`; m.c.style.transform = `translate(${(m.x - PAL.GX * k).toFixed(1)}px,${(m.y - PAL.GY * k).toFixed(1)}px) scale(${m.z.toFixed(3)})`; };
  function step(t, ms) {
    const dt = Math.min(.05, ms / 1000); if (site?.awake && (site.t += dt) > .17) { site.t = 0; site.f++; site.M.forEach(m => m.b.hidden || mini(m.c, m.w, m.pose, site.f + m.w * 7, m.look)); }
    for (const m of two) {
      if (m.fly) { const q = m.fly; q.t = Math.min(1, q.t + dt / q.secs); const e = q.t; m.x = lerp(q.x0, q.x1, e); m.y = lerp(q.y0, q.y1, q.into ? e : e * e * (3 - 2 * e)) - 4 * e * (1 - e) * q.high; m.z = lerp(q.z0, q.z1, q.into ? e * e : soft(e * 1.25)); m.p.act = 'leap'; m.p.vy = (e - .45) * 2.1; if (e >= 1) { m.fly = null; m.p.rest(); if (!q.into) { m.p.V.sq = -16; m.p.dust(8); drum.hit('dum', .7); } q.ok(); } }
      else if (m.goal) { const g = m.goal, x = typeof g.x === 'function' ? g.x() : g.x, dx = x - m.x, st = Math.sign(dx) * Math.min(Math.abs(dx), g.v * u() * dt); if (m.p.act !== 'idle') m.p.rest(); m.x += st; if (Math.abs(st) > .02) { m.p.dir = Math.sign(st); m.p.walk(st / m.z, dt); } if (Math.abs(dx - st) < .6) { m.goal = null; m.p.walk(0, dt); g.ok(); } }
      else { m.p.walk(0, dt); if (m.keep) m.x += (m.keep() - m.x) * Math.min(1, dt * 7); } // stand close, but let the belly push her back
      if (pal.lips) m.p.aim = [(at.x + (pal.lips[0] - PAL.GX) * u() * pal.dir - m.x) * m.p.dir / (m.p.k * m.z), (at.y + (pal.lips[1] - PAL.GY) * u() - m.y) / (m.p.k * m.z)];
      place(m); if (m.say) seat(m);
    }
    site?.M.forEach(m => m.say && seat(m));
  }
  const walk = (m, x, v = 105) => new Promise(ok => { m.keep = null; m.goal = { x, v, ok }; }), fly = (m, x1, y1, z1, secs, high, into) => new Promise(ok => { m.keep = null; if (Math.abs(x1 - m.x) > 4) m.p.dir = Math.sign(x1 - m.x); m.fly = { t: 0, secs, high, into, x0: m.x, y0: m.y, z0: m.z, x1, y1, z1, ok }; });
  function seat(m) { const e = m.say, w = e.offsetWidth, h = e.offsetHeight; let x, y; if (m.b) { const r = m.b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; } else { const by = Math.abs(m.x - at.x) < 110 * u(); x = m.x + (by ? (m.who ? 1 : -1) * 26 * u() : 0); y = by ? Math.min(m.y - 104 * m.p.k * m.z, at.y - 112 * u()) : m.y - 104 * m.p.k * m.z; } e.style.transform = `translate(${Math.max(10, Math.min(W() - w - 10, x - w / 2)).toFixed(1)}px,${Math.max(70, y - h - 9).toFixed(1)}px)`; }
  const hush = m => { clearTimeout(m.sayT); m.say?.remove(); m.say = null; }, quiet = () => { guide.hush(); two.forEach(hush); site?.M.forEach(hush); };
  function talk(m, t, secs = 1.3 + L_(t).length / 17) { quiet(); const e = m.say = el('p', { className: 'say', textContent: L_(t) }); e.setAttribute('aria-hidden', 'true'); root.append(e); snug(e); seat(m); m.p?.talk(Math.min(secs, L_(t).length / 15)); m.sayT = setTimeout(() => hush(m), secs * 1000); return secs; }
  const me = (t, secs = 1.4 + L_(t).length / 17) => { quiet(); guide.speak(L_(t), secs); return secs; };

  /* ---- the visit ---- */
  function visit() {
    if (on || calm || !G || !page.open || !site) return; if (store.get('faris-pal') === 'off') { guide.back(); at.x = L ? 60 : W() - 60; at.y = H() - 10; } if (guide.asked) guide.open(false); if (guide.mode) guide.free(guide.mode); on = true; const S = site, T = LINES.tetas;
    TETA.ready.then(() => { if (!page.open || site !== S) { on = false; return; } play.scene(async d => {
      G.ticker.add(step); pal.hat = null; pal.look = pal.lookY = 0; pal.rise = pal.rock = 0; S.btn.disabled = true; d.undo(() => { S.btn.disabled = false; G.ticker.remove(step); quiet(); two.forEach(m => { m.p.on = false; PAL.all.delete(m.p); m.c.animate([{ opacity: 1 }, { opacity: 0 }], 200).onfinish = () => m.c.remove(); }); two = []; S.M.forEach(m => m.b.hidden = false); if (site === S) wake(false); pal.rise = pal.rock = 0; if (pal.full) { pal.digest = .042; pal.onempty = () => { if (guide.mode || guide.busy || guide.asked || guide.held || !root.classList.contains('in')) return; pal.do('hips', 1.8); guide.speak(L_(T.hungry), 2.2); }; } root.classList.remove('feast'); on = false; });
      d.me.tap = () => { pal.V.belly += 9; pal.V.sq -= 4; drum.hit('dum', .7); if (pal.full > .5 && !guide.busy && !two.some(m => m.say)) me(T.poke, 1.6); };
      { const px = Math.max(1, devicePixelRatio || 1), most = (W() - 8) / 250; let q = Math.max(1, Math.round((W() < 600 ? 1.33 : H() < 700 ? 1.5 : H() < 1000 ? 1.9 : small() ? 1.9 : 2.6) * px)); while (q > 1 && q / px > most) q--; Z = Math.max(1, q / px / pal.k); } const g = H() - 10, // whole pixels, as big as the screen allows
        k = pal.k, edge = Math.min(W() / 2, 122 * k * Z), cx = Math.max(edge, Math.min(W() - edge, W() * (small() ? .5 : L ? .3 : .655))), s = S.box.offsetWidth / 1440;
      // he smells it first, and the picture rolls down to where they stand
      if (Math.abs(at.y - g) > 12) await d.leap(Math.max(60, Math.min(W() - 60, at.x)), g, .5, 60); pal.do('awe', 1.7); me(T.smell, 1.7); const r0 = S.win.getBoundingClientRect(), seen = r0.top < H() * .66 && r0.bottom > H() * .4, to = Math.max(0, Math.min(S.win.scrollHeight - S.win.clientHeight, 1105 * s - (H() * (small() ? .7 : .74) - r0.top))); if (seen && Math.abs(to - S.win.scrollTop) > 20) G.to(S.win, { scrollTop: to, duration: 1.1, ease: 'power3.inOut' }); if (seen) wake(true); await d.wait(1.45);
      const spot = i => { const r = S.box.getBoundingClientRect(); return [r.left + r.width * (.80903 + .06667 * i), r.top + r.height * .43155, r.height * .040625]; }, inView = () => { const [, y] = spot(0), q = S.win.getBoundingClientRect(); return y > Math.max(60, q.top) && y < Math.min(H() - 20, q.bottom + 4); }, out = inView();
      if (out) { S.M.forEach(m => { m.pose = 'stand'; m.look = at.x > spot(0)[0] ? 1 : -1; }); wake(true); S.M[0].pose = 'point'; talk(S.M[0], T.thin, 1.8); pal.do('gasp', .9); await d.wait(1.6); hush(S.M[0]); S.M.forEach(m => m.pose = 'cheer'); S.M.forEach(m => m.c.animate([{ scale: '1 1' }, { scale: '1.12 .72', offset: .7 }, { scale: '.9 1.2' }], { duration: 420, easing: 'ease-in' })); await d.wait(.42); }
      // out of the screen
      const land = i => cx + (i ? 1 : -1) * 78 * u(), jump = i => { const [x, y, h] = out ? spot(i) : [i ? W() + 60 : -60, g, 0], m = come(i, x, out ? y : g, out ? h / (104 * k) : Z, i ? 'pot' : 'mansaf'); two.push(m); place(m); if (!out) return walk(m, land(i), 190); S.M[i].b.hidden = true; play.burst(x, y - h / 2, 18, ['#a8492a', '#fffdf6', '#c6a057', '#2c6a61'], small() ? 70 : 120); play.ring(x, y - h / 2, small() ? 60 : 110); drum.hit('tek'); return fly(m, land(i), g, Z, .8, H() * .16); };
      if (out) S.win.animate([{ transform: 'none' }, { transform: 'scale(1.014)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); root.classList.add('feast'); const a = jump(0); await d.wait(.2); const b = jump(1); pal.do('gasp', 1.1); await d.wait(.35); const x0 = at.x;
      await Promise.all([a, b, d.over(.9, (t, dt) => { const e = soft(t), x = lerp(x0, cx, e); at.z = lerp(1, Z, e); if (Math.abs(cx - x0) > 30) { if (pal.act !== 'idle') pal.rest(); pal.dir = Math.sign(cx - x0); pal.walk((x - at.x) / at.z, dt); } at.x = x; })]); pal.walk(0, .03); pal.speed = 0; pal.do('gasp', 1.2); me(T.two, 1.3); drum.hit('dum');
      const near = i => cx + (i ? 1 : -1) * (pal.act === 'flop' && !pal.rise ? 88 : 56 + 19 * Math.min(1.4, pal.P.belly)) * u(); two.forEach(m => m.p.dir = m.who ? -1 : 1); await Promise.all(two.map(m => walk(m, () => near(m.who), 70))); two.forEach(m => { m.p.dir = m.who ? -1 : 1; m.keep = () => near(m.who); }); await d.wait(.35);
      // one bite: she scoops, he says "aah", and it goes straight to his belly
      const bite = async (i, load, len, more, line) => { const m = two[i]; pal.dir = i ? 1 : -1; if (line) talk(m, line, Math.max(1.5, len + .5)); m.p.feed(load, len); await d.wait(len * .34); pal.do('open', 9); await d.wait(len * .42); pal.do('chew', Math.max(.5, len * .55)); pal.full = (pal.full || 0) + more; pal.digest = 0; pal.V.belly += 2.4; drum.hit('ka'); for (let q = 0; q < 5; q++) pal.bits.push({ x: pal.lips[0] + 4, y: pal.lips[1], vx: rnd(-22, 34), vy: rnd(-26, 12), life: rnd(.25, .5), c: { rice: '#f6d873', green: '#5f8f35', sweet: '#f08a2c' }[load], s: 2 }); await d.wait(len * .24); drum.hit('dum', .5); };
      two[0].p.do('look', 1.6); await d.wait(talk(two[0], T.eat, 1.9) - .2); await bite(0, 'rice', 1.5, .16); pal.note('♥', '#e2574a'); await bite(1, 'green', 1.5, .16, T.mine); await bite(0, 'rice', 1.15, .17); await bite(1, 'green', 1.15, .17, T.more); await bite(0, 'rice', 1, .14);
      pal.do('stopit', 1.9); await d.wait(me(T.full, 1.8) - .1); pal.dir = -1; two[0].p.do('wag', 2.1); two[1].p.do('gasp', 1.2); await d.wait(talk(two[0], T.nothing, 2.1) - .1); quiet();
      for (let n = 0; n < 6; n++) await bite(n % 2, n % 2 ? 'green' : 'rice', .62 - n * .025, .085);
      pal.dir = 1; pal.do('noshoes', 2.6); two.forEach(m => m.p.do('look', 2.2)); await d.wait(me(T.shoes, 2.4) - .1);
      // there is always room for knafeh
      const m1 = two[1]; m1.p.dish = 'tray'; m1.p.spark(10); m1.p.do('offer', 2.2); drum.hit('riq'); pal.dir = 1; await d.wait(talk(m1, T.knafeh, 2.2) - .7); pal.do('stopit', .8); await d.wait(.7); await bite(1, 'sweet', 1.9, .2); await d.wait(.5);
      // down he goes
      quiet(); pal.dir = 1; pal.do('flop', 99); two.forEach(m => m.p.do('gasp', 1.2)); await d.wait(1.2); drum.hit('dum'); drum.hit('clap'); pal.dust(12); play.ring(at.x, g - 8, 150); $('.shot', page)?.animate([{ translate: '0 0' }, { translate: '0 8px' }, { translate: '0 -4px' }, { translate: '0 2px' }, { translate: '0 0' }], 380); two.forEach(m => m.p.jump(95)); await d.wait(.75);
      two.forEach(m => { m.p.dish = null; m.p.spoon = false; m.p.spark(8); m.p.do('cheer', 1.9); m.p.note('♥', '#e2574a'); }); await d.wait(talk(two[0], T.sahtein, 1.7)); two[1].p.do('laugh', 2); two[0].p.do('clap', 2); await d.wait(talk(two[1], T.healthy, 2.1));
      // home, into the picture
      quiet(); two.forEach(m => m.p.do('wave', .9)); await d.wait(.9); const back = inView(), gone = async m => { m.keep = null; if (!back) { await walk(m, m.who ? W() + 80 : -80, 150); return; } const [x, y, h] = spot(m.who); await fly(m, x, y, h / (104 * k), .75, H() * .2, true); m.c.hidden = true; const q = S.M[m.who]; q.b.hidden = false; q.pose = 'wave'; site.t = 1; play.ring(x, y - h / 2, small() ? 40 : 70); drum.hit('tek'); }; const h0 = gone(two[1]); await d.wait(.22); await Promise.all([h0, gone(two[0])]);
      await d.wait(me(T.worth, 1.9) - .2); quiet(); // rocking until he is up again
      for (const [q, secs] of [[.32, .34], [-.06, .3], [.55, .36], [-.04, .3]]) { const r = pal.rock; await d.over(secs, t => pal.rock = lerp(r, q, soft(t))); drum.hit('ka', .5); } { const r = pal.rock; await d.over(.62, t => { pal.rock = lerp(r, 0, soft(t)); pal.rise = Math.max(.001, t); }); } pal.rise = pal.rock = 0; pal.P.rot = 0; pal.do('full', 3.4); await d.wait(me(T.again, 3.3) - .1); S.M.forEach(m => m.pose = 'stand');
      const x2 = at.x, x3 = L ? (small() ? 40 : 74) : W() - (small() ? 40 : 74); pal.rest(); await d.over(1.5, (t, dt) => { const e = t < 1 ? t * (2 - t) : 1, x = lerp(x2, x3, e); at.z = lerp(Z, 1, soft(t)); pal.dir = Math.sign(x3 - x2) || 1; pal.walk((x - at.x) / at.z * .8, dt); at.x = x; }); pal.walk(0, .03);
    }, { firm: true }); });
  }
  bus.on('leave', () => { if (on && guide.mode) guide.free(guide.mode); site = null; });
  const call = () => { if (page.open && site) return visit(); guide.open(false); location.hash = 'teta'; };
  return { visit, call, get on() { return on; }, get two() { return two; }, get site() { return site; }, mini };
})();
