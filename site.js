// Page behavior: language, projects, project pages and the five tools. Animation lives in motion.js, 3D in stages.js.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; document.documentElement.classList.toggle('calm', calm);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const bus = { h: {}, on(k, f) { (this.h[k] ??= []).push(f); }, emit(k, v) { (this.h[k] || []).forEach(f => f(v)); } };
let L = store.get('faris-lang') === 'ar' ? 1 : 0, project = 0;
const nav = {}; // filled in by motion.js: smooth scrolling and where things are
// a speech bubble only as wide as its longest line
const snug = e => { e.style.width = ''; const r = document.createRange(); r.selectNodeContents(e); const c = getComputedStyle(e), w = r.getBoundingClientRect().width; if (w) e.style.width = Math.ceil(w + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 1 + 'px'; };
const say = k => T[k][L], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
// What the MacBook scene should show: p = project (0 to 3, continuous), read = how far its page has scrolled, open = lid, zoom = into the screen.
const show = { p: 0, read: 0, open: calm ? 1 : 0, zoom: 0 };
// What the homepage picture should show: n = sunset (0) to night (1), up = camera tilt, go = walk forward, rise = letters, rule = the double lines, x and y = pointer.
const sky = { n: calm ? 1 : 0, up: calm ? 1 : 0, go: 0, near: 0, rise: calm ? 1 : 0, rule: calm ? 1 : 0, x: 0, y: 0 };

/* ---- language ---- */
// {some words|act} in copy.js becomes a small button that pixel Faris acts out
const words = (e, s) => s.includes('|') ? e.replaceChildren(...s.split(/(\{[^}]+\})/).map(x => { const m = /^\{(.+)\|(\w+)\}$/.exec(x); if (!m) return x; const b = el('button', { type: 'button', className: 'do', textContent: m[1] }); b.dataset.do = m[2]; return b; })) : e.textContent = s;
const NAMED = $$('[aria-label],img[alt]:not([alt=""])').map(e => { const k = e.hasAttribute('aria-label') ? 'aria-label' : 'alt'; return { e, k, en: e.getAttribute(k) }; });
function setLang(n) {
  L = n; store.set('faris-lang', n ? 'ar' : 'en'); bus.emit('beforelang');
  document.documentElement.lang = n ? 'ar' : 'en'; document.documentElement.dir = n ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(e => words(e, say(e.dataset.t))); NAMED.forEach(x => x.e.setAttribute(x.k, n && NAMES[x.en] || x.en));
  const b = $('#lang'); b.textContent = n ? 'English' : 'عربي'; b.lang = n ? 'en' : 'ar';
  const big = $('#big'); big.textContent = ''; say('big').split(/(\{[je]\})/).forEach(x => big.append(x === '{j}' || x === '{e}' ? el('span', { className: 'flagw ' + (x === '{j}' ? 'jo' : 'eg'), textContent: say(x === '{j}' ? 'jordan' : 'egypt') }) : x));
    buildSlides(); buildLinks(); bus.emit('lang', n);
}
$('#lang').onclick = () => bus.emit('wipe', () => setLang(L ? 0 : 1));

