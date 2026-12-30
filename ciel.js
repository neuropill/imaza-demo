// Le temps qu'il fait à Niamey. La maquette n'a pas le droit d'appeler un service météo : elle embarque la vraie prévision
// (MET Norway, un point toutes les 6 heures), puis le temps habituel du mois. Dans l'appli, seule la fonction « prevu » change.
const Meteo = (() => {
  // [température, ciel] à partir de t0 ; ciel : 0 dégagé, 1 quelques nuages, 2 nuageux, 3 couvert, 4 pluie
  const P = { t0: Date.UTC(2026, 11, 26), pas: 6 * 36e5, v: [[23.1, 1], [19.3, 2], [31.4, 1], [29.3, 0], [23.2, 1], [19, 1], [30.9, 2], [28.6, 2], [23.5, 0], [18.6, 2], [31.4, 2], [29.5, 1], [24, 2], [20.2, 0], [32.8, 1], [30.9, 2], [24.9, 2], [21.5, 0], [32.8, 2], [30.6, 0], [24.7, 0], [21, 0], [32.3, 1], [30.4, 3], [24.9, 0], [20.5, 1], [32.3, 1], [29.8, 1], [23.8, 3], [20.2, 3], [32, 2], [29.6, 2], [23.5, 2], [19.5, 1], [31.1, 3], [29.4, 1], [23, 0]] };
  const MOIS = /* moyennes 1991-2020, climatestotravel.com */ [[17, 32], [20, 36], [24, 40], [28, 42], [29, 41], [27, 38], [25, 35], [24, 33], [25, 35], [25, 38], [21, 37], [18, 34]];
  const NU = [0, .20, .52, .92, 1], TX = [['Ciel dégagé à Niamey', 'Grand soleil à Niamey'], ['Quelques nuages à Niamey', 'Quelques nuages à Niamey'], ['Nuageux à Niamey', 'Nuageux à Niamey'], ['Ciel couvert à Niamey', 'Ciel couvert à Niamey'], ['Pluie à Niamey', 'Pluie à Niamey']];
  let choix = 'auto', k = ''; try { choix = ['clair', 'nuages', 'pluie'].includes(localStorage.meteo) ? localStorage.meteo : 'auto'; } catch {}
  function prevu(d) {
    const x = (d - P.t0) / P.pas, i = Math.max(0, Math.floor(x)), a = P.v[i], b = P.v[i + 1] || a; if (x > -2 && x < P.v.length) return { t: a[0] + (b[0] - a[0]) * Math.max(0, x - i), c: a[1], vrai: true };
    const [m, M] = MOIS[d.getUTCMonth()], h = (d.getUTCHours() + 1 + d.getUTCMinutes() / 60) % 24, f = h > 6 && h < 15 ? .5 - .5 * Math.cos((h - 6) / 9 * Math.PI) : .5 + .5 * Math.cos(((h + 9) % 24) / 15 * Math.PI); return { t: m + (M - m) * f, c: d.getUTCMonth() > 4 && d.getUTCMonth() < 9 ? 1 : 0, vrai: false };
  }
  const lu = (d = new Date()) => { const p = prevu(d), c = { clair: 0, nuages: 3, pluie: 4 }[choix] ?? p.c; return { c, nu: NU[c], pluie: c === 4, couvert: c > 2, t: Math.round(p.t), vrai: p.vrai }; };
  const texte = () => TX[lu().c][typeof Heure !== 'undefined' && ['jour', 'matin'].includes(Heure.lu().ph) ? 1 : 0], fin = () => new Date(P.t0 + P.pas * (P.v.length - 1));
  function pose(force) {
    const m = lu(), n = m.c + ''; if (n === k && !force) return; k = n; document.body.dataset.ciel = ['clair', 'clair', 'voile', 'couvert', 'pluie'][m.c];
    Pluie.mets(m.pluie); Heure.pose(true); if (typeof World3 !== 'undefined') World3.nuages(m.pluie ? 0 : m.nu);
  }
  return { lu, prevu, texte, fin, pose, get choix() { return choix; }, choisir: c => { choix = c; try { localStorage.meteo = c; } catch {} pose(true); } };
})();

