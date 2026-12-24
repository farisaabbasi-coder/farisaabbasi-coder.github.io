// Animation. GSAP + ScrollTrigger for scroll, SplitText for headlines, Lenis for smooth wheel scrolling.
(() => {
const G = window.gsap, done = () => { $('#load')?.remove(); };
if (!G || !window.ScrollTrigger) { done(); show.open = 1; document.documentElement.classList.add('calm'); bus.on('enter', e => e.go()); bus.on('swap', f => f()); bus.on('wipe', f => f()); bus.on('project', () => $$('.slide').forEach((s, i) => s.classList.toggle('on', i === project))); bus.on('goto', i => { show.p = i; pick(i); }); route(); return; }
G.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true }); G.defaults({ ease: 'expo.out', duration: 1.1 });
const phone = matchMedia('(max-width:860px)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---- smooth scrolling and links ---- */
const lenis = calm || !window.Lenis ? null : new Lenis({ lerp: .11, anchors: false });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); G.ticker.add(s => lenis.raf(s * 1000)); G.ticker.lagSmoothing(0); }
const topOf = e => typeof e === 'number' ? e : e.getBoundingClientRect().top + scrollY;
const glide = (to, o = {}) => lenis ? lenis.scrollTo(topOf(to), { duration: 1.5, easing: x => 1 - Math.pow(1 - x, 4), force: true, lock: true, ...o }) : scrollTo({ top: topOf(to) });
nav.glide = glide; nav.jobTop = id => $('.jobs').getBoundingClientRect().top + scrollY + $$('.job').slice(0, $$('.job').findIndex(j => j.id === id)).reduce((h, j) => h + j.offsetHeight, 0); // sticky scenes report where they are stuck, so count their heights
nav.to = id => { const x = $('#' + id); if (!x) return; glide(x.classList.contains('job') ? nav.jobTop(id) + 2 : id === 'hero' ? 0 : id === 'work' && workST ? workST.start + 2 : x.getBoundingClientRect().top + scrollY - 0); };
const lock = on => { if (lenis) on ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const x = $(a.getAttribute('href')); if (!x) return; e.preventDefault(); menu(false); const y = x.id === 'hero' ? 0 : x.id === 'work' && workST ? workST.start + 2 : x.getBoundingClientRect().top + scrollY; glide(y); history.replaceState(null, '', a.getAttribute('href')); });

