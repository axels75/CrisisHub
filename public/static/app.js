// ============================================================
// CrisisHub v3.1 — Wavestone Crisis Simulator
// Fixes: noise toggle, scroll, reply, player tabs+filters, delete post
// Architecture: saveState() NEVER calls render()
// ============================================================
'use strict';

const APP_KEY = 'crisishub_v3';

// ─── STATE ───────────────────────────────────────────────────
let STATE = {
  lang: 'fr',
  screen: 'auth',
  authTab: 'login',
  currentUser: null,
  accounts: [],
  rooms: [],
  activeRoomId: null,
  adminTab: 'timeline',
  simulation: { running: false, startTime: null, elapsed: 0, speed: 1, duration: 60 },
  publishedPosts: [],
  playerPosts: [],
  noiseActive: false,
  modal: null,
  importData: null,
  // Player view state
  playerTab: 'all',       // all | X | Facebook | Instagram | Reddit
  playerFilter: 'recent', // recent | reactions | hour
};

// ─── I18N ────────────────────────────────────────────────────
const T = {
  fr: {
    appTitle:'CrisisHub', appSubtitle:'Simulateur de crise cyber',
    login:'Se connecter', register:'Créer un compte', guestAccess:'Accès invité',
    email:'Adresse e-mail', name:'Nom complet', password:'Mot de passe',
    passwordConfirm:'Confirmer le mot de passe', createAccount:'Créer le compte',
    roomCode:'Code du salon', teamName:"Nom de l'équipe", joinRoom:'Rejoindre',
    logout:'Déconnexion', dashboard:'Dashboard', timeline:'Timeline',
    monitoring:'Monitoring', importExcel:'Import Excel', teams:'Équipes',
    settings:'Paramètres', createRoom:'Créer un salon', roomName:'Nom du salon',
    myRooms:'Mes salons', noRooms:'Aucun salon créé', inviteCode:"Code d'invitation",
    copyCode:'Copier le code', play:'Démarrer', pause:'Pause', resume:'Reprendre',
    stop:'Arrêter', speed:'Vitesse', elapsed:'Écoulé', remaining:'Restant',
    progress:'Progression', injections:'Injections', published:'Publiées',
    pending:'En attente', playerPosts:'Posts joueurs', flashPublish:'Flash Publish',
    addInjection:'+ Injection', platform:'Plateforme', account:'Compte',
    content:'Contenu', scheduledAt:'Heure (min)', botIntensity:'Bots',
    edit:'Modifier', delete:'Supprimer', publish:'Publier', reply:'Répondre',
    repost:'Reposter', like:"J'aime", share:'Partager',
    writePost:'Rédiger une annonce officielle...', writeReply:'Écrire une réponse...',
    downloadTemplate:'Télécharger Template', dropExcel:'Glissez votre fichier Excel ici ou cliquez',
    columnMapping:'Mapping des colonnes', validateImport:'Valider & Importer',
    importSuccess:'Import réussi', importError:"Erreur d'import",
    rowsDetected:'lignes détectées', exerciseTitle:"Titre de l'exercice",
    duration:'Durée (min)', noiseGenerator:'Générateur de bruit',
    noiseIntensity:'Intensité', activateNoise:'Activer le bruit', save:'Enregistrer',
    cancel:'Annuler', confirm:'Confirmer',
    errorEmailDomain:'Seules les adresses @wavestone.com sont autorisées',
    errorEmailInvalid:'Adresse e-mail invalide',
    errorPwMismatch:'Les mots de passe ne correspondent pas',
    errorPwShort:'Mot de passe trop court (min 6 caractères)',
    errorEmailUsed:'Cette adresse est déjà utilisée',
    errorLoginFail:'E-mail ou mot de passe incorrect',
    errorRoomCode:'Code de salon invalide',
    successAccountCreated:'Compte créé avec succès !',
    successLoggedIn:'Connecté avec succès !',
    successRoomCreated:'Salon créé avec succès !',
    successCopied:'Code copié !',
    openRoom:'Ouvrir le salon', backToRooms:'← Retour aux salons',
    exerciseStopped:'Exercice terminé', simulatorTitle:'Simulateur social',
    teamsList:'Équipes inscrites', noTeams:'Aucune équipe',
    connectedAs:'Connecté en tant que', guestMode:'Équipe',
    guestHint:'En mode invité, vous participez sans compte. Entrez un code de salon.',
    allPlatforms:'Tous', filterRecent:'Récent', filterReactions:'Réactions', filterHour:'Par heure',
    noiseOn:'Bruit actif', noiseOff:'Bruit inactif',
    deletePost:'Supprimer ce post', confirmDelete:'Supprimer ?',
    players:'joueurs', player:'joueur',
    roomPassword:'Mot de passe du salon',
    roomPasswordPlaceholder:'Laisser vide si aucun',
    errorRoomPassword:'Mot de passe du salon incorrect',
    roomPasswordSet:'Protégé par mot de passe',
    roomPasswordHint:'Optionnel. Les invités devront le saisir.',
  },
  en: {
    appTitle:'CrisisHub', appSubtitle:'Cyber crisis simulator',
    login:'Login', register:'Create account', guestAccess:'Guest access',
    email:'Email address', name:'Full name', password:'Password',
    passwordConfirm:'Confirm password', createAccount:'Create account',
    roomCode:'Room code', teamName:'Team name', joinRoom:'Join',
    logout:'Logout', dashboard:'Dashboard', timeline:'Timeline',
    monitoring:'Monitoring', importExcel:'Import Excel', teams:'Teams',
    settings:'Settings', createRoom:'Create room', roomName:'Room name',
    myRooms:'My rooms', noRooms:'No rooms created', inviteCode:'Invite code',
    copyCode:'Copy code', play:'Start', pause:'Pause', resume:'Resume',
    stop:'Stop', speed:'Speed', elapsed:'Elapsed', remaining:'Remaining',
    progress:'Progress', injections:'Injections', published:'Published',
    pending:'Pending', playerPosts:'Player posts', flashPublish:'Flash Publish',
    addInjection:'+ Injection', platform:'Platform', account:'Account',
    content:'Content', scheduledAt:'Time (min)', botIntensity:'Bots',
    edit:'Edit', delete:'Delete', publish:'Publish', reply:'Reply',
    repost:'Repost', like:'Like', share:'Share',
    writePost:'Write official announcement...', writeReply:'Write a reply...',
    downloadTemplate:'Download Template', dropExcel:'Drop your Excel file here or click',
    columnMapping:'Column mapping', validateImport:'Validate & Import',
    importSuccess:'Import successful', importError:'Import error',
    rowsDetected:'rows detected', exerciseTitle:'Exercise title',
    duration:'Duration (min)', noiseGenerator:'Noise generator',
    noiseIntensity:'Intensity', activateNoise:'Activate noise', save:'Save',
    cancel:'Cancel', confirm:'Confirm',
    errorEmailDomain:'Only @wavestone.com addresses are allowed',
    errorEmailInvalid:'Invalid email address',
    errorPwMismatch:'Passwords do not match',
    errorPwShort:'Password too short (min 6 chars)',
    errorEmailUsed:'This email is already registered',
    errorLoginFail:'Incorrect email or password',
    errorRoomCode:'Invalid room code',
    successAccountCreated:'Account created successfully!',
    successLoggedIn:'Logged in successfully!',
    successRoomCreated:'Room created successfully!',
    successCopied:'Code copied!',
    openRoom:'Open room', backToRooms:'← Back to rooms',
    exerciseStopped:'Exercise ended', simulatorTitle:'Social simulator',
    teamsList:'Registered teams', noTeams:'No teams',
    connectedAs:'Connected as', guestMode:'Team',
    guestHint:'In guest mode, you participate without an account. Enter a room code.',
    allPlatforms:'All', filterRecent:'Recent', filterReactions:'Reactions', filterHour:'By hour',
    noiseOn:'Noise on', noiseOff:'Noise off',
    deletePost:'Delete this post', confirmDelete:'Delete?',
    players:'players', player:'player',
    roomPassword:'Room password',
    roomPasswordPlaceholder:'Leave empty if none',
    errorRoomPassword:'Incorrect room password',
    roomPasswordSet:'Password protected',
    roomPasswordHint:'Optional. Guests must enter it.',
  }
};
function t(k){ return (T[STATE.lang]&&T[STATE.lang][k])||k; }

