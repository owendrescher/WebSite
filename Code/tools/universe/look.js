/* How everything is drawn: galaxies painted once by the graphics card, then film-like light on top.
   The places, distances and sizes come from app.js; nothing here moves a galaxy. */
const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(234.34,435.345)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float ridge(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*(1.-abs(2.*vn(p)-1.)); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }`;
const GALAXY = `${NOISE}
/* p runs from -1 to 1. kind: 0 spiral, 1 elliptical, 2 irregular. */
vec3 galaxy(vec2 p,float kind,float seed,float arms,float wind,float bar,float loose){
  float r=length(p),edge=smoothstep(1.,.62,r); vec2 o=vec2(seed*17.1,seed*9.7);
  if(kind>1.5){ vec2 q=p+(vec2(fbm(p*2.+o),fbm(p*2.+o+9.))-.5)*.9; float body=exp(-dot(q,q)*4.2),n=fbm(q*4.5+o),k=pow(fbm(q*9.+o+4.),3.)*6.; float bars=exp(-pow(abs(q.y+q.x*.25),2.)*38.-q.x*q.x*5.);
    vec3 c=vec3(.42,.56,.95)*body*(.25+n*n*2.2)+vec3(.95,.82,.62)*bars*.9+vec3(.5,.72,1.3)*body*k*1.5; float hii=smoothstep(.69,.8,fbm(q*11.+o+21.))*body; c+=vec3(1.7,.32,.55)*hii*2.2; c*=1.-.6*smoothstep(.55,.8,ridge(q*4.+o)); c+=pow(hash(floor(p*340.)+seed),70.)*body*vec3(1.4,1.5,2.); return c*edge; }
  if(kind>.5){ float s=exp(-5.2*(pow(r*1.9+.004,.36)-.13)); vec3 c=mix(vec3(1.,.66,.36),vec3(1.,.87,.68),clamp(s*.6,0.,1.))*s*2.2; c*=1.+.05*(fbm(p*30.+o)-.5); if(loose>.5){ float lane=exp(-pow((p.y+.03*sin(p.x*9.))*17.,2.))*smoothstep(.55,.1,abs(p.x)); c*=1.-.86*lane*(.55+.6*ridge(p*7.+o)); } return c*edge; }
  vec2 w=vec2(fbm(p*3.1+o),fbm(p*3.1+o+5.2))-.5; vec2 q=p+w*(.09+.11*loose); float rr=length(q)+.0001,a=atan(q.y,q.x),ph=arms*(a-log(rr)*wind), wave=.5+.5*cos(ph), n=fbm(vec2(a*2.4+rr*3.,rr*8.)+q*5.+o), fine=fbm(q*19.+o);
  float start=smoothstep(bar*.55+.05,bar*.7+.2,rr), arm=pow(wave,mix(3.4,1.5,loose))*start*(.45+1.1*n), spur=pow(.5+.5*cos(ph*2.+n*7.),3.)*.35*start*n;
  float disc=exp(-rr*3.1), thin=exp(-rr*2.15)*smoothstep(1.,.72,rr);
  vec3 c=vec3(1.,.74,.46)*disc*.62*(.7+.5*n)+vec3(.50,.58,.86)*thin*.24*(.4+n);
  vec3 blue=mix(vec3(.95,.86,.80),vec3(.40,.60,1.18),smoothstep(.12,.5,rr)); c+=blue*(arm+spur)*thin*(.4+fine*fine*4.4);
  float clump=smoothstep(.56,.80,fbm(q*24.+o+3.)); c+=vec3(.62,.85,1.6)*clump*arm*thin*3.4; float hii=smoothstep(.63,.74,fbm(q*30.+o+40.)); c+=vec3(1.9,.28,.52)*hii*arm*thin*3.6;
  float lane=pow(.5+.5*cos(ph+1.05),5.)*start, web=ridge(vec2(a*3.-log(rr)*wind*3.,rr*9.)+q*3.+o), dust=clamp(lane*(.25+1.5*web*web)+smoothstep(.62,.9,web)*.5*smoothstep(.08,.24,rr),0.,1.)*smoothstep(.95,.5,rr); c*=mix(vec3(1.),vec3(.20,.11,.065),dust*.93);
  vec2 b=vec2(q.x*.82+q.y*.57,-q.x*.57+q.y*.82); float core=exp(-rr*rr*85.)*2.6+exp(-rr*13.)*1.5, barl=bar*exp(-pow(abs(b.x)/(bar*.62+.02),4.)-pow(b.y*13.,2.))*1.5; c+=vec3(1.,.76,.48)*(core+barl*(.75+.5*n))*(1.-.35*dust);
  c+=pow(hash(floor(p*520.)+seed),95.)*thin*(arm*2.+.25)*vec3(1.3,1.5,2.)*2.5; return c*edge; }`;
const FULLSCREEN = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }";
class Look {
  constructor(renderer) { this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneBufferGeometry(2, 2)); this.stage = new THREE.Scene(); this.stage.add(this.quad); this.quad.frustumCulled = false;
    const tap = `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;`, mat = (f, u, more = {}) => new THREE.ShaderMaterial({ vertexShader: FULLSCREEN, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...more });
    this.down = mat(`${tap} uniform float first; vec3 g(vec2 o){ vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(24.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.25,1.5,l); } return c; } void main(){ vec3 c=g(vec2(0.))*4.+g(vec2(-1.))+g(vec2(1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.)); gl_FragColor=vec4(c/8.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = mat(`${tap} uniform float k; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ float w=(x==0?2.:1.)*(y==0?2.:1.); c+=texture2D(t,vUv+vec2(float(x),float(y))*px).rgb*w; } gl_FragColor=vec4(c/16.*k,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.final = mat(`uniform sampler2D t,b; uniform float glow,time; uniform vec2 px; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 d=vUv-.5; vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*glow; c+=vec3(.0016,.0022,.0048); c*=1.-dot(d,d)*.7; c=pow(film(c*.92),vec3(1./2.1)); c+=(h(gl_FragCoord.xy+time)-.5)*.014; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, glow: { value: .11 }, time: { value: 0 }, px: { value: new THREE.Vector2() } });
    this.size = [0, 0]; this.levels = []; }
  target(w, h) { return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false }); }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.stage, this.cam); }
  resize(w, h) { if (this.size[0] === w && this.size[1] === h) return; this.size = [w, h]; this.main?.dispose(); this.levels.forEach((l) => l.dispose()); this.main = this.target(w, h); this.levels = []; for (let i = 1; i <= 7 && Math.min(w, h) >> i > 3; i++) this.levels.push(this.target(w >> i, h >> i)); }
  render(scene, camera, now) { const r = this.r, L = this.levels; r.setRenderTarget(this.main); r.clear(); r.render(scene, camera); r.autoClear = false;
    L.forEach((l, i) => { const from = i ? L[i - 1] : this.main, u = this.down.uniforms; u.t.value = from.texture; u.px.value.set(1 / from.width, 1 / from.height); u.first.value = i ? 0 : 1; this.pass(this.down, l); });
    for (let i = L.length - 1; i > 0; i--) { const u = this.up.uniforms; u.t.value = L[i].texture; u.px.value.set(1 / L[i].width, 1 / L[i].height); u.k.value = 1.05; this.pass(this.up, L[i - 1]); }
    const u = this.final.uniforms; u.t.value = this.main.texture; u.b.value = L[0].texture; u.time.value = now % 97; this.pass(this.final, null); r.autoClear = true; }
  /** A painting saved earlier. Painting both on every visit took over two seconds. They were made with
      look.paint([[0, 1.3, 2, 2.9, .05, .1], [0, 2.1, 2, 2.3, .42, .3], [0, 5.7, 3, 3.4, .05, .8], [0, 8.2, 2, 4.2, .2, .55], [1, 1, 0, 0, 0, 0], [1, 4, 0, 0, 0, 1], [2, 1.7, 0, 0, 0, 0], [2, 6.4, 0, 0, 0, 0]], 4, 1024) and look.paint([MWARMS], 1, 2048). */
  picture(url) { const t = new THREE.TextureLoader().load(url); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = this.r.capabilities.getMaxAnisotropy(); return t; }
  /** Paints galaxies into a picture once. Each: [kind, seed, arms, wind, bar, looseness]. Stored as the root of light / 4. */
  paint(list, cols, each) { const rows = Math.ceil(list.length / cols), to = new THREE.WebGLRenderTarget(cols * each, rows * each, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }); to.texture.anisotropy = this.r.capabilities.getMaxAnisotropy();
    const m = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN, fragmentShader: `varying vec2 vUv; uniform float a[6]; ${GALAXY} void main(){ vec3 c=galaxy((vUv-.5)*2.06,a[0],a[1],a[2],a[3],a[4],a[5]); gl_FragColor=vec4(sqrt(clamp(c/4.,0.,1.)),1.); }`, uniforms: { a: { value: list[0] } }, depthTest: false, depthWrite: false }); this.r.autoClear = false;
    list.forEach((g, i) => { m.uniforms.a.value = g; to.viewport.set(i % cols * each, Math.floor(i / cols) * each, each, each); to.texture.generateMipmaps = i === list.length - 1; this.pass(m, to); }); this.r.setRenderTarget(null); this.r.autoClear = true; m.dispose(); return to.texture; }
}
/** The Milky Way as a cloud of stars, so it keeps its thickness when seen from the side. Arms match the painting. */
function starCloud(n, arms, wind, bar) { let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bell = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd()), at = [], col = [];
  while (at.length < n * 3) { const t = at.length / 3 / n; let x, y, z, c, s;
    if (t < .24) { const r = Math.abs(bell()) * .075, a = rnd() * 6.2832, k = rnd() * 2 - 1, q = Math.sqrt(1 - k * k); x = r * q * Math.cos(a) * 1.7; y = r * q * Math.sin(a); z = r * k * .72; [x, y] = [x * .82 - y * .57, x * .57 + y * .82]; c = [1, .74, .46]; s = .5 + rnd() * .7; }
    else { const r = -Math.log(1 - rnd() * .94) / 3.1, a = rnd() * 6.2832; if (r > .97 || r < .05) continue; const w = .5 + .5 * Math.cos(arms * (a - Math.log(r) * wind)), young = rnd() < w ** 3 * .75; if (!young && rnd() < .4) continue; x = r * Math.cos(a) + bell() * .008; y = r * Math.sin(a) + bell() * .008; z = bell() * (young ? .006 : .017) * (1 + r); const pink = young && rnd() < .035; c = pink ? [1.6, .35, .6] : young ? [.55, .74, 1.25] : [1, .82, .62]; s = young ? .5 + rnd() ** 6 * 3.2 : .3 + rnd() * .6; }
    at.push(x, y, z); col.push(c[0] * s, c[1] * s, c[2] * s); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(at), 3)); g.setAttribute("tint", new THREE.BufferAttribute(new Float32Array(col), 3)); return g; }
/** How crowded the space around each point is, from 0 (empty) to 1 (heart of a cluster). */
function crowding(p, cell, top) { const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, n = p.length / 3, grid = new Map(), out = new Float32Array(n), f = Math.floor; for (let i = 0; i < n; i++) { const k = key(f(p[i * 3] / cell), f(p[i * 3 + 1] / cell), f(p[i * 3 + 2] / cell)); grid.set(k, (grid.get(k) || 0) + 1); }
  for (let i = 0; i < n; i++) { const X = p[i * 3] / cell, Y = p[i * 3 + 1] / cell, Z = p[i * 3 + 2] / cell; let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const v = grid.get(key(f(X) + a, f(Y) + b, f(Z) + c)); if (v) s += v * (a || b || c ? .35 : 1); } const far = Math.hypot(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); out[i] = Math.min(1, Math.log(1 + s * (1 + (far / 110) ** 2)) / Math.log(top)); } return out; }
