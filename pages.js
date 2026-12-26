// Services autour de la course : suivi en direct, écart de trajet, téléphone verrouillé, Kadi, livraison, compagnies, vues de la carte, repères et favoris.

// --- Ce que Kadi annonce, et les notifications qui restent sur l'écran verrouillé ---------
const note = t => { S.nots = [{ t, h: Heure.plus(0) }, ...S.nots].slice(0, 4); ecranVerrou(); };
const sonne = () => S.urg ? 'c_urg' : S.colis ? 'c_colis' : 'c_ask';
function annonce(k) {
  const u = S.urg, c = S.colis, o = S.other || S.colis?.de, D = (...q) => Kadi.dire(...q), dr = wide() || S.role === 'driver'; // dr : on voit le téléphone du chauffeur
  if (['paid', 'rate', 'photo', 'code', 'home'].includes(k)) Kadi.tais();
  else if (k === 'ask') D(dr ? sonne() : u ? '' : 'h_ask');
  else if (k === 'approach') { if (u) return D('e_urg'); D(c ? 'e_colis' : 'e_ok', 'e_moitie', Kadi.minutes(mins(left()))); note(`${c ? 'Livraison confirmée' : 'Course confirmée'}. ${CFA(S.paye)} payés.`); }
  else if (k === 'proche') { if (o) return; D('e_proche'); note('Ton taxi est tout près. Tu peux sortir.'); }
  else if (k === 'arrived') { if (o) return; D('e_la', 'e_apres'); note(`Ton taxi est là. 2 minutes gratuites, puis ${CFA(ATTENTE)} par minute.`); }
  else if (/^w\d$/.test(k)) { const n = +k[1]; if (!o) D(k); if (n === 5 && dr) D('c_absent'); note(['', '1 minute d’attente. Encore 1 minute gratuite.', `2 minutes. L’attente coûte ${CFA(ATTENTE)} par minute.`, '3 minutes. Dépêche-toi.', `Dernière minute ! Après, tu perds ${CFA(perte().p)}.`, 'Le taxi peut partir.'][n]); up(); }
  else if (k === 'code') { if (S.role === 'driver' && !c) D('c_code'); }
  else if (k === 'ride') { D(u ? '' : c ? 'e_pris' : slogan()[2]); if (!u) note(c ? 'Ton colis est en route.' : 'Course démarrée.'); }
  else if (k === 'bientot') D('e_bientot');
  else if (k === 'pay') { if (!u) D(c ? 'e_livre' : 'e_fin'); }
  else if (k === 'parti') { if (!S.perdu.a) D('e_parti'); }
}
// Le client n'est pas venu, ou il annule trop tard : PERTE % du prix sont perdus, le reste est rendu
function partir(annule) {
  const p = perte(), t = S.taxi, d = S.dest.n, m = taxi().mode; if (S.don) { S.bon.sol += Math.max(0, S.don - p.p); S.don = 0; S.bon.on = false; } cancel(); S.colis = null; S.rides.push({ from: HERE.n, to: annule ? 'Annulée trop tard' : 'Client absent', price: p.p, com: p.com, net: p.net, t, m }); S.trips.unshift({ from: HERE.n, to: d, price: p.p, pay: S.pay, t, day: 'aujourd’hui', perdu: true }); S.perdu = { ...p, t, a: annule }; S.me = t; go('parti');
}

// --- Attente : 2 minutes gratuites, départ possible à 5 minutes ----------------------------
const chrono = d => `<div class="chrono"><div><b data-l="waitT"></b><b class="big" data-l="wait"></b></div><div class="jauge"><i></i><u style="left:40%"></u></div><div class="bornes"><span>0</span><span style="left:40%">2 min</span><span>5 min</span></div><p class="sm" data-l="waitS"></p></div>`;

// --- Suivi en direct -----------------------------------------------------------------------
const avance = () => { if (S.taxi == null) return 0; if (S.detour) return S.detour.p; const L = S.ph === 'approach' ? S.loin0 : S.long; return ['approach', 'ride'].includes(S.ph) ? Math.max(1.5, Math.min(100, (1 - left() / (L || 1)) * 100)) : S.ph === 'arrived' ? 100 : 0; };
const partage = () => S.ph === 'ride' && taxi().mode === 'p' && !S.colis && !S.urg;
const suivi = () => { const r = S.ph === 'ride', p = partage(); return `<div class="suivi" style="--p:${avance()}%"><div class="fil"><i></i>${p ? '<u></u>' : ''}<b>${I.taxi}</b></div><div class="bornes"><span>${r ? HERE.n : 'Ton taxi'}</span>${p ? '<span style="left:45%">Un arrêt</span>' : ''}<span>${r ? S.dest.n : S.other ? esc(pax()) : S.colis?.de ? HERE.n : 'Toi'}</span></div><p class="sm dim"><span>Arrivée vers</span> <b data-l="heure"></b>${p ? ' · <span>arrêt d’un autre passager compris</span>' : ''}</p></div>`; };
const verrou = () => S.urg || S.other ? '' : `<button class="row" data-a="lock">${I.lock}<div><b>Verrouiller le téléphone</b><br><span class="dim sm">Kadi te prévient quand même</span></div></button>`;
// Distance au trajet prévu
const hors = (x, y) => { const P = S.trace.pts; let m = 1e9; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - dx * k, y - ay - dy * k)); } return m; };
// Course partagée : l'endroit où l'autre passager attend, sur une ligne droite, puis sa marche jusqu'à la portière arrière
function arret(t) {
  const P = t.path, dr = d => { const a = Sim.at(P, d - 22).a; return [-10, 0, 10, 18].every(e => Math.abs(Math.sin(Sim.at(P, d + e).a - a)) < .06); }; let d = Math.max(t.d + 45, P.len * .45);
  for (let e = d; e < Math.min(P.len * .75, d + 700); e += 6) if (dr(e) && !(Sim.at(P, e).z > .3)) { d = e; break; }
  return { ...Sim.at(P, d), d };
}
function monte(t) {
  if (!World.passant) return; const o = S.arret, u = S.tP == null ? 0 : S.t - S.tP, k = Math.max(0, Math.min(1, (u - .5) / 2.5)), m = (a, b) => a + (b - a) * k, q = u ? t : o, lo = m(.9, -.55), en = Math.max(0, Math.min(1, (u - 3) / .55)), la = m(3.3, 1.2) - en * .85, c = Math.cos(q.a), s = Math.sin(q.a);
  World.passant({ x: q.x + c * lo + s * la, y: q.y + s * lo - c * la, z: q.z || 0, a: q.a + (u > .3 ? Math.PI * .5 + .6 * (1 - k) : Math.PI * .72), leve: S.partage === 1 ? 1 : 0, pas: k > 0 && k < 1 ? k * 4 : 0, ech: u > 3.55 ? 0 : 1 - en * .26, taxi: t });
}
function suivre(t) {
  if (S.detour) { const e = S.detour.ec = hors(t.x, t.y); if (!S.ecart && e > 110) { S.ecart = 1; S.tE = S.t; Kadi.dire('e_detour'); note('Ton taxi s’éloigne du trajet prévu.'); up(); } else if (S.ecart === 1 && S.t - S.tE > 14) A.loin(); return; }
  const p = avance(); if (S.ecart === 3 && S.t - S.tE > 7) { S.ecart = null; up(); }
  if (partage() && !S.partage && p > 36) { S.partage = 1; S.arret = arret(t); Kadi.dire('e_partage'); }
  if (S.partage === 1 && S.arret.d - t.d < t.v * t.v / 8 + .4) { S.partage = 2; t.stop = true; S.tP = null; say('Arrêt : un passager monte'); }
  if (S.partage === 2) { if (S.tP == null && t.v < .15) S.tP = S.t; if (S.tP != null && S.t - S.tP > 4.2) { S.partage = 3; t.stop = false; } }
  if (S.partage === 1 || S.partage === 2) monte(t); else World.passant?.(null);
  if (!S.bientot && p > 84 && !S.urg && !S.colis) { S.bientot = true; annonce('bientot'); }
}
const ecart = () => ['', `<div class="box alerte dev"><b>Ton taxi s’éloigne du trajet prévu</b><p class="sm"><b data-l="ec"></b> <span>hors du trajet</span></p>${btn('loin', 'Tu t’éloignes trop')}<p class="sm dim">Un appui, et il reçoit le message.</p></div>`, '<div class="box"><b>Message envoyé au chauffeur</b><p class="sm">« Tu t’éloignes trop. Reprends le trajet prévu, s’il te plaît. »</p></div>', '<div class="box ok"><b>Il reprend la bonne route</b><p class="sm">« Pardon, il y avait un bouchon devant. »</p></div>'][S.ecart || 0];
const recadre = () => ['', '<div class="box w"><b>Tu sors du trajet prévu</b><p class="sm">Ton client le voit sur sa carte.</p></div>', '<div class="box alerte"><b>Ton client te dit : « Tu t’éloignes trop »</b><p class="sm">Reprends le trajet prévu, s’il te plaît.</p></div>', '<div class="box ok"><b>Tu es revenu sur le trajet</b><p class="sm">Ton client est prévenu.</p></div>'][S.ecart || 0];
Object.assign(A, {
  detour: () => {
    if (S.ph !== 'ride' || S.detour || S.ecart) return; const t = taxi(), p = avance(); if (p > 80) return say('Trop près de l’arrivée pour un détour'); let b = null;
    for (let k = 0; k < 20; k++) { const g = k / 20 * 6.283, n = Sim.near(t.x + Math.cos(g) * 560, t.y + Math.sin(g) * 560), q = Sim.node(n), e = hors(...q), r = e > 240 && Sim.route(Sim.near(t.x, t.y), n), z = r && r.len < 1300 ? e - r.len * .35 : -1; if (z > (b ? b.z : 0)) b = { n, z }; }
    const back = b && Sim.route(b.n, S.b); if (!back) return say('Pas de détour possible ici'); t.stop = false; if (S.partage === 2) S.partage = 3; S.speed = 1; S.detour = { n: b.n, reste: back.len, p, ec: 0 }; Sim.send(t, b.n); up();
  },
  loin: () => { if (S.ecart !== 1) return; S.ecart = 2; S.tE = S.t; S.chat.push(['c', 'Tu t’éloignes trop. Reprends le trajet prévu, s’il te plaît.']); Kadi.tais(); Kadi.dire(wide() ? 'c_loin' : 'e_dit'); up(); setTimeout(() => S.ph === 'ride' && S.ecart === 2 && rentrer(), 3400); },
  lock: () => { if (S.taxi == null) return; S.lock = true; S.cv = null; up(); }, unlock: () => { S.lock = false; up(); }, mini: () => { S.mini = !S.mini; up(); },
});
function rentrer() {
  const t = taxi(), p = S.detour.p, r = Sim.send(t, S.b); S.detour = null; S.ecart = 3; S.tE = S.t; S.chat.push(['d', 'Pardon, il y avait un bouchon devant. Je reprends la route prévue.']);
  if (r) { S.trace = r; S.long = r.len / (1 - p / 100); if (World.ok) World.setRoute(r, t.mode === 's' ? 0x2fe58c : 0xff8a2a); } Kadi.dire('d_detour', 'e_retour'); note('Ton taxi reprend la bonne route.'); up();
}
// Téléphone verrouillé : heure, course en direct et messages de Kadi
function ecranVerrou() {
  const e = $('#verrou'), on = S.lock && S.role === 'client'; e.hidden = !on; if (!on) return; const t = taxi(), a = S.ph === 'arrived';
  const h = `<canvas class="va" width="264" height="264" aria-hidden="true"></canvas><p class="vj" data-raw>${dateNy()}</p><p class="vh" data-l="hz"></p>
  <div class="vl"><div class="vt"><b data-l="etat"></b>${a ? '' : '<b data-l="lmin"></b>'}</div>${a ? chrono() : `<div class="suivi" style="--p:${avance()}%"><div class="fil"><i></i><b>${I.taxi}</b></div></div>`}<div class="vt"><span data-raw>${t.name}</span>${plate(t)}</div></div>
  <div class="vn">${S.nots.map((n, i) => `<div class="${i ? '' : 'neuf'}"><b data-raw>${S.app === 'Imaza' ? `<i class="ic">${LOGO}</i>` : ''}${S.app}</b><span class="r">${n.h}</span><p>${n.t}</p></div>`).join('')}</div><button data-a="unlock">${I.lock}<span>Toucher pour ouvrir</span></button>`;
  if (ecranVerrou.h !== h + S.lang) { ecranVerrou.h = h + S.lang; e.innerHTML = h; trDom(e); live(); if (Heure.lu().ph === 'nuit') Heure.dessine($('.va', e).getContext('2d'), 132, 132, 131, '#131f42'); }
}

