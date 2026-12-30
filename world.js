// Carte 3D d'Imaza : caméra, trajet, taxis, lieux et lumière. Le dessin est dans rendu.js, ville.js, bati.js, ouvrages.js, voitures.js et monuments.js.
const World3 = (() => {
  const T = THREE, { U, mat } = Rendu, { hypot, atan2, sin, cos, min, max, abs, exp, PI } = Math, doux = T.MathUtils.smoothstep, borne = (x, a, b) => max(a, min(b, x)), tourne = a => atan2(sin(a), cos(a));
  const VERT = [.045, .80, .33], ORANGE = [1., .30, .045], OR = [1., .60, .10], teinteT = t => t.lux ? OR : t.mode === 's' ? VERT : ORANGE;
  let scene, scO, cam, ciel, labels, rues, W = 1, H = 1, time = 0, mode = null, manual = false, onde = -1, zf = 1, suivi = 0, naissance = -1, saut = false, onPick = () => {}, onTap = () => false, pret = null;
  const cur = { x: 0, z: 0, dist: 2300, pitch: .3, yaw: 1.3, fov: 42, h: 0 }, goal = { x: 0, z: 0, dist: 2300, pitch: .3, yaw: 1.3, fov: 42 }, off = { x: 0, y: 0, cx: 0, cy: 0 }, lab = new T.Vector3(), Q = new T.Vector3();
  const GLOW = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

  async function init(canvas, city, box) {
    Rendu.init(canvas); scene = new T.Scene(); scO = new T.Scene(); cam = new T.PerspectiveCamera(42, 1, 1, 16000); cam.layers.enable(1); Ville.scene = [scene, scO];
    ciel = Ville.ciel(); Ville.sol(); Ville.eau(city); Ville.chaussees(city); Ville.marquages(); Ville.batiments(city); Ville.arbres(city); Ville.ponts(); Ville.medianes(city); Ville.lampes(); Ville.monuments(city.polys[0]);
    Autos.init(scene, scO); Autos.surPret(arrive); [...new Set([...Sim.T.map(t => t.car), 'compact', 'corolla', 'p406', 'i10', 'rav4', 'hilux', 'hiace', 'duster', 'p504'])].forEach(k => MODELS[k] && Autos.modele(k)); Autos.charge('compact'); ruban(); fleches(); colonnes(); epingle();
    labels = Lieux(box); rues = Rues(box, city); controls(canvas); niveau(depart()); resize(); addEventListener('resize', resize);
    const L = new T.TextureLoader(), im = (f, n, m) => new Promise(ok => L.load(f, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (m) t.wrapS = t.wrapT = T.MirroredRepeatWrapping; U[n].value = t; ok(); }, undefined, ok));
    pret = Promise.all([im('sat/sol.jpg', 'tSol'), im('sat/loin.jpg', 'tLoin', true)]); await pret; Rendu.lumiere(lum.v); let faute = ''; Rendu.R.debug.onShaderError = (gl, p, vs, fs) => { faute = gl.getShaderInfoLog(vs) + gl.getShaderInfoLog(fs) || 'programme'; }; await Rendu.R.compileAsync?.(scene, cam).catch(() => {});
    naissance = 0; frame(.001, visible); if (faute) { naissance = -1; throw Error(faute); } // la carte graphique refuse le dessin : l'appli passe au plan normal
  }
  // --- Lumière : le soleil se couche et la nuit tombe en accéléré quand on change d'ambiance ---
  const lum = { v: { alt: 40, am: true }, a: null, but: null, pl: 0, plB: 0, nu: 0, nuB: 0, lune: false };
  function jour(v) {
    lum.but = v; if (lum.a == null) { lum.a = v.alt; lum.v = { ...v }; if (scene) Rendu.lumiere(lum.v); }
    if (v.alt < -7 && !lum.lune) { lum.lune = true; new T.TextureLoader().load('sat/lune.jpg', t => { t.colorSpace = T.NoColorSpace; U.tLune.value = t; }); }
  }
  function soleil(dt) {
    const b = lum.but; if (!b) return; let bouge = false; const d = b.alt - lum.a; if (abs(d) > .02) { lum.a = abs(d) < .3 ? b.alt : lum.a + Math.sign(d) * min(abs(d), dt * max(4, abs(d) * 1.1) * (lum.a > -14 && lum.a < 9 ? .75 : 1.6)); bouge = true; }
    if (lum.pl !== lum.plB) { lum.pl += Math.sign(lum.plB - lum.pl) * min(abs(lum.plB - lum.pl), dt * .55); U.uPl.value = lum.pl; bouge = true; }
    if (lum.nu !== lum.nuB) { lum.nu += Math.sign(lum.nuB - lum.nu) * min(abs(lum.nuB - lum.nu), dt * .5); U.uNu.value = lum.nu; bouge = true; }
    const am = lum.a < -7 ? false : b.alt < -7 ? lum.v.am : b.am; if (bouge || am !== lum.v.am) { lum.v = { alt: lum.a, am }; Rendu.lumiere(lum.v); }
  }
  const pluie = on => { lum.plB = on ? 1 : 0; if (!scene) lum.pl = U.uPl.value = lum.plB; };
  const nuages = x => { lum.nuB = x; if (!scene) lum.nu = U.uNu.value = x; }; // 0 : ciel dégagé, 1 : ciel couvert
  // --- Futuriste ou satellite : la ville change en cercle autour de la voiture ---
  const st = { on: 1, t: -1 };
  function style(k) {
    const on = k === 'sat' ? 0 : 1; if (on === st.on) return Promise.resolve(); st.on = on; U.uFb.value = U.uFa.value; U.uFa.value = on; U.uFc.value.set(cur.x, cur.z, -80); st.t = 0; return Promise.resolve();
  }
  function change(dt) { if (st.t < 0) return; st.t += dt / 2.1; const k = min(1, st.t), r = 7600 * k * k * (3 - 2 * k) * (.35 + .65 * k); U.uFc.value.z = r; U.uWC.value.set(U.uFc.value.x, U.uFc.value.y); U.uWave.value = r; if (st.t >= 1) { st.t = -1; U.uFb.value = U.uFa.value; U.uFc.value.z = 1e5; U.uWave.value = -1; } }

  // --- Le trajet : un ruban de lumière posé sur la voie, avec des flèches qui avancent ---
  const VR = 'attribute vec2 nn;attribute vec2 a;uniform float wd;varying vec2 v;varying vec3 w;void main(){v=a;w=position;w.xz+=nn*wd;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
  const FR = `uniform float d,L,wd,g,rx;uniform vec3 co;varying vec2 v;varying vec3 w;void main(){float s=abs(v.x),y=v.y,D=distance(w,cameraPosition);if(y<d||y>L*g)discard;float e=fwidth(v.x)*1.3,b=1.-smoothstep(1.-e,1.,s),q=wd*5.2,f=fract((y-(1.-s)*wd*1.05)/q-uT*mix(1.15,.5,smoothstep(2.,9.,wd))),fw=fwidth(y)/q,
      ch=smoothstep(.0,fw+.03,f)*(1.-smoothstep(.27,.27+fw+.03,f))*(1.-smoothstep(.70,.80,s))*(1.-smoothstep(.25,.6,fw)),bo=smoothstep(.80,.93,s),pu=pow(1.-abs(fract(y/(wd*46.)-uT*.33)*2.-1.),14.),av=smoothstep(d+1.,d+7.,y),te=smoothstep(L*g-60.,L*g,y)*step(g,1.);
      vec3 c=co*(mix(.50,.80,uD)+bo*mix(2.1,.5,uD))+mix(co,vec3(1.),.72)*(ch*mix(1.5,1.25,uD)+pu*mix(1.8,.6,uD)*(1.-s))+vec3(1.)*te*3.;float a=b*av*mix(mix(.62,.86,uD),1.,max(bo,max(ch,pu)));if(rx>0.)a*=.20*(1.-s*.4);gl_FragColor=vec4(air(c,w)*a,a);}`;
  let rub, rubX;
  function ruban() {
    const u = { d: { value: 0 }, L: { value: 1 }, wd: { value: 2 }, g: { value: 0 }, co: { value: new T.Vector3(...VERT) } }, p = { ...GLOW, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 };
    rub = new T.Mesh(new T.BufferGeometry(), mat(VR, FR, { u: { ...u, rx: { value: 0 } }, p: { ...p, transparent: false } })); rubX = new T.Mesh(rub.geometry, mat(VR, FR, { u: { ...u, rx: { value: 1 } }, p: { ...p, depthTest: false } })); for (const m of [rubX, rub]) { m.frustumCulled = false; m.visible = false; scene.add(m); } rub.renderOrder = 4.2; rubX.renderOrder = 8; rub.layers.enable(1); rub.u = u;
  }
  function setRoute(path, col) {
    rub.visible = rubX.visible = !!path; fl.path = path; if (!path) return; const P = path.pts, n = P.length, C = [], N = [], A = [], I = []; const nr = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    P.forEach((p, i) => { const [x, z] = nr[i]; for (const s of [1, -1]) { C.push(p[0], (p[2] || 0) + .14, -p[1]); N.push(x * s, z * s); A.push(s, path.cum[i]); } if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = Ville.geo({ position: [C, 3], nn: [N, 2], a: [A, 2] }, I); rub.geometry.dispose(); rub.geometry = rubX.geometry = g; const u = rub.u; u.d.value = 0; u.L.value = path.len; u.g.value = 0; u.co.value.set(...(col === 0xff8a2a ? ORANGE : VERT));
  }
  // --- Flèches flottantes au prochain virage, comme sur l'affichage tête haute d'une voiture récente ---
  const fl = { path: null, k: 0, n: 5 };
  function fleches() {
    const s = new T.Shape(); [[-1.05, -1.35], [.25, -1.35], [1.25, 0], [.25, 1.35], [-1.05, 1.35], [-.05, 0]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); e.rotateX(-PI / 2); const q = e.index ? e.toNonIndexed() : e, g = new T.InstancedBufferGeometry(); g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); fl.A = new T.InstancedBufferAttribute(new Float32Array(fl.n * 4), 4); fl.B = new T.InstancedBufferAttribute(new Float32Array(fl.n * 4), 4); fl.A.setUsage(T.DynamicDrawUsage); fl.B.setUsage(T.DynamicDrawUsage); g.setAttribute('A', fl.A); g.setAttribute('B', fl.B); g.instanceCount = 0; fl.g = g;
    fl.m = new T.Mesh(g, mat('attribute vec4 A,B;varying vec3 w,n;varying float k;void main(){vec3 p=position*B.x,q=normal;float t=B.z,c=cos(t),s=sin(t);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);c=cos(A.w);s=sin(A.w);w=A.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);n=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);k=B.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', 'uniform vec3 co;varying vec3 w,n;varying float k;void main(){vec3 N=normalize(n),V=normalize(w-cameraPosition);float f=pow(1.-abs(dot(N,V)),2.),l=.55+.45*N.y;vec3 c=mix(co,vec3(1.),.10+.55*k)*l*mix(1.05+1.5*k,1.05+.35*k,uD)+co*f*.5;float a=clamp(.72+.28*k+f,0.,1.);gl_FragColor=vec4(c*a,a);}', { u: { co: rub.u.co }, p: { ...GLOW, depthWrite: true } })); fl.m.frustumCulled = false; fl.m.renderOrder = 6.5; fl.m.layers.enable(1); scene.add(fl.m);
  }
  function virage(dt) {
    const m = mode, t = m && ['chase', 'near', 'show'].includes(m.k) && Sim.T[m.i], p = t && t.path, r = p && p === fl.path && p.virages?.find(v => v.d > t.d - 6); const vu = r && r.d - t.d < 130 && cur.dist < 170 && m.k !== 'show'; fl.k += ((vu ? 1 : 0) - fl.k) * min(1, dt * 5); if (vu) fl.r = r; if (fl.k < .02 || !fl.r || !p || p !== fl.path) { fl.g.instanceCount = 0; return; }
    for (let i = 0; i < fl.n; i++) { const d = fl.r.d - 5 + i * 5.2, a = Sim.at(p, d), b = Sim.at(p, d + 2), o = (time * 1.6 - i * .16) % 1, k = Math.pow(max(0, 1 - abs((o < 0 ? o + 1 : o) - .5) * 2.4), 2); fl.A.setXYZW(i, a.x, (a.z || 0) + 1.5 + .12 * sin(time * 2.4 - i * .5), -a.y, atan2(b.y - a.y, b.x - a.x)); fl.B.setXYZW(i, .78 * fl.k * doux(d, t.d + 4, t.d + 11) * (1 + cur.dist * .004), k, .42, 0); }
    fl.g.instanceCount = fl.n; fl.A.needsUpdate = fl.B.needsUpdate = true;
  }
  // --- Colonnes de lumière : on repère chaque taxi de loin ---
  const co = { n: 48 };
  function colonnes() {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', Ville.fa([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k of 'AB') { co[k] = new T.InstancedBufferAttribute(new Float32Array(co.n * 4), 4); co[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, co[k]); } g.instanceCount = 0; co.g = g;
    const m = new T.Mesh(g, mat('attribute vec4 A,B;varying vec2 u;varying vec4 b;varying vec3 w;void main(){u=position.xy;b=B;vec2 r=normalize(vec2(cameraPosition.z-A.z,A.x-cameraPosition.x));float D=distance(cameraPosition,A.xyz),l=A.w*.085+D*.0011;w=A.xyz+vec3(r.x*position.x*l,position.y*A.w,r.y*position.x*l);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', 'varying vec2 u;varying vec4 b;varying vec3 w;void main(){float x=abs(u.x),c=pow(1.-x,3.),n=smoothstep(.30,.0,x),k=pow(1.-u.y,1.9)*smoothstep(0.,.02,u.y),p=smoothstep(.10,.0,abs(fract(uT*.42+b.r*.7+b.g*.3)-u.y))*(1.-u.y),a=(c*.30+n*.75)*k+n*p*.8;a*=b.a;vec3 z=mix(b.rgb,vec3(1.),n*k*.5)*mix(2.4,1.25,uD);gl_FragColor=vec4(z*a,a*uD*.85);}', { p: GLOW })); m.frustumCulled = false; m.renderOrder = 6; m.layers.enable(1); scene.add(m);
  }
  // --- Destination ---
  let pin;
  function epingle() {
    pin = new T.Group(); pin.visible = false; const u = { e: { value: 1 } }, add = (g, vs, fs, o) => { const m = new T.Mesh(g, mat(vs, fs, { u, p: { ...GLOW, ...o } })); m.frustumCulled = false; m.renderOrder = 9; pin.add(m); return m; }, plat = new T.PlaneGeometry(2, 2); plat.rotateX(-PI / 2); const VS = 'varying vec2 u;varying vec3 w,n;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
    add(plat, VS, 'varying vec2 u;varying vec3 w,n;void main(){float r=length(u-.5)*2.,a=0.;for(int i=0;i<3;i++){float p=fract(uT*.38+float(i)/3.);a+=smoothstep(.045,.0,abs(r-p))*(1.-p)*(1.-p);}a+=smoothstep(.16,.12,r)*.9+smoothstep(1.,.0,r)*.10;vec3 c=mix(vec3(.10,.95,.70),vec3(1.),smoothstep(.2,.1,r));gl_FragColor=vec4(c*a*mix(1.7,1.1,uD),a*uD*.8);}', { depthTest: false }).scale.setScalar(13);
    pin.jet = add(new T.PlaneGeometry(1, 1).translate(0, .5, 0), 'varying vec2 u;varying vec3 w,n;void main(){u=uv;n=normal;vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec2 r=normalize(vec2(cameraPosition.z-o.z,o.x-cameraPosition.x));float s=length(modelMatrix[1].xyz);w=o+vec3(r.x*position.x*2.6*s,position.y*58.*s,r.y*position.x*2.6*s);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', 'varying vec2 u;varying vec3 w,n;void main(){float x=abs(u.x-.5)*2.,a=(pow(1.-x,3.)*.35+smoothstep(.22,.0,x)*.8)*pow(1.-u.y,1.5);vec3 c=mix(vec3(.15,1.,.75),vec3(1.),smoothstep(.3,.0,x)*(1.-u.y));gl_FragColor=vec4(c*a*mix(1.8,1.1,uD),a*uD*.8);}', { depthTest: false });
    pin.gem = add(new T.OctahedronGeometry(2.3), VS, 'varying vec2 u;varying vec3 w,n;void main(){vec3 N=normalize(n),V=normalize(w-cameraPosition);float f=pow(1.-abs(dot(N,V)),1.6);vec3 c=mix(vec3(.55,1.,.88)*(.8+.5*N.y),vec3(1.),f)*mix(1.7,1.15,uD)+vec3(.05,.9,.6)*f*1.2;gl_FragColor=vec4(c,1.);}', { depthTest: false, side: T.FrontSide }); pin.gem.position.y = 13; pin.gem.scale.y = 1.35; scene.add(pin);
  }
  // --- Une personne au bord de la route : elle lève le bras, marche et monte (course partagée) ---
  let gens, at_;
  function atelier() {
    if (at_) return at_; const COL = { gilet: [.03, .62, .17], bande: [.75, .78, .70], casque: [.82, .82, .78], visiere: [.012, .016, .02], jean: [.018, .030, .062], chemise: [.30, .31, .30], tunique: [.62, .15, .025], robe: [.62, .15, .025], voile: [.70, .42, .04], peau: [.155, .068, .035], cuir: [.05, .03, .02] }, V = new T.Matrix4(), sph = (r, x, y, z, a = 1, b = 1, c = 1) => new T.SphereGeometry(r, 20, 14).scale(a, b, c).translate(x, y, z), tour = P => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), 28).scale(.74, 1, 1), tube = (P, r) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), 12, r, 10);
    const fond = L => { const p = [], n = [], c = []; for (let [g, k] of L) { g = g.toNonIndexed(); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) c.push(...COL[k], k === 'robe' ? 1 : 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('c', new T.Float32BufferAttribute(c, 4)); return g; };
    const m = mat('attribute vec4 c;varying vec4 q;varying vec3 w,n,l;void main(){q=c;l=position;n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', `varying vec4 q;varying vec3 w,n,l;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),a=q.rgb;if(q.a>.5){vec2 p=vec2(atan(l.z,l.x)*2.6,l.y*5.2);p.x+=floor(p.y)*.5;vec2 f=fract(p)-.5;float r=length(f);a=mix(a,vec3(.03,.10,.20),smoothstep(.34,.31,r));a=mix(a,vec3(.75,.55,.18),smoothstep(.17,.14,r));a=mix(a,vec3(.03,.10,.20),smoothstep(.17,.16,l.y));a*=.82+.18*sin(atan(l.z,l.x)*9.);}
      vec4 P=plan(w.xz);vec3 c=jourN(a,N,ombre(w,N),.85)+a*vec3(1.,.7,.42)*uN*(.22+P.b*.9)+pow(1.-max(0.,dot(N,V)),3.)*mix(uAmb,uSunC*.2,uD)*.18;gl_FragColor=vec4(air(c,w),1.);}`), ps = 'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}';
    return at_ = { T, sph, tour, tube, fond, m, ps, caps: (r, l, x, y, z, a, sx = 1, sz = 1) => new T.CapsuleGeometry(r, l, 6, 18).scale(sx, 1, sz).rotateZ(a).translate(x, y, z) };
  }
  // Sur la moto : le conducteur (gilet vert, casque) et, pendant la course, son passager casqué
  function motard(pas) {
    const { sph, tube, fond, m, ps, caps } = atelier(), d = pas ? -.40 : 0, L = [[caps(.128, .30, -.125 + d, 1.15, 0, pas ? -.06 : -.20, .82, 1.32), pas ? 'tunique' : 'gilet'], [sph(.052, -.045 + d + (pas ? -.05 : 0), 1.445, 0, 1, 1.3, 1), 'peau']], hx = d + (pas ? -.075 : -.005);
    if (!pas) L.push([new T.CylinderGeometry(.131, .131, .045, 24, 1, true).scale(.84, 1, 1.34).rotateZ(-.20).translate(-.14, 1.08, 0), 'bande'], [new T.CylinderGeometry(.131, .131, .045, 24, 1, true).scale(.84, 1, 1.34).rotateZ(-.20).translate(-.112, 1.21, 0), 'bande']);
    L.push([sph(.142, hx, 1.585, 0, 1.06, 1, .94), 'casque'], [sph(.090, hx + .058, 1.535, 0, .95, 1.10, .92), 'peau'], [new T.SphereGeometry(.146, 28, 12, PI * .60, PI * .80, 1.12, .62).scale(1.06, 1, .98).translate(hx, 1.585, 0), 'visiere']);
    for (const s of [1, -1]) {
      if (pas) L.push([tube([[-.47, 1.33, s * .17], [-.38, 1.10, s * .25], [-.20, 1.04, s * .185]], .044), 'tunique'], [sph(.040, -.165, 1.04, s * .170, 1.2, .8, .7), 'peau'], [tube([[-.52, .90, s * .09], [-.24, .86, s * .20], [-.12, .80, s * .23], [-.20, .58, s * .23], [-.32, .40, s * .21]], .068), 'jean'], [new T.BoxGeometry(.26, .075, .095).translate(-.26, .335, s * .215), 'cuir']);
      else L.push([tube([[-.06, 1.34, s * .165], [.06, 1.16, s * .265], [.20, 1.06, s * .315], [.33, 1.045, s * .315]], .042), 'chemise'], [sph(.043, .365, 1.045, s * .315, 1.25, .85, .85), 'peau'], [tube([[-.16, .88, s * .09], [.10, .86, s * .19], [.21, .79, s * .215], [.10, .56, s * .205], [-.03, .37, s * .19]], .072), 'jean'], [new T.BoxGeometry(.27, .08, .10).translate(.045, .305, s * .195), 'cuir']);
    }
    const g = fond(L), a = new T.Mesh(g, m), b = new T.Mesh(g, atelier.s ||= Ville.profond(ps)); a.renderOrder = 5; a.frustumCulled = b.frustumCulled = false; a.layers.enable(1); return [a, b];
  }
  function personne() {
    const { sph, tour, tube, fond, m, ps } = atelier();
    const G = new T.Group(), O = new T.Group(), add = (L, y = 0, z = 0) => { const g = fond(L), a = new T.Mesh(g, m), b = new T.Mesh(g, add.s ||= Ville.profond(ps)); a.renderOrder = 5; for (const o of [a, b]) { o.frustumCulled = false; o.position.set(0, y, z); } a.layers.enable(1); G.add(a); O.add(b); return [a, b]; };
    add([[tour([[.01, .07], [.235, .07], [.252, .11], [.222, .45], [.205, .78], [.196, .94], [.168, 1.08], [.186, 1.22], [.178, 1.33], [.11, 1.41], [.05, 1.46]]), 'robe'], [tour([[.075, 1.55], [.118, 1.47], [.172, 1.40], [.216, 1.30], [.222, 1.22], [.19, 1.21]]), 'voile'], [sph(.122, -.012, 1.575, 0, 1, 1.12, .96), 'voile'], [sph(.09, .052, 1.572, 0, .86, 1.16, .84), 'peau'], [sph(.02, .128, 1.562, 0, .9, 1.1, .8), 'peau'], [tube([[0, 1.33, -.185], [-.02, 1.08, -.26], [.10, .90, -.23]], .047), 'robe'], [sph(.042, .15, .87, -.21, 1.3, .8, .8), 'peau'], [new T.BoxGeometry(.20, .17, .07).translate(.10, .74, -.27), 'cuir'], [tube([[.02, .82, -.27], [.10, .92, -.25], [.18, .82, -.27]], .008), 'cuir']]);
    const bras = add([[tube([[0, 0, .01], [0, -.23, .06], [.03, -.40, .05]], .047), 'robe'], [sph(.040, .04, -.46, .05, .8, 1.35, .7), 'peau']], 1.33, .175), pied = [-1, 1].map(s => add([[sph(.055, .04, .045, 0, 1.9, .7, .85), 'peau'], [new T.BoxGeometry(.24, .018, .10).translate(.03, .012, 0), 'cuir']], 0, s * .085));
    G.visible = O.visible = false; scene.add(G); scO.add(O); return { G, O, bras, pied };
  }
  function passant(p) {
    World3.passe = p; if (!p) { if (gens) gens.G.visible = gens.O.visible = false; return; } if (!scene || naissance < 0) return; gens ||= personne(); const f = p.pas ? sin(p.pas * PI * 2) : 0, e = max(.001, p.ech ?? 1);
    for (const g of [gens.G, gens.O]) { g.visible = e > .02; g.position.set(p.x, (p.z || 0) + .02 + abs(f) * .018, -p.y); g.rotation.set(0, p.a, 0); g.scale.setScalar(e); } gens.l = (gens.l ?? p.leve) + (p.leve - (gens.l ?? p.leve)) * .12;
    for (const b of gens.bras) b.rotation.set(-gens.l * (2.35 + .16 * sin(time * 7)), 0, gens.l * .25 + f * .35); gens.pied.forEach((q, i) => q.forEach(b => { b.position.x = (i ? 1 : -1) * f * .15; b.position.y = max(0, (i ? 1 : -1) * f) * .03; }));
  }
  const setPin = (x, y) => { pin.visible = x != null; if (x != null) pin.position.set(x, .2, -y); };
  const wave = (x, y) => { U.uWC.value.set(x, -y); onde = 0; };

  // --- Caméra ---
  function setMode(m) { if (JSON.stringify(m) !== JSON.stringify(mode)) { if (m.k !== mode?.k) zf = 1; mode = m; manual = false; } }
  const recenter = () => { manual = false; zf = 1; }, zoom = f => { if (manual || !mode) goal.dist = borne(goal.dist * f, 7, 5200); else zf = borne(zf * f, 7 / (goal.dist / zf), 5200 / (goal.dist / zf)); };
  const proj = (x, h, z, o) => { const v = lab.set(x, h, z).project(cam); o[0] = (v.x + 1) / 2 * W; o[1] = (1 - v.y) / 2 * H; o[2] = v.z < 1 ? 1 : 0; return o; }, ecran = (x, y, o) => proj(x, 0, -y, o);
  const sol = (px, py) => { const v = new T.Vector3(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(cam).sub(cam.position); if (v.y > -.001) return null; const k = -cam.position.y / v.y, x = cam.position.x + v.x * k, z = cam.position.z + v.z * k; return abs(x) < 3300 && abs(z) < 2700 ? [x, -z] : null; };
  const suivie = () => { const t = mode && ['near', 'chase', 'show'].includes(mode.k) && Sim.T[mode.i]; if (!t) return []; const v = proj(t.x, 1 + (t.z || 0), -t.y, [0, 0, 0]); if (!v[2]) return []; const r = borne(3400 / cur.dist, 24, 90); return [[v[0] - r, v[1] - r, v[0] + r, v[1] + r]]; };
  const setFree = (x, y) => { off.x = x; off.y = y; };
  function resize() { W = innerWidth; H = innerHeight; cam.aspect = W / H; goal.fov = W < H ? 50 : 42; Rendu.taille(W, H); cam.updateProjectionMatrix(); }
  const calme = () => World3.calm ? 0 : 1;
  function vise(dt) {
    goal.fov = W < H ? 50 : 42; if (!mode || manual) return; const haut = W < H ? 1.45 : 1, m = mode, va = World3.allure || 1;
    if (m.k === 'fly') { const s = U.uSv.value, bas = s.y < .36, w = sin(time * .05) * calme(); goal.x = 60; goal.z = 120; goal.yaw = bas ? atan2(-s.x, -s.z) + (W < H ? w * .08 : .30 + w * .13) : 1.32 + w * .32; goal.dist = 1250 * haut; goal.pitch = bas ? (W < H ? .23 : U.uD.value > .5 ? .145 : .20) : .24; }
    if (m.k === 'vol') { if (m !== vise.m) { vise.m = m; goal.yaw += tourne(m.yaw - goal.yaw); } const l = hypot(m.x - cur.x, -m.y - cur.z); goal.x = m.x; goal.z = -m.y; goal.dist = max(m.dist * (haut > 1 ? 1.35 : 1), l * .55); goal.pitch = l > 500 ? max(m.pitch, .55) : m.pitch; goal.yaw += dt * .055 * calme(); } else vise.m = null;
    if (m.k === 'zoom') { if (m !== vise.z) { vise.z = m; vise.s = 0; } vise.s += dt; const u = min(1, vise.s / 7), s = u * u * (3 - 2 * u); const v = m.i != null && Sim.T[m.i]; goal.x = v ? v.x : m.x; goal.z = -(v ? v.y : m.y); goal.dist = m.de * Math.pow(m.a / m.de, s) * (haut > 1 ? 1.2 : 1); goal.pitch = .62 + (m.pitch - .62) * s; goal.yaw = m.yaw + vise.s * .05 * calme(); }
    if (m.k === 'home') { goal.x = m.x; goal.z = -m.y; goal.dist = 620 * haut; goal.pitch = .66; goal.yaw += dt * .02 * calme(); }
    if (m.k === 'city') { goal.x = 0; goal.z = -200; goal.dist = 4300; goal.pitch = .8; goal.yaw += dt * .02 * calme(); }
    if (m.k === 'route') { const [a, b, c, d] = m.box, f = min(1, m.f || 1); goal.x = (a + c) / 2; goal.z = -(b + d) / 2; goal.dist = max(480, hypot(c - a, d - b) * (W < H ? 2.5 : 1.65) / f); goal.pitch = .86; }
    if (m.k === 'show' || m.k === 'chase' || m.k === 'near') {
      const t = Sim.T[m.i], p = t.path; goal.x = t.x; goal.z = -t.y; if (m.k === 'show') { goal.dist = 11.5 * (W < H ? 1.25 : 1); goal.pitch = .19; goal.yaw += dt * .32 * calme(); }
      else { const la = 12 + (va - 1) * 24, a = p && !t.range ? Sim.at(p, t.d + la) : null, g = a && hypot(a.x - t.x, a.y - t.y) > 4 ? atan2(a.y - t.y, a.x - t.x) : t.a, y = -PI / 2 + t.a + tourne(g - t.a) * (va > 3 ? 1 : .55); goal.yaw += tourne(y - goal.yaw) * min(1, dt * (va > 3 ? .7 : 1.9));
        const pres = m.k === 'chase', r = p ? p.len - t.d : 0; goal.dist = (pres ? (m.p || 1) * 31 + max(0, va - 2.2) * 38 : borne(86 + r * .24, 95, 430)) * (haut > 1 ? 1.22 : 1); goal.pitch = pres ? .27 + min(.55, max(0, va - 2.2) * .075) : .50; if (pres) { const k = 7 + goal.dist * .06; goal.x += cos(g) * k; goal.z -= sin(g) * k; } }
    }
    const q = World3.passe; if (q && ['near', 'chase'].includes(m.k) && hypot(q.x - q.taxi.x, q.y - q.taxi.y) < 38) { goal.dist = 15 * haut; goal.pitch = .24; goal.x = q.x; goal.z = -q.y; goal.yaw += tourne(q.taxi.a + .75 - goal.yaw) * min(1, dt * 2); } // l'autre passager monte : on s'approche
    if (zf !== 1) { goal.dist = borne(goal.dist * zf, 7, 5200); if (['chase', 'show', 'near'].includes(m.k) && zf > 1) goal.pitch = min(1.2, goal.pitch + Math.log(zf) * .2); }
  }
  // --- Voitures : les taxis de l'appli, puis la circulation autour ---
  const hab = new Map(), NUL = [0, 0, 0]; let rt = { x: 1e9, z: 0, r: 0 };
  function voitures(vis) {
    const X = cam.position.x, Z = cam.position.z, e0 = 1 + (borne(cur.dist / 190, 1, 5.5) - 1), loin = doux(cur.dist, 60, 380), n = [16, 30, 46, 60][Rendu.niv], proche = []; let c = 0; Autos.debut();
    for (const t of Sim.T) {
      const v = vis(t); if (!v && (t.suspended || !t.online)) continue; const j = teinteT(t), e = e0 * (v === 2 && cur.dist > 300 ? 1.25 : 1), g = v === 2 ? .85 : .5, [a, b] = Autos.teinte(t); t.dd = (t.d0 == null || t.path !== t.p0 ? 0 : t.d - t.d0); t.d0 = t.d; t.p0 = t.path; const cl = t.path && t.path.virages?.find(r => r.d > t.d - 5 && r.d - t.d < 32); Autos.ajoute(t, e, a, b, v ? [j[0] * g, j[1] * g, j[2] * g] : null, cl ? (cl.s === 'l' ? -1 : 1) : t.range && t.job ? 1 : 0);
      const d = hypot(t.x - X, -t.y - Z); if (d < 190) proche.push([d, t, e]); if (v && loin > .02 && c < co.n) { co.A.setXYZW(c, t.x, (t.z || 0) + .6 * e, -t.y, (v === 2 ? 34 : 22) * max(1, cur.dist / 260)); co.B.setXYZW(c++, ...j, loin * (v === 2 ? 1 : .62)); }
    }
    co.g.instanceCount = c; co.A.needsUpdate = co.B.needsUpdate = true;
    if (cur.dist < 820) { Sim.trafic(cur.x, -cur.z, borne(cur.dist * 1.5, 170, 460), n); for (const t of Sim.A) { const [a, b] = Autos.teinte(t); t.dd = t.d0 == null ? 0 : borne(t.d - t.d0, 0, 5); t.d0 = t.d; Autos.ajoute(t, .55 + .45 * (t.op ?? 1), a, b, null, 0); } } else if (Sim.A.length) Sim.trafic(cur.x, -cur.z, 170, 0);
    Autos.fin(); const garde = new Set(proche.sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, t, e]) => { let g = hab.get(t.i); if (!g) { hab.set(t.i, g = Autos.habits(t)); g.rotation.order = 'YZX'; scene.add(g); if (t.car === 'moto') { g.O = new T.Group(); g.O.rotation.order = 'YZX'; scO.add(g.O); for (const p of [0, 1]) { const [a, b] = motard(p); g.add(a); g.O.add(b); if (p) g.pas = [a, b]; } } } if (g.O) { const f = Autos.modele('moto').R; g.pas.forEach(o => { o.visible = t.i === S.taxi && S.ph === 'ride' && !S.colis; }); g.children.concat(g.O.children).forEach(o => { if (!g.pas.includes(o)) o.visible = !!f; }); g.O.visible = true; g.O.position.set(t.x, t.z || 0, -t.y); g.O.rotation.set(0, t.a, t.pente || 0); g.O.scale.setScalar(e); } g.visible = true; g.position.set(t.x, t.z || 0, -t.y); g.rotation.set(0, t.a, t.pente || 0); g.scale.setScalar(e); return t.i; })); hab.forEach((g, i) => { if (!garde.has(i)) { g.visible = false; if (g.O) g.O.visible = false; } });
  }
  // Un vrai modèle vient d'arriver : on refait la plaque, l'enseigne et les photos de ces voitures
  function arrive(k) { hab.forEach((g, i) => { const t = Sim.T.find(t => t.i === i); if (!t || t.car === k) { scene.remove(g); if (g.O) scO.remove(g.O); Autos.oublie(g); hab.delete(i); } }); for (const c in photos) if (c.split('-').includes(k)) delete photos[c]; if (typeof up === 'function' && S.ready) up(); }
  const recolor = t => { const g = hab.get(t.i); if (g) { scene.remove(g); if (g.O) scO.remove(g.O); Autos.oublie(g); hab.delete(t.i); } };

  // --- Qualité : elle s'adapte à la machine, image après image ---
  const q = { n: 0, s: 0, av: 0, bon: 0, haut: 3, baisse: 0 }, depart = () => { const f = localStorage.qualite; if (f) { q.fixe = true; return +f; } const tel = matchMedia('(pointer:coarse)').matches, m = navigator.deviceMemory || 8; q.haut = tel ? 2 : 3; const x = Rendu.R.getContext(), i = x.getExtension('WEBGL_debug_renderer_info'), puce = i ? String(x.getParameter(i.UNMASKED_RENDERER_WEBGL)) : '', integree = /intel(?!.*arc)|radeon\(tm\) graphics|radeon graphics|vega \d+ graphics|adreno|mali/i.test(puce); if (integree) q.haut = 2; return tel ? (m >= 6 ? 2 : 1) : m <= 4 ? 1 : q.haut; };
  const niveau = n => { q.n = q.s = 0; Rendu.qualite(n); rt.r = 0; };
  function mesure() {
    const t = performance.now(), d = t - q.av, c = World3.cible || 16; q.av = t; Rendu.eco = !!World3.cible && !q.fixe; if (q.fixe || d > 260 || c > 40 || document.hidden) return; q.s += d / c / (c < 20 ? 1.8 : 1.35); if (++q.n < 40) return; const a = q.s / q.n; q.n = q.s = 0; const n = Rendu.niv;
    if (a > 1 && n > 0) { niveau(n - 1); q.baisse++; }
  }
  const quality = () => { if (Rendu.niv < 1) return false; if (!q.fixe) niveau(Rendu.niv - 1); return true; };

  function frame(dt, vis) {
    if (naissance < 0) return; mesure(); time += dt; U.uT.value = time; soleil(dt); change(dt); vise(dt);
    const colle = mode && ['show', 'chase', 'near'].includes(mode.k) && !manual, va = World3.allure || 1, k = 1 - exp(-dt * (colle ? 2.6 : mode && mode.k === 'vol' && !manual ? 1.15 : 2.1)), kp = colle && cur.dist < goal.dist * 3 ? 1 - exp(-dt * (5 + va * 1.6)) : k;
    cur.x += (goal.x - cur.x) * kp; cur.z += (goal.z - cur.z) * kp; cur.dist *= Math.pow(goal.dist / cur.dist, k); cur.pitch += (goal.pitch - cur.pitch) * k; cur.fov += (goal.fov - cur.fov) * k; cur.yaw += (goal.yaw - cur.yaw) * min(1, k * 1.5); off.cx += (off.x - off.cx) * k; off.cy += (off.y - off.cy) * k;
    const t = colle && Sim.T[mode.i], cp = cos(cur.pitch); cur.h += ((t ? t.z || 0 : 0) - cur.h) * kp; const ty = (cur.dist < 60 ? .75 + max(0, cur.dist - 14) * .03 : 2.2) + cur.h;
    cam.fov = cur.fov; cam.position.set(cur.x + sin(cur.yaw) * cp * cur.dist, ty + sin(cur.pitch) * cur.dist, cur.z + cos(cur.yaw) * cp * cur.dist); cam.near = max(.35, cur.dist * .02); cam.lookAt(cur.x, ty, cur.z); cam.setViewOffset(W, H, -off.cx, -off.cy, W, H); cam.updateMatrixWorld(); ciel.position.copy(cam.position);
    suivi += ((colle || mode?.k === 'route' && 0 ? 1 : 0) - suivi) * k; U.uTr.value = suivi * doux(700 - cur.dist, 0, 350); U.uFocus.value.set(t ? t.x : cur.x, t ? -t.y : cur.z); U.uCam.value.copy(cam.position); U.uMoi.value.set(HERE.x, -HERE.y); U.uFog.value = (1 - .42 * U.uD.value * (1 - lum.nu) + .75 * lum.pl) / max(4200, cur.dist * 2.1);
    if (naissance < 1) { naissance = min(1, naissance + dt / 3.4); const n = naissance; U.uMt.value = n < 1 ? 260 + 7400 * n * n : 1e5; }
    if (onde >= 0 && st.t < 0) { onde += dt; U.uWave.value = (onde % 2.4) * 620; if (onde > 4.7) { onde = -1; U.uWave.value = -1; } }
    if (pin.visible) { pin.scale.setScalar(borne(cur.dist / 230, .42, 9)); pin.gem.rotation.y = time * 1.5; pin.gem.position.y = 13 + sin(time * 2.2) * .8; }
    if (rub.visible) { const u = rub.u; u.wd.value = max(1.15, cur.dist / 175); u.g.value = min(1.001, u.g.value + dt * .8); }
    virage(dt); voitures(vis); Ville.verres(t ? t.x : cur.x, t ? -t.y : cur.z, cam.position.x, cam.position.z); const ra = borne(110 + cur.dist, 120, 420); if (hypot(rt.x - cur.x, rt.z - cur.z) > ra * .08 || abs(rt.r - ra) > ra * .12) { rt = { x: cur.x, z: cur.z, r: ra }; Ville.range(cur.x, cur.z, ra); }
    const intro = document.body.classList.contains('intro'); const dl = saut ? 1 : dt; saut = false; labels.draw(dl, cur.dist, cur.dist > 150 || manual, W, H, (l, o) => { const v = lab.set(l.x, l.v === 0 ? 60 : min(34, cur.dist * .03), -l.y), d = v.distanceTo(cam.position); v.project(cam); o[0] = (v.x + 1) / 2 * W; o[1] = (1 - v.y) / 2 * H; o[2] = v.z < 1 && abs(v.x) < 1.05 && abs(v.y) < 1 && d < 5200 && (!intro || v.x > .22) ? min(1, (5400 - d) / 1800) : 0; }, suivie());
    rues.draw(dl, cur.dist, cur.pitch > .16, W, H, (x, y, o) => { const v = lab.set(x, .6, -y), d = v.distanceTo(cam.position); v.project(cam); o[0] = (v.x + 1) / 2 * W; o[1] = (1 - v.y) / 2 * H; o[2] = v.z < 1 ? d : 0; }, cur.x, -cur.z, labels.boxes, cur.dist < 260 ? 1 : 0);
    Rendu.image(scene, cam, scO, cur.x, cur.z, borne(cur.dist * 1.15, 60, 900));
  }
  const progress = d => { rub.u.d.value = d; };
  function controls(c) {
    const P = new Map(); let moved = 0, last = null, appui = 0;
    const pan = (dx, dy) => { const k = goal.dist / H * 1.1, s = sin(cur.yaw), q = cos(cur.yaw); goal.x = borne(goal.x + (-dx * q - dy * s) * k, -2900, 2900); goal.z = borne(goal.z + (dx * s - dy * q) * k, -2200, 2200); };
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = null; clearTimeout(appui); const { clientX: x, clientY: y } = e; if (P.size === 1 && e.button === 0) appui = setTimeout(() => { if (P.size !== 1 || moved > 8) return; const s = sol(x, y); if (s && onTap(...s, true)) moved = 99; }, 560); });
    c.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId), dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += abs(dx) + abs(dy); if (moved < 6) return; manual = true;
      if (P.size === 1) { if (e.buttons === 2 || e.shiftKey || goal.dist < 60) { goal.yaw -= dx * .006; goal.pitch = borne(goal.pitch + dy * .004, .07, 1.45); } else pan(dx, dy); }
      else { const [a, b] = [...P.values()], d = hypot(a[0] - b[0], a[1] - b[1]), an = atan2(a[1] - b[1], a[0] - b[0]); if (last) { goal.dist = borne(goal.dist * last[0] / d, 7, 5200); goal.yaw += tourne(an - last[1]); } last = [d, an]; }
    });
    const up = e => { clearTimeout(appui); if (!P.has(e.pointerId)) return; P.delete(e.pointerId); last = null; if (moved < 6 && e.type === 'pointerup') { const s = sol(e.clientX, e.clientY); if (s && onTap(...s, false)) return; let b = null, bd = 42; for (const t of Sim.T) { if (!visible(t)) continue; const p = proj(t.x, .8 + (t.z || 0), -t.y, [0, 0, 0]); if (!p[2]) continue; const d = hypot(p[0] - e.clientX, p[1] - e.clientY); if (d < bd) { bd = d; b = t; } } if (b) onPick(b); } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('wheel', e => { e.preventDefault(); zoom(exp(e.deltaY * .0011)); }, { passive: false });
  }
  // --- Photo d'une voiture, prise en studio ---
  const photos = {}; let stu;
  function shot(t, v = 0) {
    const cle = [t.i, v, t.mode, t.car, t.col, t.kind].join('-'); if (photos[cle]) return photos[cle]; if (!scene) return '';
    stu ||= (() => { const s = new T.Scene(), f = new T.Mesh(new T.CircleGeometry(60, 48).rotateX(-PI / 2), mat(Ville.PLAT, 'uniform vec3 co,om;varying vec3 w;void main(){float r=length(w.xz),k=exp(-pow(length(max(abs(w.xz)-om.xy,0.))*om.z,1.2)),D=distance(w,cameraPosition);vec3 c=mix(co*(.42+.9*exp(-r*r*.020)),uHz*.9,smoothstep(9.,34.,r));gl_FragColor=vec4(c*(1.-.86*k),1.);}', { u: { co: { value: new T.Vector3() }, om: { value: new T.Vector3() } } })); s.add(f); const m = new T.Mesh(new T.SphereGeometry(80, 24, 16), mat(Ville.PLAT, 'varying vec3 w;void main(){gl_FragColor=vec4(ciel(normalize(w)),1.);}', { p: { side: T.BackSide } })); s.add(m); return { s, f, c: new T.PerspectiveCamera(30, 1.6, .1, 200) }; })();
    const C = [[.030, .165, .115], [.34, .115, .035], [.030, .105, .130]][v % 3], CL = ['uHz', 'uWm', 'uMi', 'uUp', 'uSunC', 'uAmb', 'uSol', 'uSun'], av = CL.map(k => U[k].value.toArray()), no = ['uN', 'uD', 'uMo', 'uPl', 'uNu', 'uRe', 'uFog', 'uT'].map(k => [k, U[k].value]), om = U.uOm.value.clone(), set = (k, a, m = 1) => U[k].value.set(a[0] * m, a[1] * m, a[2] * m);
    set('uHz', C, 1.6); set('uWm', C, 2.2); set('uMi', C, .9); set('uUp', [1.5, 1.5, 1.45]); set('uSunC', [2.6, 2.4, 2.1]); set('uAmb', [.62, .66, .70]); set('uSol', C, 1.2); U.uSun.value.set(.45, .62, .64).normalize(); no.forEach(([k]) => { U[k].value = k === 'uD' ? 1 : k === 'uFog' ? 1e-6 : 0; }); U.uOm.value.makeTranslation(9, 0, 0);
    const g = new T.Group(), a = Autos.seule(t), h = Autos.habits(t), pm = t.car === 'moto' ? .62 : 1; g.add(a, h); if (pm < 1) h.add(motard(0)[0]); stu.s.add(g); stu.f.material.uniforms.co.value.set(...C).multiplyScalar(1.5); stu.f.material.uniforms.om.value.set(...(pm < 1 ? [.70, .10, 3.2] : [1.9, .72, 1.5])); stu.c.position.set(...[[6.7, 1.75, 5.3], [-6.9, 1.7, 5], [.8, 1.35, 8.6], [-7.6, 1.1, .01], [7.6, 1.1, .01]][v]).multiplyScalar(pm); stu.c.lookAt(0, .74, 0); stu.c.updateMatrixWorld(); const cv = Rendu.photo(stu.s, stu.c, 640, 400, .72);
    stu.s.remove(g); Autos.oublie(h); a.geometry.dispose(); CL.forEach((k, i) => U[k].value.fromArray(av[i])); no.forEach(([k, x]) => { U[k].value = x; }); U.uOm.value.copy(om); return photos[cle] = cv.toDataURL('image/jpeg', .88);
  }
  return { jour, pluie, nuages, style, get style2() { return st.on ? 'futur' : 'sat'; }, labels: on => { labels.show(on); rues.show(on); }, init, frame, setRoute, setPin, passant, wave, setMode, setFree, recenter, progress, quality, niveau, shot, recolor, pick: f => { onPick = f; }, tap: f => { onTap = f; }, zoom, ecran, sol, allure: 1, get manual() { return manual; }, _cur: cur, _goal: goal, get info() { return Rendu.R.info.render; },
    jump: () => { saut = true; vise(0); Object.assign(cur, goal, { h: cur.h }); off.cx = off.x; off.cy = off.y; if (st.t >= 0) change(9); rub.u.g.value = 1.001; if (lum.but) { lum.a = lum.but.alt; lum.pl = lum.plB; U.uPl.value = lum.pl; lum.v = { ...lum.but }; Rendu.lumiere(lum.v); } if (naissance >= 0) { naissance = 1; U.uMt.value = 1e5; } } };
})();
