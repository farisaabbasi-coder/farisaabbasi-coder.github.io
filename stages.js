import * as X from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'https://cdn.jsdelivr.net/npm/meshoptimizer@1.3.0/meshopt_decoder_reference.js';
import light from './3d/studio.js';
// The 3D scenes. One WebGL renderer draws every scene that is on screen, then copies it to that scene's canvas.
(() => {
const keep = (p, must) => window.ready ? window.ready.add(p, must) : p;
const RAD = Math.PI / 180, V = (x, y, z) => new X.Vector3(x, y, z), C = c => new X.Color(c), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
let R; try { R = new X.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('flat'); return; }
R.setPixelRatio(1); R.autoClear = false; R.setClearColor(0, 0);
let dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75), bw = 0, bh = 0;
const load = new X.TextureLoader(), aniso = R.capabilities.getMaxAnisotropy();
const tex = (n, raw, cb) => { const t = load.load('img/' + n, cb); t.colorSpace = raw ? X.NoColorSpace : X.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); return t; };
const paintTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new X.CanvasTexture(c); t.colorSpace = X.SRGBColorSpace; t.anisotropy = 4; return t; };
const stages = {}, stagesForTest = window.stagesForTest = location.hash === '#test' ? stages : null; 
function stage(name, def) { const c = document.querySelector(`[data-stage=${name}]`); stages[name] = { name, c, ctx: c.getContext('2d'), on: false, ready: false, ...def }; }
const pointer = window.pointerForTest = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointer.tx = e.clientX / innerWidth * 2 - 1; pointer.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

/* ---------- photographs with depth ---------- */
const quad = new X.PlaneGeometry(2, 2), flatCam = new X.Camera(); // --
const photoShader = `precision highp float;
uniform sampler2D tA,tAd,tB,tBd;uniform vec2 res,sA,sB,ptr;uniform vec4 gA,gB;uniform float div,push,look;
vec3 photo(sampler2D t,sampler2D dm,vec4 g,vec2 s,vec2 p){
 vec2 uv=g.zw+(p-g.xy)/s,q=uv;float d=.35;
 for(int i=0;i<4;i++){q=g.zw+(uv-g.zw)*(1.-push*(.2+d))-ptr*(d-.34);d=mix(d,texture2D(dm,vec2(q.x,1.-q.y)).r,.7);}
 q=clamp(q,.001,.999);return texture2D(t,vec2(q.x,1.-q.y)).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float k=p.x/res.x;
 vec3 c=k<div?photo(tA,tAd,gA,sA,p):photo(tB,tBd,gB,sB,p);
 float l=dot(c,vec3(.3,.59,.11));
 if(look>.5&&look<1.5){c=pow(c,vec3(.92,1.,1.16))*vec3(1.12,.98,.74);c+=vec3(.16,.06,0.)*smoothstep(.75,0.,p.y/res.y)*.8;}
 else if(look>1.5&&look<2.5){c=mix(c,c*c*(3.-2.*c),.8);c=mix(c*vec3(.62,.98,1.12),c*vec3(1.14,1.,.8),smoothstep(.12,.62,l));float b=abs(p.y/res.y-.5);c*=step(b,.385);}
 else if(look>2.5){l=l*l*(3.-2.*l);c=vec3(l*1.05)+(fract(sin(dot(gl_FragCoord.xy+push*900.,vec2(12.99,78.23)))*43758.5)-.5)*.07;}
 gl_FragColor=vec4(c,1.);}`;
const wait = (n, raw) => { let t; keep(new Promise(ok => { t = load.load('img/' + n, ok, undefined, ok); })); t.colorSpace = raw ? X.NoColorSpace : X.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); return t; };
const photos = { tA: wait('petra.webp', 1), tAd: wait('petra-d.png', 1), tB: wait('giza.webp', 1), tBd: wait('giza-d.png', 1) }, getPhotos = () => photos;
function photoScene() {
  const u = {}; for (const [k, v] of Object.entries(getPhotos())) u[k] = { value: v };
  Object.assign(u, { res: { value: new X.Vector2() }, sA: { value: new X.Vector2() }, sB: { value: new X.Vector2() }, ptr: { value: new X.Vector2() }, gA: { value: new X.Vector4() }, gB: { value: new X.Vector4() }, div: { value: .5 }, push: { value: 0 }, look: { value: 0 } });
  const s = new X.Scene(), m = new X.Mesh(quad, new X.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: photoShader, depthTest: false })); m.frustumCulled = false; s.add(m); return { s, u };
}
function fit(g, size, asp, x, y, w, h, zoom, fx, fy) { const H = Math.max(h, w / asp) * zoom, W = H * asp, a = w / 2 / W + .012, b = h / 2 / H + .012; g.set(x + w / 2, y + h / 2, clamp(fx, a, 1 - a), clamp(fy, b, 1 - b)); size.set(W, H); }
const PA = 1.5, GA = 1.778;
stage('edit', {
  init() { Object.assign(this, photoScene()); },
  draw(t, dt, w, h) {
    if (clip.on) { clip.t += dt; if (clip.t >= clip.len) { clip.t = 0; } showClip(); }
    const u = this.u, first = clip.t < clip.cut, q = first ? clip.t / clip.cut : (clip.t - clip.cut) / (clip.len - clip.cut); u.res.value.set(w, h); u.div.value = first ? 2 : -1; u.look.value = clip.look;
    fit(u.gA.value, u.sA.value, PA, 0, 0, w, h, 1.25, .448, mix(.62, .4, q)); fit(u.gB.value, u.sB.value, GA, 0, 0, w, h, 1.18, mix(.4, .58, q), .5); u.ptr.value.set(mix(-.035, .035, q), 0); u.push.value = q * .28; R.render(this.s, flatCam);
  }
});