// --- Kadi : réglage, explication de l'écran, questions ---------------------------------------
const QUEST = [['prix', 'Combien ça coûte ?'], ['retard', 'Et si je suis en retard ?'], ['annuler', 'Je peux annuler ?'], ['sur', 'C’est sûr ?'], ['payer', 'Comment je paie ?'], ['net', 'Et sans internet ?'], ['proche', 'Je peux commander pour un proche ?'], ['colis', 'Vous livrez aussi ?']];
CV.kadi = () => [`<h2>Kadi, ton assistante vocale</h2><p class="dim">Elle te parle pendant la course : commande confirmée, taxi qui arrive, minutes qui passent.</p>
  <button class="row acc sw2" data-a="kadion" role="switch" aria-checked="${Kadi.on}"><div><b>${Kadi.on ? 'La voix est activée' : 'La voix est coupée'}</b><br><span class="dim sm">Elle parle même si le téléphone est verrouillé</span></div><i></i></button>
  <h3>Pose ta question</h3>${QUEST.map(([k, q]) => `<button class="row q" data-a="q:${k}" aria-expanded="${S.quest === k}">${S.quest === k && Kadi.dit === 'q_' + k ? I.sound : I.chat}<div><b>${q}</b>${S.quest === k ? `<p class="rep">${DIT['q_' + k]}</p>` : ''}</div></button>`).join('')}
  <p class="dim sm" style="margin-top:12px">Voix de synthèse, créées pour la maquette à partir de voix offertes par des volontaires. Les textes haoussa et zarma restent à relire par des locuteurs.</p>`, btn('kadiaide', I.sound + 'Explique-moi cet écran')];
Object.assign(A, { kadion: () => { Kadi.bascule(); up(); if (Kadi.on) Kadi.dire('intro'); }, kadiaide: () => { S.cv = null; if (!Kadi.on) Kadi.bascule(); Kadi.tais(); up(); Kadi.dire(Kadi.aide()); }, q: k => { S.quest = S.quest === k ? null : k; Kadi.tais(); if (S.quest) Kadi.dire('q_' + k); up(); } });

// --- Livraison : repas, colis, courses, d'un point à un autre --------------------------------
const COLIS = { repas: ['Un repas'], colis: ['Un colis'], courses: ['Des courses'], autre: ['Autre chose'] }, dit = () => COLIS[S.colis.k][0];
const pris = k => Sim.PLACES.find(l => l.n === { pmarche: 'Petit Marché', katako: 'Marché de Katako' }[k]) || Sim.place(k); // où le livreur passe prendre le colis
CP.colis = () => { const c = S.colis; return [`<h2>Que veux-tu envoyer ?</h2><div class="quoi">${Object.entries(COLIS).map(([k, [n]]) => `<button data-a="colisk:${k}" aria-pressed="${c.k === k}"><img src="photos/colis-${k}.jpg" alt=""><b>${n}</b></button>`).join('')}</div>
  <h3>Où le prendre ?</h3><div class="chips seg villes">${['', 'pmarche', 'katako', 'gaweye'].map(k => `<button data-a="colisd:${k}" aria-pressed="${(c.de || '') === k}">${k ? pris(k).n : 'Ici, avec moi'}</button>`).join('')}</div><p class="dim sm">${c.de ? `Le livreur va le chercher : ${HERE.n}. Commande avant, il le récupère à ton nom.` : `On passe le prendre ici : ${HERE.n}. Ton destinataire n’a pas besoin de l’appli.`}</p>
  <div class="deux"><label class="fld"><span>Pour qui ?</span><input id="cN" value="${esc(c.n)}" maxlength="24"></label><label class="fld"><span>Son numéro</span><input id="cP" inputmode="tel" value="${esc(c.p)}" maxlength="18"></label></div>
  <h3>Où le livrer ?</h3>${['univ', 'hopital', 'marche', 'palais', 'mosquee'].map(k => { const l = Sim.place(k); return `<button class="row" data-a="dest:${k}">${I.pin}<div><b>${l.n}</b></div><span class="r dim sm">${km(Math.hypot(l.x - HERE.x, l.y - HERE.y) * 1.3)}</span></button>`; }).join('')}
  <p class="dim sm" style="margin-top:12px">Interdits : armes, drogues, produits dangereux, argent liquide. Le livreur peut refuser un colis douteux.</p>`, '']; };