// ─── UTILS ───────────────────────────────────────────────────
function hashPw(pw){
  let h=0;
  for(let i=0;i<pw.length;i++){h=((h<<5)-h)+pw.charCodeAt(i);h|=0;}
  return 'h'+Math.abs(h).toString(36);
}
function genRoomCode(idx){ return 'ROOM-'+String(idx).padStart(3,'0'); }
function genTeamCode(ri,ti){ return 'TEAM-'+String(ri).padStart(2,'0')+String(ti).padStart(2,'0'); }
function fmt(s){ return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
function pIcon(p){ return {X:'𝕏',Facebook:'📘',Instagram:'📸',Reddit:'🟠'}[p]||'📱'; }
function pColor(p){ return {X:'#000000',Facebook:'#1877F2',Instagram:'#E4405F',Reddit:'#FF4500'}[p]||'#451DC7'; }
function ago(ts){
  const d=Math.floor((Date.now()-ts)/1000);
  if(d<60) return d+'s'; if(d<3600) return Math.floor(d/60)+'min'; return Math.floor(d/3600)+'h';
}

// ─── PERSISTENCE ─────────────────────────────────────────────
const POSTS_KEY = APP_KEY + '_posts'; // clé séparée pour sync cross-tab

function saveState(){
  try{
    localStorage.setItem(APP_KEY, JSON.stringify({
      lang:STATE.lang, accounts:STATE.accounts, rooms:STATE.rooms,
      currentUser:STATE.currentUser, activeRoomId:STATE.activeRoomId,
      noiseActive:STATE.noiseActive,
    }));
  }catch(e){}
  // CRITICAL: saveState() NEVER calls render()
}
function savePosts(){
  // Sérialise publishedPosts et playerPosts pour synchronisation cross-tab
  try{
    localStorage.setItem(POSTS_KEY, JSON.stringify({
      roomId:STATE.activeRoomId,
      publishedPosts:STATE.publishedPosts,
      playerPosts:STATE.playerPosts,
      ts:Date.now(),
    }));
  }catch(e){}
}
function loadPosts(){
  // Recharge les posts depuis localStorage (appelé au login joueur et via StorageEvent)
  try{
    const d=JSON.parse(localStorage.getItem(POSTS_KEY)||'null');
    if(!d||d.roomId!==STATE.activeRoomId) return;
    STATE.publishedPosts=d.publishedPosts||[];
    STATE.playerPosts=d.playerPosts||[];
  }catch(e){}
}
function loadState(){
  try{
    const d=JSON.parse(localStorage.getItem(APP_KEY)||'null');
    if(!d) return;
    STATE.lang=d.lang||'fr';
    STATE.accounts=d.accounts||[];
    STATE.rooms=d.rooms||[];
    STATE.currentUser=d.currentUser||null;
    STATE.activeRoomId=d.activeRoomId||null;
    STATE.noiseActive=d.noiseActive||false;
    if(STATE.currentUser){
      STATE.screen=STATE.currentUser.role==='organizer'?'admin':'player';
    }
  }catch(e){}
}
// ─── CROSS-TAB SYNC ───────────────────────────────────────────
window.addEventListener('storage', e=>{
  if(e.key===POSTS_KEY && e.newValue){
    try{
      const d=JSON.parse(e.newValue);
      if(!d||d.roomId!==STATE.activeRoomId) return;
      STATE.publishedPosts=d.publishedPosts||[];
      STATE.playerPosts=d.playerPosts||[];
      // Mettre à jour les vues sans reconstruire le DOM entier
      if(STATE.screen==='player') renderPlayerFeed();
      else if(STATE.screen==='admin'){
        renderSimulator();
        renderTimerUI();
        if(STATE.adminTab==='monitoring') renderCharts();
      }
    }catch(err){}
  }
  // Sync des rooms (ajout/modif par l'admin visible par les joueurs)
  if(e.key===APP_KEY && e.newValue){
    try{
      const d=JSON.parse(e.newValue);
      if(!d) return;
      STATE.rooms=d.rooms||STATE.rooms;
      // Si joueur, mettre à jour la simulation (running state)
      if(STATE.screen==='player'){
        const room=getRoom();
        if(room&&d.simulation) STATE.simulation=d.simulation;
      }
    }catch(err){}
  }
});

// ─── TOAST ───────────────────────────────────────────────────
function showToast(msg,type='success'){
  const c=document.getElementById('toast-container');
  if(!c) return;
  const el=document.createElement('div');
  el.className=`toast text-white ${{success:'bg-green-500',error:'bg-red-500',info:'bg-blue-500',warning:'bg-yellow-500'}[type]||'bg-green-500'}`;
  el.textContent=msg;
  c.appendChild(el);
  setTimeout(()=>el.remove(),3500);
}

// ─── TIMER ───────────────────────────────────────────────────
let _timer=null, _noiseTO=null;

function startTimer(){
  if(_timer) clearInterval(_timer);
  STATE.simulation.running=true;
  STATE.simulation.startTime=Date.now()-(STATE.simulation.elapsed*1000/STATE.simulation.speed);
  _timer=setInterval(()=>{
    if(!STATE.simulation.running) return;
    const el=Math.floor((Date.now()-STATE.simulation.startTime)*STATE.simulation.speed/1000);
    STATE.simulation.elapsed=el;
    const max=STATE.simulation.duration*60;
    if(el>=max){
      STATE.simulation.elapsed=max;
      stopTimer();
      showToast(t('exerciseStopped'),'info');
      renderTimerUI();
      return;
    }
    checkInjections();
    renderTimerUI();
  },500);
  // Restart noise if active
  if(STATE.noiseActive) scheduleNoise();
  renderTimerUI();
  saveState();
}
function pauseTimer(){
  STATE.simulation.running=false;
  if(_timer){clearInterval(_timer);_timer=null;}
  if(_noiseTO){clearTimeout(_noiseTO);_noiseTO=null;}
  renderTimerUI();
  saveState();
}
function stopTimer(){
  STATE.simulation.running=false;
  STATE.simulation.elapsed=0;
  STATE.simulation.startTime=null;
  if(_timer){clearInterval(_timer);_timer=null;}
  if(_noiseTO){clearTimeout(_noiseTO);_noiseTO=null;}
  STATE.publishedPosts=[];
  STATE.playerPosts=[];
  // Reset published flags
  const room=getRoom();
  if(room) room.injections.forEach(i=>i.published=false);
  saveState();
  savePosts();
  renderFull();
}
function setSpeed(v){
  const was=STATE.simulation.running;
  if(was) pauseTimer();
  STATE.simulation.speed=parseInt(v)||1;
  if(was) startTimer();
  saveState();
}

function checkInjections(){
  const room=getRoom();
  if(!room) return;
  const elMin=STATE.simulation.elapsed/60;
  let changed=false;
  room.injections.forEach(inj=>{
    if(!inj.published && parseFloat(inj.scheduledAt)<=elMin){
      inj.published=true;
      STATE.publishedPosts.unshift({
        id:'p_'+Date.now()+'_'+Math.random().toString(36).slice(2),
        platform:inj.platform, account:inj.account,
        content:STATE.lang==='en'&&inj.contentEN?inj.contentEN:inj.content,
        mediaType:inj.mediaType, botIntensity:inj.botIntensity,
        timestamp:Date.now(),
        likes:Math.floor(Math.random()*20), shares:Math.floor(Math.random()*10),
        replies:[], type:'injection',
      });
      changed=true;
    }
  });
  if(changed){ savePosts(); saveState(); renderSimulator(); }
}

// ─── NOISE ENGINE ─────────────────────────────────────────────
const NOISE_FR=[
  "Quelqu'un a des infos sur ce qui se passe ? 🤔",
  "Incident signalé chez {company} — quelqu'un confirme ?",
  "RT si vous avez été touché par cette fuite de données",
  "Les services de {company} sont complètement down depuis 1h",
  "ALERTE : vos données personnelles peut-être compromises ⚠️",
  "Je n'arrive plus à me connecter à mon compte, vous aussi ?",
  "Situation critique chez {company} selon mes sources internes 🔴",
  "Sauvegardez vos données MAINTENANT avant qu'il soit trop tard",
  "Ce n'est pas la 1ère fois que {company} a ce genre de problème...",
  "Les hackers ont frappé fort cette fois. Restez vigilants.",
  "Quelqu'un a contacté le support ? Quelle est leur réponse ?",
  "Toujours aucune communication officielle de {company} ? Scandaleux",
  "Je surveille la situation de très près. Restez connectés 👀",
  "Les réseaux internes seraient down selon un employé de {company}",
  "Chaos total. Personne ne sait ce qui se passe vraiment 😱",
  "J'ai screenshot les données avant suppression. DM pour voir.",
  "{company} a confirmé l'incident en privé selon une source sure",
  "Mes données bancaires liées à {company} viennent d'être modifiées !!!",
  "Employé de {company} ici. C'est pire que ce qu'on dit publiquement.",
  "Journaliste intéressé par l'affaire {company} — contactez-moi",
];
const NOISE_EN=[
  "Anyone have info on what's happening? 🤔",
  "Incident reported at {company} — anyone can confirm?",
  "RT if you were affected by this data breach",
  "{company} services completely down for 1 hour now",
  "ALERT: Your personal data may be compromised ⚠️",
  "Can't log in to my account, anyone else affected?",
  "Critical situation at {company} per internal sources 🔴",
  "Backup your data NOW before it's too late",
  "Not the first time {company} has had this kind of issue...",
  "Hackers hit hard this time. Stay vigilant.",
  "Anyone contacted support? What's their response?",
  "Still no official statement from {company}? Outrageous.",
  "Closely monitoring the situation. Stay tuned 👀",
  "Internal networks reportedly down per {company} employee",
  "Total chaos. Nobody really knows what's happening 😱",
  "I screenshotted the data before deletion. DM to see.",
  "{company} confirmed the incident privately per reliable source",
  "My banking info linked to {company} was just modified!!!",
  "{company} employee here. It's worse than they're saying publicly.",
  "Journalist looking into the {company} affair — reach out to me",
];
const NOISE_ACCOUNTS=['user_','anon_','watch_','info_','alert_','news_','sec_','cyber_'];
const NOISE_PLATS=['X','Facebook','Instagram','Reddit'];

function fireNoise(){
  if(!STATE.noiseActive||!STATE.simulation.running) return;
  const room=getRoom();
  if(!room) return;
  const tpls=STATE.lang==='en'?NOISE_EN:NOISE_FR;
  const tpl=tpls[Math.floor(Math.random()*tpls.length)];
  const company=room.exerciseTitle||room.name||'Wavestone';
  const plat=NOISE_PLATS[Math.floor(Math.random()*NOISE_PLATS.length)];
  const acc=NOISE_ACCOUNTS[Math.floor(Math.random()*NOISE_ACCOUNTS.length)]+Math.floor(Math.random()*9999);
  const post={
    id:'n_'+Date.now()+'_'+Math.random().toString(36).slice(2),
    platform:plat, account:acc,
    content:tpl.replace(/{company}/g,company),
    timestamp:Date.now(),
    likes:Math.floor(Math.random()*80), shares:Math.floor(Math.random()*40),
    replies:[], type:'noise', botIntensity:Math.floor(Math.random()*3)+1,
  };
  STATE.publishedPosts.unshift(post);
  if(STATE.publishedPosts.length>300) STATE.publishedPosts.pop();
  renderSimulator();
  scheduleNoise();
}
function scheduleNoise(){
  if(_noiseTO){clearTimeout(_noiseTO);_noiseTO=null;}
  if(!STATE.noiseActive||!STATE.simulation.running) return;
  const room=getRoom();
  const intensity=(room&&room.noiseIntensity)||2;
  const base=10000/intensity;
  const jitter=(Math.random()-0.5)*base*0.6;
  _noiseTO=setTimeout(fireNoise,Math.max(800,base+jitter));
}
function toggleNoise(){
  STATE.noiseActive=!STATE.noiseActive;
  if(STATE.noiseActive&&STATE.simulation.running){
    scheduleNoise();
    showToast(t('noiseOn'),'info');
  } else {
    if(_noiseTO){clearTimeout(_noiseTO);_noiseTO=null;}
    showToast(t('noiseOff'),'warning');
  }
  saveState();
  // Only update the toggle button, not full re-render
  updateNoiseToggle();
  renderTimerUI();
}
function updateNoiseToggle(){
  const btn=document.getElementById('noise-toggle-btn');
  if(!btn) return;
  btn.className=`noise-toggle ${STATE.noiseActive?'on':'off'}`;
  btn.innerHTML=`<span class="thumb"></span>`;
  const lbl=document.getElementById('noise-toggle-label');
  if(lbl) lbl.textContent=STATE.noiseActive?t('noiseOn'):t('noiseOff');
}

// ─── HELPERS ─────────────────────────────────────────────────
function getRoom(){ return STATE.rooms.find(r=>r.id===STATE.activeRoomId)||null; }
function publishedCount(){ return STATE.publishedPosts.filter(p=>p.type==='injection').length; }

// ─── AUTH ─────────────────────────────────────────────────────
function doRegister(email,name,pw,pw2){
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast(t('errorEmailInvalid'),'error');return;}
  if(!email.toLowerCase().endsWith('@wavestone.com')){showToast(t('errorEmailDomain'),'error');return;}
  if(pw.length<6){showToast(t('errorPwShort'),'error');return;}
  if(pw!==pw2){showToast(t('errorPwMismatch'),'error');return;}
  if(STATE.accounts.find(a=>a.email.toLowerCase()===email.toLowerCase())){showToast(t('errorEmailUsed'),'error');return;}
  const acc={email:email.toLowerCase(),name,passwordHash:hashPw(pw),createdAt:Date.now()};
  STATE.accounts.push(acc);
  STATE.currentUser={email:acc.email,name:acc.name,role:'organizer'};
  STATE.screen='admin';
  saveState();
  showToast(t('successAccountCreated'),'success');
  renderFull();
}
function doLogin(email,pw){
  const acc=STATE.accounts.find(a=>a.email.toLowerCase()===email.toLowerCase());
  if(!acc||acc.passwordHash!==hashPw(pw)){showToast(t('errorLoginFail'),'error');return;}
  STATE.currentUser={email:acc.email,name:acc.name,role:'organizer'};
  STATE.screen='admin';
  saveState();
  showToast(t('successLoggedIn'),'success');
  renderFull();
}
function doGuestJoin(code,teamName,roomPw){
  const room=STATE.rooms.find(r=>r.inviteCode===code.trim().toUpperCase());
  if(!room){showToast(t('errorRoomCode'),'error');return;}
  // Check room password if set
  if(room.password && room.password.trim()!==''){
    if(!roomPw||roomPw.trim()!==room.password.trim()){
      showToast(t('errorRoomPassword'),'error');return;
    }
  }
  const gname=teamName.trim()||'Invité';
  STATE.currentUser={email:null,name:gname,role:'player',roomId:room.id};
  STATE.activeRoomId=room.id;
  STATE.screen='player';
  // Load existing posts for this room
  loadPosts();
  if(!room.teams) room.teams=[];
  const ti=room.teams.length+1, ri=STATE.rooms.indexOf(room)+1;
  room.teams.push({name:gname,code:genTeamCode(ri,ti),joinedAt:Date.now(),members:1});
  saveState();
  showToast(`Bienvenue, ${gname}!`,'success');
  renderFull();
}
function doLogout(){
  STATE.currentUser=null; STATE.screen='auth'; STATE.activeRoomId=null;
  STATE.authTab='login'; STATE.publishedPosts=[]; STATE.playerPosts=[];
  saveState(); renderFull();
}

