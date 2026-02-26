// ============================================================
// CrisisHub v3.2 — Wavestone Crisis Simulator
// v3.2: cross-tab sync, room password, dynamic charts
// v3.3: speed fix, player posts isolation, attack-type noise 100 tpl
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
  // Admin feed filter
  adminFeedFilter: 'all', // all | injection | noise | player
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
    pending:'En attente', playerPosts:t('statPlayers'), flashPublish:'Flash Publish',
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
    attackType:"Type d'attaque",
    attackTypeHint:'Contextualise les templates de bruit générés automatiquement.',
    attackTypes:{
      generic:'Générique (tous types)',
      ransomware:'Ransomware / Chiffrement',
      phishing:'Phishing / Ingénierie sociale',
      ddos:'DDoS / Déni de service',
      dataleak:'Fuite de données',
      apt:'APT / Intrusion persistante',
      supplychain:'Supply chain / Tiers compromis',
      insiderthreat:'Menace interne',
      disinformation:'Désinformation / Fake news',
    },
    playerPostsTab:'Posts joueurs',
    allPosts:'Tous les posts',
    injectionsOnly:'Injections seules',
    noiseOnly:'Bruit seul',
    filterByTeam:'Filtrer par équipe',
    allTeams:'Toutes les équipes',
    noPlayerPosts:'Aucun post joueur pour le moment',
    teamActivity:'Activité par équipe',
    export:'Export',
    exportTitle:'Export & Rapport',
    exportPDF:'Exporter en PDF',
    exportCSV:'Exporter CSV',
    exportImg:'Capturer graphique',
    exportReportFull:'Rapport complet',
    exportSectionMonitoring:'Graphiques monitoring',
    exportSectionPlayers:'Posts joueurs',
    exportSectionInjections:'Timeline injections',
    exportGenerating:'Génération en cours...',
    exportDone:'Export terminé !',
    inviteCoAdmin:'Inviter co-animateur',
    coAdminEmail:'E-mail du co-animateur',
    coAdmins:'Co-animateurs',
    addCoAdmin:'Ajouter',
    removeCoAdmin:'Retirer',
    coAdminAdded:'Co-animateur ajouté',
    coAdminRemoved:'Co-animateur retiré',
    coAdminHint:'Les co-animateurs peuvent animer cette session depuis leur propre compte.',
    deleteRoom:'Supprimer le salon',    confirmDeleteRoom:'Supprimer ce salon ? Cette action est irréversible.',
    roomDeleted:'Salon supprimé',
    preTeams:'Équipes pré-créées',
    preTeamsHint:'Créez des équipes en amont et affectez des joueurs par email.',
    addPreTeam:'+ Ajouter une équipe',
    preTeamName:'Nom de l\'équipe',
    preTeamEmails:'Emails des joueurs (un par ligne)',
    preTeamEmailsPlaceholder:'joueur1@email.com\njoueur2@email.com',
    saveTeam:'Enregistrer',
    deleteTeam:'Supprimer',
    teamSaved:'Équipe enregistrée',
    teamDeleted:'Équipe supprimée',
    downloadParticipantsTemplate:'Template participants Excel',
    importParticipants:'Importer liste participants',
    importParticipantsHint:'Colonnes attendues : Team, Email, Name',
    participantsImported:'Participants importés',
    joinTeam:'Rejoindre une équipe',
    chooseTeam:'Choisissez votre équipe',
    noAvailableTeams:'Aucune équipe disponible',
    joinTeamBtn:'Rejoindre',
    autoAssigned:'Affecté automatiquement à l\'équipe',
    emailForJoin:'Votre email (pour être affecté automatiquement)',
    emailOptional:'Optionnel — si votre email a été pré-enregistré',
    preAssignedMembers:'membres pré-enregistrés',
    teamFull:'Équipe complète',
    attachFile:'Joindre un fichier',
    attachFileHint:'Image, Word, Excel, PDF (max 5 Mo)',
    attachments:'Pièces jointes',
    removeAttachment:'Supprimer',
    fileTooLarge:'Fichier trop volumineux (max 5 Mo)',
    fileAdded:'Fichier joint',
    sortBy:'Trier par :',
    connections:t('connections'),
    mergeWith:'Fusionner avec une autre équipe',
    moveToTeam:'Déplacer vers une autre équipe pré-créée :',
    moveBtn:'Déplacer',
    clearPlayers:'🗑️ Vider',
    confirmClearPlayers:'Retirer TOUS les joueurs connectés ?',
    mediaType:'Type média',
    mediaText:'Texte', mediaImage:'Image', mediaVideo:'Vidéo',
    codeHint:'Lettres, chiffres et tirets uniquement. Modifiable à tout moment dans Paramètres.',
    codeShareHint:'(partagez-le aux joueurs)',
    codeChangeWarn:'⚠️ Modifier ce code déconnectera les joueurs qui l\'utilisaient.',
    openTeam:'Équipe ouverte',
    statPublished:'Injections publiées',
    statNoise:'Posts de bruit',
    statPlayers:'Posts joueurs',
    statTeams:'Équipes participantes',
    statDuration:'Durée exercice',
    playerActivityTitle:'Activité joueurs vs injections',
    fullReportHint:'Synthèse complète : stats, timeline, posts joueurs',
    importHint:'Importez un fichier Excel ou ajoutez des injections',
    xlsxOnly:'.xlsx uniquement',
    contentEN:'Contenu EN',
    inviteCodeLabel:'Code d\'invitation',
    addTeamPlaceholder:'Équipe Rouge',
    teamNamePlaceholder:'Équipe Alpha',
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
    attackType:'Attack type',
    attackTypeHint:'Contextualizes the automatically generated noise templates.',
    attackTypes:{
      generic:'Generic (all types)',
      ransomware:'Ransomware / Encryption',
      phishing:'Phishing / Social engineering',
      ddos:'DDoS / Denial of service',
      dataleak:'Data breach',
      apt:'APT / Persistent intrusion',
      supplychain:'Supply chain / Compromised third party',
      insiderthreat:'Insider threat',
      disinformation:'Disinformation / Fake news',
    },
    playerPostsTab:'Player posts',
    allPosts:'All posts',
    injectionsOnly:'Injections only',
    noiseOnly:'Noise only',
    filterByTeam:'Filter by team',
    allTeams:'All teams',
    noPlayerPosts:'No player posts yet',
    teamActivity:'Team activity',
    export:'Export',
    exportTitle:'Export & Report',
    exportPDF:'Export PDF',
    exportCSV:'Export CSV',
    exportImg:'Capture chart',
    exportReportFull:'Full report',
    exportSectionMonitoring:'Monitoring charts',
    exportSectionPlayers:'Player posts',
    exportSectionInjections:'Injection timeline',
    exportGenerating:'Generating...',
    exportDone:'Export complete!',
    inviteCoAdmin:'Invite co-facilitator',
    coAdminEmail:'Co-facilitator email',
    coAdmins:'Co-facilitators',
    addCoAdmin:'Add',
    removeCoAdmin:'Remove',
    coAdminAdded:'Co-facilitator added',
    coAdminRemoved:'Co-facilitator removed',
    coAdminHint:'Co-facilitators can run this session from their own account.',
    deleteRoom:'Delete room',
    confirmDeleteRoom:'Delete this room? This action is irreversible.',
    roomDeleted:'Room deleted',
    preTeams:'Pre-created teams',
    preTeamsHint:'Create teams in advance and assign players by email.',
    addPreTeam:'+ Add a team',
    preTeamName:'Team name',
    preTeamEmails:'Player emails (one per line)',
    preTeamEmailsPlaceholder:'player1@email.com\nplayer2@email.com',
    saveTeam:'Save',
    deleteTeam:'Delete',
    teamSaved:'Team saved',
    teamDeleted:'Team deleted',
    downloadParticipantsTemplate:'Participants Excel template',
    importParticipants:'Import participants list',
    importParticipantsHint:'Expected columns: Team, Email, Name',
    participantsImported:'Participants imported',
    joinTeam:'Join a team',
    chooseTeam:'Choose your team',
    noAvailableTeams:'No teams available',
    joinTeamBtn:'Join',
    autoAssigned:'Auto-assigned to team',
    emailForJoin:'Your email (for automatic assignment)',
    emailOptional:'Optional — if your email was pre-registered',
    preAssignedMembers:'pre-registered members',
    teamFull:'Team full',
    attachFile:'Attach a file',
    attachFileHint:'Image, Word, Excel, PDF (max 5 MB)',
    attachments:'Attachments',
    removeAttachment:'Remove',
    fileTooLarge:'File too large (max 5 MB)',
    fileAdded:'File attached',
    sortBy:'Sort by:',
    connections:'connections',
    mergeWith:'Merge with another team',
    moveToTeam:'Move to another pre-created team:',
    moveBtn:'Move',
    clearPlayers:'🗑️ Clear',
    confirmClearPlayers:'Remove ALL connected players?',
    mediaType:'Media type',
    mediaText:'Text', mediaImage:'Image', mediaVideo:'Video',
    codeHint:'Letters, numbers and hyphens only. Editable at any time in Settings.',
    codeShareHint:'(share with players)',
    codeChangeWarn:'⚠️ Changing this code will disconnect players using it.',
    openTeam:'Open team',
    statPublished:'Published injections',
    statNoise:'Noise posts',
    statPlayers:'Player posts',
    statTeams:'Participating teams',
    statDuration:'Exercise duration',
    playerActivityTitle:'Player activity vs injections',
    fullReportHint:'Full summary: stats, timeline, player posts',
    importHint:'Import an Excel file or add injections manually',
    xlsxOnly:'.xlsx only',
    contentEN:'Content EN',
    inviteCodeLabel:'Invite code',
    addTeamPlaceholder:'Red Team',
    teamNamePlaceholder:'Alpha Team',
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
// ── SVG logos officiels des réseaux sociaux ──────────────────
const PLATFORM_SVG = {
  X: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L2.25 2.25h6.865l4.264 5.638L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  Facebook: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
  Instagram: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>`,
  Reddit: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/></svg>`,
};
// Fond dégradé Instagram (story-like)
const PLATFORM_BG = {
  X:         'background:#000',
  Facebook:  'background:#1877F2',
  Instagram: 'background:linear-gradient(135deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)',
  Reddit:    'background:#FF4500',
};
const PLATFORM_TEXT_COLOR = {
  X:'#FFFFFF', Facebook:'#FFFFFF', Instagram:'#FFFFFF', Reddit:'#FFFFFF',
};
function pSvg(p,size=16){
  const svg = PLATFORM_SVG[p];
  if(!svg) return `<span style="font-size:${size}px">📱</span>`;
  return svg.replace('width="16"',`width="${size}"`).replace('height="16"',`height="${size}"`);
}
function pIcon(p){ return {X:'𝕏',Facebook:'f',Instagram:'📷',Reddit:'👾'}[p]||'📱'; }
function pColor(p){ return {X:'#000000',Facebook:'#1877F2',Instagram:'#E4405F',Reddit:'#FF4500'}[p]||'#451DC7'; }
function pBg(p){ return PLATFORM_BG[p]||'background:#451DC7'; }
function ago(ts){
  const d=Math.floor((Date.now()-ts)/1000);
  if(d<60) return d+'s'; if(d<3600) return Math.floor(d/60)+'min'; return Math.floor(d/3600)+'h';
}

// ─── PERSISTENCE (API KV — multi-appareils) ──────────────────
// Toutes les données sont stockées dans Cloudflare KV via l'API.
// localStorage est utilisé uniquement comme cache de session locale
// pour restaurer l'utilisateur connecté après rechargement de page.
// ─────────────────────────────────────────────────────────────

const POSTS_KEY = APP_KEY + '_posts'; // clé localStorage pour cache local

let _saveStateDebounceTimer = null;

// Sauvegarde l'état global (rooms, accounts, lang) vers l'API KV
function saveState(){
  // Cache local pour restaurer la session après reload
  try{
    localStorage.setItem(APP_KEY+'_session', JSON.stringify({
      lang: STATE.lang,
      currentUser: STATE.currentUser,
      activeRoomId: STATE.activeRoomId,
    }));
  }catch(e){}

  // Debounce : on attend 400ms avant d'envoyer pour éviter les rafales
  clearTimeout(_saveStateDebounceTimer);
  _saveStateDebounceTimer = setTimeout(()=>{
    fetch('/api/state', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        lang: STATE.lang,
        accounts: STATE.accounts,
        rooms: STATE.rooms,
      })
    }).catch(()=>{}); // fire-and-forget
  }, 400);
}

// Sauvegarde les posts d'une room vers l'API KV
function savePosts(){
  if(!STATE.activeRoomId) return;
  fetch(`/api/posts/${STATE.activeRoomId}`, {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      publishedPosts: STATE.publishedPosts,
      playerPosts: STATE.playerPosts,
    })
  }).catch(()=>{});
}

// Charge les posts depuis l'API KV (appelé au join joueur + polling)
async function loadPosts(){
  if(!STATE.activeRoomId) return;
  try{
    const res = await fetch(`/api/posts/${STATE.activeRoomId}`);
    if(!res.ok) return;
    const d = await res.json();
    STATE.publishedPosts = d.publishedPosts || [];
    STATE.playerPosts    = d.playerPosts    || [];
  }catch(e){}
}

// Charge l'état global depuis l'API KV au démarrage
async function loadState(){
  // 1. Restaurer session locale (utilisateur connecté, langue)
  try{
    const session = JSON.parse(localStorage.getItem(APP_KEY+'_session')||'null');
    if(session){
      STATE.lang = session.lang || 'fr';
      STATE.currentUser = session.currentUser || null;
      STATE.activeRoomId = session.activeRoomId || null;
      if(STATE.currentUser){
        STATE.screen = STATE.currentUser.role === 'organizer' ? 'admin' : 'player';
      }
    }
  }catch(e){}

  // 2. Charger rooms + accounts depuis KV
  try{
    const res = await fetch('/api/state');
    if(!res.ok) return;
    const d = await res.json();
    STATE.accounts = d.accounts || [];
    STATE.rooms    = d.rooms    || [];
    if(!STATE.currentUser && d.lang) STATE.lang = d.lang;
  }catch(e){}
}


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
  const newSpeed=parseInt(v)||1;
  // Recalculer startTime pour que l'elapsed actuel corresponde à la nouvelle vitesse
  // sans pause ni reprise visible : conservation du temps simulé écoulé
  const elapsed=STATE.simulation.elapsed;
  STATE.simulation.speed=newSpeed;
  if(STATE.simulation.running){
    // Recalcule startTime pour que les injections futures soient correctement planifiées
    STATE.simulation.startTime=Date.now()-(elapsed*1000/newSpeed);
  }
  saveState();
  // Mettre à jour le sélecteur visuellement
  const sel=document.querySelector('select[onchange^="setSpeed"]');
  if(sel) sel.value=String(newSpeed);
}

function checkInjections(){
  const room=getRoom();
  if(!room) return;
  const elMin=STATE.simulation.elapsed/60;
  let changed=false;
  room.injections.forEach(inj=>{
    if(!inj.published && parseFloat(inj.scheduledAt)<=elMin){
      inj.published=true;
      const bi=parseInt(inj.botIntensity)||1;
      // Amplification selon bot intensity : 1=faible, 5=viral
      const likeMult=[0,5,20,80,250,600][bi]||5;
      const shareMult=[0,2,8,30,100,250][bi]||2;
      STATE.publishedPosts.unshift({
        id:'p_'+Date.now()+'_'+Math.random().toString(36).slice(2),
        platform:inj.platform, account:inj.account,
        content:STATE.lang==='en'&&inj.contentEN?inj.contentEN:inj.content,
        mediaType:inj.mediaType, botIntensity:bi,
        timestamp:Date.now(),
        likes:Math.floor(Math.random()*likeMult),
        shares:Math.floor(Math.random()*shareMult),
        replies:[], type:'injection',
      });
      changed=true;
    }
  });
  if(changed){ savePosts(); saveState(); renderSimulator(); }
}