const carteColis = () => `<div class="box colis"><img src="photos/colis-${S.colis.k}.jpg" alt=""><div><b>${dit()}</b><br><span class="sm"><span>Pour ${esc(S.colis.n)}</span>, <span>${S.dest.n}</span></span></div></div>`;
const LC = {
  choose: () => { S.mode = 's'; const L = [...around('s'), ...around('p')].filter(o => !aboard(o.t).length).sort((a, b) => a.d - b.d).slice(0, 5); return [`<h2>Livrer à ${S.dest.n}</h2><p class="big" style="margin:8px 0">${F(price(S.km, 's'))}<small>F CFA</small></p><p class="dim"><span>${N1(S.km)} km</span>, <span>prix fixe, payé maintenant</span></p>${carteColis()}<h3>Livreurs tout près</h3>${L.map(({ t, d }) => `<button class="row" data-a="order:${t.i}">${portrait(t, 54)}<div><b>${t.name}</b><br><span class="dim sm">★ ${N1(ownNote(t))} · ${plate(t)}<br>${badge(t)}</span></div><span class="r"><b>${mins(d)} min</b></span></button>`).join('')}<p class="dim sm" style="margin-top:10px">Idée pour la suite : des motos, plus rapides et moins chères pour les petits colis.</p>`, L[0] ? btn('order:' + L[0].t.i, 'Choisir le plus proche') : '']; },
  ask: () => [`<h2>${taxi().name.split(' ')[0]} reçoit ta livraison</h2><p class="dim">Son téléphone sonne en ce moment.</p>${carteColis()}${mini(taxi())}${coffre(0)}`, (wide() ? '' : btn('role:driver', 'Voir le téléphone du livreur')) + btn('cancel', T_('cancel'), 'sec')],
  approach: () => [`<h2>${S.colis.de ? 'Ton livreur va le chercher' : 'Ton livreur arrive'}</h2><p class="big"><span data-l="min"></span><small>min</small></p><p class="dim" style="margin:6px 0 10px"><span>Encore</span> <span data-l="km"></span></p>${suivi()}${carteColis()}${mini(taxi())}${verrou()}${coffre(0)}`, contact('c') + btn('cv:cancel', T_('cancel'), 'sec')],
  arrived: () => S.colis.de ? [`<h2>Ton livreur est sur place</h2><p class="dim"><span>${HERE.n}.</span> <span>Il le récupère au nom de ${esc(S.user.name)}.</span></p>${carteColis()}${mini(taxi())}`, btn('plateok', I.check + 'C’est récupéré', 'pri', au(3)) + contact('c')] : [`<h2>Donne le colis au livreur</h2>${chrono()}${bigPlate(taxi())}<p style="margin:12px 0 10px"><b>Vérifie d’abord la plaque</b></p>${carteColis()}`, btn('plateok', I.check + 'Bonne plaque, je donne le colis') + `<div class="two">${btn('platebad', T_('no'), 'sec', 'style="font-size:15px;padding:8px"')}${btn('c:call', I.phone + T_('call'), 'sec')}</div>`],
  photo: () => [`<h2>Le livreur photographie le colis</h2>${paquet()}<p class="dim">La photo prouve son état au départ. Elle reste dans la livraison.</p>`, wide() ? '' : btn('role:driver', 'Voir le téléphone du livreur', 'sec')],
  ride: () => [`<h2>Ton colis est en route</h2>${ecart()}<p class="big"><span data-l="min"></span><small>min</small></p><p class="dim" style="margin:6px 0 10px"><span>Encore</span> <span data-l="km"></span><br>${S.dest.n}</p>${suivi()}${carteColis()}<div class="box"><b>SMS envoyé à ${esc(S.colis.n)}</b><p class="msg" style="margin:10px 0 0"><span>${esc(S.user.name)} t’envoie quelque chose.</span> <span>Ton code pour le recevoir : ${S.code}</span> <span>Suis le livreur ici : lien d’exemple</span></p></div>${mini(taxi())}${verrou()}`, btn('share', I.share + 'Partager le suivi', 'pri') + contact('c')],
  code: () => [`<h2>${esc(S.colis.n)} donne son code</h2><div class="otp">${[...S.code].map((n, i) => `<i class="${i < S.typed.length ? 'on' : ''}">${i < S.typed.length ? n : '•'}</i>`).join('')}</div><p class="dim">Sans le bon code, le livreur garde le colis et l’équipe t’appelle.</p>${carteColis()}`, wide() ? '' : btn('role:driver', 'Voir le téléphone du livreur', 'sec')],
  pay: () => [`<h2>Colis livré</h2>${paquet(1)}<p class="big" style="margin:12px 0 4px">${F(reste() || total())}<small>F CFA</small></p><p class="dim">${reste() ? `<span>C’est l’attente, ${CFA(ATTENTE)} par minute.</span> <span>Elle va entièrement au chauffeur.</span> <span>Déjà payé : ${CFA(S.paye)}.</span>` : '<span>Déjà payés à la commande. Tu n’as rien à sortir.</span>'}</p>`, btn('paid', reste() ? `Payer ${CFA(reste())} avec ${S.pay}` : 'Confirmer la livraison') + btn('litige', 'Il y a un problème', 'sec')],
  done: () => [`<h2>Merci ${esc(S.user.name)}</h2><p>${esc(S.colis.n)} a bien reçu : ${dit().toLowerCase()}.</p>${mini(taxi())}`, btn('again', 'Retour à l’accueil') + btn('cv:trips', 'Voir mes courses', 'sec')],
};
const paquet = ok => `<div class="paquet ${ok ? '' : 'scan'}"><img src="photos/colis-${S.colis.k}.jpg" alt="${dit()}"><span>${ok ? I.check : I.cam}<span>${ok ? `Remis à ${esc(S.colis.n)}, ${Heure.plus(0)}` : 'Photo d’exemple'}</span></span></div>`;
const LD = {
  ask: () => [`<h2>Nouvelle livraison</h2><svg class="ring" viewBox="0 0 172 172"><circle cx="86" cy="86" r="78" stroke="#12291f"/><circle class="a" id="ringA" cx="86" cy="86" r="78" stroke-dasharray="490" stroke-dashoffset="0"/><text x="86" y="84" text-anchor="middle" fill="#f3f6ee" style="font:600 30px Unbounded,sans-serif;letter-spacing:-1.500px">${F(S.base)}</text><text x="86" y="108" text-anchor="middle" fill="#a9c0b4" style="font:600 15px Figtree,sans-serif">F CFA</text></svg>${carteColis()}${cli()}<div class="box ok"><b>La livraison est déjà payée</b><p class="sm">${CFA(S.paye)} bloqués avec ${S.pay}. Tu les reçois à l’arrivée.</p></div>`, btn('accept', 'Accepter', 'pri', au(3.5)) + btn('refuse', 'Refuser', 'sec')],
  approach: () => [`<h2>Va chercher le colis</h2>${guide()}<p class="dim" style="margin:6px 0"><span>Il reste</span> <span data-l="km"></span></p>${carteColis()}${cli()}`, contact('d') + btn('dcancel', 'Je ne peux pas venir', 'sec')],
  photo: () => [`<h2>Prends le colis en photo</h2>${paquet()}<p class="dim">Regarde ce que tu transportes. Si tu as un doute, tu peux refuser.</p>`, btn('colisgo', I.cam + 'Photo prise, je pars', 'pri') + btn('refuse', 'Refuser ce colis', 'sec')],
  ride: () => [`<h2>Livre à ${versOu()}</h2>${guide()}<p class="dim" style="margin:6px 0"><span>Il reste</span> <span data-l="km"></span></p>${recadre()}${carteColis()}<div class="row"><div>Tu gagneras</div><b>${CFA(net())}</b></div>`, contact('d')],
  code: () => [`<h2>Tape le code de ${esc(S.colis.n)}</h2><div class="otp" style="margin:8px 0 12px">${[0, 1, 2, 3].map(i => `<i class="${S.typed[i] ? 'on' : ''}">${S.typed[i] || ''}</i>`).join('')}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-a="key:${k}">${k}</button>`).join('')}</div>`, btn('codeok', 'Remplir le code du destinataire', 'sec')],
};
Object.assign(A, {
  colis: () => { S.colis = { k: 'repas', n: 'Mariama', p: '+227 94 55 03 12' }; S.other = S.urg = null; S.kind = ''; go('colis'); Kadi.dire('h_colis'); }, colisk: k => { S.colis.k = k; up(); }, colisd: k => { S.colis.de = k; Object.assign(HERE, ICI, k ? { x: pris(k).x, y: pris(k).y, n: pris(k).n } : {}); up(); }, colisgo: () => { if (S.ph === 'photo') startRide(); if (!wide()) A.role('client'); },
});

// --- Compagnies de taxis : un compte pour toute la flotte -------------------------------------
const CIE = [2, 3, 4, 5, 6, 7, 8, 9], flotte = () => CIE.map(i => Sim.T[i]);
DV.cie = () => {
  const c = S.cie; if (!c.step) return [`<h2>Ta compagnie dans l’appli</h2><p class="dim">Un seul compte pour tous tes taxis. Tu les vois en direct, avec leurs courses et leurs gains.</p><label class="fld"><span>Nom de la compagnie</span><input id="ciN" value="${esc(c.n)}" maxlength="28"></label><div class="deux"><label class="fld"><span>Numéro fiscal (NIF)</span><input id="ciF" value="${esc(c.nif)}" maxlength="14"></label><label class="fld"><span>Responsable</span><input id="ciR" value="${esc(c.r)}" maxlength="28"></label></div><h3>Tes taxis</h3><div class="chips plq">${flotte().map(t => plate(t)).join('')}</div><p class="dim sm">Chaque plaque est contrôlée, et chaque chauffeur garde ses propres papiers vérifiés.</p>`, btn('ciego', `Vérifier mes ${CIE.length} taxis`)];
  if (c.step === 1) return [`<h2>${c.k < CIE.length ? 'Contrôle des taxis' : 'Tous tes taxis sont en règle'}</h2>${flotte().map((t, i) => `<div class="chk ${c.k > i ? 'on' : ''}"><i>${I.check}</i>${plate(t)}<span class="sm" data-raw>${t.name}</span></div>`).join('')}<p class="dim sm">Plaque officielle et permis du chauffeur contrôlés. L’assurance est obligatoire : on te la rappelle.</p>`, c.k < CIE.length ? '' : btn('cieok', 'Mettre ma compagnie en ligne')];
  return [`<h2>${esc(c.n)} est en ligne</h2><p>Tes ${CIE.length} taxis reçoivent maintenant les courses de l’appli.</p>${coches(['Tu vois où est chaque taxi', 'Tu suis les courses et les gains du jour', 'Tu mets un taxi en pause en un geste', 'Tes chauffeurs gardent leurs notes et leur page'])}`, btn('ciepil', 'Ouvrir le tableau de bord') + btn('dv:', 'Plus tard', 'sec')];
};
const orgs = () => `<div class="chips seg orgs">${[['', 'Toute la plateforme'], ['1', S.cie.n]].map(([k, n]) => `<button data-a="org:${k}" aria-pressed="${!!S.org === !!k}">${esc(n)}</button>`).join('')}</div>`;
function adminCie() {
  const L = flotte().map((t, k) => { const m = S.rides.filter(r => r.t === t.i), n = 5 + (k * 5) % 7 + m.length; return { t, n, v: n * 1000 + (k * 350) % 900 + m.reduce((a, r) => a + r.price, 0) - m.length * 1000, e: t.suspended ? ['Suspendu', '#ff9c94'] : !t.online ? ['En pause', 'var(--dim)'] : t.job ? ['En course', 'var(--solo)'] : t.full ? ['Plein', 'var(--part)'] : ['Libre', 'var(--ink)'] }; }), vol = L.reduce((a, o) => a + o.v, 0), com = Math.round(vol * S.rate / 100), y = $('#admin').scrollTop, on = L.filter(o => o.t.online && !o.t.suspended).length;
  $('#admin').innerHTML = `${orgs()}<h1 data-raw>${esc(S.cie.n)}</h1><p class="cnt">${on} taxis en service sur ${L.length}</p><div class="kp"><div><strong>${F(L.reduce((a, o) => a + o.n, 0))}</strong>courses aujourd’hui</div><div><strong>${CFA(vol)}</strong>payés par les clients</div><div><strong>${CFA(vol - com)}</strong>pour la compagnie</div><div><strong>${N1(L.reduce((a, o) => a + ownNote(o.t), 0) / L.length)}</strong>note moyenne</div></div>
  <div class="ag"><section><h3>Tes taxis en direct</h3><div class="scroll"><table><thead><tr><th>Plaque</th><th>Chauffeur</th><th>Courses</th><th>Recette</th><th></th></tr></thead><tbody>${L.map(({ t, n, v, e }) => `<tr><td>${plate(t)}</td><td><span data-raw>${t.name}</span><br><span class="sm" style="color:${e[1]}">${e[0]}</span></td><td>${n}</td><td>${CFA(v)}</td><td style="text-align:right"><button data-a="ciep:${t.i}" ${t.job ? 'disabled style="opacity:.35"' : ''}>${t.online ? 'Pause' : 'Reprendre'}</button></td></tr>`).join('')}</tbody></table></div></section>
  <section><h3>Partage de la journée</h3><div class="split"><span class="s" style="flex:${100 - S.rate}"><span>Compagnie</span>&nbsp;${CFA(vol - com)}</span><span style="flex:${S.rate + 16};background:var(--ink);justify-content:center">${CFA(com)}</span></div><p class="dim sm">${S.rate} % pour la plateforme. La compagnie paie ensuite ses chauffeurs comme elle veut.</p>
  <h3>Papiers à surveiller</h3><div class="row">${I.shield}<div><b data-raw>${L[2].t.name}</b><br><span class="dim sm">Permis à renouveler dans 20 jours</span></div></div><div class="row">${I.shield}<div><b>${L[5].t.plate}</b><br><span class="dim sm">Rappel : assurance à renouveler dans 12 jours</span></div></div>
  <h3>Responsable</h3><div class="row">${I.me}<div><b data-raw>${esc(S.cie.r)}</b><br><span class="dim sm">NIF ${esc(S.cie.nif)}</span></div></div></section></div>`; trDom($('#admin')); $('#admin').scrollTop = y;
}
Object.assign(A, {
  dev: k => { if (k === 'cie') { S.dv = 'cie'; S.cie.step = 0; S.cie.k = 0; } else S.dev = k; up(); }, ciego: () => { const c = S.cie; c.step = 1; c.k = 0; up(); const iv = setInterval(() => { if (S.dv !== 'cie' || c.step !== 1) return clearInterval(iv); c.k++; up(); if (c.k >= CIE.length) clearInterval(iv); }, 330); },
  cieok: () => { S.cie.step = 2; S.fresh = false; up(); }, ciepil: () => { S.org = true; S.dv = null; S.cie.step = 0; A.role('admin'); $('#admin').scrollTop = 0; }, org: k => { S.org = !!k; admin.force = true; up(); admin.force = false; }, ciep: i => { const t = Sim.T[i]; t.online = !t.online; up(); },
});

// --- Vues de la carte, ciel, nom et slogan de l'appli --------------------------------------------
// Date de Niamey en toutes lettres. Haoussa et zarma : noms des jours et des mois de la base Unicode (CLDR)
const JOURS = { ha: [['Lahadi', 'Litinin', 'Talata', 'Laraba', 'Alhamis', 'Jummaʼa', 'Asabar'], ['Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni', 'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'], (j, n, m) => `${j}, ${n} ga ${m}`],
  dje: [['Alhadi', 'Atinni', 'Atalaata', 'Alarba', 'Alhamisi', 'Alzuma', 'Asibti'], ['Žanwiye', 'Feewiriye', 'Marsi', 'Awiril', 'Me', 'Žuweŋ', 'Žuyye', 'Ut', 'Sektanbur', 'Oktoobur', 'Noowanbur', 'Deesanbur'], (j, n, m) => `${j} ${n} ${m}`] };
const dateNy = () => {
  const L = JOURS[S.lang], d = new Date(Date.now() + 36e5); // Niamey : UTC+1 toute l'année
  return L ? L[2](L[0][d.getUTCDay()], d.getUTCDate(), L[1][d.getUTCMonth()]) : new Date().toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Niamey' });
};
const NOMSAPP = [['Imaza', 'De « yi maza », « fais vite » en haoussa'], ['Kouré', 'Les girafes de Kouré, près de Niamey'], ['Kusa', '« Tout près » en haoussa'], ['Fondo', '« La route » en zarma'], ['Waasu', '« Aller vite » en zarma'], ['Naaru', '« Voyager » en zarma'], ['Zuwa', '« L’arrivée » en haoussa']];
const SOURCES = [['Plan et noms des rues', '© les contributeurs d’OpenStreetMap, et Overture Maps', 'https://www.openstreetmap.org/copyright'], ['Météo de Niamey', 'Prévisions MET Norway, CC BY 4.0', 'https://api.met.no/doc/License'], ['Images satellite', 'Copernicus Sentinel-2, données de 2026 modifiées', 'https://dataspace.copernicus.eu/'], ['Hauteur des bâtiments', 'Google Open Buildings, CC BY 4.0', 'https://sites.research.google/gr/open-buildings/temporal/'], ['Arbres', 'Meta et World Resources Institute, CC BY 4.0', 'https://registry.opendata.aws/dataforgood-fb-forests/'], ['Lune', 'NASA et USGS, mission Clementine, domaine public', 'https://astrogeology.usgs.gov/'], ['Photos de taxis', 'In Old News, sur Pexels, retouchées', 'https://www.pexels.com/@in-old-news-llc-338724185/'], ['Photos de colis', 'Keesha’s Kitchen, Tima Miroshnichenko, Zingks Photography et Roman Odintsov, sur Pexels', 'https://www.pexels.com/license/'], ['Photo de la femme et de l’enfant', '« Could this be the one? », Anna.psiaki, CC BY-SA 4.0, éclaircie, numéro remplacé, même licence', 'https://commons.wikimedia.org/wiki/File:Could_this_be_the_one%3F.jpg'], ['Photo du carrefour vu de la Grande Mosquée', 'Roland Huziaker, CC BY-SA 2.0, recadrée et retouchée', 'https://commons.wikimedia.org/wiki/File:Niamey_from_grand_mosque_theatre_2006.jpg'], ['Photo du fleuve et du pont Kennedy', 'Lars Rosendahl Appelquist, CC BY-SA 4.0, recadrée et retouchée', 'https://commons.wikimedia.org/wiki/File:Niamey,_Niger_5.jpg'], ['Photo du coucher de soleil sur le fleuve', 'Barke11, CC BY-SA 4.0, recadrée et retouchée', 'https://commons.wikimedia.org/wiki/File:Coucher_du_soleil_sur_le_fleuve_Niger_(_Djoliba)_%C3%A0_Niamey._Sunset_Niamey_15.jpg'], ['Photo de l’échangeur Mali Béro', 'Djida jida, CC BY-SA 4.0, recadrée et retouchée', 'https://commons.wikimedia.org/wiki/File:%C3%89changeur_2.jpg'], ['Portraits, voitures des chauffeurs et autres vues de l’accueil', 'personnes inventées, images créées par IA'], ['Voix haoussa et zarma', 'modèle OmniVoice (k2-fsa), voix de départ du corpus WAXAL de Google, CC BY 4.0', 'https://huggingface.co/datasets/google/WaxalNLP'], ['Voix française', 'modèle OmniVoice (k2-fsa), voix donnée à Kyutai, CC0', 'https://huggingface.co/kyutai/tts-voices'], ['Autres voix', 'voix de synthèse créées pour l’appli (Qwen3-TTS, Apache 2.0)'], ['Textes haoussa et zarma', 'provisoires, à faire relire par des locuteurs'], ['Tout le reste', 'personnes, notes, prix et paiements d’exemple, accès à la base de l’État simulé, aucun accord signé']];
// Logo Imaza : le i file, sa tête est le point de rendez-vous sur la carte. Tracés faits par outils-logo/logo.py
const MOT = '<svg class="im" viewBox="-470 -900 4375 930" aria-hidden="true"><path class="v" d="M-236 -478H14M-370 -286H-20M-268 -94H-53"/><path class="t" d="M158 -580L261 -580L363 -580L261 0L56 0zM455 -571L652 -571L618 -343L558 0L354 0L420 -374zM859 -588Q938 -588 987 -555Q1036 -522 1054 -462Q1073 -402 1058 -320L1002 0L798 0L849 -290Q860 -354 837 -388Q814 -422 759 -422Q720 -422 688 -404Q657 -386 635 -353Q614 -320 606 -275L549 -308Q577 -399 625 -462Q673 -524 733 -556Q794 -588 859 -588zM1302 -588Q1381 -588 1430 -555Q1480 -522 1498 -462Q1517 -402 1502 -320L1446 0L1242 0L1293 -290Q1304 -354 1281 -388Q1258 -422 1203 -422Q1164 -422 1132 -404Q1101 -386 1079 -353Q1058 -320 1050 -275L993 -308Q1021 -399 1068 -462Q1116 -524 1177 -556Q1238 -588 1302 -588zM2057 0L2067 -206L2108 -285L2095 -364L2158 -571L2370 -571L2319 -286L2269 0zM2155 -285Q2125 -195 2071 -127Q2018 -59 1948 -22Q1878 16 1797 16Q1713 16 1656 -22Q1599 -59 1575 -128Q1552 -196 1567 -285Q1583 -376 1631 -444Q1679 -512 1749 -550Q1820 -588 1904 -588Q1985 -588 2041 -551Q2098 -513 2128 -446Q2159 -378 2155 -285zM1774 -285Q1767 -243 1778 -210Q1790 -177 1818 -159Q1846 -140 1886 -140Q1928 -140 1968 -159Q2008 -177 2042 -210Q2076 -243 2097 -285Q2091 -328 2068 -361Q2046 -394 2012 -413Q1979 -432 1937 -432Q1897 -432 1862 -413Q1828 -394 1805 -361Q1782 -328 1774 -285zM2337 0L2362 -142L2811 -452L2950 -425L2415 -425L2441 -571L3053 -571L3028 -429L2580 -120L2463 -147L2980 -147L2954 0zM3553 0L3563 -206L3604 -285L3591 -364L3654 -571L3866 -571L3815 -286L3765 0zM3651 -285Q3621 -195 3567 -127Q3514 -59 3444 -22Q3374 16 3293 16Q3209 16 3152 -22Q3095 -59 3071 -128Q3048 -196 3063 -285Q3079 -376 3127 -444Q3175 -512 3245 -550Q3316 -588 3400 -588Q3481 -588 3537 -551Q3594 -513 3624 -446Q3655 -378 3651 -285zM3270 -285Q3263 -243 3274 -210Q3286 -177 3314 -159Q3342 -140 3382 -140Q3424 -140 3464 -159Q3504 -177 3538 -210Q3572 -243 3593 -285Q3587 -328 3564 -361Q3542 -394 3508 -413Q3475 -432 3433 -432Q3393 -432 3358 -413Q3324 -394 3301 -361Q3278 -328 3270 -285z"/><path class="p" fill-rule="evenodd" d="M151 -742a138 138 0 1 0 276 0a138 138 0 1 0 -276 0zM239 -742a50 50 0 1 0 100 0a50 50 0 1 0 -100 0z"/></svg>';
const LOGO = '<svg class="im" viewBox="-470 -900 930 930" aria-hidden="true"><path class="v" d="M-236 -478H14M-370 -286H-20M-268 -94H-53"/><path class="t" d="M158 -580L261 -580L363 -580L261 0L56 0z"/><path class="p" fill-rule="evenodd" d="M151 -742a138 138 0 1 0 276 0a138 138 0 1 0 -276 0zM239 -742a50 50 0 1 0 100 0a50 50 0 1 0 -100 0z"/></svg>';
// Le slogan, en grand sur l'accueil et dit par Kadi au départ : slogan, traduction affichée, phrase de Kadi (voix.js)
const SLOGAN = ['Tafiya\u00a0lafiya', 'Un trajet dans la paix', 'e_tafiya'];
const choix = (act, on, n, d) => `<button class="row" data-a="${act}" aria-pressed="${on}"><div><b data-raw class="nm">${n}</b><br><span class="dim sm">${d}</span></div>${on ? I.check : ''}</button>`;
const panNom = () => { const L = NOMSAPP.map(([n, d]) => choix('nom:' + n, S.app === n, n, d));
  return `<div class="bar"><h2 style="margin:0">Nom de l’appli</h2><button class="ib" data-a="pan:" aria-label="Fermer">${I.x}</button></div><p class="dim sm">Touche un nom pour l’essayer partout dans la maquette.</p>${L[0]}<h3>Autres noms</h3>${L.slice(1).join('')}<p class="dim sm">À vérifier avant de choisir : que la marque et l’adresse internet sont libres.</p>`; };
const slogan = () => SLOGAN;
const marque = () => S.app === 'Imaza' ? MOT : `<b data-raw>${S.app}</b>`;
let panOuvert = '';
function panneau(k = '') { panOuvert = panOuvert === k ? '' : k; if (k) $('#son').hidden = true; outils(); }
// Les trois cartes : futuriste et satellite en 3D, normale en plan simple (peu de données)
const CARTES = { futur: ['Futuriste', 'La ville en lumière et en relief'], sat: ['Satellite', 'Les vraies images de Niamey, en relief'], norm: ['Normale', 'Un plan simple, qui consomme peu'] };
const carte = () => World?.style2 === 'sat' ? 'sat' : World?.lite ? 'norm' : 'futur';
const BAS = ['rep'];
// Petits menus de l'accueil : ils s'ouvrent au-dessus de leur bouton et laissent la photo visible
const DEROULE = ['ciel', 'lg', 'plus'];
const lumieres = () => [['lum:auto', I.heure, 'Auto', Heure.choix === 'auto' && Meteo.choix === 'auto'], ['lum:jour', I.soleil, 'Soleil', Heure.choix === 'jour' && Meteo.choix === 'clair'], ['lum:nuit', I.lune, 'Nuit', Heure.choix === 'nuit'], ['meteo:nuages:1', I.nuage, 'Nuages', Meteo.choix === 'nuages'], ['meteo:pluie:1', I.pluie, 'Pluie', Meteo.choix === 'pluie']];
const deroule = k => (k === 'ciel' ? lumieres() : k === 'lg' ? Object.keys(LANG).map(l => ['lang:' + l, '', `<span data-raw>${LANG[l]}</span>`, S.lang === l])
  : [['start:auto', I.play, 'Regarder la démonstration'], ['pan:visite', I.grille, 'Toutes les fonctions'], ['pan:plans', I.layers, 'La carte'], ['pan:nom', I.star, 'Nom de l’appli']]).map(([a, i, n, on]) => `<button data-a="${a}"${k === 'plus' ? '' : ` role="menuitemradio" aria-checked="${!!on}"`}>${i}<span>${n}</span>${on ? I.check : ''}</button>`).join('');
function poseMenu(e) {
  const b = $(`#menus [data-a="pan:${panOuvert}"]`)?.getBoundingClientRect(); if (!b) return;
  const l = Math.max(12, Math.min(b.left, innerWidth - 12 - e.offsetWidth)), haut = b.top > innerHeight / 2;
  e.style.left = l + 'px'; e.style.top = haut ? 'auto' : b.bottom + 8 + 'px'; e.style.bottom = haut ? innerHeight - b.top + 8 + 'px' : 'auto';
}
addEventListener('click', e => { if (DEROULE.includes(panOuvert) && e.isTrusted && !e.target.closest('#plans,#menus')) panneau(); });
addEventListener('resize', () => { if (DEROULE.includes(panOuvert)) panneau(); });
function outils() {
  const e = $('#plans'); $('#vue').hidden = S.lock || !!S.guard && !small() && S.role !== 'intro'; $('#styl').setAttribute('aria-expanded', panOuvert === 'plans'); $('#pose').setAttribute('aria-pressed', !!S.pose); $('#pose').hidden = S.role === 'admin' || S.role === 'intro' || S.vol != null; document.body.classList.toggle('pose', !!S.pose);
  e.hidden = !panOuvert; e.classList.toggle('grand', panOuvert === 'visite'); e.classList.toggle('enbas', BAS.includes(panOuvert)); const dr = DEROULE.includes(panOuvert); e.classList.toggle('dr', dr); if (!dr) e.style.cssText = ''; $$('#menus button').forEach(b => b.setAttribute('aria-expanded', b.dataset.a === 'pan:' + panOuvert)); if (!panOuvert) { e.dataset.h = ''; return; }
  const h = dr ? deroule(panOuvert) : panOuvert === 'plans' ? `<div class="bar"><h2 style="margin:0">La carte</h2><button class="ib" data-a="pan:" aria-label="Fermer">${I.x}</button></div><div class="vues">${Object.entries(CARTES).map(([k, [n]]) => `<button data-a="style:${k}" aria-pressed="${k === carte()}"><img src="photos/plan-${k}.jpg" alt="" width="148" height="104"><b>${n}</b></button>`).join('')}</div><p class="dim sm" style="margin:0 0 6px">${CARTES[carte()][1]}.</p><button class="row" data-a="survol:0">${I.monde}<div><b>Survol de Niamey</b><br><span class="dim sm">La mosquée, le stade, le fleuve, vus du ciel</span></div></button><button class="row" data-a="reperer:">${I.pin}<div><b>Poser un repère</b><br><span class="dim sm">Ou garde le doigt appuyé sur la carte</span></div></button>`
    : panOuvert === 'rep' ? panRep() : panOuvert === 'visite' ? visite() : panOuvert === 'nom' ? panNom()
    : panOuvert === 'src' ? `<div class="bar"><h2 style="margin:0">Sources</h2><button class="ib" data-a="pan:" aria-label="Fermer">${I.x}</button></div>${SOURCES.map(([n, t, u]) => `<p class="regle sm"><b>${n} :</b> <span>${t}</span>${u ? ` <a href="${u}" target="_blank" rel="noopener">Voir ↗</a>` : ''}</p>`).join('')}<details class="regle sm"><summary><b>Voitures en 3D</b> <span>Modèles CC BY 4.0, repeints et allégés pour Imaza</span></summary>${AUTEURS.map(([n, a, u]) => `<p class="sm" data-raw>${n}, ${a} <a href="https://sketchfab.com/3d-models/${u}" target="_blank" rel="noopener">↗</a></p>`).join('')}<p class="sm"><a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0 ↗</a></p></details>`
    : '';
  if (e.dataset.h !== h + S.lang) { e.dataset.h = h + S.lang; e.innerHTML = h; trDom(e); }
  if (dr) poseMenu(e);
}