/* ---- header, menu ---- */
const top_ = $('#top'), burger = $('#burger'), sheet = $('#menu'); let opened = false;
function menu(on) {
  if (on === opened) return; opened = on; bus.emit('menu', on); top_.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); sheet.inert = !on; lock(on); G.killTweensOf([sheet, '#menu a']);
  if (on) { G.set(sheet, { visibility: 'visible' }); G.fromTo(sheet, { clipPath: 'inset(0 0 100%)' }, { clipPath: 'inset(0 0 0%)', duration: calm ? 0 : .9 }); G.fromTo('#menu a', { yPercent: 110 }, { yPercent: 0, stagger: .06, delay: .15, duration: calm ? 0 : .9 }); }
  else G.to(sheet, { clipPath: 'inset(0 0 100%)', duration: calm ? 0 : .55, ease: 'power3.inOut', onComplete: () => G.set(sheet, { visibility: 'hidden' }) });
}
burger.onclick = () => menu(!opened); addEventListener('keydown', e => e.key === 'Escape' && menu(false));
const scene = $('.scene'), hero = $('#hero'); let ly = 0; addEventListener('scroll', () => { const y = scrollY; const past = y > hero.offsetHeight - innerHeight * .35; scene.style.visibility = y > hero.offsetHeight + 40 ? 'hidden' : ''; top_.classList.toggle('solid', past); if (Math.abs(y - ly) > 8) { top_.classList.toggle('away', y > ly && past && !opened); ly = y; }
  const now = $$('main section[id]').filter(s => s.getBoundingClientRect().top < innerHeight * .45).pop(), id = now && ({ homes: 'about' }[now.id] || now.id); $$('#nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }, { passive: true });

// somebody moving with the Tab key lands on a control inside a job: bring that whole scene into place
let tabbed = false; addEventListener('keydown', e => tabbed = e.key === 'Tab', true); addEventListener('pointerdown', () => tabbed = false, true);
document.addEventListener('focusin', e => { const j = tabbed && e.target.closest?.('.job'); if (!j) return; const y = nav.jobTop(j.id) + 2; if (Math.abs(scrollY - y) > innerHeight * .12 && innerWidth > 860) requestAnimationFrame(() => glide(y, { duration: .7 })); });

/* ---- headlines: each line rises out of its own mask ---- */
let splits = [];
function lines(root = document, scroller) {
  if (calm) return; $$('[data-lines]', root).forEach(e => { if (e.closest('#hero')) return; const s = SplitText.create(e, { type: 'lines', mask: 'lines', linesClass: 'ln' }); splits.push(s);
    G.from(s.lines, { yPercent: 115, duration: 1.25, stagger: .09, scrollTrigger: { trigger: e, scroller, start: 'top 88%', once: true } }); });
}
let bigTw; function statement() {
  bigTw?.scrollTrigger?.kill(); bigTw?.kill(); const b = $('#big'); if (calm) return; const s = SplitText.create(b, { type: 'words', wordsClass: 'w', ignore: '.flagw' }), all = $$('.w,.flagw', b); splits.push(s);
  bigTw = G.timeline({ scrollTrigger: { trigger: '#hello', start: 'top 62%', end: 'bottom 78%', scrub: .6 } }).fromTo(all, { opacity: .16 }, { opacity: 1, stagger: .12, duration: .3, ease: 'none' }, 0); G.fromTo('#big .flagw', { '--up': '104%' }, { '--up': '0%', duration: 1.5, stagger: .35, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 58%', once: true } });
}
bus.on('beforelang', () => { splits.forEach(s => { try { s.revert(); } catch {} }); splits = []; });
bus.on('lang', () => document.fonts.ready.then(() => { statement(); ghost(); endName(); G.set('[data-lines]', { clearProps: 'all' }); ScrollTrigger.refresh(); }));
// changing language: blocks rise in the shape of a stepped pyramid, then clear
bus.on('wipe', f => { if (calm) return f(); const n = phone ? 9 : 15, w = el('div', { className: 'wipe' }, ...Array.from({ length: n }, () => el('i'))); document.body.append(w); const each = v => ({ each: v, from: 'center' }), I = $$('i', w); G.timeline({ onComplete: () => w.remove() }).fromTo(I, { yPercent: 102 }, { yPercent: 0, duration: .5, ease: 'power3.inOut', stagger: each(.035) }).add(f, '+=.05').to(I, { yPercent: -102, duration: .6, ease: 'power3.inOut', stagger: each(.035) }, '+=.12'); });

/* ---- hero: the canyon opens on his picture, the sun goes down, candles light up Petra and his name rises behind the pyramids ---- */
if (!calm) {
  const out = (dir, scale, reach) => (i, e) => { const w = e.offsetWidth * scale * reach; return dir < 0 ? -(e.offsetLeft + w) - 12 : innerWidth - e.offsetLeft - e.offsetWidth + w + 12; }; // far enough that each rock leaves the screen, whatever its shape
  const E = 'power1.in', tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
  tl.fromTo('.near.l', { x: 0, scale: 1 }, { x: out(-1, 1.6, .8), scale: 1.6, duration: .4, ease: E }, 0).fromTo('.near.r', { x: 0, scale: 1 }, { x: out(1, 1.6, .8), scale: 1.6, duration: .4, ease: E }, 0)
    .fromTo('.mid.l', { x: 0, scale: 1 }, { x: out(-1, 1.4, .8), scale: 1.4, duration: .5, ease: E }, .02).fromTo('.mid.r', { x: 0, scale: 1 }, { x: out(1, 1.4, .8), scale: 1.4, duration: .5, ease: E }, .02)
    .fromTo('.rock', { '--lit': .8 }, { '--lit': .22, duration: .4 }, .1).fromTo('.intro', { opacity: 1, y: 0 }, { opacity: 0, y: -70, duration: .14 }, .13).fromTo(scene, { '--foot': 1 }, { '--foot': 0, duration: .25 }, .15)
    .fromTo(sky, { go: 0 }, { go: 1, duration: 1 }, 0).fromTo(sky, { n: 0 }, { n: 1, duration: .58 }, .16).fromTo(sky, { up: 0 }, { up: 1, duration: .46, ease: 'power2.inOut' }, .3)
    .fromTo(sky, { rise: 0 }, { rise: 1, duration: .34 }, .46).fromTo(sky, { rule: 0 }, { rule: 1, duration: .16, ease: 'power2.out' }, .72).to({}, { duration: .1 }, .9);
  const put = () => { if (scene.style.visibility) return; scene.style.setProperty('--mx', sky.x.toFixed(4)); scene.style.setProperty('--my', sky.y.toFixed(4)); };
  if (fine) { const x = G.quickTo(sky, 'x', { duration: 1.1, ease: 'power3', onUpdate: put }), y = G.quickTo(sky, 'y', { duration: 1.1, ease: 'power3' }); addEventListener('pointermove', e => { x(e.clientX / innerWidth * 2 - 1); y(e.clientY / innerHeight * 2 - 1); }, { passive: true }); }
  else G.fromTo(sky, { x: -.4 }, { x: .4, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: put });
  // dust in the sunset, sparks from the candles at night
  const c = $('#dust'), q = c.getContext('2d'), P = Array.from({ length: phone ? 26 : 54 }, () => ({ x: Math.random(), y: Math.random(), z: .35 + Math.random() * 1.2, p: Math.random() * 7 })); let w = 0, h = 0; const size = () => { w = c.width = c.clientWidth; h = c.height = c.clientHeight; }; size(); addEventListener('resize', size);
  G.ticker.add((t, dt) => { if (scene.style.visibility || document.hidden) return; q.clearRect(0, 0, w, h); q.globalCompositeOperation = 'lighter';
    for (const d of P) { d.x = (d.x + dt * .000014 * d.z + 1) % 1; d.y = (d.y - dt * .000006 * d.z * (1 + sky.n * 2.5) + 1) % 1; const x = d.x * w - sky.x * 40 * d.z, y = d.y * h + Math.sin(t * .6 + d.p) * 9, a = (.5 - .12 * sky.n) * (.45 + .55 * Math.sin(t * .9 + d.p * 3)) * Math.max(0, 1 - Math.abs(d.y - .7) * (1 + sky.n)); if (a < .02) continue; q.fillStyle = `rgba(255,${200 - 40 * sky.n + 20 * d.z | 0},${130 - 60 * sky.n | 0},${a.toFixed(3)})`; q.beginPath(); q.arc(x, y, .7 + d.z * 1.05, 0, 7); q.fill(); } });
}

/* ---- websites: the page scrolls through four projects while the MacBook stays ---- */
const N = PROJECTS.length, tones = PROJECTS.map(p => p.tone), mixTone = G.utils.interpolate(tones), work = $('#work'); let workST = null;
const ghost = () => G.set('#ghost', { x: -show.p * innerWidth });
function atScroll(k) { // each project holds for two thirds of its stretch, then the lid closes and the next one opens
  const x = Math.min(N - .001, k * N), i = Math.floor(x), f = x - i, last = i === N - 1, m = last ? 0 : Math.max(0, (f - .66) / .34), e = m * m * (3 - 2 * m); show.p = i + e; show.read = Math.min(1, f / (last ? .95 : .7));
  work.style.setProperty('--tone', mixTone(show.p / (N - 1))); ghost(); $$('#picks button').forEach((b, j) => b.style.setProperty('--f', j < i ? 1 : j > i ? 0 : f)); const now = Math.round(show.p); if (now !== project) pick(now);
}
workST = ScrollTrigger.create({ trigger: '#work .pin', pin: true, start: 'top top', end: () => '+=' + innerHeight * (phone ? 5 : 5.6), scrub: true, onUpdate: s => atScroll(s.progress) }); nav.work = () => workST;
if (!calm) G.fromTo(show, { open: 0 }, { open: 1, ease: 'none', scrollTrigger: { trigger: '#work', start: 'top 75%', end: 'top -8%', scrub: .5 } }); work.style.setProperty('--tone', tones[0]);
bus.on('goto', i => glide(workST.start + (workST.end - workST.start) * (i + .12) / N, { duration: 1.3 }));
bus.on('project', ({ i, old }) => { const S = $$('.slide'), a = S[old], b = S[i], up = i > old ? 1 : -1; S.forEach(s => s !== a && s !== b && s.classList.remove('on')); if (calm) { a.classList.remove('on'); b.classList.add('on'); return; }
  G.killTweensOf([a.children, b.children]); G.to(a.children, { y: -34 * up, opacity: 0, duration: .32, ease: 'power2.in', stagger: .02, onComplete: () => { if (project !== old) a.classList.remove('on'); G.set(a.children, { clearProps: 'all' }); } }); b.classList.add('on'); G.fromTo(b.children, { y: 60 * up, opacity: 0 }, { y: 0, opacity: 1, duration: .95, stagger: .07, delay: .22 }); });
/* into a project: fly through the MacBook's screen */
bus.on('enter', ({ i, go }) => { lock(true); if (Math.round(show.p) !== i || !workST.isActive) { const y = workST.start + (workST.end - workST.start) * (i + .12) / N; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); ScrollTrigger.update(); atScroll((i + .12) / N); show.open = 1; }
  if (calm) return go(); G.to('.deck', { opacity: 0, duration: .35, ease: 'power2.out' }); G.to(show, { zoom: 1, duration: 1.05, ease: 'power3.inOut', onComplete: go }); });
const clearCase = () => ScrollTrigger.getAll().forEach(s => s.scroller === page && s.kill());
bus.on('leave', () => { lock(false); clearCase(); G.to(show, { zoom: 0, duration: calm ? 0 : 1.2, ease: 'power3.inOut' }); G.to('.deck', { opacity: 1, duration: .6, delay: calm ? 0 : .5 }); });
bus.on('swap', f => { if (calm) return f(); G.to('#case article', { opacity: 0, y: -40, duration: .3, ease: 'power2.in', onComplete: () => { clearCase(); f(); G.set('#case article', { y: 0, opacity: 1 }); } }); });
bus.on('case', () => { if (calm) return; const h = SplitText.create('#case-h', { type: 'lines', mask: 'lines' }); G.from(h.lines, { yPercent: 115, duration: 1.2, stagger: .08, delay: .1 }); G.from('#case .chead p,#case .chead .state', { y: 26, opacity: 0, duration: .9, delay: .3, stagger: .08 }); G.from('#case .win', { y: 130, duration: 1.4, delay: .15 });
  const s = page; [['#case .cbody li', { y: 34, opacity: 0, stagger: .07 }], ['#case .phone', { y: 120, rotate: 5 }], ['#case .more img', { y: 90, opacity: 0, stagger: .12 }]].forEach(([q, v]) => $(q) && G.from(q, { ...v, duration: 1.1, scrollTrigger: { trigger: q, scroller: s, start: 'top 90%', once: true } })); });

/* ---- the five jobs: full scenes that cover one another ---- */
if (!calm) { const J = $$('.job'), st = (t, start = 'top 55%') => ({ trigger: t, start, once: true });
  if (!phone) J.forEach((c, i) => { if (i < J.length - 1) G.fromTo($('.in', c), { scale: 1, filter: 'brightness(1)' }, { scale: .93, filter: 'brightness(.55)', ease: 'none', immediateRender: false, scrollTrigger: { trigger: J[i + 1], start: 'top bottom', end: 'top top', scrub: true } }); });
  J.forEach(c => G.from($$('.jt>*', c), { y: 54, opacity: 0, duration: 1, stagger: .08, clearProps: 'transform,opacity', scrollTrigger: st(c) }));
  G.from('.browser', { y: 180, opacity: 0, duration: 1.3, clearProps: 'transform,opacity', scrollTrigger: { ...st('.j-web'), onEnter: () => setTimeout(() => { scenes.web(420, 2.1); setTimeout(() => scenes.web(1010, 3), 2700); }, 1500) } }); G.from('.big1', { x: 120, opacity: 0, duration: 1.2, scrollTrigger: st('.j-web') });
  G.from('.sheet', { yPercent: 60, duration: 1.3, clearProps: 'transform', scrollTrigger: st('.j-seo') });
  G.from('.tl', { y: 150, duration: 1.1, clearProps: 'transform', scrollTrigger: st('.j-edit') }); G.from('.looks button', { x: L ? -150 : 150, opacity: 0, stagger: .08, clearProps: 'transform,opacity', scrollTrigger: st('.j-edit') });
  G.fromTo('#deck4', { '--open': 0 }, { '--open': 1, duration: 1.7, ease: 'expo.out', scrollTrigger: st('.j-copy') }); G.from('.j-copy .ctl>*', { y: 50, opacity: 0, stagger: .1, clearProps: 'transform,opacity', scrollTrigger: st('.j-copy') });
  G.from('.fr', { scale: .2, opacity: 0, x: (i, e) => $('#wall').clientWidth / 2 - e.offsetLeft - e.offsetWidth / 2, y: (i, e) => $('#wall').clientHeight / 2 - e.offsetTop - e.offsetHeight / 2, duration: 1.3, stagger: .06, clearProps: 'transform,opacity', scrollTrigger: st('.j-media') }); }
if (!calm) { let h0 = 0, tm; new ResizeObserver(([x]) => { const h = Math.round(x.contentRect.height); if (h0 && h !== h0) { clearTimeout(tm); tm = setTimeout(() => ScrollTrigger.refresh(), 180); } h0 = h; }).observe($('#skills')); }

/* ---- stepped edges between sections, like the carved steps above Petra's tombs ---- */
$$('[data-steps]').forEach(s => { const n = phone ? 11 : 21, d = el('div', { className: 'steps' }, ...Array.from({ length: n }, () => el('i'))); d.setAttribute('aria-hidden', 'true'); s.prepend(d); if (s.classList.contains('job')) d.style.setProperty('--sc', getComputedStyle(s).getPropertyValue('--bg')); if (calm) return d.remove(); $$('i', d).forEach((e, i) => { const k = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2); G.fromTo(e, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: s, start: () => `top ${100 - k * 34}%`, end: () => `top ${62 - k * 34}%`, scrub: .3 } }); }); });
/* ---- his name again at the end, one letter at a time ---- */
let nameTw = []; const endName = () => { nameTw.forEach(t => { t.scrollTrigger?.kill(); t.kill(); }); nameTw = []; if (calm) return; const at = { trigger: '.giant', start: 'top 96%', end: 'bottom 99%', scrub: .4 }; nameTw.push(G.timeline({ scrollTrigger: at }).fromTo('.giant .rule', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: .5, ease: 'power2.out' }, 0).fromTo('.giant .lt', { yPercent: 130 }, { yPercent: 0, duration: .6, ease: 'power3.out', stagger: { each: .09, from: L ? 'start' : 'start' } }, .1)); };