// ─── ROOMS ───────────────────────────────────────────────────
function doCreateRoom(name){
  if(!name.trim()) return;
  const idx=STATE.rooms.length+1;
  const room={
    id:'room_'+idx+'_'+Date.now(),
    inviteCode:genRoomCode(idx),
    name:name.trim(), exerciseTitle:name.trim(),
    ownerId:STATE.currentUser.email,
    createdAt:Date.now(),
    injections:[], teams:[],
    noiseIntensity:2, duration:60,
  };
  STATE.rooms.push(room);
  saveState();
  showToast(t('successRoomCreated'),'success');
  closeModal();
  renderFull();
}
function doOpenRoom(id){
  STATE.activeRoomId=id; STATE.adminTab='timeline';
  STATE.publishedPosts=[]; STATE.playerPosts=[];
  const room=getRoom();
  if(room) room.injections.forEach(i=>i.published=false);
  saveState(); renderFull();
}
function doBackToRooms(){
  pauseTimer();
  STATE.simulation.elapsed=0;
  STATE.activeRoomId=null;
  saveState(); renderFull();
}
function doCopyCode(code){
  navigator.clipboard.writeText(code).then(()=>showToast(t('successCopied'),'success'));
}

// ─── INJECTIONS ───────────────────────────────────────────────
function doAddInjection(d){
  const room=getRoom(); if(!room) return;
  const inj={
    id:'inj_'+(room.injections.length+1)+'_'+Date.now(),
    scheduledAt:d.scheduledAt||'0', platform:d.platform||'X',
    account:d.account||'@wavestone', content:d.content||'',
    contentEN:d.contentEN||'', mediaType:d.mediaType||'text',
    botIntensity:parseInt(d.botIntensity)||1, published:false,
  };
  room.injections.push(inj);
  saveState(); renderTimeline();
}
function doDeleteInjection(id){
  const room=getRoom(); if(!room) return;
  room.injections=room.injections.filter(i=>i.id!==id);
  saveState(); renderTimeline();
}
function doFlashPublish(id){
  const room=getRoom(); if(!room) return;
  const inj=room.injections.find(i=>i.id===id); if(!inj) return;
  inj.published=true;
  STATE.publishedPosts.unshift({
    id:'p_'+Date.now()+'_'+Math.random().toString(36).slice(2),
    platform:inj.platform, account:inj.account,
    content:STATE.lang==='en'&&inj.contentEN?inj.contentEN:inj.content,
    mediaType:inj.mediaType, botIntensity:inj.botIntensity,
    timestamp:Date.now(),
    likes:Math.floor(Math.random()*20), shares:Math.floor(Math.random()*10),
    replies:[], type:'injection',
  });
  savePosts(); // sync cross-tab immédiat
  saveState(); renderTimeline(); renderSimulator();
  showToast('⚡ Flash publié !','success');
}

// ─── POSTS ───────────────────────────────────────────────────
function doPlayerPost(content,platform){
  if(!content.trim()) return;
  const post={
    id:'pl_'+Date.now()+'_'+Math.random().toString(36).slice(2),
    platform:platform||'X',
    account:STATE.currentUser?STATE.currentUser.name:'Joueur',
    content:content.trim(), timestamp:Date.now(),
    likes:0, shares:0, replies:[], type:'player',
  };
  STATE.publishedPosts.unshift(post);
  STATE.playerPosts.unshift(post);
  savePosts(); // sync cross-tab immédiat
  saveState();
  renderPlayerFeed();
}
function doReplyToPost(postId,content){
  if(!content.trim()) return;
  // Search in publishedPosts by string id
  const post=STATE.publishedPosts.find(p=>String(p.id)===String(postId));
  if(!post){showToast('Post introuvable','error');return;}
  if(!post.replies) post.replies=[];
  post.replies.push({
    author:STATE.currentUser?STATE.currentUser.name:'Joueur',
    content:content.trim(), timestamp:Date.now(),
  });
  savePosts(); // sync cross-tab
  saveState();
  // Re-render only the post card
  const card=document.querySelector(`[data-post-id="${postId}"]`);
  if(card){
    card.outerHTML=renderPostCard(post);
    attachPostEvents();
  } else {
    renderSimulator();
  }
}
function doLikePost(postId){
  const post=STATE.publishedPosts.find(p=>String(p.id)===String(postId));
  if(!post) return;
  post.likes=(post.likes||0)+1;
  savePosts(); // sync cross-tab
  saveState();
  const likeBtn=document.querySelector(`[data-like="${postId}"]`);
  if(likeBtn) likeBtn.textContent=`❤️ ${post.likes}`;
  // Also update player columns if visible
  const likeBtn2=document.querySelector(`[data-like2="${postId}"]`);
  if(likeBtn2) likeBtn2.textContent=`❤️ ${post.likes}`;
}
function doDeletePost(postId){
  const idx=STATE.publishedPosts.findIndex(p=>String(p.id)===String(postId));
  if(idx>-1) STATE.publishedPosts.splice(idx,1);
  const idx2=STATE.playerPosts.findIndex(p=>String(p.id)===String(postId));
  if(idx2>-1) STATE.playerPosts.splice(idx2,1);
  savePosts(); // sync cross-tab
  saveState();
  renderSimulator();
  renderPlayerFeed();
}