// --- Repère posé sur la carte, « Chez moi », lieux favoris -----------------------------------------
const PRES = 170; // au-delà, on donne le nom de la rue plutôt que celui du lieu
const voisin = (x, y) => { // le lieu connu ou la rue la plus proche
  let b = null, bd = 1e9; for (const l of [...Sim.LANDMARKS, ...Sim.PLACES]) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; b = l; } }
  if (bd < PRES) return b.n; const r = Sim.rue(x, y); return r || b.n;
};
function touche(x, y, long) { // un toucher en mode « repère », ou un appui long n'importe quand
  if (!long && !S.pose) return false; if (S.role === 'intro' || S.role === 'admin' || S.vol != null) return true;
  S.pose = false; S.rep = { id: 'rep', n: 'Mon repère', p: voisin(x, y), x: Math.round(x), y: Math.round(y) }; if (S.poseM) { S.poseM = false; A.maisonici(); return true; }
  navigator.vibrate?.(18); panOuvert = 'rep'; $('#son').hidden = true; up(); return true;
}
const panRep = () => { const r = S.rep, libreQ = S.taxi == null && !S.colis; return `<div class="bar"><h2 style="margin:0">Ton repère</h2><button class="ib" data-a="pan:" aria-label="Fermer">${I.x}</button></div><p class="dim" style="margin:0 0 12px"><span>${chez(r)}</span> · <span>${loin(r)}</span></p>${S.taxi == null ? `<button class="pri" data-a="${S.colis ? 'dest:rep' : 'yaller'}" style="width:100%">${S.colis ? 'Livrer ici' : 'Y aller en taxi'}</button>` : ''}<button class="row" data-a="maisonici">${I.maison}<div><b>C’est chez moi</b></div></button><button class="row" data-a="favrep" aria-pressed="${estFav(r)}">${I.star}<div><b>${estFav(r) ? 'Dans tes lieux favoris' : 'Ajouter à mes lieux favoris'}</b></div></button><button class="row" data-a="repx">${I.x}<div><b>Enlever le repère</b></div></button>`; };
// Petites épingles posées par-dessus la carte : repère, maison, lieux favoris
const EP = new Map(), P3 = [0, 0, 0];
function reperes() {
  const box = $('#reps'), on = World.ok && S.ready && !['intro', 'admin'].includes(S.role) && !S.lock && S.vol == null, L = on ? [...(S.fav.maison ? [['m', S.fav.maison, I.maison]] : []), ...S.fav.lieux.map(f => ['f' + (f.id || f), lieu(f), I.star]).filter(q => q[1]), ...(S.rep ? [['r', S.rep, I.pin]] : [])] : [];
  const vus = new Set(); for (const [k, l, ic] of L) { World.ecran(l.x, l.y, P3); if (P3[2] <= 0 || P3[0] < -20 || P3[1] < 40 || P3[0] > innerWidth + 20 || P3[1] > innerHeight + 30) continue; vus.add(k); let e = EP.get(k); if (!e) { e = document.createElement('i'); e.className = 'ep ' + k[0]; e.innerHTML = ic; box.append(e); EP.set(k, e); } e.style.transform = `translate(${P3[0].toFixed(1)}px,${P3[1].toFixed(1)}px)`; }
  EP.forEach((e, k) => { if (!vus.has(k)) { e.remove(); EP.delete(k); } });
}
Object.assign(A, {
  reperer: k => { if (!S.ready) return; if (S.role !== 'client' && S.role !== 'driver') S.role = 'client'; if (S.vol != null) S.vol = null; panOuvert = ''; S.pose = !S.pose; S.poseM = k === 'maison'; S.auto = false; up(); if (S.pose) say(k === 'maison' ? 'Touche la carte, là où tu habites' : 'Touche la carte, là où tu veux'); },
  yaller: () => { panOuvert = ''; S.role = 'client'; S.user.id = true; if (S.other) S.other = null; S.urg = S.colis = null; setDest('rep'); }, repx: () => { S.rep = null; panOuvert = ''; up(); },
  maisonici: () => { S.fav.maison = { id: 'maison', n: 'Chez moi', p: S.rep.p, x: S.rep.x, y: S.rep.y }; S.rep = null; garde(); panOuvert = ''; up(); say('« Chez moi » est enregistré'); },
  favrep: () => { const r = S.rep, k = S.fav.lieux.findIndex(f => memeLieu(f, r)); if (k >= 0) S.fav.lieux.splice(k, 1); else { S.fav.lieux.unshift({ id: 'p' + Date.now().toString(36), n: `Près de ${r.p}`, x: r.x, y: r.y }); S.rep = null; panOuvert = ''; say('Ajouté à tes lieux favoris'); } garde(); up(); },
  favl: () => { const d = S.dest, k = S.fav.lieux.findIndex(f => memeLieu(f, d)); if (k >= 0) S.fav.lieux.splice(k, 1); else S.fav.lieux.unshift(d.id === 'rep' ? { id: 'p' + Date.now().toString(36), n: `Près de ${d.p}`, x: d.x, y: d.y } : d.id); garde(); up(); say(k >= 0 ? 'Enlevé de tes lieux favoris' : 'Ajouté à tes lieux favoris'); },
  favt: i => { i = +i; const L = S.fav.taxis, k = L.indexOf(i); if (k >= 0) L.splice(k, 1); else L.unshift(i); garde(); up(); say(k >= 0 ? 'Enlevé de tes taxis favoris' : 'Ajouté à tes taxis favoris'); },
  typ: k => { S.typ = S.typ === k ? '' : k; up(); }, nb: d => { S.nb = Math.max(1, Math.min(14, S.nb + +d)); up(); },
  cartyp: k => { const t = me(); if (typ(t) === k) return; const c = modeles(t).find(m => typeDe(m) === k); if (!c) return say('Pas de modèle de ce type ici'); t.car = c; t.places = 0; World.recolor(t); up(); },
  places: d => { const t = me(); t.places = Math.max(1, Math.min(18, plc(t) + +d)); up(); },
  zoom: k => { if (World.ok) World.zoom(k === '-' ? 1.5 : 1 / 1.5); },
});
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === '+' || e.key === '=') A.zoom('+'); else if (e.key === '-') A.zoom('-'); });
function accueil() {
  $$('.mark').forEach(m => { const h = (S.role === 'intro' ? '' : I.back) + `<span>${marque()}</span>`; if (m.dataset.h !== h) { m.dataset.h = h; m.innerHTML = h; } }); document.title = S.app;
  $('#slo').textContent = SLOGAN[0]; const se = S.lang === 'ha' ? '' : tr(SLOGAN[1]) + '.'; if ($('#sens').textContent !== se) $('#sens').textContent = se;
  const [, ic, n] = lumieres().find(l => l[3]) || lumieres()[0], M = $('#menus'), h = [['ciel', ic, n, 'Lumière et météo'], ['lg', I.monde, `<span data-raw>${LANG[S.lang]}</span>`, 'Langue'], ['plus', I.grille, 'Découvrir', 'Découvrir']].map(([k, i, t, l]) => `<button data-a="pan:${k}" aria-haspopup="true" aria-expanded="${panOuvert === k}" aria-label="${l}">${i}<span>${t}</span>${I.bas}</button>`).join('');
  if (M.dataset.h !== h + S.lang) { M.dataset.h = h + S.lang; M.innerHTML = h; trDom(M); }
  // Bande qui défile en haut de l'accueil : la météo, puis quelques chiffres de la ville. Le contenu est doublé pour boucler sans saut.
  const Fi = $('#fil'), m = Meteo.lu(), pu = (i, t) => `<span class="pu">${i}<span>${t}</span></span>`, L = [];
  if (Meteo.choix === 'auto') L.push(`<span class="pu te">${m.c > 3 ? I.pluie : m.c > 1 ? I.nuage : ['jour', 'matin'].includes(Heure.lu().ph) ? I.soleil : I.lune}<b data-raw>${m.t} °C</b><span>${Meteo.texte()}</span></span>`);
  L.push(pu(I.taxi, 'Chaque chauffeur est identifié'), pu(I.pin, 'Les vraies rues de Niamey'), pu(I.layers || I.plans || I.pin, '15 000 bâtiments'), pu(I.pin, '11 000 arbres'), pu(I.star, `${Sim.PLACES.length + Sim.LANDMARKS.length} lieux connus`), pu(I.phone, 'Les hôpitaux, en un appel'), pu(veh, `${VILLES.length} villes en bus`));
  const hf = L.join(''); if (Fi.dataset.h !== hf + S.lang) { Fi.dataset.h = hf + S.lang; Fi.innerHTML = `<div><div>${hf}</div><div aria-hidden="true">${hf}</div></div>`; trDom(Fi); }
}
Object.assign(A, {
  pan: k => panneau(k), nom: n => { S.app = n; up(); },
  style: async k => {
    k ||= carte() === 'sat' ? 'futur' : 'sat'; if (k === carte() || A.style.on) return; A.style.on = true; $('#plans').classList.add('charge');
    try { if (k === 'sat') say('Chargement des images satellite'); if (k === 'norm') { if (World.style2 === 'sat') await World.style('futur'); await engine(true); } else { if (World.lite) { S.auto3 = true; await engine(false); } await World.style(k); Diapo.ville(); } }
    catch { say('Les images satellite n’ont pas pu être chargées'); } finally { A.style.on = false; $('#plans').classList.remove('charge'); up(); }
  },
});
addEventListener('input', e => { const v = e.target.value.trim(), i = e.target.id; if (i === 'cN') S.colis.n = v || 'Le destinataire'; else if (i === 'cP') S.colis.p = v; else if (i === 'ciN') S.cie.n = v || 'Ma compagnie'; else if (i === 'ciF') S.cie.nif = v; else if (i === 'ciR') S.cie.r = v; });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (S.pose) { S.pose = false; up(); } else if (panOuvert) panneau(); else if (S.lock) A.unlock(); });