let homesTitle = () => {};
/* ---- two homes: sideways through Jordan, then Egypt ---- */
if (!calm) { const tr = $('.track'), run = G.to(tr, { x: () => innerWidth - tr.scrollWidth, ease: 'none', scrollTrigger: { trigger: '#homes .pin', pin: true, start: 'top top', end: () => '+=' + (tr.scrollWidth - innerWidth) * (phone ? .8 : .9), scrub: phone ? .3 : true, invalidateOnRefresh: true } }); nav.homes = () => run.scrollTrigger;
  $$('.ph').forEach(f => { G.fromTo($('img', f), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } }); if (!f.classList.contains('d')) G.from($('.crop', f), { clipPath: 'inset(14% 24% 14% 24%)', ease: 'none', scrollTrigger: { trigger: f, containerAnimation: run, start: 'left 98%', end: 'left 55%', scrub: true } }); G.from($('figcaption', f), { y: 50, opacity: 0, duration: .9, scrollTrigger: { trigger: f, containerAnimation: run, start: 'left 60%', toggleActions: 'play none none reverse' } }); });
  homesTitle = () => { const h = SplitText.create('.track .open h2', { type: 'words', mask: 'words' }); splits.push(h); G.from(h.words, { yPercent: 110, stagger: .12, duration: 1.3, scrollTrigger: { trigger: '#homes', start: 'top 45%', once: true } }); G.from('.track .open p', { opacity: 0, y: 24, delay: .4, scrollTrigger: { trigger: '#homes', start: 'top 45%', once: true } }); }; }