// ─── EXCEL ────────────────────────────────────────────────────
function handleExcelFile(file){
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1});
      if(rows.length<2){showToast(t('importError'),'error');return;}
      const headers=rows[0].map(h=>String(h||'').trim());
      const dataRows=rows.slice(1).filter(r=>r.some(c=>c!=null&&c!==''));
      STATE.importData={headers,rows:dataRows,mapping:autoMap(headers)};
      setAdminTab('import');
    }catch(err){showToast(t('importError')+': '+err.message,'error');}
  };
  reader.readAsArrayBuffer(file);
}
function autoMap(headers){
  const m={};
  const targets={
    scheduledAt:['timestamp','time','heure','horaire','scheduled'],
    platform:['platform','plateforme','réseau','network'],
    account:['account','compte','account_name','user','username'],
    content:['content_fr','content_fr','contenu_fr','content','contenu','texte','message'],
    contentEN:['content_en','content_english','contenu_en'],
    mediaType:['media_type','media','type'],
    botIntensity:['bot_intensity','bots','intensité','intensity','bot'],
  };
  headers.forEach(h=>{
    const hl=h.toLowerCase().replace(/[\s_-]/g,'');
    Object.entries(targets).forEach(([f,aliases])=>{
      if(!m[f]&&aliases.some(a=>hl.includes(a.replace(/[\s_-]/g,'')))){m[f]=h;}
    });
  });
  return m;
}
function updateMapping(field,value){ if(STATE.importData) STATE.importData.mapping[field]=value; }
function doValidateImport(){
  if(!STATE.importData) return;
  const {headers,rows,mapping}=STATE.importData;
  const room=getRoom(); if(!room) return;
  let n=0;
  rows.forEach(row=>{
    const get=f=>{const c=mapping[f];if(!c)return'';const i=headers.indexOf(c);return i>=0?String(row[i]||''):'';}
    room.injections.push({
      id:'inj_'+(room.injections.length+n+1)+'_'+Date.now(),
      scheduledAt:get('scheduledAt')||'0', platform:get('platform')||'X',
      account:get('account')||'@wavestone', content:get('content')||'',
      contentEN:get('contentEN')||'', mediaType:get('mediaType')||'text',
      botIntensity:parseInt(get('botIntensity'))||1, published:false,
    });
    n++;
  });
  STATE.importData=null;
  saveState();
  showToast(`${t('importSuccess')}: ${n} ${t('rowsDetected')}`,'success');
  setAdminTab('timeline');
}
function downloadTemplate(){
  const ws=XLSX.utils.aoa_to_sheet([
    ['Timestamp','Platform','Account_Name','Content_FR','Content_EN','Media_Type','Bot_Intensity'],
    ['0','X','@wavestone','Message de crise en français','Crisis message in English','text','2'],
    ['5','Facebook','Wavestone','Annonce Facebook FR','Facebook announcement EN','image','1'],
    ['10','Instagram','@wavestone_ig','Story Instagram FR','Instagram story EN','image','3'],
    ['15','Reddit','u/wavestone','Post Reddit FR','Reddit post EN','text','2'],
    ['20','X','@hacker_anon','Alerte fuite de données','Data breach alert','text','4'],
  ]);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Injections');
  XLSX.writeFile(wb,'CrisisHub_Template.xlsx');
}

// ─── MAIN RENDER ─────────────────────────────────────────────
function renderFull(){
  const app=document.getElementById('app'); if(!app) return;
  if(STATE.screen==='auth'){
    app.innerHTML=renderAuthPage(); attachAuthEvents();
  } else if(STATE.screen==='admin'){
    app.innerHTML=renderAdminPage(); attachAdminEvents();
    if(STATE.adminTab==='monitoring') renderCharts();
  } else if(STATE.screen==='player'){
    app.innerHTML=renderPlayerPage(); attachPlayerEvents();
  }
  if(STATE.modal) renderModal();
}

