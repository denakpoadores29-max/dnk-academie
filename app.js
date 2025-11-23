// DNK ACADÉMIE - static SPA (HTML/CSS/JS)
// Data model stored in localStorage. No backend required.
const COURSES = [
  "Électrotechnique","Électronique","Génie industriel","Maintenance industrielle",
  "Graphisme avec l'IA","Montage vidéo avec l'IA","Community Manager","Facebook ADS",
  "TikTok ADS","Instagram ADS","Maintenance informatique","Création de site web avec l'IA",
  "Monétisation YouTube","Monétisation TikTok","Web Designer","Print On Demand",
  "Création de business IA","Création de vidéo publicitaire avec l'IA","Rédacteur web","Création de photos produit avec l'IA",
  "Création de charte graphique complet avec l'IA"
];

const modalRoot = document.getElementById('modal-root');
const courseGrid = document.getElementById('course-grid');
const btnLogin = document.getElementById('btn-login');
const exploreBtn = document.getElementById('explore-courses');
const signupQuick = document.getElementById('signup-quick');

function uid(){ return 'u_'+Math.random().toString(36).slice(2,9); }

// Simple user system stored in localStorage
function loadState(){
  let s = localStorage.getItem('dnk_state');
  if(s) return JSON.parse(s);
  const defaultState = { users:[], courses: {} };
  // seed course structures
  COURSES.forEach(c=>{
    defaultState.courses[c] = { lessons: generateLessonsFor(c) };
  });
  localStorage.setItem('dnk_state', JSON.stringify(defaultState));
  return defaultState;
}
function saveState(s){ localStorage.setItem('dnk_state', JSON.stringify(s)); }

let state = loadState();
let currentUser = null;

function generateLessonsFor(name){
  // create 8 lessons each with theory + practical
  let arr=[]
  for(let i=1;i<=8;i++){
    arr.push({
      id: name.replace(/\s+/g,'_')+ '_L'+i,
      title: `Module ${i} — ${name.split(' ')[0]} - Théorie`,
      practical: `Exercice pratique ${i} pour ${name}`,
      duration: 10 + Math.floor(Math.random()*30),
      locked: i>1
    });
  }
  return arr;
}

function renderCourses(){
  courseGrid.innerHTML='';
  COURSES.forEach(c=>{
    const card = document.createElement('div');
    card.className='course-card';
    card.innerHTML = `<h3>${c}</h3><p>Formation complète : théorie + pratique. IA-guidance adaptative pour t'emmener du niveau débutant au niveau expert.</p>
      <div class="kv">Durée estimée : 8 modules</div>
      <div style="margin-top:12px"><button class="start" data-course="${c}">Entrer</button></div>`;
    courseGrid.appendChild(card);
  });
  document.querySelectorAll('.start').forEach(b=>b.addEventListener('click', openCourse));
}

function openModal(html){
  modalRoot.innerHTML = `<div class="modal"><button id="close-modal" style="float:right">✖</button>${html}</div>`;
  modalRoot.classList.remove('hidden');
  document.getElementById('close-modal').onclick = ()=>{ modalRoot.classList.add('hidden'); modalRoot.innerHTML=''; }
}

btnLogin.addEventListener('click', ()=> showAuth());
exploreBtn.addEventListener('click', ()=> document.getElementById('courses-section').scrollIntoView({behavior:'smooth'}));
signupQuick.addEventListener('click', ()=> quickSignup());

function quickSignup(){
  const name = prompt('Ton nom complet pour créer ton compte étudiant :');
  if(!name) return alert('Nom requis');
  const id = uid();
  const u = {id, name, role:'student', email: id + '@dnk.local', progress: {}, certs: []};
  state.users.push(u); saveState(state); currentUser = u;
  alert('Compte créé. Tu es connecté en tant que : ' + name);
  openDashboard();
}