/* ---- portrait, contact ---- */
if (!calm) {
  G.from('.portrait', { y: 120, scale: .9, duration: 1.4, scrollTrigger: { trigger: '.portrait', start: 'top 92%', once: true } }); G.from('.switch', { y: 40, opacity: 0, scrollTrigger: { trigger: '.portrait', start: 'top 40%', once: true } });
  G.from('#links .btn,#now,.sun', { y: 40, opacity: 0, stagger: .08, scrollTrigger: { trigger: '#contact', start: 'top 45%', once: true } });
}

/* ---- pointer: buttons lean toward it, ---- */
if (fine && !calm) {
  document.addEventListener('pointerover', e => { const b = e.target.closest('.btn'); if (!b || b.mag) return; b.mag = 1; const x = G.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = G.quickTo(b, 'y', { duration: .5, ease: 'power3' }); b.addEventListener('pointermove', m => { const r = b.getBoundingClientRect(); x((m.clientX - r.left - r.width / 2) * .22); y((m.clientY - r.top - r.height / 2) * .3); }); b.addEventListener('pointerleave', () => { x(0); y(0); }); });
}

/* ---- opening: his logo builds itself while the page really loads, then we fly through the pyramid inside the A ---- */
const LD = $('#load'), jobs = { n: 0, of: 1, must: 0, late: false }, num = nav.load = { v: 0 }, bar = $('#bar'); lock(true); let went = false, built = calm;
const logo = monogram(), cam = svg('g'), win = svg('path', { d: 'M585 339L512 538H666Z', class: 'win' }), plate = svg('svg', { class: 'plate' }, cam), at = { s: 1, x: 0, y: 0 };
cam.append(svg('path', { d: 'M-24000 -24000H24000V24000H-24000ZM585 341L514 536H664Z', 'fill-rule': 'evenodd', class: 'wall' }), win, ...logo.children); LD.prepend(plate); LD.style.background = 'none'; $('#wordmark').append(svg('svg', { viewBox: '0 0 296 36' }, ...ART.word.map(d => svg('path', { d }))));
const s0 = () => Math.min(innerHeight * .30 / 760, innerWidth * .56 / 820), place = () => cam.setAttribute('transform', `translate(${at.x} ${at.y}) scale(${at.s})`), sit = () => { at.s = s0(); at.x = innerWidth / 2 - 500 * at.s; at.y = innerHeight * .42 - 450 * at.s; place(); }; sit(); $('.under').style.top = innerHeight * .42 + 425 * at.s + 'px';
if (!calm) { const [f1, f2, f3, cross] = $$('.f path', cam), [a1, a2, a3] = $$('.a path', cam); const w = { duration: 1, ease: 'expo.out' };
  G.timeline({ onComplete: () => { built = true; tick(); } }).from(f3, { y: 210, opacity: 0, ...w }, .1).from(f1, { y: -170, opacity: 0, ...w }, .22).from(f2, { x: -260, opacity: 0, ...w }, .36).from(a2, { x: -120, y: 130, opacity: 0, ...w }, .5).from(a3, { x: 120, y: 130, opacity: 0, ...w }, .5).from(cross, { x: 300, opacity: 0, ...w }, .66).from(a1, { y: -230, opacity: 0, ...w, duration: 1.1, ease: 'bounce.out' }, .74)
    .from('#wordmark path', { y: 40, opacity: 0, duration: .8, stagger: .035, ease: 'expo.out' }, .8); }