/* ---------- homepage: his picture in layers, from sunset to night, with his lettering in the sky ---------- */
const worldShader = `precision highp float;
uniform sampler2D tS,tL,tC,tN,tG,tT;uniform vec2 res,ptr,oL,oC,oN;uniform vec3 cam,zm;uniform vec4 tr,nb;uniform float n,t,rule,shine,lift,lr[5],lb[5];uniform vec2 zo;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 at(vec2 p,vec2 o,float z){return vec2(.5,.27)+(p-cam.xy-o)/(cam.z*z*vec2(1.77778,1.));}
vec4 tx(sampler2D s,vec2 u){return texture2D(s,vec2(u.x,1.-u.y));}
vec3 nite(vec3 c,vec3 warm,float a){return pow(c,vec3(1.5))*vec3(.18,.215,.38)+c*warm*a;}
vec3 hours(vec3 d,vec3 e){e=1.-exp(-e*1.5);vec3 m=d*vec3(.74,.47,.50)+vec3(.012,.01,.035);return mix(mix(d,m,smoothstep(0.,.55,n)),e,smoothstep(.28,1.,n));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 // sky
 vec2 q=at(p,ptr*-6.,1.);float up=max(-q.y,0.);vec2 sq=vec2(clamp(q.x,.01,.99),1.-clamp(q.y/.3968,.004,.99));vec3 d=mix(texture2D(tS,sq).rgb,texture2D(tS,vec2(sq.x,.97),6.).rgb,smoothstep(.07,-.03,q.y))*mix(vec3(1.),vec3(.60,.66,.84),smoothstep(0.,.75,up));
 float k=clamp((q.y+.42)/.70,0.,1.);vec3 e=mix(vec3(.016,.024,.055),vec3(.15,.125,.165),k*k);e+=exp(-pow((q.y-.283)/.075,2.))*exp(-pow((q.x-.77)/.46,2.))*vec3(.40,.17,.07);
 float band=exp(-pow((q.y+.18-(q.x-.5)*.34)/.13,2.));e+=band*vec3(.026,.026,.042)*n;
 vec2 g=p/res.y*92.+lift*20.,id=floor(g);float s=h1(id);vec2 f=fract(g)-.5-vec2(h1(id+3.)-.5,h1(id+7.)-.5)*.7;float st=step(.80-band*.12,s)*smoothstep(.075+.10*fract(s*71.),.0,length(f))*(.25+.75*fract(s*999.))*(.72+.28*sin(t*(1.+s*3.)+s*90.));e+=st*vec3(.95,.97,1.)*smoothstep(.27,.08,q.y);
 vec3 c=hours(d,e);
 // lettering
 vec2 u=(p-tr.xy)/tr.zw;
 c+=vec3(.85,.60,.28)*exp(-pow((u.x-.5)/.62,2.)*1.6-pow((u.y-.62)/.8,2.)*1.6)*.10*n*rule;vec2 dx=dFdx(u)*vec2(1.,-1.),dy=dFdy(u)*vec2(1.,-1.);
 if(u.x>0.&&u.x<1.){
  float o=lr[4],o2=9e4;for(int i=3;i>=0;i--)if(u.x<lb[i])o=lr[i];vec2 v=vec2(u.x,u.y-o/tr.w);
  if(u.x>zo.x&&u.x<zo.y){float a=o,b=o;for(int i=0;i<4;i++){if(zo.x<lb[i]&&zo.x>=(i==0?-1.:lb[i-1]))a=lr[i];if(zo.y<lb[i]&&zo.y>=(i==0?-1.:lb[i-1]))b=lr[i];}vec2 va=vec2(u.x,u.y-a/tr.w),vb=vec2(u.x,u.y-b/tr.w);v=vb.y>.68&&vb.y<1.?vb:(va.y<.68?va:vec2(u.x,-1.));}
  vec3 m=v.y>0.&&v.y<1.?texture2DGradEXT(tT,vec2(v.x,1.-v.y),dx,dy).rgb:vec3(0.);float ru=u.y>0.&&u.y<1.?tx(tT,u).b*step(abs(u.x-.5),rule*.5):0.;
  vec2 b=vec2(.0035,.0035*tr.z/tr.w);float r0=texture2DGradEXT(tT,vec2(v.x-b.x,1.-v.y+b.y),dx*2.8,dy*2.8).r-texture2DGradEXT(tT,vec2(v.x+b.x,1.-v.y-b.y),dx*2.8,dy*2.8).r;
  float sw=(p.x-tr.x+(p.y-tr.y)*.55)/tr.z,li=exp(-pow((sw-shine)/.055,2.));
  vec3 gold=mix(vec3(.90,.745,.44),vec3(.70,.525,.265),smoothstep(.1,.9,v.y))*(1.-r0*.16)+li*vec3(.42,.36,.22);
  vec3 red=vec3(.56,.14,.19)+li*vec3(.2,.08,.08);
  c=mix(c,red,m.g);c=mix(c,gold,max(m.r,ru));
 }
 // desert and pyramids
 q=at(p,oL,zm.x);q.x-=ptr.x*.012*clamp((q.y-.2)/.8,0.,1.);
 if(q.x>0.&&q.x<1.&&q.y>.0){vec4 a=tx(tL,vec2(q.x,min(q.y,.998)));vec3 l=tx(tG,vec2(q.x,min(q.y,.998))).rgb;float on=smoothstep(.55,.95,n);c=mix(c,hours(a.rgb,nite(a.rgb,vec3(1.,.66,.32),l.g*on)),a.a);}
 // cliffs and Petra by candlelight
 q=at(p,oC,zm.y);q.x-=ptr.x*.014*clamp((q.y-.2)/.8,0.,1.);
 if(q.x>0.&&q.x<1.&&q.y>.0){vec2 w=vec2(q.x,min(q.y,.998));vec4 a=tx(tC,w);vec3 l=tx(tG,w).rgb;float fl=.93+.07*sin(t*7.+sin(t*3.1)*2.),on=smoothstep(.5,1.,n);
  vec2 ci=floor(w*vec2(120.,68.));float way=smoothstep(0.,.12,smoothstep(.38,.98,n)*1.25-(.93-w.y)*2.6),bl=.72+.28*sin(t*(5.+h1(ci)*5.)+h1(ci+9.)*40.);
  vec3 x=nite(a.rgb,vec3(1.,.56,.24),l.r*1.2*on*fl)+vec3(1.,.78,.42)*l.b*1.5*way*bl+vec3(1.,.5,.16)*texture2D(tG,vec2(w.x,1.-w.y),3.2).b*2.4*way;c=mix(c,hours(a.rgb,x),a.a);}
 // him
 q=at(p,oN,zm.z);q.x-=ptr.x*.004*clamp((q.y-.2)/.8,0.,1.);vec2 w=(q-nb.xy)/(nb.zw-nb.xy);
 if(w.x>0.&&w.x<1.&&w.y>0.){vec4 a=tx(tN,vec2(w.x,min(w.y,.998)));vec3 x=nite(a.rgb,vec3(1.,.55,.3),.14);c=mix(c,hours(a.rgb,x),a.a);}
 c+=(h1(gl_FragCoord.xy+fract(t)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`;
