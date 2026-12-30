// Rendu 3D : lumière du ciel, ombres douces, reflets sur la chaussée et l'eau, halo des lumières et développement de l'image.
const Rendu = (() => {
  const T = THREE, v3 = (x = 0, y = 0, z = 0) => ({ value: new T.Vector3(x, y, z) }), n1 = v => ({ value: v }), un = c => { const t = new T.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; };
  const U = {
    uT: n1(0), uHz: v3(), uWm: v3(), uMi: v3(), uUp: v3(), uSun: v3(0, 1, 0), uSunC: v3(), uAmb: v3(), uSol: v3(), uDir: { value: new T.Vector2(1, 0) }, uN: n1(0), uD: n1(1), uFa: n1(1), uFb: n1(1), uFc: { value: new T.Vector3(0, 0, 1e5) }, uPl: n1(0), uNu: n1(0), uSv: v3(0, .2, 1), uGr: v3(.4, .45, .48), uMo: n1(0), uSt: n1(0), uPh: n1(.5), uFog: n1(1 / 5200),
    tPl: n1(un([0, 0, 0, 0])), tSol: n1(un([128, 104, 78, 255])), tLoin: n1(un([128, 104, 78, 255])), tLune: n1(un([200, 200, 200, 255])), uSa: n1(0), tOm: n1(null), uOm: { value: new T.Matrix4() }, uOmR: { value: new T.Vector3(1, .0004, 0) }, tRe: n1(un([0, 0, 0, 0])), tBr: n1(null), uRm: { value: new T.Matrix4() }, uRe: n1(0),
    uFocus: { value: new T.Vector2() }, uCam: { value: new T.Vector3() }, uTr: n1(0), uMt: n1(1e5), uMoi: { value: new T.Vector2() }, uWave: n1(-1), uWC: { value: new T.Vector2() },
  };
  const LIB = `precision highp sampler2DShadow;
    uniform vec3 uHz,uWm,uMi,uUp,uSun,uSv,uSunC,uAmb,uSol,uGr,uFc;uniform vec2 uDir,uMoi,uWC;uniform float uT,uN,uD,uFa,uFb,uPl,uNu,uMo,uFog,uSa,uRe,uWave;uniform sampler2D tPl,tSol,tLoin,tRe;uniform sampler2DShadow tOm;uniform mat4 uOm,uRm;uniform vec3 uOmR;
    float futur(vec2 p){return mix(uFb,uFa,smoothstep(uFc.z+70.,uFc.z-70.,distance(p,uFc.xy)));}
    #define uF futur(w.xz)
    float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    uniform sampler2D tBr;float br(vec2 p){return texture2D(tBr,p/64.).g;}
    float fb(vec2 p){return texture2D(tBr,p/64.).r;}
    float lu(vec3 c){return dot(c,vec3(.25,.6,.15));}
    vec3 ciel(vec3 d){float y=max(0.,d.y),w=pow(max(0.,dot(normalize(d.xz+1e-5),uDir)),mix(2.,9.,uD));vec3 c=mix(mix(uHz,uWm,w*.8),mix(uMi,uWm*.4+uMi*.4,w*.5*(1.-uD)),smoothstep(0.,.24,y));c=mix(c,uUp,smoothstep(.10,.68,y));c=mix(c,uGr*(1.02+.42*y),uNu*uNu*.72);c=mix(c,uGr*(.72+.5*y),uPl*.93);return mix(c,uSol*.9+uHz*.12,smoothstep(.01,-.12,d.y));}
    vec3 air(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v),f=1.-exp(-pow(d*uFog,1.55)*exp(-max(0.,w.y)*.004));v/=d;return mix(c,ciel(vec3(v.x,.012,v.z)),f*.96);}
    vec4 plan(vec2 p){return texture2D(tPl,vec2(p.x+2900.,p.y+2150.)/vec2(5800.,4300.));}
    float ombre(vec3 w,vec3 n){vec4 q=uOm*vec4(w+n*uOmR.x,1.);vec3 p=q.xyz*.5+.5;float b=max(abs(q.x),abs(q.y));if(b>.995||p.z>1.)return 1.;float a=h1(gl_FragCoord.xy)*6.283,s=0.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
      for(int i=0;i<10;i++){float k=float(i),l=sqrt((k+.5)/10.),t=k*2.39996;s+=textureLod(tOm,vec3(p.xy+r*vec2(cos(t),sin(t))*l*uOmR.y,p.z-.0006),0.);}return mix(s*.1,1.,smoothstep(.8,.99,b));}
    vec3 reflet(vec3 w,vec3 n,float r){vec3 v=normalize(w-cameraPosition),d=reflect(v,normalize(vec3(n.x,1.,n.z)));vec3 c=ciel(vec3(d.x,abs(d.y),d.z));if(uRe>0.){vec4 q=uRm*vec4(w,1.);vec2 u=q.xy/q.w*.5+.5+n.xz*vec2(.09,.05);c=mix(c,textureLod(tRe,u,r).rgb,uRe);}return c;}
    // sol réel : image satellite de Niamey, puis grain de latérite quand on approche
    vec3 terre(vec2 p,float D){vec2 u=vec2(p.x+3300.,2550.-p.y)/vec2(6600.,5100.),e=min(u,1.-u)*vec2(6600.,5100.);vec3 a=mix(texture2D(tLoin,vec2(p.x+6800.,6800.-p.y)/13600.).rgb,texture2D(tSol,u).rgb,smoothstep(0.,220.,min(e.x,e.y)));a=mix(vec3(lu(a)),a,1.12)*(1.-.30*uPl);
      float k=smoothstep(1500.,160.,D);if(k<=0.)return a;vec3 b=texture2D(tSol,u,3.6).rgb;float n=fb(p*.055),g=fb(p*.8),f=br(p*5.3)*.6+br(p*13.)*.4,m=lu(b)/.20;
      vec3 l=mix(vec3(.265,.165,.096),vec3(.36,.262,.172),n)*clamp(m,.75,1.3);b=mix(b,l,.62);b*=.74+.38*g+.22*(f-.4)*smoothstep(420.,60.,D);b=mix(b,vec3(.12,.125,.055)*(.7+.6*f),smoothstep(.60,.74,fb(p*.13+31.))*smoothstep(.35,.7,g)*.55);return mix(a,b*(1.-.30*uPl),k*.9);}
    vec3 jourN(vec3 al,vec3 n,float o,float ao){return al*(uSunC*max(0.,dot(n,uSun))*o+mix(uSol,uAmb,n.y*.5+.5)*ao);}`;
  const mat = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: vs, fragmentShader: LIB + fs, ...(o.p || {}) });

  // Couleurs du ciel et de la lumière, selon la hauteur du soleil (valeurs linéaires)
  const NUIT = { D: 0, N: 1, hz: [.034, .056, .098], wm: [.060, .062, .090], mi: [.010, .021, .052], up: [.0025, .006, .020], s: [.30, .40, .58], a: [.060, .084, .140], g: [.016, .018, .024], n: [.030, .036, .048], st: 1, ex: 1.35 },
    SOIR = { D: 0, N: .85, hz: [.40, .165, .13], wm: [1.75, .60, .20], mi: [.115, .10, .20], up: [.020, .034, .10], s: [2.15, 1.05, .50], a: [.235, .27, .42], g: [.105, .08, .075], n: [.15, .135, .15], st: .45, ex: 1.05 },
    MATIN = { D: .6, N: .12, hz: [.78, .60, .44], wm: [1.25, .80, .46], mi: [.27, .40, .58], up: [.07, .16, .37], s: [2.9, 2.05, 1.25], a: [.40, .49, .66], g: [.26, .19, .13], n: [.40, .42, .44], st: 0, ex: .76 },
    JOUR = { D: 1, N: 0, hz: [.30, .62, 1.22], wm: [.98, 1.02, 1.08], mi: [.045, .245, 1.02], up: [.012, .095, .56], s: [3.95, 3.35, 2.45], a: [.275, .395, .62], g: [.28, .21, .14], n: [.50, .54, .57], st: 0, ex: .60 };
  let expo = 1, doux = 1, eblouit = 0;
  function lumiere(v) {
    const f = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))), a = v.alt, [A, B, k] = a < 0 ? [NUIT, SOIR, f(-11, -1, a)] : a < 12 ? [SOIR, MATIN, f(2.5, 9, a)] : [MATIN, JOUR, f(12, 28, a)], m = (x, y) => x + (y - x) * k, set = (u, q) => U[u].value.set(...A[q].map((x, i) => m(x, B[q][i])));
    set('uHz', 'hz'); set('uWm', 'wm'); set('uMi', 'mi'); set('uUp', 'up'); set('uSunC', 's'); set('uAmb', 'a'); set('uSol', 'g'); set('uGr', 'n'); U.uD.value = m(A.D, B.D); U.uN.value = m(A.N, B.N); U.uSt.value = m(A.st, B.st); expo = m(A.ex, B.ex);
    const n = a < -7, e = v.am && !n ? 1 : -1, el = n ? 34 : Math.max(-1.5, a < 15 ? 1.6 + a * .85 : Math.min(62, a)); U.uMo.value = n ? 1 : 0; const az = n ? -.62 : .30, y = Math.sin(el * Math.PI / 180), h = Math.cos(el * Math.PI / 180), l = Math.hypot(1, az);
    U.uSun.value.set(e / l * h, y, az / l * h); U.uDir.value.set(e, az).normalize();
    // le soleil dessiné reste bas sur l'horizon, pour qu'on le voie en roulant ; sa lumière, elle, vient de sa vraie hauteur et un peu de côté
    { const b = (n ? el : Math.min(el, 9.5)) * Math.PI / 180, q = Math.cos(b); U.uSv.value.set(e / l * q, Math.sin(b), az / l * q); if (!n && a > 12) { const r = Math.min(1, (a - 12) / 16) * .62, c = Math.cos(r), i = Math.sin(r), s = U.uSun.value, x = s.x; s.x = x * c - s.z * i; s.z = x * i + s.z * c; } } if (!n && a < 1) U.uSunC.value.multiplyScalar(f(-4, 1, a)); U.uPh.value = Heure.lune(); const p = U.uPl.value; U.uSunC.value.multiplyScalar(1 - .86 * p); U.uAmb.value.multiplyScalar(1 + .10 * p).lerp(U.uGr.value, .35 * p); U.uSt.value *= 1 - p; expo *= 1 + .16 * p;
    const g = f(.30, 1, U.uNu.value) * (1 - p); U.uSunC.value.multiplyScalar(1 - .80 * g); U.uAmb.value.lerp(U.uGr.value, .62 * g).multiplyScalar(1 + .22 * g * (1 - U.uN.value)); expo *= 1 + .12 * g; doux = 1 + 3.2 * g; eblouit = n ? 0 : (1 - p) * (1 - f(.35, .8, U.uNu.value)) * f(-1.5, 2, a) * (.55 + .45 * U.uD.value);
  }

  // --- Cibles et passes ---
  let eco = false, tour = 0, R, W = 1, H = 1, pr = 1, niv = 3, hdr, re, om, bl = [], plein, camP, scP, S = {}; const camO = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000), camR = new T.PerspectiveCamera(), dirO = new T.Vector3();
  const passe = (fs, u) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + fs });
  function init(canvas) {
    R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.info.autoReset = false;
    if (!R.extensions.get('EXT_color_buffer_float') && !R.extensions.get('EXT_color_buffer_half_float')) throw Error('HDR');
    plein = new T.Mesh(new T.PlaneGeometry(2, 2)); plein.frustumCulled = false; scP = new T.Scene(); scP.add(plein); camP = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); camR.matrixAutoUpdate = camR.matrixWorldAutoUpdate = false; camR.layers.set(1);
    S.bas = passe('uniform sampler2D t;uniform vec2 px;uniform float s;vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(30.));return s>0.?c/(1.+max(c.r,max(c.g,c.b))*.35):c;}void main(){vec3 a=g(vec2(0)),b=g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)),c=g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)),d=g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2));vec3 r=a*.125+b*.125+c*.0625+d*.03125;if(s>0.){float l=max(r.r,max(r.g,r.b));r*=max(0.,l-s)/(l+.6);}gl_FragColor=vec4(r,1.);}', { t: n1(null), px: { value: new T.Vector2() }, s: n1(0) });
    S.haut = passe('uniform sampler2D t;uniform vec2 px;uniform float k;vec3 g(float x,float y){return texture2D(t,u+vec2(x,y)*px).rgb;}void main(){gl_FragColor=vec4((g(0.,0.)*4.+(g(1.,0.)+g(-1.,0.)+g(0.,1.)+g(0.,-1.))*2.+g(1.,1.)+g(-1.,1.)+g(1.,-1.)+g(-1.,-1.))/16.*k,1.);}', { t: n1(null), px: { value: new T.Vector2() }, k: n1(1) }); S.haut.blending = T.AdditiveBlending; S.haut.transparent = true;
    S.fin = passe(`uniform sampler2D t,b;uniform float e,k,T,vg;uniform vec2 rs;uniform vec4 so;uniform vec3 sc;float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*k;
      if(so.z>.002){vec2 A=vec2(rs.x/rs.y,1.),v=(u-so.xy)*A,l=clamp(so.xy,.004,.996);float r=length(v),a=atan(v.y,v.x),vu=so.z*mix(1.,smoothstep(1.2,7.,dot(texture2D(b,l).rgb,vec3(.25,.6,.15))),so.w);
        float ra=pow(.5+.5*sin(a*7.+1.3),7.)*.55+pow(.5+.5*sin(a*11.-.7),13.)*.5+pow(abs(cos(a*2.+.4)),90.)*.9;c+=sc*vu*(exp(-r*2.1)*.075+exp(-r*7.)*.20+ra*(exp(-r*6.5)*.34+exp(-r*2.6)*.045));
        vec2 g=(.5-u)*A;for(int i=0;i<3;i++){float m=i==0?.42:i==1?.80:1.32,R=i==0?.055:i==1?.030:.105;vec2 z=(so.xy-.5)*A*-m;float d=length((u-.5)*A-z);c+=(i==1?vec3(.5,1.,.75):i==0?vec3(1.,.75,.4):vec3(.45,.7,1.))*sc.r*vu*smoothstep(R,R*.86,d)*(.35+.65*smoothstep(R*.4,R,d))*.013;}}
      vec2 q=(u-.5)*vec2(rs.x/rs.y*.8,1.);c*=e*1.55*mix(1.,smoothstep(1.15,.25,length(q)),vg);c=aces(c);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(T)*61.)-.5)/150.,1.);}`, { t: n1(null), b: n1(null), e: n1(1), k: n1(.16), T: n1(0), vg: n1(.32), rs: { value: new T.Vector2() }, so: { value: new T.Vector4() }, sc: U.uSunC });
    const b = new T.WebGLRenderTarget(1024, 1024, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 });
    plein.material = passe('float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h(a),h(vec2(b.x,a.y)),f.x),mix(h(vec2(a.x,b.y)),h(b),f.x),f.y);}void main(){vec2 p=u*64.;float a=n(p,64.);gl_FragColor=vec4(a*.5+n(p*2.+.5,128.)*.27+n(p*4.+.3,256.)*.15+n(p*8.+.7,512.)*.08,a,n(p*4.,256.),1.);}', {}); R.setRenderTarget(b); R.render(scP, camP); U.tBr.value = b.texture; R.setRenderTarget(null);
    ombres(2048); return R;
  }
  function ombres(n) { om?.dispose(); om = new T.WebGLRenderTarget(n, n, { depthTexture: new T.DepthTexture(n, n, T.UnsignedIntType), generateMipmaps: false }); om.depthTexture.compareFunction = T.LessEqualCompare; om.depthTexture.minFilter = om.depthTexture.magFilter = T.LinearFilter; U.tOm.value = om.depthTexture; R.setRenderTarget(om); R.clear(); R.setRenderTarget(null); } // vidée tout de suite : sans ombres (petite machine), les matériaux la lisent quand même
  function cibles() {
    [hdr, re, ...bl].forEach(t => t?.dispose()); const w = Math.max(2, Math.round(W * pr)), h = Math.max(2, Math.round(H * pr)); hdr = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: niv > 0 ? 4 : 2 });
    re = new T.WebGLRenderTarget(w >> 1, h >> 1, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); bl = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 6 && b > 6; i++, a >>= 1, b >>= 1) bl.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); S.fin.uniforms.rs.value.set(W, H);
  }
  function taille(w, h) { W = w; H = h; pr = Math.min(devicePixelRatio || 1, [.8, 1, 1.25, 1.5][niv] * (Math.min(w, h) < 600 ? 4 / 3 : 1)); R.setPixelRatio(pr); R.setSize(W, H, false); cibles(); }
  const qualite = n => { if (n === niv) return; const o = niv; niv = n; if ((n < 2) !== (o < 2)) ombres(n < 2 ? 1024 : 2048); taille(W, H); };
  // Où est le soleil à l'écran : z = force de l'éblouissement, w = 1 s'il peut être caché par un immeuble (il est dans l'image)
  const sv = new T.Vector3(), vd = new T.Vector3();
  function eblouir(cam, o) {
    const d = cam.getWorldDirection(vd).dot(U.uSv.value); if (eblouit < .01 || d < .15) return o.set(.5, 1, 0, 0); sv.copy(U.uSv.value).multiplyScalar(8000).add(cam.position).project(cam); const x = (sv.x + 1) / 2, y = (sv.y + 1) / 2, h = Math.max(0, -x, x - 1, -y, y - 1);
    o.set(x, y, eblouit * Math.min(1, (d - .15) / .35) * Math.exp(-h * 3.2), niv > 0 ? Math.max(0, 1 - h * 40) : 0);
  }
  const X = new T.Matrix4().makeScale(-1, 1, 1), Y = new T.Matrix4().makeScale(1, -1, 1);
  function image(sc, cam, sO, x, z, r) {
    R.info.reset(); const s = U.uSun.value, pair = !eco || ++tour % 2 === 0, impair = !eco || !pair || U.tRe.value !== re.texture; if (niv > 0 && !pair && r > 230) { } else if (niv > 0) { // ombres : une vue depuis le soleil, calée sur les pixels pour ne pas trembler
      const e = Math.max(.26, s.y), h = Math.sqrt(1 - e * e), l = Math.hypot(s.x, s.z) || 1; dirO.set(s.x / l * h, e, s.z / l * h); camO.left = camO.bottom = -r; camO.right = camO.top = r; camO.up.set(0, 1, 0); camO.position.set(x, 0, z).addScaledVector(dirO, 1500); camO.near = 1500 - r * 2.2 - 60; camO.far = 1500 + r * 2.2 + 60; camO.lookAt(x, 0, z); camO.updateMatrixWorld(); const n = om.width, p = 2 * r / n, q = new T.Vector3(0, 0, 0).applyMatrix4(camO.matrixWorldInverse); camO.left -= (q.x % p); camO.right -= (q.x % p); camO.top -= (q.y % p); camO.bottom -= (q.y % p); camO.left += 0; camO.updateProjectionMatrix();
      U.uOm.value.multiplyMatrices(camO.projectionMatrix, camO.matrixWorldInverse); U.uOmR.value.set(Math.max(.04, p * 1.6), Math.max(1.6 / n, Math.min(5 / n, .55 / (2 * r))) * doux, 0); R.setRenderTarget(om); R.clear(); R.render(sO, camO);
    } else U.uOm.value.makeTranslation(9, 0, 0);
    if (niv > 2 && !impair) { U.uRe.value = 1; } else if (niv > 2) { // reflet : la ville vue à l'envers sous le sol
      camR.projectionMatrix.multiplyMatrices(X, cam.projectionMatrix); camR.projectionMatrixInverse.copy(camR.projectionMatrix).invert(); camR.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse, Y); camR.matrixWorld.copy(camR.matrixWorldInverse).invert(); U.uRm.value.multiplyMatrices(camR.projectionMatrix, camR.matrixWorldInverse); U.uRe.value = 0; U.tRe.value = null; R.setRenderTarget(re); R.clear(); R.render(sc, camR); U.tRe.value = re.texture; U.uRe.value = 1;
    } else U.uRe.value = 0;
    R.setRenderTarget(hdr); R.clear(); R.render(sc, cam); const go = (m, t) => { plein.material = m; R.setRenderTarget(t); R.render(scP, camP); };
    let q = hdr.texture, a = hdr.width, b = hdr.height; if (niv > 0) { bl.forEach((t, i) => { S.bas.uniforms.t.value = q; S.bas.uniforms.px.value.set(1 / a, 1 / b); S.bas.uniforms.s.value = i ? 0 : .72; go(S.bas, t); q = t.texture; a = t.width; b = t.height; }); for (let i = bl.length - 1; i > 0; i--) { S.haut.uniforms.t.value = bl[i].texture; S.haut.uniforms.px.value.set(1 / bl[i].width, 1 / bl[i].height); S.haut.uniforms.k.value = 1.1; go(S.haut, bl[i - 1]); } }
    const f = S.fin.uniforms; f.t.value = hdr.texture; f.b.value = niv > 0 ? bl[0].texture : null; f.k.value = niv > 0 ? .30 * (1 - U.uD.value * .55) : 0; f.e.value = expo; f.T.value = U.uT.value; eblouir(cam, f.so.value); go(S.fin, null);
  }
  // Photo à part, avec le même développement que la carte
  function photo(sc, cam, w, h, ex) {
    const a = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }), b = new T.WebGLRenderTarget(w, h, { depthBuffer: false }), f = S.fin.uniforms, g = [f.t.value, f.b.value, f.k.value, f.e.value, f.vg.value], px = new Uint8Array(w * h * 4); R.setRenderTarget(a); R.clear(); R.render(sc, cam); f.t.value = a.texture; f.b.value = null; f.k.value = 0; f.e.value = ex; f.vg.value = .25; plein.material = S.fin; R.setRenderTarget(b); R.render(scP, camP); R.readRenderTargetPixels(b, 0, 0, w, h, px); R.setRenderTarget(null); [f.t.value, f.b.value, f.k.value, f.e.value, f.vg.value] = g; a.dispose(); b.dispose();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return c;
  }
  return { U, LIB, mat, init, photo, taille, lumiere, image, qualite, get niv() { return niv; }, set eco(v) { eco = v; }, get R() { return R; }, passe, dirO, go(m, t) { plein.material = m; R.setRenderTarget(t); R.render(scP, camP); }, set expo(v) { expo = v; } };
})();