// ─── AUTH PAGE ────────────────────────────────────────────────
function renderAuthPage(){
  const tab=STATE.authTab;
  const tb=(id,lbl)=>`<button onclick="setAuthTab('${id}')"
    class="flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${tab===id?'bg-wavestone text-white shadow':'text-gray-500 hover:text-indigo-700'}">
    ${lbl}</button>`;
  let form='';
  if(tab==='register'){
    form=`<div class="space-y-4">
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('email')} <span class="text-indigo-600">(@wavestone.com)</span></label>
        <input id="reg-email" type="email" placeholder="prenom.nom@wavestone.com" autocomplete="email"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('name')}</label>
        <input id="reg-name" type="text" placeholder="Jean Dupont" autocomplete="name"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('password')}</label>
        <input id="reg-pw" type="password" placeholder="••••••••" autocomplete="new-password"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('passwordConfirm')}</label>
        <input id="reg-pw2" type="password" placeholder="••••••••" autocomplete="new-password"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <button onclick="submitRegister()"
        class="w-full wave-gradient text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all shadow-lg">${t('createAccount')}</button>
    </div>`;
  } else if(tab==='login'){
    form=`<div class="space-y-4">
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('email')}</label>
        <input id="login-email" type="email" placeholder="prenom.nom@wavestone.com" autocomplete="email"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('password')}</label>
        <input id="login-pw" type="password" placeholder="••••••••" autocomplete="current-password"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <p class="text-xs text-gray-400">Compte démo: <strong>demo@wavestone.com</strong> / <strong>wavestone2024</strong></p>
      <button onclick="submitLogin()"
        class="w-full wave-gradient text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all shadow-lg">${t('login')}</button>
    </div>`;
  } else {
    form=`<div class="space-y-4">
      <p class="text-sm text-gray-500 bg-blue-50 rounded-xl p-3">${t('guestHint')}</p>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomCode')}</label>
        <input id="guest-code" type="text" placeholder="ROOM-001" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('teamName')}</label>
        <input id="guest-team" type="text" placeholder="Équipe Alpha" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <div><label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomPassword')} <span class="text-gray-300 font-normal">(${t('roomPasswordPlaceholder')})</span></label>
        <input id="guest-pw" type="password" placeholder="••••••" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
      <button onclick="submitGuest()"
        class="w-full wave-gradient text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all shadow-lg">${t('joinRoom')}</button>
    </div>`;
  }
  return `
  <div class="min-h-screen wave-gradient flex items-center justify-center p-6 overflow-y-auto">
    <div class="w-full max-w-md my-8">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-2xl mb-4 backdrop-blur">
          <span class="text-4xl">🛡️</span></div>
        <h1 class="text-3xl font-extrabold text-white">${t('appTitle')}</h1>
        <p class="text-white/70 text-sm mt-1">${t('appSubtitle')}</p>
      </div>
      <div class="bg-white rounded-3xl shadow-2xl p-8 fade-in">
        <div class="flex justify-end mb-4">
          <div class="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button onclick="setLang('fr')" class="px-3 py-1 rounded-md text-xs font-bold transition-all ${STATE.lang==='fr'?'bg-white shadow text-indigo-700':'text-gray-400'}">FR</button>
            <button onclick="setLang('en')" class="px-3 py-1 rounded-md text-xs font-bold transition-all ${STATE.lang==='en'?'bg-white shadow text-indigo-700':'text-gray-400'}">EN</button>
          </div>
        </div>
        <div class="flex gap-2 bg-gray-50 rounded-xl p-1.5 mb-6">
          ${tb('register',t('register'))}${tb('login',t('login'))}${tb('guest',t('guestAccess'))}
        </div>
        ${form}
      </div>
      <p class="text-center text-white/40 text-xs mt-6">© 2025 Wavestone — CrisisHub v3.1</p>
    </div>
  </div>`;
}
function attachAuthEvents(){
  [['reg-email','reg-name','reg-pw','reg-pw2'],submitRegister],
  [['login-email','login-pw'],submitLogin],
  [['guest-code','guest-team'],submitGuest]
  ; // done inline with onkeydown fallback below
  document.querySelectorAll('input').forEach(el=>{
    el.addEventListener('keydown',e=>{
      if(e.key!=='Enter') return;
      if(STATE.authTab==='register') submitRegister();
      else if(STATE.authTab==='login') submitLogin();
      else submitGuest();
    });
  });
}
function setAuthTab(tab){ STATE.authTab=tab; renderFull(); }
function setLang(lang){ STATE.lang=lang; saveState(); renderFull(); }
function submitRegister(){
  doRegister(
    (document.getElementById('reg-email')||{}).value||'',
    (document.getElementById('reg-name')||{}).value||'',
    (document.getElementById('reg-pw')||{}).value||'',
    (document.getElementById('reg-pw2')||{}).value||''
  );
}
function submitLogin(){
  doLogin(
    (document.getElementById('login-email')||{}).value||'',
    (document.getElementById('login-pw')||{}).value||''
  );
}
function submitGuest(){
  doGuestJoin(
    (document.getElementById('guest-code')||{}).value||'',
    (document.getElementById('guest-team')||{}).value||'',
    (document.getElementById('guest-pw')||{}).value||''
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────
function renderAdminPage(){
  const room=getRoom();
  if(!room) return renderRoomsPage();
  return renderRoomDashboard(room);
}
function renderRoomsPage(){
  const rooms=STATE.rooms.filter(r=>r.ownerId===STATE.currentUser.email);
  return `
  <div class="min-h-screen bg-gray-50 flex flex-col overflow-y-auto">
    <header class="wave-gradient text-white px-6 py-4 flex items-center justify-between shadow-lg flex-shrink-0">
      <div class="flex items-center gap-3">
        <span class="text-2xl">🛡️</span>
        <div><h1 class="font-extrabold text-lg">${t('appTitle')}</h1>
          <p class="text-white/70 text-xs">${t('connectedAs')}: ${STATE.currentUser.name}</p></div>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex gap-1 bg-white/20 rounded-lg p-1">
          <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='fr'?'bg-white text-indigo-700':'text-white/70'}">FR</button>
          <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='en'?'bg-white text-indigo-700':'text-white/70'}">EN</button>
        </div>
        <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl">${t('logout')}</button>
      </div>
    </header>
    <div class="flex-1 p-6 max-w-4xl mx-auto w-full">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-extrabold text-indigo-900">${t('myRooms')}</h2>
        <button onclick="openCreateRoomModal()"
          class="wave-gradient text-white font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 shadow-lg flex items-center gap-2">
          + ${t('createRoom')}</button>
      </div>
      ${rooms.length===0?`
        <div class="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
          <div class="text-5xl mb-4">🏠</div>
          <p class="text-gray-400 font-medium">${t('noRooms')}</p>
          <p class="text-gray-300 text-sm mt-1">Créez votre premier salon pour démarrer</p>
        </div>`:
      `<div class="grid gap-4">${rooms.map(r=>`
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-bold text-indigo-900 text-lg">${r.name}</h3>
              <p class="text-gray-400 text-xs mt-1">
                Créé le ${new Date(r.createdAt).toLocaleDateString('fr-FR')} •
                ${(r.injections||[]).length} injections •
                ${(r.teams||[]).length} ${(r.teams||[]).length<=1?t('player'):t('players')}
              </p>
            </div>
            <div class="flex items-center gap-3">
              <div class="text-right">
                <p class="text-xs text-gray-400">${t('inviteCode')}</p>
                <div class="flex items-center gap-2 mt-1">
                  <code class="bg-indigo-50 text-indigo-700 font-bold text-sm px-3 py-1 rounded-lg">${r.inviteCode}</code>
                  <button onclick="doCopyCode('${r.inviteCode}')" class="text-gray-400 hover:text-indigo-600" title="${t('copyCode')}">📋</button>
                </div>
              </div>
              <button onclick="doOpenRoom('${r.id}')"
                class="wave-gradient text-white font-semibold px-5 py-2 rounded-xl hover:opacity-90 ml-2">
                ${t('openRoom')} →</button>
            </div>
          </div>
        </div>`).join('')}
      </div>`}
    </div>
  </div>`;
}

function renderRoomDashboard(room){
  const sim=STATE.simulation;
  const max=sim.duration*60;
  const pct=max>0?Math.min(100,Math.round(sim.elapsed/max*100)):0;
  const pub=publishedCount();
  const total=(room.injections||[]).length;
  const tab=STATE.adminTab;
  const ntb=(id,ic,lbl)=>`<button onclick="setAdminTab('${id}')"
    class="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab===id?'bg-white text-indigo-700 shadow':'text-white/70 hover:text-white hover:bg-white/10'}">
    ${ic} ${lbl}</button>`;
  let tabHTML='';
  if(tab==='timeline') tabHTML=renderTimelineTab(room);
  else if(tab==='monitoring') tabHTML=renderMonitoringTab();
  else if(tab==='import') tabHTML=renderImportTab();
  else if(tab==='teams') tabHTML=renderTeamsTab(room);
  else if(tab==='settings') tabHTML=renderSettingsTab(room);

  return `
  <div class="admin-layout">
    <!-- Header -->
    <header class="wave-gradient text-white px-4 py-2.5 flex items-center justify-between shadow-lg flex-shrink-0">
      <div class="flex items-center gap-3">
        <button onclick="doBackToRooms()" class="text-white/70 hover:text-white text-sm font-medium transition-colors">
          ${t('backToRooms')}</button>
        <span class="text-white/30">|</span>
        <div class="flex items-center gap-2">
          <span class="text-lg">🛡️</span>
          <div><h1 class="font-bold text-sm">${room.exerciseTitle||room.name}</h1>
            <p class="text-white/60 text-xs">${t('inviteCode')}: <strong>${room.inviteCode}</strong> • ${(room.teams||[]).length} ${t('players')}</p></div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <!-- Timer display -->
        <div class="bg-white/10 rounded-xl px-3 py-1.5 text-center" id="timer-display">
          <div class="text-xs text-white/60">${t('elapsed')}</div>
          <div class="font-extrabold text-base font-mono">${fmt(sim.elapsed)}</div>
        </div>
        <!-- Controls -->
        <div class="flex gap-1.5">
          ${!sim.running?
            `<button onclick="startTimer()" class="bg-green-500 hover:bg-green-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">▶ ${sim.elapsed>0?t('resume'):t('play')}</button>`:
            `<button onclick="pauseTimer()" class="bg-yellow-500 hover:bg-yellow-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏸ ${t('pause')}</button>`
          }
          <button onclick="stopTimer()" class="bg-red-500 hover:bg-red-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏹ ${t('stop')}</button>
          <select onchange="setSpeed(this.value)"
            class="bg-white/20 border border-white/20 text-white text-xs rounded-xl px-2 py-1.5">
            <option value="1" ${sim.speed===1?'selected':''}>×1</option>
            <option value="2" ${sim.speed===2?'selected':''}>×2</option>
            <option value="4" ${sim.speed===4?'selected':''}>×4</option>
            <option value="8" ${sim.speed===8?'selected':''}>×8</option>
          </select>
        </div>
        <!-- Noise toggle -->
        <div class="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5">
          <span class="text-xs text-white/70">🎲</span>
          <button id="noise-toggle-btn" onclick="toggleNoise()" class="noise-toggle ${STATE.noiseActive?'on':'off'}">
            <span class="thumb"></span></button>
          <span id="noise-toggle-label" class="text-xs text-white/70">${STATE.noiseActive?t('noiseOn'):t('noiseOff')}</span>
        </div>
        <!-- Lang -->
        <div class="flex gap-1 bg-white/20 rounded-lg p-1">
          <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='fr'?'bg-white text-indigo-700':'text-white/70'}">FR</button>
          <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='en'?'bg-white text-indigo-700':'text-white/70'}">EN</button>
        </div>
        <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-xl">${t('logout')}</button>
      </div>
    </header>
    <!-- Progress -->
    <div class="bg-indigo-900/80 px-4 py-1.5 flex items-center gap-3 flex-shrink-0" id="progress-area">
      <div class="flex-1 bg-white/10 rounded-full h-1.5">
        <div id="prog-fill" class="bg-white h-1.5 rounded-full progress-bar" style="width:${pct}%"></div>
      </div>
      <span id="prog-pct" class="text-white/70 text-xs font-semibold w-10 text-right">${pct}%</span>
      <span class="text-white/50 text-xs">📊 ${pub}/${total}</span>
      <span class="text-xs ${sim.running?'text-green-400 status-live':'text-white/40'}">${sim.running?'🟢 Live':'⚫ Stop'}</span>
    </div>
    <!-- Nav -->
    <nav class="bg-indigo-900 px-4 py-1.5 flex gap-1 flex-shrink-0">
      ${ntb('timeline','📋',t('timeline'))}
      ${ntb('monitoring','📊',t('monitoring'))}
      ${ntb('import','📥',t('importExcel'))}
      ${ntb('teams','👥',t('teams'))}
      ${ntb('settings','⚙️',t('settings'))}
    </nav>
    <!-- Body -->
    <div class="flex-1 flex overflow-hidden">
      <div class="flex-1 overflow-y-auto p-4" id="admin-tab-content">${tabHTML}</div>
      <!-- Right: Simulator feed -->
      <div class="w-80 border-l border-gray-200 flex flex-col bg-white flex-shrink-0">
        <div class="px-3 py-2.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between flex-shrink-0">
          <h3 class="font-bold text-indigo-900 text-sm">${t('simulatorTitle')}</h3>
          <span class="text-xs text-gray-400" id="sim-count">${STATE.publishedPosts.length} posts</span>
        </div>
        <div class="flex-1 overflow-y-auto p-2 space-y-2" id="simulator-feed">
          ${renderFeedHTML(STATE.publishedPosts,true)}
        </div>
      </div>
    </div>
  </div>`;
}

function renderTimerUI(){
  const sim=STATE.simulation;
  const max=sim.duration*60;
  const pct=max>0?Math.min(100,Math.round(sim.elapsed/max*100)):0;
  const td=document.getElementById('timer-display');
  if(td) td.innerHTML=`<div class="text-xs text-white/60">${t('elapsed')}</div><div class="font-extrabold text-base font-mono">${fmt(sim.elapsed)}</div>`;
  const pf=document.getElementById('prog-fill'); if(pf) pf.style.width=pct+'%';
  const pp=document.getElementById('prog-pct'); if(pp) pp.textContent=pct+'%';
  const pub=publishedCount();
  const room=getRoom();
  const tot=room?(room.injections||[]).length:0;
  const sc=document.getElementById('sim-count'); if(sc) sc.textContent=STATE.publishedPosts.length+' posts';
  // Update stats block if visible
  const sb=document.getElementById('stats-block');
  if(sb) sb.innerHTML=renderStatsHTML(pub,tot);
}

// ─── TIMELINE TAB ─────────────────────────────────────────────
function renderStatsHTML(pub,tot){
  return `
  <div class="grid grid-cols-3 gap-3 mb-4">
    <div class="bg-indigo-50 rounded-xl p-3 text-center">
      <div class="text-2xl font-extrabold text-indigo-700">${tot}</div>
      <div class="text-xs text-gray-500 mt-0.5">${t('injections')}</div>
    </div>
    <div class="bg-green-50 rounded-xl p-3 text-center">
      <div class="text-2xl font-extrabold text-green-600">${pub}</div>
      <div class="text-xs text-gray-500 mt-0.5">${t('published')}</div>
    </div>
    <div class="bg-orange-50 rounded-xl p-3 text-center">
      <div class="text-2xl font-extrabold text-orange-500">${tot-pub}</div>
      <div class="text-xs text-gray-500 mt-0.5">${t('pending')}</div>
    </div>
  </div>`;
}
function renderTimelineTab(room){
  const injs=(room.injections||[]).sort((a,b)=>parseFloat(a.scheduledAt)-parseFloat(b.scheduledAt));
  const pub=publishedCount();
  return `
  <div>
    <div id="stats-block">${renderStatsHTML(pub,injs.length)}</div>
    <div class="flex items-center justify-between mb-3">
      <h3 class="font-bold text-indigo-900">${t('timeline')}</h3>
      <button onclick="openAddInjModal()"
        class="wave-gradient text-white text-xs font-semibold px-4 py-2 rounded-xl hover:opacity-90">
        ${t('addInjection')}</button>
    </div>
    ${injs.length===0?`
      <div class="bg-white rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
        <div class="text-4xl mb-2">📋</div>
        <p class="text-gray-400 text-sm">Importez un fichier Excel ou ajoutez des injections</p>
      </div>`:
    `<div class="space-y-1.5" id="inj-list">
      ${injs.map(renderInjRow).join('')}
    </div>`}
  </div>`;
}
function renderInjRow(inj){
  const c=pColor(inj.platform); const ic=pIcon(inj.platform);
  const bc=['','bg-green-100 text-green-700','bg-yellow-100 text-yellow-700','bg-orange-100 text-orange-700','bg-red-100 text-red-700','bg-purple-100 text-purple-700'];
  return `
  <div class="injection-row bg-white rounded-xl p-3 flex items-center gap-2 group" style="border-left-color:${c}">
    <span class="w-2 h-2 rounded-full flex-shrink-0 ${inj.published?'bg-green-400':'bg-gray-300'}"></span>
    <div class="w-12 text-center flex-shrink-0">
      <div class="text-xs font-bold text-indigo-600">${inj.scheduledAt}min</div>
    </div>
    <span class="text-sm flex-shrink-0">${ic}</span>
    <span class="text-xs font-semibold flex-shrink-0" style="color:${c}">${inj.platform}</span>
    <div class="flex-1 min-w-0">
      <div class="text-xs font-semibold text-gray-700 truncate">${inj.account}</div>
      <div class="text-xs text-gray-500 truncate">${inj.content}</div>
    </div>
    <span class="injection-pill ${bc[inj.botIntensity]||bc[1]} flex-shrink-0">🤖 ×${inj.botIntensity}</span>
    <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
      <button onclick="doFlashPublish('${inj.id}')" title="${t('flashPublish')}"
        class="text-xs bg-indigo-600 text-white px-2 py-1 rounded-lg hover:opacity-80">⚡</button>
      <button onclick="doDeleteInjection('${inj.id}')" title="${t('delete')}"
        class="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-lg hover:bg-red-200">✕</button>
    </div>
  </div>`;
}
function renderTimeline(){
  const room=getRoom();
  const c=document.getElementById('admin-tab-content');
  if(c&&room&&STATE.adminTab==='timeline') c.innerHTML=renderTimelineTab(room);
}

// ─── MONITORING TAB ───────────────────────────────────────────
function renderMonitoringTab(){
  const inj=publishedCount();
  const noise=STATE.publishedPosts.filter(p=>p.type==='noise').length;
  const players=STATE.playerPosts.length;
  const room=getRoom();
  const dur=room?room.duration||60:60;
  return `
  <div class="space-y-4">
    <div class="grid grid-cols-3 gap-3">
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
        <div class="text-3xl font-extrabold text-indigo-700">${inj}</div>
        <div class="text-xs text-gray-500 mt-1">Injections publiées</div>
      </div>
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
        <div class="text-3xl font-extrabold text-orange-500">${noise}</div>
        <div class="text-xs text-gray-500 mt-1">Posts bruit</div>
      </div>
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
        <div class="text-3xl font-extrabold text-blue-500">${players}</div>
        <div class="text-xs text-gray-500 mt-1">${t('playerPosts')}</div>
      </div>
    </div>
    <p class="text-xs text-gray-400">Durée de l'exercice : <strong>${dur} min</strong> — ${computeBinSize(dur).count} tranches de ${computeBinSize(dur).step} min</p>
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
        <h4 class="font-bold text-indigo-900 text-sm mb-3">Par plateforme</h4>
        <canvas id="chart-platform" height="200"></canvas>
      </div>
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
        <h4 class="font-bold text-indigo-900 text-sm mb-3">Volume temporel</h4>
        <canvas id="chart-volume" height="200"></canvas>
      </div>
    </div>
    <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
      <h4 class="font-bold text-indigo-900 text-sm mb-3">Activité joueurs vs injections</h4>
      <canvas id="chart-activity" height="100"></canvas>
    </div>
  </div>`;
}

// Calcule le pas (step en min) et le nombre de tranches selon la durée
function computeBinSize(durationMin){
  // Vise environ 8-12 tranches
  const steps=[1,2,5,10,15,20,30];
  let step=5;
  for(const s of steps){
    if(Math.ceil(durationMin/s)<=12){ step=s; break; }
  }
  if(Math.ceil(durationMin/step)<4) step=Math.max(1,Math.floor(durationMin/4));
  const count=Math.ceil(durationMin/step);
  return {step,count};
}

function renderCharts(){
  if(typeof Chart==='undefined') return;
  const p4=['X','Facebook','Instagram','Reddit'];
  const room=getRoom();
  const dur=(room&&room.duration)||STATE.simulation.duration||60;
  const {step,count}=computeBinSize(dur);
  const labels=Array.from({length:count},(_,i)=>i*step+'min');

  // ── Doughnut par plateforme ──
  const cp=document.getElementById('chart-platform');
  if(cp){
    if(cp._ch) cp._ch.destroy();
    cp._ch=new Chart(cp,{type:'doughnut',data:{
      labels:p4,
      datasets:[{data:p4.map(p=>STATE.publishedPosts.filter(x=>x.platform===p).length),
        backgroundColor:['#000','#1877F2','#E4405F','#FF4500'],borderWidth:0}]
    },options:{responsive:true,plugins:{legend:{position:'bottom',labels:{font:{family:'Montserrat',size:11}}}}}});
  }

  // ── Barres volumétriques (dynamique) ──
  const ref=STATE.simulation.startTime||Date.now();
  const binData=(type)=>Array.from({length:count},(_,i)=>{
    const lo=i*step*60*1000, hi=(i+1)*step*60*1000;
    return STATE.publishedPosts.filter(p=>p.type===type&&(p.timestamp-ref)>=lo&&(p.timestamp-ref)<hi).length;
  });
  const cv=document.getElementById('chart-volume');
  if(cv){
    if(cv._ch) cv._ch.destroy();
    cv._ch=new Chart(cv,{type:'bar',data:{
      labels,
      datasets:[
        {label:'Injections',data:binData('injection'),backgroundColor:'#451DC7'},
        {label:'Bruit',data:binData('noise'),backgroundColor:'#FF4500'},
      ]
    },options:{responsive:true,
      scales:{x:{stacked:true,ticks:{font:{family:'Montserrat',size:10}}},
              y:{stacked:true,beginAtZero:true,ticks:{stepSize:1,font:{family:'Montserrat',size:10}},
                 max:Math.max(5,...binData('injection').map((v,i)=>v+binData('noise')[i]))+1}},
      plugins:{legend:{labels:{font:{family:'Montserrat',size:11}}}}}});
  }

  // ── Ligne d'activité joueurs vs injections (dynamique) ──
  const ca=document.getElementById('chart-activity');
  if(ca){
    if(ca._ch) ca._ch.destroy();
    ca._ch=new Chart(ca,{type:'line',data:{
      labels,
      datasets:[
        {label:'Posts joueurs',data:binData('player'),borderColor:'#451DC7',backgroundColor:'rgba(69,29,199,0.1)',tension:0.4,fill:true},
        {label:'Injections',data:binData('injection'),borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',tension:0.4,fill:true},
      ]
    },options:{responsive:true,
      scales:{y:{beginAtZero:true,ticks:{stepSize:1,font:{family:'Montserrat',size:10}}}},
      plugins:{legend:{labels:{font:{family:'Montserrat',size:11}}}}}});
  }
}

// ─── IMPORT TAB ───────────────────────────────────────────────
function renderImportTab(){
  return `
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="font-bold text-indigo-900">${t('importExcel')}</h3>
      <button onclick="downloadTemplate()"
        class="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-green-100">
        ⬇️ ${t('downloadTemplate')}</button>
    </div>
    <div id="drop-zone"
      class="border-2 border-dashed border-indigo-300 rounded-2xl p-10 text-center cursor-pointer hover:border-indigo-600 hover:bg-indigo-50/30 transition-all"
      onclick="document.getElementById('excel-input').click()"
      ondragover="event.preventDefault();this.classList.add('border-indigo-600','bg-indigo-50/30')"
      ondragleave="this.classList.remove('border-indigo-600','bg-indigo-50/30')"
      ondrop="event.preventDefault();this.classList.remove('border-indigo-600','bg-indigo-50/30');if(event.dataTransfer.files[0])handleExcelFile(event.dataTransfer.files[0])">
      <div class="text-5xl mb-3">📊</div>
      <p class="font-semibold text-indigo-900">${t('dropExcel')}</p>
      <p class="text-xs text-gray-400 mt-1">.xlsx uniquement</p>
      <input id="excel-input" type="file" accept=".xlsx,.xls" class="hidden"
        onchange="if(this.files[0])handleExcelFile(this.files[0])"/>
    </div>
    ${STATE.importData?renderMappingUI():''}
  </div>`;
}
function renderMappingUI(){
  const {headers,rows,mapping}=STATE.importData;
  const fields=[
    {k:'scheduledAt',l:'Timestamp (min)'},{k:'platform',l:'Plateforme'},
    {k:'account',l:'Compte'},{k:'content',l:'Contenu FR'},
    {k:'contentEN',l:'Contenu EN'},{k:'mediaType',l:'Type média'},
    {k:'botIntensity',l:'Intensité bots'},
  ];
  return `
  <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
    <h4 class="font-bold text-indigo-900 mb-4">${t('columnMapping')} — ${rows.length} ${t('rowsDetected')}</h4>
    <div class="space-y-2 mb-5">
      ${fields.map(f=>`
        <div class="flex items-center gap-3">
          <label class="w-36 text-xs font-semibold text-gray-600 flex-shrink-0">${f.l}</label>
          <select id="map-${f.k}" onchange="updateMapping('${f.k}',this.value)"
            class="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            <option value="">— Ignorer —</option>
            ${headers.map(h=>`<option value="${h}" ${mapping[f.k]===h?'selected':''}>${h}</option>`).join('')}
          </select>
        </div>`).join('')}
    </div>
    <div class="border border-gray-100 rounded-xl overflow-hidden mb-4 overflow-x-auto">
      <table class="w-full text-xs">
        <thead class="bg-gray-50"><tr>${headers.map(h=>`<th class="px-3 py-2 text-left font-semibold text-gray-600 whitespace-nowrap">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.slice(0,3).map(row=>`<tr class="border-t border-gray-50">${headers.map((_,i)=>`<td class="px-3 py-2 text-gray-600 max-w-xs truncate">${row[i]||''}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="flex gap-3">
      <button onclick="doValidateImport()"
        class="flex-1 wave-gradient text-white font-bold py-2.5 rounded-xl hover:opacity-90">✓ ${t('validateImport')}</button>
      <button onclick="STATE.importData=null;setAdminTab('import')"
        class="px-5 bg-gray-100 text-gray-600 font-semibold py-2.5 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
    </div>
  </div>`;
}

// ─── TEAMS TAB ────────────────────────────────────────────────
function renderTeamsTab(room){
  const teams=room.teams||[];
  return `
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="font-bold text-indigo-900">${t('teamsList')}</h3>
      <div class="bg-indigo-50 rounded-xl px-4 py-2 text-sm flex items-center gap-2">
        ${t('inviteCode')}: <strong class="text-indigo-700">${room.inviteCode}</strong>
        <button onclick="doCopyCode('${room.inviteCode}')" class="text-indigo-400 hover:text-indigo-600">📋</button>
      </div>
    </div>
    ${teams.length===0?`
      <div class="bg-white rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
        <div class="text-4xl mb-3">👥</div>
        <p class="text-gray-400 text-sm">${t('noTeams')}</p>
        <p class="text-gray-300 text-xs mt-1">Partagez le code <strong>${room.inviteCode}</strong></p>
      </div>`:
    `<div class="space-y-2">
      ${teams.map(team=>`
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-lg font-bold text-indigo-700">
              ${team.name[0]?.toUpperCase()||'?'}
            </div>
            <div>
              <div class="font-semibold text-indigo-900">${team.name}</div>
              <div class="text-xs text-gray-400">Rejoint le ${new Date(team.joinedAt).toLocaleString('fr-FR')}</div>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded-full">
              👤 ${team.members||1} ${(team.members||1)>1?t('players'):t('player')}
            </div>
            <code class="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-lg">${team.code}</code>
          </div>
        </div>`).join('')}
    </div>`}
  </div>`;
}

// ─── SETTINGS TAB ─────────────────────────────────────────────
function renderSettingsTab(room){
  const pwProtected=!!(room.password&&room.password.trim());
  return `
  <div class="space-y-4 max-w-lg">
    <h3 class="font-bold text-indigo-900">${t('settings')}</h3>
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('exerciseTitle')}</label>
        <input id="s-title" type="text" value="${room.exerciseTitle||room.name}"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('duration')}</label>
        <input id="s-duration" type="number" min="5" max="480" value="${room.duration||60}"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
      <!-- Mot de passe du salon -->
      <div class="border-t border-gray-100 pt-4">
        <label class="block text-xs font-semibold text-gray-600 mb-1">
          🔒 ${t('roomPassword')}
          ${pwProtected?`<span class="ml-2 bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full">${t('roomPasswordSet')}</span>`:''}
        </label>
        <p class="text-xs text-gray-400 mb-2">${t('roomPasswordHint')}</p>
        <input id="s-room-pw" type="password" placeholder="${t('roomPasswordPlaceholder')}"
          value="${room.password||''}"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
      <div class="border-t border-gray-100 pt-4">
        <div class="flex items-center justify-between mb-2">
          <div>
            <div class="font-semibold text-indigo-900 text-sm">${t('noiseGenerator')}</div>
            <div class="text-xs text-gray-400">${t('noiseIntensity')}: <span id="s-noise-val">${room.noiseIntensity||2}</span>/5</div>
          </div>
          <button onclick="toggleNoise()" class="noise-toggle ${STATE.noiseActive?'on':'off'}" id="noise-toggle-btn2">
            <span class="thumb"></span></button>
        </div>
        <input id="s-noise" type="range" min="1" max="5" value="${room.noiseIntensity||2}"
          class="w-full accent-indigo-600"
          oninput="document.getElementById('s-noise-val').textContent=this.value"/>
      </div>
      <button onclick="saveSettings()"
        class="w-full wave-gradient text-white font-bold py-2.5 rounded-xl hover:opacity-90">
        💾 ${t('save')}</button>
    </div>
  </div>`;
}
function saveSettings(){
  const room=getRoom(); if(!room) return;
  const st=document.getElementById('s-title');
  const sd=document.getElementById('s-duration');
  const sn=document.getElementById('s-noise');
  const spw=document.getElementById('s-room-pw');
  if(st) room.exerciseTitle=st.value.trim()||room.name;
  if(sd){ room.duration=parseInt(sd.value)||60; STATE.simulation.duration=room.duration; }
  if(sn) room.noiseIntensity=parseInt(sn.value)||2;
  if(spw!==null) room.password=(spw.value||'').trim(); // mot de passe (vide = aucun)
  saveState();
  showToast(t('save')+' ✓','success');
  // Rafraîchir l'onglet pour afficher le badge de protection
  setAdminTab('settings');
}

function attachAdminEvents(){}
function setAdminTab(tab){
  STATE.adminTab=tab;
  const c=document.getElementById('admin-tab-content'); if(!c) return;
  const room=getRoom(); if(!room) return;
  if(tab==='timeline') c.innerHTML=renderTimelineTab(room);
  else if(tab==='monitoring'){ c.innerHTML=renderMonitoringTab(); renderCharts(); }
  else if(tab==='import') c.innerHTML=renderImportTab();
  else if(tab==='teams') c.innerHTML=renderTeamsTab(room);
  else if(tab==='settings') c.innerHTML=renderSettingsTab(room);
  // Update nav
  document.querySelectorAll('nav button').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/'(\w+)'/);
    if(!m) return;
    if(m[1]===tab) btn.className=btn.className.replace('text-white/70 hover:text-white hover:bg-white/10','bg-white text-indigo-700 shadow');
    else btn.className=btn.className.replace('bg-white text-indigo-700 shadow','text-white/70 hover:text-white hover:bg-white/10');
  });
}

