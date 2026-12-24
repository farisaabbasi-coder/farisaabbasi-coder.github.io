// Pixel Faris, with a skeleton. Every frame is built from his own artwork: head, body, sleeves, hands, trousers and shoes hang on joints, and the joints move.
const ATLAS = {"body3":[0,0,50,55],"body4":[51,0,47,55],"body1":[99,0,48,52],"body5":[148,0,30,52],"body0":[179,0,45,51],"body2":[225,0,48,51],"arm0":[274,0,17,38],"arm1":[292,0,17,38],"arm2":[310,0,17,38],"arm3":[328,0,17,38],"arm4":[346,0,17,38],"arm5":[364,0,17,38],"armB5":[382,0,17,38],"leg3":[400,0,15,37],"leg4":[416,0,15,37],"head5":[432,0,45,37],"head0":[0,56,45,36],"head1":[46,56,48,36],"head2":[95,56,48,36],"head3":[144,56,50,36],"head4":[195,56,47,36],"leg0":[243,56,15,35],"leg1":[259,56,15,34],"leg5":[275,56,15,34],"leg2":[291,56,15,29],"bag3":[307,56,14,22],"shoeF2":[322,56,13,20],"shoe2":[336,56,21,17],"shoeF4":[358,56,12,15],"hip0":[371,56,28,14],"hip1":[400,56,29,14],"shoeF1":[430,56,12,14],"hip2":[443,56,31,14],"hip3":[475,56,28,14],"shoeF3":[0,93,13,14],"hip4":[14,93,30,14],"hip5":[45,93,28,14],"shoe4":[74,93,20,13],"shoeF0":[95,93,14,12],"shoe3":[110,93,20,12],"shoe1":[131,93,21,11],"shoeF5":[153,93,12,11],"h_v":[166,93,10,11],"g_v":[177,93,10,11],"shoe0":[188,93,20,10],"shoe5":[209,93,18,10],"h_open":[228,93,10,10],"h_point":[239,93,9,10],"g_open":[249,93,10,10],"g_point":[260,93,9,10],"h_flat":[270,93,9,9],"g_flat":[280,93,9,9],"h_fist":[290,93,9,8],"g_fist":[300,93,9,8]};
const TEE = 0, GREEN = 1, HOODIE = 2, SWEATER = 3, SUIT = 4, STAGE = 5;
const PAL = { W: 184, H: 214, GX: 92, GY: 158, all: new Set(), img: {}, face: null };
{ const pic = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); ok({ w: i.width, h: i.height, d: new Uint32Array(g.getImageData(0, 0, i.width, i.height).data.buffer) }); }; i.onerror = no; i.src = u; });
  PAL.ready = Promise.all([pic('img/rig.png'), pic('img/pal_face.png')]).then(([a, f]) => { for (const [n, [x, y, w, h]] of Object.entries(ATLAS)) { const d = new Uint32Array(w * h); for (let j = 0; j < h; j++) d.set(a.d.subarray((y + j) * a.w + x, (y + j) * a.w + x + w), j * w); PAL.img[n] = { w, h, d }; } PAL.face = f; PAL.ok = true; }); }
const rgba = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, hex = s => rgba(parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)), dim = (c, k) => rgba((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * k | 0);
const CLAMP = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, LERP = (a, b, t) => a + (b - a) * t, SOFT = t => (t = CLAMP(t)) * t * (3 - 2 * t), TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

/* ---- things he can hold, drawn in little squares ---- */
const INK = { k: '#17130f', K: '#2b2622', g: '#c6a057', G: '#8f6f38', w: '#fbf6ea', W: '#d8cdb8', c: '#7a252b', b: '#8fc5dc', B: '#4d8ba8', s: '#b9b4ac', S: '#7e7a74', n: '#8a5a34', N: '#5e3b20', y: '#ffe9a8', p: '#e8a43c', r: '#d9574a', l: '#5c6b3f', R: '#c8202f', e: '#0f7a43', u: '#1f3f8f', U: '#9c1f45', o: '#f0b23c', O: '#b67a1c' };
const draw = s => { const R = s.trim().split('\n').map(r => r.trim()), w = Math.max(...R.map(r => r.length)), d = new Uint32Array(w * R.length); R.forEach((r, j) => [...r].forEach((c, i) => { if (INK[c]) d[j * w + i] = hex(INK[c]); })); return { w, h: R.length, d }; };
const PROP = {
  cup: draw(`..kkkkkkkk..
.kKKKKKKKKk.
kKKKKKKKKKKk
kkkkkkkkkkkk
.kwwwwwwWWk.
.kwwwwwwWWk.
.kgggggggGk.
.kgnnnnnnGk.
.kgnnnnnnGk.
.kgnnnnnnGk.
.kgggggggGk.
..kwwwwwWk..
..kwwwwwWk..
..kwwwwwWk..
..kkkkkkkk..`),
  laptop: draw(`.kkkkkkkkkkkkkkkkkkkkkkkkk.
kSssssssssssssssssssssssSk
kssssssssssssssssssssssssk
kssssssssssssssssssssssssk
ksssssssssssggsssssssssssk
kssssssssssggggssssssssssk
kssssssssssggggssssssssssk
ksssssssssssggsssssssssssk
kssssssssssssssssssssssssk
kssssssssssssssssssssssssk
kssssssssssssssssssssssssk
kSssssssssssssssssssssssSk
.kkkkkkkkkkkkkkkkkkkkkkkkk.
kSSSSSSSSSSSSSSSSSSSSSSSSSk
.kkkkkkkkkkkkkkkkkkkkkkkkk.`),
  camera: draw(`..kkkk.........
.kKKKKk....kkk.
kkkkkkkkkkkKbKk
kKKKKKKKKKkKBbk
kKrKKKSSSKkkbbk
kKKKKSkkkSKkBBk
kKKKKSkBkSKkbBk
kKKKKSkkkSKkKKk
kKKKKKSSSKkkkkk
kkkkkkkkkkk....`),
  lens: draw(`...kkkkk...
..kggggGk..
.kgbbbbbGk.
kgbwbbbbbGk
kgbbbbbbbGk
kgbbbbbbBGk
kgbbbbbBBGk
.kGbbbBBGk.
..kGGGGGk..
...kkkkk...
....knk....
....knk....
....knk....
....kNk....
....kNk....
....kkk....`),
  pad: draw(`kkkkkkkkk
kwwwwwwWk
kwSSSSwWk
kwwwwwwWk
kwSSSwwWk
kwwwwwwWk
kwSSSSwWk
kwwwwwwWk
kwwwwwwWk
kkkkkkkkk`),
  pencil: draw(`kk.
kpk
kpk
kpk
kpk
kpk
kpk
kwk
.k.`),
  phone: draw(`kkkkkk
kbbbbk
kbwbbk
kbbbbk
kBbbBk
kBBBBk
kBBBBk
kkkkkk`),
  hammer: draw(`.kkkkkkkk..
kSssssssSkk
kswsssssSSk
kSSSSSSSSkk
.kkkkkkkk..
....knk....
....knk....
....kNk....
....knk....
....knk....
....kNk....
....knk....
....knk....
....kkk....`),
  mega: draw(`............kk.
.........kkkck.
......kkkwwwck.
..kkkkwwwwwwck.
.kccwwwwwwwwckk
kcccwwwwwwwwckk
kcccWWWWWWWWckk
.kccWWWWWWWWck.
..kkkkWWWWWWck.
...kNkkkkWWWck.
...kNk...kkkck.
...kkk......kk.`),
  mortar: draw(`..............kk..............
..........kkkkKKkkkk..........
......kkkkKKKKKKKKKKkkkk......
..kkkkKKKKKKKKggKKKKKKKKkkkk..
kkKKKKKKKKKKKKggggggggKKKKKKkk
..kkkkKKKKKKKKKKKKKKKgkkkkkk..
......kkkkKKKKKKKKkkkgk.......
.....kKKKkkkkKKkkkkKKgk.......
.....kKKKKKKKkkKKKKKKgk.......
.....kKKKKKKKKKKKKKKKgk.......
......kkkkkkkkkkkkkkkygk......
....................kygyk.....
....................kygyk.....
.....................kkk......`),
  page0: draw(`kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kKrKoKeKKKKKKKKKKKKKKKKKKKKk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwWwWwWwWwWwWwWwWwWwWwWwWwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwwWwWwWwWwWwWwWwWwWwWwWwWwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwWwWwWwWwWwWwWwWwWwWwWwWwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwwWwWwWwWwWwWwWwWwWwWwWwWwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwWwWwWwWwWwWwWwWwWwWwWwWwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwwWwWwWwWwWwWwWwWwWwWwWwWwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwWwWwWwWwWwWwWwWwWwWwWwWwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk`),
  page1: draw(`kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kKrKoKeKKKKKKKKKKKKKKKKKKKKk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwKKKKKKKKKKwwwWWWWWWWWWWWwk
kwKKKKKKKKKKwwwWwwwwwwwwwWwk
kwwwwwwwwwwwwwwWwwwwwwwwwWwk
kwKKKKKKKwwwwwwWwwwwwwwwwWwk
kwKKKKKKKwwwwwwWwwwwwwwwwWwk
kwwwwwwwwwwwwwwWwwwwwwwwwWwk
kwSSSSSSSSSwwwwWwwwwwwwwwWwk
kwwwwwwwwwwwwwwWWWWWWWWWWWwk
kwSSSSSSSwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwccccccwwwwwwwwwwwwwwwwwwwk
kwccccccwwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk`),
  page2: draw(`kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kKrKoKeKKKKKKKKKKKKKKKKKKKKk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwKKKKKKKKKKwwwrrrrrrrrrrrwk
kwKKKKKKKKKKwwwrrrrrrryyrrwk
kwwwwwwwwwwwwwwppppppryyrpwk
kwKKKKKKKwwwwwwpppnppppppppwk
kwKKKKKKKwwwwwwppnnNppppnppk
kwwwwwwwwwwwwwwpnnnNNpnnNpwk
kwSSSSSSSSSwwwwnnnnNNNnnNNwk
kwwwwwwwwwwwwwwggggggggggggwk
kwSSSSSSSwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwccccccwwwwwwwwwwwwwwwwwwwk
kwccccccwwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwwwwwwwwwwwwwk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk`),
  ball: draw(`..kkkk..
.kwwwwk.
kwwkkwwk
kwkkkkwk
kwwkkwwk
kwwwwwwk
.kwwwwk.
..kkkk..`),
};
// some are easier to describe than to draw
const make = (w, h, f) => { const d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) d[y * w + x] = hex(INK[c] || c); } return { w, h, d }; };
PROP.helmet = make(38, 17, (x, y) => { const X = (x - 18.5) / 16.5, Y = (15 - y) / 14.5, q = X * X + Y * Y; if (y > 12) return y === 16 ? (x > 3 && x < 34 ? 'k' : 0) : x < 1 || x > 36 ? (y === 14 ? 'k' : 0) : x === 1 || x === 36 || y === 13 && (x < 3 || x > 34) ? 'k' : y === 13 ? 'y' : 'o'; if (q > 1) return 0; if (q > .84) return 'k'; const ridge = Math.abs(x - 18.5) < 3; return ridge ? (Math.abs(x - 18.5) < 1 ? 'y' : 'o') : X < -.45 && Y > .3 && q < .62 ? 'y' : X > .35 ? 'O' : 'o'; });
const banner = f => make(20, 25, (x, y) => x < 2 ? (y > 0 ? (x ? 'N' : 'n') : 'g') : y < 1 || y > 12 || x > 18 ? 0 : y === 1 || y === 12 || x === 18 ? 'k' : f(x - 2, y - 2));
PROP.flagJ = banner((x, y) => x < 8 - Math.abs(y - 4.5) * 1.5 ? (x === 2 && (y === 4 || y === 5) ? 'w' : 'R') : y < 3 ? 'K' : y < 7 ? 'w' : 'e'); PROP.flagE = banner((x, y) => y < 3 ? 'R' : y < 7 ? (Math.abs(x - 7.5) < 1.6 ? 'g' : 'w') : 'K');
PROP.scarf = make(58, 12, (x, y) => { const e = x < 5 || x > 52; if (y > 8) return e && y < 11 && x % 2 ? (Math.floor(x / 7) % 2 ? 'u' : 'U') : 0; return y === 0 || y === 8 || x === 0 || x === 57 ? 'k' : Math.floor((x + 1) / 7) % 2 ? 'u' : 'U'; });
{ const badge = (p, f) => { const q = { w: p.w, h: p.h, d: p.d.slice() }; f((x, y, c) => { if (x >= 0 && y >= 0 && x < q.w && y < q.h) q.d[y * q.w + x] = hex(INK[c]); }); return q; };
  PROP.page3 = badge(PROP.page2, put => { for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) if (!((x === 0 || x === 8) && (y === 0 || y === 6))) put(16 + x, 5 + y, 'k'); for (let y = 0; y < 5; y++) for (let x = 0; x < 3 - Math.abs(y - 2); x++) put(19 + x, 6 + y, 'w'); });
  PROP.page4 = badge(PROP.page3, put => { const M = ['.kkkkkkk.', 'kooyyoook', 'kooKKoook', 'koyoKoook', 'koooKoook', 'koooKoook', 'kooKKKook', 'koooooook', '.kkkkkkk.']; M.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && put(18 + x, 9 + y, c))); }); }

