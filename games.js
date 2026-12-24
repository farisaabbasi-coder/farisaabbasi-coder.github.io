// The Play tab: nine tiles with a tiny Faris in each, and rock, paper, scissors.
(() => {
  const panel = $('#ask'), tabs = [$('#tb-talk'), $('#tb-play')], sheets = [$('#talk'), $('#fun')], tiles = $('.tiles'), rps = $('.rps'), pal = guide.pal; let on = 0;
  function tab(i, focus) { on = i; tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; sheets[k].hidden = k !== i; }); if (i) { board(true); if (!guide.told.has('play')) { guide.told.add('play'); pal.do('clap', 1.2); } } if (focus) tabs[i].focus({ preventScroll: true }); }
  tabs.forEach((b, i) => { b.onclick = () => tab(i); b.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); tab(on ? 0 : 1, true); } }; });

  /* ---- the tiles. Each has its own little pixel Faris, cropped to the part that matters ---- */
  const G1 = [
    { t: 'gFive', fit: TEE, top: -14, act: 'five', run: () => play.five() },
    { t: 'gRps', fit: SUIT, top: -26, act: 'rps', run: () => board(false) },
    { t: 'gHide', fit: HOODIE, top: 22, act: 'peek', run: () => play.hide() },
    { t: 'gLight', fit: GREEN, top: -2, act: 'grab', cls: 'lit', run: () => play.light() },
    { t: 'gCoffee', fit: SWEATER, top: -14, act: 'gulp', run: () => play.coffee() },
    { t: 'gMoon', fit: STAGE, top: -8, act: 'moonwalk', run: () => guide.moonwalk() },
    { t: 'gFlip', fit: HOODIE, top: -122, act: 'laugh', cls: 'over', run: () => answer('backflip').run() },
    { t: 'gDabke', fit: SWEATER, top: -80, act: 'link', run: () => dabke() },
    { t: 'gWow', fit: SUIT, top: -14, act: 'shrug', run: () => play.surprise() },
  ].filter(g => !calm || /gFive|gRps|gHide|gDabke/.test(g.t)); tiles.classList.toggle('few', calm);
  for (const g of G1) { const c = el('canvas'), b = g.b = el('button', { type: 'button', className: 'tile ' + (g.cls || '') }, el('span', { className: 'peep' }, c), g.l = el('b')); tiles.append(b); const p = g.p = new Pal(c, { fit: g.fit, still: true, size: 1 }); c.style.top = g.top * p.k + 'px'; if (g.act === 'peek') p.do('peek', 999); b.onclick = g.run; b.addEventListener('pointerenter', () => perform(g)); b.addEventListener('focus', () => perform(g)); }
  const small = () => innerWidth < 860; let now = -1, until = 0;
  function perform(g) { G1.forEach(q => q.p.lazy = q !== g); now = G1.indexOf(g); until = performance.now() + 2300; const p = g.p; if (g.act === 'moonwalk' || g.act === 'link') return; if (g.act === 'peek') return; if (g.cls === 'over') { g.p.c.animate([{ rotate: '180deg' }, { rotate: '540deg' }], { duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)' }); } p.do(g.act, { five: 1.8, rps: 2.3, grab: 1.5 }[g.act]); if (g.act === 'rps') p.sign = ['fist', 'flat', 'v'][Math.random() * 3 | 0]; if (g.act === 'shrug') p.note('?', '#7a252b'); }
  addEventListener('resize', () => G1.forEach(g => g.p.c.style.top = g.top * g.p.k + 'px'));
  // one tile performs at a time, in a slow round, so the board is alive but calm
  { let last = 0; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (calm || sheets[1].hidden || panel.hidden || tiles.hidden) return; if (t > until) perform(G1[(now + 1) % G1.length]); G1.forEach((g, i) => { if (g.act === 'moonwalk') { if (i === now) g.p.glide(62 * dt, dt); else if (g.p.act === 'moonwalk') { /* he holds the pose */ g.p.glide(0, dt); } else g.p.do('moonwalk', 9e3); } if (g.act === 'link') { g.p.gap = 38; g.p.ends = 0; if (g.p.act !== 'link') g.p.do('link'); g.p.way = 1; if (i === now) g.p.beat = (g.p.beat || 0) + dt * 2.2; } }); }; requestAnimationFrame(loop); }
  const dabke = work => { if (guide.mode) guide.free(guide.mode); guide.open(false); const y = $('#lineup').getBoundingClientRect().top + scrollY - innerHeight * (small() ? .36 : .45); nav.glide ? nav.glide(y, { duration: 1.6 }) : scrollTo(0, y); setTimeout(() => work === true ? crew.build() : crew.dance(), calm ? 0 : 1900); }; play.dabke = dabke;

  /* ---- rock, paper, scissors. He decides before you press, and he remembers what you like to play ---- */
  const N = ['rock', 'paper', 'scissors'], SIGN = ['fist', 'flat', 'v'], pic = new Image(); pic.src = 'img/rps.png'; let me = 0, him = 0, past = [], plan = 0, guessed = false, busy = false;
  const SLEEVE = { [TEE]: null, [GREEN]: '#5c6b3f', [HOODIE]: '#efe3c8', [SWEATER]: '#2b3f66', [SUIT]: '#22222b', [STAGE]: '#17171a' };
  function paint(c, n, his) { // 50 by 34 squares per hand; the sleeve is drawn in magenta so it can take the colour of his clothes
    const g = c.getContext('2d', { willReadFrequently: true }), glove = !his || pal.fit === STAGE; g.clearRect(0, 0, 50, 34); if (!pic.naturalWidth) return; g.drawImage(pic, n * 50, glove ? 34 : 0, 50, 34, 0, 0, 50, 34); const d = g.getImageData(0, 0, 50, 34), P = d.data, col = his ? SLEEVE[pal.fit] : '#7a252b', rgb = col ? [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)) : [228, 150, 92];
    for (let i = 0; i < P.length; i += 4) if (P[i + 3] && P[i + 2] > 150 && P[i] > 150 && P[i + 1] < 110 && P[i + 2] > P[i + 1] + 90) { const k = P[i + 1] > 40 ? 1.18 : P[i] < 200 ? .74 : 1; for (let q = 0; q < 3; q++) P[i + q] = Math.min(255, rgb[q] * k); } g.putImageData(d, 0, 0); }
  const hands = [0, 1].map(() => el('canvas', { width: 50, height: 34 })), score = el('p', { className: 'score' }), note = el('p', { className: 'note' }), picks = N.map((n, i) => { const c = el('canvas', { width: 50, height: 34 }), b = el('button', { type: 'button', className: 'tile' }, c, el('b')); b.onclick = () => round(i); return { b, c }; }), backB = el('button', { type: 'button', className: 'back' }); backB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'; note.setAttribute('role', 'status');
  rps.append(el('div', { className: 'rtop' }, backB, score), el('div', { className: 'ring2' }, ...hands), note, el('div', { className: 'three' }, ...picks.map(x => x.b))); backB.onclick = () => board(true);
  function board(all) { tiles.hidden = !all; rps.hidden = all; if (!all) { think(); count(); note.textContent = say('rpsAsk'); paint(hands[0], 0); paint(hands[1], 0, true); picks.forEach((x, i) => paint(x.c, i)); pal.do('rps', .01); } }
  const count = () => { score.replaceChildren(say('you') + ' ', el('b', { textContent: me }), ' : ', el('b', { textContent: him }), ' ' + say('name')); };
  function think() { plan = Math.random() * 3 | 0; guessed = false; if (past.length > 2 && Math.random() < .5) { const last = past[past.length - 1], c = [0, 0, 0]; for (let i = 1; i < past.length; i++) if (past[i - 1] === last) c[past[i]]++; const m = Math.max(...c); if (m > 1) { plan = (c.indexOf(m) + 1) % 3; guessed = true; } } }
  function round(i) { if (busy) return; busy = true; const h = plan, was = guessed; past.push(i); if (past.length > 14) past.shift(); picks.forEach((x, k) => { x.b.disabled = true; x.b.classList.toggle('sel', k === i); }); hands.forEach((c, k) => { paint(c, 0, k); if (!calm) c.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -16px', rotate: k ? '9deg' : '-9deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 420, iterations: 3, easing: 'ease-in-out' }); }); pal.sign = SIGN[h]; pal.do('rps', 2.5); [0, 420, 840].forEach(t => setTimeout(() => drum.hit('ka'), t + 200)); note.textContent = '…';
    setTimeout(() => { paint(hands[0], i); paint(hands[1], h, true); const r = (i - h + 3) % 3; if (r === 1) me++; if (r === 2) him++; count(); drum.hit(r === 0 ? 'riq' : r === 1 ? 'clap' : 'dum'); hands.forEach((c, k) => !calm && c.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' })); hands[0].classList.toggle('won', r === 1); hands[1].classList.toggle('won', r === 2);
      const T = r === 0 ? LINES.rps.tie : r === 1 ? LINES.rps.lose : LINES.rps.win, t = r === 2 && was ? LINES.rps.read[L].replace('{t}', say(N[i]).toLowerCase()) : T[Math.random() * T.length | 0][L]; note.textContent = t; setTimeout(() => { pal.do(r === 0 ? 'shrug' : r === 1 ? 'palm' : 'cheer', 1.6); }, 520); setTimeout(() => { busy = false; hands.forEach(c => c.classList.remove('won')); picks.forEach(x => { x.b.disabled = false; x.b.classList.remove('sel'); }); think(); }, 1250); }, calm ? 60 : 1290); }

  const words = () => { G1.forEach(g => g.l.textContent = say(g.t)); picks.forEach((x, i) => $('b', x.b).textContent = say(N[i])); backB.setAttribute('aria-label', say('backTo')); count(); if (!busy) note.textContent = say('rpsAsk'); }; bus.on('lang', words); words(); bus.on('fit', () => rps.hidden || paint(hands[1], 0, true)); pic.onload = () => rps.hidden || board(false);
  play.tab = tab; play.board = board; play.tiles = G1;
})();