// ─── SIMULATOR FEED ──────────────────────────────────────────
function renderSimulator(){
  const feed=document.getElementById('simulator-feed');
  if(!feed) return;
  feed.innerHTML=renderFeedHTML(STATE.publishedPosts,true);
  attachPostEvents();
  const sc=document.getElementById('sim-count');
  if(sc) sc.textContent=STATE.publishedPosts.length+' posts';
}

function renderFeedHTML(posts, isAdmin=false){
  if(!posts||posts.length===0){
    return `<div class="text-center text-gray-300 text-xs mt-8"><div class="text-3xl mb-2">📭</div>En attente...</div>`;
  }
  return posts.slice(0,100).map(p=>renderPostCard(p,isAdmin)).join('');
}

function renderPostCard(post, isAdmin=false){
  const color=pColor(post.platform);
  const icon=pIcon(post.platform);
  const tag=post.type==='noise'
    ?'<span class="text-xs bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full font-semibold">🤖 bruit</span>'
    :post.type==='player'
    ?'<span class="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full font-semibold">👤 joueur</span>'
    :'<span class="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full font-semibold">📌 inj.</span>';
  const repliesHtml=(post.replies||[]).map(r=>`
    <div class="ml-3 mt-1 pl-2 border-l-2 border-gray-100">
      <span class="text-xs font-semibold text-gray-700">${r.author}</span>
      <span class="text-xs text-gray-500 ml-1">${r.content}</span>
      <span class="text-xs text-gray-300 ml-1">${ago(r.timestamp)}</span>
    </div>`).join('');
  const replyBoxId=`rb-${CSS.escape(String(post.id))}`;
  const deleteBtn=(isAdmin||post.type==='player')
    ?`<button onclick="doDeletePost('${post.id}')" title="${t('deletePost')}"
        class="text-xs text-gray-300 hover:text-red-500 transition-colors ml-1">🗑</button>`:'';
  return `
  <div class="post-card bg-white rounded-xl p-2.5 border border-gray-100 shadow-sm" style="border-left:3px solid ${color}" data-post-id="${post.id}">
    <div class="flex items-start gap-2">
      <div class="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-sm" style="background:${color}22">${icon}</div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-xs font-bold text-gray-800">${post.account}</span>
          <span class="text-xs px-1 py-0.5 rounded font-semibold text-white" style="background:${color};font-size:9px">${post.platform}</span>
          ${tag}
          <span class="text-xs text-gray-300 ml-auto">${ago(post.timestamp)}</span>
          ${deleteBtn}
        </div>
        <p class="text-xs text-gray-700 mt-0.5 leading-relaxed">${post.content}</p>
        ${repliesHtml}
        <div class="flex items-center gap-2 mt-1.5">
          <button data-like="${post.id}" onclick="doLikePost('${post.id}')"
            class="text-xs text-gray-400 hover:text-red-500 transition-colors">❤️ ${post.likes||0}</button>
          <span class="text-xs text-gray-300">🔁 ${post.shares||0}</span>
          <button onclick="toggleReply('${post.id}')"
            class="text-xs text-gray-400 hover:text-indigo-600 transition-colors">💬 ${t('reply')}</button>
        </div>
        <div id="${replyBoxId}" class="reply-box hidden">
          <input type="text" placeholder="${t('writeReply')}"
            class="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            onkeydown="if(event.key==='Enter')sendReply('${post.id}',this)"/>
          <button onclick="sendReplyBtn('${post.id}')"
            class="text-xs bg-indigo-600 text-white px-2 py-1 rounded-lg hover:opacity-80">↩</button>
        </div>
      </div>
    </div>
  </div>`;
}