const FITX = [21.5, 22, 23, 22.5, 21.5, 14], HEADX = [21.5, 22, 23, 22.5, 21.5, 21.5], HIPY = [77, 77, 79, 80, 76, 77], FOFF = [14, 12, 12, 10, 9, 0], FACES = { blink: 0, half: 1, left: 2, right: 3, wide: 4, happy: 5, talk: 6, o: 7, grin: 8 };
const heads = new Map(); // finished heads are kept, because the same few come back all the time
// The artwork looks a little to its left. To look the other way the head is mirrored, and any further turn rolls the whole head around like a ball, so hair, face, glasses and hat move together.
const LOOKS = -14;
// surprised eyes: the same big dark iris he always has, with white all the way around it. [left iris x, right iris x, lash y] for each outfit
const IRIS = [[14, 24, 19], [14, 26, 19], [16, 26, 19], [15, 26, 19], [14, 25, 19], [15, 25, 21]];
function amaze(d, w, fit) {
  const [l, r, y] = IRIS[fit], up = fit === GREEN || fit === STAGE ? 0 : 1, wh = rgba(250, 241, 220), dk = rgba(28, 19, 17), lit = rgba(255, 253, 236), low = rgba(84, 48, 34), lid = rgba(196, 116, 68), sk = d[(y + 7) * w + l + 1];
  for (const x of [l, r]) {
    if (up) for (let i = -2; i < 4; i++) { for (let j = y - 4; j < y - 1; j++) d[j * w + x + i] = d[(j + 1) * w + x + i]; d[(y - 2) * w + x + i] = d[(y - 1) * w + x + i] = sk; }
    for (let i = -1; i < 4; i++) { d[(y - up) * w + x + i] = dk; for (let j = y + 1 - up; j < y + 5; j++) d[j * w + x + i] = wh; if (fit !== GREEN) d[(y + 5) * w + x + i] = lid; }
    for (let i = 0; i < 3; i++) for (let j = y + 1 - up; j < y + 4; j++) d[j * w + x + i] = j === y + 3 ? low : dk; d[(y + 2 - up) * w + x + 1] = lit;
  }
}
function plain(fit, eyes, mouth) {
  const src = PAL.img['head' + fit], w = src.w, h = src.h, d = src.d.slice(), F = PAL.face;
  if (mouth === 'talk' || mouth === 'o') { const q = fit === STAGE ? 1 : 0, sk = d[(32 + q) * w + 21]; for (let y = 27 + q; y < 31 + q; y++) for (let x = 14; x < 28; x++) { const v = d[y * w + x], R = v & 255, B = v >> 16 & 255; if (v && R < 205 && R > 60 && R - B > 30) d[y * w + x] = sk; } }
  if (eyes === 'wide') amaze(d, w, fit);
  for (const e of [eyes, mouth]) if (e in FACES && e !== 'wide') { const c = FACES[e] * 84, r = fit * 146; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = F.d[(r + y + FOFF[fit]) * F.w + c + x + 24]; if (v >>> 24 > 127) d[y * w + x] = v; } }
  if (mouth === 'flat' || mouth === 'sad') { const q = fit === STAGE ? 1 : 0, sk = d[(32 + q) * w + 21], ln = rgba(140, 66, 44); for (let y = 26 + q; y < 32 + q; y++) for (let x = 14; x < 28; x++) { const v = d[y * w + x], R = v & 255, B = v >> 16 & 255; if (v && R < 205 && R > 60 && R - B > 30) d[y * w + x] = sk; } for (let x = 17; x < 25; x++) d[((mouth === 'sad' && (x < 19 || x > 22) ? 30 : 29) + q) * w + x] = ln; }
  return { w, h, d };
}
function headOf(fit, eyes, mouth, yaw, nod) {
  yaw = Math.round(yaw / 4) * 4; const id = fit + eyes + mouth + yaw + ',' + nod; let done = heads.get(id); if (done) return done;
  const flip = yaw >= 0; if (flip) eyes = { left: 'right', right: 'left' }[eyes] || eyes; const turn = ((flip ? -yaw : yaw) - LOOKS) * Math.PI / 180, { w, h, d } = plain(fit, eyes, mouth), hat = fit === STAGE; let out = d;
  if (Math.abs(turn) > .03 || nod) {
    let a = w, b = 0; for (let y = 4; y < 26; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) { a = Math.min(a, x); b = Math.max(b, x); } if (hat) { a = 9; b = 42; } const c = (a + b + 1) / 2, R = (b - a) / 2 + .6, top = hat ? 17 : 0, low = h - 9; out = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, t = (x + .5 - c) / R; if (Math.abs(t) >= 1 || y < top) { out[i] = d[i]; continue; } const q = CLAMP(Math.asin(t) - turn, -1.5, 1.5), X = CLAMP(Math.floor(c + R * Math.sin(q)), 0, w - 1), Y = CLAMP(Math.round(y - nod * (1 - t * t) * CLAMP((h - y) / 6)), top, h - 1); let v = d[Y * w + X];
      if (!v && d[i] && y < low) { let k = X; const s = Math.sign(c - X) || 1; while (!v && k > 0 && k < w - 1 && Math.abs(k - X) < 14) { k += s; v = d[Y * w + k]; } if (v && (v & 255) - (v >> 16 & 255) > 45) v = rgba(30, 22, 20); }
      if (v && !d[i] && y < low - 4) v = 0; out[i] = v; }
  }
  if (flip) { const m = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + w - 1 - x] = out[y * w + x]; out = m; }
  if (heads.size > 700) heads.clear(); heads.set(id, done = { w, h, d: out, off: flip ? HEADX[fit] - w / 2 : w / 2 - HEADX[fit] }); return done;
}

/* ---- the skeleton, at rest ---- */
const REST = { x: 0, y: 0, lean: 0, turn: .12, hx: 0, hy: 0, tilt: 0, yaw: 8, ly: 0, a1: -.05, e1: .13, w1: 0, a2: .42, e2: -.86, w2: 0, f1x: -8, f1y: 0, f1a: 0, f2x: 8.5, f2y: 0, f2a: 0, rot: 0, sq: 0, bag: 0, belly: 0 }, KEYS = Object.keys(REST);
class Pal {
  constructor(canvas, { fit = HOODIE, size = 1, dir = 1, still = false } = {}) {
    this.c = canvas; canvas.width = PAL.W; canvas.height = PAL.H; canvas.classList.add('pal'); this.g = canvas.getContext('2d'); this.out = this.g.createImageData(PAL.W, PAL.H); this.buf = new Uint32Array(this.out.data.buffer); this.tmp = new Uint32Array(PAL.W * PAL.H);
    this.fit = this.was = fit; this.swap = 1; this.size = size; this.dir = dir; this.face = dir; this.P = { ...REST }; this.V = Object.fromEntries(KEYS.map(k => [k, 0])); this.t = rnd(0, 9); this.act = 'idle'; this.at = 0; this.left = 0; this.next = rnd(1, 4); this.shut = 0; this.look = 0; this.lookY = 0; this.say = 0; this.phase = 0; this.speed = 0; this.acc = 0; this.hop = 0; this.hv = 0; this.bits = []; this.on = false; this.fid = rnd(3, 7); this.quiet = still; this.aim = null; this.hand1 = 'fist'; this.hand2 = null; this.over = 0; this.flash = 0; this.mp = 0; this.twirl = 0; this.hat = null; this.slap = 0; this.hit = 0; this.faced = dir;
    this.scale(); PAL.all.add(this); new IntersectionObserver(([e]) => { this.on = e.isIntersecting; }, { rootMargin: '60px' }).observe(canvas);
  }
  scale(size = this.size) { this.size = size; const d = Math.max(1, devicePixelRatio || 1), n = Math.max(1, Math.round(size * d)), k = this.k = n / d, s = this.c.style; s.width = PAL.W * k + 'px'; s.height = PAL.H * k + 'px'; s.margin = `${-(PAL.GY - 142) * k}px ${-(PAL.W - 72) / 2 * k}px ${-(PAL.H - PAL.GY) * k}px`; }
  do(act, secs) { if (act === 'jump') return this.jump(); if (act === 'wave' && this.act === 'sit') act = 'sitwave'; if (this.act === 'grad' && act !== 'grad') this.hat = null; this.act = act; this.at = 0; this.left = secs ?? LASTS[act] ?? 2; }
  rest() { if (this.act !== 'idle') { if (this.act === 'grad') this.hat = null; this.flashAt = 1; this.act = 'idle'; this.at = 0; this.left = 0; this.fid = rnd(2.5, 6); } }
  jump(v = 165) { if (this.hop <= 0 && !this.wind) { this.wind = .13; this.hv0 = v; } }
  talk(s) { this.say = s; }
  wear(n, now) { if (n === this.fit) return; this.was = this.fit; this.fit = n; this.swap = now || calm ? 1 : 0; }
  walk(px, dt) { this.speed = LERP(this.speed, Math.abs(px) / Math.max(dt, .001) / this.k, Math.min(1, dt * 14)); this.gone = (this.gone || 0) + Math.abs(px) / this.k; }
  glide(px, dt) { if (this.act !== 'moonwalk') this.do('moonwalk', 9e3); this.slid = Math.abs(px) / this.k; } // backwards, without seeming to walk
  spark(n = 6, c = ['#c6a057', '#f6f2e9', '#7a252b']) { for (let i = 0; i < n; i++) this.bits.push({ x: PAL.GX + rnd(-30, 30), y: PAL.GY - rnd(20, 130), vx: rnd(-20, 20), vy: -rnd(20, 60), life: rnd(.5, 1), c: c[i % c.length], s: 2 }); }
  dust(n = 5) { for (let i = 0; i < n; i++) this.bits.push({ x: PAL.GX + rnd(-12, 12), y: PAL.GY - 2, vx: rnd(-46, 46), vy: -rnd(6, 26), life: rnd(.25, .5), c: '#d8c7a4', s: i % 2 ? 2 : 3 }); }
  note(ch, c = '#f6f2e9') { this.bits.push({ ch, x: PAL.GX + rnd(16, 28), y: PAL.GY - 128, vx: 6, vy: -16, life: 1.6, c }); }

