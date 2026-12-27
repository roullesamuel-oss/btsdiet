{
// ================= ÉTAT ET SAUVEGARDE =================
const KEY = 'btsdiet1';
const DAY = 86400000;
const INTERV = [0, 1, 3, 7, 16, 35]; // jours, par boîte
let S = {it:{}, xp:0, streak:0, last:'', focus:'all', delai:8, nbcar:15};
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch(e) {}
let canSave = true;
function save(){ if(!canSave) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) { canSave = false; toast("Sauvegarde impossible sur cet appareil : pense au code de sauvegarde."); } }
function today(){ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function touchDay(){ const t=today(); if(S.last===t) return; const y=new Date(Date.now()-DAY); const ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate(); S.streak = (S.last===ys) ? S.streak+1 : 1; S.last=t; }
function rec(id, ok){
  const now = Date.now(); const r = S.it[id] || {b:0,d:0,ok:0,ko:0,s:0};
  // Une bonne réponse redonnée avant la date prévue ne fait pas monter de niveau : il faut du temps entre deux succès.
  if (ok && r.b > 0 && now < r.d) { r.ok++; S.xp += 3; }
  else if (ok) { r.b = Math.min(r.b+1, 5); r.ok++; r.d = now + INTERV[r.b]*DAY; S.xp += 10; }
  else { r.b = 0; r.ko++; r.d = now + 10*60000; S.xp += 2; }
  r.s = now; S.it[id] = r; touchDay(); save(); majXP();
}

// ================= OUTILS =================
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = (a,n) => shuf(a).slice(0,n);
const blocOf = t => THEMES[t] ? THEMES[t].b : 'BC2';
const colOf = t => (BLOCS.find(b => b.id === blocOf(t)) || BLOCS[0]).couleur;
const inFocus = t => S.focus === 'all' || blocOf(t) === S.focus;
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const num = s => parseFloat(String(s).replace(/\s/g,'').replace(',', '.'));
const fmt = (n, d=1) => Number(n).toLocaleString('fr-FR', {maximumFractionDigits:d, minimumFractionDigits:0});
const BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2Z" fill="#f2b23a"/><path d="M9 20h6v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 21.5Z" fill="#a1661a"/></svg>';
function memo(txt){ return txt ? `<div class="memo">${BULB}<div><b>Image à retenir</b><br>${esc(txt)}</div></div>` : ''; }
function srcLine(k){ return k ? `<div class="src">Source : ${esc(SRC[k] || k)}</div>` : ''; }
function tag(t){ return `<span class="tag" style="background:${colOf(t)}">${esc((THEMES[t]||{}).nom||t)}</span>`; }
function toast(m){ const d=document.createElement('div'); d.className='toast'; d.textContent=m; document.body.appendChild(d); setTimeout(()=>d.remove(), 2600); }
function majXP(){ $('#xp').textContent = (S.streak>1 ? S.streak+' jours · ' : '') + S.xp + ' pts'; }

// Priorité : à revoir (échu) > points faibles et sujets récents jamais vus > jamais vus > déjà acquis
function prio(id, flags){
  const r = S.it[id]; const now = Date.now();
  if (!r) return (flags && flags.includes('w')) ? 1.5 : (flags && flags.includes('r')) ? 2 : 3;
  if (r.d <= now) return r.ko > 0 && r.b < 2 ? 0.5 : 1;
  return 4 + (r.d - now)/DAY/10;
}
function choose(list, idf, flagf, n){
  return list.map(x => ({x, p: prio(idf(x), flagf ? flagf(x) : '') + Math.random()*0.9}))
    .sort((a,b) => a.p - b.p).slice(0, n).map(o => o.x);
}

// ================= NAVIGATION =================
let cleanup = null;
function screen(title, html, back=true){
  if (cleanup) { try { cleanup(); } catch(e){} cleanup = null; }
  document.body.classList.remove('night');
  $('#ttl').textContent = title; $('#back').hidden = !back;
  app.innerHTML = html; window.scrollTo(0,0);
}
$('#back').addEventListener('click', home);

// ================= ACCUEIL =================
const TILES = [
  ['quiz','Quiz express','10 questions, tes points faibles d’abord','M4 5h16v10H9l-5 4Z','#e0502f'],
  ['vf','Vrai ou faux','60 secondes chrono','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2','#7c3aed'],
  ['confs','Cours en conférence','Une histoire, des schémas, lus à voix haute','M4 5h16v11H4Zm8 11v4m-4 0h8M8 12l3-3 2 2 3-3','#0d5446'],
  ['ecoute','À écouter','Podcasts et conférences sur internet','M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1Zm16 0h-3v6h2a1 1 0 0 0 1-1Z','#7c3aed'],
  ['schemas','Tous les schémas','Pour réviser d’un coup d’œil','M4 4h7v7H4Zm9 9h7v7h-7ZM11 7.5h5.5V13','#2563eb'],
  ['paires','Paires de mots','Relie chaque mot à sa définition','M4 6h7v5H4Zm9 7h7v5h-7ZM11 8.5h2v7h-2','#0f766e'],
  ['mot','Le mot juste','Écris et prononce les mots difficiles','M4 18 15 7l2 2L6 20H4Zm12-13 2-2 3 3-2 2','#b45309'],
  ['calc','Calculs','Perte de poids, IMC, besoins, sel','M6 3h12v18H6Zm2 3v3h8V6Zm0 6h2v2H8Zm4 0h2v2h-2Zm4 0v6h-2v-6ZM8 16h2v2H8Zm4 0h2v2h-2Z','#2563eb'],
  ['ordre','Remettre en ordre','Démarches, trajets, étapes','M5 6h14M5 12h10M5 18h6','#c2410c'],
  ['cas','Cas pratiques','Henri, Rose, Inès, Marcel…','M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-7 16c0-4 3-6 7-6s7 2 7 6','#0d5446'],
  ['soir','Cartes du soir','Écran sombre, révision calme','M15 3a8 8 0 1 0 6 13A9 9 0 0 1 15 3Z','#3b4a9c'],
  ['voiture','Mode voiture','Le téléphone lit, tu réponds à voix haute','M5 13l2-6h10l2 6v5h-2v-2H7v2H5Zm2.5 0h9L15 9H9Z','#e0502f'],
  ['fiches','Fiches imagées','Schémas et pense-bêtes par thème','M5 4h10l4 4v12H5Zm9 0v5h5','#b45309'],
  ['progres','Ma progression','Ce qui est acquis, fragile, pas vu','M4 20V10h3v10Zm6 0V4h3v16Zm6 0v-7h3v7Z','#0f766e'],
  ['reglages','Sauvegarde','Code de sauvegarde et réglages','M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7Z','#5b6763']
];
function home(){
  const due = Object.values(S.it).filter(r => r.d <= Date.now()).length;
  const chips = [['all','Tout']].concat(BLOCS.map(b => [b.id, b.court]))
    .map(([id,n]) => `<button class="chip ${S.focus===id?'on':''}" data-f="${id}">${esc(n)}</button>`).join('');
  screen('Mon BTS Diét', `
  <section class="card hero">
    <h2>Partie du jour</h2>
    <p>${due ? due + ' notion' + (due>1?'s':'') + ' à revoir aujourd’hui.' : 'Rien en retard : on avance sur du nouveau.'}</p>
    <button class="big" data-go="quiz">Lancer le quiz express</button>
  </section>
  <div class="chips" role="group" aria-label="Choisir un bloc">${chips}</div>
  <div class="grid">${TILES.map(([k,n,d,p,c]) => `<button class="tile" data-go="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><b>${n}</b><span>${d}</span></button>`).join('')}</div>
  <p class="muted center small">Contenu basé sur le référentiel du BTS Diététique et nutrition (arrêté du 27 novembre 2024). Les sources sont indiquées sous chaque correction.</p>`, false);
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.focus = b.dataset.f; save(); home(); });
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => GO[b.dataset.go]());
}

// ================= QUIZ EXPRESS =================
function vocQuestion(v){
  const autres = pick(VOC.filter(x => x[0] !== v[0]), 3).map(x => x[2]);
  return ['voc:'+v[0], v[1], `Que veut dire « ${v[0]} » ?`, [v[2]].concat(autres), `${v[0]} : ${v[2]}`, v[3], '', ''];
}
function quiz(){
  let pool = QCM.filter(q => inFocus(q[1]));
  if (pool.length < 10) pool = QCM.slice();
  const qs = choose(pool, q => q[0], q => q[7], 9);
  const vpool = VOC.filter(v => inFocus(v[1]));
  const neuf = choose(vpool.length ? vpool : VOC, v => 'voc:'+v[0], null, 1).map(v => { const q = vocQuestion(v); q.isNew = !S.it['voc:'+v[0]]; return q; });
  runQCM('Quiz express', shuf(qs.concat(neuf)), home);
}
function runQCM(title, list, fin, onEnd){
  let i = 0, score = 0; const rates = [];
  function show(){
    const q = list[i]; const ch = shuf(q[3].map((t,k) => ({t, ok:k===0})));
    screen(title, `<div class="prog"><span>Question ${i+1} / ${list.length}</span><span>${score} bonne${score>1?'s':''}</span></div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${i/list.length*100}%;background:var(--tom)"></i></div>
    <div class="card">${q.isNew ? '<span class="tag new">Mot nouveau</span> ' : ''}${tag(q[1])}
      <div class="q">${esc(q[2])}</div>
      <div id="ch">${ch.map((c,k) => `<button class="choice" data-k="${k}">${esc(c.t)}</button>`).join('')}</div>
      <div id="fb"></div></div>`);
    app.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      const k = +b.dataset.k; const good = ch[k].ok;
      app.querySelectorAll('.choice').forEach((x,j) => { x.disabled = true; if (ch[j].ok) x.classList.add('ok'); });
      if (!good) { b.classList.add('ko'); rates.push(q); } else score++;
      rec(q[0], good);
      $('#fb').innerHTML = `<div class="expl ${good?'ok':'ko'}"><b>${good ? 'Bien joué.' : 'Pas tout à fait.'}</b>${esc(q[4])}</div>${memo(q[5])}${dessinRepli(dessinPour(q[0], q[1]), !good)}${srcLine(q[6])}
        <button class="big alt" id="nx">${i+1<list.length ? 'Question suivante' : 'Voir mon score'}</button>`;
      $('#nx').onclick = () => { i++; i < list.length ? show() : end(); };
      $('#fb').scrollIntoView({behavior:'smooth', block:'nearest'});
    });
  }
  function end(){
    if (onEnd) onEnd(score, list.length);
    screen(title, `<div class="card center"><div class="timer">${score} / ${list.length}</div>
      <p>${score===list.length ? 'Sans faute. Ces notions reviendront plus tard pour vérifier qu’elles tiennent.' : score >= list.length*0.7 ? 'Bon travail. Les questions ratées reviendront bientôt.' : 'Les questions ratées reviendront dès la prochaine partie : c’est comme ça qu’on apprend.'}</p></div>
      ${rates.length ? `<div class="card"><b>À revoir</b>${rates.map(q => `<p style="margin:10px 0 2px"><b>${esc(q[2])}</b><br>${esc(q[3][0])}</p>${memo(q[5])}`).join('')}</div>` : ''}
      <div class="row"><button class="big ghost" id="h">Accueil</button><button class="big" id="r">Rejouer</button></div>`);
    $('#h').onclick = home; $('#r').onclick = fin === home ? quiz : fin;
  }
  show();
}

// ================= VRAI OU FAUX CHRONO =================
function vf(){
  let pool = VF.filter(v => inFocus(v[1])); if (pool.length < 15) pool = VF.slice();
  const list = choose(pool, v => 'vf:'+v[0], null, pool.length);
  let i = 0, score = 0, t = 60, done = false; const errs = [];
  screen('Vrai ou faux', `<div class="card"><div class="timer" id="tm">60</div><div class="bar"><i id="tb" style="width:100%;background:var(--tom)"></i></div></div>
    <div class="card"><div id="tg"></div><div class="flash" id="af"></div><div id="fb" class="center muted" style="min-height:48px"></div></div>
    <div class="row"><button class="vfb" style="background:var(--ok)" id="bv">Vrai</button><button class="vfb" style="background:var(--ko)" id="bf">Faux</button></div>`);
  const iv = setInterval(() => { t--; $('#tm').textContent = t; $('#tb').style.width = (t/60*100)+'%'; if (t <= 0) end(); }, 1000);
  cleanup = () => clearInterval(iv);
  function show(){ const v = list[i % list.length]; $('#tg').innerHTML = tag(v[1]); $('#af').textContent = v[2]; }
  function ans(val){
    if (done) return; const v = list[i % list.length]; const good = val === v[3];
    rec('vf:'+v[0], good); if (good) score++; else errs.push(v);
    $('#fb').innerHTML = `<b style="color:var(--${good?'ok':'ko'})">${good?'Oui !':'Non.'}</b> ${esc(v[4])}`;
    i++; show();
  }
  $('#bv').onclick = () => ans(true); $('#bf').onclick = () => ans(false);
  function end(){
    if (done) return; done = true; clearInterval(iv);
    screen('Vrai ou faux', `<div class="card center"><div class="timer">${score} bonne${score>1?'s':''}</div><p>sur ${i} réponse${i>1?'s':''} en 60 secondes.</p></div>
    ${errs.length ? `<div class="card"><b>Tes erreurs</b><ul class="list">${errs.map(v => `<li>${esc(v[2])}<br><b>${v[3]?'Vrai':'Faux'}</b> : ${esc(v[4])}</li>`).join('')}</ul></div>` : ''}
    <div class="row"><button class="big ghost" id="h">Accueil</button><button class="big" id="r">Rejouer</button></div>`);
    $('#h').onclick = home; $('#r').onclick = vf;
  }
  show();
}

// ================= PAIRES =================
function paires(){
  let pool = VOC.filter(v => inFocus(v[1])); if (pool.length < 6) pool = VOC.slice();
  const set = choose(pool, v => 'voc:'+v[0], null, 5);
  const mots = shuf(set), defs = shuf(set);
  let selM = null, found = 0, errs = 0; const raté = new Set();
  screen('Paires de mots', `<p class="muted">Touche un mot, puis sa définition.</p>
    <div class="pairs"><div id="cm" style="display:grid;gap:8px;align-content:start">${mots.map((v,k) => `<button class="pc w" data-m="${k}">${esc(v[0])}</button>`).join('')}</div>
    <div id="cd" style="display:grid;gap:8px;align-content:start">${defs.map((v,k) => `<button class="pc" data-d="${k}">${esc(v[2])}</button>`).join('')}</div></div>
    <div id="fb" style="margin-top:14px"></div>`);
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    if (b.classList.contains('done')) return;
    app.querySelectorAll('[data-m]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selM = +b.dataset.m;
  });
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
    if (selM === null || b.classList.contains('done')) { if (selM === null) toast('Choisis d’abord un mot.'); return; }
    const m = mots[selM], d = defs[+b.dataset.d]; const mb = app.querySelector(`[data-m="${selM}"]`);
    if (m[0] === d[0]) {
      mb.classList.remove('sel'); mb.classList.add('done'); b.classList.add('done'); found++;
      rec('voc:'+m[0], !raté.has(m[0]));
      $('#fb').innerHTML = memo(m[0] + ' : ' + m[3]);
      selM = null;
      if (found === set.length) setTimeout(() => {
        $('#fb').innerHTML = `<div class="card center"><b>Toutes les paires trouvées</b> avec ${errs} erreur${errs>1?'s':''}.</div><div class="row"><button class="big ghost" id="h">Accueil</button><button class="big" id="r">Encore</button></div>`;
        $('#h').onclick = home; $('#r').onclick = paires;
      }, 400);
    } else {
      errs++; raté.add(m[0]); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600);
    }
  });
}

// ================= LE MOT JUSTE =================
let voixFR = null;
function chargeVoix(){ try { const vs = speechSynthesis.getVoices(); voixFR = vs.find(v => /^fr(-|_)FR/i.test(v.lang)) || vs.find(v => /^fr/i.test(v.lang)) || null; } catch(e) {} }
try { chargeVoix(); speechSynthesis.onvoiceschanged = chargeVoix; } catch(e) {}
function dire(txt, rate=1){
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = rate; if (voixFR) u.voice = voixFR;
      u.onend = res; u.onerror = res; speechSynthesis.speak(u);
    } catch(e) { res(); }
  });
}
function mot(){
  let pool = VOC.filter(v => inFocus(v[1])); if (pool.length < 5) pool = VOC.slice();
  const v = choose(pool, v => 'voc:'+v[0], null, 1)[0];
  screen('Le mot juste', `<div class="card">${tag(v[1])}
    <p class="q">${esc(v[2])}</p>${memo(v[3])}
    <label for="in" class="muted">Écris le mot :</label>
    <input class="t" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
    <div class="row" style="margin-bottom:10px"><button class="big ghost" id="ind">Indice</button><button class="big" id="ok">Valider</button></div>
    <div id="fb"></div></div>`);
  let indices = 0;
  $('#ind').onclick = () => {
    indices++;
    $('#fb').innerHTML = indices === 1 ? `<p class="muted">Il commence par « ${esc(v[0].slice(0,2))} » et a ${v[0].length} caractères.</p>` : `<p class="muted">Découpage : <b>${esc(v[4])}</b></p>`;
  };
  const valider = () => {
    const rep = $('#in').value; if (!rep.trim()) return;
    const exact = rep.trim().toLowerCase() === v[0].toLowerCase(); const proche = norm(rep) === norm(v[0]);
    const good = exact || proche; rec('voc:'+v[0], good && indices < 2);
    $('#fb').innerHTML = `<div class="expl ${good?'ok':'ko'}"><b>${exact ? 'Parfait.' : proche ? 'Presque : attention aux accents.' : 'Ce n’est pas ça.'}</b>Le mot est : <b>${esc(v[0])}</b><br>Pour le dire : ${esc(v[4])}</div>${dessinRepli(DESSIN_MOT[v[0]], !good)}
      <div class="row"><button class="big ghost" id="ec">Écouter</button><button class="big alt" id="nx">Mot suivant</button></div>`;
    $('#ec').onclick = () => dire(v[0], 0.8);
    $('#nx').onclick = mot; $('#ok').disabled = true;
  };
  $('#ok').onclick = valider;
  $('#in').addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
}

// ================= CALCULS =================
const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const CALC = [
  () => { const p0 = rnd(52,90), perte = rnd(3,14), p1 = p0 - perte, r = perte/p0*100;
    const classe = r >= 15 ? 'dénutrition sévère (≥ 15 % en 6 mois)' : r >= 10 ? 'critère de dénutrition (≥ 10 % en 6 mois), pas sévère' : r >= 5 ? 'sous 10 % en 6 mois : pas de critère de perte de poids sur 6 mois' : 'perte faible';
    return {id:'calc:perte', q:`Une personne de 75 ans passe de ${p0} kg à ${p1} kg en 6 mois. Quel pourcentage de poids a-t-elle perdu ?`, unit:'%', rep:r, tol:0.3,
      expl:`(${p0} − ${p1}) ÷ ${p0} × 100 = ${perte} ÷ ${p0} × 100 ≈ ${fmt(r)} %. Résultat : ${classe}.`, memo:'On divise toujours par le poids de DÉPART.', src:'HAS21'}; },
  () => { const p = rnd(45,95), t = rnd(150,190)/100, r = p/(t*t);
    return {id:'calc:imc', q:`IMC d'une personne de ${p} kg pour ${fmt(t,2)} m ?`, unit:'kg/m²', rep:r, tol:0.3,
      expl:`IMC = poids ÷ taille² = ${p} ÷ (${fmt(t,2)} × ${fmt(t,2)}) = ${p} ÷ ${fmt(t*t,2)} ≈ ${fmt(r)}. Après 70 ans : < 22 = critère de dénutrition, < 20 = sévère. Avant 70 ans : < 18,5.`, memo:'La taille au carré : on multiplie la taille par elle-même.', src:'HAS21'}; },
  () => { const p = rnd(45,80), max = Math.random() < 0.5;
    return {id:'calc:kcal', q:`Personne âgée dénutrie de ${p} kg. Quel est l'apport énergétique ${max?'MAXIMUM (40 kcal/kg/j)':'MINIMUM (30 kcal/kg/j)'} visé ?`, unit:'kcal/j', rep:p*(max?40:30), tol:5,
      expl:`${p} × ${max?40:30} = ${p*(max?40:30)} kcal/j. L'objectif va de ${p*30} à ${p*40} kcal/j.`, memo:'30-40 kcal/kg/j.', src:'HAS07'}; },
  () => { const p = rnd(45,80), max = Math.random() < 0.5, k = max?1.5:1.2;
    return {id:'calc:prot', q:`Personne âgée dénutrie de ${p} kg. Quel apport en protéines ${max?'MAXIMUM (1,5 g/kg/j)':'MINIMUM (1,2 g/kg/j)'} ?`, unit:'g/j', rep:p*k, tol:1,
      expl:`${p} × ${fmt(k)} ≈ ${fmt(p*k)} g/j. L'objectif va de ${fmt(p*1.2)} à ${fmt(p*1.5)} g/j.`, memo:'1,2 à 1,5 g/kg/j.', src:'HAS07'}; },
  () => { const na = rnd(4,24)*50, r = na*2.5/1000;
    return {id:'calc:sel', q:`Une étiquette indique ${na} mg de sodium pour 100 g. Combien de grammes de sel pour 100 g ?`, unit:'g', rep:r, tol:0.05,
      expl:`${na} mg = ${fmt(na/1000,2)} g de sodium. × 2,5 = ${fmt(r,2)} g de sel pour 100 g. Repère OMS : moins de 5 g de sel par jour.`, memo:'Sodium × 2,5 = sel.', src:'OMS_SEL'}; },
  () => { const g = rnd(5,60), pr = rnd(2,25), l = rnd(1,30), r = g*4+pr*4+l*9;
    return {id:'calc:energie', q:`Un aliment contient pour 100 g : ${g} g de glucides, ${pr} g de protéines, ${l} g de lipides. Combien de kcal pour 100 g ?`, unit:'kcal', rep:r, tol:3,
      expl:`${g} × 4 + ${pr} × 4 + ${l} × 9 = ${g*4} + ${pr*4} + ${l*9} = ${r} kcal.`, memo:'4-4-9-7.', src:'ANC'}; },
  () => { const e = rnd(16,26)*100, pr = rnd(50,110), r = pr*4/e*100;
    return {id:'calc:pctprot', q:`Une journée apporte ${e} kcal dont ${pr} g de protéines. Quelle part de l'énergie vient des protéines ?`, unit:'%', rep:r, tol:1,
      expl:`${pr} × 4 = ${pr*4} kcal. ${pr*4} ÷ ${e} × 100 ≈ ${fmt(r)} %. Repère adulte : 10 à 20 %.`, memo:'On transforme les grammes en kcal avant de faire le pourcentage.', src:'ANC'}; },
  () => { const p0 = rnd(55,85), perte = rnd(3,9), r = perte/p0*100;
    return {id:'calc:perte1', q:`Une personne de 80 ans perd ${perte} kg en 1 mois (poids de départ ${p0} kg). Quel pourcentage ?`, unit:'%', rep:r, tol:0.3,
      expl:`${perte} ÷ ${p0} × 100 ≈ ${fmt(r)} %. En 1 mois : ≥ 5 % = critère de dénutrition, ≥ 10 % = dénutrition sévère. Ici : ${r>=10?'sévère':r>=5?'critère de dénutrition':'pas de critère sur 1 mois'}.`, memo:'Sévère, c’est 10 en 1 ou 15 en 6.', src:'HAS21'}; }
];
function calc(){
  let n = 0, score = 0;
  function show(){
    const c = CALC[rnd(0, CALC.length-1)]();
    screen('Calculs', `<div class="prog"><span>Calcul ${n+1} / 6</span><span>${score} juste${score>1?'s':''}</span></div>
    <div class="card"><span class="tag" style="background:#2563eb">Calcul</span><p class="q">${esc(c.q)}</p>
    <label class="muted" for="in">Ta réponse (en ${esc(c.unit)}) :</label>
    <input class="t" id="in" inputmode="decimal" autocomplete="off" enterkeyhint="done">
    <button class="big" id="ok">Valider</button><div id="fb" style="margin-top:12px"></div></div>`);
    const val = () => {
      const x = num($('#in').value); if (isNaN(x)) { toast('Écris un nombre, par exemple 12,5'); return; }
      const good = Math.abs(x - c.rep) <= c.tol; if (good) score++; rec(c.id, good);
      $('#ok').disabled = true;
      $('#fb').innerHTML = `<div class="expl ${good?'ok':'ko'}"><b>${good ? 'Juste.' : 'Réponse attendue : ' + fmt(c.rep, 2) + ' ' + esc(c.unit)}</b>${esc(c.expl)}</div>${memo(c.memo)}${srcLine(c.src)}
        <button class="big alt" id="nx">${n+1 < 6 ? 'Calcul suivant' : 'Voir mon score'}</button>`;
      $('#nx').onclick = () => { n++; n < 6 ? show() : end(); };
    };
    $('#ok').onclick = val; $('#in').addEventListener('keydown', e => { if (e.key === 'Enter') val(); });
  }
  function end(){
    screen('Calculs', `<div class="card center"><div class="timer">${score} / 6</div><p>Les calculs tombent à l’examen : refais-en souvent, les chiffres changent à chaque fois.</p></div>
    <div class="row"><button class="big ghost" id="h">Accueil</button><button class="big" id="r">Rejouer</button></div>`);
    $('#h').onclick = home; $('#r').onclick = calc;
  }
  show();
}

