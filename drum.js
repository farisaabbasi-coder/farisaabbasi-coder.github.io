// The only sound on the site: an Egyptian drum, made in the page. Nothing is downloaded, and nothing plays until somebody asks for it.
const drum = (() => {
  let ctx = null, out, noise, on = false, song = null;
  const quiet = () => store.get('faris-sound') === 'off';
  function wake() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ctx = new A(); const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .5; out.connect(comp); comp.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
  }
  const fade = (t, v, len, rise = .002) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + rise + len); g.connect(out); return g; };
  const tone = (t, type, f0, f1, drop, v, len) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + drop); o.connect(fade(t, v, len)); o.start(t); o.stop(t + len + .06); };
  const hiss = (t, type, f, q, v, len) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(fade(t, v, len, .001)); s.start(t, Math.random() * .2, len + .05); };
  const HIT = {
    dum: (t, v) => { tone(t, 'sine', 170, 66, .07, .95 * v, .34); tone(t, 'triangle', 220, 98, .05, .22 * v, .12); hiss(t, 'lowpass', 480, .7, .3 * v, .03); }, // the deep one, middle of the skin
    tek: (t, v) => { hiss(t, 'bandpass', 2700, .9, .62 * v, .05); tone(t, 'triangle', 930, 720, .04, .26 * v, .055); tone(t, 'sine', 1840, 1600, .03, .08 * v, .035); }, // the bright one, on the rim
    ka: (t, v) => { hiss(t, 'bandpass', 1900, 1.1, .42 * v, .04); tone(t, 'triangle', 700, 560, .03, .13 * v, .04); },
    riq: (t, v) => { hiss(t, 'highpass', 7200, .6, .17 * v, .06); hiss(t + .012, 'bandpass', 9800, 3, .13 * v, .05); }, // small cymbals
    clap: (t, v) => { [0, .011, .023].forEach((d, i) => hiss(t + d, 'bandpass', 1150, 1.2, (i === 2 ? .5 : .32) * v, i === 2 ? .11 : .012)); },
  };
  const hit = (n, v = 1) => { if (on && wake()) HIT[n]?.(ctx.currentTime + .004, v); };
  // maqsum: DUM tek - tek DUM - tek -, the rhythm under half the songs in Cairo, with light fills between
  function play(bpm = 112) {
    stop(); const t0 = performance.now() + 160, step = 15000 / bpm; let n = 0; if (on) wake();
    const at = i => ctx.currentTime + (t0 + i * step - performance.now()) / 1000;
    const id = setInterval(() => { while (t0 + n * step < performance.now() + 130) { if (on && ctx?.state === 'running') { const s = n % 16, bar = n >> 4, t = Math.max(ctx.currentTime, at(n)), fill = bar % 4 === 3 && s >= 8;
      if (fill) { s === 8 ? HIT.dum(t, 1) : s % 2 ? HIT.ka(t, .5 + s * .03) : HIT.tek(t, .5 + s * .035); } else { if (s === 0 || s === 8) HIT.dum(t, 1); if (s === 2 || s === 6 || s === 12) HIT.tek(t, .95); if (s === 4 || s === 10 || s === 11 || s === 14 || s === 15) HIT.ka(t, .42); }
      if (bar > 0) HIT.riq(t, s % 4 === 2 ? 1 : s % 2 ? .35 : .6); if (bar > 1 && (s === 4 || s === 12)) HIT.clap(t, .7); } n++; } }, 25);
    song = { beat: () => (performance.now() - t0) / (step * 4), end: () => clearInterval(id) }; return song;
  }
  const stop = () => { song?.end(); song = null; };
  const set = (v, ask) => { on = v; if (ask) { v ? store.set('faris-sound', 'on') : store.set('faris-sound', 'off'); } if (v) wake(); bus.emit('sound', on); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { play, stop, hit, set, HIT, party: () => { if (!on && !quiet()) set(true); }, get on() { return on; }, _use(c, o, n) { ctx = c; out = o; noise = n; } };
})();
// every sound button on the page shows the same state
$$('.snd').forEach(b => b.onclick = () => drum.set(!drum.on, true)); { const paint = () => $$('.snd').forEach(b => { b.setAttribute('aria-pressed', drum.on); b.setAttribute('aria-label', say('sound')); b.title = say(drum.on ? 'soundOn' : 'soundOff'); }); bus.on('sound', paint); bus.on('lang', paint); paint(); }