;
// L'heure de Niamey (UTC+1) : hauteur du soleil, puis lumière de l'accueil et des deux cartes
const Heure = (() => {
  const LAT = 13.51 * Math.PI / 180, LON = 2.11, FIXE = { matin: { alt: 12, am: true }, jour: { alt: 45, am: true }, soir: { alt: 2, am: false }, nuit: { alt: -14, am: false } };
  let choix = 'auto'; try { choix = localStorage.lumiere in FIXE ? localStorage.lumiere : 'auto'; } catch {}
  function soleil(d) {
    const j = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5, g = 2 * Math.PI * j / 365.25, dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), h = ((d.getUTCHours() * 60 + d.getUTCMinutes() + eq + 4 * LON) / 4 - 180) * Math.PI / 180;
    return { alt: Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h)) * 180 / Math.PI, am: h < 0 };
  }
  // Phase réelle de la lune : 0 nouvelle, 0,5 pleine
  const lune = (d = new Date()) => { const a = (d / 864e5 + 2440587.5 - 2451550.1) / 29.530588853; return a - Math.floor(a); };
  const phase = v => v.alt < -6 ? 'nuit' : v.alt > (v.am ? 14 : 9) ? 'jour' : v.am ? 'matin' : 'soir';
  const lu = (d = new Date()) => { const v = choix === 'auto' ? soleil(d) : FIXE[choix]; return { ...v, ph: phase(v) }; };
  const il = (d = new Date()) => `${(d.getUTCHours() + 1) % 24} h ${String(d.getUTCMinutes()).padStart(2, '0')}`;
  // Heure affichée par les téléphones : l'heure réelle, ou celle de la lumière choisie
  const montre = (d = new Date()) => ({ matin: [7, 12], jour: [13, 5], soir: [18, 24], nuit: [1, 20] })[choix] || [(d.getUTCHours() + 1) % 24, d.getUTCMinutes()];
  const plus = n => { const [h, m] = montre(), t = (h * 60 + m + n) % 1440; return `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`; };
  // La vraie lune (carte de la NASA et de l'USGS), avec sa phase du moment ; l'image n'est chargée que la nuit
  let im = null;
  function dessine(x, cx, cy, R, fond = '#0c1730') {
    if (!im) { im = new Image(); im.onload = () => { if (typeof ecranVerrou === 'function') { ecranVerrou.h = ''; ecranVerrou(); } }; im.src = 'sat/lune.jpg'; }
    const f = lune(), k = Math.cos(f * 6.2832), w = f < .5 ? 1 : -1; x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = '#f4f0df'; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    x.translate(cx, cy); x.rotate(1.31); // vue depuis Niamey, la lune à l'ouest : son nord penche vers la droite
    if (im.naturalWidth) { x.globalCompositeOperation = 'multiply'; x.drawImage(im, -R, -R, 2 * R, 2 * R); x.globalCompositeOperation = 'source-over'; }
    if (k > -.96) { x.fillStyle = fond + 'f0'; x.beginPath(); x.arc(0, 0, R + 1, w * Math.PI / 2, -w * Math.PI / 2); x.ellipse(0, 0, Math.abs(k) * (R + 1), R + 1, 0, -w * Math.PI / 2, w * Math.PI / 2, k <= 0); x.fill(); } x.restore();
  }
  let k = '';
  function pose(force) {
    const v = lu(), n = v.ph + Math.round(v.alt * 2); if (n === k && !force) return; k = n;
    document.body.dataset.jour = v.ph; Diapo.serie(v.ph === 'jour' && Meteo.lu().couvert ? 'nuages' : v.ph);
    if (typeof World2 !== 'undefined') { World2.jour(v); World2.nuages(Meteo.lu().nu); } if (typeof World3 !== 'undefined') World3.jour(v);
  }
  return { soleil, lune, dessine, phase, lu, il, montre, plus, pose, get choix() { return choix; }, choisir: c => { choix = c; try { localStorage.lumiere = c; } catch {} pose(true); } };
})();
// L'accueil : une photo, la carte, puis un autre type de véhicule (taxi, luxe, particulier, moto) ; le taxi 1040 passe toujours en premier
const Diapo = (() => {
  // Photo : cadrage sur ordinateur, sur téléphone, description
  const PHOTOS = {
    'acc-attente': ['50% 22%', '62% 0%', 'Une femme et un enfant devant un taxi, à Niamey'], 'acc-jour': ['0% 88%', '70% 100%', 'Un taxi blanc et rouge à l’ombre d’un arbre', '112%'],
    'acc-marche': ['0% 80%', '84% 100%', 'Un taxi le soir, devant un étal de fruits éclairé'], 'acc-matin': ['0% 92%', '78% 100%', 'Un taxi blanc et rouge au lever du soleil'], 'acc-soir': ['0% 92%', '88% 100%', 'Un taxi sur un pont, au coucher du soleil'],
    'lux-1': ['50% 80%', '66% 100%', 'Une berline de luxe noire devant un hôtel, en fin de journée'], 'lux-2': ['50% 70%', '73% 100%', 'Un grand 4x4 de luxe blanc devant le portail d’une villa, le soir'],
    'part-1': ['50% 70%', '71% 100%', 'Une voiture de particulier grise à l’ombre d’un neem'], 'part-2': ['50% 80%', '66% 100%', 'Une voiture de particulier bleue dans un quartier calme'],
    'moto-1': ['50% 75%', '58% 100%', 'Une moto avec ses deux casques, sous un arbre'], 'moto-2': ['50% 75%', '55% 100%', 'Une moto avec ses deux casques, le soir'],
  };
  const TAXI2 = { matin: 'acc-matin', jour: 'acc-jour', nuages: 'acc-attente', soir: 'acc-soir', nuit: 'acc-marche' };
  const liste = k => { const P = ['accueil' + (k === 'soir' ? '' : '-' + k), 'lux-1', 'part-1', 'moto-1', TAXI2[k], 'lux-2', 'part-2', 'moto-2']; return relief ? P.flatMap(p => [p, 'ville']) : P; };
  const box = document.querySelector('#real'), cadre = box.firstElementChild, doux = matchMedia('(prefers-reduced-motion:reduce)');
  let nom = '', L = [], i = 0, tour = 0, minut = 0, plein = 0, relief = false;
  const attend = s => { clearTimeout(minut); minut = setTimeout(suite, s * 1000); };
  const suite = () => doux.matches || document.hidden || !document.body.classList.contains('intro') || document.querySelector('#plans:not([hidden])') ? attend(3) : va(i + 1);
  async function va(n) {
    i = n % L.length; const k = L[i], moi = ++tour; clearTimeout(minut);
    if (k === 'ville') { if (performance.now() - touche0 > REPOS) return va(i + 1); sceneVille(L[(i || L.length) - 1]); box.classList.add('off'); return attend(10); }
    const p = PHOTOS[k], im = new Image(); im.alt = p ? p[2] : 'Un taxi blanc et rouge dans une rue de Niamey'; im.className = p ? '' : 'mille'; if (p) { im.style.setProperty('--p', p[0]); im.style.setProperty('--m', p[1]); im.style.setProperty('--w', p[3] || '100%'); }
    im.src = `photos/${k}.jpg`; try { await im.decode(); } catch { if (moi === tour) { if (L.length > 1) L.splice(i--, 1); attend(1); } return; } if (moi !== tour) return;
    cadre.append(im); im.offsetWidth; im.classList.add('on'); if (box.classList.contains('off')) { box.classList.remove('off'); plein = performance.now() + 2600; }
    setTimeout(() => { while (cadre.firstChild !== im && im.parentNode) cadre.firstChild.remove(); }, 1900); attend(7);
  }
  // Une autre lumière, un autre écran ou une autre carte : la série change, la ville reste affichée si on la regardait
  function serie(k = nom, vue) {
    const N = liste(k); if (vue === undefined && N.join() === L.join()) return;
    const ville = vue || L[i] === 'ville' && relief; nom = k; L = N; va(ville ? L.indexOf('ville') : 0);
  }
  return { serie, carte: (r, vue) => { relief = r; if (r && !vue) { plein = performance.now() + 2500; const k = L[i]; L = liste(nom); i = Math.max(0, L.indexOf(k)); } else serie(nom, vue); }, ville: () => { if (relief) serie(nom, true); }, couvre: () => !box.classList.contains('off') && document.body.classList.contains('intro') && performance.now() > plein };
})();
Heure.pose(); setInterval(() => Heure.pose(), 30000); addEventListener('resize', () => Heure.pose(true));