/* ---- projects ---- */
const state = p => el('span', { className: 'state' + (p.done ? '' : ' wip'), textContent: say(p.done ? 'done' : 'wip') });
const openLink = (p, c = 'btn') => el('a', { className: c, href: p.url, target: '_blank', rel: 'noopener' }, el('span', { textContent: say(p.done ? 'open' : 'soFar') }));
function buildSlides() {
  $('#slides').replaceChildren(...PROJECTS.map((p, i) => { const more = el('button', { type: 'button', className: 'btn ghost' }, el('span', { textContent: say('story') })); more.onclick = () => location.hash = p.id;
    return el('article', { className: 'slide' + (i === project ? ' on' : '') }, el('div', {}, state(p)), el('h3', { textContent: p.name[L] }), el('p', { textContent: p.line[L] }), el('div', { className: 'acts' }, openLink(p), more)); }));
  $('#picks').replaceChildren(...PROJECTS.map((p, i) => { const b = el('button', { type: 'button' }, el('i'), p.short[L]); b.setAttribute('aria-pressed', i === project); b.onclick = () => bus.emit('goto', i); return b; }));
  if (!$('#ghost').children.length) $('#ghost').replaceChildren(...PROJECTS.map(p => el('span', {}, siteLogo(p.id))));
}
function pick(i) { if (i === project) return; const old = project; project = i; $$('#picks button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); bus.emit('project', { i, old }); }
function buildLinks() { const b = $('#links'); b.textContent = ''; CONTACT.forEach((c, i) => b.append(el('a', { className: 'btn' + (i ? ' ghost' : ''), href: c.url, target: '_blank', rel: 'noopener' }, el('span', { textContent: c.name[L] })))); }

/* ---- project pages (#mezanety, #ufe, #grabit, #teta) ---- */
const page = $('#case'), icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
function fillCase(i) {
  const p = PROJECTS[i], n = PROJECTS[(i + 1) % PROJECTS.length], a = $('article', page); a.textContent = ''; a.style.setProperty('--b', p.tone);
  const back = el('button', { type: 'button' }); back.innerHTML = icon; back.append(say('back')); back.onclick = leave;
  const img = (s, alt) => el('img', { src: `img/${s}.webp`, alt });
  const win = el('div', { className: 'win', tabIndex: 0 }, img(p.id, p.name[L])); win.setAttribute('aria-label', p.name[L]); win.setAttribute('data-lenis-prevent', '');
  const nx = el('button', { type: 'button', className: 'next' }, say('next'), el('b', { textContent: n.name[L] })); nx.onclick = () => location.hash = n.id;
  a.append(el('div', { className: 'cbar' }, back, openLink(p)),
    el('div', { className: 'wrap chead' }, el('div', {}, state(p), el('h2', { id: 'case-h', textContent: p.name[L] })), el('p', { textContent: p.text[L] })),
    el('div', { className: 'shot' }, win),
    el('div', { className: 'wrap cbody' }, el('div', {}, el('h3', { textContent: say('can') }), el('ul', {}, ...p.list.map(x => el('li', { textContent: x[L] })))), el('div', { className: 'phone' }, img(p.id + '-m', ''))));
  if (p.shots.length) a.append(el('div', { className: 'wrap more' }, ...p.shots.map(s => img(s, ''))));
  a.append(nx); a.className = 'light'; page.scrollTop = 0;
}
function openCase(id) {
  const i = PROJECTS.findIndex(p => p.id === id); if (i < 0) { if (page.open) page.close(); return; }
  const go = () => { fillCase(i); if (!page.open) page.showModal(); bus.emit('case', i); }; page.open ? bus.emit('swap', go) : bus.emit('enter', { i, go });
}
function leave() { history.replaceState(null, '', '#work'); if (page.open) page.close(); }
page.addEventListener('close', () => { if (PROJECTS.some(p => '#' + p.id === location.hash)) history.replaceState(null, '', '#work'); bus.emit('leave'); });
const route = () => openCase(location.hash.slice(1)); addEventListener('hashchange', route);

/* ---- tools ---- */
const seg = (id, f) => $$(id + ' button').forEach((b, i, all) => b.onclick = () => { all.forEach(x => x.setAttribute('aria-pressed', x === b)); f(b); });

/* ---- start ---- */
$$('.mark').forEach(m => m.append(monogram())); const giant = () => $('.giant').replaceChildren(lettering(L)); bus.on('beforelang', giant); $$('#lineup button').forEach(b => b.onclick = () => nav.to?.(b.dataset.go));
const palNote = () => $('#palon').hidden = store.get('faris-pal') !== 'off'; bus.on('palon', palNote); palNote(); $('#palon').onclick = () => guide.back();
setLang(L);