// ================= REMETTRE EN ORDRE =================
function ordre(){
  let pool = ORDRES.filter(o => inFocus(o[1])); if (!pool.length) pool = ORDRES.slice();
  const o = choose(pool, o => 'o:'+o[0], null, 1)[0];
  const melange = shuf(o[3].map((t,k) => ({t,k})));
  let choisi = [];
  function render(fini){
    screen('Remettre en ordre', `<div class="card">${tag(o[1])}<p class="q">${esc(o[2])}</p>
      <p class="muted">${fini ? '' : 'Touche les étapes dans le bon ordre. Touche une étape choisie pour la retirer.'}</p>
      <div class="ord" id="ch">${choisi.map((c,j) => `<button class="oi ${fini ? (c.k===j?'ok':'ko') : ''}" data-r="${j}"><em>${j+1}</em>${esc(c.t)}</button>`).join('')}
      ${!fini && choisi.length < o[3].length ? `<div class="slot">Étape ${choisi.length+1}…</div>` : ''}</div>
      ${fini ? '' : `<div class="ord">${melange.filter(m => !choisi.includes(m)).map(m => `<button class="oi" data-a="${m.k}">${esc(m.t)}</button>`).join('')}</div>`}
      <div id="fb"></div></div>`);
    if (fini) {
      const bons = choisi.filter((c,j) => c.k === j).length; const good = bons === o[3].length; rec('o:'+o[0], good);
      $('#fb').innerHTML = `<div class="expl ${good?'ok':'ko'}"><b>${good ? 'Tout est dans l’ordre.' : bons + ' / ' + o[3].length + ' bien placées.'}</b>${good ? '' : 'Le bon ordre : ' + o[3].map((t,j) => (j+1)+'. '+t).join(' · ')}</div>${memo(o[4])}
        <div class="row"><button class="big ghost" id="h">Accueil</button><button class="big" id="r">Un autre</button></div>`;
      $('#h').onclick = home; $('#r').onclick = ordre; return;
    }
    app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { choisi.push(melange.find(m => m.k === +b.dataset.a)); render(choisi.length === o[3].length); });
    app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { choisi.splice(+b.dataset.r, 1); render(false); });
  }
  render(false);
}