// Quand une nouvelle version de la page arrive, on garde ce que la personne a rempli (sans photo ni code)
{
  const hot = window.claude?.hot, remets = d => { if (!d?.u) return; Object.assign(S.user, d.u); Object.assign(S.cie, d.cie); if (NOMSAPP.some(n => n[0] === d.app)) S.app = d.app; if (d.fav) S.fav = d.fav; if (d.lang && d.lang !== S.lang) A.lang(d.lang); else up(); };
  hot?.snapshot?.(() => ({ u: { name: S.user.name, phone: S.user.phone, trust: S.user.trust }, cie: { n: S.cie.n, nif: S.cie.nif, r: S.cie.r }, app: S.app, fav: S.fav, lang: S.lang }));
  if (hot?.ready) hot.ready(remets); else remets(hot?.data);
}

;
// Les hôpitaux de Niamey : noms et adresses d'OpenStreetMap, numéros trouvés en ligne avec leur source.
// Un toucher appelle, un autre demande une voiture pour y aller (cas léger).
// [nom, type, adresse ou quartier, numéro, source, x, y, objet OpenStreetMap]. Sans numéro sûr : « Numéro à confirmer ».
const SANTE = [
  ["Cabinet Hippocrate","c","Nouveau Marché","","",1899,-1148,"node/4503506267"],
  ["Cabinet ophtalmologique Lumière","c","Baie d’Along","","",1531,-397,"node/4503506258"],
  ["Centre de la Femme et de l’Enfant","s","Plateau 2","","",-2208,2366,"way/789960497"],
  ["Centre de Recherche Médicale et Sanitaire","s","Plateau 2","","",-2510,1596,"node/6518603095"],
  ["Centre de Soins Banga Bana","s","Banga Bana","","",-1791,-3355,"node/3156272872"],
  ["Hôpital universitaire de Lamordé (CHU)","h","Rue de l’Université, Lamordé","","",-3394,-1188,"way/789361621"],
  ["Centre Médical Al-Fayçal","s","Boukoki 1","","",881,1825,"node/5268689327"],
  ["Centre National de Référence de la Drépanocytose","s","Niamey-Bas","","",-17,-1104,"node/7816092808"],
  ["Centre National Dermato-Lèpre","s","Boukoki 2","","",839,2046,"way/273008342"],
  ["Clinique Afoua","c","Tchana-Carré","20753439","g",-1513,1566,"way/453649697"],
  ["Clinique Akika","c","Plateau 2","","",-2577,1250,"node/3191204650"],
  ["Clinique Alissa","c","Zongo","20725766","b",-823,524,"node/12078268171"],
  ["Clinique Avicenne","c","Cité Chinoise","","",-618,4786,"node/11994774266"],
  ["Clinique Baana","c","Abidjan","","",1887,708,"node/11169886472"],
  ["Clinique Bani Bani","c","Nordiré","","",-4570,-2374,"way/1304235873"],
  ["Clinique Couronne Nord","c","Couronne Nord","20734210","g",1486,2801,"node/3123286900"],
  ["Clinique d’Iran","c","Tchana-Carré","20725084","g",-2134,1139,"node/3184386466"],
  ["Clinique de la Cité","c","Cité Fayçal","20740742","b",2189,-1247,"node/6602241843"],
  ["Clinique Dicko","c","","","",-3458,5385,"node/12495583019"],
  ["Clinique Fanta, pour les enfants","c","Avenue de l’Afrique, Gamkalley Golley","20741172","g",1916,-3114,"node/4402185707"],
  ["Clinique Gamkalé","c","Corniche de Gamkalley","94259582","m",966,-2442,"node/8645199345"],
  ["Clinique Handarya","c","Sonuci","","",-4675,3240,"node/12585455671"],
  ["Clinique Harobanda","c","Karadjé","","",-2824,-2514,"node/11146329984"],
  ["Clinique Jean Caba","c","Rue du Président Heinrich Lübke, Terminus","20732108","m",-12,-794,"way/789361620"],
  ["Clinique Lumière","c","Couronne Nord","","",1907,2870,"node/6656089249"],
  ["Clinique Martaba","c","Yantala Haut","20754500","b",-2799,2414,"node/13416077549"],
  ["Clinique Médicale Innovation","c","Bobiel","","",-2202,4878,"way/1128318586"],
  ["Clinique Olivia","c","Couronne Nord","","",2226,2545,"node/6439648185"],
  ["Clinique Omersa","c","Abidjan","","",1081,1118,"node/4486156088"],
  ["Clinique Royale","c","Lazaret","","",341,4186,"node/12081587637"],
  ["Clinique Sahatt","c","Cité Caisse","","",1947,3862,"node/6541106764"],
  ["Clinique Sawki","c","Nord Faisceau","","",1067,6054,"node/11633825644"],
  ["Clinique Zindome","c","Nialga","","",272,-3779,"node/7993359084"],
  ["CSI Bobiel","s","","","",-3193,5068,"node/5050699279"],
  ["CSI de Boukoki","s","Boukoki 2","","",882,2101,"way/789361634"],
  ["CSI de Boukoki 4","s","Boukoki 4","","",1734,2007,"way/450141217"],
  ["CSI de Dar Es Salam","s","Dar Es Salam","","",-780,3995,"way/1158693494"],
  ["CSI de Gamkalé","s","Gamkalley","","",1259,-1991,"node/3792287452"],
  ["CSI de Saga","s","Saga","","",2997,-4717,"node/4402185704"],
  ["CSI de Talladjé","s","Talladjé Koado","","",4421,-1819,"way/454227846"],
  ["CSI et maternité Tassi Konnou","s","Banga Bana","","",-1789,-3361,"node/6207616985"],
  ["CSI Foulan Koira","s","Koira Tegui","","",173,8017,"node/11028070442"],
  ["CSI Karadjé","s","Karadjé","","",-2297,-2208,"way/789361642"],
  ["CSI Koubia","s","","","",-7267,3138,"node/4686701687"],
  ["CSI Koubia Nord","s","","","",-4648,4957,"node/4801205922"],
  ["CSI la République","s","Kalley Centre","","",207,-370,"node/4853219521"],
  ["CSI Lamordé","s","Lamordé","","",-3693,-647,"way/789361638"],
  ["CSI Magama","s","Tchangarey II","","",-840,8833,"node/10565110392"],
  ["CSI Maternité Saguia","s","Saguia","","",-949,-5256,"node/7993544926"],
  ["Dispensaire Arewa","s","Madina","","",1680,1466,"node/5164476831"],
  ["Dispensaire Boukoki","s","Boukoki 2","","",910,2189,"way/1159711722"],
  ["Dispensaire Kirkissoye","s","Kirkissoye","","",75,-3683,"node/7992759029"],
  ["Hôpital CURE, pour les enfants","h","Lazaret","92211261","c",475,4081,"way/313223242"],
  ["Hôpital de Gawèye","h","Gawèye","","",-540,-2941,"way/789361639"],
  ["Hôpital Général de Référence","h","Tchangarey, derrière l’École de la Gendarmerie","81323296","g",-2168,7963,"way/548626314"],
  ["Hôpital National de Niamey","h","Boulevard de la République, Kombo","20723810","g",-1160,-113,"way/308752310"],
  ["Hôpital Makka, pour les yeux","h","Wadata","20340211","g",3781,-501,"way/789361657"],
  ["Hôpital Régional Poudrière","h","Poudrière","","",2799,15,"way/442543034"],
  ["Maternité Boukoki","m","Boukoki 2","","",816,2204,"node/2724924473"],
  ["Maternité Dan Gao","m","Route de Filingué","98142340","g",3485,1778,"node/5910644032"],
  ["Maternité Issaka Gazobi","m","Deizeibon","20733414","g",-49,-425,"way/789361633"],
  ["Maternité Poudrière","m","Poudrière","","",2795,61,"way/789361637"],
  ["Maternité Yantala","m","","","",-2121,2461,"node/3180666842"],
  ["Polyclinique Alhamdoulilahi","c","Banga Bana","","",-1585,-3177,"node/3156272879"],
  ["Polyclinique Magori","c","Avenue de la Liberté, rond-point 6e","20741291","m",1768,-1176,"way/789361623"],
  ["Polyclinique Wangari","c","Boukoki 3","","",-310,2070,"node/5460598123"],
  ["Hôpital de l’Amitié Turquie-Niger","h","","","",,,""],
  ["Clinique Pasteur","c","Deizeibon","20725016","g",,,""],
  ["Clinique Alhéri","c","","20733002","g",,,""],
  ["Clinique de l’Humanité","c","","20755369","g",,,""],
  ["Clinique La Mathere","c","","20753870","g",,,""],
  ["Clinique médicale Lacouroussou","c","","20733939","g",,,""],
  ["Clinique Talfi Idrissa","c","Route de Filingué","20733154","g",,,""],
  ["Clinique Mamar Kassey","c","Yantala","","",,,""],
  ["Centre médical La Grâce","s","Goudel","99199090","g",,,""],
  ["Santé Plus","c","Karadjé","20315218","g",,,""],
  ["Myriam de Nazareth","c","Lazaret","98138885","g",,,""],
  ["Cabinet Rayane","c","Talladjé","88003737","g",,,""],
  ["Clinique Jean Gakpé","c","Goudel","92984032","g",,,""],
  ["Cabinet Santé pour tous","c","Aéroport","97575856","g",,,""],
  ["Clinique Sonuci","c","Sonuci Koubia","92320900","j",,,""]
].map(([n, k, a, t, s, x, y, u], i) => ({ id: 'h' + i, i, n, k, a, t, s, x, y, u }));
const SRC_T = { g: ['Go Africa Online', 'https://www.goafricaonline.com/ne/annuaire/hopitaux'], m: ['ministère japonais des Affaires étrangères', 'https://www.mofa.go.jp/mofaj/toko/medi/africa/niger.html'], c: ['CURE Niger', 'https://niger.cure.org/hospital'], j: ['Manje Health', 'https://manjehealth.com/hospitals/6669eaad989dbff18e31ebc6'], b: ['MBA Niger', 'https://www.mbaniger.com/liste-des-pharmacies-et-centres-medicaux-conventionnes'] };
const SOINS = { h: ['Hôpitaux', 'Hôpital', 'Appeler l’hôpital'], m: ['Maternités', 'Maternité', 'Appeler la maternité'], c: ['Cliniques', 'Clinique', 'Appeler la clinique'], s: ['Centres de santé', 'Centre de santé', 'Appeler le centre'] };
const tel8 = t => t.replace(/(..)(?=.)/g, '$1 '), surPlan = o => o.x != null && Math.abs(o.x) < 2880 && Math.abs(o.y) < 2140, ecartH = o => o.x == null ? 1e9 : Math.hypot(o.x - HERE.x, o.y - HERE.y);
const ficheH = o => `<article class="hopi"><div class="hh"><i>${I.croix}</i><div><b data-raw>${o.n}</b><p class="dim sm"><span>${SOINS[o.k][1]}</span>${o.a ? `<span data-raw>, ${o.a}</span>` : ''}</p></div>${o.x != null ? `<span class="dim sm" data-raw>${loin(o)}</span>` : ''}</div><div class="hb">${o.t ? `<a class="pri" href="tel:+227${o.t}" data-num="${o.t}">${I.phone}<span><span>${SOINS[o.k][2]}</span><b data-raw>${tel8(o.t)}</b></span></a>` : '<span class="dim sm nonum">Numéro à confirmer</span>'}${surPlan(o) ? `<button class="sec" data-a="hopva:${o.i}">Y aller</button>` : o.u ? `<a class="sec" href="https://www.openstreetmap.org/${o.u}" target="_blank" rel="noopener">Plan ↗</a>` : ''}</div></article>`;
const triH = (a, b) => !a.t - !b.t || ecartH(a) - ecartH(b), proches = n => SANTE.filter(o => o.k === 'h' && o.t).sort((a, b) => ecartH(a) - ecartH(b)).slice(0, n);
const listeH = () => { const q = plain(S.hopq.trim()), L = SANTE.filter(o => q.length > 1 ? plain(o.n + ' ' + o.a + ' ' + SOINS[o.k][1]).includes(q) : o.k === S.hopk).sort(triH); return L.map(ficheH).join('') || '<p class="dim">Aucun lieu trouvé. Essaie un autre nom.</p>'; };
Object.assign(S, { hopq: '', hopk: 'h', hopc: null });
CV.hops = () => [`<h2>Les hôpitaux de Niamey</h2><label class="fld" style="margin:4px 0 8px"><input id="hq" type="search" placeholder="Un nom, un quartier…" aria-label="Un nom, un quartier…" value="${esc(S.hopq)}" autocomplete="off"></label><div class="chips seg soins">${Object.entries(SOINS).map(([k, [n]]) => `<button data-a="hopk:${k}" aria-pressed="${S.hopk === k}"><span>${n}</span> <span data-raw class="dim">${SANTE.filter(o => o.k === k).length}</span></button>`).join('')}</div><div id="hl">${listeH()}</div><p class="dim sm" style="margin-top:14px"><span>Numéros trouvés en ligne, à confirmer :</span> <span data-raw>${Object.values(SRC_T).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}.</span> <span>Adresses :</span> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© les contributeurs d’OpenStreetMap</a>.</p>`, ''];
Object.assign(A, {
  hops: () => { S.hopq = ''; S.cv = 'hops'; up(); $('#client .body').scrollTop = 0; if (!S.vuH) { S.vuH = true; Kadi.dire('h_hops'); } }, hopk: k => { S.hopk = k; S.hopq = ''; up(); },
  // « Y aller » : l'hôpital choisi devient la destination, il reste à dire pourquoi et à combien
  hopva: i => { const o = SANTE[i]; S.hopc = { id: o.id, n: o.n, x: o.x, y: o.y }; S.role = 'client'; S.tel = null; S.urg = { k: null }; S.cv = 'urg'; up(); $('#client .body').scrollTop = 0; },
});
addEventListener('input', e => { if (e.target.id !== 'hq') return; S.hopq = e.target.value; $('#hl').innerHTML = listeH(); trDom($('#hl')); });
// Sur un ordinateur, le lien « tel: » peut ne rien ouvrir : on copie aussi le numéro
addEventListener('click', e => { const a = e.target.closest('[data-num]'); if (!a) return; try { navigator.clipboard?.writeText('+227' + a.dataset.num).catch(() => {}); } catch {} say('Numéro copié : ' + tel8(a.dataset.num)); });
Object.assign(DIT, { h_hops: 'Voici les hôpitaux de Niamey. Touche Appeler pour les joindre tout de suite.' });