// ─── NOISE ENGINE ─────────────────────────────────────────────
// 100 templates par langue, organisés par type d'attaque
// Clé : attackType (generic | ransomware | phishing | ddos | dataleak | apt | supplychain | insiderthreat | disinformation)
const NOISE_TEMPLATES = {
  fr: {
    generic: [
      "Quelqu'un a des infos sur ce qui se passe chez {company} ? 🤔",
      "Incident signalé chez {company} — quelqu'un peut confirmer ?",
      "RT si vous avez été touché par la panne {company}",
      "Les services de {company} sont complètement down depuis 1h 😱",
      "ALERTE : situation critique chez {company} ⚠️",
      "Je n'arrive plus à me connecter, vous aussi ?",
      "Chaos total chez {company}. Personne ne sait ce qui se passe",
      "Toujours aucune communication officielle de {company} ? Scandaleux",
      "Je surveille la situation de très près. Restez connectés 👀",
      "{company} a confirmé l'incident en privé selon mes sources",
      "Employé de {company} ici. C'est pire que ce qu'on dit",
      "Journaliste sur l'affaire {company} — contactez-moi en DM",
      "Les réseaux internes de {company} seraient down 🔴",
      "Ce n'est pas la 1ère fois que {company} fait face à ça",
      "Support de {company} injoignable depuis des heures. Honteux !",
    ],
    ransomware: [
      "🔒 TOUS les fichiers de {company} seraient chiffrés selon une source interne !!!",
      "Le ransomware qui frappe {company} serait LockBit 3.0 d'après des chercheurs",
      "J'ai reçu cet écran bizarre sur mon PC pro {company}. C'est quoi ça ?? [img]",
      "La demande de rançon à {company} serait de plusieurs millions en crypto 💸",
      "BREAKING : {company} aurait refusé de payer les hackers. Risque de fuite massive",
      "{company} ne peut plus accéder à AUCUN de ses systèmes depuis ce matin 🚨",
      "Les backups de {company} aussi seraient touchés. Catastrophe totale",
      "Employé {company} ici : on nous a dit de tout éteindre et de ne rien rallumer",
      "Le groupe BlackCat revendique l'attaque contre {company} sur son site dark web",
      "IT de {company} en mode panique. Ils travaillent 24h/24 pour récupérer les données",
      "Quelqu'un sait si {company} a une cyberassurance ? Va en avoir besoin...",
      "{company} opère encore sur papier et téléphone. Retour aux années 90 😂",
      "La DSI de {company} aurait contacté le FBI et l'ANSSI selon mes infos",
      "Chiffrement progressif depuis hier soir chez {company}. Personne n'a rien détecté ?!",
      "Un ex-employé {company} m'a dit que leurs sauvegardes étaient de toute façon obsolètes",
    ],
    phishing: [
      "⚠️ ATTENTION : mail frauduleux en circulation usurpant l'identité de {company}",
      "J'ai cliqué sur un lien {company} et maintenant mon compte est vide 😭",
      "Le faux mail {company} est PARFAIT. Impossible de voir la différence. Méfiez-vous",
      "Campagne de phishing massive ciblant les clients de {company} en ce moment",
      "Mon collègue a entré ses identifiants {company} sur un faux site. Que faire ?",
      "L'attaque {company} aurait commencé par un simple email à un stagiaire RH 🤦",
      "Ils se font passer pour le support {company} pour voler vos mots de passe",
      "Un PDF piégé envoyé aux employés de {company} — ne l'ouvrez PAS",
      "Smishing en cours : SMS faux {company} avec lien malveillant. Supprimez-le !",
      "L'ingénierie sociale derrière l'attaque {company} est sophistiquée. Chapeau bas aux attaquants 😈",
      "Quelqu'un a signalé le domaine {company}-secure.ru à l'ANSSI ?",
      "Les attaquants ont usurpé le DG de {company} pour demander un virement urgent",
      "Faux support {company} qui appelle les employés pour 'vérifier' leurs accès VPN",
      "Le vishing contre {company} dure depuis des semaines. Ils ont préparé ça soigneusement",
      "Email de phishing {company} vu par 50 000 personnes. Signalement en masse svp 🔔",
    ],
    ddos: [
      "🔴 Site {company} INACCESSIBLE depuis 45 minutes. Attaque en cours ?",
      "Ping {company}.com : timeout. Timeout. Timeout. C'est une attaque DDoS ?",
      "Le débit vers {company} s'est effondré. Les CDN n'arrivent plus à absorber",
      "TRAFIC ANORMAL : 2 Tbps vers les serveurs de {company} selon les dashboards BGP",
      "L'API {company} répond en 30 secondes. Complètement inutilisable.",
      "Botnet de 500 000 machines impliqué dans l'attaque {company} selon Cloudflare",
      "{company} a basculé en mode dégradé. Seules les fonctions critiques restent actives",
      "Les concurrents de {company} doivent se frotter les mains en ce moment... 🤔",
      "Attacke DDoS Layer 7 contre {company} : les WAF ne tiennent plus",
      "{company} vient de bloquer des millions d'IP. Légit ou attaque ?",
      "Hack ou maintenance ? {company} dit maintenance mais ça ressemble à une attaque",
      "Mon appli {company} plante toutes les 2 minutes. Service catastrophique 😤",
      "Les concurrents de {company} n'ont pas ces problèmes. Coïncidence ?",
      "Amplification DNS utilisée contre {company} — explique les volumes de trafic fous",
      "SLA {company} en miettes. Qui va se faire rembourser ? 🙋",
    ],
    dataleak: [
      "💥 BASE DE DONNÉES {company} EN VENTE SUR LE DARK WEB — 5M d'enregistrements",
      "J'ai vérifié HaveIBeenPwned : mon mail {company} est dans la fuite 😤",
      "Le dump SQL de {company} circule librement sur les forums. Cherchez votre email",
      "Données perso, adresses, cartes bancaires... Tout y est dans la fuite {company}",
      "La fuite {company} remonterait à 8 mois. Ils savaient et n'ont rien dit ?!",
      "RGPD : {company} a 72h pour notifier la CNIL. Compteur en route ⏱️",
      "Mon numéro de CB lié à {company} vient d'être utilisé en Roumanie. Coïncidence ?",
      "Mes données {company} vendues 0,002€ pièce sur un forum russe. Merci la sécu 🙃",
      "Le hacker qui a volé les données {company} les a publiées gratuitement par dépit",
      "{company} dit 'aucune donnée sensible touchée'. Le dump dit le contraire.",
      "Mots de passe en clair dans la fuite {company}. En 2025. Sérieusement ?",
      "Class action contre {company} en préparation. Qui est intéressé ? DM",
      "Les données des mineurs incluses dans la fuite {company}. Scandale absolu",
      "Un journaliste a accédé à la fuite {company} et confirme : c'est réel et massif",
      "Mes emails privés {company} sont dans le dump. Je me sens nu sur internet 😱",
    ],
    apt: [
      "🕵️ L'attaque {company} ne ressemble pas à du cybercrime classique. Trop propre, trop ciblée",
      "Selon un analyste, les TTPs contre {company} correspondent à Lazarus Group (Corée du Nord)",
      "{company} infiltrée depuis 18 mois sans que personne ne s'en aperçoive. Effrayant.",
      "Les attaquants de {company} connaissaient parfaitement l'architecture interne. Taupe ?",
      "Mouvement latéral détecté sur les réseaux {company} depuis le mois dernier",
      "Artefacts Cobalt Strike trouvés dans les logs {company}. APT confirmée ?",
      "L'exfiltration de données {company} a duré 3 mois selon les premiers rapports",
      "Le C2 de l'attaque {company} pointe vers une infra basée à Shanghai. Coïncidence ?",
      "Zero-day exploité contre {company} — patch pas encore disponible publiquement 😱",
      "Les attaquants chez {company} ont effacé tous leurs logs. Très professionnels.",
      "Plusieurs salariés {company} ciblés individuellement via LinkedIn. Spear phishing de niveau étatique",
      "L'incident {company} ressemble étrangement à ce qui s'est passé chez SolarWinds",
      "Attributé à APT29 selon un rapport confidentiel sur {company} qui a fuité",
      "{company} a-t-il des contrats gouvernementaux ? Ça expliquerait l'intérêt des attaquants",
      "Persistence installée depuis des mois dans les AD de {company}. Déracinement total nécessaire",
    ],
    supplychain: [
      "🔗 Ce n'est pas {company} qui a été piraté directement — c'est leur prestataire IT",
      "Le logiciel de {company} mis à jour hier contenait du code malveillant. MAJ annulée",
      "Combien de clients de {company} sont impactés via la supply chain ? Des milliers ?",
      "Le sous-traitant de {company} n'avait aucune certification sécu. Crime de négligence",
      "Mise à jour automatique de {company} = porte d'entrée pour les hackers. Désactivez !",
      "Attaque style SolarWinds contre {company} : compromission de la chaîne de build",
      "Les partenaires de {company} reçoivent des appels urgents pour changer leurs accès",
      "La librairie open source utilisée par {company} était backdoorée depuis 6 mois",
      "Qui d'autre utilise le même prestataire que {company} ? Risque de contamination en cascade",
      "Le certificat de signature de code de {company} a été volé. Toutes leurs applis suspectes",
      "Mise à jour {company} déployée sur 200 000 postes avant détection du malware. Aïe.",
      "Les auditeurs de {company} n'avaient pas évalué la sécurité des fournisseurs tiers",
      "Attaque via le MSSP de {company} — le prestataire sécurité lui-même était compromis 😱",
      "NPM package utilisé par {company} contenant un keylogger. Combien d'autres l'utilisent ?",
      "La chaîne CI/CD de {company} compromise. Chaque déploiement = vecteur d'attaque",
    ],
    insiderthreat: [
      "🕵️ Un employé {company} aurait vendu les accès aux hackers pour 50 000€",
      "RUMEUR : l'attaque {company} serait une vengeance d'un employé licencié récemment",
      "Accès admin {company} utilisés depuis un pays étranger dimanche à 3h du matin. Normal ?",
      "Un cadre de {company} aurait exfiltré des données vers un concurrent avant de partir",
      "L'enquête interne chez {company} pointe vers quelqu'un dans l'équipe IT",
      "Téléchargement massif de données {company} depuis un poste interne la semaine dernière",
      "Le badge d'un ex-employé {company} toujours actif 3 mois après son départ. Faille béante",
      "Droits administrateurs jamais révoqués chez {company}. C'est comment c'est entré",
      "Des données {company} envoyées sur une boîte Gmail personnelle en masse. Qui fait ça ?!",
      "L'offboarding chez {company} est inexistant. Ex-employés avec accès complets pendant des mois",
      "Quelqu'un chez {company} a désactivé les alertes SIEM avant l'incident. C'est qui ?",
      "Les logs VPN de {company} montrent une connexion depuis un pays sous sanctions",
      "Conflit social chez {company} + cyberattaque simultanée. Coïncidence ou orchestré ?",
      "Un administrateur {company} a créé un compte backdoor 'maintenance' il y a 2 ans",
      "L'accès aux données RH de {company} a été utilisé pour cibler personnellement les cadres",
    ],
    disinformation: [
      "🚨 FAUX : La rumeur sur la faillite de {company} est inventée — ne partagez pas",
      "Des bots inondent les réseaux avec de fausses infos sur {company}. Restez critiques",
      "Screenshot fabriqué montrant le PDG de {company} démissionner. C'est un FAKE",
      "L'action {company} a chuté de 15% suite à une fausse rumeur. Manipulation boursière ?",
      "Faux communiqué de presse {company} qui circule. L'original ne dit pas ça.",
      "Des milliers de faux comptes créés ce matin pour attaquer la réputation de {company}",
      "Le hashtag #{company}Hack est alimenté à 80% par des bots selon les analyses",
      "ATTENTION : le site {company}-news.com est un site de désinformation. N'y allez pas",
      "Une IA générative utilisée pour fabriquer de fausses déclarations du PDG de {company}",
      "Deepfake vidéo du DG de {company} annonçant des données volées. C'est un montage",
      "La panique autour de {company} est orchestrée. Regardez qui en profite en bourse 📉",
      "Coordinated inauthentic behavior détecté autour de {company} par les chercheurs",
      "Fausse alerte ANSSI sur {company} qui circule sur WhatsApp. Ne la transférez pas",
      "Les médias reprennent la fausse info {company} sans vérifier. Journalisme en crise",
      "Opération d'influence contre {company} — probablement commanditée. Qui est derrière ?",
    ],
  },
  en: {
    generic: [
      "Anyone have info on what's happening at {company}? 🤔",
      "Incident reported at {company} — anyone can confirm?",
      "RT if you were affected by the {company} outage",
      "{company} services completely down for 1 hour 😱",
      "ALERT: Critical situation at {company} ⚠️",
      "Can't log in anymore, anyone else affected?",
      "Total chaos at {company}. Nobody knows what's happening",
      "Still no official statement from {company}? Outrageous.",
      "Closely monitoring the situation. Stay tuned 👀",
      "{company} confirmed the incident privately per my sources",
      "{company} employee here. It's worse than they're saying publicly.",
      "Journalist covering the {company} story — DM me",
      "{company} internal networks reportedly down 🔴",
      "Not the first time {company} faces this kind of issue",
      "{company} support unreachable for hours. Shameful!",
    ],
    ransomware: [
      "🔒 ALL {company} files reportedly encrypted according to an insider!!!",
      "The ransomware hitting {company} is believed to be LockBit 3.0",
      "Got this weird screen on my {company} work laptop. What is this?? [img]",
      "The ransom demand to {company} reportedly in the millions in crypto 💸",
      "BREAKING: {company} allegedly refused to pay hackers. Risk of massive leak",
      "{company} can't access ANY of its systems since this morning 🚨",
      "{company} backups also reportedly affected. Total catastrophe.",
      "{company} employee here: we were told to shut everything off and don't restart",
      "BlackCat group claims the attack on {company} on their dark web site",
      "{company} IT in panic mode. Working 24/7 to recover data",
      "Does {company} have cyber insurance? They're going to need it...",
      "{company} operating on paper and phone. Back to the 90s 😂",
      "{company} CISO reportedly contacted the FBI and CISA per my sources",
      "Progressive encryption happening since last night at {company}. Nobody detected it?!",
      "Former {company} employee told me their backups were already outdated anyway",
    ],
    phishing: [
      "⚠️ WARNING: Fraudulent email circulating impersonating {company}",
      "I clicked a {company} link and now my account is empty 😭",
      "The fake {company} email is PERFECT. Impossible to spot the difference. Beware.",
      "Massive phishing campaign targeting {company} customers right now",
      "My colleague entered their {company} credentials on a fake site. What to do?",
      "The {company} attack reportedly started with a simple email to an HR intern 🤦",
      "They're posing as {company} support to steal your passwords",
      "Weaponized PDF sent to {company} employees — do NOT open it",
      "Smishing underway: fake {company} SMS with malicious link. Delete it!",
      "Social engineering behind the {company} attack is sophisticated. Hats off to attackers 😈",
      "Has anyone reported the {company}-secure.ru domain to CISA?",
      "Attackers impersonated {company} CEO to request urgent wire transfer",
      "Fake {company} support calling employees to 'verify' their VPN access",
      "Vishing against {company} has been going on for weeks. Carefully planned.",
      "{company} phishing email seen by 50,000 people. Mass reporting needed 🔔",
    ],
    ddos: [
      "🔴 {company} site INACCESSIBLE for 45 minutes. Attack underway?",
      "Ping {company}.com: timeout. timeout. timeout. DDoS attack?",
      "Traffic to {company} has collapsed. CDNs can no longer absorb it.",
      "ABNORMAL TRAFFIC: 2 Tbps toward {company} servers per BGP dashboards",
      "{company} API responding in 30 seconds. Completely unusable.",
      "Botnet of 500,000 machines involved in the {company} attack per Cloudflare",
      "{company} switched to degraded mode. Only critical functions remain active.",
      "{company}'s competitors must be rubbing their hands right now... 🤔",
      "Layer 7 DDoS attack against {company}: WAFs can no longer hold",
      "{company} just blocked millions of IPs. Legit maintenance or attack?",
      "Hack or maintenance? {company} says maintenance but it looks like an attack.",
      "My {company} app crashes every 2 minutes. Catastrophic service 😤",
      "{company} competitors don't have these issues. Coincidence?",
      "DNS amplification used against {company} — explains the insane traffic volumes",
      "{company} SLA in shambles. Who's going to get refunded? 🙋",
    ],
    dataleak: [
      "💥 {company} DATABASE FOR SALE ON DARK WEB — 5M records",
      "Checked HaveIBeenPwned: my {company} email is in the breach 😤",
      "{company} SQL dump circulating freely on forums. Search your email.",
      "Personal data, addresses, credit cards... All in the {company} leak",
      "The {company} breach dates back 8 months. They knew and said nothing?!",
      "GDPR: {company} has 72 hours to notify the ICO. Clock is ticking ⏱️",
      "My credit card linked to {company} just used in Romania. Coincidence?",
      "My {company} data sold for $0.002 each on a Russian forum. Thanks security 🙃",
      "The hacker who stole {company} data published it for free out of spite",
      "{company} says 'no sensitive data affected'. The dump says otherwise.",
      "Passwords in plain text in the {company} leak. In 2025. Seriously?",
      "Class action against {company} in preparation. Anyone interested? DM",
      "Minors' data included in the {company} breach. Absolute scandal.",
      "A journalist accessed the {company} dump and confirms: it's real and massive.",
      "My private {company} emails are in the dump. I feel naked online 😱",
    ],
    apt: [
      "🕵️ The {company} attack doesn't look like ordinary cybercrime. Too clean, too targeted.",
      "Per analyst, TTPs against {company} match Lazarus Group (North Korea)",
      "{company} infiltrated for 18 months without anyone noticing. Terrifying.",
      "{company} attackers knew the internal architecture perfectly. Insider?",
      "Lateral movement detected on {company} networks since last month",
      "Cobalt Strike artifacts found in {company} logs. APT confirmed?",
      "{company} data exfiltration lasted 3 months per preliminary reports",
      "C2 for the {company} attack points to infrastructure based in Shanghai. Coincidence?",
      "Zero-day exploited against {company} — patch not yet publicly available 😱",
      "{company} attackers wiped all their logs. Very professional.",
      "Multiple {company} employees individually targeted via LinkedIn. State-level spear phishing.",
      "The {company} incident looks eerily similar to what happened with SolarWinds",
      "Attributed to APT29 per leaked confidential report on {company}",
      "Does {company} have government contracts? Would explain attackers' interest.",
      "Persistence installed for months in {company} Active Directory. Full remediation needed.",
    ],
    supplychain: [
      "🔗 It wasn't {company} that was hacked directly — it was their IT vendor",
      "{company} software updated yesterday contained malicious code. Update rolled back.",
      "How many {company} customers are impacted through the supply chain? Thousands?",
      "{company}'s subcontractor had zero security certification. Criminal negligence.",
      "{company} automatic update = entry point for hackers. Disable it!",
      "SolarWinds-style attack on {company}: compromise of the build chain",
      "{company} partners receiving urgent calls to change their access credentials",
      "Open source library used by {company} was backdoored for 6 months",
      "Who else uses the same vendor as {company}? Risk of cascade contamination.",
      "{company} code signing certificate stolen. All their apps are suspect.",
      "{company} update deployed on 200,000 machines before malware detection. Ouch.",
      "{company} auditors hadn't assessed third-party vendor security",
      "Attack via {company}'s MSSP — the security vendor itself was compromised 😱",
      "NPM package used by {company} containing a keylogger. How many others use it?",
      "{company} CI/CD pipeline compromised. Every deployment = attack vector.",
    ],
    insiderthreat: [
      "🕵️ A {company} employee allegedly sold access to hackers for €50,000",
      "RUMOR: The {company} attack is revenge from a recently fired employee",
      "{company} admin credentials used from a foreign country Sunday at 3am. Normal?",
      "A {company} executive allegedly exfiltrated data to a competitor before leaving",
      "Internal investigation at {company} points to someone in the IT team",
      "Massive data download from {company} internal workstation last week",
      "Former {company} employee badge still active 3 months after departure. Huge flaw.",
      "Admin rights never revoked at {company}. That's how they got in.",
      "{company} data sent to a personal Gmail account in bulk. Who does that?!",
      "{company} offboarding process is nonexistent. Ex-employees with full access for months.",
      "Someone at {company} disabled SIEM alerts before the incident. Who?",
      "{company} VPN logs show connection from a sanctioned country",
      "Labor dispute at {company} + simultaneous cyberattack. Coincidence or orchestrated?",
      "A {company} admin created a backdoor 'maintenance' account 2 years ago",
      "Access to {company} HR data used to personally target executives",
    ],
    disinformation: [
      "🚨 FALSE: The {company} bankruptcy rumor is fabricated — don't share",
      "Bots flooding social media with fake info about {company}. Stay critical.",
      "Fabricated screenshot showing {company} CEO resigning. It's a FAKE.",
      "{company} stock dropped 15% due to false rumor. Stock market manipulation?",
      "Fake {company} press release circulating. The original doesn't say that.",
      "Thousands of fake accounts created this morning to attack {company}'s reputation",
      "The #{company}Hack hashtag is 80% bots per analysis",
      "WARNING: {company}-news.com is a disinformation site. Don't visit it.",
      "Generative AI used to create fake statements from {company} CEO",
      "Deepfake video of {company} CEO announcing stolen data. It's a montage.",
      "The panic around {company} is orchestrated. Look who's profiting in the market 📉",
      "Coordinated inauthentic behavior detected around {company} by researchers",
      "Fake CISA alert about {company} circulating on WhatsApp. Don't forward it.",
      "Media reprinting the fake {company} story without fact-checking. Journalism in crisis.",
      "Influence operation against {company} — likely commissioned. Who's behind it?",
    ],
  }
};