const must = n => { let t; keep(new Promise(ok => { t = load.load('img/' + n, ok, undefined, ok); }), true); t.colorSpace = X.NoColorSpace; t.wrapS = t.wrapT = X.ClampToEdgeWrapping; t.anisotropy = 4; return t; };
const world = { tS: must('sky.webp'), tL: must('land.webp'), tC: must('cliffs.webp'), tN: must('near.webp'), tG: must('glow.png') };
stage('hero', {
  init() {
    const u = this.u = {}; for (const k in world) u[k] = { value: world[k] }; const v2 = () => ({ value: new X.Vector2() }); Object.assign(u, { res: v2(), ptr: v2(), oL: v2(), oC: v2(), oN: v2(), cam: { value: V() }, zm: { value: V(1, 1, 1) }, tr: { value: new X.Vector4() }, nb: { value: new X.Vector4(196 / 1344, 240 / 756, 984 / 1344, 1) }, n: { value: 0 }, t: { value: 0 }, rule: { value: 0 }, shine: { value: -1 }, lift: { value: 0 }, lr: { value: [0, 0, 0, 0, 0] }, lb: { value: [1, 1, 1, 1, 2] }, zo: v2() });
    const c = document.createElement('canvas'); this.tt = new X.CanvasTexture(c); this.tt.colorSpace = X.NoColorSpace; this.tt.anisotropy = 4; u.tT = { value: this.tt }; this.name_(); bus.on('lang', () => this.name_());
    this.s = new X.Scene(); const m = new X.Mesh(quad, new X.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: worldShader, depthTest: false })); m.frustumCulled = false; this.s.add(m);
  },
  name_() { // letters go in red, their crow-steps in green, the double lines in blue; the shader turns them into gold
    const a = L ? ART.ar : ART.en, [x, y, w, h] = a.box, c = document.createElement('canvas'), W = c.width = innerWidth < 700 ? 1280 : 2048, k = W / w, g = c.getContext('2d'); c.height = Math.round(h * k); g.fillStyle = '#000'; g.fillRect(0, 0, W, c.height); g.setTransform(k, 0, 0, k, -x * k, -y * k); g.globalCompositeOperation = 'lighter';
    g.fillStyle = '#00f'; a.rows.forEach((r, i) => g.fillRect(a.x[0], r - a.w[i] / 2, a.x[1] - a.x[0], a.w[i])); g.globalCompositeOperation = 'source-over'; a.l.forEach(l => { g.fillStyle = '#0f0'; g.fill(new Path2D(l.u)); g.fillStyle = '#f00'; g.fill(new Path2D(l.g)); });
    this.tt.dispose(); this.tt.image = c; this.tt.needsUpdate = true; this.asp = w / h; const b = L ? [276, 403, 9e3, 9e3, 9e3] : [167, 393, 614, 726, 9e3]; this.u.lb.value = b.map(v => (v - x) / w); const z = L ? [265, 287] : [162, 170]; this.u.zo.value.set((z[0] - x) / w, (z[1] - x) / w); this.order = L ? [2, 1, 0, 0, 0] : [0, 1, 2, 3, 4];
  },
  draw(t, dt, w, h) {
    if (!Object.values(world).every(x => x.image)) return; const u = this.u, S = sky, port = w / h < .95, k = w / this.c.clientWidth, H = (port ? h * .8 : Math.max(h, w / 1.77778 * 1.045)) * (1 + S.near * .16), hy = Math.max(h - .73 * H, h * (port ? .4 : .25)) + S.up * h * (port ? .12 : .20);
    u.res.value.set(w, h); u.n.value = S.n; u.t.value = calm ? 3 : t; u.lift.value = S.up * .2; u.cam.value.set(w / 2, hy, H); u.zm.value.set(1 + S.go * .05, 1.02 + S.go * .07, 1.03 + S.go * .16); u.ptr.value.set(sky.x, sky.y).multiplyScalar(k); const px = sky.x * k, py = sky.y * k; u.oL.value.set((port ? -.17 : 0) * H - px * 8, -py * 3); u.oC.value.set((port ? .175 : 0) * H - px * 16, -py * 6 - S.up * h * .11); u.oN.value.set(-px * 30, -py * 9 - S.up * h * .03);
    const tw = L ? (port ? w * .84 : Math.min(w * .40, h * .60)) : (port ? w * .93 : Math.min(w * .60, h * 1.06)), th = tw / this.asp, ty = port ? Math.max(h * .13, 84 * k) : Math.max(h * .105, 78 * k); u.tr.value.set((w - tw) / 2 - px * 5, ty - py * 3, tw, th);
    const far = hy + h * .04 - ty; u.lr.value = this.order.map(i => { const q = clamp(S.rise * 1.6 - i * .15); return Math.pow(1 - q, 3) * far; }); u.rule.value = S.rule; const idle = calm ? -1 : (t % 7) / 7 * 5 - 1; u.shine.value = S.rise >= .999 ? idle : -1;
    R.toneMapping = X.NoToneMapping; R.render(this.s, flatCam); this.c.dataset.on = 1;
  }
});