// ================= CAS PRATIQUES =================
function cas(){
  let pool = CAS.filter(c => inFocus(c[1])); if (!pool.length) pool = CAS.slice();
  screen('Cas pratiques', `<p class="muted">Choisis un cas. Ceux que tu n’as pas encore réussis sont en haut.</p>
    ${choose(pool, c => 'c:'+c[0], null, pool.length).map(c => { const r = S.it['c:'+c[0]];
      return `<button class="tile" style="width:100%;margin-bottom:10px;min-height:0" data-c="${c[0]}"><b>${esc(c[2])}</b><span>${esc(c[3])}</span><span>${r ? (r.b>=2 ? 'Réussi' : 'À retravailler') : 'Pas encore fait'}</span></button>`; }).join('')}`);
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const c = CAS.find(x => x[0] === b.dataset.c);
    const steps = c[4].map((s,k) => ['c:'+c[0]+':'+k, c[1], s[0], s[1], s[2], '', '', '']);
    screen(c[2], `<div class="card"><span class="tag" style="background:${colOf(c[1])}">Cas pratique</span><p class="q">${esc(c[2])}</p><p>${esc(c[3])}</p>
      <button class="big" id="go">Commencer (${steps.length} étapes)</button></div>`);
    $('#go').onclick = () => runQCM(c[2], steps, cas, (sc, tot) => { rec('c:'+c[0], sc/tot >= 0.7); });
  });
}