// Retourne les templates pour le type d'attaque actif du salon
function getNoiseTemplates(){
  const room=getRoom();
  const type=(room&&room.attackType)||'generic';
  const lang=STATE.lang==='en'?'en':'fr';
  const byType=NOISE_TEMPLATES[lang][type]||NOISE_TEMPLATES[lang].generic;
  const generic=NOISE_TEMPLATES[lang].generic;
  // Mélange le type sélectionné (70%) avec le générique (30%) pour de la variété
  return [...byType,...byType,...generic];
}

const NOISE_ACCOUNTS=['user_','anon_','watch_','info_','alert_','news_','sec_','cyber_','tech_','hack_','leak_','break_'];
const NOISE_PLATS=['X','Facebook','Instagram','Reddit'];

function fireNoise(){
  if(!STATE.noiseActive||!STATE.simulation.running) return;
  const room=getRoom();
  if(!room) return;
  const tpls=getNoiseTemplates();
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
  savePosts(); // sync cross-tab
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
async function doGuestJoin(code,teamName,roomPw,playerEmail){
  // Chercher d'abord dans l'état local (déjà chargé), sinon appeler l'API
  let room=STATE.rooms.find(r=>r.inviteCode===code.trim().toUpperCase());
  if(!room){
    // Recharger l'état depuis KV au cas où un autre appareil a créé la room
    try{
      const res=await fetch('/api/state');
      if(res.ok){
        const d=await res.json();
        STATE.accounts=d.accounts||STATE.accounts;
        STATE.rooms=d.rooms||STATE.rooms;
        room=STATE.rooms.find(r=>r.inviteCode===code.trim().toUpperCase());
      }
    }catch(e){}
  }
  if(!room){showToast(t('errorRoomCode'),'error');return;}
  // Check room password if set
  if(room.password && room.password.trim()!==''){
    if(!roomPw||roomPw.trim()!==room.password.trim()){
      showToast(t('errorRoomPassword'),'error');return;
    }
  }
  if(!room.teams) room.teams=[];
  if(!room.preTeams) room.preTeams=[];
  const email=(playerEmail||'').trim().toLowerCase();
  const preTeams=room.preTeams;
  let autoAssigned=false;
  let targetPreTeamIdx=-1;
  let finalTeamName=teamName.trim()||'Invité';

  // 1. Auto-affectation par email
  if(email){
    const ptIdx=preTeams.findIndex(pt=>(pt.emails||[]).some(e=>e.toLowerCase()===email));
    if(ptIdx>=0){
      finalTeamName=preTeams[ptIdx].name;
      targetPreTeamIdx=ptIdx;
      autoAssigned=true;
    }
  }

  // 2. Rejoindre une équipe pré-créée choisie (si nom fourni et match)
  if(!autoAssigned && teamName.trim()){
    const ptIdx=preTeams.findIndex(pt=>pt.name.toLowerCase()===teamName.trim().toLowerCase());
    if(ptIdx>=0){
      finalTeamName=preTeams[ptIdx].name;
      targetPreTeamIdx=ptIdx;
    }
  }

  const displayName=finalTeamName||(email||'Invité');

  STATE.currentUser={email:email||null,name:displayName,role:'player',roomId:room.id};
  STATE.activeRoomId=room.id;
  STATE.screen='player';
  // Load existing posts for this room from KV
  await loadPosts();

  const ri=STATE.rooms.indexOf(room)+1;
  const ti=room.teams.length+1;
  const teamEntry={
    name:displayName,
    code:targetPreTeamIdx>=0?preTeams[targetPreTeamIdx].code:genTeamCode(ri,ti),
    joinedAt:Date.now(),
    members:1,
    preTeamIdx:targetPreTeamIdx>=0?targetPreTeamIdx:undefined,
    autoAssigned,
    emails:email?[email]:[],
  };
  room.teams.push(teamEntry);
  saveState();
  const msg=autoAssigned?`${t('autoAssigned')} "${displayName}" !`:`Bienvenue, ${displayName}!`;
  showToast(msg,'success');
  renderFull();
}
function doLogout(){
  stopPolling();
  STATE.currentUser=null; STATE.screen='auth'; STATE.activeRoomId=null;
  STATE.authTab='login'; STATE.publishedPosts=[]; STATE.playerPosts=[];
  try{ localStorage.removeItem(APP_KEY+'_session'); }catch(e){}
  saveState(); renderFull();
}

// ─── ROOMS ───────────────────────────────────────────────────
function doCreateRoom(name, customCode){
  if(!name.trim()){ showToast('Nom du salon requis','error'); return; }
  const code=(customCode||'').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');
  if(!code){ showToast('Code du salon requis','error'); return; }
  // Vérifier unicité du code
  if(STATE.rooms.find(r=>r.inviteCode===code)){
    showToast('Ce code est déjà utilisé par un autre salon','error'); return;
  }
  const idx=STATE.rooms.length+1;
  const room={
    id:'room_'+idx+'_'+Date.now(),
    inviteCode:code,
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
  startPolling(); // Démarrer la sync multi-appareils
}
function doBackToRooms(){
  pauseTimer();
  stopPolling();
  STATE.simulation.elapsed=0;
  STATE.activeRoomId=null;
  saveState(); renderFull();
}
function doDeleteRoom(id){
  if(!confirm(t('confirmDeleteRoom'))) return;
  STATE.rooms=STATE.rooms.filter(r=>r.id!==id);
  if(STATE.activeRoomId===id){ STATE.activeRoomId=null; STATE.screen='admin'; }
  saveState();
  showToast(t('roomDeleted'),'success');
  renderFull();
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
    attachments: d.attachments && d.attachments.length ? d.attachments : undefined,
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
  const bi=parseInt(inj.botIntensity)||1;
  const likeMult=[0,5,20,80,250,600][bi]||5;
  const shareMult=[0,2,8,30,100,250][bi]||2;
  STATE.publishedPosts.unshift({
    id:'p_'+Date.now()+'_'+Math.random().toString(36).slice(2),
    platform:inj.platform, account:inj.account,
    content:STATE.lang==='en'&&inj.contentEN?inj.contentEN:inj.content,
    mediaType:inj.mediaType, botIntensity:bi,
    timestamp:Date.now(),
    likes:Math.floor(Math.random()*likeMult),
    shares:Math.floor(Math.random()*shareMult),
    replies:[], type:'injection',
    attachments: inj.attachments && inj.attachments.length ? inj.attachments : undefined,
  });
  savePosts(); // sync cross-tab immédiat
  saveState(); renderTimeline(); renderSimulator();
  showToast('⚡ Flash publié !','success');
}

// ─── POSTS ───────────────────────────────────────────────────
function doPlayerPost(content,platform){
  const attachments = [..._attachBuffers.player]; // copie snapshot
  if(!content.trim() && !attachments.length) return;
  const post={
    id:'pl_'+Date.now()+'_'+Math.random().toString(36).slice(2),
    platform:platform||'X',
    account:STATE.currentUser?STATE.currentUser.name:'Joueur',
    content:content.trim(), timestamp:Date.now(),
    likes:0, shares:0, replies:[], type:'player',
    attachments: attachments.length ? attachments : undefined,
  };
  _attachBuffers.player.length = 0; // vider le buffer
  renderAttachPreview('player');     // rafraîchir la préview
  STATE.publishedPosts.unshift(post);
  STATE.playerPosts.unshift(post);
  savePosts();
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

// ─── PIÈCES JOINTES ──────────────────────────────────────────
// Buffer temporaire pour les pièces jointes en cours de composition
// Structure: { player: [], inj: [] }  — chaque entrée: {name, type, dataUrl, size}
const _attachBuffers = { player:[], inj:[] };

const MAX_ATTACH_SIZE = 5 * 1024 * 1024; // 5 Mo

function handleAttachFile(event, context){
  const files = Array.from(event.target.files||[]);
  event.target.value = ''; // reset input
  files.forEach(file=>{
    if(file.size > MAX_ATTACH_SIZE){
      showToast(`${file.name} : ${t('fileTooLarge')}`,'error'); return;
    }
    const reader = new FileReader();
    reader.onload = e=>{
      _attachBuffers[context].push({
        name: file.name,
        type: file.type,
        dataUrl: e.target.result,
        size: file.size,
      });
      renderAttachPreview(context);
      showToast(`📎 ${file.name} ${t('fileAdded')}`,'success');
    };
    reader.readAsDataURL(file);
  });
}

function removeAttach(context, idx){
  _attachBuffers[context].splice(idx,1);
  renderAttachPreview(context);
}

function renderAttachPreview(context){
  const zone = document.getElementById(`attach-preview-${context}`);
  if(!zone) return;
  const items = _attachBuffers[context];
  if(!items.length){ zone.innerHTML=''; return; }
  zone.innerHTML = `<div class="flex flex-wrap gap-2 mt-2">${items.map((a,i)=>{
    const isImg = a.type.startsWith('image/');
    const icon = getFileIcon(a.type);
    const sizeLabel = a.size < 1024*1024
      ? Math.round(a.size/1024)+'Ko'
      : (a.size/1024/1024).toFixed(1)+'Mo';
    return `<div class="relative group bg-gray-50 border border-gray-200 rounded-xl overflow-hidden flex items-center gap-2 px-2 py-1.5 max-w-[160px]">
      ${isImg
        ? `<img src="${a.dataUrl}" class="w-8 h-8 object-cover rounded-lg flex-shrink-0"/>`
        : `<span class="text-xl flex-shrink-0">${icon}</span>`}
      <div class="min-w-0">
        <p class="text-xs font-medium text-gray-700 truncate max-w-[90px]">${a.name}</p>
        <p class="text-xs text-gray-400">${sizeLabel}</p>
      </div>
      <button onclick="removeAttach('${context}',${i})"
        class="absolute top-0.5 right-0.5 w-4 h-4 bg-red-100 hover:bg-red-200 text-red-500 rounded-full text-xs flex items-center justify-center leading-none opacity-0 group-hover:opacity-100 transition-opacity">×</button>
    </div>`;
  }).join('')}</div>`;
}

function getFileIcon(mimeType){
  if(mimeType.startsWith('image/')) return '🖼️';
  if(mimeType.includes('word') || mimeType.includes('document')) return '📝';
  if(mimeType.includes('excel') || mimeType.includes('spreadsheet') || mimeType.includes('csv')) return '📊';
  if(mimeType.includes('pdf')) return '📄';
  if(mimeType.includes('powerpoint') || mimeType.includes('presentation')) return '📑';
  if(mimeType.includes('zip') || mimeType.includes('compressed')) return '🗜️';
  return '📎';
}

function renderAttachInPost(attachments){
  if(!attachments || !attachments.length) return '';
  const imgs = attachments.filter(a=>a.type.startsWith('image/'));
  const files = attachments.filter(a=>!a.type.startsWith('image/'));
  let html = '';
  // Images : grille
  if(imgs.length){
    const grid = imgs.length===1
      ? `<img src="${imgs[0].dataUrl}" class="w-full max-h-48 object-cover rounded-xl cursor-pointer" onclick="openLightbox('${imgs[0].dataUrl}')"/>`
      : `<div class="grid grid-cols-2 gap-1">${imgs.map(img=>
          `<img src="${img.dataUrl}" class="w-full h-24 object-cover rounded-lg cursor-pointer" onclick="openLightbox('${img.dataUrl}')" title="${img.name}"/>`
        ).join('')}</div>`;
    html += `<div class="mt-1.5">${grid}</div>`;
  }
  // Fichiers : badges téléchargeables
  if(files.length){
    html += `<div class="flex flex-wrap gap-1.5 mt-1.5">${files.map(f=>{
      const icon = getFileIcon(f.type);
      const sizeLabel = f.size < 1024*1024 ? Math.round(f.size/1024)+'Ko' : (f.size/1024/1024).toFixed(1)+'Mo';
      return `<a href="${f.dataUrl}" download="${f.name}"
        class="inline-flex items-center gap-1.5 bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-indigo-700 transition-all cursor-pointer">
        <span class="text-base">${icon}</span>
        <span class="max-w-[120px] truncate">${f.name}</span>
        <span class="text-gray-400 ml-1">${sizeLabel}</span>
        <span class="text-indigo-400">↓</span>
      </a>`;
    }).join('')}</div>`;
  }
  return html;
}

function openLightbox(dataUrl){
  const old = document.getElementById('lightbox-overlay');
  if(old) old.remove();
  const lb = document.createElement('div');
  lb.id = 'lightbox-overlay';
  lb.className = 'fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 cursor-pointer';
  lb.onclick = ()=>lb.remove();
  lb.innerHTML = `<img src="${dataUrl}" class="max-w-full max-h-[90vh] rounded-2xl shadow-2xl object-contain" onclick="event.stopPropagation()"/>
    <button onclick="document.getElementById('lightbox-overlay').remove()"
      class="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white w-10 h-10 rounded-full text-xl font-bold flex items-center justify-center">×</button>`;
  document.body.appendChild(lb);
}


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

// ─── PRÉ-ÉQUIPES ─────────────────────────────────────────────
function openAddPreTeamForm(){
  const el=document.getElementById('add-preteam-form');
  if(el) el.classList.remove('hidden');
}
function closeAddPreTeamForm(){
  const el=document.getElementById('add-preteam-form');
  if(el) el.classList.add('hidden');
  const n=document.getElementById('pt-name'); if(n) n.value='';
  const e=document.getElementById('pt-emails'); if(e) e.value='';
}
function openEditPreTeamForm(idx){
  document.querySelectorAll('[id^="edit-preteam-"]').forEach(el=>el.classList.add('hidden'));
  const el=document.getElementById('edit-preteam-'+idx);
  if(el) el.classList.remove('hidden');
}
function closeEditPreTeamForm(idx){
  const el=document.getElementById('edit-preteam-'+idx);
  if(el) el.classList.add('hidden');
}
function doCreatePreTeam(){
  const room=getRoom(); if(!room) return;
  const nameEl=document.getElementById('pt-name');
  const emailsEl=document.getElementById('pt-emails');
  const name=(nameEl?.value||'').trim();
  if(!name){ showToast('Nom d\'équipe requis','error'); return; }
  const emails=(emailsEl?.value||'').split('\n').map(e=>e.trim()).filter(e=>e);
  if(!room.preTeams) room.preTeams=[];
  const ri=STATE.rooms.indexOf(room)+1;
  const ti=room.preTeams.length+1;
  room.preTeams.push({
    name, emails,
    code:'TEAM-'+String(ri).padStart(2,'0')+String(ti).padStart(2,'0'),
    createdAt:Date.now(),
  });
  saveState();
  showToast(t('teamSaved'),'success');
  closeAddPreTeamForm();
  setAdminTab('teams');
}
function doSavePreTeam(idx){
  const room=getRoom(); if(!room||!room.preTeams) return;
  const name=(document.getElementById('pt-edit-name-'+idx)?.value||'').trim();
  if(!name){ showToast('Nom d\'équipe requis','error'); return; }
  const emails=(document.getElementById('pt-edit-emails-'+idx)?.value||'').split('\n').map(e=>e.trim()).filter(e=>e);
  room.preTeams[idx].name=name;
  room.preTeams[idx].emails=emails;
  saveState();
  showToast(t('teamSaved'),'success');
  closeEditPreTeamForm(idx);
  setAdminTab('teams');
}
function doDeletePreTeam(idx){
  if(!confirm('Supprimer cette équipe ?')) return;
  const room=getRoom(); if(!room||!room.preTeams) return;
  room.preTeams.splice(idx,1);
  // Mise à jour des preTeamIdx dans les équipes connectées
  (room.teams||[]).forEach(tm=>{
    if(tm.preTeamIdx===idx) tm.preTeamIdx=undefined;
    else if(tm.preTeamIdx>idx) tm.preTeamIdx--;
  });
  saveState();
  showToast(t('teamDeleted'),'success');
  setAdminTab('teams');
}

// Ouvrir formulaire fusion
function openMergeTeamForm(idx){
  document.querySelectorAll('[id^="merge-preteam-"]').forEach(el=>el.classList.add('hidden'));
  document.querySelectorAll('[id^="edit-preteam-"]').forEach(el=>el.classList.add('hidden'));
  const el=document.getElementById('merge-preteam-'+idx);
  if(el) el.classList.remove('hidden');
}
function closeMergeTeamForm(idx){
  const el=document.getElementById('merge-preteam-'+idx);
  if(el) el.classList.add('hidden');
}
// Fusionner deux équipes pré-créées : idx → targetIdx (target absorbe idx)
function doMergePreTeams(idx){
  const room=getRoom(); if(!room||!room.preTeams) return;
  const selEl=document.getElementById('merge-target-'+idx);
  const targetIdx=parseInt(selEl?.value??'-1');
  if(isNaN(targetIdx)||targetIdx<0||targetIdx===idx){ showToast('Sélectionnez une équipe cible','error'); return; }
  const src=room.preTeams[idx];
  const tgt=room.preTeams[targetIdx];
  // Fusionner emails
  (src.emails||[]).forEach(em=>{ if(!(tgt.emails||[]).includes(em)) tgt.emails.push(em); });
  // Rediriger les connexions
  (room.teams||[]).forEach(tm=>{ if(tm.preTeamIdx===idx){ tm.preTeamIdx=targetIdx; tm.name=tgt.name; } });
  // Supprimer src
  room.preTeams.splice(idx,1);
  // Ajuster les indices
  (room.teams||[]).forEach(tm=>{
    if(tm.preTeamIdx!==undefined){
      if(tm.preTeamIdx>idx) tm.preTeamIdx--;
    }
  });
  saveState();
  showToast('Équipes fusionnées : '+(src.name)+' → '+(tgt.name),'success');
  setAdminTab('teams');
}

// Retirer un joueur connecté
function doRemovePlayer(ti){
  if(!confirm('Retirer ce joueur de la session ?')) return;
  const room=getRoom(); if(!room) return;
  room.teams.splice(ti,1);
  saveState();
  showToast('Joueur retiré','success');
  setAdminTab('teams');
}
// Vider tous les joueurs
function doRemoveAllTeams(){
  if(!confirm('Retirer TOUS les joueurs connectés ?')) return;
  const room=getRoom(); if(!room) return;
  room.teams=[];
  saveState();
  showToast('Joueurs retirés','success');
  setAdminTab('teams');
}
// Ouvrir formulaire déplacement joueur
function doMovePlayer(ti){
  document.querySelectorAll('[id^="move-player-"]').forEach(el=>el.classList.add('hidden'));
  const el=document.getElementById('move-player-'+ti);
  if(el) el.classList.remove('hidden');
}
function closeMovePlayer(ti){
  const el=document.getElementById('move-player-'+ti);
  if(el) el.classList.add('hidden');
}
function doConfirmMovePlayer(ti){
  const room=getRoom(); if(!room) return;
  const selEl=document.getElementById('move-target-'+ti);
  const ptIdx=parseInt(selEl?.value??'-1');
  if(isNaN(ptIdx)||ptIdx<0||(room.preTeams||[]).length<=ptIdx){ showToast('Équipe introuvable','error'); return; }
  const team=room.teams[ti]; if(!team) return;
  const pt=room.preTeams[ptIdx];
  team.preTeamIdx=ptIdx;
  team.name=pt.name;
  team.code=pt.code;
  saveState();
  showToast('Joueur déplacé vers '+pt.name,'success');
  setAdminTab('teams');
}


function downloadParticipantsTemplate(){
  const ws=XLSX.utils.aoa_to_sheet([
    ['Team','Email','Name'],
    ['Équipe Rouge','alice@example.com','Alice Martin'],
    ['Équipe Rouge','bob@example.com','Bob Dupont'],
    ['Équipe Bleue','charlie@example.com','Charlie Durand'],
    ['Équipe Bleue','diana@example.com','Diana Leclerc'],
    ['Équipe Verte','eve@example.com','Eve Bernard'],
  ]);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Participants');
  XLSX.writeFile(wb,'CrisisHub_Participants_Template.xlsx');
}

// Importer liste participants depuis Excel
function handleParticipantsFile(event){
  const file=event.target.files[0]; if(!file) return;
  const room=getRoom(); if(!room) return;
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1});
      if(rows.length<2){ showToast('Fichier vide ou invalide','error'); return; }
      // Détecter colonnes Team, Email, Name (case-insensitive)
      const headers=rows[0].map(h=>(h||'').toString().toLowerCase().trim());
      const teamCol=headers.findIndex(h=>h.includes('team')||h.includes('équipe'));
      const emailCol=headers.findIndex(h=>h.includes('email')||h.includes('mail'));
      const nameCol=headers.findIndex(h=>h.includes('name')||h.includes('nom')||h.includes('prénom'));
      if(teamCol<0){ showToast('Colonne Team/Équipe introuvable','error'); return; }
      if(!room.preTeams) room.preTeams=[];
      const ri=STATE.rooms.indexOf(room)+1;
      let count=0;
      for(let i=1;i<rows.length;i++){
        const row=rows[i]; if(!row||row.length===0) continue;
        const teamName=(row[teamCol]||'').toString().trim(); if(!teamName) continue;
        const email=emailCol>=0?(row[emailCol]||'').toString().trim():'';
        const memberName=nameCol>=0?(row[nameCol]||'').toString().trim():email||'Joueur';
        // Trouver ou créer l'équipe pré-créée
        let pt=room.preTeams.find(p=>p.name.toLowerCase()===teamName.toLowerCase());
        if(!pt){
          const ti=room.preTeams.length+1;
          pt={name:teamName,emails:[],code:'TEAM-'+String(ri).padStart(2,'0')+String(ti).padStart(2,'0'),createdAt:Date.now()};
          room.preTeams.push(pt);
        }
        if(email&&!pt.emails.includes(email)) pt.emails.push(email);
        count++;
      }
      saveState();
      showToast(`${t('participantsImported')} : ${count} entrées`,'success');
      setAdminTab('teams');
    }catch(err){
      showToast('Erreur lecture fichier : '+err.message,'error');
    }
  };
  reader.readAsArrayBuffer(file);
}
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
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomCode')}</label>
        <input id="g-code" type="text" placeholder="ROOM-001" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
          oninput="onGuestCodeInput(this.value)"/>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">📧 ${t('emailForJoin')}</label>
        <p class="text-xs text-gray-400 mb-1">${t('emailOptional')}</p>
        <input id="g-email" type="email" placeholder="votre@email.com" autocomplete="email"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          oninput="onGuestEmailInput(this.value)"/>
      </div>
      <!-- Zone équipes dynamique -->
      <div id="g-teams-zone" class="hidden"></div>
      <input type="hidden" id="g-selected-team" value=""/>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomPassword')} <span class="text-gray-300 font-normal">(${t('roomPasswordPlaceholder')})</span></label>
        <input id="g-pw" type="password" placeholder="••••••" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
      </div>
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
  const code=(document.getElementById('g-code')||{}).value||'';
  const email=(document.getElementById('g-email')||{}).value||'';
  const selTeam=(document.getElementById('g-selected-team')||{}).value||'';
  const pw=(document.getElementById('g-pw')||{}).value||'';
  doGuestJoin(code, selTeam, pw, email);
}