;
// Bus entre Niamey et les villes du Niger : la ville, le jour, les places libres, le siège, le paiement d'avance, puis le billet.
// Rimbo et STM : heures et prix indicatifs, lus sur leurs sites. Autres compagnies et places : exemples. Aucun accord n'est signé. Les gares sont les vraies (OpenStreetMap).
const VILLES = [ // ville, km depuis Niamey, heures de route, jours de départ (0 : dimanche), départs [heure, compagnie, prix lu sur le site de la compagnie le 26-12-2026]
  ['Dosso', 138, 2.5, '0123456', [[7.5, 2, 4000], [9, 1], [12, 2, 4000], [14, 0, 3000], [16, 2, 4000]]], ['Tillabéri', 115, 1.5, '0123456', [[7.5, 3], [10, 5], [15, 3]]], ['Téra', 176, 2.5, '0123456', [[7, 0, 4000], [15, 0, 4000]]],
  ['Gaya', 287, 4, '0123456', [[4.5, 0, 5500], [7, 1], [11, 0, 5500], [13, 3]]], ['Birni N’Konni', 420, 6, '0123456', [[4.5, 0, 8500], [7, 5], [9, 0, 8500], [12, 0, 8500], [14, 0, 8500], [18, 0, 8500]]], ['Tahoua', 546, 8, '0123456', [[4.5, 0, 10500], [7, 1], [9, 0, 10500], [14, 0, 10500], [20, 0, 10500]]],
  ['Maradi', 660, 9, '0123456', [[4.5, 0, 12000], [7, 2, 12000], [9, 0, 12000], [12, 0, 12000], [13.5, 2, 12000], [18, 0, 12000], [20, 0, 12000], [21, 2, 12000]]], ['Zinder', 891, 13, '0123456', [[4.5, 0, 15500], [6, 2, 18000], [9, 0, 15500], [12, 0, 15500], [18, 2, 18000], [20, 0, 15500], [20.5, 2, 18000]]], ['Agadez', 951, 14, '0123456', [[4.5, 0, 25000], [5.5, 2, 20000], [14, 0, 25000], [19, 2, 20000], [20, 0, 25000]]], ['Diffa', 1358, 20, '0123456', [[4.5, 0, 25000], [9, 0, 25000], [12, 0, 25000], [18, 0, 25000]]],
];
const CARS_NE = [ // compagnie, quartier de sa gare, position réelle, écart de prix, confort
  ['Rimbo', 'Couronne Nord', 1913, 2160, 1.06, 'Climatisé'], ['Sonef', 'Boukoki 3', -214, 1869, 1, 'Climatisé'], ['STM', 'Madina', 2081, 1958, .98, 'Climatisé'],
  ['SNTV', 'Gamkalley', 2129, -1979, .92, 'Ventilé'], ['Al Izza', 'Wadata', 3702, -447, 1.03, 'Climatisé'], ['EMA', 'Madina', 2092, 1827, .95, 'Ventilé'],
];
const RANGS = 12, SIEGES = RANGS * 4, H2 = h => { const m = Math.round(h * 60), H = Math.floor(m / 60) % 24, M = String(m % 60).padStart(2, '0'); return S.lang === 'en' ? `${H}:${M}` : `${H} h ${M}`; };
const jourNy = k => new Date(Date.now() + 36e5 + k * 864e5); // date de Niamey (UTC+1), lue avec les fonctions UTC
const nomJour = (d, w = 'long') => JOURS[S.lang] ? JOURS[S.lang][0][d.getUTCDay()] : d.toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: w, timeZone: 'UTC' });
const dateBus = d => JOURS[S.lang] ? JOURS[S.lang][2](JOURS[S.lang][0][d.getUTCDay()], d.getUTCDate(), JOURS[S.lang][1][d.getUTCMonth()]) : d.toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
Object.assign(S, { bus: { e: '', v: 6, j: 1, n: 1, c: null, sel: [], noms: [], taxi: true }, billets: [] });
const jourOk = (v, k) => VILLES[v][3].includes(jourNy(k).getUTCDay());
function departs(v, k) { // les départs d'un jour, avec leurs sièges déjà pris (toujours les mêmes pour un même car)
  if (!jourOk(v, k)) return []; const d = jourNy(k), jour = d.getUTCFullYear() * 400 + d.getUTCMonth() * 31 + d.getUTCDate(), [h, m] = Heure.montre(), now = h + m / 60;
  return VILLES[v][4].map(([t, c, px], i) => {
    const al = hasard(jour * 131 + v * 977 + i * 37), p = Math.max(.08, .95 - k * .1 - al() * .25), pris = new Set(); for (let s = 0; s < SIEGES; s++) if (al() < p) pris.add(s); S.billets.forEach(b => b.cle === `${jour}-${v}-${i}` && b.sel.forEach(s => pris.add(s)));
    return { i, h: t, c: CARS_NE[c], k, v, pris, libres: SIEGES - pris.size, prix: px || Math.round((600 + VILLES[v][1] * 17.6) * CARS_NE[c][4] / 100) * 100, cle: `${jour}-${v}-${i}` };
  }).filter(o => k > 0 || o.h > now + .6);
}
const prochain = (v, k) => { for (let i = k + 1; i < 14; i++) if (departs(v, i).some(o => o.libres >= S.bus.n)) return i; return -1; };
const siege = s => Math.floor(s / 4) * 4 + s % 4 + 1;
function choisit(o, n) { // n places côte à côte si possible, vers l'avant
  const L = [...Array(SIEGES).keys()].filter(s => !o.pris.has(s)); let best = L.slice(0, n), bs = 1e9; for (let i = 0; i + n <= L.length; i++) { const q = L.slice(i, i + n), c = (Math.floor(q[n - 1] / 4) - Math.floor(q[0] / 4)) * 60 + (q[n - 1] - q[0]) * 4 + q[0] * .4; if (c < bs) { bs = c; best = q; } } return best;
}
const totalBus = () => S.bus.c.prix * S.bus.n, veh = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17V6a2 2 0 012-2h12a2 2 0 012 2v11zM4 11h16M12 4v7M7 17v2.500M17 17v2.500M7 14h1.500M15.500 14H17"/></svg>';
const trajet = (o, d) => `<div class="tb"><div><b data-raw>${H2(o.h)}</b><span>Niamey</span></div><i>${veh}</i><div><b data-raw>${H2(o.h + VILLES[o.v][2])}</b><span data-raw>${VILLES[o.v][0]}</span></div></div>${d ? `<p class="dim sm"><span data-raw>${dateBus(jourNy(o.k))}</span> · <span data-raw>${o.c[0]}</span></p>` : ''}`;
const accord = '<p class="dim sm" style="margin-top:14px">Rimbo et STM : heures et prix lus sur leurs sites en décembre 2026. Le reste est un exemple. Aucun accord n’est encore signé.</p><p class="sm"><a href="https://www.rimbortv.net/" target="_blank" rel="noopener">Horaires de Rimbo ↗</a> · <a href="https://stmvoyageurs.com/lignes-horaires" target="_blank" rel="noopener">Horaires de STM ↗</a></p>';
const BUS = {
  '': () => {
    const b = S.bus, V = VILLES[b.v], L = departs(b.v, b.j).filter(o => o.libres >= b.n), p = L.length ? -1 : prochain(b.v, b.j);
    return [`<h2>Bus entre les villes</h2>${S.billets.length ? `<button class="row lead" data-a="busbil:${S.billets.length - 1}">${veh}<div><b>Mon billet</b><br><span class="dim sm" data-raw>${VILLES[S.billets.at(-1).v][0]}, ${dateBus(S.billets.at(-1).date)}</span></div><span class="dim r" aria-hidden="true">›</span></button>` : ''}<h3 style="margin-top:6px">De Niamey vers</h3><div class="chips seg villes">${VILLES.map(([n], i) => `<button data-a="busv:${i}" aria-pressed="${i === b.v}" data-raw>${n}</button>`).join('')}</div><p class="dim sm"><span>${F(V[1])} km</span>, <span>environ ${V[2] % 1 ? H2(V[2]) : V[2] + ' h'} de route</span></p>
      <h3>Quel jour ?</h3><div class="jours">${[...Array(14).keys()].map(k => { const d = jourNy(k); return `<button data-a="busj:${k}" aria-pressed="${k === b.j}" ${jourOk(b.v, k) ? '' : 'disabled'} aria-label="${dateBus(d)}"><span data-raw>${nomJour(d, 'short').slice(0, 7)}</span><b data-raw>${d.getUTCDate()}</b></button>`; }).join('')}</div>${pas('busn', b.n, 'Combien de personnes ?')}
      <h3>${L.length > 1 ? `${L.length} départs` : L.length ? '1 départ' : 'Plus de place ce jour-là'}</h3>${L.map(o => `<button class="row car" data-a="busd:${o.i}"><b class="hd" data-raw>${H2(o.h)}</b><div><b data-raw>${o.c[0]}</b><br><span class="dim sm"><span>${o.c[5]}</span><span data-raw>, ${o.c[1]}</span></span><br><span class="sm ${o.libres < 6 ? 'orr' : 'vrt'}">${o.libres > 1 ? `${o.libres} places libres` : '1 place libre'}</span></div><span class="r"><b>${CFA(o.prix)}</b></span></button>`).join('')}${p > 0 ? btn('busj:' + p, 'Voir le prochain départ', 'sec', 'style="width:100%"') : ''}${accord}`, ''];
  },
  places: () => {
    const b = S.bus, o = b.c; return [`<h2>Choisis ${b.n > 1 ? 'tes places' : 'ta place'}</h2>${trajet(o, 1)}<div class="bus" role="group" aria-label="Plan du bus"><span class="av dim sm">Avant</span>${[...Array(SIEGES).keys()].map(s => `<button data-a="busi:${s}" class="${s % 4 === 2 ? 'g' : ''}" ${o.pris.has(s) ? 'disabled' : ''} aria-pressed="${b.sel.includes(s)}" aria-label="${siege(s)}"><span data-raw>${siege(s)}</span></button>`).join('')}</div><div class="chips leg"><span><i class="sw s"></i>Ta place</span><span><i class="sw v"></i>Libre</span><span><i class="sw o"></i>Prise</span></div>`, btn('buse:noms', `Continuer, ${CFA(totalBus())}`, 'pri', b.sel.length === b.n ? '' : 'disabled')];
  },
  noms: () => {
    const b = S.bus; return [`<h2>Qui voyage ?</h2>${b.sel.map((s, i) => `<label class="fld"><span data-raw>${tr('Place')} ${siege(s)}</span><input data-pax="${i}" value="${esc(b.noms[i] ?? (i ? '' : S.user.name))}" placeholder="Nom et prénom" maxlength="40"></label>`).join('')}<button class="row" data-a="bust" aria-pressed="${b.taxi}">${I.taxi}<div><b>Un taxi pour aller à la gare</b><br><span class="dim sm">Il vient te chercher à ${H2((b.c.h - 1.25 + 24) % 24)}</span></div><i class="inter ${b.taxi ? 'on' : ''}" aria-hidden="true"></i></button><div class="box sm">Prends ta pièce d’identité pour le voyage. Bagages et annulation : selon les règles de la compagnie.</div>`, btn('buse:payer', 'Continuer')];
  },
  payer: () => [`<h2>Paie ton billet</h2><p class="big" style="margin:10px 0 6px">${F(totalBus())}<small>F CFA</small></p>${trajet(S.bus.c, 1)}<div class="pays">${PAYS.map(([n, c]) => `<button data-a="svc:${n}" aria-pressed="${S.svc === n}" style="background:${c}">${n}${n === 'Zamani Cash' ? '<small>ex Orange Money</small>' : ''}</button>`).join('')}</div>`, btn('buse:pin', `Payer ${CFA(totalBus())} avec ${S.svc}`)],
  pin: () => { const [n, c] = PAYS.find(q => q[0] === S.svc); return [`<div class="svc" style="background:${c}"><b data-raw>${n}</b><span>${S.app} demande un paiement</span><strong>${CFA(totalBus())}</strong><span data-raw>${esc(S.user.phone)}</span></div><p>Dans la vraie appli, ${n} te demande de confirmer sur son propre écran. On ne voit jamais ton code secret.</p>${sim}`, btn('busok', 'Confirmer') + btn('buse:payer', 'Changer de moyen de paiement', 'sec')]; },
  billet: () => {
    const t = S.billets[S.bus.vu ?? S.billets.length - 1], o = t.o; return [`<h2>Ton billet</h2><div class="billet"><div class="bh"><b data-raw>${o.c[0]}</b><span data-raw>${t.code}</span></div>${trajet(o)}<p class="bd" data-raw>${dateBus(t.date)}</p><div class="bq">${qr(t.txt)}<div><span class="sm">${t.sel.length > 1 ? 'Places' : 'Place'}</span><b data-raw>${t.sel.map(siege).join(', ')}</b><span class="sm">Gare</span><b class="sm" data-raw>${o.c[0]}, ${o.c[1]}</b></div></div><p class="sm" data-raw>${t.noms.map(esc).join(', ')}</p></div>${t.taxi ? `<div class="box" style="display:flex;gap:12px;align-items:center">${I.taxi}<div><b>Ton taxi vient à ${H2((o.h - 1.25 + 24) % 24)}</b><br><span class="dim sm">Il t’emmène à la gare, tu paies la course à part.</span></div></div>` : ''}<p class="dim sm">Le billet arrive aussi par SMS, pour voyager sans internet.</p>`, btn('busgare', 'Aller à la gare en taxi') + btn('buse:', 'Réserver un autre bus', 'sec')];
  },
};
CV.bus = () => BUS[S.bus.e]();
const RETOUR = { places: '', noms: 'places', payer: 'noms', pin: 'payer', billet: '' };
const haut = () => { up(); $('#client .body').scrollTop = 0; };
Object.assign(A, {
  bus: () => { S.role = 'client'; S.bus.e = ''; S.cv = 'bus'; if (!departs(S.bus.v, S.bus.j).length) S.bus.j = Math.max(1, prochain(S.bus.v, 0)); haut(); if (!S.vuB) { S.vuB = true; Kadi.dire('h_bus'); } },
  busv: i => { S.bus.v = +i; if (!departs(+i, S.bus.j).length) S.bus.j = Math.max(1, prochain(+i, 0)); up(); }, busj: k => { S.bus.j = +k; up(); }, busn: d => { S.bus.n = Math.max(1, Math.min(9, S.bus.n + +d)); up(); },
  busd: i => { const b = S.bus; b.c = departs(b.v, b.j).find(o => o.i === +i); b.sel = choisit(b.c, b.n); b.noms = []; b.e = 'places'; haut(); },
  busi: s => { const b = S.bus, k = b.sel.indexOf(+s); if (k >= 0) b.sel.splice(k, 1); else { if (b.sel.length >= b.n) b.sel.shift(); b.sel.push(+s); b.sel.sort((x, y) => x - y); } up(); },
  bust: () => { S.bus.taxi = !S.bus.taxi; up(); }, buse: e => { S.bus.e = e; S.bus.vu = null; haut(); }, busret: () => { const e = RETOUR[S.bus.e]; if (e == null) return A.cv(''); S.bus.e = e; haut(); }, busbil: i => { S.bus.vu = +i; S.bus.e = 'billet'; haut(); },
  busok: () => { const b = S.bus, o = b.c, date = jourNy(o.k), code = 'IMZ-' + (hasard(Date.now())() * 1e8 | 0).toString(36).toUpperCase().slice(0, 4).padEnd(4, '7'), noms = b.sel.map((_, i) => (b.noms[i] ?? (i ? '' : S.user.name)).trim() || `Passager ${i + 1}`); S.billets.push({ o, v: o.v, cle: o.cle, date, sel: [...b.sel], noms, taxi: b.taxi, code, txt: `Exemple Imaza ${code} Niamey-${VILLES[o.v][0]} ${date.toISOString().slice(0, 10)} ${H2(o.h).replace(/\s/g, '')} ${o.c[0]} pl. ${b.sel.map(siege).join(',')}` }); b.vu = null; b.e = 'billet'; haut(); if (!Kadi.on) say('Billet payé et réservé'); Kadi.dire('e_billet'); },
  busgare: () => { const c = S.billets[S.bus.vu ?? S.billets.length - 1].o.c; S.cv = null; S.urg = S.colis = S.other = null; S.user.id = true; setDest({ id: 'gare', n: `Gare ${c[0]}`, p: '', x: c[2], y: c[3] }); },
});
addEventListener('input', e => { const i = e.target.dataset?.pax; if (i != null) S.bus.noms[+i] = e.target.value; });
Object.assign(DIT, { h_bus: 'Choisis ta ville et ton jour. Tu vois les places libres, tu choisis ton siège, et tu paies d’avance avec ton téléphone.', e_billet: 'C’est réservé ! Ton billet est prêt. Viens à la gare trente minutes avant le départ, avec ta pièce d’identité.' });