/* ---------- studio light, from a real photo studio panorama ---------- */
let studio; function getStudio() {
  if (studio) return studio; const b = Uint8Array.from(atob(light), c => c.charCodeAt(0)), f = new Float32Array(b.length); for (let i = 0; i < b.length; i += 4) { const k = Math.pow(2, b[i + 3] - 136) * .36; f[i] = Math.min(60, b[i] * k); f[i + 1] = Math.min(60, b[i + 1] * k); f[i + 2] = Math.min(60, b[i + 2] * k); f[i + 3] = 1; }
  const t = new X.DataTexture(f, 512, 256, X.RGBAFormat, X.FloatType); t.mapping = X.EquirectangularReflectionMapping; t.flipY = true; t.minFilter = t.magFilter = X.LinearFilter; t.needsUpdate = true;
  R.autoClear = true; studio = new X.PMREMGenerator(R).fromEquirectangular(t).texture; R.autoClear = false; R.setRenderTarget(null); t.dispose(); return studio;
}
const shade = paintTex(512, 512, (g, w) => { g.shadowColor = '#000'; g.shadowBlur = 78; g.shadowOffsetX = w * 2; g.fillStyle = '#000'; g.fillRect(120 - w * 2, 120, w - 240, w - 240); });

/* ---------- MacBook Pro and iPhone ---------- */
// the models travel inside scripts and unpack with plain JavaScript, so they load wherever the page does
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(p => { p.textureLoader = new X.TextureLoader(p.options.manager); return { name: 'plain-images' }; });
const model = name => keep(import(`./3d/${name}.js`).then(m => gltf.parseAsync(Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer, ''))), mac = model('macbook'), phone = model('iphone');
for (const n of [PROJECTS[0].id, PROJECTS[0].id + '-m']) keep(new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/${n}.webp`; }));
const bar = (w, h, f) => { const t = paintTex(w, h, f); t.colorSpace = X.NoColorSpace; return t; };
const screenMat = () => new X.ShaderMaterial({ toneMapped: false, uniforms: { page: { value: null }, top: { value: null }, off: { value: 0 }, vis: { value: 1 }, hb: { value: 0 }, lum: { value: 0 }, tint: { value: new X.Vector3() }, solid: { value: 0 } }, vertexShader: 'attribute vec2 suv;varying vec2 u;void main(){u=suv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D page,top;uniform float off,vis,hb,lum,solid;uniform vec3 tint;
void main(){float y=1.-u.y;vec4 a=texture2D(top,vec2(u.x,1.-min(y/hb,1.)));vec3 b=solid>.5?mix(tint,a.rgb,a.a):a.rgb;vec3 c=texture2D(page,vec2(u.x,1.-(off+max(y-hb,0.)/(1.-hb)*vis))).rgb;float e=fwidth(y);c=mix(b,c,smoothstep(hb-e,hb+e,y));gl_FragColor=vec4(c*lum,1.);}` });
function flatUV(m, flip) { const g = m.geometry, p = g.attributes.position, lo = [9e9, 9e9], hi = [-9e9, -9e9]; for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i)].forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = (p.getX(i) - lo[0]) / (hi[0] - lo[0]); uv[i * 2] = flip ? 1 - x : x; uv[i * 2 + 1] = (p.getY(i) - lo[1]) / (hi[1] - lo[1]); } g.setAttribute('suv', new X.BufferAttribute(uv, 2)); }
stage('desk', {
  init() {
    const s = this.s = new X.Scene(); s.environment = getStudio(); this.cam = new X.PerspectiveCamera(24, 1, .1, 80); const g = this.g = new X.Group(); s.add(g); this.live = false; this.maps = []; PROJECTS.forEach((_, i) => this.map(i));
    Promise.all([mac, phone]).then(([m, p]) => {
      const lap = this.lap = m.scene, ph = this.ph = new X.Group(); g.add(lap, ph); p.scene.rotation.y = Math.PI; p.scene.scale.multiplyScalar(.92); ph.add(p.scene);
      this.lid = lap.getObjectByName('lid'); this.lid.position.set(0, .107, -1.245); // how far the laptop reaches toward the viewer, and the phone's own size: the phone always stands clear of it
      const base = new X.Box3().setFromObject(lap.getObjectByName('base')), pb = new X.Box3().setFromObject(p.scene).getSize(new X.Vector3()); this.front = base.max.z; this.pw = pb.x / 2; this.pd = pb.z / 2;
      const env = (o, k) => o.traverse(x => { if (x.isMesh) { x.material.envMapIntensity = k; if (x.material.map) x.material.map.anisotropy = 8; } }); env(lap, .62); env(ph, 1.4);
      const scr = lap.getObjectByName('Object_123'); flatUV(scr); this.scr = scr.material = screenMat(); this.scrMesh = scr; const pd = p.scene.getObjectByName('xXDHkMplTIDAXLN'); flatUV(pd, true); this.pscr = pd.material = screenMat();
      const gl = scr.clone(); gl.material = new X.MeshStandardMaterial({ color: '#000', roughness: .08, metalness: 0, transparent: true, blending: X.AdditiveBlending, depthWrite: false, envMapIntensity: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); scr.parent.add(gl); this.glass = gl.material;
      const floor = (w, h, x, z, o, par) => { const q = new X.Mesh(new X.PlaneGeometry(w, h), new X.MeshBasicMaterial({ map: shade, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); q.rotation.x = -Math.PI / 2; q.position.set(x, .004, z); par.add(q); return q; }; floor(6, 4.4, 0, .05, .62, lap); floor(4.7, 3.3, 0, 0, .55, lap); this.psh = floor(1.5, .7, 0, 0, .7, g);
      this.pscr.uniforms.hb.value = .058; this.pscr.uniforms.solid.value = 1; this.scr.uniforms.hb.value = .087; this.live = true;
    });
  },
  map(i) {
    if (this.maps[i]) return this.maps[i]; const p = PROJECTS[i], o = this.maps[i] = {}; const mk = (n, cb) => { const t = load.load('img/' + n + '.webp', cb); t.colorSpace = X.NoColorSpace; t.anisotropy = Math.min(8, aniso); t.generateMipmaps = true; return t; };
    o.d = mk(p.id); o.m = mk(p.id + '-m', t => { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(t.image, t.image.width * .5 | 0, 3, 1, 1, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; o.tint = [d[0] / 255, d[1] / 255, d[2] / 255]; const dark = d[0] * .3 + d[1] * .59 + d[2] * .11 < 130;
      o.stat = bar(780, 98, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = q.strokeStyle = dark ? '#fff' : '#000'; q.font = '600 34px Inter,sans-serif'; q.textAlign = 'center'; q.fillText('9:41', 122, 66); for (let i = 0; i < 4; i++) q.fillRect(590 + i * 11, 64 - i * 6, 7, 7 + i * 6); q.lineWidth = 3; q.beginPath(); q.roundRect(652, 41, 46, 23, 7); q.stroke(); q.beginPath(); q.roundRect(656, 45, 34, 15, 4); q.fill(); q.fillRect(700, 48, 4, 9); }); });
    o.bar = bar(1440, 81, (q, w, h) => { q.fillStyle = '#000'; q.fillRect(0, 0, w, 33); q.fillStyle = '#e9e9ea'; q.font = '500 15px Inter,sans-serif'; q.textAlign = 'right'; q.fillText(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date()).replace(',', ''), w - 24, 22); q.fillStyle = '#26262a'; q.fillRect(0, 33, w, h - 33); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { q.fillStyle = c; q.beginPath(); q.arc(26 + i * 22, 57, 6.5, 0, 7); q.fill(); }); q.fillStyle = '#3a3a40'; q.beginPath(); q.roundRect(w / 2 - 250, 42, 500, 30, 9); q.fill(); q.fillStyle = '#f1f1f3'; q.textAlign = 'center'; q.font = '400 15px Inter,sans-serif'; q.fillText(p.url.replace(/^https:\/\/|\/$/g, ''), w / 2, 63); });
    return o;
  },
  // on a phone the MacBook gets exactly the space between the heading and the text, whatever the language or the screen
  room(w, h) {
    if (!this.r || this.r.w !== w || this.r.h !== h || !(this.n = (this.n || 0) + 1 & 31)) { const c = this.c.getBoundingClientRect(), q = h / c.height, lo = ($('.deck h2').getBoundingClientRect().bottom - c.top) * q, hi = (Math.min(...$$('.slide').map(x => x.getBoundingClientRect().top)) - c.top) * q, tall = .66 * w, k = clamp((hi - lo - 10 * q) / tall, .45, 1); this.r = { w, h, k, up: h / 2 - (lo + hi) / 2 - .06 * tall * k }; }
    return this.r;
  },
  draw(t, dt, w, h) {
    if (!this.live) return; const port = w / h < .95, a = w / h, i = Math.round(show.p), f = show.p - Math.floor(show.p), turn = Math.sin(clamp(f) * Math.PI), M = this.map(i); this.map(Math.min(PROJECTS.length - 1, i + 1));
    const S = this.scr.uniforms, Q = this.pscr.uniforms, on = clamp(show.open * 2.4 - 1.2) * clamp(1.25 - turn * 1.9); if (M.d.image) { S.page.value = M.d; S.top.value = M.bar; S.vis.value = Math.min(1, (M.d.image.width / 1.545 * .913) / M.d.image.height); S.off.value = (1 - S.vis.value) * ss(.04, 1, show.read) * .92; S.lum.value = on; } if (M.m.image && M.stat) { Q.page.value = M.m; Q.top.value = M.stat; Q.tint.value.set(...M.tint); Q.vis.value = Math.min(1, M.m.image.width / .4615 * .942 / M.m.image.height); Q.lum.value = on; }
    this.lid.rotation.x = (1 - show.open) * 1.87 + turn * 1.5 * show.open; const ys = [-.44, .4, -.36, .42], n = Math.floor(show.p), y0 = mix(ys[n], ys[Math.min(3, n + 1)], ss(0, 1, f)), z = show.zoom * show.zoom * (3 - 2 * show.zoom), sway = calm ? 0 : 1;
    this.g.rotation.y = (y0 + pointer.x * .12 + Math.sin(t * .5) * .025 * sway) * (1 - z) - (1 - show.open) * .5; this.g.position.y = Math.sin(t * .8) * .012 * sway;
    const side = mix(ys[n], ys[Math.min(3, n + 1)], ss(.35, .65, f)) < 0 ? 1 : -1, sx = side * (port ? 1.42 : 1.86), drop = Math.max(ss(0, 1, turn * 1.25), 1 - ss(.45, 1, show.open)); const ry = -y0 * .55 - side * .12 + pointer.x * .1 + drop * 1.6 * side; this.ph.rotation.set(-.05, ry, 0); this.ph.position.set(sx + z * side * 2.5, .83 - drop * 4.6, this.front + this.pw * Math.abs(Math.sin(ry)) + this.pd + .16); this.psh.position.set(sx, .006, this.ph.position.z + .02); this.psh.material.opacity = .7 * (1 - clamp(drop * 3)) * (1 - z);
    const c = this.cam, tan = Math.tan(c.fov * Math.PI / 360), fit = port ? this.room(w, h) : null, dist = port ? 4.55 / (2 * tan * a * .93 * fit.k) : Math.max(4.55 / (2 * tan * a * .56), 3.35 / (2 * tan * .74)), high = 1 - ss(0, 1, show.open); c.aspect = a; c.position.set(0, 1.0 + dist * (port ? .2 : .17) + high * dist * .42, dist * (1 - high * .16)); c.lookAt(0, .92 - high * .5, 0); const q0 = c.quaternion.clone(), p0 = c.position.clone();
    if (z > 0) { this.g.updateMatrixWorld(true); const m = this.scrMesh, bx = new X.Box3().setFromObject(m), mid = bx.getCenter(new X.Vector3()), nn = new X.Vector3(0, Math.sin(.35), Math.cos(.35)).applyQuaternion(this.g.quaternion), hh = 2.23, d = Math.min(hh / (2 * tan), 3.44 / (2 * tan * a)) * .97; const pe = mid.clone().addScaledVector(nn, d); c.position.copy(pe); c.up.set(0, 1, 0); c.lookAt(mid); const q1 = c.quaternion.clone(); c.position.lerpVectors(p0, pe, z); c.quaternion.slerpQuaternions(q0, q1, z); }
    c.near = Math.max(.05, c.position.length() - 3.6); c.far = c.near + 24; const k = 1 - z, dir = L ? -1 : 1; if (port) c.setViewOffset(w, h, 0, fit.up * k, w, h); else c.setViewOffset(w, h, -w * .17 * k * dir, h * .035 * k, w, h); c.updateProjectionMatrix(); R.toneMapping = X.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.render(this.s, c); if (stagesForTest) window.gap = { front: this.front, pw: this.pw, pd: this.pd };
  }
});

/* ---------- cloth ---------- */
const uT = { value: 0 };
function cloth(mat, amp, freq) { mat.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform float uT;float wv(vec2 p){float t=uT;p*=${freq.toFixed(2)};float a=sin(p.x*2.1-t*1.9+p.y*.7+sin(p.y*1.3-t*.6)*.5);return (a*.62+.26*sin(p.x*4.4-t*3.1-p.y*1.9)+.12*sin(p.y*5.2+p.x*2.6-t*2.3)+.05*sin(p.x*11.-t*5.+p.y*4.))*${amp.toFixed(3)};}`)
  .replace('#include <beginnormal_vertex>', 'vec2 cp=position.xy;float ce=.02;vec3 objectNormal=normalize(vec3(wv(cp-vec2(ce,0.))-wv(cp+vec2(ce,0.)),wv(cp-vec2(0.,ce))-wv(cp+vec2(0.,ce)),2.*ce));').replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=wv(position.xy);');
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 th=vMapUv*vec2(520.,340.);float fade=smoothstep(1.6,.5,max(fwidth(th.x),fwidth(th.y)));diffuseColor.rgb*=1.+fade*.1*(sin(th.x*6.283)*sin(th.y*6.283));}'); }; return mat; }
stage('flags', {
  init() {
    const s = this.s = new X.Scene(); this.cam = new X.PerspectiveCamera(30, 1, .1, 50); this.cam.position.z = 8; const k = new X.DirectionalLight('#fff4e4', 3.1); k.position.set(-6, 5, 5); const b = new X.DirectionalLight('#cfe0ff', .5); b.position.set(6, -2, 3); s.add(k, b, new X.AmbientLight('#fff', .62));
    this.f = [['jordan.webp', 2, .27], ['egypt.webp', 1.5, .5]].map(([n, a, x]) => { const m = new X.Mesh(new X.PlaneGeometry(a, 1, 150, 90), cloth(new X.MeshStandardMaterial({ map: tex(n), roughness: .52, metalness: 0 }), .085, 3.1)); m.userData = { a, x }; s.add(m); return m; });
  },
  draw(t, dt, w, h) {
    uT.value = calm ? 1 : t; const col = w / h < 1.1, cw = col ? w : Math.ceil(w / 2), ch = col ? Math.ceil(h / 2) : h; R.toneMapping = X.NoToneMapping;
    this.f.forEach((f, i) => { this.f.forEach(o => o.visible = o === f); const x = col ? 0 : i * (w - cw), y = col ? (1 - i) * (h - ch) : 0; R.setViewport(x, y, cw, ch); R.setScissor(x, y, cw, ch); const c = this.cam; c.aspect = cw / ch; c.updateProjectionMatrix(); const vh = 2 * 8 * Math.tan(Math.PI / 12), vw = vh * c.aspect, H = Math.max(vh, vw / f.userData.a) * 1.16, W = H * f.userData.a; f.scale.setScalar(H); const room = Math.max(0, W - vw) / 2 - .06 * H; f.position.x = clamp((.5 - f.userData.x) * W, -Math.max(0, room), Math.max(0, room)); R.render(this.s, c); });
  }
});

/* ---------- Earth, from satellite images ---------- */
const B = [-2, 72, 2, 54], geo = (la, lo, r = 1) => V(Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD)).multiplyScalar(r), AMM = [31.95, 35.93], CAI = [30.04, 31.24];
const cairoHour = () => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), g = k => +p.find(x => x.type === k).value; return g('hour') + g('minute') / 60; };
const utcShift = () => { const d = new Date(), u = d.getUTCHours() + d.getUTCMinutes() / 60; return Math.round(((cairoHour() - u + 36) % 24 - 12) * 2) / 2; };
let hourPick = null; const sunIn = $('#sun'); sunIn.value = cairoHour(); sunIn.oninput = () => { hourPick = +sunIn.value; clock(); };
function clock() { const h = hourPick ?? cairoHour(), m = Math.round(h * 60) % 1440, d = new Date(Date.UTC(2026, 0, 1, 0, m)); $('#now').textContent = say(hourPick === null ? 'now' : 'then').replace('{t}', new Intl.DateTimeFormat(L ? 'ar-EG' : 'en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).format(d)); if (hourPick === null) sunIn.value = h; }
clock(); setInterval(clock, 20000); bus.on('lang', clock);
stage('earth', {
  init() {
    const s = this.s = new X.Scene(); this.cam = new X.PerspectiveCamera(36, 1, .005, 10); const nx = 150, ny = 110, P = [], U = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lo = mix(B[0], B[1], i / nx), la = mix(B[2], B[3], j / ny); P.push(...geo(la, lo).toArray()); U.push(i / nx, j / ny); if (i < nx && j < ny) { const k = j * (nx + 1) + i; I.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } }
    const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new X.Float32BufferAttribute(U, 2)); g.setIndex(I); this.u = { tD: { value: tex('earth-day.webp', 1) }, tX: { value: tex('earth-x.webp', 1) }, tC: { value: tex('earth-c.webp', 1) }, sun: { value: V(0, 0, 1) }, eye: { value: V() }, tm: { value: 0 } };
    s.add(new X.Mesh(g, new X.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 u;varying vec3 p;uniform sampler2D tD,tX,tC;uniform vec3 sun,eye;uniform float tm;
void main(){vec3 N=normalize(p),V=normalize(eye-p),E=normalize(cross(vec3(0,1,0),N)),M=cross(N,E);vec2 e=vec2(1./3072.,1./2160.)*1.3;
float hx=texture2D(tX,u+vec2(e.x,0.)).g-texture2D(tX,u-vec2(e.x,0.)).g,hy=texture2D(tX,u+vec2(0.,e.y)).g-texture2D(tX,u-vec2(0.,e.y)).g;
vec3 x=texture2D(tX,u).rgb;float oc=x.b,s0=dot(N,sun);vec3 n=normalize(N-(E*hx+M*hy)*5.5*(1.-oc));float l=max(dot(n,sun),0.),day=smoothstep(-.06,.22,s0);
vec3 d=pow(texture2D(tD,u).rgb,vec3(2.2));d=mix(d*vec3(.92,.9,.92),vec3(.004,.022,.055),oc);
vec3 warm=mix(vec3(1.,.42,.16),vec3(1.,.97,.92),smoothstep(0.,.4,s0));vec3 c=d*(l*1.35*warm+.06*day);
vec3 H=normalize(sun+V);c+=oc*warm*pow(max(dot(N,H),0.),90.)*1.1*day;
float cl=texture2D(tC,u+vec2(tm*.0006,0.)).r;cl=smoothstep(.12,.9,cl);c=mix(c,warm*(max(s0,0.)*.95+.015),cl*.85*day);
float li=x.r*.95+texture2D(tX,u,2.5).r*.75+texture2D(tX,u,4.5).r*.6;vec3 glow=mix(vec3(1.,.5,.17),vec3(1.,.86,.62),smoothstep(.5,1.7,li))*li*li*.95;
c+=(glow+d*vec3(.035,.05,.09)+vec3(.0015,.003,.007))*(1.-day);
float f=1.-max(dot(N,V),0.);c=mix(c,vec3(.16,.36,.8)*(.35+max(s0,0.)),pow(f,3.2)*.85*day);c+=vec3(.02,.06,.16)*pow(f,4.)*(1.-day);
vec2 q=min(u,1.-u);c*=smoothstep(0.,.03,min(q.x,q.y));
c=c/(1.+c*.35);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}` })));
    const sky = this.sky = new X.Mesh(new X.SphereGeometry(6, 48, 32), new X.ShaderMaterial({ side: X.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `precision highp float;varying vec3 p;uniform vec3 sun,eye;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 r=normalize(p-eye);float t=-dot(eye,r);vec3 m=eye+r*max(t,0.);float a=max(length(m)-1.,0.),s=dot(normalize(m),sun);float d=smoothstep(-.22,.2,s);
vec3 c=(exp(-a*95.)*vec3(.32,.62,1.)+exp(-a*230.)*vec3(.75,.85,1.))*d*1.15;c+=exp(-a*150.)*vec3(1.,.38,.1)*smoothstep(-.3,-.05,s)*smoothstep(.2,-.05,s);c+=exp(-a*170.)*vec3(.05,.13,.2)*(1.-d);
vec3 g=r*190.,i=floor(g);float k=h(i);vec3 f=fract(g)-.5;c+=step(.9965,k)*smoothstep(.34,.05,length(f))*(.25+.75*fract(k*999.))*smoothstep(.02,.08,a);gl_FragColor=vec4(c,1.);}` })); sky.renderOrder = -1; sky.frustumCulled = false; s.add(sky);
    const a = geo(...AMM), b = geo(...CAI), pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60; pts.push(a.clone().lerp(b, k).normalize().multiplyScalar(1.0008 + Math.sin(k * Math.PI) * .016)); } this.path = new X.CatmullRomCurve3(pts); this.au = { k: { value: 0 } };
    s.add(new X.Mesh(new X.TubeGeometry(this.path, 90, .00055, 8), new X.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.au, vertexShader: 'varying float a;void main(){a=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float a;uniform float k;void main(){gl_FragColor=vec4(1.,1.,1.,a<k?.95:.28);}' })));
    const sh = new X.Shape(); [[11, 0], [9, -1.4], [3, -1.7], [-2.5, -10], [-4.7, -10], [-2.1, -1.7], [-7, -1.5], [-8.8, -4], [-10.5, -4], [-9.5, 0], [-10.5, 4], [-8.8, 4], [-7, 1.5], [-2.1, 1.7], [-4.7, 10], [-2.5, 10], [3, 1.7], [9, 1.4]].forEach((q, i) => i ? sh.lineTo(...q) : sh.moveTo(...q)); const pg = new X.ExtrudeGeometry(sh, { depth: .8, bevelEnabled: true, bevelSize: .25, bevelThickness: .3, bevelSegments: 2 }); pg.scale(.0006, .0006, .0006); this.pl = new X.Mesh(pg, new X.MeshBasicMaterial({ color: '#fff' })); s.add(this.pl);
    this.yaw = 0; let last = null; const c = this.c; c.onpointerdown = e => { last = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (last !== null) { this.yaw = clamp(this.yaw - (e.clientX - last) * .03, -11, 11); last = e.clientX; } }; c.onpointerup = c.onpointercancel = () => last = null; this.pins = [[$('#pin-j'), geo(...AMM, 1.0008)], [$('#pin-e'), geo(...CAI, 1.0008)]];
  },
  draw(t, dt, w, h) {
    const u = this.u, hr = hourPick ?? cairoHour(), utc = hr - utcShift(), day = (Date.now() / 864e5 + 0.5) % 365.2422, dec = 23.44 * Math.sin((((Date.now() - Date.UTC(2026, 2, 20)) / 864e5) / 365.2422) * Math.PI * 2); this.sv ??= geo(dec, 180 - utc * 15); this.sv.lerp(geo(dec, 180 - utc * 15), 1 - Math.exp(-dt * 6)).normalize(); u.sun.value.copy(this.sv); u.tm.value = t;
    const c = this.cam, port = w / h < .9, lo = 32.6 + this.yaw + (calm ? 0 : Math.sin(t * .12) * 1.2) + pointer.x * .8; c.aspect = w / h; c.fov = port ? 44 : 33; c.position.copy(geo(port ? 15 : 17, lo, port ? 1.2 : 1.17)); c.up.copy(c.position).normalize(); const look = geo(port ? 27.5 : 29.2, mix(lo, 33.6, .75), 1); c.lookAt(look); const k = w / this.c.clientWidth; if (!port) c.setViewOffset(w, h, -w * (L ? -.16 : .16), h * .06, w, h); else c.setViewOffset(w, h, 0, h * .2, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld(); u.eye.value.copy(c.position); this.sky.position.copy(c.position);
    const q = calm ? .55 : (t % 11) / 9, v = clamp(q, .001, .995), a = this.path.getPointAt(v), T0 = this.path.getTangentAt(v), up = a.clone().normalize(), side = up.clone().cross(T0).normalize(); this.pl.position.copy(a).addScaledVector(up, .0012); this.pl.matrixAutoUpdate = false; this.pl.matrix.makeBasis(T0, side, T0.clone().cross(side)); this.pl.matrix.setPosition(this.pl.position); this.pl.visible = q < 1; this.au.k.value = q < 1 ? v : 1;
    R.toneMapping = X.NoToneMapping; R.render(this.s, c); this.pins.forEach(([e, p]) => { const n = p.clone().project(c); e.style.transform = `translate(${(n.x * .5 + .5) * w / k}px,${(.5 - n.y * .5) * h / k}px)`; });
  }
});