// Réaction à la saisie du code salon
function onGuestCodeInput(rawCode){
  const code=rawCode.trim().toUpperCase();
  const room=STATE.rooms.find(r=>r.inviteCode===code);
  const email=(document.getElementById('g-email')?.value||'').trim().toLowerCase();
  refreshGuestTeamsZone(room, email);
}

// Réaction à la saisie de l'email
function onGuestEmailInput(rawEmail){
  const code=(document.getElementById('g-code')?.value||'').trim().toUpperCase();
  const room=STATE.rooms.find(r=>r.inviteCode===code);
  refreshGuestTeamsZone(room, rawEmail.trim().toLowerCase());
}

// Met à jour la zone équipes dynamiquement
function refreshGuestTeamsZone(room, email){
  const zone=document.getElementById('g-teams-zone'); if(!zone) return;
  const selEl=document.getElementById('g-selected-team');
  const preTeams=(room&&room.preTeams)||[];

  // Pas de pré-équipes → champ nom libre
  if(!room||preTeams.length===0){
    zone.classList.remove('hidden');
    zone.innerHTML=`
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">👥 Nom de votre équipe</label>
        <input type="text" placeholder="${t('teamNamePlaceholder')}" autocomplete="off"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          oninput="document.getElementById('g-selected-team').value=this.value"/>
      </div>`;
    if(selEl) selEl.value='';
    return;
  }

  // Auto-affectation par email
  let autoMatch=null;
  if(email){
    const ptIdx=preTeams.findIndex(function(pt){ return (pt.emails||[]).some(function(e){ return e.toLowerCase()===email; }); });
    if(ptIdx>=0){ autoMatch=preTeams[ptIdx]; if(selEl) selEl.value=autoMatch.name; }
  }

  zone.classList.remove('hidden');
  if(autoMatch){
    zone.innerHTML=`
      <div class="bg-green-50 border-2 border-green-300 rounded-xl p-4 flex items-center gap-3">
        <span class="text-2xl">✅</span>
        <div>
          <div class="font-bold text-green-800">Affectation automatique</div>
          <div class="text-green-700 font-semibold">`+autoMatch.name+`</div>
          <div class="text-xs text-green-600 mt-0.5">`+email+`</div>
        </div>
      </div>`;
    return;
  }

  // Liste des équipes à choisir
  const currentSel=selEl&&selEl.value||'';
  var rows=preTeams.map(function(pt,i){
    var emailCount=(pt.emails||[]).length;
    var connectedCount=(room.teams||[]).filter(function(tm){ return tm.preTeamIdx===i; }).length;
    var sel=currentSel===pt.name;
    var safeName=pt.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
    var selClass=sel?'border-indigo-500 bg-indigo-50':'border-gray-200 bg-white hover:border-indigo-300';
    var subLine=emailCount>0?('<div class="text-xs text-gray-400">'+connectedCount+'/'+emailCount+' connecté(s)</div>'):'';
    var check=sel?'<span class="text-indigo-600 font-bold">✓</span>':'';
    return '<div onclick="gSelectTeam(\''+safeName+'\')" class="cursor-pointer rounded-xl px-4 py-3 border-2 transition-all flex items-center justify-between '+selClass+'"><div><div class="font-semibold text-indigo-900 text-sm">'+pt.name+'</div>'+subLine+'</div>'+check+'</div>';
  });
  zone.innerHTML='<div><label class="block text-xs font-semibold text-gray-600 mb-2">👥 Choisissez votre équipe</label><div class="space-y-2">'+rows.join('')+'</div></div>';
}

function gSelectTeam(name){
  var selEl=document.getElementById('g-selected-team');
  if(selEl) selEl.value=name;
  var code=(document.getElementById('g-code')&&document.getElementById('g-code').value||'').trim().toUpperCase();
  var email=(document.getElementById('g-email')&&document.getElementById('g-email').value||'').trim().toLowerCase();
  var room=STATE.rooms.find(function(r){ return r.inviteCode===code; });
  if(room) refreshGuestTeamsZone(room,email);
}