// ================= CARTES DU SOIR =================
function cartes(){
  let pool = QCM.filter(q => inFocus(q[1])).map(q => ({id:q[0], t:q[1], f:q[2], b:q[3][0], e:q[4], m:q[5]}))
    .concat(VOC.filter(v => inFocus(v[1])).map(v => ({id:'voc:'+v[0], t:v[1], f:v[0], b:v[2], e:'', m:v[3]})));
  if (!pool.length) pool = VOC.map(v => ({id:'voc:'+v[0], t:v[1], f:v[0], b:v[2], e:'', m:v[3]}));
  const list = choose(pool, c => c.id, null, 15); let i = 0, sus = 0;
  function show(){
    const c = list[i];
    screen('Cartes du soir', `<div class="prog"><span>Carte ${i+1} / ${list.length}</span><span>${sus} sue${sus>1?'s':''}</span></div>
      <div class="card fc" id="fc">${tag(c.t)}<div style="margin:14px 0">${esc(c.f)}</div><span class="muted">Touche la carte pour la retourner</span></div><div id="bt"></div>`);
    document.body.classList.add('night');
    $('#fc').onclick = () => {
      $('#fc').innerHTML = `<div style="font-weight:700;margin-bottom:8px">${esc(c.b)}</div>${c.e ? `<div class="small" style="text-align:left">${esc(c.e)}</div>` : ''}<div style="text-align:left;margin-top:10px">${memo(c.m)}</div>`;
      $('#fc').onclick = null;
      $('#bt').innerHTML = `<div class="row"><button class="big ghost" id="non" style="color:#e8ecff">À revoir</button><button class="big alt" id="oui">Je savais</button></div>`;
      $('#non').onclick = () => nx(false); $('#oui').onclick = () => nx(true);
    };
  }
  function nx(ok){ rec(list[i].id, ok); if (ok) sus++; i++; i < list.length ? show() : fin(); }
  function fin(){
    screen('Cartes du soir', `<div class="card center"><div class="timer">${sus} / ${list.length}</div><p>Bonne nuit. Les cartes « à revoir » reviendront demain.</p></div><button class="big ghost" id="h" style="color:#e8ecff">Accueil</button>`);
    document.body.classList.add('night'); $('#h').onclick = home;
  }
  show();
}