;
// Musique de fond composée pour l'appli et jouée par le téléphone lui-même : aucun fichier à télécharger, aucun droit à payer.
// Nappes graves et feutrées, quelques notes rondes, pas de percussions, rien d'aigu : elle apaise et reste loin derrière.
const Musique = (() => {
  // ac : accords (notes MIDI, basse en premier) ; L : secondes par accord ; mel : notes rondes possibles ; dens : combien en jouer
  const AIRS = {
    fleuve: { n: 'Au bord du fleuve', L: 10, ac: [[38, 50, 57, 61, 64], [35, 50, 54, 57, 61], [31, 47, 54, 57, 62], [33, 49, 52, 59, 62]], mel: [57, 59, 62, 64, 66], dens: .5 },
    couchant: { n: 'Coucher de soleil', L: 9, ac: [[33, 48, 52, 55, 59], [29, 48, 52, 55, 57], [36, 48, 52, 55, 59], [31, 47, 50, 55, 57]], mel: [55, 57, 60, 62, 64], dens: .6 },
    sahel: { n: 'Route du Sahel', L: 11, ac: [[40, 47, 52, 54, 59], [36, 48, 52, 55, 59], [33, 48, 52, 57, 59], [35, 47, 50, 54, 57]], mel: [52, 55, 57, 59, 62], dens: .45 },
    nuit: { n: 'Nuit calme', L: 13, ac: [[29, 48, 53, 55, 60], [34, 46, 53, 57, 60], [31, 46, 50, 53, 58], [36, 46, 52, 55, 58]], mel: [53, 55, 58, 60], dens: .28 },
  };
  // Le haut-parleur d'un téléphone ne rend rien sous 400 Hz : on y joue une octave plus haut, un peu plus clair et plus fort
  const TEL = matchMedia('(pointer:coarse)').matches, OCT = TEL ? 12 : 0, CLAIR = TEL ? 2.3 : 1;
  const NOMS = Object.keys(AIRS); let ctx, bus, voie, timer, air = 'fleuve', bar = 0, next = 0, seed = 7, duck = 0;
  let set = { mode: 'varie', air: 'fleuve', vol: .3 }; try { set = { ...set, ...JSON.parse(localStorage.getItem('musique2') || '{}') }; if (!AIRS[set.air]) set.air = 'fleuve'; } catch { /* réglage non gardé */ }
  const save = () => { try { localStorage.setItem('musique2', JSON.stringify(set)); } catch { /* idem */ } };
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Une note : montée lente, longue descente, son filtré
  function son(c, out, m, t, g, a, d, type, cut, det = 0, pan = 0) {
    const o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = det; f.type = 'lowpass'; f.Q.value = .3; f.frequency.setValueAtTime(cut * .6, t); f.frequency.linearRampToValueAtTime(cut, t + a); f.frequency.linearRampToValueAtTime(cut * .5, t + a + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setTargetAtTime(0, t + a, d / 3.2); o.connect(f).connect(v); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; v.connect(p).connect(out); } else v.connect(out); o.start(t); o.stop(t + a + d * 1.9);
  }
  function accord(c, out, id, b, t) {
    const A = AIRS[id], [bas, ...hauts] = A.ac[b % A.ac.length], L = A.L;
    son(c, out, bas, t, .17, 1.8, L * 1.4, 'sine', 300); son(c, out, bas + 12, t, .07, 2, L * .8, 'triangle', 260);
    hauts.forEach((m, i) => { const p = (i - 1.5) * .3; son(c, out, m + OCT, t + i * .12, .075, L * .36, L * 1.35, 'triangle', 620 * CLAIR, -5, p); son(c, out, m + OCT, t + i * .12, .05, L * .42, L * 1.35, 'sawtooth', 340 * CLAIR, 6, -p); });
    let prev = -1; for (let k = 1; k < 7; k++) if (rnd() < A.dens * (b < 1 ? .3 : 1)) { const i = Math.floor(rnd() * A.mel.length), m = A.mel[i === prev ? (i + 1) % A.mel.length : i]; prev = i; const u = t + L * k / 7 + rnd() * .12, q = (rnd() - .5) * .6; son(c, out, m + OCT, u, .085 + rnd() * .03, .05, 3.6, 'sine', 900 * CLAIR, 0, q); son(c, out, m + OCT + 12, u, .012, .03, 1.2, 'sine', 900 * CLAIR, 0, q); }
    return L;
  }
  function sortie(c) { // tout est arrondi : plus rien au-dessus de 1 100 Hz, longue résonance douce
    const i = c.createGain(), l1 = c.createBiquadFilter(), l2 = c.createBiquadFilter(), co = c.createDynamicsCompressor(), v = c.createGain(), r = c.createConvolver(), w = c.createGain(), n = Math.round(c.sampleRate * 3.2), ir = c.createBuffer(2, n, c.sampleRate); [l1, l2].forEach(f => { f.type = 'lowpass'; f.frequency.value = 1100 * CLAIR; f.Q.value = .5; });
    for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let z = 0; for (let k = 0; k < n; k++) { z = z * .8 + (rnd() * 2 - 1) * .2; d[k] = z * Math.min(1, k / 900) * Math.pow(1 - k / n, 2.6); } } r.buffer = ir; w.gain.value = .5; i.connect(l1).connect(l2); l2.connect(co); l2.connect(r); r.connect(w).connect(co); co.connect(v).connect(c.destination); return { i, v };
  }
  const gain = v => TEL ? Math.pow(v, 1.15) : v * v * 1.1;
  const niveau = (s = .5) => { if (bus) bus.v.gain.setTargetAtTime(set.mode === 'off' ? 0 : gain(set.vol) * (1 - duck), ctx.currentTime, s); };
  const ouvre = () => { if (voie) { const o = voie; o.gain.setTargetAtTime(0, ctx.currentTime, .5); setTimeout(() => o.disconnect(), 3000); } voie = ctx.createGain(); voie.connect(bus.i); };
  function boucle() {
    if (ctx.state !== 'running') return; if (next < ctx.currentTime) next = ctx.currentTime + .1;
    while (next < ctx.currentTime + .6) { next += accord(ctx, voie, air, bar, next); if (++bar >= 12 && set.mode === 'varie') { bar = 0; air = NOMS[(NOMS.indexOf(air) + 1) % NOMS.length]; next += 2; api.change?.(); } }
  }
  function start() {
    if (set.mode === 'off') return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; /* iPhone : jouer aussi en mode silencieux */ if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); bus = sortie(ctx); bus.v.gain.value = 0; air = set.air; ouvre(); } if (ctx.state !== 'running' && !document.hidden) ctx.resume(); if (!timer) timer = setInterval(boucle, 200); niveau(1.5); } catch { set.mode = 'off'; }
  }
  const stop = () => { niveau(.25); clearInterval(timer); timer = null; if (ctx) setTimeout(() => { if (!timer) ctx.suspend(); }, 1200); };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (timer) ctx.resume(); });
  const api = {
    AIRS, start, eveille() { if (set.mode !== 'off' && (!timer || ctx?.state !== 'running')) start(); }, get etat() { return ctx?.state; }, get set() { return set; }, get air() { return air; }, get on() { return !!timer; },
    mode(m) { set.mode = m; save(); m === 'off' ? stop() : start(); }, choisir(a) { set.air = air = a; bar = 0; next = 0; if (set.mode === 'off') set.mode = 'une'; save(); if (ctx) ouvre(); start(); }, volume(v) { set.vol = v; save(); niveau(.1); }, duck(b) { if (b !== duck) { duck = b; niveau(); } },
    async rendu(id, s = 20) { const c = new OfflineAudioContext(2, 44100 * s, 44100), o = sortie(c); o.v.gain.value = gain(.3); let t = .05, b = 0; while (t < s - .3) t += accord(c, o.i, id, b++, t); return c.startRendering(); },
  };
  return api;
})();