// ─── ADMIN PAGE ───────────────────────────────────────────────
function renderAdminPage(){
  const room=getRoom();
  if(!room) return renderRoomsPage();
  return renderRoomDashboard(room);
}
function renderRoomsPage(){
  const myEmail=(STATE.currentUser.email||'').toLowerCase();
  // Salons dont je suis propriétaire OU co-animateur
  const ownRooms=STATE.rooms.filter(r=>r.ownerId===myEmail);
  const coRooms=STATE.rooms.filter(r=>r.ownerId!==myEmail&&(r.coAdmins||[]).map(e=>e.toLowerCase()).includes(myEmail));
  const allRooms=[...ownRooms,...coRooms];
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
      ${allRooms.length===0?`
        <div class="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
          <div class="text-5xl mb-4">🏠</div>
          <p class="text-gray-400 font-medium">${t('noRooms')}</p>
          <p class="text-gray-300 text-sm mt-1">Créez votre premier salon pour démarrer</p>
        </div>`:
      `<div class="grid gap-4">${allRooms.map(r=>`
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-bold text-indigo-900 text-lg">${r.name}
                ${r.ownerId!==myEmail?'<span class="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-semibold">co-animateur</span>':''}
              </h3>
              <p class="text-gray-400 text-xs mt-1">
                Créé le ${new Date(r.createdAt).toLocaleDateString('fr-FR')} •
                ${(r.injections||[]).length} injections •
                ${(r.teams||[]).length} ${(r.teams||[]).length<=1?t('player'):t('players')}
                ${r.ownerId!==myEmail?`• Propriétaire : ${r.ownerId}`:''}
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
              ${r.ownerId===myEmail?`
              <button onclick="doDeleteRoom('${r.id}')" title="${t('deleteRoom')}"
                class="bg-red-50 hover:bg-red-100 text-red-500 font-semibold px-3 py-2 rounded-xl ml-1 text-lg" title="${t('deleteRoom')}">🗑️</button>`:''}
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
  else if(tab==='player-posts') tabHTML=renderPlayerPostsTab(room);
  else if(tab==='monitoring') tabHTML=renderMonitoringTab();
  else if(tab==='import') tabHTML=renderImportTab();
  else if(tab==='teams') tabHTML=renderTeamsTab(room);
  else if(tab==='export') tabHTML=renderExportTab(room);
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
        <div class="flex gap-1.5" id="timer-controls">
          ${!sim.running?
            `<button onclick="startTimer()" class="bg-green-500 hover:bg-green-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">▶ ${sim.elapsed>0?t('resume'):t('play')}</button>`:
            `<button onclick="pauseTimer()" class="bg-yellow-500 hover:bg-yellow-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏸ ${t('pause')}</button>`
          }
          <button onclick="stopTimer()" class="bg-red-500 hover:bg-red-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏹ ${t('stop')}</button>
          <select onchange="setSpeed(this.value)" id="speed-select"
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
      <span id="live-indicator" class="text-xs ${sim.running?'text-green-400 status-live':'text-white/40'}">${sim.running?'🟢 Live':'⚫ Stop'}</span>
    </div>
    <!-- Nav -->
    <nav class="bg-indigo-900 px-4 py-1.5 flex gap-1 flex-shrink-0 overflow-x-auto">
      ${ntb('timeline','📋',t('timeline'))}
      ${ntb('player-posts','👤',t('playerPostsTab'))}
      ${ntb('monitoring','📊',t('monitoring'))}
      ${ntb('import','📥',t('importExcel'))}
      ${ntb('teams','👥',t('teams'))}
      ${ntb('export','📤',t('export'))}
      ${ntb('settings','⚙️',t('settings'))}
    </nav>
    <!-- Body -->
    <div class="flex-1 flex overflow-hidden">
      <div class="flex-1 overflow-y-auto p-4" id="admin-tab-content">${tabHTML}</div>
      <!-- Right: Simulator feed -->
      <div class="w-80 border-l border-gray-200 flex flex-col bg-white flex-shrink-0">
        <div class="px-3 py-2 border-b border-gray-100 bg-gray-50 flex-shrink-0">
          <div class="flex items-center justify-between mb-1.5">
            <h3 class="font-bold text-indigo-900 text-sm">${t('simulatorTitle')}</h3>
            <span class="text-xs text-gray-400" id="sim-count">${STATE.publishedPosts.length} posts</span>
          </div>
          <div class="flex gap-1">
            <button data-feed-filter="all" onclick="setAdminFeedFilter('all')"
              class="flex-1 text-xs px-1.5 py-1 rounded-lg font-semibold transition-all ${(STATE.adminFeedFilter||'all')==='all'?'bg-indigo-600 text-white':'bg-white text-gray-400 border border-gray-200'}">Tous</button>
            <button data-feed-filter="injection" onclick="setAdminFeedFilter('injection')"
              class="flex-1 text-xs px-1.5 py-1 rounded-lg font-semibold transition-all ${STATE.adminFeedFilter==='injection'?'bg-indigo-600 text-white':'bg-white text-gray-400 border border-gray-200'}">📌</button>
            <button data-feed-filter="noise" onclick="setAdminFeedFilter('noise')"
              class="flex-1 text-xs px-1.5 py-1 rounded-lg font-semibold transition-all ${STATE.adminFeedFilter==='noise'?'bg-indigo-600 text-white':'bg-white text-gray-400 border border-gray-200'}">🤖</button>
            <button data-feed-filter="player" onclick="setAdminFeedFilter('player')"
              class="flex-1 text-xs px-1.5 py-1 rounded-lg font-semibold transition-all ${STATE.adminFeedFilter==='player'?'bg-indigo-600 text-white':'bg-white text-gray-400 border border-gray-200'}">👤</button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto p-2 space-y-2" id="simulator-feed">
          ${renderFeedHTMLFiltered()}
        </div>
      </div>
    </div>
  </div>`;
}

function renderTimerUI(){
  const sim=STATE.simulation;
  const max=sim.duration*60;
  const pct=max>0?Math.min(100,Math.round(sim.elapsed/max*100)):0;
  // Chronomètre
  const td=document.getElementById('timer-display');
  if(td) td.innerHTML=`<div class="text-xs text-white/60">${t('elapsed')}</div><div class="font-extrabold text-base font-mono">${fmt(sim.elapsed)}</div>`;
  // Barre de progression
  const pf=document.getElementById('prog-fill'); if(pf) pf.style.width=pct+'%';
  const pp=document.getElementById('prog-pct'); if(pp) pp.textContent=pct+'%';
  // Compteur posts
  const sc=document.getElementById('sim-count'); if(sc) sc.textContent=STATE.publishedPosts.length+' posts';
  // ── Mise à jour bouton ▶/⏸ sans reconstruire tout le header ──
  const ctrlZone=document.getElementById('timer-controls');
  if(ctrlZone){
    ctrlZone.innerHTML=`
      ${!sim.running
        ?`<button onclick="startTimer()" class="bg-green-500 hover:bg-green-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">▶ ${sim.elapsed>0?t('resume'):t('play')}</button>`
        :`<button onclick="pauseTimer()" class="bg-yellow-500 hover:bg-yellow-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏸ ${t('pause')}</button>`}
      <button onclick="stopTimer()" class="bg-red-500 hover:bg-red-400 text-white font-semibold px-3 py-1.5 rounded-xl text-xs transition-all">⏹ ${t('stop')}</button>
      <select onchange="setSpeed(this.value)" id="speed-select"
        class="bg-white/20 border border-white/20 text-white text-xs rounded-xl px-2 py-1.5">
        <option value="1" ${sim.speed===1?'selected':''}>×1</option>
        <option value="2" ${sim.speed===2?'selected':''}>×2</option>
        <option value="4" ${sim.speed===4?'selected':''}>×4</option>
        <option value="8" ${sim.speed===8?'selected':''}>×8</option>
      </select>`;
  }
  // Indicateur Live/Stop
  const liveEl=document.getElementById('live-indicator');
  if(liveEl) liveEl.className=`text-xs ${sim.running?'text-green-400 status-live':'text-white/40'}`,
             liveEl.textContent=sim.running?'🟢 Live':'⚫ Stop';
  // Stats block
  const pub=publishedCount();
  const room=getRoom();
  const tot=room?(room.injections||[]).length:0;
  const sb=document.getElementById('stats-block');
  if(sb) sb.innerHTML=renderStatsHTML(pub,tot);
  // Refresh onglet player-posts en temps réel
  if(STATE.adminTab==='player-posts' && room){
    const ppFeed=document.getElementById('admin-player-feed');
    if(ppFeed){
      const playerPosts=STATE.publishedPosts.filter(p=>p.type==='player');
      const filtered=_adminPlayerFilter==='all'?playerPosts:playerPosts.filter(p=>p.account===_adminPlayerFilter);
      ppFeed.innerHTML=filtered.length===0?
        `<div class="bg-white rounded-xl p-10 text-center border-2 border-dashed border-gray-200"><div class="text-4xl mb-2">👤</div><p class="text-gray-400 text-sm">${t('noPlayerPosts')}</p></div>`:
        `<div class="space-y-2">${filtered.map(p=>renderPostCard(p,true)).join('')}</div>`;
    }
  }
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
        <p class="text-gray-400 text-sm">${t('importHint')}</p>
      </div>`:
    `<div class="space-y-1.5" id="inj-list">
      ${injs.map(renderInjRow).join('')}
    </div>`}
  </div>`;
}
function renderInjRow(inj){
  const c   = pColor(inj.platform);
  const bg  = pBg(inj.platform);
  const logo= pSvg(inj.platform, 13);
  const bc  = ['','bg-green-100 text-green-700','bg-yellow-100 text-yellow-700','bg-orange-100 text-orange-700','bg-red-100 text-red-700','bg-purple-100 text-purple-700'];
  const pubDot = inj.published
    ? `<span class="w-2 h-2 rounded-full bg-green-400 shadow shadow-green-200 flex-shrink-0"></span>`
    : `<span class="w-2 h-2 rounded-full bg-gray-300 flex-shrink-0"></span>`;
  return `
  <div class="injection-row bg-white rounded-xl overflow-hidden flex items-stretch gap-0 group shadow-sm border border-gray-100" style="border-left-color:${c}">
    <!-- Bandeau plateforme -->
    <div class="flex flex-col items-center justify-center gap-1 px-2.5 py-2 flex-shrink-0 text-white" style="${bg};min-width:52px">
      ${logo}
      <span class="text-white font-bold" style="font-size:9px;letter-spacing:.03em">${inj.platform}</span>
    </div>
    <!-- Contenu -->
    <div class="flex flex-1 items-center gap-2.5 px-3 py-2 min-w-0">
      ${pubDot}
      <div class="flex flex-col items-center flex-shrink-0 w-10">
        <span class="text-xs font-extrabold" style="color:${c}">${inj.scheduledAt}</span>
        <span class="text-gray-400" style="font-size:9px">min</span>
      </div>
      <div class="flex-1 min-w-0">
        <div class="text-xs font-semibold text-gray-700 truncate">${inj.account}</div>
        <div class="text-xs text-gray-500 truncate mt-0.5">${inj.content}</div>
        ${inj.attachments&&inj.attachments.length?`
          <div class="flex flex-wrap gap-1 mt-1">
            ${inj.attachments.map(a=>`<span class="inline-flex items-center gap-0.5 text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-lg border border-indigo-100">${getFileIcon(a.type)} <span class="max-w-[80px] truncate">${a.name}</span></span>`).join('')}
          </div>`:''}
      </div>
      <span class="injection-pill ${bc[inj.botIntensity]||bc[1]} flex-shrink-0">🤖 ×${inj.botIntensity}</span>
      <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button onclick="doFlashPublish('${inj.id}')" title="${t('flashPublish')}"
          class="text-xs bg-indigo-600 text-white px-2.5 py-1.5 rounded-lg hover:opacity-80 font-semibold">⚡</button>
        <button onclick="doDeleteInjection('${inj.id}')" title="${t('delete')}"
          class="text-xs bg-red-100 text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-200">✕</button>
      </div>
    </div>
  </div>`;
}
function renderTimeline(){
  const room=getRoom();
  const c=document.getElementById('admin-tab-content');
  if(c&&room&&STATE.adminTab==='timeline') c.innerHTML=renderTimelineTab(room);
}

// ─── PLAYER POSTS TAB (admin view) ───────────────────────────
let _adminPlayerFilter='all'; // all | team name
function renderPlayerPostsTab(room){
  const teams=(room.teams||[]);
  const playerPosts=STATE.publishedPosts.filter(p=>p.type==='player');
  // Filtre par équipe
  const filtered=_adminPlayerFilter==='all'
    ?playerPosts
    :playerPosts.filter(p=>p.account===_adminPlayerFilter);

  // Stats par équipe
  const teamStats=teams.map(team=>{
    const count=playerPosts.filter(p=>p.account===team.name).length;
    return {name:team.name, count, code:team.code};
  }).sort((a,b)=>b.count-a.count);

  const filterBtn=(v,lbl,cnt)=>`<button onclick="setAdminPlayerFilter('${v}')"
    class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap
      ${_adminPlayerFilter===v?'bg-indigo-600 text-white border-indigo-600':'bg-white text-gray-600 border-gray-200 hover:border-indigo-400'}">
    ${lbl} <span class="text-xs opacity-70">${cnt}</span></button>`;

  return `
  <div class="space-y-4">
    <div class="flex items-center justify-between flex-wrap gap-2">
      <h3 class="font-bold text-indigo-900">${t('playerPostsTab')}</h3>
      <span class="text-xs text-gray-400">${playerPosts.length} post${playerPosts.length>1?'s':''} total • ${teams.length} équipe${teams.length>1?'s':''}</span>
    </div>

    <!-- Stats par équipe -->
    ${teamStats.length>0?`
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      ${teamStats.map(ts=>`
        <div class="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex items-center gap-3 cursor-pointer hover:border-indigo-300 transition-all"
          onclick="setAdminPlayerFilter('${ts.name===_adminPlayerFilter?'all':ts.name}')">
          <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700 flex-shrink-0">
            ${ts.name[0]?.toUpperCase()||'?'}</div>
          <div class="min-w-0">
            <div class="font-semibold text-xs text-indigo-900 truncate">${ts.name}</div>
            <div class="text-xl font-extrabold text-indigo-700">${ts.count}</div>
          </div>
          ${_adminPlayerFilter===ts.name?'<span class="ml-auto text-indigo-600 text-xs">✓</span>':''}
        </div>`).join('')}
    </div>`:
    `<div class="bg-blue-50 rounded-xl p-4 text-center text-xs text-blue-600">
      Aucune équipe connectée pour l'instant</div>`}

    <!-- Filtres -->
    <div class="flex gap-2 flex-wrap">
      ${filterBtn('all',t('allTeams'),playerPosts.length)}
      ${teams.map(team=>filterBtn(team.name,team.name,playerPosts.filter(p=>p.account===team.name).length)).join('')}
    </div>

    <!-- Feed posts joueurs -->
    <div id="admin-player-feed">
      ${filtered.length===0?
        `<div class="bg-white rounded-xl p-10 text-center border-2 border-dashed border-gray-200">
          <div class="text-4xl mb-2">👤</div>
          <p class="text-gray-400 text-sm">${t('noPlayerPosts')}</p>
        </div>`:
        `<div class="space-y-2">${filtered.map(p=>renderPostCard(p,true)).join('')}</div>`
      }
    </div>
  </div>`;
}
function setAdminPlayerFilter(v){
  _adminPlayerFilter=v;
  const room=getRoom(); if(!room) return;
  const c=document.getElementById('admin-tab-content');
  if(c&&STATE.adminTab==='player-posts') c.innerHTML=renderPlayerPostsTab(room);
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
        <div class="text-xs text-gray-500 mt-1">${t('statPublished')}</div>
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
      <h4 class="font-bold text-indigo-900 text-sm mb-3">${t('playerActivityTitle')}</h4>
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
        {label:t('statPlayers'),data:binData('player'),borderColor:'#451DC7',backgroundColor:'rgba(69,29,199,0.1)',tension:0.4,fill:true},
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
      <p class="text-xs text-gray-400 mt-1">${t('xlsxOnly')}</p>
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
    {k:'contentEN',l:t('contentEN')},{k:'mediaType',l:'Type média'},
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
  const preTeams=room.preTeams||[];
  return `
  <div class="space-y-5">
    <!-- En-tête -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <h3 class="font-bold text-indigo-900 text-lg">${t('teamsList')}</h3>
      <div class="bg-indigo-50 rounded-xl px-4 py-2 text-sm flex items-center gap-2">
        ${t('inviteCode')}: <strong class="text-indigo-700">${room.inviteCode}</strong>
        <button onclick="doCopyCode('${room.inviteCode}')" class="text-indigo-400 hover:text-indigo-600">📋</button>
      </div>
    </div>

    <!-- ═══ PANNEAU PÉ-CRÉATION ══════════════════════════════ -->
    <div class="bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden">
      <div class="bg-indigo-50 px-5 py-3 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h4 class="font-bold text-indigo-900 text-sm">🗂️ ${t('preTeams')}</h4>
          <p class="text-xs text-indigo-600 mt-0.5">${t('preTeamsHint')}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="downloadParticipantsTemplate()"
            class="bg-white border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-50">
            📥 ${t('downloadParticipantsTemplate')}</button>
          <label class="bg-white border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-50 cursor-pointer">
            📤 ${t('importParticipants')}
            <input type="file" accept=".xlsx,.xls" class="hidden" onchange="handleParticipantsFile(event)"/>
          </label>
          <button onclick="openAddPreTeamForm()"
            class="wave-gradient text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:opacity-90">
            ${t('addPreTeam')}</button>
        </div>
      </div>

      <!-- Formulaire ajout -->
      <div id="add-preteam-form" class="hidden px-5 py-4 bg-indigo-50/50 border-b border-indigo-100">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">${t('preTeamName')}</label>
            <input id="pt-name" type="text" placeholder="${t('addTeamPlaceholder')}"
              class="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">${t('preTeamEmails')}</label>
            <textarea id="pt-emails" rows="3" placeholder="${t('preTeamEmailsPlaceholder')}"
              class="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"></textarea>
          </div>
        </div>
        <div class="flex gap-2 mt-3">
          <button onclick="doCreatePreTeam()"
            class="wave-gradient text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90">${t('saveTeam')}</button>
          <button onclick="closeAddPreTeamForm()"
            class="bg-gray-100 text-gray-600 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
        </div>
      </div>

      <!-- Liste pré-équipes -->
      <div class="divide-y divide-gray-50">
        ${preTeams.length===0?`
          <div class="px-5 py-6 text-center text-gray-400 text-sm">
            <div class="text-3xl mb-2">🗂️</div>
            <p>Aucune équipe pré-créée.</p>
            <p class="text-xs mt-1">Cliquez sur "${t('addPreTeam')}" pour commencer.</p>
          </div>`:
          preTeams.map((pt,idx)=>{
            const emailList=(pt.emails||[]);
            const connectedMembers=teams.filter(tm=>tm.preTeamIdx===idx);
            const connectedEmails=connectedMembers.flatMap(tm=>tm.emails||[]);
            return `
          <div>
            <div class="px-5 py-4 flex items-start justify-between gap-3">
              <div class="flex items-start gap-3 flex-1 min-w-0">
                <div class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700 flex-shrink-0 mt-0.5">
                  ${pt.name[0]?.toUpperCase()||'?'}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-indigo-900">${pt.name}
                    <span class="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">${connectedMembers.length}/${emailList.length||'∞'} connecté(s)</span>
                  </div>
                  <div class="mt-1 flex flex-wrap gap-1">
                    ${emailList.map(em=>{
                      const isConn=connectedEmails.some(ce=>ce.toLowerCase()===em.toLowerCase());
                      return `<span class="text-xs px-2 py-0.5 rounded-full font-medium ${isConn?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}">${isConn?'✓ ':''}${em}</span>`;
                    }).join('')}
                    ${emailList.length===0?`<span class="text-xs text-gray-400 italic">${t('openTeam')}</span>`:''}
                  </div>
                  <code class="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded mt-1 inline-block">${pt.code||'TEAM-'+String(idx+1).padStart(2,'0')}</code>
                </div>
              </div>
              <div class="flex gap-1.5 flex-shrink-0">
                <button onclick="openEditPreTeamForm(${idx})"
                  class="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg" title="Modifier">✏️</button>
                <button onclick="openMergeTeamForm(${idx})"
                  class="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg" title="Fusionner">🔀</button>
                <button onclick="doDeletePreTeam(${idx})"
                  class="bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold px-2.5 py-1.5 rounded-lg" title="Supprimer">🗑️</button>
              </div>
            </div>
            <!-- Formulaire édition -->
            <div id="edit-preteam-${idx}" class="hidden px-5 pb-4 bg-gray-50 border-t border-gray-100">
              <p class="text-xs font-semibold text-gray-500 mt-3 mb-2">✏️ Modifier l'équipe</p>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-gray-600 mb-1">${t('preTeamName')}</label>
                  <input id="pt-edit-name-${idx}" type="text" value="${pt.name}"
                    class="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-600 mb-1">${t('preTeamEmails')}</label>
                  <textarea id="pt-edit-emails-${idx}" rows="3"
                    class="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none">${emailList.join('\n')}</textarea>
                </div>
              </div>
              <div class="flex gap-2 mt-2">
                <button onclick="doSavePreTeam(${idx})"
                  class="wave-gradient text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90">${t('saveTeam')}</button>
                <button onclick="closeEditPreTeamForm(${idx})"
                  class="bg-gray-100 text-gray-600 text-xs font-semibold px-4 py-2 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
              </div>
            </div>
            <!-- Formulaire fusion -->
            <div id="merge-preteam-${idx}" class="hidden px-5 pb-4 bg-yellow-50 border-t border-yellow-100">
              <p class="text-xs font-semibold text-yellow-700 mt-3 mb-2">🔀 ${t('mergeWith')}</p>
              <select id="merge-target-${idx}" class="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                ${preTeams.map((other,oi)=>oi===idx?'':
                  `<option value="${oi}">${other.name}</option>`).join('')}
              </select>
              <div class="flex gap-2 mt-2">
                <button onclick="doMergePreTeams(${idx})"
                  class="bg-yellow-400 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-yellow-500">Fusionner →</button>
                <button onclick="closeMergeTeamForm(${idx})"
                  class="bg-gray-100 text-gray-600 text-xs font-semibold px-4 py-2 rounded-xl hover:bg-gray-200">${t('cancel')}</button>
              </div>
            </div>
          </div>`;
          }).join('')
        }
      </div>
    </div>

    <!-- ═══ JOUEURS CONNECTÉS ═════════════════════════════════ -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div class="bg-gray-50 px-5 py-3 flex items-center justify-between">
        <h4 class="font-bold text-gray-700 text-sm">👥 Joueurs connectés (${teams.length})</h4>
        ${teams.length>0?`
        <button onclick="doRemoveAllTeams()"
          class="bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold px-3 py-1.5 rounded-lg">${t('clearPlayers')}</button>`:''}
      </div>
      ${teams.length===0?`
        <div class="px-5 py-6 text-center text-gray-400 text-sm">
          <div class="text-3xl mb-2">⏳</div>
          <p>${t('noTeams')}</p>
          <p class="text-xs mt-1">Partagez le code <strong>${room.inviteCode}</strong></p>
        </div>`:
      `<div class="divide-y divide-gray-50">
        ${teams.map((team,ti)=>{
          const ptName=team.preTeamIdx!==undefined&&preTeams[team.preTeamIdx]?preTeams[team.preTeamIdx].name:null;
          const playerEmails=(team.emails||[]);
          const joinEmail=team.autoAssigned&&playerEmails.length>0?playerEmails[0]:'';
          return `
          <div class="px-5 py-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                ${team.name[0]?.toUpperCase()||'?'}
              </div>
              <div class="min-w-0">
                <div class="font-semibold text-indigo-900 text-sm truncate">${team.name}
                  ${ptName?`<span class="ml-1 text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">${ptName}</span>`:''}
                  ${team.autoAssigned?`<span class="ml-1 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">auto ✓</span>`:''}
                </div>
                <div class="text-xs text-gray-400 flex items-center gap-2 flex-wrap">
                  <span>⏰ ${new Date(team.joinedAt).toLocaleString('fr-FR')}</span>
                  ${joinEmail?`<span class="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">${joinEmail}</span>`:''}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <code class="bg-indigo-50 text-indigo-700 text-xs font-bold px-2 py-1 rounded-lg">${team.code}</code>
              <button onclick="doMovePlayer(${ti})" title="Changer d'équipe"
                class="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 text-xs px-2 py-1.5 rounded-lg">🔀</button>
              <button onclick="doRemovePlayer(${ti})" title="Retirer"
                class="bg-red-50 hover:bg-red-100 text-red-500 text-xs px-2 py-1.5 rounded-lg">✕</button>
            </div>
          </div>
          <!-- Formulaire déplacement -->
          <div id="move-player-${ti}" class="hidden px-5 pb-3 bg-yellow-50 border-t border-yellow-100">
            <p class="text-xs font-semibold text-yellow-700 mt-2 mb-2">${t('moveToTeam')}</p>
            <div class="flex gap-2">
              <select id="move-target-${ti}" class="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                ${preTeams.map((pt,pi)=>`<option value="${pi}">${pt.name}</option>`).join('')}
              </select>
              <button onclick="doConfirmMovePlayer(${ti})"
                class="bg-yellow-400 text-white text-xs font-bold px-3 py-2 rounded-xl hover:bg-yellow-500">${t('moveBtn')}</button>
              <button onclick="closeMovePlayer(${ti})"
                class="bg-gray-100 text-gray-600 text-xs px-3 py-2 rounded-xl">${t('cancel')}</button>
            </div>
          </div>`;
        }).join('')}
      </div>`}
    </div>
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
      <!-- Code d'invitation éditable -->
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">🔑 Code d'invitation
          <span class="ml-1 bg-indigo-100 text-indigo-600 text-xs px-2 py-0.5 rounded-full font-mono">${room.inviteCode}</span>
        </label>
        <input id="s-invite-code" type="text" value="${room.inviteCode}"
          class="w-full border border-indigo-200 bg-indigo-50 rounded-xl px-4 py-3 text-sm font-bold text-indigo-700 uppercase focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9-]/g,'')"/>
        <p class="text-xs text-gray-400 mt-1">${t('codeChangeWarn')}</p>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('duration')}</label>
        <input id="s-duration" type="number" min="5" max="480" value="${room.duration||60}"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"/>
      </div>
      <!-- Type d'attaque -->
      <div class="border-t border-gray-100 pt-4">
        <label class="block text-xs font-semibold text-gray-600 mb-1">
          🎯 ${t('attackType')}
        </label>
        <p class="text-xs text-gray-400 mb-2">${t('attackTypeHint')}</p>
        <select id="s-attack-type" class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          ${Object.entries(t('attackTypes')).map(([k,v])=>
            `<option value="${k}" ${(room.attackType||'generic')===k?'selected':''}>${v}</option>`
          ).join('')}
        </select>
        ${room.attackType&&room.attackType!=='generic'?`
        <div class="mt-2 bg-indigo-50 rounded-lg p-2 text-xs text-indigo-700">
          ✅ Templates de bruit contextualisés : <strong>${t('attackTypes')[room.attackType]}</strong>
        </div>`:''}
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

    <!-- Co-animateurs -->
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
      <h4 class="font-bold text-indigo-900 text-sm flex items-center gap-2">👥 ${t('coAdmins')}</h4>
      <p class="text-xs text-gray-400">${t('coAdminHint')}</p>
      <!-- Ajouter co-animateur -->
      <div class="flex gap-2">
        <input id="s-coadmin-email" type="email" placeholder="prenom.nom@wavestone.com"
          class="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          onkeydown="if(event.key==='Enter')doAddCoAdmin()"/>
        <button onclick="doAddCoAdmin()"
          class="wave-gradient text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90">
          + ${t('addCoAdmin')}</button>
      </div>
      <!-- Liste co-animateurs -->
      <div id="coadmin-list" class="space-y-2">
        ${renderCoAdminList(room)}
      </div>
    </div>
  </div>`;
}
function renderCoAdminList(room){
  const coAdmins=room.coAdmins||[];
  if(coAdmins.length===0){
    return `<p class="text-xs text-gray-400 text-center py-2">Aucun co-animateur ajouté</p>`;
  }
  return coAdmins.map(email=>`
    <div class="flex items-center justify-between bg-indigo-50 rounded-xl px-3 py-2">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-700">
          ${email[0].toUpperCase()}
        </div>
        <span class="text-sm font-medium text-indigo-900">${email}</span>
      </div>
      <button onclick="doRemoveCoAdmin('${email}')"
        class="text-xs text-red-400 hover:text-red-600 transition-colors font-semibold">✕</button>
    </div>`).join('');
}
function doAddCoAdmin(){
  const room=getRoom(); if(!room) return;
  const input=document.getElementById('s-coadmin-email');
  if(!input) return;
  const email=input.value.trim().toLowerCase();
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast('Email invalide','error');return;}
  if(!email.endsWith('@wavestone.com')&&!email.endsWith('.com')){
    // Accepter tout email valide (pas seulement @wavestone.com pour les co-admins)
  }
  if(!room.coAdmins) room.coAdmins=[];
  if(room.coAdmins.includes(email)){showToast('Déjà co-animateur','warning');return;}
  if(email===room.ownerId){showToast('C\'est déjà le propriétaire','warning');return;}
  room.coAdmins.push(email);
  input.value='';
  saveState();
  showToast(t('coAdminAdded'),'success');
  // Rafraîchir la liste sans recharger l'onglet entier
  const list=document.getElementById('coadmin-list');
  if(list) list.innerHTML=renderCoAdminList(room);
}
function doRemoveCoAdmin(email){
  const room=getRoom(); if(!room) return;
  if(!room.coAdmins) return;
  room.coAdmins=room.coAdmins.filter(e=>e!==email);
  saveState();
  showToast(t('coAdminRemoved'),'info');
  const list=document.getElementById('coadmin-list');
  if(list) list.innerHTML=renderCoAdminList(room);
}
function saveSettings(){
  const room=getRoom(); if(!room) return;
  const st=document.getElementById('s-title');
  const sd=document.getElementById('s-duration');
  const sn=document.getElementById('s-noise');
  const spw=document.getElementById('s-room-pw');
  const sat=document.getElementById('s-attack-type');
  const sic=document.getElementById('s-invite-code');
  if(st) room.exerciseTitle=st.value.trim()||room.name;
  if(sd){ room.duration=parseInt(sd.value)||60; STATE.simulation.duration=room.duration; }
  if(sn) room.noiseIntensity=parseInt(sn.value)||2;
  if(spw!==null&&spw) room.password=(spw.value||'').trim();
  if(sat) room.attackType=sat.value||'generic';
  // Mise à jour du code d'invitation
  if(sic){
    const newCode=sic.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');
    if(newCode && newCode!==room.inviteCode){
      const conflict=STATE.rooms.find(r=>r.id!==room.id&&r.inviteCode===newCode);
      if(conflict){ showToast('Ce code est déjà utilisé par un autre salon','error'); return; }
      room.inviteCode=newCode;
    }
  }
  saveState();
  showToast(t('save')+' ✓','success');
  setAdminTab('settings');
}

function attachAdminEvents(){}
function setAdminTab(tab){
  STATE.adminTab=tab;
  const c=document.getElementById('admin-tab-content'); if(!c) return;
  const room=getRoom(); if(!room) return;
  if(tab==='timeline') c.innerHTML=renderTimelineTab(room);
  else if(tab==='player-posts') c.innerHTML=renderPlayerPostsTab(room);
  else if(tab==='monitoring'){ c.innerHTML=renderMonitoringTab(); renderCharts(); }
  else if(tab==='import') c.innerHTML=renderImportTab();
  else if(tab==='teams') c.innerHTML=renderTeamsTab(room);
  else if(tab==='export') c.innerHTML=renderExportTab(room);
  else if(tab==='settings') c.innerHTML=renderSettingsTab(room);
  // Update nav
  document.querySelectorAll('nav button').forEach(btn=>{
    const m=btn.getAttribute('onclick')?.match(/'([\w-]+)'/);
    if(!m) return;
    if(m[1]===tab) btn.className=btn.className.replace('text-white/70 hover:text-white hover:bg-white/10','bg-white text-indigo-700 shadow');
    else btn.className=btn.className.replace('bg-white text-indigo-700 shadow','text-white/70 hover:text-white hover:bg-white/10');
  });
}

// ─── SIMULATOR FEED ──────────────────────────────────────────
function renderSimulator(){
  const feed=document.getElementById('simulator-feed');
  if(!feed) return;
  const filter=STATE.adminFeedFilter||'all';
  let posts=STATE.publishedPosts;
  if(filter==='injection') posts=posts.filter(p=>p.type==='injection');
  else if(filter==='noise') posts=posts.filter(p=>p.type==='noise');
  else if(filter==='player') posts=posts.filter(p=>p.type==='player');
  feed.innerHTML=renderFeedHTML(posts,true);
  attachPostEvents();
  const sc=document.getElementById('sim-count');
  if(sc) sc.textContent=STATE.publishedPosts.length+' posts';
  // Mettre à jour les boutons de filtre
  document.querySelectorAll('[data-feed-filter]').forEach(btn=>{
    const v=btn.getAttribute('data-feed-filter');
    btn.className=btn.className.replace(/\bbg-white\b|\btext-gray-400\b|\btext-indigo-700\b|\bbg-indigo-600\b|\btext-white\b/g,'').trim();
    if(v===filter) btn.className+=' bg-indigo-600 text-white';
    else btn.className+=' bg-white text-gray-400';
  });
}

function renderFeedHTMLFiltered(){
  const filter=STATE.adminFeedFilter||'all';
  let posts=STATE.publishedPosts;
  if(filter==='injection') posts=posts.filter(p=>p.type==='injection');
  else if(filter==='noise') posts=posts.filter(p=>p.type==='noise');
  else if(filter==='player') posts=posts.filter(p=>p.type==='player');
  return renderFeedHTML(posts,true);
}
function setAdminFeedFilter(v){
  STATE.adminFeedFilter=v;
  renderSimulator();
}

function renderFeedHTML(posts, isAdmin=false){
  if(!posts||posts.length===0){
    return `<div class="text-center text-gray-300 text-xs mt-8"><div class="text-3xl mb-2">📭</div>En attente...</div>`;
  }
  return posts.slice(0,100).map(p=>renderPostCard(p,isAdmin)).join('');
}

function renderPostCard(post, isAdmin=false){
  const color  = pColor(post.platform);
  const bgStyle= pBg(post.platform);
  const logo   = pSvg(post.platform, 13);
  // Badge de type — visible uniquement en vue admin
  const tag = isAdmin
    ? (post.type==='noise'
        ? `<span class="post-tag-noise">🤖 bruit</span>`
        : post.type==='player'
        ? `<span class="post-tag-player">👤 joueur</span>`
        : `<span class="post-tag-inj">📌 inj.</span>`)
    : '';
  // Initiales pour l'avatar
  const initials = (post.account||'?').replace(/^@/,'').slice(0,2).toUpperCase();
  // Replies
  const repliesHtml=(post.replies||[]).map(r=>`
    <div class="ml-10 mt-1.5 pl-3 border-l-2 border-gray-100 flex gap-2 items-start">
      <div class="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold" style="${bgStyle}">
        ${(r.author||'?').slice(0,1).toUpperCase()}
      </div>
      <div>
        <span class="text-xs font-semibold text-gray-700">${r.author}</span>
        <span class="text-xs text-gray-500 ml-1">${r.content}</span>
        <span class="text-xs text-gray-300 ml-1">${ago(r.timestamp)}</span>
      </div>
    </div>`).join('');
  const replyBoxId=`rb-${CSS.escape(String(post.id))}`;
  const deleteBtn=(isAdmin||post.type==='player')
    ?`<button onclick="doDeletePost('${post.id}')" title="${t('deletePost')}"
        class="text-gray-300 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-50" style="font-size:13px">🗑</button>`:'';
  return `
  <div class="post-card bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow" data-post-id="${post.id}">
    <!-- Bandeau réseau -->
    <div class="flex items-center justify-between px-3 py-1.5" style="${bgStyle}">
      <div class="flex items-center gap-1.5 text-white">
        <span class="opacity-90">${logo}</span>
        <span class="text-xs font-bold tracking-wide opacity-90">${post.platform}</span>
      </div>
      <div class="flex items-center gap-1.5">
        ${tag}
        <span class="text-xs text-white/60">${ago(post.timestamp)}</span>
        ${deleteBtn}
      </div>
    </div>
    <!-- Corps du post -->
    <div class="px-3 py-2.5 flex gap-2.5 items-start">
      <!-- Avatar -->
      <div class="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm" style="${bgStyle}">
        ${initials}
      </div>
      <div class="flex-1 min-w-0">
        <!-- Auteur -->
        <div class="flex items-center gap-1.5 mb-1">
          <span class="text-xs font-bold text-gray-900">${post.account}</span>
          <!-- coche vérifiée simulée -->
          <svg viewBox="0 0 22 22" width="13" height="13" style="color:${color}"><path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"/></svg>
        </div>
        <!-- Contenu -->
        <p class="text-sm text-gray-800 leading-relaxed">${post.content}</p>
        ${renderAttachInPost(post.attachments)}
        <!-- Réponses -->
        ${repliesHtml}
        <!-- Actions like/share/reply -->
        <div class="flex items-center gap-3 mt-2.5 pt-2 border-t border-gray-50">
          <button data-like="${post.id}" onclick="doLikePost('${post.id}')"
            class="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            ${post.likes||0}
          </button>
          <span class="flex items-center gap-1 text-xs text-gray-400">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            ${post.shares||0}
          </span>
          <button onclick="toggleReply('${post.id}')"
            class="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 transition-colors ml-auto">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            ${t('reply')} ${(post.replies||[]).length>0?`(${post.replies.length})`:''}
          </button>
        </div>
        <div id="${replyBoxId}" class="reply-box hidden mt-2">
          <div class="flex gap-2">
            <input type="text" placeholder="${t('writeReply')}"
              class="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              onkeydown="if(event.key==='Enter')sendReply('${post.id}',this)"/>
            <button onclick="sendReplyBtn('${post.id}')"
              class="text-xs text-white px-3 py-2 rounded-xl hover:opacity-80 flex-shrink-0" style="${bgStyle}">↩</button>
          </div>
        </div>
      </div>
    </div>
  </div>`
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

  const tabBtn=(id,_ic,lbl,cnt)=>{
    const isActive=(STATE.playerTab||'all')===id;
    const color = id==='all' ? '#451DC7' : pColor(id);
    const activeStyle = isActive ? `border-color:${color};color:${color}` : '';
    const label = id==='all' ? t('allPlatforms') : lbl;
    return `<button onclick="setPlayerTab('${id}')"
      class="flex items-center gap-1.5 px-4 py-2 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${isActive?'border-indigo-600':'border-transparent text-gray-500 hover:text-indigo-600'}"
      style="${activeStyle}">
      <span class="flex items-center">${id==='all'?'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>':pSvg(id,14)}</span>
      ${label} <span class="bg-gray-100 text-gray-500 text-xs px-1.5 rounded-full">${cnt}</span></button>`;
  };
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
        <div class="flex flex-col gap-1.5">
          <select id="player-plat" class="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
            ${platforms.map(p=>`<option value="${p}">${pIcon(p)} ${p}</option>`).join('')}
          </select>
          <div class="flex gap-1.5">
            <label title="${t('attachFile')}" class="flex-shrink-0 cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl px-3 py-2 text-sm transition-colors" title="${t('attachFileHint')}">
              📎
              <input type="file" class="hidden" accept="image/*,.doc,.docx,.xls,.xlsx,.pdf,.ppt,.pptx" multiple onchange="handleAttachFile(event,'player')"/>
            </label>
            <button onclick="submitPlayerPost()"
              class="flex-1 wave-gradient text-white font-semibold px-4 py-2 rounded-xl hover:opacity-90 whitespace-nowrap text-sm">${t('publish')}</button>
          </div>
        </div>
      </div>
      <!-- Préview pièces jointes joueur -->
      <div id="attach-preview-player"></div>
    </div>
    <!-- Platform tabs + filter bar -->
    <div class="bg-white border-b border-gray-200 flex-shrink-0">
      <div class="flex items-center gap-0 overflow-x-auto px-2 pt-1">
        ${tabBtn('all','','t_all',STATE.publishedPosts.length)}
        ${platforms.map(p=>tabBtn(p,'',p,STATE.publishedPosts.filter(x=>x.platform===p).length)).join('')}
      </div>
      <div class="flex items-center gap-2 px-3 pb-2 pt-1">
        <span class="text-xs text-gray-400 mr-1">${t('sortBy')}</span>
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
function closeModal(){ STATE.modal=null; const e=document.getElementById('modal-overlay'); if(e) e.remove(); _attachBuffers.inj.length=0; }
function openCreateRoomModal(){ STATE.modal='createRoom'; renderModal(); }
function openAddInjModal(){ STATE.modal='addInj'; renderModal(); }

function renderCreateRoomModal(){
  // Proposer un code par défaut basé sur l'index
  const suggestedCode='EX-'+String(STATE.rooms.length+1).padStart(3,'0');
  return `
  <h3 class="text-lg font-extrabold text-indigo-900 mb-5">🏠 ${t('createRoom')}</h3>
  <div class="space-y-4">
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">${t('roomName')}</label>
      <input id="m-room-name" type="text" placeholder="Exercice cyber Q1 2025"
        class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        onkeydown="if(event.key==='Enter')submitCreateRoom()"/>
    </div>
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">🔑 ${t('inviteCodeLabel')} <span class="text-gray-400 font-normal">${t('codeShareHint')}</span></label>
      <input id="m-room-code" type="text" value="${suggestedCode}" placeholder="EX-001"
        class="w-full border border-indigo-200 bg-indigo-50 rounded-xl px-4 py-3 text-sm font-bold text-indigo-700 uppercase focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9-]/g,'')"
        onkeydown="if(event.key==='Enter')submitCreateRoom()"/>
      <p class="text-xs text-gray-400 mt-1">Lettres, chiffres et tirets uniquement. Modifiable à tout moment dans Paramètres.</p>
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
  const name=(document.getElementById('m-room-name')||{}).value||'';
  const code=(document.getElementById('m-room-code')||{}).value||'';
  doCreateRoom(name, code);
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
        <label class="block text-xs font-semibold text-gray-600 mb-1">${t('mediaType')}</label>
        <select id="m-media" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          <option value="text">${t('mediaText')}</option><option value="image">${t('mediaImage')}</option><option value="video">${t('mediaVideo')}</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1">🤖 ${t('botIntensity')}</label>
        <select id="m-bots" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
          <option value="1">1 — Minimal (0-5 bots, silence quasi-total)</option>
          <option value="2" selected>2 — Faible (5-15 bots, quelques réactions)</option>
          <option value="3">3 — Modéré (15-50 bots, buzz naissant)</option>
          <option value="4">4 — Élevé (50-200 bots, tendance virale)</option>
          <option value="5">5 — Massif (200+ bots, storm médiatique)</option>
        </select>
        <p class="text-xs text-gray-400 mt-1">Simule l'amplification automatisée du post par des bots. Affecte les compteurs de likes/partages visibles.</p>
      </div>
    </div>
    <!-- Pièces jointes injection -->
    <div>
      <label class="block text-xs font-semibold text-gray-600 mb-1">📎 ${t('attachments')} <span class="font-normal text-gray-400">${t('attachFileHint')}</span></label>
      <label class="flex items-center gap-2 cursor-pointer w-full border-2 border-dashed border-gray-200 hover:border-indigo-400 rounded-xl px-3 py-2.5 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
        <span class="text-lg">📎</span>
        <span>${t('attachFile')}</span>
        <input type="file" class="hidden" accept="image/*,.doc,.docx,.xls,.xlsx,.pdf,.ppt,.pptx" multiple onchange="handleAttachFile(event,'inj')"/>
      </label>
      <div id="attach-preview-inj"></div>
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
  const attachments = [..._attachBuffers.inj]; // snapshot
  doAddInjection({
    scheduledAt:(document.getElementById('m-at')||{}).value||'0',
    platform:(document.getElementById('m-plat')||{}).value||'X',
    account:(document.getElementById('m-acc')||{}).value||'@wavestone',
    content:(document.getElementById('m-cont')||{}).value||'',
    contentEN:(document.getElementById('m-cont-en')||{}).value||'',
    mediaType:(document.getElementById('m-media')||{}).value||'text',
    botIntensity:(document.getElementById('m-bots')||{}).value||'2',
    attachments,
  });
  _attachBuffers.inj.length = 0; // vider le buffer
  closeModal();
  showToast('Injection ajoutée ✓','success');
}