// ================= MODE VOITURE =================
function voiture(){
  const ok = 'speechSynthesis' in window;
  screen('Mode voiture', `<div class="card car">
    <p><b>Lance la lecture avant de démarrer.</b> Ne touche pas l’écran en conduisant.</p>
    <p class="muted">Le téléphone lit la question et les réponses, te laisse le temps de répondre à voix haute, puis donne la bonne réponse et l’image à retenir.</p>
    ${ok ? '' : '<p class="expl ko">La lecture à voix haute n’est pas disponible dans ce navigateur.</p>'}
    <div class="row" style="margin:10px 0"><label class="muted">Temps de réflexion<br><select id="dl" class="chip">${[5,8,12,15].map(s => `<option ${S.delai==s?'selected':''} value="${s}">${s} secondes</option>`).join('')}</select></label>
    <label class="muted">Questions<br><select id="nb" class="chip">${[10,15,25,40].map(s => `<option ${S.nbcar==s?'selected':''} value="${s}">${s}</option>`).join('')}</select></label></div>
    <button class="carbtn" id="go" ${ok?'':'disabled'}>Démarrer</button>
    <p class="muted small">Si aucune voix ne se fait entendre hors ligne : réglages du téléphone, synthèse vocale, puis installer la voix française. ${voixFR ? 'Voix trouvée : ' + esc(voixFR.name) + '.' : ''}</p>
    <button class="big ghost" id="test">Tester la voix</button></div>`);
  $('#test').onclick = () => { chargeVoix(); dire('Bonjour Samuel. La voix fonctionne.'); };
  $('#go').onclick = () => { S.delai = +$('#dl').value; S.nbcar = +$('#nb').value; save(); lecture(); };
}
function lecture(){
  let pool = QCM.filter(q => inFocus(q[1])); if (pool.length < 10) pool = QCM.slice();
  const list = choose(pool, q => q[0], q => q[7], S.nbcar);
  let i = 0, stop = false, lock = null;
  try { navigator.wakeLock && navigator.wakeLock.request('screen').then(l => lock = l).catch(()=>{}); } catch(e) {}
  const L = 'ABCD';
  screen('Mode voiture', `<div class="card car"><div class="prog"><span id="cp"></span><span id="ce"></span></div><div class="q" id="cq"></div><div id="cr" class="muted"></div></div>
    <button class="carbtn" id="st" style="background:#5b6763">Arrêter</button>`);
  cleanup = () => { stop = true; try { speechSynthesis.cancel(); } catch(e){} try { lock && lock.release(); } catch(e){} };
  $('#st').onclick = () => { cleanup(); home(); };
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    await dire('Mode voiture. ' + list.length + ' questions. C’est parti.');
    for (i = 0; i < list.length && !stop; i++) {
      const q = list[i]; const ch = shuf(q[3]);
      $('#cp').textContent = 'Question ' + (i+1) + ' / ' + list.length; $('#ce').textContent = (THEMES[q[1]]||{}).nom || '';
      $('#cq').textContent = q[2]; $('#cr').innerHTML = ch.map((c,k) => L[k] + ' : ' + esc(c)).join('<br>');
      await dire('Question ' + (i+1) + '. ' + q[2]); if (stop) break;
      for (let k = 0; k < ch.length && !stop; k++) await dire(L[k] + '. ' + ch[k], 1.05);
      if (stop) break;
      await attendre(S.delai*1000); if (stop) break;
      const bon = L[ch.indexOf(q[3][0])];
      $('#cr').innerHTML = `<div class="expl ok"><b>Réponse ${bon} : ${esc(q[3][0])}</b>${esc(q[4])}</div>${memo(q[5])}`;
      await dire('Réponse ' + bon + '. ' + q[3][0] + '. ' + q[4]); if (stop) break;
      if (q[5]) await dire('Image à retenir. ' + q[5]);
      const r = S.it[q[0]] || {b:0,d:0,ok:0,ko:0,s:0}; r.s = Date.now(); S.it[q[0]] = r; save();
      await attendre(1200);
    }
    if (!stop) { await dire('Fin de la série. Bravo. Les questions reviendront en quiz pour vérifier ce que tu as retenu.'); $('#cq').textContent = 'Série terminée'; $('#cr').textContent = ''; $('#st').textContent = 'Accueil'; $('#st').onclick = home; }
  })();
}