/* ---------- loop ---------- */
let sharp = 2; // the laptop has hairline edges, so it is drawn larger and scaled down
function paint(s, t, dt) {
  const cw = Math.round(s.c.clientWidth * dpr), ch = Math.round(s.c.clientHeight * dpr), over = s.name === 'desk' ? Math.max(1, sharp / dpr) : 1, w = Math.round(cw * over), h = Math.round(ch * over); if (!w || !h) return; if (s.name === 'edit' && !Object.values(getPhotos()).every(p => p.image)) return; // keep the still photo until all layers are in
  if (!s.ready) { s.init(); s.ready = true; s.born0 = t; }
  if (s.c.width !== cw || s.c.height !== ch) { s.c.width = cw; s.c.height = ch; } if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); R.setSize(bw, bh, false); }
  R.setScissorTest(true); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.clear(); s.draw(t, dt, w, h); s.ctx.clearRect(0, 0, cw, ch); s.ctx.imageSmoothingQuality = 'high'; s.ctx.drawImage(R.domElement, 0, bh - h, w, h, 0, 0, cw, ch);
}
const io = new IntersectionObserver(es => es.forEach(e => stages[e.target.dataset.stage].on = e.isIntersecting), { rootMargin: '10% 0px' }); Object.values(stages).forEach(s => io.observe(s.c));
let last = 0, slow = .016, n = 0; const t0 = performance.now();
function loop(now) {
  requestAnimationFrame(loop); if (document.hidden) return; const dt = clamp((now - last) / 1000, .001, .05), raw = now - last; last = now; const t = Math.max(0, now - t0) / 1000; pointer.x += (pointer.tx - pointer.x) * .06; pointer.y += (pointer.ty - pointer.y) * .06;
  const cover = page.open && show.zoom > .99; for (const s of Object.values(stages)) if (s.on && !cover) paint(s, t, dt);
  slow = mix(slow, Math.min(raw, 200) / 1000, .05); if (++n > 90 && slow > .03 && (dpr > 1 || sharp > 1)) { if (sharp > dpr) sharp = Math.max(1, sharp * .75); else dpr = Math.max(1, dpr * .85); n = 0; }
}
window.ready?.up?.();
window.shoot = (name, t, steps = 1, dt = .05) => { for (let i = 0; i < steps; i++) paint(stages[name], t + i * dt, dt); };
if (location.hash !== '#test') document.fonts.load('600 40px Inter').finally(() => requestAnimationFrame(loop));
})();