// ─── EXPORT TAB ───────────────────────────────────────────────
function renderExportTab(room){
  const injCount=(room.injections||[]).length;
  const pubCount=publishedCount();
  const noiseCount=STATE.publishedPosts.filter(p=>p.type==='noise').length;
  const playerCount=STATE.playerPosts.length;
  const teams=(room.teams||[]);
  return `
  <div class="space-y-5 max-w-2xl">
    <div class="flex items-center justify-between">
      <h3 class="font-bold text-indigo-900 text-lg">📤 ${t('exportTitle')}</h3>
      <span class="text-xs text-gray-400">Exercice : <strong>${room.exerciseTitle||room.name}</strong></span>
    </div>

    <!-- Résumé rapide -->
    <div class="grid grid-cols-4 gap-3">
      <div class="bg-indigo-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-extrabold text-indigo-700">${pubCount}</div>
        <div class="text-xs text-gray-500">Injections</div>
      </div>
      <div class="bg-orange-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-extrabold text-orange-500">${noiseCount}</div>
        <div class="text-xs text-gray-500">Posts bruit</div>
      </div>
      <div class="bg-blue-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-extrabold text-blue-600">${playerCount}</div>
        <div class="text-xs text-gray-500">${t('statPlayers')}</div>
      </div>
      <div class="bg-green-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-extrabold text-green-600">${teams.length}</div>
        <div class="text-xs text-gray-500">${t('teams')}</div>
      </div>
    </div>

    <!-- Actions d'export -->
    <div class="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">

      <!-- Rapport PDF complet -->
      <div class="p-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-xl">📄</div>
          <div>
            <div class="font-semibold text-indigo-900 text-sm">${t('exportReportFull')}</div>
            <div class="text-xs text-gray-400">${t('fullReportHint')}</div>
          </div>
        </div>
        <button onclick="exportFullPDF()"
          class="wave-gradient text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90 whitespace-nowrap">
          📄 ${t('exportPDF')}</button>
      </div>

      <!-- Export CSV posts joueurs -->
      <div class="p-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-xl">📊</div>
          <div>
            <div class="font-semibold text-indigo-900 text-sm">${t('exportSectionPlayers')}</div>
            <div class="text-xs text-gray-400">${playerCount} posts — tableur .xlsx avec équipe, plateforme, contenu, horodatage</div>
          </div>
        </div>
        <button onclick="exportPlayerPostsCSV()"
          class="bg-green-600 hover:bg-green-500 text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap">
          📊 .xlsx</button>
      </div>

      <!-- Export CSV timeline injections -->
      <div class="p-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-xl">📋</div>
          <div>
            <div class="font-semibold text-indigo-900 text-sm">${t('exportSectionInjections')}</div>
            <div class="text-xs text-gray-400">${injCount} injections — résumé de la timeline scénarisée</div>
          </div>
        </div>
        <button onclick="exportInjectionsCSV()"
          class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap">
          📋 .xlsx</button>
      </div>

      <!-- Capture graphiques individuels -->
      <div class="p-4">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-xl">🖼️</div>
          <div>
            <div class="font-semibold text-indigo-900 text-sm">${t('exportSectionMonitoring')}</div>
            <div class="text-xs text-gray-400">Capturez chaque graphique séparément en image PNG</div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <button onclick="captureChart('chart-platform')"
            class="bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-gray-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all">
            🍩 Plateforme</button>
          <button onclick="captureChart('chart-volume')"
            class="bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-gray-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all">
            📊 Volume</button>
          <button onclick="captureChart('chart-activity')"
            class="bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-gray-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all">
            📈 Activité</button>
        </div>
      </div>
    </div>

    <!-- Note -->
    <p class="text-xs text-gray-400 text-center">
      💡 Les graphiques sont générés automatiquement à l'export — pas besoin d'aller dans Monitoring au préalable.
    </p>
  </div>`;
}