// ================= FICHES IMAGÉES =================
function schemaTube(){
  const st = [['Bouche','Amylase salivaire : l’amidon commence à être coupé. Mâcher, c’est déjà digérer.'],
    ['Œsophage','Simple passage. La dysphagie, c’est quand ce passage se fait mal.'],
    ['Estomac','Acide et pepsine (protéines). Cellules pariétales : acide + facteur intrinsèque, le passeport de la B12.'],
    ['Duodénum','« Douze doigts ». Arrivée de la bile et du suc pancréatique (amylase, lipase, trypsine, bicarbonates). Guichet du fer et du calcium.'],
    ['Jéjunum','Absorption de la plupart des nutriments : glucose, acides aminés, acides gras.'],
    ['Iléon','La dernière frontière : B12 (avec le facteur intrinsèque) et sels biliaires.'],
    ['Côlon','Eau réabsorbée. Le microbiote fermente les fibres : butyrate, le croissant des cellules du côlon.'],
    ['Rectum','Stockage avant évacuation.']];
  const W = 340, y0 = 30, dy = 52;
  const svg = `<svg class="fig" viewBox="0 0 ${W} ${y0+dy*st.length}" role="img" aria-label="Ligne de métro du tube digestif">
    <rect x="40" y="${y0}" width="10" height="${dy*(st.length-1)}" rx="5" fill="#e0502f"/>
    ${st.map((s,k) => `<g class="station" data-s="${k}"><rect x="0" y="${y0+k*dy-22}" width="${W}" height="44" fill="transparent"/>
      <circle cx="45" cy="${y0+k*dy}" r="13" fill="#fff" stroke="#e0502f" stroke-width="5"/>
      <text x="72" y="${y0+k*dy+6}" font-size="18" font-weight="700" fill="currentColor">${s[0]}</text></g>`).join('')}
    <text x="${W-6}" y="16" text-anchor="end" font-size="13" fill="currentColor" opacity=".6">Ligne D, comme digestion</text></svg>`;
  return {svg, st};
}
function fiches(){
  const th = Object.keys(THEMES).filter(t => inFocus(t));
  screen('Fiches imagées', `<p class="muted">Chaque fiche rassemble les définitions et les images à retenir du thème. Tu peux l’écouter.</p>
    ${th.map(t => `<button class="tile" style="width:100%;margin-bottom:10px;min-height:0;border-left:6px solid ${colOf(t)}" data-t="${t}"><b>${esc(THEMES[t].nom)}</b><span>${esc((BLOCS.find(b => b.id === THEMES[t].b)||{}).nom||'')}</span></button>`).join('')}`);
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => fiche(b.dataset.t));
}
function fiche(t){
  const qs = QCM.filter(q => q[1] === t), vs = VOC.filter(v => v[1] === t);
  let sch = '';
  if (t === 'dig') { const {svg} = schemaTube(); sch = `<div class="card"><b>Le métro digestif</b><p class="muted small">Touche une station.</p>${svg}<div id="sti" class="memo" style="margin-top:8px">${BULB}<div>Touche une station pour voir ce qui s’y passe.</div></div></div>`; }
  sch += dessinsDe(t).map(k => dessinCarte(k)).join('');
  const txt = [THEMES[t].nom + '.'].concat(vs.map(v => v[0] + ' : ' + v[2] + ' Image : ' + v[3])).concat(qs.map(q => q[4] + ' ' + (q[5] ? 'Image : ' + q[5] : '')));
  screen(THEMES[t].nom, `${sch}
    <div class="row" style="margin-bottom:14px"><button class="big alt" id="ecf">Écouter la fiche</button><button class="big ghost" id="stf">Stop</button></div>
    ${vs.length ? `<div class="card"><b>Les mots du thème</b>${vs.map(v => `<p style="margin:12px 0 4px"><b>${esc(v[0])}</b> <span class="muted small">(${esc(v[4])})</span><br>${esc(v[2])}</p>${memo(v[3])}`).join('')}</div>` : ''}
    <div class="card"><b>L’essentiel</b>${qs.map(q => `<p style="margin:12px 0 4px">${esc(q[4])}</p>${memo(q[5])}${srcLine(q[6])}`).join('')}</div>`);
  if (t === 'dig') { const {st} = schemaTube(); app.querySelectorAll('.station').forEach(g => g.onclick = () => { const s = st[+g.dataset.s]; $('#sti').innerHTML = BULB + `<div><b>${esc(s[0])}</b><br>${esc(s[1])}</div>`; }); }
  let stop = false; cleanup = () => { stop = true; try { speechSynthesis.cancel(); } catch(e){} };
  $('#ecf').onclick = async () => { stop = false; for (const p of txt) { if (stop) break; await dire(p); } };
  $('#stf').onclick = () => { stop = true; try { speechSynthesis.cancel(); } catch(e){} };
}

// ================= SCHÉMAS =================
const dessinsDe = t => Object.keys(DESSINS).filter(k => DESSINS[k].th.includes(t));
function dessinPour(id, t){ if (DESSIN_Q[id]) return DESSIN_Q[id]; if (id.startsWith('voc:')) return DESSIN_MOT[id.slice(4)]; return null; }
function dessinRepli(k, ouvert){ return k && DESSINS[k] ? `<details class="dess" ${ouvert?'open':''}><summary>Voir le schéma : ${esc(DESSINS[k].t)}</summary>${DESSINS[k].f()}<p class="small">${esc(DESSINS[k].l)}</p></details>` : ''; }
function dessinCarte(k){ const d = DESSINS[k]; return `<div class="card"><b>${esc(d.t)}</b><div style="margin:10px 0">${d.f()}</div><p class="small" style="margin:0">${esc(d.l)}</p></div>`; }
function schemas(){
  const ks = Object.keys(DESSINS).filter(k => DESSINS[k].th.some(inFocus));
  screen('Tous les schémas', ks.length ? ks.map(k => dessinCarte(k)).join('') : '<p class="muted">Pas encore de schéma dans ce bloc. Choisis « Tout » sur l’accueil.</p>');
}