function toggleReply(postId){
  const id=`rb-${CSS.escape(String(postId))}`;
  const el=document.getElementById(id);
  if(!el){
    // Fallback: search by partial id
    const all=document.querySelectorAll('[id^="rb-"]');
    all.forEach(e=>{ if(e.id.includes(String(postId).slice(0,8))){ e.classList.toggle('hidden'); } });
    return;
  }
  el.classList.toggle('hidden');
  if(!el.classList.contains('hidden')){
    const input=el.querySelector('input');
    if(input) input.focus();
  }
}
function sendReply(postId, input){
  doReplyToPost(postId, input.value);
  input.value='';
}
function sendReplyBtn(postId){
  // Find reply box by post id
  const id=`rb-${CSS.escape(String(postId))}`;
  const box=document.getElementById(id)||
    (()=>{ let found=null; document.querySelectorAll('[id^="rb-"]').forEach(e=>{if(e.id.includes(String(postId).slice(0,8)))found=e;}); return found; })();
  if(!box) return;
  const input=box.querySelector('input');
  if(input) sendReply(postId, input);
}
function attachPostEvents(){}

// ─── PLAYER PAGE ──────────────────────────────────────────────
let _playerFilterSort='recent';

function renderPlayerPage(){
  const room=getRoom();
  const platforms=['X','Facebook','Instagram','Reddit'];
  const tab=STATE.playerTab||'all';
  // Sort
  let posts=[...STATE.publishedPosts];
  if(_playerFilterSort==='reactions') posts.sort((a,b)=>((b.likes||0)+(b.shares||0))-((a.likes||0)+(a.shares||0)));
  else if(_playerFilterSort==='hour') posts.sort((a,b)=>a.timestamp-b.timestamp);
  else posts.sort((a,b)=>b.timestamp-a.timestamp);
  // Filter by tab
  const filtered=tab==='all'?posts:posts.filter(p=>p.platform===tab);

  const tabBtn=(id,ic,lbl,cnt)=>`<button onclick="setPlayerTab('${id}')"
    class="flex items-center gap-1.5 px-4 py-2 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${(STATE.playerTab||'all')===id?'border-indigo-600 text-indigo-700':'border-transparent text-gray-500 hover:text-indigo-600'}">
    ${ic} ${lbl} <span class="bg-gray-100 text-gray-500 text-xs px-1.5 rounded-full">${cnt}</span></button>`;
  const filterBtn=(v,lbl)=>`<button onclick="setPlayerFilter('${v}')" class="filter-chip ${_playerFilterSort===v?'active':''}"> ${lbl}</button>`;

  return `
  <div class="player-layout">
    <!-- Header -->
    <header class="wave-gradient text-white px-4 py-2.5 flex items-center justify-between flex-shrink-0 shadow-lg">
      <div class="flex items-center gap-3">
        <span class="text-lg">🛡️</span>
        <div>
          <h1 class="font-bold text-sm">${room?room.exerciseTitle||room.name:'CrisisHub'}</h1>
          <p class="text-white/60 text-xs">${t('guestMode')}: <strong>${STATE.currentUser?STATE.currentUser.name:'Invité'}</strong></p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        ${STATE.simulation.running?`<span class="status-live text-xs bg-red-500 text-white px-3 py-1 rounded-full font-bold">🔴 LIVE</span>`:''}
        <div class="flex gap-1 bg-white/20 rounded-lg p-1">
          <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='fr'?'bg-white text-indigo-700':'text-white/70'}">FR</button>
          <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-bold ${STATE.lang==='en'?'bg-white text-indigo-700':'text-white/70'}">EN</button>
        </div>
        <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-2 rounded-xl">${t('logout')}</button>
      </div>
    </header>
    <!-- Composer -->
    <div class="bg-white border-b border-gray-200 p-3 flex-shrink-0">
      <div class="flex gap-2 items-end">
        <textarea id="player-input" rows="2" placeholder="${t('writePost')}"
          class="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"></textarea>
        <select id="player-plat" class="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          ${platforms.map(p=>`<option value="${p}">${pIcon(p)} ${p}</option>`).join('')}
        </select>
        <button onclick="submitPlayerPost()"
          class="wave-gradient text-white font-semibold px-4 py-2 rounded-xl hover:opacity-90 whitespace-nowrap text-sm">${t('publish')}</button>
      </div>
    </div>
    <!-- Platform tabs + filter bar -->
    <div class="bg-white border-b border-gray-200 flex-shrink-0">
      <div class="flex items-center gap-0 overflow-x-auto px-2 pt-1">
        ${tabBtn('all','🌐',t('allPlatforms'),STATE.publishedPosts.length)}
        ${platforms.map(p=>tabBtn(p,pIcon(p),p,STATE.publishedPosts.filter(x=>x.platform===p).length)).join('')}
      </div>
      <div class="flex items-center gap-2 px-3 pb-2 pt-1">
        <span class="text-xs text-gray-400 mr-1">Trier par:</span>
        ${filterBtn('recent',t('filterRecent'))}
        ${filterBtn('reactions',t('filterReactions'))}
        ${filterBtn('hour',t('filterHour'))}
        <span class="ml-auto text-xs text-gray-400">${filtered.length} posts</span>
      </div>
    </div>
    <!-- Feed -->
    <div class="flex-1 overflow-y-auto p-3" id="player-feed">
      <div class="max-w-2xl mx-auto space-y-2">
        ${renderFeedHTML(filtered,false)}
      </div>
    </div>
  </div>`;
}
function attachPlayerEvents(){
  const input=document.getElementById('player-input');
  if(input) input.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))submitPlayerPost();});
}
function setPlayerTab(tab){
  STATE.playerTab=tab;
  renderPlayerFeed();
  // Update tab styles
  document.querySelectorAll('[onclick^="setPlayerTab"]').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/'(\w+)'/);
    if(!m) return;
    if(m[1]===tab) btn.className=btn.className.replace('border-transparent text-gray-500 hover:text-indigo-600','border-indigo-600 text-indigo-700');
    else btn.className=btn.className.replace('border-indigo-600 text-indigo-700','border-transparent text-gray-500 hover:text-indigo-600');
  });
}
function setPlayerFilter(v){
  _playerFilterSort=v;
  renderPlayerFeed();
  document.querySelectorAll('[onclick^="setPlayerFilter"]').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/'(\w+)'/);
    if(!m) return;
    btn.classList.toggle('active',m[1]===v);
  });
}
function renderPlayerFeed(){
  const feed=document.getElementById('player-feed');
  if(!feed) return;
  const tab=STATE.playerTab||'all';
  let posts=[...STATE.publishedPosts];
  if(_playerFilterSort==='reactions') posts.sort((a,b)=>((b.likes||0)+(b.shares||0))-((a.likes||0)+(a.shares||0)));
  else if(_playerFilterSort==='hour') posts.sort((a,b)=>a.timestamp-b.timestamp);
  else posts.sort((a,b)=>b.timestamp-a.timestamp);
  const filtered=tab==='all'?posts:posts.filter(p=>p.platform===tab);
  feed.innerHTML=`<div class="max-w-2xl mx-auto space-y-2">${renderFeedHTML(filtered,false)}</div>`;
  attachPostEvents();
  // Update counts on tabs
  const platforms=['X','Facebook','Instagram','Reddit'];
  document.querySelectorAll('[onclick^="setPlayerTab"]').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/'(\w+)'/);
    if(!m) return;
    const cnt=btn.querySelector('span.bg-gray-100');
    if(!cnt) return;
    if(m[1]==='all') cnt.textContent=STATE.publishedPosts.length;
    else cnt.textContent=STATE.publishedPosts.filter(p=>p.platform===m[1]).length;
  });
}
function submitPlayerPost(){
  const inp=document.getElementById('player-input');
  const plat=(document.getElementById('player-plat')||{}).value||'X';
  if(!inp) return;
  doPlayerPost(inp.value, plat);
  inp.value='';
}