// the first picture must arrive; the 3D devices may finish while people already read
window.ready = { add(p, must) { jobs.of++; must && jobs.must++; p.finally(() => { jobs.n++; if (must && !--jobs.must && jobs.late) start(); tick(); }); return p; } }; let up = false; window.ready.add(new Promise(ok => window.ready.up = ok).then(() => { up = true; }), true); const tick = () => G.to(num, { v: Math.max(num.v, jobs.n / (up ? jobs.of : Math.max(jobs.of, 15))), // the bar never goes back, even when more work turns up
     duration: calm ? 0 : .7, ease: 'power2.out', overwrite: true, onUpdate: () => bar.style.transform = `scaleX(${num.v})`, onComplete: () => num.v > .995 && built && start() });
document.fonts.ready.finally(() => { jobs.n++; tick(); }); $$('.scene img').forEach(i => window.ready.add(i.decode().catch(() => {}), true)); setTimeout(() => { jobs.late = true; jobs.must || start(); }, 7000); setTimeout(start, 16000);
function start() {
  if (went) return; went = true;
  $$('.slide').forEach((s, i) => s.classList.toggle('on', i === project)); // after a reload the browser may already be half way down the page
  statement(); endName(); lines(); homesTitle(); ghost(); ScrollTrigger.refresh(); const deep = location.hash.length > 1; if (calm) { lock(false); done(); bus.emit('open'); if (deep) route(); return; }
  const lead = SplitText.create('.intro p', { type: 'lines', mask: 'lines' }); splits.push(lead); const a = at.s, z = { k: 0 };
  G.timeline({ onComplete: done }).to('.under', { opacity: 0, y: 30, duration: .45, ease: 'power2.in' }).to(win, { opacity: 0, duration: .55, ease: 'power1.inOut' }, .25)
    .to(z, { k: 1, duration: 1.75, ease: 'power2.in', onUpdate() { const k = z.k, s = a * Math.pow(75, k), j = Math.min(1, k * 1.6), e = j * j * (3 - 2 * j), cx = 588, cy = 476, px = innerWidth / 2 - 500 * a + cx * a, py = innerHeight * .42 - 450 * a + cy * a; at.s = s; at.x = px + (innerWidth / 2 - px) * e - cx * s; at.y = py + (innerHeight * .46 - py) * e - cy * s; place(); } }, .5)
    .fromTo(sky, { near: 1 }, { near: 0, duration: 2.6, ease: 'power3.out' }, 1.1).fromTo('.rock', { '--op': 1 }, { '--op': 0, duration: 2.6, ease: 'power3.out' }, 1.35).add(() => { lock(false); bus.emit('open'); }, 1.9)
    .from(lead.lines, { yPercent: 115, stagger: .09 }, 1.95).from('.intro .btn', { y: 60, opacity: 0, stagger: .08, clearProps: 'transform,opacity' }, 2.05).from('#top .bar0>*', { y: -24, opacity: 0, stagger: .05, duration: .9, clearProps: 'transform,opacity' }, 2);
  if (deep) { if (PROJECTS.some(p => '#' + p.id === location.hash)) route(); else { const x = $(location.hash); x && x.id !== 'hero' && setTimeout(() => glide(x.id === 'work' ? workST.start + 2 : x.getBoundingClientRect().top + scrollY), 2000); } }
}
window.motionStart = start;
})();