// Un vrai QR code (version 4, correction L) : il se lit avec un téléphone. 78 octets au plus.
function qr(txt) {
  const N = 33, D = 80, E = 20, b = [...new TextEncoder().encode(txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'"))].slice(0, 78), bits = [], met = (v, n) => { while (n--) bits.push(v >> n & 1); };
  met(4, 4); met(b.length, 8); b.forEach(c => met(c, 8)); met(0, Math.min(4, D * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; d.length < D; p ^= 1) d.push(p ? 17 : 236);
  const ex = [], lg = []; for (let i = 0, v = 1; i < 255; i++) { ex[i] = v; lg[v] = i; v <<= 1; if (v > 255) v ^= 285; } const mul = (a, c) => a && c ? ex[(lg[a] + lg[c]) % 255] : 0;
  let g = [1]; for (let i = 0; i < E; i++) { const n = Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, ex[i]); }); g = n; }
  const r = [...d, ...Array(E).fill(0)]; for (let i = 0; i < D; i++) { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= mul(c, f); }); } const T = [...d, ...r.slice(D)];
  const m = Array.from({ length: N }, () => Array(N).fill(null)), pose = (X, Y, v) => { if (X >= 0 && Y >= 0 && X < N && Y < N) m[Y][X] = v ? 1 : 0; }, F0 = 0b111011111000100, bit = i => F0 >> i & 1;
  for (let i = 0; i < N; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); } for (const [X, Y] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = Math.max(Math.abs(i), Math.abs(j)); pose(X + i, Y + j, q !== 2 && q !== 4); }
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) pose(26 + i, 26 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 0; i < 6; i++) pose(8, i, bit(i)); pose(8, 7, bit(6)); pose(8, 8, bit(7)); pose(7, 8, bit(8)); for (let i = 9; i < 15; i++) pose(14 - i, 8, bit(i)); for (let i = 0; i < 8; i++) pose(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) pose(8, N - 15 + i, bit(i)); pose(8, N - 8, 1);
  let i = 0, p = ''; for (let R = N - 1; R > 0; R -= 2) { if (R === 6) R = 5; for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) { const X = R - j, Y = (R + 1) & 2 ? v : N - 1 - v; if (m[Y][X] === null) { m[Y][X] = ((i < 800 ? T[i >> 3] >> 7 - (i & 7) & 1 : 0) ^ ((X + Y) % 2 === 0 ? 1 : 0)); i++; } } }
  m.forEach((l, Y) => l.forEach((v, X) => { if (v) p += `M${X} ${Y}h1v1h-1z`; })); return `<svg class="qr" viewBox="-2 -2 37 37" role="img" aria-label="Code du billet"><rect x="-2" y="-2" width="37" height="37" fill="#fff"/><path d="${p}" fill="#0b1c17"/></svg>`;
}