// ================= COURS EN CONFÉRENCE =================
function faiblesse(t){ // nombre d'erreurs pas encore rattrapées dans un thème
  const th = id => { const q = QCM.find(x => x[0] === id); if (q) return q[1];
    if (id.startsWith('voc:')) return (VOC.find(x => 'voc:'+x[0] === id)||[])[1]; if (id.startsWith('vf:')) return (VF.find(x => 'vf:'+x[0] === id)||[])[1];
    if (id.startsWith('o:')) return (ORDRES.find(x => 'o:'+x[0] === id)||[])[1]; return ''; };
  return Object.entries(S.it).reduce((s,[id,r]) => s + (r.ko > 0 && r.b < 2 && th(id) === t ? r.ko : 0), 0);
}
const vu = id => (S.vu || {})[id];
function marquer(id, v){ S.vu = Object.assign({}, S.vu); if (v) S.vu[id] = Date.now(); else delete S.vu[id]; save(); }
function confs(){
  const l = CONFS.slice().sort((a,b) => (vu('conf:'+a[0])?1:0) - (vu('conf:'+b[0])?1:0) || faiblesse(b[1]) - faiblesse(a[1]));
  screen('Cours en conférence', `<p class="muted">Le téléphone raconte, le schéma s’affiche. Ça marche sans internet. Tes points les plus fragiles sont en haut.</p>
    ${l.map(c => `<button class="tile" style="width:100%;margin-bottom:10px;min-height:0;border-left:6px solid ${colOf(c[1])}" data-c="${c[0]}"><b>${esc(c[2])}</b><span>${esc(c[3])}</span><span>${c[4].length} chapitres${vu('conf:'+c[0]) ? ' · Déjà écouté' : ''}</span></button>`).join('')}`);
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => conf(CONFS.find(c => c[0] === b.dataset.c)));
}
function conf(c){
  let i = 0, joue = false, jeton = 0, nuit = false, lock = null; const ch = c[4], parle = 'speechSynthesis' in window;
  screen(c[2], `<div class="prog"><span id="cn"></span><button class="chip" id="nu" style="min-height:44px">Écran sombre</button></div>
    <div class="card"><div class="q" id="ct"></div><div id="cs"></div></div>
    <div class="row" style="margin-bottom:14px"><button class="big ghost" id="pv">Précédent</button><button class="big" id="pl"></button><button class="big ghost" id="sv">Suivant</button></div>
    <div class="card"><p id="cx" style="margin:0"></p></div><div id="cf"></div>
    <p class="muted center small">En voiture : lance la lecture avant de démarrer, et ne touche plus l’écran.</p>`);
  const tais = () => { jeton++; try { speechSynthesis.cancel(); } catch(e){} };
  cleanup = () => { joue = false; tais(); try { lock && lock.release(); } catch(e){} };
  function montre(){
    $('#cn').textContent = 'Chapitre ' + (i+1) + ' / ' + ch.length; $('#ct').textContent = ch[i][0]; const d = DESSINS[ch[i][1]];
    $('#cs').innerHTML = d.f(); $('#cx').innerHTML = ch[i][2].match(/[^.!?…]+[.!?…]+\s*/g).map((p,k) => `<span data-p="${k}">${esc(p)}</span>`).join('');
    $('#pl').textContent = joue ? 'Pause' : 'Écouter'; $('#pv').disabled = i === 0; $('#sv').disabled = i === ch.length-1;
  }
  let ph = 0;
  async function lire(){
    const j = ++jeton;
    while (joue && j === jeton) {
      const ps = [...app.querySelectorAll('[data-p]')];
      if (ph === 0) { await dire(ch[i][0] + '.', 0.98); if (j !== jeton) return; }
      for (; ph < ps.length; ph++) {
        ps.forEach((x,k) => x.classList.toggle('lit', k === ph)); const t = ps[ph].textContent.trim();
        await dire(t, 0.98); if (j !== jeton) return;
        await new Promise(r => setTimeout(r, t.endsWith('…') ? 2500 : 220)); if (j !== jeton) return;
      }
      ph = 0; ps.forEach(x => x.classList.remove('lit'));
      if (i < ch.length-1) { i++; montre(); await new Promise(r => setTimeout(r, 900)); }
      else { joue = false; montre(); fin(); }
    }
  }
  function fin(){ marquer('conf:'+c[0], true); quizBtn(); }
  function quizBtn(){ $('#cf').innerHTML = `<button class="big alt" id="qz" style="margin-bottom:14px">Quiz sur ce cours</button>`; $('#qz').onclick = () => quizConf(c); }
  const va = n => { const etait = joue; tais(); i = n; ph = 0; joue = etait; montre(); if (joue) lire(); };
  $('#pv').onclick = () => { if (i > 0) va(i-1); }; $('#sv').onclick = () => { if (i < ch.length-1) va(i+1); };
  $('#pl').onclick = () => { if (!parle) { toast('Ce navigateur ne sait pas lire à voix haute. Le texte est écrit plus bas.'); return; }
    if (joue) { joue = false; tais(); montre2(); } else { joue = true; montre2(); try { navigator.wakeLock && navigator.wakeLock.request('screen').then(l => lock = l).catch(()=>{}); } catch(e) {} lire(); } };
  const montre2 = () => { $('#pl').textContent = joue ? 'Pause' : 'Écouter'; };
  $('#nu').onclick = () => { nuit = !nuit; document.body.classList.toggle('night', nuit); $('#nu').textContent = nuit ? 'Écran clair' : 'Écran sombre'; };
  montre(); quizBtn();
}
function quizConf(c){
  const mots = VOC.filter(v => c[5].includes(v[0])).map(vocQuestion), qs = QCM.filter(q => c[6].includes(q[0]));
  const reste = choose(QCM.filter(q => q[1] === c[1] && !c[6].includes(q[0])), q => q[0], q => q[7], Math.max(0, 10 - mots.length - qs.length));
  runQCM('Quiz : ' + c[2], shuf(mots.concat(qs, reste)), () => quizConf(c));
}

// ================= À ÉCOUTER =================
let filtreE = 'tout';
function ecoute(){
  const score = r => Math.max(...r[1].map(faiblesse));
  const ths = [...new Set(ECOUTE.flatMap(r => r[1]))];
  const l = ECOUTE.filter(r => filtreE === 'tout' || (filtreE === 'afaire' ? !vu('ec:'+r[0]) : r[1].includes(filtreE)))
    .sort((a,b) => (vu('ec:'+a[0])?1:0) - (vu('ec:'+b[0])?1:0) || score(b) - score(a));
  const reco = ECOUTE.filter(r => !vu('ec:'+r[0])).sort((a,b) => score(b) - score(a))[0];
  const carte = r => `<div class="card"><div>${r[1].map(tag).join(' ')}</div><b>${esc(r[2])}</b>
      <p class="small muted" style="margin:4px 0">${esc(r[3])}<br>${esc(r[5])} · ${esc(r[4])}</p><p style="margin:6px 0 10px">${esc(r[6])}</p>
      ${r[8] ? `<p class="small expl" style="background:var(--img)">${esc(r[8])}</p>` : ''}
      <a class="big alt lien" href="${esc(r[7])}" target="_blank" rel="noopener">${r[5] === 'À lire' ? 'Ouvrir la fiche' : r[5] === 'Vidéo' ? 'Regarder' : 'Écouter'}</a>
      <div class="row" style="margin-top:10px"><button class="big ghost petit" data-v="${r[0]}">${vu('ec:'+r[0]) ? 'Fait ✓' : 'Marquer comme fait'}</button><button class="big ghost petit" data-q="${r[1][0]}">Quiz du thème</button></div></div>`;
  screen('À écouter', `<p class="muted">Il faut internet pour ces liens. Écoute, puis fais le quiz du thème : c’est là que ça rentre.</p>
    ${reco && score(reco) > 0 && filtreE === 'tout' ? `<div class="card hero"><h2 style="font-size:20px">Conseillé pour toi</h2><p style="margin:0">${esc(reco[2])} : tu as encore des erreurs à rattraper sur « ${esc(THEMES[reco[1].slice().sort((a,b) => faiblesse(b)-faiblesse(a))[0]].nom)} ».</p></div>` : ''}
    <div class="chips">${[['tout','Tout'],['afaire','Pas encore fait']].concat(ths.map(t => [t, THEMES[t].nom])).map(([k,n]) => `<button class="chip ${filtreE===k?'on':''}" data-e="${k}">${esc(n)}</button>`).join('')}</div>
    ${l.map(carte).join('') || '<p class="muted">Tu as tout fait ici. Bravo.</p>'}
    <p class="muted small">Liste établie à partir des pages de présentation : personne n’a écouté ces contenus en entier pour les vérifier. En cas de doute, c’est la HAS, l’ANSES ou Santé publique France qui ont raison.</p>`);
  app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { filtreE = b.dataset.e; ecoute(); });
  app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const y = window.scrollY, k = 'ec:'+b.dataset.v; marquer(k, !vu(k)); b.textContent = vu(k) ? 'Fait ✓' : 'Marquer comme fait'; window.scrollTo(0, y); });
  app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => quizTheme(b.dataset.q));
}
function quizTheme(t){
  const qs = choose(QCM.filter(q => q[1] === t), q => q[0], q => q[7], 7), vs = choose(VOC.filter(v => v[1] === t), v => 'voc:'+v[0], null, 3).map(vocQuestion);
  runQCM('Quiz : ' + THEMES[t].nom, shuf(qs.concat(vs)), () => quizTheme(t));
}