// ─── MODALS ──────────────────────────────────────────────────
function renderModal(){
  const old=document.getElementById('modal-overlay');
  if(old) old.remove();
  if(!STATE.modal) return;
  const overlay=document.createElement('div');
  overlay.id='modal-overlay';
  overlay.className='modal-overlay fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  overlay.addEventListener('click',e=>{ if(e.target===overlay) closeModal(); });
  let content='';
  if(STATE.modal==='createRoom') content=renderCreateRoomModal();
  else if(STATE.modal==='addInj') content=renderAddInjModal();
  overlay.innerHTML=`<div class="modal-box bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">${content}</div>`;
  document.body.appendChild(overlay);
  setTimeout(()=>{ const first=overlay.querySelector('input'); if(first) first.focus(); },50);
}
function closeModal(){ STATE.modal=null; const e=document.getElementById('modal-overlay'); if(e) e.remove(); }
function openCreateRoomModal(){ STATE.modal='createRoom'; renderModal(); }
function openAddInjModal(){ STATE.modal='addInj'; renderModal(); }

function renderCreateRoomModal(){
  return `
  <h3 class="text-lg font-extrabold text-indigo-900 mb-5">🏠 ${t('createRoom')}</h3>
  <div class="space-y-4">
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomName')}</label>
      <input id="m-room-name" type="text" placeholder="Exercice cyber Q1 2025"
        class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        onkeydown="if(event.key==='Enter')submitCreateRoom()"/>
    </div>
    <div class="flex gap-3">
      <button onclick="submitCreateRoom()"
        class="flex-1 wave-gradient text-white font-bold py-3 rounded-xl hover:opacity-90">${t('createRoom')}</button>
      <button onclick="closeModal()"
        class="px-6 bg-gray-100 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
    </div>
  </div>`;
}
function submitCreateRoom(){
  const v=(document.getElementById('m-room-name')||{}).value||'';
  doCreateRoom(v);
}

function renderAddInjModal(){
  return `
  <h3 class="text-lg font-extrabold text-indigo-900 mb-4">📌 ${t('addInjection')}</h3>
  <div class="space-y-3">
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('scheduledAt')}</label>
        <input id="m-at" type="number" min="0" placeholder="0"
          class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('platform')}</label>
        <select id="m-plat" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          <option>X</option><option>Facebook</option><option>Instagram</option><option>Reddit</option>
        </select>
      </div>
    </div>
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">${t('account')}</label>
      <input id="m-acc" type="text" placeholder="@wavestone"
        class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
    </div>
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">${t('content')} (FR)</label>
      <textarea id="m-cont" rows="3" placeholder="Contenu de l'injection..."
        class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"></textarea>
    </div>
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">${t('content')} (EN)</label>
      <textarea id="m-cont-en" rows="2" placeholder="Injection content..."
        class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"></textarea>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">Type média</label>
        <select id="m-media" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          <option value="text">Texte</option><option value="image">Image</option><option value="video">Vidéo</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('botIntensity')} (1-5)</label>
        <input id="m-bots" type="number" min="1" max="5" value="2"
          class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
    </div>
    <div class="flex gap-3 pt-1">
      <button onclick="submitAddInj()"
        class="flex-1 wave-gradient text-white font-bold py-2.5 rounded-xl hover:opacity-90">${t('addInjection')}</button>
      <button onclick="closeModal()"
        class="px-5 bg-gray-100 text-gray-600 font-semibold py-2.5 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
    </div>
  </div>`;
}
function submitAddInj(){
  doAddInjection({
    scheduledAt:(document.getElementById('m-at')||{}).value||'0',
    platform:(document.getElementById('m-plat')||{}).value||'X',
    account:(document.getElementById('m-acc')||{}).value||'@wavestone',
    content:(document.getElementById('m-cont')||{}).value||'',
    contentEN:(document.getElementById('m-cont-en')||{}).value||'',
    mediaType:(document.getElementById('m-media')||{}).value||'text',
    botIntensity:(document.getElementById('m-bots')||{}).value||'2',
  });
  closeModal();
  showToast('Injection ajoutée ✓','success');
}

// ─── INIT ─────────────────────────────────────────────────────
function init(){
  loadState();
  // Create demo account if none exist
  if(!STATE.accounts.find(a=>a.email==='demo@wavestone.com')){
    STATE.accounts.push({
      email:'demo@wavestone.com', name:'Demo Organizer',
      passwordHash:hashPw('wavestone2024'), createdAt:Date.now()
    });
    saveState();
  }
  renderFull();
}
document.addEventListener('DOMContentLoaded', init);