function showAuth(){
  const html = `<h2>Connexion / Inscription</h2>
  <div class="grid-2">
    <div>
      <div class="kv">Connexion</div>
      <input id="login-email" class="input" placeholder="email">
      <input id="login-name" class="input" placeholder="Nom">
      <button id="do-login" class="btn btn-primary" style="margin-top:8px">Se connecter</button>
    </div>
    <div>
      <div class="kv">Nouvel étudiant</div>
      <input id="reg-name" class="input" placeholder="Nom complet">
      <input id="reg-email" class="input" placeholder="Email">
      <button id="do-reg" class="btn" style="margin-top:8px;background:var(--yellow)">S'inscrire</button>
      <div class="note">L'administrateur peut créer un compte admin spécial : admin@dnk.local (mot de passe "admin")</div>
    </div>
  </div>`;
  openModal(html);
  document.getElementById('do-reg').onclick = ()=>{
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim() || (uid()+'@dnk.local');
    if(!name){ alert('Nom requis'); return; }
    const u = {id:uid(), name, role:'student', email, progress:{}, certs:[]};
    state.users.push(u); saveState(state); currentUser = u;
    alert('Inscription réussie. Bienvenue ' + name);
    modalRoot.classList.add('hidden'); modalRoot.innerHTML='';
    openDashboard();
  };
  document.getElementById('do-login').onclick = ()=>{
    const email = document.getElementById('login-email').value.trim();
    const name = document.getElementById('login-name').value.trim();
    if(email==='admin@dnk.local' && name==='admin'){ currentUser = {id:'admin', name:'Admin', role:'admin', email:'admin@dnk.local'}; openAdmin(); modalRoot.classList.add('hidden'); modalRoot.innerHTML=''; return; }
    const found = state.users.find(u=>u.email===email || u.name===name);
    if(!found){ alert('Utilisateur introuvable. Inscris-toi.'); return; }
    currentUser = found;
    alert('Connecté : ' + currentUser.name);
    modalRoot.classList.add('hidden'); modalRoot.innerHTML='';
    openDashboard();
  };
}

function openCourse(e){
  const course = e.currentTarget.dataset.course;
  if(!currentUser){ if(confirm('Tu dois être connecté pour accéder au cours. Créer un compte maintenant?')) showAuth(); return; }
  // build course player shell
  const lessons = state.courses[course].lessons;
  let html = `<div style="display:flex;gap:12px">
    <div class="sidebar">
      <h3 class="kv">${course}</h3>
      <div class="lesson-list">`;
  lessons.forEach((ls, idx)=>{
    const locked = ls.locked ? 'locked' : '';
    html += `<div class="lesson-item ${locked}" data-lesson="${ls.id}" data-idx="${idx}"><strong>${ls.title}</strong><div class="small">${ls.duration} min</div></div>`;
  });
  html += `</div></div>
    <div class="main-area">
      <div id="lesson-container"><h3>Sélectionne un module à gauche</h3><div class="note">L'IA guidera ton parcours et proposera un exercice après chaque module.</div></div>
    </div>
  </div>`;
  openModal(html);
  document.querySelectorAll('.lesson-item').forEach(it=> it.addEventListener('click', ()=>{
    const id = it.dataset.lesson; const idx = Number(it.dataset.idx);
    if(it.classList.contains('locked')){ alert('Ce module est verrouillé. Termine le précédent exercice pour le débloquer.'); return; }
    showLesson(course, idx);
  }));
}

function showLesson(course, idx){
  const lesson = state.courses[course].lessons[idx];
  const container = document.getElementById('lesson-container');
  container.innerHTML = `<h3>${lesson.title}</h3>
    <div class="player">Vidéo / Contenu interactif simulé pour <strong>${course}</strong></div>
    <p class="small">Théorie : description synthétique et ressources. (Mises à jour récentes intégrant l'aide des IA pour la production & l'optimisation de workflows)</p>
    <h4>Exercice pratique</h4>
    <p>${lesson.practical}</p>
    <textarea id="answer" rows="6" placeholder="Soumets ta réalisation / réponse ici..." style="width:100%;padding:8px;border-radius:8px;border:1px solid #e6eef8"></textarea>
    <div style="margin-top:8px"><button id="submit-ex" class="btn btn-primary">Soumettre l'exercice</button>
    <button id="ai-help" class="btn" style="background:var(--yellow)">Demander aide IA</button></div>
    <div id="feedback" style="margin-top:12px"></div>`;
  document.getElementById('ai-help').onclick = ()=> aiGuide(course, idx);
  document.getElementById('submit-ex').onclick = ()=>{
    const ans = document.getElementById('answer').value.trim();
    if(!ans){ alert('Rédige ta réponse ou décris ta réalisation pour être évalué.'); return; }
    // simple auto-eval: length-based + randomness to simulate checks
    const score = Math.min(100, Math.max(30, Math.floor(ans.length/2) + Math.floor(Math.random()*30)));
    saveProgress(currentUser.id, course, lesson.id, score);
    document.getElementById('feedback').innerHTML = `<div class="card">Évaluation automatique : <strong>${score}%</strong>.<br><div class="note">Si >=60%, module validé. Sinon, l'IA proposera des exercices de renforcement.</div></div>`;
    // unlock next if passed
    if(score>=60){
      if(state.courses[course].lessons[idx+1]) state.courses[course].lessons[idx+1].locked=false;
      saveState(state);
      renderCourses();
    }
  };
}