  tick(dt) {
    if (!PAL.ok) return; this.t += dt; this.at += dt; if (this.left > 0 && (this.left -= dt) <= 0) this.rest(); if (this.say > 0) this.say -= dt; if (this.swap < 1) { this.swap = Math.min(1, this.swap + dt * 1.8); if (Math.random() < .5) this.spark(1); } if (this.flash > 0) this.flash -= dt; if (this.slap > 0) this.slap -= dt; if (this.dir !== this.faced) { this.faced = this.dir; if (!calm && this.act !== 'encore') this.about = .16; } if (this.about > 0) this.about -= dt;
    if (this.wind > 0 && (this.wind -= dt) <= 0) { this.wind = 0; this.hv = this.hv0; this.hop = .1; this.dust(3); }
    if (this.hop > 0 || this.hv > 0) { this.hv -= 640 * dt; this.hop += this.hv * dt; if (this.hop <= 0) { this.hop = 0; this.hv = 0; this.V.sq = -9; this.dust(4); this.land?.(); } } this.over = Math.max(0, this.hop);
    if ((this.next -= dt) < 0) { this.shut = .12; this.next = Math.random() < .15 ? .25 : rnd(1.6, 5); } if (this.shut > 0) this.shut -= dt; if (this.gone === undefined) this.speed = 0; else if (!this.gone) this.speed *= Math.exp(-dt * 12);
    const T = { ...REST }, S = this.S = { eyes: '', mouth: '', h1: 'fist', h2: null, props: [], front2: true, snap: 0, side: false, swap: false }; this.pose(T, S, dt); if (this.full > 0 || this.P.belly > .01) { if (this.digest && this.full > 0) { this.full = Math.max(0, this.full - dt * this.digest); if (!this.full) { this.digest = 0; this.onempty?.(); } } T.belly = (this.full || 0) + (calm ? 0 : Math.sin(this.t * 2.1) * .02 * CLAMP(this.full || 0)); if (/idle|open|chew/.test(this.act)) { const b = CLAMP(this.P.belly, 0, 1.4); T.a1 -= .42 * b; if (this.act === 'idle' && b > .25 && this.speed < 7) { T.a2 = .3 + .25 * b; T.e2 = -.25; S.h2 = 'fist'; } else T.a2 += .5 * b; T.lean -= (this.speed > 7 ? .1 : .05) * b; if (this.speed > 7) T.tilt += Math.sin(this.phase * TAU) * .05 * b; } } this.gone = 0; if (!this.speed || this.speed < 1) this.gone = undefined;
    // springs: heavier joints follow, light ones overshoot a little
    const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let i = 0; i < n; i++) for (const k of KEYS) { if (S.snap && (k[0] === 'f' || k === 'y')) { this.P[k] += (T[k] - this.P[k]) * Math.min(1, h * S.snap); this.V[k] = 0; continue; } const st = k === 'a1' || k === 'a2' || k === 'e1' || k === 'e2' ? 210 : k === 'rot' ? 260 : k === 'sq' ? 320 : k === 'bag' ? 60 : k === 'belly' ? 190 : 260, da = k === 'belly' ? .3 : k[0] === 'h' || k === 'tilt' || k === 'bag' ? .5 : k === 'sq' ? .42 : .74; this.V[k] += ((T[k] - this.P[k]) * st - this.V[k] * 2 * da * Math.sqrt(st)) * h; this.P[k] += this.V[k] * h; }
    if (calm) Object.assign(this.P, T); this.paint(dt);
  }

  /* ---- what the body wants to do right now ---- */
  pose(T, S, dt) {
    const t = this.t, a = this.at, A = this.act, s = Math.sin, eye = this.look * this.dir, breathe = calm ? 0 : s(t * 2.1);
    T.y = .12 + breathe * .12; T.hy = -breathe * .6; T.yaw = 6 + CLAMP(eye, -1, 1) * 22; T.hx = CLAMP(eye, -1, 1) * 1.1; T.ly = CLAMP(this.lookY, -1, 1) * 1.6; if (eye < -.25) S.eyes = 'left'; else if (eye > .25) S.eyes = 'right';
    const reach = (x, y, near = 1, bend = 1) => { // put a hand somewhere: two-bone solve from that shoulder
      const X = x - (near ? -13 + T.turn * 8 : 12.5 - T.turn * 5), Y = y + 39, L1 = 19, L2 = 23, D = CLAMP(Math.hypot(X, Y), 6, 41), base = Math.atan2(X, Y), q = Math.acos(CLAMP((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), r = Math.acos(CLAMP((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)); return [base - q * bend, (Math.PI - r) * bend]; };
    const near = (x, y, b) => { [T.a1, T.e1] = reach(x, y, 1, b); }, far = (x, y, b) => { [T.a2, T.e2] = reach(x, y, 0, b); }, free2 = () => { T.a2 = .06; T.e2 = .16; S.h2 = 'fist'; };

    if (this.wind > 0) { T.y = 9; T.lean = .16; T.a1 = -.7; T.e1 = .3; T.a2 = -.5; T.e2 = .3; S.h2 = 'fist'; T.sq = -5; return; }
    if (A === 'held') { const sw = CLAMP((this.pull || 0) / 900, -1, 1); T.rot = -sw * .5; T.a1 = -.5 + s(t * 9) * .35 - sw; T.e1 = .5; T.a2 = .5 - s(t * 9 + 1) * .35 - sw; T.e2 = -.4; S.h1 = S.h2 = 'open'; T.f1x = -5 + s(t * 11) * 6 - sw * 9; T.f2x = 6 - s(t * 11) * 6 - sw * 9; T.f1y = 5 + s(t * 11 + 1) * 4; T.f2y = 5 - s(t * 11 + 1) * 4; T.f1a = T.f2a = .5; S.eyes = 'wide'; S.mouth = 'o'; S.snap = 18; return; }
    if (A === 'fall') { T.a1 = -2.5 + s(t * 26) * .4; T.e1 = -.3; T.a2 = 2.5 + s(t * 26 + 2) * .4; T.e2 = .3; S.h1 = S.h2 = 'open'; T.f1x = -9; T.f2x = 10; T.f1y = 7 + s(t * 24) * 4; T.f2y = 7 - s(t * 24) * 4; S.eyes = 'wide'; S.mouth = 'o'; S.snap = 20; return; }
    if (A === 'splat') { const up = SOFT((a - .7) / .5); T.rot = LERP(1.45, 0, up); T.y = LERP(4, 6, up) * (1 - SOFT((a - 1.2) / .3)); T.a1 = LERP(-1.4, .4, up); T.a2 = LERP(1.8, .4, up); T.e1 = T.e2 = .2; S.h1 = S.h2 = 'open'; S.eyes = a < .9 ? 'blink' : 'half'; S.mouth = 'flat'; return; }
    if (A === 'trip') { if (a < .22) { const u = a / .22; T.lean = .5 * u; T.a1 = 1.9 * u; T.a2 = 2.3 * u; T.e1 = T.e2 = .2; S.h1 = S.h2 = 'open'; T.turn = .9; S.side = true; T.f1x = -17; T.f1y = 9 * u; T.f1a = .9; T.f2x = -2; S.eyes = 'wide'; S.mouth = 'o'; S.snap = 40; return; } const up = SOFT((a - 1.05) / .45); T.rot = LERP(1.5, 0, up); T.y = LERP(3, 8, up) * (1 - SOFT((a - 1.5) / .3)); T.a1 = LERP(2.7, .3, up); T.a2 = LERP(2.9, .3, up); T.e1 = T.e2 = .1; S.h1 = S.h2 = 'open'; T.turn = .7 * (1 - up); T.yaw = 20; S.eyes = a < .75 ? 'blink' : a < 1.3 ? 'wide' : 'left'; S.mouth = 'flat'; if (a < .55 && Math.random() < dt * 40) this.dust(1); return; }
    if (A === 'leap' || this.hop > 0) { const v = A === 'leap' ? this.vy ?? 0 : -this.hv / 165; // up: knees tuck, arms swing; down: legs reach for the ground
      const q = CLAMP(v * .5 + .5); T.turn = A === 'leap' ? .8 : .15; S.side = A === 'leap'; T.lean = LERP(.2, -.05, q) * (A === 'leap' ? 1 : .3); T.a1 = LERP(-2.6, -1.5, q); T.e1 = LERP(-.3, -.5, q); T.a2 = LERP(2.7, 1.6, q); T.e2 = LERP(.2, .5, q); S.h1 = S.h2 = 'open'; T.f1x = LERP(-9, 5, q); T.f1y = LERP(15, 3, q); T.f1a = LERP(.8, -.2, q); T.f2x = LERP(7, -4, q); T.f2y = LERP(8, 1, q); T.f2a = LERP(.4, .2, q); T.sq = 3; S.mouth = 'grin'; S.eyes = 'happy'; if (this.flip) { T.rot = this.flip; this.P.rot = this.flip; this.V.rot = 0; T.f1y = 20; T.f2y = 20; T.a1 = .9; T.a2 = .9; T.e1 = T.e2 = 1.2; } S.snap = 26; return; }
    if (A === 'moonwalk') { // the foot on its toe stands still; the flat one slides back past it; then they trade
      this.mp = (this.mp + (this.slid || 0) / 54) % 1; this.slid = 0; const half = this.mp < .5, u = this.mp % .5 * 2, toe = .95 * (1 - SOFT((u - .76) / .24)), flat = .95 * SOFT((u - .88) / .12), stand = [LERP(-13, 14, u), Math.sin(toe) * 6, toe], slide = [LERP(14, -13, u), Math.sin(flat) * 6, flat], [n, f] = half ? [stand, slide] : [slide, stand];
      [T.f1x, T.f1y, T.f1a] = n; [T.f2x, T.f2y, T.f2a] = f; S.side = true; S.snap = 70; S.front2 = false; T.turn = .95; T.y = 2.6 + s(this.mp * TAU * 2) * .7; T.lean = .11; T.yaw = 26; T.ly = 1.5; T.hy = 1 + s(this.mp * TAU * 2) * .6; T.tilt = .04; far(21, -70, 1); S.h2 = 'fist'; S.swap = true; T.a1 = -.12 + s(this.mp * TAU) * .42; T.e1 = .5; S.h1 = 'open'; S.mouth = 'grin'; return; }
    if (A === 'encore') { // spin, up on the toes, then a tip of the hat
      if (a < .72) { this.twirl = a / .72 * TAU * 2; T.a1 = .5; T.e1 = 1.5; T.a2 = -.5; T.e2 = -1.5; S.h1 = S.h2 = 'fist'; T.y = 1; T.f1x = -3; T.f2x = 3; S.snap = 30; S.eyes = 'half'; return; } this.twirl = 0;
      if (a < 1.75) { const u = SOFT((a - .72) * 6); S.side = true; S.front2 = false; S.snap = 40; T.turn = .9; T.y = 5 * u - 4; T.lean = -.10 * u; T.f1x = -1; T.f2x = 6; T.f1a = T.f2a = 1.15 * u; T.f1y = T.f2y = 5.6 * u; far(17.5, -69, 1); S.h2 = 'fist'; S.swap = true; T.a1 = -1.15 * u; T.e1 = -.12; S.h1 = 'open'; T.yaw = 26; T.ly = 1.8; S.eyes = 'half'; return; }
      { const u = SOFT((a - 1.75) * 5); S.side = true; T.turn = .5; far(LERP(17.5, 16, u), LERP(-69, -73, u), 1); S.h2 = 'fist'; S.swap = true; T.a1 = -1.2 + .75 * u; T.e1 = LERP(-.12, 1.7, u); S.h1 = 'fist'; T.f1x = -10; T.f2x = 12; T.yaw = 12; T.tilt = -.05; S.eyes = 'happy'; S.mouth = 'grin'; return; } }
    this.twirl = 0; if (this.speed > 7) return this.gait(T, S, dt, reach);

    switch (A) {
      case 'skid': T.turn = .9; S.side = true; T.lean = -.26; T.x = -3; T.f1x = 11; T.f2x = 4; T.f1a = -.35; T.a1 = -.9; T.a2 = 1.2; T.e1 = T.e2 = .4; S.h1 = S.h2 = 'open'; S.eyes = 'wide'; if (Math.random() < dt * 30) this.dust(1); break;
      case 'wave': free2(); T.a2 = .42; T.e2 = -.86; S.h2 = null; T.a1 = -2.35 + s(a * 1.5) * .05; T.e1 = -.55 + s(a * 13) * .42; S.h1 = 'open'; T.w1 = s(a * 13 - .7) * .25; T.tilt = -.05; T.lean = -.03; S.eyes = 'happy'; S.mouth = 'grin'; break;
      case 'peace': T.a1 = -2.2; T.e1 = -.75 + s(a * 6) * .06; S.h1 = 'v'; T.tilt = -.07; S.eyes = 'happy'; S.mouth = 'grin'; break;
      case 'nod': T.hy = Math.max(0, s(a * 11)) * 3; T.ly = Math.max(0, s(a * 11)) * 2.4; break;
      case 'no': T.hx = s(a * 13) * 2; T.yaw = s(a * 13) * 24; S.eyes = 'half'; S.mouth = 'flat'; break;
      case 'shrug': { const u = SOFT(a * 5) * SOFT((this.left) * 5); free2(); T.a1 = -.5 * u; T.e1 = -1.55 * u; T.a2 = .5 * u; T.e2 = 1.55 * u; T.w1 = -.6; T.w2 = .6; S.h1 = S.h2 = 'open'; T.hy = 2.5 * u; T.tilt = .09 * u; S.mouth = 'flat'; S.eyes = 'half'; break; }
      case 'think': near(-1, -47, 1); S.h1 = 'fist'; far(-4, -26, -1); S.h2 = 'fist'; T.tilt = .06; T.yaw = 15; T.ly = -1.8; S.eyes = 'right'; S.mouth = 'flat'; T.f2x = 9 + (s(a * 9) > .6 ? 0 : 0); T.f2a = -Math.max(0, s(a * 8)) * .35; break;
      case 'aha': free2(); T.a1 = -2.9; T.e1 = -.05; S.h1 = 'point'; T.hy = -2; S.eyes = 'wide'; S.mouth = 'grin'; T.y = -.5; break;
      case 'point': { const d = this.aim || [1, 0], ang = Math.atan2(d[0] * this.dir, d[1]); if (d[0] * this.dir >= 0) { free2(); T.a2 = ang; T.e2 = .04 + s(a * 7) * .06; S.h2 = 'point'; T.turn = .35; } else { T.a1 = ang; T.e1 = .04 - s(a * 7) * .06; S.h1 = 'point'; } T.lean = CLAMP(d[0] * this.dir, -1, 1) * .05; break; }
      case 'show': free2(); T.a2 = 1.25 + s(a * 2) * .05; T.e2 = .35; T.w2 = .7; S.h2 = 'open'; T.lean = -.04; T.tilt = .04; S.mouth = this.say > 0 ? '' : 'grin'; break;
      case 'cheer': free2(); { const u = Math.abs(s(a * 7.5)); T.y = 7 * (1 - u) - 1; T.a1 = -2.42 - u * .25; T.e1 = -.2; T.a2 = 2.42 + u * .25; T.e2 = .2; S.h1 = S.h2 = 'fist'; T.f1y = T.f2y = u > .55 ? (u - .55) * 22 : 0; T.sq = u * 4 - 2; S.snap = 30; S.eyes = 'happy'; S.mouth = 'grin'; } break;
      case 'clap': { const u = Math.abs(s(a * 12)) * 6; near(1 - u, -30, 1); far(2 + u, -30, -1); S.h1 = S.h2 = 'flat'; S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'laugh': near(2, -22, 1); far(4, -22, -1); S.h1 = 'fist'; S.h2 = null; T.y = 1 + Math.abs(s(a * 15)) * 1.6; T.hy = Math.abs(s(a * 15 + .6)) * 1.8 - 1; T.lean = -.08; T.tilt = -.08; S.eyes = 'happy'; S.mouth = 'grin'; break;
      case 'sad': T.a1 = .1; T.e1 = .1; free2(); T.hy = 4; T.ly = 2.6; T.lean = .07; T.y = 2; S.eyes = 'half'; S.mouth = 'sad'; break;
      case 'palm': near(1, -58, 1); S.h1 = 'flat'; T.hy = 2.5; T.ly = 2; T.tilt = .06; S.eyes = 'blink'; S.mouth = 'flat'; break;
      case 'bow': { const u = SOFT(a * 3) * SOFT(this.left * 3); T.turn = .5; T.lean = .62 * u; T.hy = 5 * u; T.ly = 3 * u; near(5, -27, 1); T.a2 = -.5 * u; T.e2 = -.4; S.h2 = 'open'; S.eyes = u > .5 ? 'blink' : ''; break; }
      case 'scratch': T.a1 = -2.55; T.e1 = -1.75 + s(a * 17) * .16; S.h1 = 'open'; T.tilt = -.08; T.hx = s(a * 17) * .4; S.eyes = 'left'; S.mouth = 'flat'; break;
      case 'watch': far(4, -33, -1); T.w2 = .4; S.h2 = 'fist'; T.ly = 2.4; T.hy = 1.6; T.yaw = 20; T.tilt = .05; S.eyes = 'half'; break;
      case 'stretch': { const u = SOFT(a * 1.6) * SOFT(this.left * 2.4); free2(); T.a1 = LERP(.06, -2.95, u); T.a2 = LERP(.06, 2.95, u); T.e1 = -.3 * u; T.e2 = .3 * u; S.h1 = S.h2 = 'fist'; T.y = -1.5 * u; T.f1a = T.f2a = .25 * u; T.lean = -.07 * u; T.hy = -1.5 * u; S.eyes = 'blink'; S.mouth = u > .5 ? 'o' : ''; break; }
      case 'tap': T.f2a = -Math.max(0, s(a * 10)) * .5; free2(); T.a1 = -.62; T.e1 = 1.35; T.a2 = .62; T.e2 = -1.35; S.h1 = S.h2 = 'fist'; S.eyes = s(a * 1.3) > 0 ? 'left' : 'right'; S.mouth = 'flat'; break;
      case 'rock': { const u = s(a * 3); T.x = u * 1.5; T.lean = u * .05; T.f1a = T.f2a = u > 0 ? u * .3 : 0; T.a1 = -.42; T.e1 = .86; S.h1 = null; break; }
      case 'hips': free2(); T.a1 = -.62; T.e1 = 1.35; T.a2 = .62; T.e2 = -1.35; S.h1 = S.h2 = 'fist'; T.lean = -.03; S.mouth = 'grin'; break;
      case 'lapels': near(-6, -38, 1); far(7, -38, -1); S.h1 = S.h2 = 'fist'; T.y = -.5 + Math.abs(s(a * 7)) * .8; T.hy = -1.5; S.eyes = 'half'; break;
      case 'specs': near(-9, -58, 1); T.e1 += s(a * 14) * .04; S.h1 = 'fist'; T.ly = -1; S.eyes = a < .5 ? 'blink' : 'wide'; break;
      case 'sip': { const u = SOFT(a * 2.2) * SOFT(this.left * 2.2); const x = LERP(-1, 0, u), y = LERP(-24, -48, u); near(x, y, 1); S.h1 = null; S.props.push(['cup', 'n', 4, 7, -.22 * u, 'fist']); T.tilt = -.08 * u; T.ly = -1.4 * u; T.hy = -1 * u; S.eyes = u > .6 ? 'blink' : ''; break; }
      case 'hold': near(0, -27, 1); S.h1 = null; S.props.push(['cup', 'n', 4, 7, 0, 'fist']); break;
      case 'film': T.turn = .55; near(4, -56, 1); far(11, -52, 1); S.h2 = 'fist'; S.h1 = 'fist'; S.props.push(['camera', 'n', 2, 8, 0]); T.lean = -.04 + s(a * .9) * .05; T.f1x = -10; T.f2x = 11; S.eyes = 'half'; S.mouth = 'flat'; break;
      case 'photo': near(1, -55, 1); far(6, -55, -1); S.h1 = S.h2 = 'fist'; S.props.push(['camera', 'n', 1, 6, 0]); T.y = 3; T.f1x = -10; T.f2x = 11; if (a > .55 && !this.shot) { this.shot = 1; this.flash = .22; this.onflash?.(); } if (a < .1) this.shot = 0; S.mouth = 'grin'; break;
      case 'inspect': free2(); far(27 + s(a * 1.6) * 5, -41 + s(a * 2.3) * 3, 1); S.h2 = 'fist'; S.props.push(['lens', 'f', 5, 15, -.5]); T.lean = .14; T.turn = .5; T.yaw = 26; T.ly = 1; T.hx = 2; S.eyes = 'wide'; S.mouth = 'o'; break;
      case 'write': near(2, -30 + s(a * 14) * .8, 1); T.a1 += s(a * 3) * .05; far(9, -25, -1); S.h1 = 'fist'; S.h2 = 'fist'; S.props.push(['pad', 'f', 7, 5, -.15], ['pencil', 'n', 1, 8, .5 + s(a * 14) * .12]); T.ly = 2.4; T.hy = 1.5; T.yaw = 14; S.eyes = 'half'; break;
      case 'type': case 'sit': case 'sitwave': case 'sleep': { const lg = PAL.img['leg' + this.fit].h, sh = PAL.img['shoe' + this.fit].h - 1, edge = this.seat !== 0; T.y = lg + sh - 1 - (edge ? 6 : 12); T.turn = A === 'type' ? .45 : .2; const q = s(t * 2.3) * 3.4, r = s(t * 2.3 + 1.9) * 3.4; T.f1x = -7 + q; T.f2x = 10 + r; T.f1y = edge ? -(sh + 20) + Math.abs(q) * .3 : 0; T.f2y = edge ? -(sh + 20) + Math.abs(r) * .3 : 0; if (!edge) { T.f1x = -12; T.f2x = 14; } S.sit = true; T.a1 = -.35; T.e1 = .3; T.a2 = .35; T.e2 = -.3; S.h1 = S.h2 = 'fist'; T.lean = -.05;
        if (A === 'type') { near(2, -19 + Math.max(0, s(a * 21)) * 1.6, 1); far(8, -19 + Math.max(0, s(a * 21 + 2)) * 1.6, -1); T.ly = 1.8; T.yaw = 20; T.lean = .06; S.props.push(['laptop', 'lap', 13, 14, 0]); S.eyes = s(a * .8) > .9 ? '' : 'half'; }
        if (A === 'sitwave') { T.a1 = -2.35; T.e1 = -.55 + s(a * 13) * .42; S.h1 = 'open'; S.eyes = 'happy'; S.mouth = 'grin'; }
        if (A === 'sleep') { T.hy = 4 + s(t * 1.3) * 1.2; T.ly = 2.5; T.tilt = .13; T.lean = .05; S.eyes = 'blink'; S.mouth = 'flat'; if (Math.random() < dt * .8) this.note('z'); } break; }
      case 'push': { const u = s(a * 8); T.turn = 1; S.side = true; T.lean = .34; T.a1 = 1.35; T.e1 = .25; T.a2 = 1.45; T.e2 = .2; S.h1 = S.h2 = 'flat'; T.w1 = T.w2 = .9; T.f1x = -13 + u * 3; T.f2x = 3 - u * 3; T.f1a = .3; T.y = 4; S.eyes = 'blink'; S.mouth = 'flat'; break; }
      case 'pullback': break; case 'dance': this.dance(a, T, S, near, far, free2); if (Math.random() < dt * 2.6) this.note('♪', Math.random() < .5 ? '#c6a057' : '#f6f2e9'); break;
      case 'juggle': { const b = a * 1.7 % 1, foot = Math.floor(a * 1.7) % 2, u = b < .22 ? s(b / .22 * Math.PI) : 0; free2(); T.a1 = -.7; T.a2 = .7; S.h1 = S.h2 = 'open'; T.turn = .3; T.f2y = foot ? u * 15 : 0; T.f1y = foot ? 0 : u * 15; T.f2a = T.f1a = -u * .4; T.ly = 1; this.ballAt = { x: foot ? 11 : -6, y: 14 + 58 * 4 * b * (1 - b) }; S.eyes = b < .5 ? '' : 'half'; S.mouth = 'grin'; break; }
      case 'climb': { const u = s(a * 9); free2(); T.a1 = -2.9; T.a2 = 2.9; T.e1 = -.2 - Math.max(0, u) * .9; T.e2 = .2 + Math.max(0, -u) * .9; S.h1 = S.h2 = 'fist'; T.f1y = 8 + u * 8; T.f2y = 8 - u * 8; T.ly = -2; S.mouth = 'flat'; S.snap = 20; break; }
      case 'dizzy': T.hx = s(a * 6) * 3; T.hy = Math.cos(a * 6) * 1.6; T.x = s(a * 4) * 2; T.lean = s(a * 4) * .07; free2(); T.a1 = -.4; T.a2 = .4; S.eyes = 'half'; S.mouth = 'o'; if (Math.random() < dt * 4) this.note('*', '#c6a057'); break;
      case 'five': { const h = this.slap > 0 ? this.slap / .22 : 0, b = s(a * 5); free2(); T.a2 = .5; T.e2 = -.95; S.h2 = null; T.a1 = -2.2 + b * .05 - h * .45; T.e1 = -.4 - h * .3; S.h1 = 'open'; S.z1 = 1.55 + b * .08 + h * .7; T.tilt = -.06; T.lean = -.04 + h * .1; T.y = b * .4; S.eyes = h ? 'happy' : 'wide'; S.mouth = 'grin'; break; } // hand up, waiting for yours
      case 'hang': if (a < .9) { free2(); T.a1 = -2.2; T.e1 = -.4; S.h1 = 'open'; S.z1 = 1.55; S.eyes = 'left'; S.mouth = 'flat'; T.yaw = -10; } else if (a < 1.5) { near(-6, -34, 1); S.h1 = 'open'; T.ly = 2.2; T.yaw = -4; S.eyes = 'half'; S.mouth = 'flat'; } else { T.a1 = -2.55; T.e1 = -1.75 + s(a * 8) * .12; S.h1 = 'open'; T.tilt = .05; T.yaw = 22; S.eyes = 'right'; S.mouth = 'flat'; } break; // nobody gave him the high five
      case 'rps': { const w = 1.26; free2(); T.turn = .4; if (a < w) { const u = Math.abs(s(a / w * Math.PI * 3)); near(12, -28 - u * 15, 1); S.h1 = 'fist'; S.z1 = 1.3; T.y = (1 - u) * 1.6; S.eyes = 'half'; S.mouth = 'flat'; } else { const q = SOFT((a - w) * 9); near(LERP(12, 25, q), -40, 1); S.h1 = this.sign || 'fist'; S.z1 = 1.3 + q * .6; T.lean = .07; S.eyes = 'wide'; S.mouth = 'grin'; } break; }
      case 'catch': free2(); T.a1 = -2.5 + s(a * 9) * .08; T.e1 = -.25; T.a2 = 2.5 - s(a * 9) * .08; T.e2 = .25; S.h1 = S.h2 = 'open'; T.ly = -2.6; T.hy = -1; T.y = 1.5; S.eyes = 'wide'; S.mouth = 'o'; break;
      case 'gulp': { const u = SOFT(a * 4) * SOFT(this.left * 5); near(LERP(-1, 1, u), LERP(-24, -52, u), 1); S.h1 = null; S.props.push(['cup', 'n', 4, 7, -.75 * u, 'fist']); T.tilt = -.16 * u; T.ly = -2.6 * u; T.hy = -1.4 * u + Math.max(0, s(a * 16)) * u; T.lean = -.09 * u; S.eyes = u > .5 ? 'blink' : 'wide'; break; }
      case 'buzz': { const j = q => rnd(-q, q); free2(); T.x = j(1.4); T.hx = j(1.4); T.hy = j(1.2); T.a1 = -.55 + j(.25); T.e1 = 1 + j(.4); T.a2 = .55 + j(.25); T.e2 = -1 + j(.4); S.eyes = 'wide'; S.mouth = 'grin'; if (Math.random() < dt * 9) this.note('!', '#c6a057'); break; }
      case 'brush': { const w = s(a * 24) * 3; free2(); if (Math.floor(a * 2.4) % 2) { near(-10, -13 + w, 1); S.h1 = 'flat'; } else { far(11, -15 + w, -1); S.h2 = 'flat'; } T.ly = 2.2; T.hy = 1.5; S.eyes = 'half'; S.mouth = 'flat'; if (Math.random() < dt * 16) this.bits.push({ x: PAL.GX + rnd(-12, 12), y: PAL.GY - rnd(24, 44), vx: rnd(-24, 24), vy: rnd(4, 22), life: .35, c: '#d8c7a4', s: 2 }); break; }
      case 'hammer': { const q = a * 1.9 % 1, k = q < .62 ? SOFT(q / .62) : 1 - SOFT((q - .62) / .11); free2(); T.turn = .6; far(15, -13, 1); near(LERP(25, 9, k), LERP(-6, -62, k), 1); S.h1 = null; S.props.push(['hammer', 'n', 5, 11, LERP(1.9, -.55, k), 'fist', 1.35]); T.lean = LERP(.42, .14, k); T.y = LERP(14, 10, k); T.yaw = 26; T.ly = 2; T.f1x = -13; T.f2x = 12; T.f1a = .35; S.side = true; S.eyes = k < .5 ? 'blink' : 'half'; S.mouth = 'flat'; if (q >= .71 && !this.hit) { this.hit = 1; for (let i = 0; i < 6; i++) this.bits.push({ x: PAL.GX + 44, y: PAL.GY - 6, vx: rnd(-50, 70), vy: -rnd(20, 90), life: rnd(.2, .45), c: i % 2 ? '#ffe9a8' : '#f0b23c', s: 1 + i % 2 }); this.onhit?.(); } if (q < .5) this.hit = 0; break; }
      case 'pinch': free2(); T.a1 = -.62; T.e1 = 1.35; S.h1 = 'fist'; far(31, -56, 1); T.w2 = -(T.a2 + T.e2) + s(a * 7) * .06; S.h2 = 'point'; T.lean = -.05; T.yaw = 24; T.ly = -.6; T.f1a = 0; T.f2x = 11; T.f2a = -.35; T.tilt = -.05; S.eyes = 'happy'; S.mouth = 'grin'; break; // holding up a pyramid by its tip
      case 'flags': { const w = s(a * 6.5) * .28; free2(); T.a1 = -2.15 - w; T.e1 = -.25 - w * .6; T.a2 = 2.15 - w; T.e2 = .25 - w * .6; S.h1 = S.h2 = null; S.props.push(['flagJ', 'n', 1, 21, -.35 - w * 1.6, 'fist'], ['flagE', 'f', 1, 21, .15 - w * 1.6, 'fist']); T.y = Math.abs(s(a * 6.5)) * 1.6; T.tilt = w * .16; T.x = w * 5; S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'shade': free2(); T.a1 = -.62; T.e1 = 1.35; S.h1 = 'fist'; far(11, -73, 1); S.h2 = 'flat'; T.w2 = .5; T.turn = .4; T.lean = .06; T.yaw = 14 + s(a * 1.5) * 18; T.f2x = 11; S.eyes = 'half'; break; // looking far away
      case 'blow': { const u = SOFT(a / .7), go = a > .8; free2(); T.lean = go ? .16 : -.11 * u; T.hy = go ? .5 : -2 * u; T.y = go ? 2 : -.5; T.yaw = 26; T.ly = -.8; T.turn = .45; near(10, -52, 1); S.h1 = 'flat'; S.eyes = go ? 'blink' : 'wide'; S.mouth = 'o'; if (go && Math.random() < dt * 26) this.bits.push({ x: PAL.GX + 25, y: PAL.GY - 97 + rnd(-3, 3), vx: rnd(90, 150), vy: rnd(-16, 10), life: rnd(.25, .5), c: Math.random() < .5 ? '#f6f2e9' : '#8fc5dc', s: 2 }); break; }
      case 'awe': { const u = SOFT(a * 4); near(LERP(-16, -17, u), LERP(-30, -75, u), -1); far(LERP(16, 17, u), LERP(-30, -75, u), 1); S.h1 = S.h2 = 'open'; T.ly = -2.6; T.hy = -1.4; T.yaw = 8 + s(a * 1.1) * 18; T.lean = -.05; S.eyes = 'wide'; S.mouth = 'o'; break; }
      case 'selfie': { T.a1 = -2.2; T.e1 = -.75 + s(a * 6) * .06; S.h1 = 'v'; far(31, -58, 1); S.h2 = null; S.props.push(['phone', 'f', 3, 7, .12, 'fist']); T.yaw = 16; T.tilt = -.08; T.lean = -.04; S.eyes = a > 1.15 ? 'happy' : ''; S.mouth = 'grin'; if (a > 1.2 && !this.shot) { this.shot = 1; this.flash = .22; this.flashAt = 2; this.onflash?.(); } if (a < .1) this.shot = 0; break; }
      case 'phone': near(5, -36, 1); T.e1 += s(a * 9) > .8 ? .05 : 0; S.h1 = null; S.props.push(['phone', 'n', 3, 6, .1, 'fist']); T.ly = 2.3; T.hy = 1.6; T.yaw = 16; S.eyes = 'half'; S.mouth = s(a * .9) > .7 ? 'grin' : ''; break;
      case 'shh': free2(); near(9, -58, 1); T.w1 = Math.PI; S.h1 = 'point'; T.w1 = -(T.a1 + T.e1) + Math.PI; T.tilt = .05; T.lean = .05; T.y = 2; S.eyes = 'half'; S.mouth = 'grin'; break;
      case 'knock': { const q = a % 1.9, k = q < .9 ? Math.max(0, s(q / .9 * Math.PI * 3)) : 0; free2(); near(-28, -53 - k * 2, -1); S.h1 = 'fist'; S.z1 = 1.5 + k * .8; T.lean = 0; T.hy = 1; T.yaw = q > 1 ? s((q - 1) * 7) * 24 : 4; T.ly = q > 1 ? 0 : .6; S.eyes = q > 1 ? (s((q - 1) * 7) > 0 ? 'right' : 'left') : ''; S.mouth = q > 1 ? 'flat' : 'o'; if (k > .92 && !this.hit) { this.hit = 1; this.onhit?.(); } if (k < .3) this.hit = 0; break; } // on the glass, from the inside
      case 'yawn': { const u = SOFT(a * 2.5) * SOFT(this.left * 2.5); free2(); near(LERP(-12, 7, u), LERP(-20, -57, u), 1); S.h1 = 'flat'; T.ly = -1.6 * u; T.hy = -2 * u; T.lean = -.06 * u; S.eyes = u > .3 ? 'blink' : 'half'; S.mouth = u > .3 ? 'o' : ''; break; }
      case 'megaphone': { free2(); T.a1 = -.62; T.e1 = 1.35; S.h1 = 'fist'; far(17, -50, 1); S.h2 = null; S.props.push(['mega', 'f', 4, 9, -.12 + s(a * 13) * .03, 'fist', 1.3]); T.turn = .4; T.yaw = 24; T.lean = .05; T.hy = Math.max(0, s(a * 13)) * .9; S.eyes = 'happy'; S.mouth = Math.floor(a * 9) % 2 ? 'o' : 'talk'; if (Math.random() < dt * 5) this.bits.push({ ch: '♥', x: PAL.GX + 32, y: PAL.GY - 96, vx: rnd(18, 46), vy: -rnd(8, 34), life: 1.1, c: Math.random() < .5 ? '#d9574a' : '#c6a057' }); break; }
      case 'scarf': { const w = s(a * 5.2); near(-28 + w * 3, -47 - w * 2, -1); far(28 + w * 3, -47 + w * 2, 1); S.h1 = S.h2 = null; S.between = 'scarf'; T.x = w * 2.4; T.lean = w * .05; T.y = 1 + Math.abs(w) * 1.4; T.f1a = w > 0 ? w * .3 : 0; S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'grad': { const u = a - .55; if (u < 0) { near(-16, -76, -1); far(16, -76, 1); S.h1 = S.h2 = 'open'; this.hat = 'mortar'; } else { free2(); T.a1 = -2.5; T.e1 = -.2; T.a2 = 2.5; T.e2 = .2; S.h1 = S.h2 = u < .4 || u > 1.2 ? 'open' : 'fist'; this.hat = null; const y = 230 * u - 170 * u * u; if (y > -6 && u < 1.42) this.airHat = { x: Math.sin(u * 5) * 5, y: Math.max(0, y), r: u * 7 }; else { this.airHat = null; this.hat = 'mortar'; } T.ly = -2.6; } S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'hold2': near(-15, -17, 1); far(15, -17, -1); S.h1 = S.h2 = 'fist'; T.ly = 1; S.mouth = 'grin'; break; // holding something wide in front
      case 'lift': { const b = Math.abs(s(a * 6)); near(-15, -75 - b * 2, -1); far(15, -75 - b * 2, 1); S.h1 = S.h2 = 'fist'; T.y = (1 - b) * 2.4; T.ly = -1.6; S.eyes = 'happy'; S.mouth = 'grin'; break; }
      case 'toss': { const u = a < .22 ? -SOFT(a / .22) : SOFT((a - .22) / .12); if (u < 0) { near(-12, LERP(-31, -16, -u), 1); far(12, LERP(-31, -16, -u), -1); T.y = -u * 5; S.h1 = S.h2 = 'fist'; } else { near(LERP(-14, -17, u), LERP(-16, -76, u), -1); far(LERP(14, 17, u), LERP(-16, -76, u), 1); S.h1 = S.h2 = 'open'; T.y = -1; T.sq = 3 * u; T.ly = -2.4; T.f1a = T.f2a = .3 * u; } S.mouth = 'grin'; S.snap = 26; break; }
      case 'gasp': free2(); T.a1 = -.9; T.e1 = -1.7; T.a2 = .9; T.e2 = 1.7; S.h1 = S.h2 = 'open'; T.hy = -1.6; T.lean = -.06; T.y = -.4; S.eyes = 'wide'; S.mouth = 'o'; break;
      case 'float': { const w = s(t * 1.7); T.a1 = -2.75; T.e1 = -.15; T.a2 = 2.75; T.e2 = .15; S.h1 = S.h2 = 'fist'; T.f1x = -5 + w * 5; T.f2x = 6 + w * 5; T.f1y = 4 + s(t * 2.3) * 2; T.f2y = 4 - s(t * 2.3) * 2; T.f1a = T.f2a = .4; T.lean = w * .05; T.ly = 1.4; S.eyes = 'happy'; S.mouth = 'grin'; S.snap = 14; break; }
      case 'pounce': { const w = s(a * 34) * 1.3; free2(); T.turn = .6; T.y = 11; T.lean = .34; T.x = w; near(12, -14, 1); far(18, -14, 1); S.h1 = S.h2 = 'open'; T.f1x = -12; T.f2x = 8; T.f1a = .4; T.yaw = 26; T.ly = -1.8; S.eyes = 'wide'; S.mouth = 'flat'; break; } // a cat about to jump
      case 'grab': T.a1 = -2.75; T.a2 = 2.75; near(-5, -80, -1); far(13, -80, 1); S.h1 = S.h2 = 'fist'; T.ly = -2.2; T.f1y = 13; T.f2y = 7; T.f1a = .7; T.f2a = .3; S.eyes = 'happy'; S.mouth = 'grin'; S.snap = 24; break;
      case 'peek': { near(-21, -62, -1); far(21, -62, 1); S.h1 = S.h2 = 'fist'; const q = Math.floor(a / 1.3) % 4; T.yaw = [6, -20, 6, 24][q]; S.eyes = ['', 'left', '', 'right'][q]; T.hy = 0; break; }
      case 'open': T.y = 4.5; T.lean = .09; T.tilt = .05; T.yaw = 26; T.turn = .35; T.hy = 1; T.a1 = -.3; T.e1 = .55; T.a2 = .3; T.e2 = -.5; S.h1 = S.h2 = 'open'; S.eyes = 'right'; S.mouth = 'o'; break;
      case 'chew': { const c = Math.floor(a * 9) % 2; T.yaw = 16; T.hy = Math.abs(s(a * 14)) * 1.6; T.tilt = s(a * 7) * .04; T.a1 = -.2; T.e1 = .4; T.a2 = .2; T.e2 = -.4; S.h2 = 'fist'; S.eyes = 'happy'; S.mouth = c ? 'flat' : 'talk'; break; }
      case 'stopit': { const u = SOFT(a * 6); near(LERP(-12, 19, u), LERP(-20, -57 + s(a * 15) * 2, u), 1); far(LERP(12, 33, u), LERP(-20, -55 - s(a * 15) * 2, u), 1); S.h1 = S.h2 = 'open'; T.lean = -.09 * u; T.yaw = s(a * 12) * 26; T.hx = s(a * 12) * 1.6; S.eyes = 'blink'; S.mouth = 'flat'; break; }
      case 'full': { const b = CLAMP(this.P.belly, 0, 1.4), r = s(a * 3.4) * 3; near(-13 - 4 * b + r * .6, -9 - Math.abs(r) * .8, 1); far(14 + 4 * b + r * .6, -9 - Math.abs(r) * .8, -1); S.h1 = S.h2 = 'fist'; T.lean = -.10 - .02 * b; T.y = 1.5; T.hy = -1 + s(a * 2) * .6; T.f1x = -11; T.f2x = 12; S.eyes = 'half'; S.mouth = a % 2.2 < .7 ? 'o' : 'flat'; break; }
      case 'noshoes': { const u = SOFT(a * 4), b = CLAMP(this.P.belly, 0, 1.4), q = s(a * 4); near(-13 - 5 * b, -9, 1); far(14 + 5 * b, -9, -1); T.lean = .10 * u + q * .03; T.hy = 3.4 * u; T.ly = 4 * u; T.hx = q * 2; T.yaw = 8 + q * 12; T.f2x = 13 + Math.max(0, s(a * 5)) * 7; T.f2a = -Math.max(0, s(a * 5)) * .4; S.eyes = 'half'; S.mouth = 'o'; break; } // looking for them
      case 'flop': { // wobble, tip over backwards, and lie there with the belly in the air
        const w = CLAMP(a / .9), e = CLAMP((a - .9) / .34); T.turn = LERP(.3, .95, SOFT(a * 2)); S.side = a > .5; T.yaw = 24; if (a < .9) { const q = s(a * 22); T.a1 = -1.7 + q; T.a2 = 1.7 + q; T.e1 = -.4; T.e2 = .4; S.h1 = S.h2 = 'open'; T.lean = -.12 * w + s(a * 14) * .10; T.f1y = Math.max(0, s(a * 18)) * 5; T.f2y = Math.max(0, -s(a * 18)) * 5; S.eyes = 'wide'; S.mouth = 'o'; S.snap = 26; break; }
        const back = this.rise ? SOFT(this.rise) : 0; T.rot = -1.52 * e * e * (1 - back) + (this.rock || 0); this.P.rot = T.rot; this.V.rot = 0; T.y = 3 * e; T.a1 = LERP(-2.75, -.5, back); T.e1 = -.1; if (e > .9 && !back) far(35, -43 + s(a * 6) * 2.5, 1); else { T.a2 = LERP(2.2, .5, back); T.e2 = .3; } S.h1 = S.h2 = 'open'; T.f1x = -5; T.f2x = 7; T.f1y = 4 * (1 - back); T.f2y = 7 * (1 - back); T.f1a = T.f2a = -.3 * (1 - back); S.eyes = a < 1.5 ? 'wide' : 'happy'; S.mouth = a < 1.5 ? 'o' : 'grin'; break; }
      case 'link': this.dabke(T, S, near, far); break;
      default: { // standing: he shifts his weight, and now and then does something small
        const w = calm ? 0 : s(t * .55); T.x += w * 1.1; T.lean += w * .016; T.hx += w * .5; T.a1 += s(t * 1.05) * .035; if (this.fit === SWEATER) { near(0, -27 + breathe * .5, 1); S.h1 = null; S.props.push(['cup', 'n', 4, 7, 0, 'fist']); }
        if (!this.quiet && !calm && !this.say && (this.fid -= dt) < 0) { this.fid = rnd(4, 9); const o = [['specs', 'lapels', 'watch'][0], 'scratch', 'stretch', 'rock', 'tap', 'watch', 'hips']; const own = { [TEE]: 'film', [GREEN]: 'specs', [HOODIE]: 'rock', [SWEATER]: 'sip', [SUIT]: 'lapels' }[this.fit]; this.do(Math.random() < .45 ? own : o[1 + Math.floor(Math.random() * 6)]); }
      }
    }
    if (this.say > 0) { // hands move while he talks
      const m = Math.floor(t * 9) % 4; S.mouth = m === 0 ? '' : m === 2 ? 'o' : 'talk'; T.hy += Math.max(0, s(t * 6.3)) * 1.1; T.tilt += s(t * 2.7) * .03; if (A === 'idle' && this.fit !== SWEATER) { T.a1 = -.35 + s(t * 3.1) * .25; T.e1 = 1.15 + s(t * 4.7) * .35; S.h1 = 'open'; T.w1 = .5; } }
    if (this.shut > 0 && !S.eyes.match(/happy|blink/)) S.eyes = 'blink'; T.bag = T.lean * -1.2 + s(t * 1.4) * .05;
  }

  /* walking and running: feet stay where they touch the ground while the body travels over them */
  gait(T, S, dt) {
    const v = this.speed, run = SOFT((v - 150) / 130), stride = LERP(LERP(13, 25, CLAMP(v / 120)), 38, run), hold = LERP(.62, .36, run), lift = LERP(5, 15, run); this.phase = (this.phase + (this.gone || 0) / (stride / hold)) % 1; const f = this.phase, s = Math.sin;
    const foot = q => { q = (q + 1) % 1; if (q < hold) { const u = q / hold; return [LERP(stride / 2, -stride / 2, u), u > .72 ? (u - .72) * 9 : 0, u < .16 ? LERP(-.38, 0, u / .16) : u > .62 ? (u - .62) * 1.9 : 0]; } const u = (q - hold) / (1 - hold), e = u * u * (3 - 2 * u); return [LERP(-stride / 2, stride / 2, e), 2.5 * (1 - u) + s(u * Math.PI) * lift, LERP(.75 + run * .5, -.38, e)]; };
    const A = foot(f), B = foot(f + .5); S.side = true; S.snap = 60; T.turn = .92; T.f1x = A[0] + 1; T.f1y = A[1]; T.f1a = A[2]; T.f2x = B[0] - 1; T.f2y = B[1]; T.f2a = B[2]; const bob = Math.cos(f * TAU * 2 - .5); T.y = LERP(1.7 + bob * 1.2, 4 + bob * 3.2, run); T.lean = LERP(.055, .27, run); T.hy = -bob * LERP(.7, 1.4, run) * .6; T.hx = 1 + run * 2; T.yaw = 26; T.tilt = -T.lean * .35;
    const sw = s(f * TAU + 1.75); T.a1 = -sw * LERP(.52, 1.0, run); T.e1 = LERP(.28 + Math.max(0, -sw) * .3, 1.5, run); T.a2 = sw * LERP(.52, 1.0, run); T.e2 = LERP(.28 + Math.max(0, sw) * .3, 1.5, run); S.h1 = S.h2 = 'fist'; S.eyes = 'right'; if (run > .6) S.mouth = 'grin'; S.front2 = false; T.bag = s(f * TAU * 2) * .22; if (run > .5 && Math.random() < dt * 9) this.dust(1);
    if (this.fit === SWEATER && run < .4) { T.a1 = .5; T.e1 = 1.2; S.h1 = null; S.props.push(['cup', 'n', 4, 7, 0, 'fist']); }
  }

  /* dabke in a line: cross, step, cross, step, kick, stomp. The whole line shares one beat, given to him as this.beat; this.way is where the line is travelling. */
  dabke(T, S, near, far) {
    const gap = this.gap || 40, b = this.beat || 0, n = ((Math.floor(b) % 6) + 6) % 6, q = b - Math.floor(b), way = this.way || 1, s = Math.sin, u = s(q * Math.PI), e = SOFT(q * 1.7); T.turn = .12; T.yaw = way * 16; T.y = 1.4 + (1 - Math.abs(s(b * Math.PI))) * 2.4; T.f1x = -8; T.f2x = 8.5;
    const step = (lead, x0, x1) => { const f = lead ? 'f1' : 'f2'; T[f + 'x'] = LERP(x0, x1, e); T[f + 'y'] = u * 6; }, L = way > 0;
    if (n === 0 || n === 2) { if (L) { step(true, -8, 13); T.f2x = 5; } else { step(false, 8.5, -13); T.f1x = -5; } T.lean = way * .04; } // one foot crosses in front
    else if (n === 1 || n === 3) { if (L) { step(false, -4, 11); T.f1x = LERP(13, -6, e); } else { step(true, 4, -11); T.f2x = LERP(-13, 6, e); } }
    else if (n === 4) { const f = L ? 'f1' : 'f2', o = L ? 1 : -1; T[f + 'x'] = LERP(L ? -8 : 8.5, o * 25, u); T[f + 'y'] = u * 17; T[f + 'a'] = -u * .75 * o; T.lean = -o * .12 * u; T.y = -1.5 * u + 1; T.sq = u * 3; }
    else { const f = L ? 'f1' : 'f2'; T[f + 'y'] = q < .45 ? s(q / .45 * Math.PI) * 15 : 0; T.y = q < .45 ? 0 : 4 * (1 - (q - .45) / .55); T.sq = q < .45 ? 2 : -5 * (1 - q); }
    const hy = -13 - Math.abs(s(b * Math.PI)) * 3 - (n === 4 ? u * 5 : 0); if (this.ends === -1 || this.solo) { T.a1 = -2.3 + s(b * Math.PI) * .2; T.e1 = -.4; S.h1 = 'open'; } else near(-gap, hy, -1); if (this.ends === 1) { T.a2 = 2.3 - s(b * Math.PI) * .2; T.e2 = .4; S.h2 = 'fist'; if (this.lead) S.beads = 2; } else far(gap, hy, 1); S.h1 ||= 'fist'; S.h2 ||= 'fist'; S.eyes = 'happy'; S.mouth = 'grin'; S.snap = 30;
  }

  dance(a, T, S, near, far, free2) {
    const b = a * 2.15, bar = Math.floor(b / 8) % 3, q = b % 1, s = Math.sin, up = Math.abs(s(b * Math.PI)); S.eyes = 'happy'; S.mouth = 'grin'; S.h1 = S.h2 = 'fist'; free2();
    if (bar === 0) { // dabke: step, step, kick
      const k = Math.floor(b) % 4, u = s(q * Math.PI); T.turn = .4; T.y = 2 + (1 - up) * 2; T.a1 = -.9; T.e1 = -.7; T.a2 = .9; T.e2 = .7; if (k === 2) { T.f2x = 8 + u * 15; T.f2y = u * 15; T.f2a = -u * .6; T.lean = -.1 * u; } else if (k === 3) { T.f2y = u * 17; T.f2x = 7; T.sq = -u * 2; } else { T.x = (k ? 1 : -1) * 3 * u; (k ? T.f1y = u * 6 : T.f2y = u * 6); } }
    else if (bar === 1) { // side to side with the arms
      const d = Math.floor(b) % 2 ? 1 : -1; T.x = d * 4 * SOFT(q * 2); T.lean = d * .13; T.tilt = -d * .1; T.y = 1 + (1 - up) * 5; T.a1 = d < 0 ? -2.5 : -.3; T.e1 = d < 0 ? -.2 : 1.7; T.a2 = d < 0 ? .3 : 2.5; T.e2 = d < 0 ? -1.7 : .2; S.h1 = d < 0 ? 'point' : 'fist'; S.h2 = d < 0 ? 'fist' : 'point'; T.f1a = d > 0 ? .4 : 0; T.f2a = d < 0 ? .4 : 0; }
    else { // roll the fists, then throw them up
      const k = Math.floor(b) % 4; T.y = 2 + (1 - up) * 4; if (k < 3) { near(2 + s(b * TAU * 2) * 4, -31 + Math.cos(b * TAU * 2) * 4, 1); far(3 - s(b * TAU * 2) * 4, -31 - Math.cos(b * TAU * 2) * 4, -1); T.hx = s(b * Math.PI) * 1.6; } else { T.a1 = -2.8; T.a2 = 2.8; T.e1 = T.e2 = 0; T.f1y = T.f2y = s(q * Math.PI) * 9; T.y = -1; } }
    S.snap = 26;
  }

  /* ---- drawing ---- */
  put(d, x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PAL.W && y < PAL.H) d[y * PAL.W + x] = c; }
  limb(D, img, a, b, c, mid, k = 1) { // bend one strip of artwork over two bones
    const { w, h, d } = img, W = PAL.W, m = 10, x0 = Math.max(0, Math.min(a[0], b[0], c[0]) - m | 0), x1 = Math.min(W - 1, Math.max(a[0], b[0], c[0]) + m | 0), y0 = Math.max(0, Math.min(a[1], b[1], c[1]) - m | 0), y1 = Math.min(PAL.H - 1, Math.max(a[1], b[1], c[1]) + m | 0), ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy) || 1, vx = c[0] - b[0], vy = c[1] - b[1], M = Math.hypot(vx, vy) || 1, cx = w / 2;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5 - a[0], py = y + .5 - a[1], qx = x + .5 - b[0], qy = y + .5 - b[1], t1 = (px * ux + py * uy) / L, t2 = (qx * vx + qy * vy) / M, c1 = CLAMP(t1, 0, L), c2 = CLAMP(t2, 0, M), s1 = (px * uy - py * ux) / L, s2 = (qx * vy - qy * vx) / M, d1 = s1 * s1 + (t1 - c1) * (t1 - c1), d2 = s2 * s2 + (t2 - c2) * (t2 - c2); let u, v; if (d1 < d2) { u = c1 / L * mid; v = t1 === c1 ? s1 : Math.sign(s1 || 1) * Math.sqrt(d1); } else { if (t2 > M) continue; u = mid + c2 / M * (h - mid); v = t2 === c2 ? s2 : Math.sign(s2 || 1) * Math.sqrt(d2); } const X = Math.floor(cx + v), Y = Math.min(h - 1, u | 0); if (X < 0 || X >= w) continue; const p = d[Y * w + X]; if (p) D[y * W + x] = k === 1 ? p : dim(p, k); }
  }
  spin(D, img, px, py, x, y, ang, k = 1, flip, z = 1) { // a small picture turned around one of its points
    const { w, h, d } = img, r = Math.hypot(Math.max(px, w - px), Math.max(py, h - py)) * z + 1 | 0, co = Math.cos(ang), si = Math.sin(ang), W = PAL.W; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { let X = (i * co + j * si) / z; const Y = Math.floor((-i * si + j * co) / z + py + .001); if (flip) X = -X; X = Math.floor(X + px + .001); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const p = d[Y * w + X], q = (y | 0) + j, o = (x | 0) + i; if (p && o >= 0 && q >= 0 && o < W && q < PAL.H) D[q * W + o] = k === 1 ? p : dim(p, k); }
  }
  slab(D, img, x, y, lean, py, sx = 1, sy = 1, k = 1) { // body and head: rows slide sideways when he leans, so the squares stay clean
    const { w, h, d } = img, W = PAL.W, n = Math.round(h * sy); for (let j = 0; j < n; j++) { const Y = Math.min(h - 1, j / sy | 0), yy = Math.round(y - py * sy + j), off = Math.round(x + (py - Y) * lean); if (yy < 0 || yy >= PAL.H) continue; const m = Math.ceil(w * sx / 2); for (let i = -m; i <= m; i++) { const X = Math.floor(i / sx + w / 2); if (X < 0 || X >= w) continue; const p = d[Y * w + X], xx = off + i; if (p && xx >= 0 && xx < W) D[yy * W + xx] = k === 1 ? p : dim(p, k); } }
  }
  paunch(D, img, x, y, lean, py, sx, sy, b, r0, r1, front) { // the same rows, but wider around the belly. The outline keeps its thickness, so he looks full and not stretched
    const { w, h, d } = img, W = PAL.W, n = Math.round(h * sy); for (let j = 0; j < n; j++) { const Y = Math.min(h - 1, j / sy | 0), yy = Math.round(y - py * sy + j), off = Math.round(x + (py - Y) * lean); if (yy < 0 || yy >= PAL.H) continue; let L = -1, R = -1; for (let X = 0; X < w; X++) if (d[Y * w + X]) { if (L < 0) L = X; R = X; } if (L < 0) continue;
      const t = (Y - r0) / (r1 - r0), q = Math.sqrt(Math.max(0, 1 - ((t - .56) / .52) ** 2)), e = b * 13 * q * SOFT(t * 4), l = Math.round(off + (L - w / 2) * sx - e * (1 - front)), r = Math.round(off + (R - w / 2) * sx + e * (1 + front)), m = r - l;
      for (let i = 0; i <= m; i++) { const z = m - i, X = i < 4 ? L + i : z < 4 ? R - z : Math.round(L + 4 + (i - 4) / Math.max(1, m - 8) * (R - L - 8)), p = d[Y * w + X], xx = l + i; if (!p || xx < 0 || xx >= W) continue; const u = i / m, k = q > .15 && b > .12 ? (t > .72 ? .87 : 1) * (u > .84 && z > 1 ? .9 : 1) * (t > .9 ? .86 : 1) : 1; D[yy * W + xx] = k < 1 ? dim(p, k) : p; } } }
  body(D, f) {
    const P = this.P, S = this.S, I = PAL.img, tn = CLAMP(P.turn), cx = FITX[f], leg = I['leg' + f], sh = I['shoe' + f], sf = I['shoeF' + f], bd = I['body' + f], hp = I['hip' + f], LEN = leg.h, SH = sh.h - 1, stand = LEN + SH - 1, sq = CLAMP(1 + P.sq * .012, .82, 1.12), gx = PAL.GX, gy = PAL.GY, rx = gx + P.x, ry = gy - stand + P.y;
    const side = S.side || tn > .6, sin = Math.sin, cos = Math.cos, ln = P.lean, far = side ? .76 : 1;
    const ankle = (x, y, ang) => [gx + x - (side ? sin(ang) * SH * .7 : 0), gy - SH - y];
    const legOf = (hx, F, k, near) => { const H = [rx + hx, ry], A = ankle(F[0], F[1], F[2]), l = (LEN - 1) / 2 + .02; let dx = A[0] - H[0], dy = A[1] - H[1], d = Math.hypot(dx, dy); const mx = 2 * l - .15; if (d > mx) { A[0] = H[0] + dx / d * mx; A[1] = H[1] + dy / d * mx; d = mx; dx = A[0] - H[0]; dy = A[1] - H[1]; }
      const b = Math.atan2(dx, dy), q = Math.acos(CLAMP(d / (2 * l), -1, 1)), e = side ? 1 : near ? -1 : 1, K = [H[0] + sin(b + q * e) * l, H[1] + cos(b + q * e) * l]; if (S.sit && F[1] < -5) { K[0] = H[0] + (near ? -1 : 4); K[1] = H[1] + 8; }
      this.limb(D, leg, H, K, A, LEN / 2, k); const shoe = side || near ? sh : sf, fl = !side && near, px = side || near ? 6 : shoe.w / 2 - 1; this.spin(D, shoe, px, 1, A[0], A[1], F[2] * (fl ? -1 : 1), k, fl); };
    const hipN = LERP(-6.5, -2.5, tn), hipF = LERP(6.5, 2.5, tn), sN = LERP(-13, -5, tn), sF = LERP(12.5, 7.5, tn), top = -39 * sq, sx = 1 - tn * .10;
    const farArm = I['armB' + f], glove = f === STAGE; const arm = I['arm' + f], armOf = (ox, a, e, w, hand, k, id) => { const A = [rx + ox - top * ln, ry + top + 1], E = [A[0] + sin(a) * 19, A[1] + cos(a) * 19], fa = a + e, Wr = [E[0] + sin(fa) * 17, E[1] + cos(fa) * 17]; this.limb(D, farArm && (id === 'w2') !== S.swap ? farArm : arm, A, E, Wr, 19, k); this[id] = [Wr[0], Wr[1], fa]; const h = hand && I[(glove && (id === 'w1') !== S.swap ? 'g_' : 'h_') + hand]; if (h) this.spin(D, h, h.w / 2 - .5, 1, Wr[0], Wr[1], -(fa + w), k, a < 0 && id === 'w1', (id === 'w1' ? S.z1 : S.z2) || 1); };
    const prop = who => { for (const [n, at, px, py, ang, grip, z = 1] of S.props) { if (at !== who) continue; const w = at === 'n' ? this.w1 : at === 'f' ? this.w2 : [rx + 1, ry + 3, 0], im = PROP[n], q = at === 'lap' ? 0 : 5; this.spin(D, im, px, py, w[0] + sin(w[2]) * q, w[1] + cos(w[2]) * q, ang, 1, false, z); if (grip) { const h = I['h_' + grip]; this.spin(D, h, h.w / 2 - .5, 1, w[0], w[1], -Math.PI / 2 * Math.sign(w[2] || 1) * (Math.abs(w[2]) > .5 ? 1 : 0)); } } };
    if (side || !S.front2) armOf(sF, P.a2, P.e2, P.w2, S.h2, S.swap ? .94 : .76, 'w2');
    if (f === SWEATER && I.bag3) this.spin(D, I.bag3, 6, 1, rx + LERP(14, 8, tn) - top * ln * .2, ry - 13, P.bag);
    legOf(hipF, [P.f2x, P.f2y, P.f2a], far, false); legOf(hipN, [P.f1x, P.f1y, P.f1a], 1, true);
    if (P.belly > .03) { const fr = CLAMP((tn - .25) * 1.5); this.paunch(D, hp, rx, ry + (HIPY[f] - 84), 0, 0, sx, 1, P.belly * .55, -9, 9, fr); this.paunch(D, bd, rx + (bd.w / 2 - cx) * sx, ry - 55 * sq + bd.h * sq, ln, bd.h, sx, sq, P.belly, bd.h * .26, bd.h * 1.08, fr); } else { this.slab(D, hp, rx, ry + (HIPY[f] - 84), 0, 0, sx); this.slab(D, bd, rx + (bd.w / 2 - cx) * sx, ry - 55 * sq + bd.h * sq, ln, bd.h, sx, sq); }
    const hd = headOf(f, S.eyes, S.mouth, CLAMP(P.yaw, -34, 34), Math.round(P.ly)), hy = ry + (-49 * sq) + P.hy; this.slab(D, hd, rx + hd.off + 49 * ln + P.hx, hy + 1, P.tilt + ln * .3, hd.h); this.lips = [rx + 49 * ln + P.hx + (P.tilt + ln * .3) * 8 + Math.sign(P.yaw || 1) * (Math.abs(P.yaw) - 14) * .3, hy - 7];
    const hat = this.hat && f !== STAGE && PROP[this.hat]; if (hat) this.slab(D, hat, rx + hd.off + 49 * ln + P.hx + P.yaw * .07 + (P.tilt + ln * .3) * 24, hy - 20 - (this.hat === 'mortar' ? 7 : 5), P.tilt + ln * .3, hat.h);
    prop('lap'); if (!side && S.front2) { armOf(sF, P.a2, P.e2, P.w2, S.h2, 1, 'w2'); } prop('f'); armOf(sN, P.a1, P.e1, P.w1, S.h1, 1, 'w1'); prop('n');
    if (S.between) { const im = PROP[S.between], mx = (this.w1[0] + this.w2[0]) / 2, my = (this.w1[1] + this.w2[1]) / 2; this.spin(D, im, im.w / 2, 4, mx, my, Math.atan2(this.w2[1] - this.w1[1], this.w2[0] - this.w1[0])); for (const [w, id] of [[this.w1, 'fist'], [this.w2, 'fist']]) { const h = I['h_' + id]; this.spin(D, h, h.w / 2 - .5, 4, w[0], w[1], Math.PI); } }
    if (S.beads) { const w = S.beads === 1 ? this.w1 : this.w2, q = this.t * 9; for (let i = 0; i < 14; i++) { const c = hex(i % 7 ? '#c6a057' : '#7a252b'), u = q + i / 14 * TAU, x = w[0] + 9 + Math.cos(u) * 9, y = w[1] - 3 + sin(u) * 7; this.put(D, x, y, c); this.put(D, x + 1, y, c); this.put(D, x, y + 1, dim(c, .7)); } }
    if (this.act === 'grad' && this.airHat) this.spin(D, PROP.mortar, 15, 6, gx + this.airHat.x, gy - 142 - this.airHat.y * .5, this.airHat.r);
    if (this.act === 'juggle' && this.ballAt) this.spin(D, PROP.ball, 4, 4, gx + this.ballAt.x, gy - this.ballAt.y, this.t * 5);
    if (glove && !calm) for (let i = 0; i < 9; i++) { const x = rx + rnd(-20, 20) | 0, y = ry - rnd(2, 44) | 0, v = D[y * PAL.W + x], q = v & 255; if (v && q > 40 && q < 150 && Math.abs(q - (v >> 16 & 255)) < 12) D[y * PAL.W + x] = rgba(250, 250, 255); } // sequins catch the light
  }
  paint(dt) {
    const { W, H, GX, GY } = PAL, D = this.buf, turnA = this.twirl || (this.about > 0 ? Math.PI * (this.about / .16) * 1 : 0), flat = Math.abs(this.P.rot) > .03 || turnA !== 0; D.fill(0); const to = flat ? (this.tmp.fill(0), this.tmp) : D; if (this.swap < 1) { this.body(to, this.was); const cut = GY - 142 + 142 * this.swap | 0; const keep = to.slice((cut) * W); to.fill(0); this.body(to, this.fit); to.fill(0, cut * W); to.set(keep, cut * W); for (let x = GX - 34; x < GX + 34; x += 2) if (Math.random() < .5) { const y = cut + (Math.random() * 6 - 3 | 0); this.put(to, x, y, hex('#c6a057')); this.put(to, x + 1, y, hex('#c6a057')); } } else this.body(to, this.fit);
    if (turnA) { const c = Math.cos(turnA), m = Math.max(.2, Math.abs(c)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let X = Math.floor((x + .5 - GX) / m); if (c < 0) X = -X - 1; X += GX; if (X >= 0 && X < W) { const v = to[y * W + X]; if (v) D[y * W + x] = v; } } }
    else if (flat) { const a = this.P.rot, co = Math.cos(a), si = Math.sin(a), cy = GY - 62, lie = Math.abs(si) * 40 * (Math.abs(a) < 2 && /splat|trip|flop/.test(this.act) ? 1 : 0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - GX, Y = y - cy - lie, sx = Math.floor(X * co + Y * si + GX + .5), sy = Math.floor(-X * si + Y * co + cy + .5); if (sx >= 0 && sy >= 0 && sx < W && sy < H) { const p = to[sy * W + sx]; if (p) D[y * W + x] = p; } } }
    if (this.flash > 0) { const w = (this.flashAt === 2 ? this.w2 : this.w1) || [GX, GY - 60]; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (Math.abs(i) + Math.abs(j) < 9 * (this.flash / .22) || !i || !j) this.put(D, w[0] + 10 + i, w[1] + j, rgba(255, 250, 225)); }
    if (this.dir < 0) for (let y = 0; y < H; y++) { const r = D.subarray(y * W, y * W + W); r.reverse(); }
    this.bits = this.bits.filter(b => (b.life -= dt) > 0); for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; const c = hex(b.c); if (b.ch) { GLYPH[b.ch]?.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') { this.put(D, b.x + i + 1, b.y + j + 1, hex('#1d1c1a')); this.put(D, b.x + i, b.y + j, c); } })); } else for (let i = 0; i < b.s * b.s; i++) this.put(D, b.x + i % b.s, b.y + (i / b.s | 0), c); }
    this.g.putImageData(this.out, 0, 0);
  }
}
const LASTS = { wave: 2, peace: 1.8, nod: .9, no: .9, shrug: 1.6, think: 2.4, aha: 1.2, point: 2.4, show: 2.4, cheer: 1.9, clap: 1.8, laugh: 1.8, sad: 2, palm: 1.6, bow: 1.5, scratch: 1.7, watch: 1.6, stretch: 2, tap: 2.2, rock: 2.6, hips: 2.4, lapels: 1.4, specs: 1, sip: 2.4, film: 2.8, photo: 1.2, inspect: 2.6, write: 2.8, type: 6, sit: 9, sleep: 20, push: 2, dance: 7.4, juggle: 5.3, dizzy: 1.8, encore: 3.1, trip: 1.9, five: 6, hang: 3.2, rps: 2.5, catch: 3, gulp: 1.7, buzz: 1.6, brush: 1.7, hammer: 4.4, pinch: 4, flags: 3.6, shade: 3, blow: 2.4, awe: 2.8, selfie: 2.2, phone: 4, shh: 1.6, knock: 3.8, yawn: 1.9, megaphone: 3, scarf: 3.6, grad: 2.4, hold2: 60, lift: 2.4, toss: .62, gasp: 1, float: 60, pounce: 60, grab: 1, peek: 999, link: 999, splat: 1.6, skid: .4 };
const GLYPH = { z: ['11111', '00010', '00100', '01000', '11111'], '♪': ['00110', '00101', '00100', '11100', '11100'], '!': ['1', '1', '1', '0', '1'], '?': ['1110', '0010', '0100', '0000', '0100'], '*': ['00100', '11111', '01110', '11011'], '♥': ['01010', '11111', '11111', '01110', '00100'] };
{ let last = 0; const run = now => { requestAnimationFrame(run); const dt = Math.min(.06, (now - last) / 1000); if (dt < .0245) return; last = now; if (document.hidden || window.holdPals) return; for (const p of PAL.all) if (p.on) { if (p.lazy) { if ((p.due = (p.due || 0) + dt) < .1) continue; p.tick(Math.min(.12, p.due)); p.due = 0; } else p.tick(dt); } }; PAL.ready.then(() => requestAnimationFrame(run)); }
addEventListener('resize', () => PAL.all.forEach(p => p.scale()));