;
// Toutes les fonctions, une par une : chaque ligne ouvre directement le bon écran, prêt à être touché.
// Et la voix qui guide le chauffeur.
const VISITE = [
  ['Pour le client', [
    ['cmd', 'taxi', 'Commander un taxi', 'Le prix avant, puis tu paies tout'],
    ['partage', 'me', 'Course partagée', 'Le taxi s’arrête, prend une autre personne et repart'],
    ['moto', 'moto', 'Moto', 'Un seul passager, casque prêté'],
    ['part', 'maison', 'Voiture d’un particulier', 'Un habitant vérifié, avec sa propre voiture'],
    ['luxe', 'star', 'Voiture de luxe', 'Rolls-Royce, Range Rover, Mercedes'],
    ['proche', 'phone', 'Commander pour un proche', 'Même s’il n’a pas l’appli'],
    ['colis', 'box', 'Livraison', 'D’un point A à un point B'],
    ['urg', 'croix', 'Aller à l’hôpital', 'Cas léger : une voiture tout près'],
    ['hops', 'phone', 'Appeler un hôpital', 'Tous les hôpitaux de Niamey, en un geste'],
    ['bus', 'bus', 'Bus entre les villes', 'Le jour, la place, payés d’avance'],
    ['maison', 'maison', 'Chez moi et favoris', 'Tes lieux et tes taxis, en un geste'],
    ['verrou', 'lock', 'Téléphone verrouillé', 'Kadi prévient quand même'],
    ['attente', 'cash', 'Ton taxi est là', '2 minutes gratuites, puis 50 F la minute'],
    ['loin', 'turn', 'Tu t’éloignes trop', 'Un bouton pour le dire au chauffeur'],
    ['sos', 'shield', 'SOS du client', 'Son proche voit où il est'],
    ['notes', 'star', 'Les mieux notés', 'De la semaine et du mois'],
    ['recomp', 'pompe', 'Récompenses du mois', 'Essence pour le chauffeur, trajets pour toi'],
    ['kadi', 'sound', 'Kadi, l’assistante vocale', 'Elle explique et répond aux questions'],
    ['zero', 'phone', 'Sans forfait internet', 'L’appli marche quand même'],
    ['sms', 'sms', 'Sans internet', 'Par SMS ou avec *123#'],
  ]],
  ['Pour le chauffeur', [
    ['devenir', 'me', 'Devenir chauffeur', 'Taxi, moto, particulier ou luxe'],
    ['cie', 'camion', 'Compagnie de taxis', 'Toute la flotte sur un seul compte'],
    ['guidage', 'turn', 'Guidage à la voix', 'Il garde les yeux sur la route'],
    ['vehicule', 'taxi', 'Son véhicule', 'Berline, SUV, minibus, et les places'],
    ['absent', 'x', 'Client absent', 'Il peut partir et garde sa part'],
    ['dsos', 'shield', 'SOS du chauffeur', 'Son proche et l’équipe sont prévenus'],
    ['gains', 'cash', 'Ses gains', 'Aujourd’hui et la semaine'],
  ]],
  ['La carte et le pilotage', [
    ['vol', 'monde', 'Survol de Niamey', 'La mosquée, le stade, le fleuve, vus du ciel'],
    ['sat', 'layers', 'Vue satellite', 'Les vraies images de Niamey, avec la course'],
    ['pont', 'map', 'Le pont Kennedy', 'En relief, avec la course dessus'],
    ['norm', 'map', 'Carte normale', 'Un plan simple, qui consomme peu'],
    ['repere', 'pin', 'Poser un repère', 'Où tu veux sur la carte'],
    ['pluie', 'pluie', 'La pluie', 'Elle tombe aussi dans l’appli'],
    ['pilotage', 'monde', 'Tableau de bord', 'Toute la ville d’un coup d’œil'],
  ]],
];
const visite = () => `<div class="bar"><h2 style="margin:0">Toutes les fonctions</h2><button class="ib" data-a="pan:" aria-label="Fermer">${I.x}</button></div>${S.lang === 'dje' ? '' : '<p class="dim sm" style="margin:0 0 4px">Touche une ligne pour l’ouvrir. La flèche en haut te ramène ici.</p>'}${VISITE.map(([t, l]) => `<h3>${t}</h3><div class="vis">${l.map(([k, i, n, d]) => `<button data-a="voir:${k}">${i === 'bus' ? veh : I[i]}<b>${n}</b>${S.lang === 'dje' ? '' : `<span>${d}</span>`}</button>`).join('')}</div>`).join('')}`;
{
  const neuf = () => {
    S.auto = S.lock = S.sosD = false; S.alert = 0; if (S.taxi != null) cancel(); clearRoute(); S.guard = S.perdu = S.colis = S.urg = S.other = S.detour = S.ecart = S.dv = S.cv = S.dest = null; S.org = S.mini = S.fresh = S.dvBack = S.su.on = false;
    S.pose = false; S.rep = S.pref = null; S.typ = ''; S.nb = 1; S.kind = 'taxi'; S.mode = 's'; S.speed = 1; S.user.id = S.salut = true; S.role = 'client'; S.ph = 'home'; S.t = 0; panOuvert = ''; Kadi.tais();
  };
  const course = m => { setDest('univ'); const t = around(m)[0]?.t || Sim.T.find(q => q.online && !q.job && !q.suspended && !q.lux && q.mode === m); S.esc = { svc: S.svc }; order(t.i); Kadi.tais(); accept(); };
  const roule = (m, p) => { course(m); startRide(); const t = taxi(); Sim.saute(t, t.path.len * p); Kadi.tais(); };
  const SCENES = {
    vol: () => A.survol('0'),
    cmd: () => {}, partage: () => roule('p', .2), luxe: () => { setDest('univ'); A.luxe(); }, moto: () => { setDest('univ'); A.gamme('moto'); }, part: () => { setDest('univ'); A.gamme('part'); }, proche: () => { setDest('univ'); A.other('1'); }, colis: () => A.colis(), urg: () => A.urg(''),
    verrou: () => { course('s'); A.lock(); }, attente: () => { course('s'); const t = taxi(); Sim.saute(t, t.path.len - 70); S.proche = true; Kadi.tais(); }, loin: () => { roule('s', .15); A.detour(); }, sos: () => { roule('s', .3); A.sos(); },
    hops: () => A.hops(), bus: () => A.bus(), pluie: () => { roule('s', .05); S.mini = true; Meteo.choisir('pluie'); }, notes: () => A.cv('top'), recomp: () => A.cv('mois'), kadi: () => A.cv('kadi'), sms: () => A.cv('sms'), zero: () => A.cv('zero'),
    devenir: () => { S.role = 'driver'; S.dv = 'guide'; S.fresh = true; }, cie: () => { S.role = 'driver'; A.dev('cie'); }, guidage: () => { course('s'); Kadi.tais(); S.role = 'driver'; },
    absent: () => { course('s'); Sim.saute(taxi(), taxi().path.len - .3); Sim.tick(.2, t => t === taxi()); go('arrived'); S.wait = 268; S.minute = 4; S.role = 'driver'; Kadi.tais(); }, dsos: () => { roule('s', .3); S.role = 'driver'; A.dsos(); }, gains: () => { S.role = 'driver'; A.dv('gains'); }, vehicule: () => { S.role = 'driver'; S.me = 19; A.dv('page'); },
    sat: () => { roule('s', .05); S.mini = true; A.style('sat'); }, pont: () => { roule('s', 0); const t = taxi(), r = t.path; let d = 0; while (d < r.len && Sim.at(r, d).name !== 'Pont Kennedy') d += 10; Sim.saute(t, d - 90); S.mini = true; }, norm: () => { roule('s', .05); S.mini = true; A.style('norm'); }, maison: () => {}, repere: () => { const p = Sim.PLACES.find(l => l.n === 'Rond-point Hima Adamou'); touche(p.x + 60, p.y - 90, true); }, pilotage: () => { S.role = 'admin'; admin.force = true; },
  };
  A.voir = k => { if (!S.ready || !SCENES[k]) return say('Chargement de la ville…'); visite.y = $('#plans').scrollTop; neuf(); S.visite = true; SCENES[k](); up(); admin.force = false; };
  // La flèche de retour ramène à la liste tant qu'on ne l'a pas fermée
  const { home0, start, pan } = A; A.home0 = () => { home0(); if (S.visite) { panOuvert = 'visite'; up(); $('#plans').scrollTop = visite.y || 0; } }; A.start = r => { S.visite = false; start(r); }; A.pan = k => { if (!k) S.visite = false; pan(k); };
  // Un choix dans un petit menu le referme
  for (const n of ['lang', 'lum', 'meteo']) { const f = A[n]; A[n] = (...a) => { if (DEROULE.includes(panOuvert)) panOuvert = ''; const r = f(...a); outils(); return r; }; }
}

// Survol : la caméra passe d'un grand lieu à l'autre ; un toucher suffit pour y aller en taxi.
const VOL = [
  { id: 'mosquee', n: 'Grande Mosquée', d: 'Son minaret compte 171 marches.', v: 'v_mosquee', x: 2262, y: 893, dist: 210, pitch: .30, yaw: .55 },
  { id: 'seyni', n: 'Stade Général Seyni Kountché', d: 'L’équipe nationale joue ici.', v: 'v_stade', x: -330, y: 1456, dist: 430, pitch: .46, yaw: -1.1 },
  { id: 'marche', n: 'Grand Marché', d: 'Au cœur de la ville.', v: 'v_marche', x: 584, y: 265, dist: 560, pitch: .50, yaw: .4 },
  { id: 'gaweye', n: 'Palais des congrès, Hôtel Gaweye', d: 'Au bord du fleuve Niger.', v: 'v_congres', x: -705, y: -530, dist: 430, pitch: .32, yaw: 2.6 },
  { id: 'pont', n: 'Pont Kennedy', d: 'Il relie les deux rives du fleuve.', v: 'v_pont', x: -870, y: -1030, dist: 620, pitch: .30, yaw: -.75 },
];
Object.assign(DIT, { v_mosquee: 'Voici la Grande Mosquée de Niamey. Son minaret compte plus de 170 marches.', v_stade: 'Le stade Général Seyni Kountché. C’est ici que joue l’équipe nationale.', v_marche: 'Le Grand Marché, au cœur de la ville.', v_congres: 'Le Palais des congrès et l’hôtel Gaweye, au bord du fleuve Niger.', v_pont: 'Et voici le pont Kennedy, qui relie les deux rives du fleuve.' });
function survol(dt) { // un lieu toutes les 11 secondes, tant qu'on ne touche pas la carte
  const e = $('#vol'), on = S.vol != null; if (dt) { if (on && !World.manual && (S.volT += dt) > 11) A.survol((S.vol + 1) % VOL.length); return; }
  e.hidden = !on; if (!on) return void (e.dataset.h = ''); const l = VOL[S.vol], h = `<div class="bar"><span class="dim sm">Survol de Niamey</span><span class="pts" aria-hidden="true">${VOL.map((_, i) => `<i${i === S.vol ? ' class="on"' : ''}></i>`).join('')}</span><button class="ib" data-a="survol:x" aria-label="Fermer">${I.x}</button></div><h2 data-raw>${l.n}</h2><p class="dim">${l.d}</p><div class="cmdvol"><button class="ib" data-a="survol:${(S.vol + VOL.length - 1) % VOL.length}" aria-label="Lieu précédent">${I.back}</button>${S.taxi != null ? '<button class="pri" data-a="survol:x">Revenir à la course</button>' : '<button class="pri" data-a="voldest">Y aller en taxi</button>'}<button class="ib suiv" data-a="survol:${(S.vol + 1) % VOL.length}" aria-label="Lieu suivant">${I.back}</button></div>`;
  if (e.dataset.h !== h + S.lang) { e.dataset.h = h + S.lang; e.innerHTML = h; trDom(e); }
}
Object.assign(A, {
  survol: k => { if (!S.ready) return say('Chargement de la ville…'); if (k === 'x') { S.vol = null; Kadi.tais(); if (S.visite) panOuvert = 'visite'; return up(); } if (S.role === 'intro' || S.role === 'admin') { S.role = 'client'; } S.auto = false; S.pose = false; panOuvert = ''; S.vol = +k; S.volT = 0; Kadi.tais(); Kadi.dire(VOL[S.vol].v); up(); },
  voldest: () => { const l = VOL[S.vol]; S.vol = null; S.visite = false; Kadi.tais(); if (S.taxi != null) return up(); S.user.id = true; S.role = 'client'; A.dest(l.id === 'seyni' || l.id === 'pont' ? Sim.PLACES.find(p => p.n === l.n).id : l.id); },
});

Object.assign(DIT, { c_gl: 'Dans 200 mètres, tourne à gauche.', c_gr: 'Dans 200 mètres, tourne à droite.', c_l: 'Maintenant, tourne à gauche.', c_r: 'Maintenant, tourne à droite.', c_droit: 'Continue tout droit, c’est la bonne route.', c_pres: 'Tu arrives. Ton client est juste devant toi.', c_dest: 'La destination est juste devant toi. Arrête-toi quand tu peux.', c_code: 'Demande le code au client. Quatre chiffres, et c’est parti.' });
// Guidage parlé : seulement quand on regarde le téléphone du chauffeur, et jamais par-dessus une autre phrase
function guideVoix() {
  if (S.role !== 'driver' || rythme.k > 3.6 || S.detour || S.dv || S.guard) return; const u = turn(); if (!u) return; const id = Math.round((taxi().d + u.d) / 6) + u.s, g = S.gv && S.gv.id === id ? S.gv : S.gv = { id, n: 0, neuf: true };
  if (Kadi.dit) return; const dit = (n, k) => { g.n = n; g.neuf = false; Kadi.dire(k); };
  if (u.s === 'e') { if (u.d < 110 && g.n < 1) dit(1, S.ph === 'ride' ? 'c_dest' : 'c_pres'); else if (g.neuf && u.d > 420) dit(0, 'c_droit'); }
  else if (u.d < 48) { if (g.n < 2) dit(2, 'c_' + u.s); } else if (u.d < 235 && u.d > 140) { if (g.n < 1) dit(1, 'c_g' + u.s); } else if (g.neuf && u.d > 520) dit(0, 'c_droit');
}