// ─── EXPORT FUNCTIONS ─────────────────────────────────────────
function exportPlayerPostsCSV(){
  if(!STATE.playerPosts.length){showToast('Aucun post joueur à exporter','warning');return;}
  const room=getRoom();
  const rows=[[t('teams'),t('platform'),t('content'),'Timestamp','Likes','Shares',t('reply')]];
  STATE.playerPosts.forEach(p=>{
    rows.push([
      p.account,p.platform,p.content,
      new Date(p.timestamp).toLocaleString('fr-FR'),
      p.likes||0,p.shares||0,(p.replies||[]).length
    ]);
  });
  const ws=XLSX.utils.aoa_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Posts Joueurs');
  const fname=`CrisisHub_PlayerPosts_${(room&&room.name)||'export'}_${new Date().toISOString().slice(0,10)}.xlsx`;
  XLSX.writeFile(wb,fname);
  showToast(t('exportDone'),'success');
}

function exportInjectionsCSV(){
  const room=getRoom(); if(!room) return;
  const rows=[['Min',t('platform'),t('account'),t('content')+' FR',t('content')+' EN',t('mediaType'),'Bot Intensity',t('published')]];
  (room.injections||[]).sort((a,b)=>parseFloat(a.scheduledAt)-parseFloat(b.scheduledAt)).forEach(inj=>{
    rows.push([
      inj.scheduledAt,inj.platform,inj.account,inj.content,inj.contentEN||'',
      inj.mediaType,inj.botIntensity,inj.published?'Oui':'Non'
    ]);
  });
  const ws=XLSX.utils.aoa_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Timeline');
  const fname=`CrisisHub_Timeline_${room.name}_${new Date().toISOString().slice(0,10)}.xlsx`;
  XLSX.writeFile(wb,fname);
  showToast(t('exportDone'),'success');
}