function aiGuide(course, idx){
  // a simulated IA conversational flow that asks 3 quick questions to adapt difficulty
  const steps = [
    {q:`Quel est ton niveau actuel dans ${course}? (débutant/intermédiaire/avancé)`, key:'level'},
    {q:'Combien de temps par semaine peux-tu consacrer (en heures)?', key:'hours'},
    {q:'Préfères-tu apprendre par projet pratique ou par leçons structurées?', key:'pref'}
  ];
  let answers = {};
  let i = 0;
  function ask(){
    if(i>=steps.length){
      // produce learning plan
      const plan = makePlan(course, answers);
      document.getElementById('feedback').innerHTML = `<div class="card"><strong>Plan personnalisé IA</strong><p>${plan}</p></div>`;
      return;
    }
    const s = steps[i];
    const resp = prompt(s.q);
    if(resp===null) return;
    answers[s.key]=resp;
    i++; ask();
  }
  ask();
}

function makePlan(course, answers){
  // simple planner
  const lvl = (answers.level||'débutant').toLowerCase();
  const hours = Number(answers.hours) || 3;
  const pref = (answers.pref||'projet').toLowerCase();
  let weeks = 8;
  if(lvl.includes('début')) weeks = Math.max(6, Math.ceil(48 / hours));
  if(lvl.includes('inter')) weeks = Math.max(4, Math.ceil(32 / hours));
  if(lvl.includes('avanc')) weeks = Math.max(2, Math.ceil(16 / hours));
  return `Niveau initial : ${lvl}. Plan recommandé : ${weeks} semaines en ${pref} intensif. L'IA adaptera les exercices et évaluations automatiquement pour te mener vers la maîtrise.`;
}

function saveProgress(uid, course, lessonId, score){
  const u = state.users.find(x=>x.id===uid);
  if(!u) return;
  u.progress[lessonId]= {course, score, date: new Date().toISOString()};
  // compute average per course
  const scores = Object.values(u.progress).filter(p=>p.course===course).map(p=>p.score);
  u[`avg_${course}`] = scores.length? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
  saveState(state);
}

function openDashboard(){
  if(!currentUser) return alert('Connecte-toi');
  if(currentUser.role==='admin'){ openAdmin(); return; }
  // student dashboard
  const u = state.users.find(x=>x.id===currentUser.id);
  let html = `<h2>Tableau de bord — ${u.name}</h2>
  <div class="dashboard-grid">
    <div>
      <div class="card"><h3>Progrès & évaluations</h3>
        <table class="table"><thead><tr><th>Formation</th><th>Moyenne</th><th>Certificat</th></tr></thead><tbody>`;
  COURSES.forEach(c=>{
    const avg = u['avg_'+c] || 0;
    const cert = (u.certs || []).find(x=>x.course===c)? '✅' : '';
    html += `<tr><td>${c}</td><td>${avg}%</td><td>${cert}</td></tr>`;
  });
  html += `</tbody></table></div>
      <div class="card" style="margin-top:12px"><h3>Mes cours</h3><div class="nav-tabs">`;
  COURSES.forEach(c=> html += `<button class="tab" data-course="${c}">${c}</button>`);
  html += `</div></div>
    </div>
    <div>
      <div class="card"><h3>Mon certificat</h3>
        <div class="cert-preview" id="cert-preview"><div class="small-muted">Aucun certificat généré</div></div>
        <div style="margin-top:8px">
          <button id="generate-cert" class="btn btn-primary">Générer une attestation</button>
        </div>
      </div>
      <div class="card" style="margin-top:12px"><h3>Infos</h3><div class="small-muted">Nom : ${u.name}<br>Email : ${u.email}</div></div>
    </div>
  </div>`;
  openModal(html);
  document.querySelectorAll('.tab').forEach(t=> t.addEventListener('click', (ev)=> {
    const c = ev.currentTarget.dataset.course;
    modalRoot.classList.remove('hidden');
    modalRoot.innerHTML = '';
    openCourseFromDashboard(c);
  }));
  document.getElementById('generate-cert').onclick = ()=> generateCert(u);
}