// ================= PROGRESSION =================
function progres(){
  const ids = [];
  QCM.forEach(q => ids.push([q[0], q[1]])); VF.forEach(v => ids.push(['vf:'+v[0], v[1]])); VOC.forEach(v => ids.push(['voc:'+v[0], v[1]]));
  ORDRES.forEach(o => ids.push(['o:'+o[0], o[1]])); CAS.forEach(c => ids.push(['c:'+c[0], c[1]]));
  const stat = b => { const l = ids.filter(x => blocOf(x[1]) === b); let a=0,f=0; l.forEach(([id]) => { const r = S.it[id]; if (r) { if (r.b >= 3) a++; else f++; } }); return {n:l.length,a,f}; };
  const tot = BLOCS.map(b => stat(b.id)).reduce((s,x) => ({n:s.n+x.n, a:s.a+x.a, f:s.f+x.f}), {n:0,a:0,f:0});
  const faibles = Object.entries(S.it).filter(([id,r]) => r.ko > 0 && r.b < 2).sort((a,b) => b[1].ko - a[1].ko).slice(0, 12);
  const label = id => { const q = QCM.find(x => x[0] === id); if (q) return q[2];
    if (id.startsWith('voc:')) return 'Mot : ' + id.slice(4); if (id.startsWith('vf:')) { const v = VF.find(x => 'vf:'+x[0] === id); return v ? v[2] : id; }
    if (id.startsWith('o:')) { const o = ORDRES.find(x => 'o:'+x[0] === id); return o ? 'Ordre : ' + o[2] : id; }
    if (id.startsWith('c:')) { const c = CAS.find(x => id.startsWith('c:'+x[0])); return c ? 'Cas : ' + c[2] : id; }
    if (id.startsWith('calc:')) return 'Calcul : ' + ({perte:'perte de poids sur 6 mois', perte1:'perte de poids sur 1 mois', imc:'IMC', kcal:'besoin en énergie', prot:'besoin en protéines', sel:'sodium et sel', energie:'énergie d’un aliment', pctprot:'part des protéines'}[id.slice(5)] || id.slice(5)); return id; };
  const barre = s => `<div class="bar"><i style="width:${s.a/s.n*100}%;background:var(--ok)"></i><i style="width:${s.f/s.n*100}%;background:var(--saf)"></i></div>`;
  screen('Ma progression', `<div class="card"><div class="stat"><b>Tout le programme</b><span>${Math.round(tot.a/tot.n*100)} % acquis</span></div>${barre(tot)}
    <div class="legend"><span><i style="background:var(--ok)"></i>Acquis</span><span><i style="background:var(--saf)"></i>En cours ou fragile</span><span><i style="background:var(--line)"></i>Pas encore vu</span></div>
    <p class="muted small">${S.xp} points · ${S.streak} jour${S.streak>1?'s':''} d’affilée · « acquis » = réussi au moins 3 fois de suite, espacées dans le temps.</p></div>
    <div class="card">${BLOCS.map(b => { const s = stat(b.id); return `<div class="stat"><b>${esc(b.nom)}</b><span>${s.a} / ${s.n}</span></div>${barre(s)}`; }).join('')}</div>
    <div class="card"><b>À revoir en priorité</b>${faibles.length ? `<ul class="list" style="margin-top:8px">${faibles.map(([id,r]) => `<li>${esc(label(id))} <span class="muted small">(${r.ko} erreur${r.ko>1?'s':''})</span></li>`).join('')}</ul>` : '<p class="muted">Rien pour l’instant. Ces notions remontent automatiquement dans les quiz.</p>'}</div>`);
}

// ================= SAUVEGARDE =================
function reglages(){
  let code = ''; try { code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); } catch(e) {}
  screen('Sauvegarde', `<div class="card"><b>Ton code de sauvegarde</b>
    <p class="muted small">Ta progression reste dans ce téléphone. Copie ce code de temps en temps (dans une note ou un mail à toi-même) : il permet de tout récupérer si tu changes de téléphone ou si tu effaces les données.</p>
    <textarea class="t" id="cd" readonly>${esc(code)}</textarea><button class="big alt" id="cp">Copier le code</button></div>
    <div class="card"><b>Restaurer une sauvegarde</b><textarea class="t" id="im" placeholder="Colle ton code ici"></textarea><button class="big" id="rs">Restaurer</button></div>
    <div class="card"><b>Tout effacer</b><p class="muted small">Remet la progression à zéro.</p><button class="big ghost" id="rz">Effacer ma progression</button><div id="cf"></div></div>
    <p class="muted center small">${canSave ? 'Enregistrement automatique actif.' : 'Attention : cet appareil n’enregistre pas. Utilise le code.'}</p>`);
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('Code copié.'); } catch(e) { $('#cd').select(); toast('Sélectionne le texte et copie-le.'); } };
  $('#rs').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#im').value.trim())))); if (!o || typeof o.it !== 'object') throw 0; S = Object.assign(S, o); save(); majXP(); toast('Progression restaurée.'); home(); } catch(e) { toast('Ce code n’est pas valide.'); } };
  $('#rz').onclick = () => { $('#cf').innerHTML = `<p><b>Sûr ?</b> Toute la progression sera perdue.</p><div class="row"><button class="big ghost" id="no">Annuler</button><button class="big" id="yes">Oui, effacer</button></div>`;
    $('#no').onclick = reglages; $('#yes').onclick = () => { S = {it:{}, xp:0, streak:0, last:'', focus:'all', delai:8, nbcar:15}; save(); majXP(); home(); }; };
}

const GO = {quiz, vf, paires, mot, calc, ordre, cas, soir:cartes, voiture, confs, ecoute, schemas, fiches, progres, reglages};
majXP(); home();

// Hors ligne : service worker (seulement en ligne sécurisée)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
}