function captureChart(chartId){
  const title={'chart-platform':'Plateforme','chart-volume':'Volume_Temporel','chart-activity':'Activite_Joueurs'}[chartId]||chartId;
  // Si le canvas est déjà dans le DOM (onglet Monitoring actif), on l'utilise directement
  const existing=document.getElementById(chartId);
  if(existing && existing._ch){
    const link=document.createElement('a');
    link.download=`CrisisHub_Chart_${title}_${new Date().toISOString().slice(0,10)}.png`;
    link.href=existing.toDataURL('image/png');
    link.click();
    showToast('📸 Graphique exporté !','success');
    return;
  }
  // Sinon : générer les charts en offscreen puis capturer
  showToast('Génération du graphique...','info');
  renderChartsOffscreen().then(imgs=>{
    const idx={'chart-platform':0,'chart-volume':1,'chart-activity':2}[chartId]??0;
    const dataUrl=imgs[idx];
    if(!dataUrl){ showToast('Erreur génération graphique','error'); return; }
    const link=document.createElement('a');
    link.download=`CrisisHub_Chart_${title}_${new Date().toISOString().slice(0,10)}.png`;
    link.href=dataUrl;
    link.click();
    showToast('📸 Graphique exporté !','success');
  });
}

// Render les 3 charts dans un div offscreen et retourne leurs dataURLs
function renderChartsOffscreen(){
  return new Promise(resolve=>{
    const room=getRoom();
    // Supprimer conteneur précédent si existant
    const old=document.getElementById('offscreen-charts');
    if(old) old.remove();
    // Créer un conteneur hors-écran
    const wrap=document.createElement('div');
    wrap.id='offscreen-charts';
    wrap.style.cssText='position:fixed;top:-9999px;left:-9999px;width:500px;height:800px;visibility:hidden;';
    wrap.innerHTML=`
      <canvas id="oc-platform" width="300" height="220"></canvas>
      <canvas id="oc-volume" width="450" height="220"></canvas>
      <canvas id="oc-activity" width="450" height="160"></canvas>`;
    document.body.appendChild(wrap);
    // Laisser le DOM se mettre à jour
    requestAnimationFrame(()=>{
      setTimeout(()=>{
        try{
          const allPosts=[...STATE.publishedPosts,...STATE.playerPosts];
          const platforms=['X','Facebook','Instagram','Reddit'];
          const pCounts=platforms.map(p=>allPosts.filter(x=>x.platform===p).length);
          const pColors=['#000000','#1877F2','#E4405F','#FF4500'];
          const durationMin=(room&&room.duration)||60;
          const binSize=computeBinSize(durationMin);
          const nBins=Math.ceil(durationMin/binSize);
          const binLabels=Array.from({length:nBins},(_,i)=>i*binSize+'min');
          const startT=STATE.simulation.startTime||(Date.now()-STATE.simulation.elapsed*1000);
          const injectBins=new Array(nBins).fill(0);
          const noiseBins=new Array(nBins).fill(0);
          const playerBins=new Array(nBins).fill(0);
          allPosts.forEach(p=>{
            const elMin=Math.floor(((p.timestamp-startT)/1000)/60);
            const bi=Math.min(Math.floor(elMin/binSize),nBins-1);
            if(bi>=0){
              if(p.type==='injection') injectBins[bi]++;
              else if(p.type==='noise') noiseBins[bi]++;
              else playerBins[bi]++;
            }
          });
          // Chart 1 : Plateforme (doughnut)
          const cp=document.getElementById('oc-platform');
          new Chart(cp,{type:'doughnut',data:{
            labels:platforms,datasets:[{data:pCounts,backgroundColor:pColors,borderWidth:2,borderColor:'#fff'}]
          },options:{responsive:false,plugins:{legend:{position:'bottom',labels:{font:{size:10}}}}}});
          // Chart 2 : Volume (bar)
          const cv=document.getElementById('oc-volume');
          new Chart(cv,{type:'bar',data:{
            labels:binLabels,
            datasets:[
              {label:'Injections',data:injectBins,backgroundColor:'#451DC7'},
              {label:'Bruit',data:noiseBins,backgroundColor:'#F59E0B'},
            ]
          },options:{responsive:false,scales:{x:{ticks:{font:{size:9}}},y:{beginAtZero:true,ticks:{stepSize:1}}},plugins:{legend:{position:'top',labels:{font:{size:10}}}}}});
          // Chart 3 : Activité (line)
          const ca=document.getElementById('oc-activity');
          new Chart(ca,{type:'line',data:{
            labels:binLabels,
            datasets:[{label:t('statPlayers'),data:playerBins,borderColor:'#451DC7',backgroundColor:'rgba(69,29,199,0.08)',fill:true,tension:0.4,pointRadius:3}]
          },options:{responsive:false,scales:{x:{ticks:{font:{size:9}}},y:{beginAtZero:true,ticks:{stepSize:1}}},plugins:{legend:{position:'top',labels:{font:{size:10}}}}}});
          // Laisser Chart.js dessiner
          setTimeout(()=>{
            const imgs=[cp.toDataURL('image/png'),cv.toDataURL('image/png'),ca.toDataURL('image/png')];
            wrap.remove();
            resolve(imgs);
          },300);
        }catch(e){
          console.error('renderChartsOffscreen error',e);
          wrap.remove();
          resolve([null,null,null]);
        }
      },50);
    });
  });
}

async function exportFullPDF(){
  const room=getRoom();
  if(typeof window.jspdf==='undefined'){
    showToast('Librairie PDF non chargée, réessayez dans 2s','warning');return;
  }
  showToast(t('exportGenerating'),'info');

  // Générer les charts en offscreen
  const chartImgs = await renderChartsOffscreen();

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
  const W=210, margin=15;
  let y=margin;
  const lh=6;
  const colPurple=[69,29,199], colDark=[37,16,107], colGray=[100,100,100];

  // ── Titre ──
  doc.setFillColor(...colDark);
  doc.rect(0,0,W,30,'F');
  doc.setTextColor(255,255,255);
  doc.setFontSize(18); doc.setFont('helvetica','bold');
  doc.text('CrisisHub — Rapport d\'exercice',margin,18);
  doc.setFontSize(9); doc.setFont('helvetica','normal');
  doc.text(`${room?room.exerciseTitle||room.name:'Exercice'} • Code: ${room?room.inviteCode:''} • ${new Date().toLocaleDateString('fr-FR')}`,margin,25);
  y=38;

  // ── Résumé stats ──
  doc.setTextColor(...colDark);
  doc.setFontSize(12); doc.setFont('helvetica','bold');
  doc.text('Résumé de la session',margin,y); y+=7;

  const stats=[
    [t('statPublished'), publishedCount()],
    ['Posts de bruit',STATE.publishedPosts.filter(p=>p.type==='noise').length],
    ['Posts joueurs',STATE.playerPosts.length],
    ['Équipes participantes',(room&&room.teams||[]).length],
    ['Durée exercice',`${room&&room.duration||60} min`],
    ['Type d\'attaque',room&&room.attackType?t('attackTypes')[room.attackType]:'Générique'],
  ];
  stats.forEach(([k,v],i)=>{
    const col=i%2===0?[248,246,255]:[255,255,255];
    doc.setFillColor(...col);
    doc.rect(margin,y-3,W-2*margin,lh+1,'F');
    doc.setFontSize(9); doc.setFont('helvetica','normal'); doc.setTextColor(...colGray);
    doc.text(String(k),margin+2,y+2);
    doc.setFont('helvetica','bold'); doc.setTextColor(...colDark);
    doc.text(String(v),W-margin-2,y+2,{align:'right'});
    y+=lh+1;
  });
  y+=5;

  // ── Graphiques monitoring ──
  if(y>200){doc.addPage();y=margin;}
  doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.setTextColor(...colDark);
  doc.text('Monitoring — Répartition & Volumes',margin,y); y+=5;

  // Ligne 1 : Plateforme (carré) + Volume (large)
  const [imgPlatform, imgVolume, imgActivity] = chartImgs;
  let chartY=y;
  if(imgPlatform){
    try{ doc.addImage(imgPlatform,'PNG',margin,chartY,55,44); }catch(e){}
  }
  if(imgVolume){
    try{ doc.addImage(imgVolume,'PNG',margin+60,chartY,125,44); }catch(e){}
  }
  y=chartY+48;

  // Ligne 2 : Activité joueurs (pleine largeur)
  if(imgActivity){
    try{ doc.addImage(imgActivity,'PNG',margin,y,W-2*margin,35); }catch(e){}
    y+=39;
  }
  y+=5;

  // ── Timeline injections ──
  if(room&&room.injections&&room.injections.length){
    if(y>230){doc.addPage();y=margin;}
    doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.setTextColor(...colDark);
    doc.text('Timeline des injections',margin,y); y+=6;
    const hdr=['Min','Plateforme','Compte','Contenu (extrait)','Bots','Publié'];
    const colW=[12,22,30,72,12,14];
    doc.setFillColor(...colPurple); doc.rect(margin,y-3,W-2*margin,6,'F');
    doc.setTextColor(255,255,255); doc.setFontSize(7); doc.setFont('helvetica','bold');
    let cx=margin+1;
    hdr.forEach((h,i)=>{doc.text(h,cx,y+1);cx+=colW[i];});
    y+=5;
    doc.setFont('helvetica','normal'); doc.setTextColor(50,50,50);
    const sorted=(room.injections||[]).sort((a,b)=>parseFloat(a.scheduledAt)-parseFloat(b.scheduledAt));
    sorted.forEach((inj,idx)=>{
      if(y>270){doc.addPage();y=margin;}
      const bg=idx%2===0?[248,246,255]:[255,255,255];
      doc.setFillColor(...bg); doc.rect(margin,y-3,W-2*margin,5.5,'F');
      doc.setFontSize(6.5);
      const vals=[inj.scheduledAt,inj.platform,inj.account,(inj.content||'').slice(0,40),inj.botIntensity,inj.published?'✓':'·'];
      let cx2=margin+1;
      vals.forEach((v,i)=>{doc.text(String(v),cx2,y+0.5);cx2+=colW[i];});
      y+=5.5;
    });
    y+=5;
  }

  // ── Posts joueurs ──
  if(STATE.playerPosts.length){
    if(y>230){doc.addPage();y=margin;}
    doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.setTextColor(...colDark);
    doc.text('Posts des équipes',margin,y); y+=6;
    doc.setFontSize(7); doc.setFont('helvetica','normal');
    STATE.playerPosts.slice(0,50).forEach((p,idx)=>{
      if(y>270){doc.addPage();y=margin;}
      const bg=idx%2===0?[240,248,255]:[255,255,255];
      doc.setFillColor(...bg); doc.rect(margin,y-3,W-2*margin,7.5,'F');
      doc.setTextColor(...colPurple); doc.setFont('helvetica','bold');
      doc.text(`${p.account} [${p.platform}]`,margin+1,y+0.5);
      doc.setTextColor(80,80,80); doc.setFont('helvetica','normal');
      doc.text(new Date(p.timestamp).toLocaleTimeString('fr-FR'),W-margin-2,y+0.5,{align:'right'});
      y+=4;
      doc.setTextColor(50,50,50);
      const lines=doc.splitTextToSize((p.content||'').slice(0,120),W-2*margin-4);
      doc.text(lines[0]||'',margin+1,y+0.5);
      y+=5;
    });
  }

  // ── Footer ──
  const pageCount=doc.getNumberOfPages();
  for(let i=1;i<=pageCount;i++){
    doc.setPage(i);
    doc.setFontSize(7); doc.setTextColor(180,180,180);
    doc.text(`CrisisHub © Wavestone — Page ${i}/${pageCount}`,W/2,297-5,{align:'center'});
  }

  const fname=`CrisisHub_Rapport_${(room&&room.name)||'exercice'}_${new Date().toISOString().slice(0,10)}.pdf`;
  doc.save(fname);
  showToast(t('exportDone'),'success');
}

// ─── INIT ─────────────────────────────────────────────────────
let _pollInterval = null;
// Empreinte des dernières données connues — pour détecter les vraies nouveautés
let _pollSnapshot = { postsTs: 0, roomsHash: '' };

// Polling non-destructif : ne touche jamais aux inputs/textarea en cours
function startPolling(){
  if(_pollInterval) clearInterval(_pollInterval);
  _pollInterval = setInterval(async ()=>{
    if(!STATE.activeRoomId) return;
    try{
      // ── 1. Posts ───────────────────────────────────────────
      const rp = await fetch(`/api/posts/${STATE.activeRoomId}`);
      if(rp.ok){
        const d = await rp.json();
        // Ne rien faire si le timestamp KV n'a pas changé
        if(d.ts && d.ts === _pollSnapshot.postsTs) {
          // pas de changement
        } else {
          _pollSnapshot.postsTs = d.ts || 0;
          const newPubs  = d.publishedPosts || [];
          const newPlays = d.playerPosts    || [];
          const addedPosts = newPubs.length > STATE.publishedPosts.length;
          STATE.publishedPosts = newPubs;
          STATE.playerPosts    = newPlays;

          if(addedPosts){
            if(STATE.screen==='player'){
              // Injecter seulement les nouvelles cartes en tête de feed
              _patchPlayerFeed();
            } else if(STATE.screen==='admin'){
              _patchSimFeed();
              renderTimerUI();
              if(STATE.adminTab==='monitoring') renderCharts();
            }
          }
        }
      }

      // ── 2. Rooms (équipes, simulation state) ───────────────
      const rs = await fetch('/api/state');
      if(rs.ok){
        const d = await rs.json();
        const newHash = JSON.stringify((d.rooms||[]).map(r=>({
          id:r.id, teams:(r.teams||[]).length, preTeams:(r.preTeams||[]).length
        })));
        if(newHash !== _pollSnapshot.roomsHash){
          _pollSnapshot.roomsHash = newHash;
          STATE.rooms = d.rooms || STATE.rooms;
          // Admin onglet équipes : patch non-destructif
          if(STATE.screen==='admin' && STATE.adminTab==='teams'){
            const room=getRoom();
            const tc=document.getElementById('admin-tab-content');
            if(tc&&room) tc.innerHTML=renderTeamsTab(room);
          }
        }
      }
    }catch(e){}
  }, 4000); // 4s — moins agressif
}

// Patch non-destructif du feed joueur : ajoute les nouvelles cartes sans toucher au compositeur
function _patchPlayerFeed(){
  const feed = document.getElementById('player-feed');
  if(!feed) return;
  const container = feed.querySelector('.max-w-2xl');
  if(!container){ renderPlayerFeed(); return; }
  // Re-render uniquement le contenu du feed, pas la page entière
  const tab = STATE.playerTab || 'all';
  let posts = [...STATE.publishedPosts];
  if(_playerFilterSort==='reactions') posts.sort((a,b)=>((b.likes||0)+(b.shares||0))-((a.likes||0)+(a.shares||0)));
  else if(_playerFilterSort==='hour') posts.sort((a,b)=>a.timestamp-b.timestamp);
  else posts.sort((a,b)=>b.timestamp-a.timestamp);
  const filtered = tab==='all' ? posts : posts.filter(p=>p.platform===tab);
  container.innerHTML = renderFeedHTML(filtered, false);
  attachPostEvents();
}

// Patch non-destructif du simulateur admin
function _patchSimFeed(){
  const feed = document.getElementById('sim-feed');
  if(!feed){ renderSimulator(); return; }
  const filter = STATE.adminFeedFilter || 'all';
  let posts = STATE.publishedPosts;
  if(filter==='injection') posts=posts.filter(p=>p.type==='injection');
  else if(filter==='noise') posts=posts.filter(p=>p.type==='noise');
  else if(filter==='player') posts=posts.filter(p=>p.type==='player');
  feed.innerHTML = `<div class="space-y-2">${posts.map(p=>renderPostCard(p,true)).join('')}</div>`;
  attachPostEvents();
  const sc=document.getElementById('sim-count');
  if(sc) sc.textContent=STATE.publishedPosts.length+' posts';
}

function stopPolling(){
  if(_pollInterval){ clearInterval(_pollInterval); _pollInterval=null; }
  _pollSnapshot = { postsTs: 0, roomsHash: '' };
}

async function init(){
  // Afficher un spinner pendant le chargement
  const app=document.getElementById('app');
  if(app) app.innerHTML=`<div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="ch-spinner mx-auto mb-4"></div>
      <p class="text-sm text-gray-400 font-medium">Chargement de CrisisHub…</p>
    </div>
  </div>`;

  await loadState();

  // Créer le compte démo si absent
  if(!STATE.accounts.find(a=>a.email==='demo@wavestone.com')){
    STATE.accounts.push({
      email:'demo@wavestone.com', name:'Demo Organizer',
      passwordHash:hashPw('wavestone2024'), createdAt:Date.now()
    });
    saveState();
  }

  // Si un joueur est déjà connecté (session restaurée), recharger ses posts
  if(STATE.currentUser && STATE.currentUser.role==='player' && STATE.activeRoomId){
    await loadPosts();
  }

  renderFull();

  // Démarrer le polling dès qu'on est dans une room
  if(STATE.activeRoomId) startPolling();
}
document.addEventListener('DOMContentLoaded', init);