function openCourseFromDashboard(course){
  // simulate clicking enter in course
  openCourse({currentTarget:{dataset:{course}}});
}

function generateCert(user){
  // validate completion: require average >=70 across at least one course to generate
  const qualified = Object.keys(user).filter(k=>k.startsWith('avg_') && user[k]>=70);
  if(qualified.length===0){
    if(!confirm('Aucune formation avec moyenne >=70. Générer une attestation générale quand même?')) return;
  }
  const name = prompt('Nom tel que tu veux l'afficher sur l'attestation:', user.name);
  if(!name) return;
  const photo = prompt('Colle une URL d'image (facultatif) pour ta photo de profil :', '');
  const courseName = qualified[0] ? qualified[0].replace('avg_','') : 'DNK ACADÉMIE - Formation';
  // create a simple cert object and let user download as image (simulate with data URL)
  const cert = {name, course:courseName, date: new Date().toLocaleDateString('fr-FR'), author:'DENAKPO RIVALDO ADORES'};
  user.certs = user.certs || [];
  user.certs.push(cert);
  saveState(state);
  // create simple html certificate and open in new window for download/print
  const certHtml = `<html><head><meta charset="utf-8"><title>Attestation</title>
  <style>body{font-family:Arial;padding:40px;background:${'#f6f8fb'}}.card{border:8px solid rgba(11,99,214,0.12);padding:40px;border-radius:10px;background:white;text-align:center}h1{color:#0b63d6} .small{color:#65748b}</style></head>
  <body><div class="card"><h1>Attestation de formation</h1><p class="small">DNK ACADÉMIE atteste que</p><h2>${cert.name}</h2>
  <p class="small">a complété avec succès la formation : <strong>${cert.course}</strong></p>
  <p class="small">Date : ${cert.date}</p><p class="small">Formateur : ${cert.author}</p></div></body></html>`;
  const w = window.open('','_blank');
  w.document.write(certHtml);
  w.document.close();
}

function openAdmin(){
  // simple admin dashboard listing users and progress
  let html = `<h2>Admin — DNK ACADÉMIE</h2><div class="card"><h3>Étudiants inscrits</h3>
    <table class="table"><thead><tr><th>Nom</th><th>Email</th><th>Moyenne globale</th><th>Actions</th></tr></thead><tbody>`;
  state.users.forEach(u=>{
    const avg = computeGlobalAvg(u);
    html += `<tr><td>${u.name}</td><td>${u.email}</td><td>${avg}%</td><td><button class="view-user" data-id="${u.id}">Voir</button></td></tr>`;
  });
  html += `</tbody></table></div>`;
  openModal(html);
  document.querySelectorAll('.view-user').forEach(b=> b.addEventListener('click', (ev)=>{
    const uid = ev.currentTarget.dataset.id;
    const u = state.users.find(x=>x.id===uid);
    let details = `<h3>Détails — ${u.name}</h3><div class="small-muted">Email: ${u.email}</div><table class="table"><thead><tr><th>Module</th><th>Score</th><th>Date</th></tr></thead><tbody>`;
    Object.values(u.progress||{}).forEach(p=> details += `<tr><td>${p.course}</td><td>${p.score}%</td><td>${new Date(p.date).toLocaleString()}</td></tr>`);
    details += `</tbody></table>`;
    openModal(details);
  }));
}

function computeGlobalAvg(u){
  const vals = Object.values(u.progress||{}).map(x=>x.score);
  if(!vals.length) return 0;
  return Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
}

// initial render
renderCourses();

// expose some helpers for hosting convenience
window.DNK = { state, saveState, loadState };