;
// La pluie : gouttes, éclaboussures au sol, vitre mouillée et bruit doux. Elle se combine avec le soleil ou la nuit.
const Pluie = (() => {
  const lent = matchMedia('(prefers-reduced-motion: reduce)').matches, al = (a, b) => a + Math.random() * (b - a);
  let on = false, force = 0, raf = 0, W = 0, H = 0, t0 = 0, vent = .16, eclair = 0, attente = 14, L = [], R = [], P = [], perle = null, cx = null, sortie = null;
  on = Meteo.lu().pluie; // la météo décide, voir meteo.js
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.id = 'pluie'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; document.body.prepend(cv);
  const accueil = () => document.body.classList.contains('intro');
  // Trois rideaux de pluie, du plus loin au plus proche : longueur, vitesse, épaisseur, opacité
  const PLANS = [[10, 640, .9, .34, 190], [24, 1080, 1.25, .44, 120], [58, 1800, 1.9, .36, 40]];
  function taille() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(1.5, W * H / 1.3e6 + .25); L = PLANS.map(([l, v, w, a, q]) => ({ l, v, w, a, g: Array.from({ length: Math.round(q * n) }, () => [al(-60, W + 60), al(-H, H), al(.75, 1.25)]) }));
    P = Array.from({ length: Math.round(34 * n) }, () => neuve(true)); R = [];
  }
  const neuve = tot => ({ x: al(0, W), y: tot ? al(0, H) : al(0, H * .5), r: al(1.6, 6.5) ** 1.15, v: 0, t: al(2, 26) });
  function image() { // une goutte posée sur la vitre : sombre en haut, claire en bas, un éclat
    perle = document.createElement('canvas'); perle.width = perle.height = 48; const c = perle.getContext('2d'), g = c.createRadialGradient(24, 30, 3, 24, 24, 23);
    g.addColorStop(0, '#ffffff66'); g.addColorStop(.55, '#dfeaf026'); g.addColorStop(.85, '#0a141a55'); g.addColorStop(1, '#0a141a00'); c.fillStyle = g; c.beginPath(); c.arc(24, 24, 23, 0, 7); c.fill();
    c.fillStyle = '#ffffffc8'; c.beginPath(); c.ellipse(17, 15, 4.4, 3, -.6, 0, 7); c.fill(); c.fillStyle = '#ffffff55'; c.beginPath(); c.arc(29, 35, 5, 0, 7); c.fill();
  }
  function dessine(t) {
    const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; force += ((on ? 1 : 0) - force) * Math.min(1, dt * 1.6); if (!on && force < .01) return arrete(); raf = requestAnimationFrame(dessine);
    vent = .16 + Math.sin(t / 5200) * .07 + Math.sin(t / 1700) * .02; const ac = accueil(), nuit = document.body.dataset.jour === 'nuit', bas = ac ? H * .62 : H * .12; x.clearRect(0, 0, W, H); x.lineCap = 'round';
    for (const p of L) { // les traits d'un même rideau partent en un seul tracé
      x.beginPath(); x.lineWidth = p.w; x.strokeStyle = `rgba(${nuit ? '186,208,226' : '226,236,242'},${(p.a * force * (ac ? 1 : .72)).toFixed(3)})`; const l = p.l;
      for (const g of p.g) { g[1] += p.v * g[2] * dt; g[0] -= p.v * g[2] * dt * vent; if (g[1] > H + l) { if (p.w > 1 && R.length < 90) R.push([al(0, W), al(bas, H), 0]); g[1] = al(-140, -l); g[0] = al(-20, W * 1.25); } const q = l * g[2]; x.moveTo(g[0], g[1]); x.lineTo(g[0] + q * vent, g[1] - q); } x.stroke();
    }
    x.lineWidth = 1; for (let i = R.length; i--;) { // ronds dans l'eau : plus larges près de nous
      const o = R[i]; o[2] += dt * 2.3; if (o[2] >= 1) { R.splice(i, 1); continue; } const z = ac ? Math.max(.2, .35 + 1.25 * (o[1] - bas) / (H - bas)) : .55, a = o[2] * 13 * z; x.strokeStyle = `rgba(222,234,240,${((1 - o[2]) * .34 * force).toFixed(3)})`; x.beginPath(); x.ellipse(o[0], o[1], a, a * (ac ? .3 : .62), 0, 0, 7); x.stroke();
      if (ac && o[2] < .35) { x.fillStyle = `rgba(235,243,247,${(.42 * force).toFixed(2)})`; const h = Math.sin(o[2] / .35 * 3.14) * 7 * z; x.beginPath(); x.arc(o[0] - 3 * z, o[1] - h, .8 * z, 0, 7); x.arc(o[0] + 4 * z, o[1] - h * .7, .7 * z, 0, 7); x.fill(); }
    }
    if (ac) { x.globalAlpha = force; for (const p of P) { p.t -= dt; if (p.t < 0) { p.v = Math.min(150, p.v + dt * al(20, 260)); p.y += p.v * dt; p.x += Math.sin(p.y / 23) * .25; if (Math.random() < .02) p.v *= .3; if (p.y > H + 12) Object.assign(p, neuve(false), { v: 0 }); } const s = p.r * 2, e = 1 + Math.min(.7, p.v / 160); x.drawImage(perle, p.x - s / 2, p.y - s * e / 2, s, s * e); } x.globalAlpha = 1; }
    if (!lent) { if ((attente -= dt) < 0) { eclair = 1; attente = al(16, 38); } if (eclair > .01) { x.fillStyle = `rgba(214,228,255,${(eclair * (nuit ? .16 : .1) * force).toFixed(3)})`; x.fillRect(0, 0, W, H); eclair *= Math.pow(.02, dt * (eclair > .5 && eclair < .62 ? .3 : 1.6)); } }
  }
  function arrete() { cancelAnimationFrame(raf); raf = 0; force = 0; cv.hidden = true; x.clearRect(0, 0, W, H); }
  // Le bruit : un souffle grave et des petites gouttes, très bas. Il suit le volume de la musique et se tait avec elle.
  function bruit() {
    if (!on || cx || Musique.set.mode === 'off') return regle(); try {
      cx = new (window.AudioContext || window.webkitAudioContext)(); const n = cx.sampleRate * 4, b = cx.createBuffer(2, n, cx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let z = 0; for (let i = 0; i < n; i++) { z = z * .93 + (Math.random() * 2 - 1) * .07; d[i] = z * 2.4; } for (let k = 0; k < 260; k++) { const i0 = Math.floor(Math.random() * (n - 900)), a = al(.02, .11), f = al(.04, .12); for (let i = 0; i < 800; i++) d[i0 + i] += Math.sin(i * f) * a * Math.exp(-i / 130); } for (let i = 0; i < 2000; i++) { const q = i / 2000; d[i] = d[i] * q + d[n - 2000 + i] * (1 - q); } }
      const s = cx.createBufferSource(), f = cx.createBiquadFilter(); s.buffer = b; s.loop = true; s.loopEnd = 4 - 2000 / cx.sampleRate; f.type = 'lowpass'; f.frequency.value = 2100; sortie = cx.createGain(); sortie.gain.value = 0; s.connect(f).connect(sortie).connect(cx.destination); s.start(); regle();
    } catch { cx = null; }
  }
  function regle() { if (!cx) return; const m = Musique.set, v = on && m.mode !== 'off' && !document.hidden ? m.vol * m.vol * (Kadi.dit || musique.voix ? .1 : .42) : 0; sortie.gain.setTargetAtTime(v, cx.currentTime, on ? .9 : .3); if (v && cx.state !== 'running') cx.resume(); }
  function pose() { document.body.classList.toggle('pluvieux', on); if (on && !raf) { if (!perle) image(); taille(); cv.hidden = false; t0 = performance.now(); raf = requestAnimationFrame(dessine); } if (typeof World3 !== 'undefined') World3.pluie?.(on); if (typeof World2 !== 'undefined') World2.pluie?.(on); }
  addEventListener('resize', () => { if (raf) taille(); }); document.addEventListener('visibilitychange', regle); addEventListener('click', () => bruit(), true);
  return { get on() { return on; }, mets(b) { if (on === b) return; on = b; pose(); bruit(); }, pose, regle };
})();
Pluie.pose();
