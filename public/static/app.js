// ============================================================
// CrisisHub — Wavestone Crisis Simulator
// Architecture: Event-driven, NO render() inside saveState()
// ============================================================
'use strict';

// ─── CONSTANTS ───────────────────────────────────────────────
const APP_KEY = 'crisishub_v3';
const DEMO_ADMIN_PW = 'wavestone2024';

// ─── STATE ───────────────────────────────────────────────────
let STATE = {
  lang: 'fr',
  screen: 'auth',          // auth | admin | player
  authTab: 'login',        // login | register | guest
  currentUser: null,       // { email, name, role:'organizer'|'player', roomId }
  accounts: [],            // [{ email, name, passwordHash, createdAt }]
  rooms: [],               // [{ id, code, name, ownerId, createdAt, injections:[], teams:[] }]
  activeRoomId: null,
  adminTab: 'timeline',    // timeline | monitoring | import | teams | settings
  simulation: {
    running: false,
    startTime: null,
    elapsed: 0,
    speed: 1,
    duration: 60,
  },
  publishedPosts: [],
  playerPosts: [],
  noiseActive: false,
  modal: null,
  importData: null,
};

// ─── I18N ────────────────────────────────────────────────────
const T = {
  fr: {
    appTitle: 'CrisisHub',
    appSubtitle: 'Simulateur de crise cyber',
    login: 'Se connecter',
    register: "Créer un compte",
    guestAccess: 'Accès invité',
    email: 'Adresse e-mail',
    name: 'Nom complet',
    password: 'Mot de passe',
    passwordConfirm: 'Confirmer le mot de passe',
    createAccount: 'Créer le compte',
    enterRoom: 'Rejoindre un salon',
    roomCode: 'Code du salon',
    teamName: "Nom de l'équipe",
    joinRoom: 'Rejoindre',
    logout: 'Déconnexion',
    dashboard: 'Dashboard',
    timeline: 'Timeline',
    monitoring: 'Monitoring',
    importExcel: 'Import Excel',
    teams: 'Équipes',
    settings: 'Paramètres',
    createRoom: 'Créer un salon',
    roomName: 'Nom du salon',
    myRooms: 'Mes salons',
    noRooms: 'Aucun salon créé',
    inviteCode: "Code d'invitation",
    copyCode: 'Copier le code',
    play: 'Démarrer',
    pause: 'Pause',
    resume: 'Reprendre',
    stop: 'Arrêter',
    speed: 'Vitesse',
    elapsed: 'Écoulé',
    remaining: 'Restant',
    progress: 'Progression',
    injections: 'Injections',
    published: 'Publiées',
    pending: 'En attente',
    playerPosts: 'Posts joueurs',
    flashPublish: 'Flash Publish',
    addInjection: '+ Injection',
    platform: 'Plateforme',
    account: 'Compte',
    content: 'Contenu',
    scheduledAt: 'Heure',
    botIntensity: 'Bots',
    edit: 'Modifier',
    delete: 'Supprimer',
    publish: 'Publier',
    reply: 'Répondre',
    repost: 'Reposter',
    like: 'J\'aime',
    share: 'Partager',
    writePost: 'Rédiger une annonce officielle...',
    writeReply: 'Écrire une réponse...',
    downloadTemplate: 'Télécharger Template',
    dropExcel: 'Glissez votre fichier Excel ici ou cliquez',
    columnMapping: 'Mapping des colonnes',
    fileColumn: 'Colonne du fichier',
    targetField: 'Champ cible',
    validateImport: 'Valider & Importer',
    importSuccess: 'Import réussi',
    importError: "Erreur d'import",
    rowsDetected: 'lignes détectées',
    preview: 'Aperçu',
    exerciseTitle: "Titre de l'exercice",
    duration: 'Durée (min)',
    noiseGenerator: 'Générateur de bruit',
    noiseIntensity: 'Intensité bruit',
    activateNoise: 'Activer le bruit',
    save: 'Enregistrer',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    errorEmailDomain: 'Seules les adresses @wavestone.com sont autorisées',
    errorEmailInvalid: 'Adresse e-mail invalide',
    errorPwMismatch: 'Les mots de passe ne correspondent pas',
    errorPwShort: 'Mot de passe trop court (min 6 caractères)',
    errorEmailUsed: 'Cette adresse est déjà utilisée',
    errorLoginFail: 'E-mail ou mot de passe incorrect',
    errorRoomCode: 'Code de salon invalide',
    successAccountCreated: 'Compte créé avec succès !',
    successLoggedIn: 'Connecté avec succès !',
    successRoomCreated: 'Salon créé avec succès !',
    successCopied: 'Code copié !',
    welcomeBack: 'Bon retour',
    xPlatform: 'X (Twitter)',
    facebook: 'Facebook',
    instagram: 'Instagram',
    reddit: 'Reddit',
    openRoom: 'Ouvrir le salon',
    backToRooms: '← Retour aux salons',
    exerciseRunning: 'Exercice en cours',
    exerciseStopped: 'Exercice arrêté',
    simulatorTitle: 'Simulateur social',
    addTeam: '+ Équipe',
    teamCode: "Code de l'équipe",
    teamsList: 'Équipes inscrites',
    noTeams: 'Aucune équipe',
    connectedAs: 'Connecté en tant que',
    guestMode: 'Mode invité',
    guestHint: 'En mode invité, vous participez sans compte. Entrez un code de salon.',
    orDivider: 'ou',
  },
  en: {
    appTitle: 'CrisisHub',
    appSubtitle: 'Cyber crisis simulator',
    login: 'Login',
    register: 'Create account',
    guestAccess: 'Guest access',
    email: 'Email address',
    name: 'Full name',
    password: 'Password',
    passwordConfirm: 'Confirm password',
    createAccount: 'Create account',
    enterRoom: 'Join a room',
    roomCode: 'Room code',
    teamName: 'Team name',
    joinRoom: 'Join',
    logout: 'Logout',
    dashboard: 'Dashboard',
    timeline: 'Timeline',
    monitoring: 'Monitoring',
    importExcel: 'Import Excel',
    teams: 'Teams',
    settings: 'Settings',
    createRoom: 'Create room',
    roomName: 'Room name',
    myRooms: 'My rooms',
    noRooms: 'No rooms created',
    inviteCode: 'Invite code',
    copyCode: 'Copy code',
    play: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    speed: 'Speed',
    elapsed: 'Elapsed',
    remaining: 'Remaining',
    progress: 'Progress',
    injections: 'Injections',
    published: 'Published',
    pending: 'Pending',
    playerPosts: 'Player posts',
    flashPublish: 'Flash Publish',
    addInjection: '+ Injection',
    platform: 'Platform',
    account: 'Account',
    content: 'Content',
    scheduledAt: 'Time',
    botIntensity: 'Bots',
    edit: 'Edit',
    delete: 'Delete',
    publish: 'Publish',
    reply: 'Reply',
    repost: 'Repost',
    like: 'Like',
    share: 'Share',
    writePost: 'Write official announcement...',
    writeReply: 'Write a reply...',
    downloadTemplate: 'Download Template',
    dropExcel: 'Drop your Excel file here or click',
    columnMapping: 'Column mapping',
    fileColumn: 'File column',
    targetField: 'Target field',
    validateImport: 'Validate & Import',
    importSuccess: 'Import successful',
    importError: 'Import error',
    rowsDetected: 'rows detected',
    preview: 'Preview',
    exerciseTitle: 'Exercise title',
    duration: 'Duration (min)',
    noiseGenerator: 'Noise generator',
    noiseIntensity: 'Noise intensity',
    activateNoise: 'Activate noise',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    errorEmailDomain: 'Only @wavestone.com addresses are allowed',
    errorEmailInvalid: 'Invalid email address',
    errorPwMismatch: 'Passwords do not match',
    errorPwShort: 'Password too short (min 6 chars)',
    errorEmailUsed: 'This email is already registered',
    errorLoginFail: 'Incorrect email or password',
    errorRoomCode: 'Invalid room code',
    successAccountCreated: 'Account created successfully!',
    successLoggedIn: 'Logged in successfully!',
    successRoomCreated: 'Room created successfully!',
    successCopied: 'Code copied!',
    welcomeBack: 'Welcome back',
    xPlatform: 'X (Twitter)',
    facebook: 'Facebook',
    instagram: 'Instagram',
    reddit: 'Reddit',
    openRoom: 'Open room',
    backToRooms: '← Back to rooms',
    exerciseRunning: 'Exercise running',
    exerciseStopped: 'Exercise stopped',
    simulatorTitle: 'Social simulator',
    addTeam: '+ Team',
    teamCode: 'Team code',
    teamsList: 'Registered teams',
    noTeams: 'No teams',
    connectedAs: 'Connected as',
    guestMode: 'Guest mode',
    guestHint: 'In guest mode, you participate without an account. Enter a room code.',
    orDivider: 'or',
  }
};

function t(key) {
  return (T[STATE.lang] && T[STATE.lang][key]) || key;
}

// ─── UTILITIES ───────────────────────────────────────────────
function hashPassword(pw) {
  // Simple hash for demo purposes (not cryptographically secure)
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = ((h << 5) - h) + pw.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(36);
}

function generateRoomCode(index) {
  // Sequential codes: ROOM-001, ROOM-002, ...
  const pad = String(index).padStart(3, '0');
  return 'ROOM-' + pad;
}

function generateTeamCode(roomIndex, teamIndex) {
  return 'TEAM-' + String(roomIndex).padStart(2, '0') + String(teamIndex).padStart(2, '0');
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function getPlatformIcon(platform) {
  const icons = { X: '𝕏', Facebook: '📘', Instagram: '📸', Reddit: '🟠' };
  return icons[platform] || '📱';
}

function getPlatformColor(platform) {
  const colors = { X: '#000', Facebook: '#1877F2', Instagram: '#E4405F', Reddit: '#FF4500' };
  return colors[platform] || '#451DC7';
}

function timeAgo(timestamp) {
  const diff = Math.floor((Date.now() - timestamp) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff/60)}min`;
  return `${Math.floor(diff/3600)}h`;
}

// ─── PERSISTENCE ─────────────────────────────────────────────
function saveState() {
  const toSave = {
    lang: STATE.lang,
    accounts: STATE.accounts,
    rooms: STATE.rooms,
    currentUser: STATE.currentUser,
    activeRoomId: STATE.activeRoomId,
  };
  try {
    localStorage.setItem(APP_KEY, JSON.stringify(toSave));
  } catch(e) {
    // ignore
  }
  // IMPORTANT: saveState() does NOT call render()
}

function loadState() {
  try {
    const saved = localStorage.getItem(APP_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      STATE.lang = data.lang || 'fr';
      STATE.accounts = data.accounts || [];
      STATE.rooms = data.rooms || [];
      STATE.currentUser = data.currentUser || null;
      STATE.activeRoomId = data.activeRoomId || null;
      if (STATE.currentUser) {
        STATE.screen = STATE.currentUser.role === 'organizer' ? 'admin' : 'player';
      }
    }
  } catch(e) {
    // ignore
  }
}

// ─── TOAST ───────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  const colors = { success: 'bg-green-500', error: 'bg-red-500', info: 'bg-wavestone', warning: 'bg-yellow-500' };
  el.className = `toast text-white ${colors[type] || colors.success} fade-in`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ─── SIMULATION TIMER ────────────────────────────────────────
let _timerInterval = null;
let _noiseTimeout = null;

function startTimer() {
  if (_timerInterval) clearInterval(_timerInterval);
  STATE.simulation.running = true;
  STATE.simulation.startTime = Date.now() - (STATE.simulation.elapsed * 1000);
  _timerInterval = setInterval(() => {
    if (!STATE.simulation.running) return;
    STATE.simulation.elapsed = Math.floor((Date.now() - STATE.simulation.startTime) / 1000 / STATE.simulation.speed);
    const maxSeconds = STATE.simulation.duration * 60;
    if (STATE.simulation.elapsed >= maxSeconds) {
      STATE.simulation.elapsed = maxSeconds;
      stopTimer();
      renderTimerUI();
      showToast(t('exerciseStopped'), 'info');
      return;
    }
    checkScheduledInjections();
    renderTimerUI();
  }, 500);
  saveState();
}

function pauseTimer() {
  STATE.simulation.running = false;
  if (_timerInterval) clearInterval(_timerInterval);
  _timerInterval = null;
  renderTimerUI();
  saveState();
}

function stopTimer() {
  STATE.simulation.running = false;
  STATE.simulation.elapsed = 0;
  STATE.simulation.startTime = null;
  if (_timerInterval) clearInterval(_timerInterval);
  _timerInterval = null;
  STATE.publishedPosts = [];
  renderFullAdmin();
  saveState();
}

function checkScheduledInjections() {
  const room = getActiveRoom();
  if (!room) return;
  const elapsedMin = STATE.simulation.elapsed / 60;
  room.injections.forEach(inj => {
    if (!inj.published && parseFloat(inj.scheduledAt) <= elapsedMin) {
      inj.published = true;
      const post = {
        id: Date.now() + Math.random(),
        platform: inj.platform,
        account: inj.account,
        content: STATE.lang === 'en' && inj.contentEN ? inj.contentEN : inj.content,
        mediaType: inj.mediaType,
        botIntensity: inj.botIntensity,
        timestamp: Date.now(),
        likes: Math.floor(Math.random() * 20),
        shares: Math.floor(Math.random() * 10),
        replies: [],
        type: 'injection',
      };
      STATE.publishedPosts.unshift(post);
      saveState();
      renderSimulator();
    }
  });
}

// ─── NOISE ENGINE ────────────────────────────────────────────
const NOISE_TEMPLATES_FR = [
  "Quelqu'un a des infos sur ce qui se passe ? 🤔",
  "Je viens d'entendre parler d'un incident chez {company}",
  "RT si vous avez été touché par cette fuite de données",
  "Les services de {company} sont complètement down depuis 1h",
  "ALERTE : vos données personnelles sont peut-être compromises",
  "Je n'arrive plus à me connecter à mon compte, quelqu'un d'autre ?",
  "Situation critique chez {company} selon mes sources internes",
  "Sauvegardez vos données maintenant avant qu'il soit trop tard",
  "Ce n'est pas la première fois que {company} a ce genre de problème",
  "Les hackers ont frappé fort cette fois-ci...",
  "Quelqu'un a contacté le support ? Quelle est leur réponse ?",
  "Toujours aucune communication officielle ? C'est scandaleux",
  "Je surveille la situation de près, restez connectés",
  "Les réseaux internes sont down selon un employé de {company}",
  "Situation chaotique, personne ne sait ce qui se passe vraiment",
];
const NOISE_TEMPLATES_EN = [
  "Anyone have info on what's happening? 🤔",
  "I just heard about an incident at {company}",
  "RT if you were affected by this data breach",
  "{company} services completely down for 1h now",
  "ALERT: Your personal data may be compromised",
  "Can't log in to my account, anyone else?",
  "Critical situation at {company} according to my sources",
  "Backup your data NOW before it's too late",
  "Not the first time {company} had this kind of issue",
  "Hackers hit hard this time...",
  "Anyone contacted support? What's their response?",
  "Still no official communication? Scandalous",
  "Monitoring the situation closely, stay tuned",
  "Internal networks down according to {company} employee",
  "Chaotic situation, nobody knows what's really happening",
];
const NOISE_ACCOUNTS = ['user_', 'anon_', 'watch_', 'info_', 'alert_', 'news_'];
const NOISE_PLATFORMS = ['X', 'Facebook', 'Instagram', 'Reddit'];

function fireNoise() {
  if (!STATE.noiseActive || !STATE.simulation.running) return;
  const room = getActiveRoom();
  if (!room) return;
  const templates = STATE.lang === 'en' ? NOISE_TEMPLATES_EN : NOISE_TEMPLATES_FR;
  const tpl = templates[Math.floor(Math.random() * templates.length)];
  const company = room.name || 'Wavestone';
  const content = tpl.replace('{company}', company);
  const platform = NOISE_PLATFORMS[Math.floor(Math.random() * NOISE_PLATFORMS.length)];
  const account = NOISE_ACCOUNTS[Math.floor(Math.random() * NOISE_ACCOUNTS.length)] + Math.floor(Math.random() * 9999);
  const post = {
    id: Date.now() + Math.random(),
    platform,
    account,
    content,
    timestamp: Date.now(),
    likes: Math.floor(Math.random() * 50),
    shares: Math.floor(Math.random() * 25),
    replies: [],
    type: 'noise',
    botIntensity: Math.floor(Math.random() * 3) + 1,
  };
  STATE.publishedPosts.unshift(post);
  if (STATE.publishedPosts.length > 200) STATE.publishedPosts.pop();
  renderSimulator();
  scheduleNextNoise();
}

function scheduleNextNoise() {
  if (_noiseTimeout) clearTimeout(_noiseTimeout);
  const room = getActiveRoom();
  const intensity = (room && room.noiseIntensity) ? room.noiseIntensity : 2;
  const baseMs = 8000 / intensity;
  const jitter = (Math.random() - 0.5) * baseMs;
  _noiseTimeout = setTimeout(fireNoise, Math.max(1000, baseMs + jitter));
}

function toggleNoise() {
  STATE.noiseActive = !STATE.noiseActive;
  if (STATE.noiseActive && STATE.simulation.running) {
    scheduleNextNoise();
  } else if (_noiseTimeout) {
    clearTimeout(_noiseTimeout);
  }
  saveState();
  renderTimerUI();
}

// ─── DATA HELPERS ─────────────────────────────────────────────
function getActiveRoom() {
  if (!STATE.activeRoomId) return null;
  return STATE.rooms.find(r => r.id === STATE.activeRoomId) || null;
}

function getInjections() {
  const room = getActiveRoom();
  return room ? (room.injections || []) : [];
}

function getPublishedCount() {
  return STATE.publishedPosts.filter(p => p.type === 'injection').length;
}

// ─── AUTH ACTIONS ─────────────────────────────────────────────
function doRegister(email, name, password, passwordConfirm) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast(t('errorEmailInvalid'), 'error'); return;
  }
  if (!email.toLowerCase().endsWith('@wavestone.com')) {
    showToast(t('errorEmailDomain'), 'error'); return;
  }
  if (password.length < 6) {
    showToast(t('errorPwShort'), 'error'); return;
  }
  if (password !== passwordConfirm) {
    showToast(t('errorPwMismatch'), 'error'); return;
  }
  if (STATE.accounts.find(a => a.email.toLowerCase() === email.toLowerCase())) {
    showToast(t('errorEmailUsed'), 'error'); return;
  }
  const account = { email: email.toLowerCase(), name, passwordHash: hashPassword(password), createdAt: Date.now() };
  STATE.accounts.push(account);
  STATE.currentUser = { email: account.email, name: account.name, role: 'organizer' };
  STATE.screen = 'admin';
  saveState();
  showToast(t('successAccountCreated'), 'success');
  renderFull();
}

function doLogin(email, password) {
  const account = STATE.accounts.find(a => a.email.toLowerCase() === email.toLowerCase());
  if (!account || account.passwordHash !== hashPassword(password)) {
    showToast(t('errorLoginFail'), 'error'); return;
  }
  STATE.currentUser = { email: account.email, name: account.name, role: 'organizer' };
  STATE.screen = 'admin';
  saveState();
  showToast(t('successLoggedIn'), 'success');
  renderFull();
}

function doGuestJoin(roomCode, teamName) {
  const room = STATE.rooms.find(r => r.inviteCode === roomCode.trim().toUpperCase());
  if (!room) {
    showToast(t('errorRoomCode'), 'error'); return;
  }
  const guestName = teamName || 'Invité';
  STATE.currentUser = { email: null, name: guestName, role: 'player', roomId: room.id };
  STATE.activeRoomId = room.id;
  STATE.screen = 'player';
  // Add team to room
  if (!room.teams) room.teams = [];
  const teamIdx = room.teams.length + 1;
  room.teams.push({ name: guestName, code: generateTeamCode(STATE.rooms.indexOf(room)+1, teamIdx), joinedAt: Date.now() });
  saveState();
  showToast(`Bienvenue, ${guestName}!`, 'success');
  renderFull();
}

function doLogout() {
  STATE.currentUser = null;
  STATE.screen = 'auth';
  STATE.activeRoomId = null;
  STATE.authTab = 'login';
  saveState();
  renderFull();
}

// ─── ROOM ACTIONS ─────────────────────────────────────────────
function doCreateRoom(name) {
  if (!name.trim()) return;
  const idx = STATE.rooms.length + 1;
  const room = {
    id: 'room_' + idx + '_' + Date.now(),
    inviteCode: generateRoomCode(idx),
    name: name.trim(),
    ownerId: STATE.currentUser.email,
    createdAt: Date.now(),
    injections: [],
    teams: [],
    noiseIntensity: 2,
    exerciseTitle: name.trim(),
    duration: 60,
  };
  STATE.rooms.push(room);
  saveState();
  showToast(t('successRoomCreated'), 'success');
  renderAdminRooms();
}

function doOpenRoom(roomId) {
  STATE.activeRoomId = roomId;
  STATE.adminTab = 'timeline';
  STATE.publishedPosts = [];
  STATE.playerPosts = [];
  saveState();
  renderFull();
}

function doCopyInviteCode(code) {
  navigator.clipboard.writeText(code).then(() => showToast(t('successCopied'), 'success'));
}

// ─── INJECTION ACTIONS ────────────────────────────────────────
function doAddInjection(data) {
  const room = getActiveRoom();
  if (!room) return;
  if (!room.injections) room.injections = [];
  const inj = {
    id: 'inj_' + (room.injections.length + 1) + '_' + Date.now(),
    scheduledAt: data.scheduledAt || '0',
    platform: data.platform || 'X',
    account: data.account || '@wavestone',
    content: data.content || '',
    contentEN: data.contentEN || '',
    mediaType: data.mediaType || 'text',
    botIntensity: parseInt(data.botIntensity) || 1,
    published: false,
  };
  room.injections.push(inj);
  saveState();
  renderTimeline();
}

function doDeleteInjection(id) {
  const room = getActiveRoom();
  if (!room) return;
  room.injections = room.injections.filter(i => i.id !== id);
  saveState();
  renderTimeline();
}

function doFlashPublish(id) {
  const room = getActiveRoom();
  if (!room) return;
  const inj = room.injections.find(i => i.id === id);
  if (!inj) return;
  inj.published = true;
  const post = {
    id: Date.now() + Math.random(),
    platform: inj.platform,
    account: inj.account,
    content: STATE.lang === 'en' && inj.contentEN ? inj.contentEN : inj.content,
    mediaType: inj.mediaType,
    botIntensity: inj.botIntensity,
    timestamp: Date.now(),
    likes: Math.floor(Math.random() * 20),
    shares: Math.floor(Math.random() * 10),
    replies: [],
    type: 'injection',
  };
  STATE.publishedPosts.unshift(post);
  saveState();
  renderTimeline();
  renderSimulator();
  showToast('Flash publié !', 'success');
}

function doPlayerPost(content, platform) {
  if (!content.trim()) return;
  const post = {
    id: Date.now() + Math.random(),
    platform: platform || 'X',
    account: STATE.currentUser ? STATE.currentUser.name : 'Joueur',
    content: content.trim(),
    timestamp: Date.now(),
    likes: 0,
    shares: 0,
    replies: [],
    type: 'player',
  };
  STATE.publishedPosts.unshift(post);
  STATE.playerPosts.unshift(post);
  saveState();
  renderSimulator();
}

function doReplyToPost(postId, content) {
  if (!content.trim()) return;
  const post = STATE.publishedPosts.find(p => p.id === postId);
  if (!post) return;
  if (!post.replies) post.replies = [];
  post.replies.push({
    author: STATE.currentUser ? STATE.currentUser.name : 'Joueur',
    content: content.trim(),
    timestamp: Date.now(),
  });
  saveState();
  renderSimulator();
}

function doLikePost(postId) {
  const post = STATE.publishedPosts.find(p => p.id === postId);
  if (post) {
    post.likes = (post.likes || 0) + 1;
    saveState();
    renderSimulator();
  }
}

// ─── EXCEL IMPORT ─────────────────────────────────────────────
function handleExcelFile(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const wb = XLSX.read(data, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
      if (rows.length < 2) { showToast(t('importError'), 'error'); return; }
      const headers = rows[0].map(h => String(h || '').trim());
      const dataRows = rows.slice(1).filter(r => r.some(c => c !== null && c !== undefined && c !== ''));
      STATE.importData = { headers, rows: dataRows, mapping: autoDetectMapping(headers) };
      renderImportModal();
    } catch(err) {
      showToast(t('importError') + ': ' + err.message, 'error');
    }
  };
  reader.readAsArrayBuffer(file);
}

function autoDetectMapping(headers) {
  const mapping = {};
  const targets = {
    scheduledAt: ['timestamp', 'time', 'heure', 'horaire', 'at', 'scheduled'],
    platform: ['platform', 'plateforme', 'réseau', 'network'],
    account: ['account', 'compte', 'account_name', 'user', 'username'],
    content: ['content_fr', 'content', 'contenu', 'texte', 'message'],
    contentEN: ['content_en', 'content_english', 'contenu_en'],
    mediaType: ['media_type', 'media', 'type'],
    botIntensity: ['bot_intensity', 'bots', 'intensité', 'intensity', 'bot'],
  };
  headers.forEach(h => {
    const hl = h.toLowerCase().replace(/[\s_-]/g, '');
    Object.entries(targets).forEach(([field, aliases]) => {
      if (!mapping[field]) {
        if (aliases.some(a => hl.includes(a.toLowerCase().replace(/[\s_-]/g, '')))) {
          mapping[field] = h;
        }
      }
    });
  });
  return mapping;
}

function doValidateImport() {
  if (!STATE.importData) return;
  const { headers, rows, mapping } = STATE.importData;
  const room = getActiveRoom();
  if (!room) return;
  let imported = 0;
  rows.forEach(row => {
    const get = (field) => {
      const col = mapping[field];
      if (!col) return '';
      const idx = headers.indexOf(col);
      return idx >= 0 ? String(row[idx] || '') : '';
    };
    const inj = {
      id: 'inj_' + (room.injections.length + imported + 1) + '_' + Date.now(),
      scheduledAt: get('scheduledAt') || '0',
      platform: get('platform') || 'X',
      account: get('account') || '@wavestone',
      content: get('content') || '',
      contentEN: get('contentEN') || '',
      mediaType: get('mediaType') || 'text',
      botIntensity: parseInt(get('botIntensity')) || 1,
      published: false,
    };
    room.injections.push(inj);
    imported++;
  });
  STATE.importData = null;
  STATE.modal = null;
  saveState();
  showToast(`${t('importSuccess')}: ${imported} ${t('rowsDetected')}`, 'success');
  renderFull();
}

function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    ['Timestamp', 'Platform', 'Account_Name', 'Content_FR', 'Content_EN', 'Media_Type', 'Bot_Intensity'],
    ['0', 'X', '@wavestone', 'Message de crise en français', 'Crisis message in English', 'text', '2'],
    ['5', 'Facebook', 'Wavestone', 'Annonce Facebook FR', 'Facebook announcement EN', 'image', '1'],
    ['10', 'Instagram', '@wavestone_ig', 'Story Instagram FR', 'Instagram story EN', 'image', '3'],
    ['15', 'Reddit', 'u/wavestone', 'Post Reddit FR', 'Reddit post EN', 'text', '2'],
    ['20', 'X', '@hacker_anon', 'Alerte fuite de données', 'Data breach alert', 'text', '4'],
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Injections');
  XLSX.writeFile(wb, 'CrisisHub_Template.xlsx');
}

// ─── MAIN RENDER ─────────────────────────────────────────────
function renderFull() {
  const app = document.getElementById('app');
  if (!app) return;
  if (STATE.screen === 'auth') {
    app.innerHTML = renderAuthPage();
    attachAuthEvents();
  } else if (STATE.screen === 'admin') {
    app.innerHTML = renderAdminPage();
    attachAdminEvents();
    renderCharts();
  } else if (STATE.screen === 'player') {
    app.innerHTML = renderPlayerPage();
    attachPlayerEvents();
  }
  if (STATE.modal) {
    renderModal();
  }
}

// ─── AUTH PAGE ───────────────────────────────────────────────
function renderAuthPage() {
  const tab = STATE.authTab;
  const tabBtn = (id, label) => `
    <button id="auth-tab-${id}" onclick="setAuthTab('${id}')"
      class="flex-1 py-2 text-sm font-600 rounded-lg transition-all ${tab===id ? 'bg-wavestone text-white shadow' : 'text-gray-500 hover:text-wavestone'}">
      ${label}
    </button>`;

  let formContent = '';
  if (tab === 'register') {
    formContent = `
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('email')} <span class="text-wavestone">(@wavestone.com)</span></label>
          <input id="reg-email" type="email" placeholder="prenom.nom@wavestone.com"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="email"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('name')}</label>
          <input id="reg-name" type="text" placeholder="Jean Dupont"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="name"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('password')}</label>
          <input id="reg-pw" type="password" placeholder="••••••••"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="new-password"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('passwordConfirm')}</label>
          <input id="reg-pw2" type="password" placeholder="••••••••"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="new-password"/>
        </div>
        <button onclick="submitRegister()"
          class="w-full wave-gradient text-white font-700 py-3 rounded-xl hover:opacity-90 transition-all shadow-lg mt-2">
          ${t('createAccount')}
        </button>
      </div>`;
  } else if (tab === 'login') {
    formContent = `
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('email')}</label>
          <input id="login-email" type="email" placeholder="prenom.nom@wavestone.com"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="email"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('password')}</label>
          <input id="login-pw" type="password" placeholder="••••••••"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="current-password"/>
        </div>
        <button onclick="submitLogin()"
          class="w-full wave-gradient text-white font-700 py-3 rounded-xl hover:opacity-90 transition-all shadow-lg mt-2">
          ${t('login')}
        </button>
      </div>`;
  } else { // guest
    formContent = `
      <div class="space-y-4">
        <p class="text-sm text-gray-500 bg-blue-50 rounded-xl p-3">${t('guestHint')}</p>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('roomCode')}</label>
          <input id="guest-code" type="text" placeholder="ROOM-001"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all uppercase"
            autocomplete="off"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('teamName')}</label>
          <input id="guest-team" type="text" placeholder="Équipe A"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone focus:border-transparent transition-all"
            autocomplete="off"/>
        </div>
        <button onclick="submitGuest()"
          class="w-full wave-gradient text-white font-700 py-3 rounded-xl hover:opacity-90 transition-all shadow-lg mt-2">
          ${t('joinRoom')}
        </button>
      </div>`;
  }

  return `
    <div class="min-h-screen wave-gradient flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-2xl mb-4 backdrop-blur">
            <span class="text-4xl">🛡️</span>
          </div>
          <h1 class="text-3xl font-800 text-white">${t('appTitle')}</h1>
          <p class="text-white/70 text-sm mt-1 font-500">${t('appSubtitle')}</p>
        </div>

        <!-- Card -->
        <div class="bg-white rounded-3xl shadow-2xl p-8 fade-in">
          <!-- Language switch -->
          <div class="flex justify-end mb-4">
            <div class="flex gap-1 bg-gray-100 rounded-lg p-1">
              <button onclick="setLang('fr')" class="px-3 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='fr' ? 'bg-white shadow text-wavestone' : 'text-gray-400 hover:text-gray-600'}">FR</button>
              <button onclick="setLang('en')" class="px-3 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='en' ? 'bg-white shadow text-wavestone' : 'text-gray-400 hover:text-gray-600'}">EN</button>
            </div>
          </div>

          <!-- Tabs -->
          <div class="flex gap-2 bg-gray-50 rounded-xl p-1.5 mb-6">
            ${tabBtn('register', t('register'))}
            ${tabBtn('login', t('login'))}
            ${tabBtn('guest', t('guestAccess'))}
          </div>

          ${formContent}
        </div>

        <p class="text-center text-white/50 text-xs mt-6">© 2025 Wavestone — CrisisHub v3</p>
      </div>
    </div>`;
}

function attachAuthEvents() {
  // Enter key on inputs
  ['reg-email','reg-name','reg-pw','reg-pw2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key==='Enter') submitRegister(); });
  });
  ['login-email','login-pw'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key==='Enter') submitLogin(); });
  });
  ['guest-code','guest-team'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key==='Enter') submitGuest(); });
  });
}

function setAuthTab(tab) {
  STATE.authTab = tab;
  // DON'T call saveState() here — no need to persist UI state
  renderFull();
}

function setLang(lang) {
  STATE.lang = lang;
  saveState();
  renderFull();
}

function submitRegister() {
  const email = (document.getElementById('reg-email')||{}).value || '';
  const name = (document.getElementById('reg-name')||{}).value || '';
  const pw = (document.getElementById('reg-pw')||{}).value || '';
  const pw2 = (document.getElementById('reg-pw2')||{}).value || '';
  doRegister(email, name, pw, pw2);
}

function submitLogin() {
  const email = (document.getElementById('login-email')||{}).value || '';
  const pw = (document.getElementById('login-pw')||{}).value || '';
  doLogin(email, pw);
}

function submitGuest() {
  const code = (document.getElementById('guest-code')||{}).value || '';
  const team = (document.getElementById('guest-team')||{}).value || '';
  doGuestJoin(code, team);
}

// ─── ADMIN PAGE ───────────────────────────────────────────────
function renderAdminPage() {
  const user = STATE.currentUser;
  const room = getActiveRoom();
  const myRooms = STATE.rooms.filter(r => r.ownerId === user.email);

  if (!room) {
    return renderAdminRoomsPage(myRooms);
  }
  return renderAdminRoomPage(room);
}

function renderAdminRoomsPage(rooms) {
  return `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- Header -->
      <header class="wave-gradient text-white px-6 py-4 flex items-center justify-between shadow-lg">
        <div class="flex items-center gap-3">
          <span class="text-2xl">🛡️</span>
          <div>
            <h1 class="font-800 text-lg">${t('appTitle')}</h1>
            <p class="text-white/70 text-xs">${t('connectedAs')}: ${STATE.currentUser.name}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex gap-1 bg-white/20 rounded-lg p-1">
            <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='fr' ? 'bg-white text-wavestone' : 'text-white/70'}">FR</button>
            <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='en' ? 'bg-white text-wavestone' : 'text-white/70'}">EN</button>
          </div>
          <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-sm font-600 px-4 py-2 rounded-xl transition-all">${t('logout')}</button>
        </div>
      </header>

      <!-- Content -->
      <div class="flex-1 p-6 max-w-4xl mx-auto w-full">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-800 text-wavestone-dark">${t('myRooms')}</h2>
          <button onclick="openCreateRoomModal()"
            class="wave-gradient text-white font-600 px-6 py-2.5 rounded-xl hover:opacity-90 transition-all shadow-lg flex items-center gap-2">
            <span>+</span> ${t('createRoom')}
          </button>
        </div>

        ${rooms.length === 0 ? `
          <div class="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <div class="text-5xl mb-4">🏠</div>
            <p class="text-gray-400 font-500">${t('noRooms')}</p>
            <p class="text-gray-300 text-sm mt-1">Créez votre premier salon pour commencer</p>
          </div>
        ` : `
          <div class="grid gap-4" id="rooms-grid">
            ${rooms.map(room => `
              <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="font-700 text-wavestone-dark text-lg">${room.name}</h3>
                    <p class="text-gray-400 text-xs mt-1">Créé le ${new Date(room.createdAt).toLocaleDateString('fr-FR')} • ${(room.injections||[]).length} injections • ${(room.teams||[]).length} équipes</p>
                  </div>
                  <div class="flex items-center gap-3">
                    <div class="text-right">
                      <p class="text-xs text-gray-400">${t('inviteCode')}</p>
                      <div class="flex items-center gap-2 mt-1">
                        <code class="bg-wavestone-pale text-wavestone font-700 text-sm px-3 py-1 rounded-lg">${room.inviteCode}</code>
                        <button onclick="doCopyInviteCode('${room.inviteCode}')" class="text-gray-400 hover:text-wavestone transition-colors" title="${t('copyCode')}">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                        </button>
                      </div>
                    </div>
                    <button onclick="doOpenRoom('${room.id}')"
                      class="wave-gradient text-white font-600 px-5 py-2 rounded-xl hover:opacity-90 transition-all ml-2">
                      ${t('openRoom')} →
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>`;
}

function renderAdminRooms() {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = renderAdminPage();
    attachAdminEvents();
  }
}

function openCreateRoomModal() {
  STATE.modal = 'createRoom';
  renderModal();
}

function renderAdminRoomPage(room) {
  const tab = STATE.adminTab;
  const sim = STATE.simulation;

  const tabBtn = (id, icon, label) => `
    <button onclick="setAdminTab('${id}')"
      class="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-600 transition-all ${tab===id ? 'bg-white text-wavestone shadow' : 'text-white/70 hover:text-white hover:bg-white/10'}">
      ${icon} ${label}
    </button>`;

  const maxSec = sim.duration * 60;
  const pct = maxSec > 0 ? Math.min(100, Math.round((sim.elapsed / maxSec) * 100)) : 0;
  const publishedCount = getPublishedCount();
  const totalInjections = (room.injections || []).length;
  const pendingCount = totalInjections - publishedCount;

  let tabContent = '';
  if (tab === 'timeline') tabContent = renderTimelineTab(room);
  else if (tab === 'monitoring') tabContent = renderMonitoringTab();
  else if (tab === 'import') tabContent = renderImportTab();
  else if (tab === 'teams') tabContent = renderTeamsTab(room);
  else if (tab === 'settings') tabContent = renderSettingsTab(room);

  return `
    <div class="h-screen flex flex-col overflow-hidden bg-gray-50">
      <!-- Top Header -->
      <header class="wave-gradient text-white px-6 py-3 flex items-center justify-between shadow-lg flex-shrink-0">
        <div class="flex items-center gap-4">
          <button onclick="doBackToRooms()" class="text-white/70 hover:text-white transition-colors text-sm font-500">
            ${t('backToRooms')}
          </button>
          <span class="text-white/30">|</span>
          <div class="flex items-center gap-2">
            <span class="text-xl">🛡️</span>
            <div>
              <h1 class="font-700 text-base">${room.name}</h1>
              <p class="text-white/60 text-xs">${t('inviteCode')}: <strong>${room.inviteCode}</strong></p>
            </div>
          </div>
        </div>

        <!-- Timer Controls -->
        <div class="flex items-center gap-3">
          <div class="bg-white/10 rounded-xl px-4 py-2 text-center" id="timer-display">
            <div class="text-xs text-white/60">${t('elapsed')}</div>
            <div class="font-800 text-lg font-mono">${formatTime(sim.elapsed)}</div>
          </div>
          <div class="flex gap-2">
            ${!sim.running ? `
              <button onclick="startTimer()" class="bg-green-500 hover:bg-green-400 text-white font-600 px-4 py-2 rounded-xl text-sm transition-all">
                ▶ ${sim.elapsed > 0 ? t('resume') : t('play')}
              </button>
            ` : `
              <button onclick="pauseTimer()" class="bg-yellow-500 hover:bg-yellow-400 text-white font-600 px-4 py-2 rounded-xl text-sm transition-all">
                ⏸ ${t('pause')}
              </button>
            `}
            <button onclick="stopTimer()" class="bg-red-500 hover:bg-red-400 text-white font-600 px-4 py-2 rounded-xl text-sm transition-all">
              ⏹ ${t('stop')}
            </button>
            <select id="speed-select" onchange="setSpeed(this.value)"
              class="bg-white/20 border border-white/20 text-white text-sm rounded-xl px-3 py-2">
              <option value="1" ${sim.speed===1?'selected':''}>×1</option>
              <option value="2" ${sim.speed===2?'selected':''}>×2</option>
              <option value="4" ${sim.speed===4?'selected':''}>×4</option>
              <option value="8" ${sim.speed===8?'selected':''}>×8</option>
            </select>
          </div>
          <div class="flex gap-1 bg-white/20 rounded-lg p-1">
            <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='fr' ? 'bg-white text-wavestone' : 'text-white/70'}">FR</button>
            <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='en' ? 'bg-white text-wavestone' : 'text-white/70'}">EN</button>
          </div>
          <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-sm font-600 px-3 py-2 rounded-xl transition-all">${t('logout')}</button>
        </div>
      </header>

      <!-- Progress Bar -->
      <div class="bg-wavestone-dark/80 px-6 py-2 flex items-center gap-4 flex-shrink-0" id="progress-bar-area">
        <div class="flex-1 bg-white/10 rounded-full h-2">
          <div class="bg-white h-2 rounded-full progress-bar" style="width:${pct}%" id="progress-bar-fill"></div>
        </div>
        <span class="text-white/70 text-xs font-600 w-12 text-right" id="progress-pct">${pct}%</span>
        <div class="flex gap-4 text-xs text-white/70">
          <span>📊 ${publishedCount}/${totalInjections}</span>
          <span class="${sim.running ? 'status-live' : ''}">
            ${sim.running ? '🟢 Live' : '⚫ Stop'}
          </span>
        </div>
      </div>

      <!-- Nav Tabs -->
      <nav class="bg-wavestone-dark px-6 py-2 flex gap-2 flex-shrink-0">
        ${tabBtn('timeline', '📋', t('timeline'))}
        ${tabBtn('monitoring', '📊', t('monitoring'))}
        ${tabBtn('import', '📥', t('importExcel'))}
        ${tabBtn('teams', '👥', t('teams'))}
        ${tabBtn('settings', '⚙️', t('settings'))}
      </nav>

      <!-- Main Split View -->
      <div class="flex-1 flex overflow-hidden">
        <!-- Left: Tab Content -->
        <div class="flex-1 overflow-y-auto p-4" id="admin-tab-content">
          ${tabContent}
        </div>
        <!-- Right: Social Simulator -->
        <div class="w-96 border-l border-gray-200 flex flex-col bg-white flex-shrink-0">
          <div class="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <h3 class="font-700 text-wavestone-dark text-sm">${t('simulatorTitle')}</h3>
            <span class="text-xs text-gray-400">${STATE.publishedPosts.length} posts</span>
          </div>
          <div class="flex-1 overflow-y-auto p-3 space-y-3" id="simulator-feed">
            ${renderFeedPosts(STATE.publishedPosts)}
          </div>
        </div>
      </div>
    </div>`;
}

function renderTimerUI() {
  const sim = STATE.simulation;
  const maxSec = sim.duration * 60;
  const pct = maxSec > 0 ? Math.min(100, Math.round((sim.elapsed / maxSec) * 100)) : 0;

  const timerEl = document.getElementById('timer-display');
  if (timerEl) {
    timerEl.innerHTML = `<div class="text-xs text-white/60">${t('elapsed')}</div><div class="font-800 text-lg font-mono">${formatTime(sim.elapsed)}</div>`;
  }
  const bar = document.getElementById('progress-bar-fill');
  if (bar) bar.style.width = pct + '%';
  const pctEl = document.getElementById('progress-pct');
  if (pctEl) pctEl.textContent = pct + '%';

  // Update stats if visible
  const statsEl = document.getElementById('timeline-stats');
  if (statsEl) {
    const publishedCount = getPublishedCount();
    const room = getActiveRoom();
    const totalInjections = room ? (room.injections || []).length : 0;
    statsEl.innerHTML = renderTimelineStats(publishedCount, totalInjections);
  }
}

function setSpeed(v) {
  STATE.simulation.speed = parseInt(v) || 1;
  if (STATE.simulation.running) {
    STATE.simulation.startTime = Date.now() - (STATE.simulation.elapsed * 1000 / STATE.simulation.speed);
  }
  saveState();
}

function setAdminTab(tab) {
  STATE.adminTab = tab;
  const content = document.getElementById('admin-tab-content');
  if (!content) return;
  const room = getActiveRoom();
  if (!room) return;
  if (tab === 'timeline') content.innerHTML = renderTimelineTab(room);
  else if (tab === 'monitoring') { content.innerHTML = renderMonitoringTab(); renderCharts(); }
  else if (tab === 'import') content.innerHTML = renderImportTab();
  else if (tab === 'teams') content.innerHTML = renderTeamsTab(room);
  else if (tab === 'settings') content.innerHTML = renderSettingsTab(room);
  attachAdminTabEvents(tab);

  // Update nav active state
  document.querySelectorAll('nav button').forEach(btn => {
    const id = btn.getAttribute('onclick')?.match(/'(\w+)'/)?.[1];
    if (id === tab) btn.className = btn.className.replace('text-white/70 hover:text-white hover:bg-white/10', 'bg-white text-wavestone shadow');
    else btn.className = btn.className.replace('bg-white text-wavestone shadow', 'text-white/70 hover:text-white hover:bg-white/10');
  });
}

function doBackToRooms() {
  STATE.activeRoomId = null;
  pauseTimer();
  STATE.simulation.elapsed = 0;
  saveState();
  renderFull();
}

// ─── TIMELINE TAB ─────────────────────────────────────────────
function renderTimelineStats(published, total) {
  const pending = total - published;
  return `
    <div class="grid grid-cols-3 gap-3 mb-4">
      <div class="bg-wavestone-pale rounded-xl p-3 text-center">
        <div class="text-2xl font-800 text-wavestone">${total}</div>
        <div class="text-xs text-gray-500 font-500 mt-1">${t('injections')}</div>
      </div>
      <div class="bg-green-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-800 text-green-600">${published}</div>
        <div class="text-xs text-gray-500 font-500 mt-1">${t('published')}</div>
      </div>
      <div class="bg-orange-50 rounded-xl p-3 text-center">
        <div class="text-2xl font-800 text-orange-500">${pending}</div>
        <div class="text-xs text-gray-500 font-500 mt-1">${t('pending')}</div>
      </div>
    </div>`;
}

function renderTimelineTab(room) {
  const injs = room.injections || [];
  const publishedCount = getPublishedCount();
  const sorted = [...injs].sort((a,b) => parseFloat(a.scheduledAt)-parseFloat(b.scheduledAt));

  return `
    <div>
      <div id="timeline-stats">
        ${renderTimelineStats(publishedCount, injs.length)}
      </div>

      <div class="flex items-center justify-between mb-4">
        <h3 class="font-700 text-wavestone-dark">${t('timeline')}</h3>
        <button onclick="openAddInjectionModal()"
          class="wave-gradient text-white text-sm font-600 px-4 py-2 rounded-xl hover:opacity-90 transition-all">
          ${t('addInjection')}
        </button>
      </div>

      ${sorted.length === 0 ? `
        <div class="bg-white rounded-xl p-8 text-center border border-dashed border-gray-200">
          <div class="text-4xl mb-3">📋</div>
          <p class="text-gray-400 text-sm">${t('importExcel')} ou ${t('addInjection').toLowerCase()}</p>
        </div>
      ` : `
        <div class="space-y-2" id="injection-list">
          ${sorted.map(inj => renderInjectionRow(inj)).join('')}
        </div>
      `}
    </div>`;
}

function renderInjectionRow(inj) {
  const color = getPlatformColor(inj.platform);
  const icon = getPlatformIcon(inj.platform);
  const botColors = ['','bg-green-100 text-green-700','bg-yellow-100 text-yellow-700','bg-orange-100 text-orange-700','bg-red-100 text-red-700','bg-purple-100 text-purple-700'];
  const statusDot = inj.published
    ? '<span class="w-2 h-2 rounded-full bg-green-400 flex-shrink-0"></span>'
    : '<span class="w-2 h-2 rounded-full bg-gray-300 flex-shrink-0"></span>';

  return `
    <div class="injection-row bg-white rounded-xl p-3 border-l-4 flex items-center gap-3 group hover:shadow-sm transition-all" style="border-left-color:${color}">
      ${statusDot}
      <div class="w-12 text-center flex-shrink-0">
        <div class="text-xs font-700 text-wavestone">${inj.scheduledAt}min</div>
      </div>
      <div class="flex items-center gap-2 flex-shrink-0">
        <span class="text-base">${icon}</span>
        <span class="text-xs font-600" style="color:${color}">${inj.platform}</span>
      </div>
      <div class="flex-1 min-w-0">
        <div class="text-xs font-600 text-gray-700 truncate">${inj.account}</div>
        <div class="text-xs text-gray-500 truncate">${inj.content}</div>
      </div>
      <div class="flex-shrink-0">
        <span class="injection-pill ${botColors[inj.botIntensity]||botColors[1]}">🤖 ×${inj.botIntensity}</span>
      </div>
      <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button onclick="doFlashPublish('${inj.id}')" title="${t('flashPublish')}"
          class="text-xs bg-wavestone text-white px-2 py-1 rounded-lg hover:opacity-80 transition-all">⚡</button>
        <button onclick="doDeleteInjection('${inj.id}')" title="${t('delete')}"
          class="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-lg hover:bg-red-200 transition-all">✕</button>
      </div>
    </div>`;
}

function renderTimeline() {
  const room = getActiveRoom();
  const content = document.getElementById('admin-tab-content');
  if (content && room && STATE.adminTab === 'timeline') {
    content.innerHTML = renderTimelineTab(room);
  }
}

// ─── MONITORING TAB ───────────────────────────────────────────
function renderMonitoringTab() {
  const injCount = getPublishedCount();
  const noiseCount = STATE.publishedPosts.filter(p => p.type === 'noise').length;
  const playerCount = STATE.playerPosts.length;

  return `
    <div class="space-y-4">
      <div class="grid grid-cols-3 gap-3">
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
          <div class="text-3xl font-800 text-wavestone">${injCount}</div>
          <div class="text-xs text-gray-500 mt-1">Injections publiées</div>
        </div>
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
          <div class="text-3xl font-800 text-orange-500">${noiseCount}</div>
          <div class="text-xs text-gray-500 mt-1">Posts bruit</div>
        </div>
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
          <div class="text-3xl font-800 text-blue-500">${playerCount}</div>
          <div class="text-xs text-gray-500 mt-1">${t('playerPosts')}</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h4 class="font-700 text-wavestone-dark text-sm mb-3">Par plateforme</h4>
          <canvas id="chart-platform" height="200"></canvas>
        </div>
        <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h4 class="font-700 text-wavestone-dark text-sm mb-3">Volume temporel</h4>
          <canvas id="chart-volume" height="200"></canvas>
        </div>
      </div>
      <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
        <h4 class="font-700 text-wavestone-dark text-sm mb-3">Activité joueurs</h4>
        <canvas id="chart-activity" height="120"></canvas>
      </div>
    </div>`;
}

function renderCharts() {
  if (typeof Chart === 'undefined') return;

  // Platform chart
  const ctxP = document.getElementById('chart-platform');
  if (ctxP && !ctxP._chartInstance) {
    const platforms = ['X', 'Facebook', 'Instagram', 'Reddit'];
    const counts = platforms.map(p => STATE.publishedPosts.filter(post => post.platform === p).length);
    ctxP._chartInstance = new Chart(ctxP, {
      type: 'doughnut',
      data: {
        labels: platforms,
        datasets: [{ data: counts, backgroundColor: ['#000','#1877F2','#E4405F','#FF4500'], borderWidth: 0 }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { family: 'Montserrat', size: 11 } } } } }
    });
  } else if (ctxP && ctxP._chartInstance) {
    const platforms = ['X', 'Facebook', 'Instagram', 'Reddit'];
    ctxP._chartInstance.data.datasets[0].data = platforms.map(p => STATE.publishedPosts.filter(post => post.platform === p).length);
    ctxP._chartInstance.update();
  }

  // Volume chart
  const ctxV = document.getElementById('chart-volume');
  if (ctxV && !ctxV._chartInstance) {
    const minutes = Array.from({length: 12}, (_, i) => `${i*5}min`);
    const injData = minutes.map((_, i) => STATE.publishedPosts.filter(p => p.type==='injection' && p.timestamp > Date.now()-((12-i)*5*60000)).length);
    const noiseData = minutes.map((_, i) => STATE.publishedPosts.filter(p => p.type==='noise' && p.timestamp > Date.now()-((12-i)*5*60000)).length);
    ctxV._chartInstance = new Chart(ctxV, {
      type: 'bar',
      data: {
        labels: minutes,
        datasets: [
          { label: 'Injections', data: injData, backgroundColor: '#451DC7' },
          { label: 'Bruit', data: noiseData, backgroundColor: '#FF4500' }
        ]
      },
      options: { responsive: true, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } }, plugins: { legend: { labels: { font: { family: 'Montserrat', size: 11 } } } } }
    });
  }

  // Activity chart
  const ctxA = document.getElementById('chart-activity');
  if (ctxA && !ctxA._chartInstance) {
    ctxA._chartInstance = new Chart(ctxA, {
      type: 'line',
      data: {
        labels: ['0','5','10','15','20','25','30'],
        datasets: [{
          label: t('playerPosts'),
          data: [0,0,0,0,0,0,STATE.playerPosts.length],
          borderColor: '#451DC7',
          backgroundColor: 'rgba(69,29,199,0.1)',
          tension: 0.4, fill: true
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } }, plugins: { legend: { labels: { font: { family: 'Montserrat', size: 11 } } } } }
    });
  }
}

// ─── IMPORT TAB ───────────────────────────────────────────────
function renderImportTab() {
  return `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-700 text-wavestone-dark">${t('importExcel')}</h3>
        <button onclick="downloadTemplate()"
          class="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 font-600 text-sm px-4 py-2 rounded-xl hover:bg-green-100 transition-all">
          ⬇️ ${t('downloadTemplate')}
        </button>
      </div>

      <div id="drop-zone"
        class="border-2 border-dashed border-wavestone/30 rounded-2xl p-10 text-center cursor-pointer hover:border-wavestone hover:bg-wavestone-pale/30 transition-all"
        onclick="document.getElementById('excel-input').click()"
        ondragover="event.preventDefault();this.classList.add('border-wavestone','bg-wavestone-pale/30')"
        ondragleave="this.classList.remove('border-wavestone','bg-wavestone-pale/30')"
        ondrop="event.preventDefault();this.classList.remove('border-wavestone','bg-wavestone-pale/30');if(event.dataTransfer.files[0])handleExcelFile(event.dataTransfer.files[0])">
        <div class="text-5xl mb-3">📊</div>
        <p class="font-600 text-wavestone-dark">${t('dropExcel')}</p>
        <p class="text-xs text-gray-400 mt-1">.xlsx uniquement</p>
        <input id="excel-input" type="file" accept=".xlsx,.xls" class="hidden"
          onchange="if(this.files[0])handleExcelFile(this.files[0])"/>
      </div>

      ${STATE.importData ? renderImportMapping() : ''}
    </div>`;
}

function renderImportMapping() {
  if (!STATE.importData) return '';
  const { headers, rows, mapping } = STATE.importData;
  const fields = ['scheduledAt','platform','account','content','contentEN','mediaType','botIntensity'];
  const fieldLabels = { scheduledAt:'Timestamp (min)', platform:'Plateforme', account:'Compte', content:'Contenu FR', contentEN:'Contenu EN', mediaType:'Type média', botIntensity:'Intensité bots' };

  return `
    <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <h4 class="font-700 text-wavestone-dark mb-4">${t('columnMapping')} — ${rows.length} ${t('rowsDetected')}</h4>
      <div class="space-y-2 mb-5">
        ${fields.map(f => `
          <div class="flex items-center gap-3">
            <label class="w-36 text-xs font-600 text-gray-600 flex-shrink-0">${fieldLabels[f]}</label>
            <select id="map-${f}" onchange="updateMapping('${f}',this.value)"
              class="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none">
              <option value="">— Ignorer —</option>
              ${headers.map(h => `<option value="${h}" ${mapping[f]===h?'selected':''}>${h}</option>`).join('')}
            </select>
          </div>
        `).join('')}
      </div>
      <div class="border border-gray-100 rounded-xl overflow-hidden mb-4">
        <table class="w-full text-xs">
          <thead class="bg-gray-50">
            <tr>${headers.map(h => `<th class="px-3 py-2 text-left font-600 text-gray-600">${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.slice(0,3).map(row => `
              <tr class="border-t border-gray-50 hover:bg-gray-50">
                ${headers.map((_, i) => `<td class="px-3 py-2 text-gray-600 max-w-24 truncate">${row[i]||''}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="flex gap-3">
        <button onclick="doValidateImport()"
          class="flex-1 wave-gradient text-white font-700 py-2.5 rounded-xl hover:opacity-90 transition-all">
          ✓ ${t('validateImport')}
        </button>
        <button onclick="STATE.importData=null;setAdminTab('import')"
          class="px-5 bg-gray-100 text-gray-600 font-600 py-2.5 rounded-xl hover:bg-gray-200 transition-all">
          ${t('cancel')}
        </button>
      </div>
    </div>`;
}

function updateMapping(field, value) {
  if (STATE.importData) STATE.importData.mapping[field] = value;
}

// ─── TEAMS TAB ────────────────────────────────────────────────
function renderTeamsTab(room) {
  const teams = room.teams || [];
  return `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-700 text-wavestone-dark">${t('teamsList')}</h3>
        <div class="bg-wavestone-pale rounded-xl px-4 py-2 text-sm">
          ${t('inviteCode')}: <strong class="text-wavestone">${room.inviteCode}</strong>
          <button onclick="doCopyInviteCode('${room.inviteCode}')" class="ml-2 text-wavestone hover:text-wavestone-dark transition-colors">📋</button>
        </div>
      </div>

      ${teams.length === 0 ? `
        <div class="bg-white rounded-xl p-8 text-center border border-dashed border-gray-200">
          <div class="text-4xl mb-3">👥</div>
          <p class="text-gray-400 text-sm">${t('noTeams')}</p>
          <p class="text-gray-300 text-xs mt-1">Partagez le code <strong>${room.inviteCode}</strong> avec vos équipes</p>
        </div>
      ` : `
        <div class="space-y-2">
          ${teams.map(team => `
            <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
              <div>
                <div class="font-600 text-wavestone-dark">${team.name}</div>
                <div class="text-xs text-gray-400 mt-0.5">Rejoint le ${new Date(team.joinedAt).toLocaleString('fr-FR')}</div>
              </div>
              <code class="bg-wavestone-pale text-wavestone text-xs font-700 px-3 py-1 rounded-lg">${team.code}</code>
            </div>
          `).join('')}
        </div>
      `}
    </div>`;
}

// ─── SETTINGS TAB ─────────────────────────────────────────────
function renderSettingsTab(room) {
  return `
    <div class="space-y-4 max-w-lg">
      <h3 class="font-700 text-wavestone-dark">${t('settings')}</h3>

      <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('exerciseTitle')}</label>
          <input id="settings-title" type="text" value="${room.exerciseTitle||room.name}"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('duration')}</label>
          <input id="settings-duration" type="number" min="5" max="480" value="${room.duration||60}"
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"/>
        </div>
        <div class="border-t border-gray-100 pt-4">
          <div class="flex items-center justify-between mb-3">
            <div>
              <div class="font-600 text-wavestone-dark text-sm">${t('noiseGenerator')}</div>
              <div class="text-xs text-gray-400">${t('noiseIntensity')}: ${room.noiseIntensity||2}/5</div>
            </div>
            <button onclick="toggleNoise()"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${STATE.noiseActive ? 'bg-wavestone' : 'bg-gray-200'}">
              <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${STATE.noiseActive ? 'translate-x-6' : 'translate-x-1'}"></span>
            </button>
          </div>
          <input id="settings-noise" type="range" min="1" max="5" value="${room.noiseIntensity||2}"
            class="w-full accent-wavestone"
            oninput="this.previousElementSibling.querySelector('div:last-child').textContent='${t('noiseIntensity')}: '+this.value+'/5'"/>
        </div>
        <button onclick="saveSettings()"
          class="w-full wave-gradient text-white font-700 py-2.5 rounded-xl hover:opacity-90 transition-all">
          ${t('save')}
        </button>
      </div>
    </div>`;
}

function saveSettings() {
  const room = getActiveRoom();
  if (!room) return;
  const title = document.getElementById('settings-title');
  const duration = document.getElementById('settings-duration');
  const noise = document.getElementById('settings-noise');
  if (title) room.exerciseTitle = title.value;
  if (duration) { room.duration = parseInt(duration.value) || 60; STATE.simulation.duration = room.duration; }
  if (noise) room.noiseIntensity = parseInt(noise.value) || 2;
  saveState();
  showToast(t('save') + ' ✓', 'success');
}

// ─── SOCIAL SIMULATOR ─────────────────────────────────────────
function renderSimulator() {
  const feed = document.getElementById('simulator-feed');
  if (!feed) return;
  feed.innerHTML = renderFeedPosts(STATE.publishedPosts);
  attachFeedEvents();
}

function renderFeedPosts(posts) {
  if (!posts || posts.length === 0) {
    return `<div class="text-center text-gray-300 text-xs mt-8"><div class="text-3xl mb-2">📭</div>En attente de publications...</div>`;
  }
  return posts.slice(0,50).map(post => renderPost(post)).join('');
}

function renderPost(post) {
  const color = getPlatformColor(post.platform);
  const icon = getPlatformIcon(post.platform);
  const typeTag = post.type === 'noise'
    ? '<span class="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-600">🤖 bruit</span>'
    : post.type === 'player'
    ? '<span class="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-600">👤 joueur</span>'
    : '';

  const repliesHtml = (post.replies||[]).map(r => `
    <div class="ml-4 mt-1 border-l-2 border-gray-100 pl-3">
      <span class="text-xs font-600 text-gray-700">${r.author}</span>
      <span class="text-xs text-gray-500 ml-1">${r.content}</span>
    </div>`).join('');

  const replyInputId = `reply-${post.id}`;
  return `
    <div class="post-card bg-white rounded-xl p-3 border border-gray-100 shadow-sm" style="border-left:3px solid ${color}">
      <div class="flex items-start gap-2">
        <div class="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm" style="background:${color}20">
          ${icon}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-700 text-gray-800">${post.account}</span>
            <span class="text-xs px-1.5 py-0.5 rounded font-600 text-white" style="background:${color};font-size:10px">${post.platform}</span>
            ${typeTag}
            <span class="text-xs text-gray-400 ml-auto">${timeAgo(post.timestamp)}</span>
          </div>
          <p class="text-xs text-gray-700 mt-1 leading-relaxed">${post.content}</p>
          ${repliesHtml}
          <div class="flex items-center gap-3 mt-2">
            <button onclick="doLikePost('${post.id}')" class="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1">
              ❤️ ${post.likes||0}
            </button>
            <button class="text-xs text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-1">
              🔁 ${post.shares||0}
            </button>
            <button onclick="toggleReplyInput('${post.id}')" class="text-xs text-gray-400 hover:text-wavestone transition-colors">
              💬 ${t('reply')}
            </button>
          </div>
          <div id="${replyInputId}" class="hidden mt-2 flex gap-2">
            <input type="text" placeholder="${t('writeReply')}"
              class="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-wavestone focus:outline-none"
              onkeydown="if(event.key==='Enter'){sendReply('${post.id}',this);}" />
            <button onclick="sendReplyBtn('${post.id}')"
              class="text-xs bg-wavestone text-white px-2 py-1 rounded-lg hover:opacity-80">↩</button>
          </div>
        </div>
      </div>
    </div>`;
}

function toggleReplyInput(postId) {
  const el = document.getElementById(`reply-${postId}`);
  if (el) el.classList.toggle('hidden');
}

function sendReply(postId, input) {
  doReplyToPost(postId, input.value);
  input.value = '';
}

function sendReplyBtn(postId) {
  const container = document.getElementById(`reply-${postId}`);
  const input = container ? container.querySelector('input') : null;
  if (input) sendReply(postId, input);
}

function attachFeedEvents() {
  // Events are inline onclick — no need for separate attachment
}

// ─── PLAYER PAGE ──────────────────────────────────────────────
function renderPlayerPage() {
  const room = getActiveRoom();
  const posts = STATE.publishedPosts;
  const platforms = ['X', 'Facebook', 'Instagram', 'Reddit'];

  const platformPosts = (p) => posts.filter(post => post.platform === p);

  return `
    <div class="h-screen flex flex-col overflow-hidden bg-gray-100">
      <!-- Header -->
      <header class="wave-gradient text-white px-6 py-3 flex items-center justify-between flex-shrink-0 shadow-lg">
        <div class="flex items-center gap-3">
          <span class="text-xl">🛡️</span>
          <div>
            <h1 class="font-700 text-base">${room ? room.name : 'CrisisHub'}</h1>
            <p class="text-white/60 text-xs">${t('guestMode')}: ${STATE.currentUser ? STATE.currentUser.name : 'Invité'}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          ${STATE.simulation.running ? `<span class="status-live text-xs bg-red-500 text-white px-3 py-1 rounded-full font-700">🔴 LIVE</span>` : ''}
          <div class="flex gap-1 bg-white/20 rounded-lg p-1">
            <button onclick="setLang('fr')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='fr' ? 'bg-white text-wavestone' : 'text-white/70'}">FR</button>
            <button onclick="setLang('en')" class="px-2 py-1 rounded-md text-xs font-700 transition-all ${STATE.lang==='en' ? 'bg-white text-wavestone' : 'text-white/70'}">EN</button>
          </div>
          <button onclick="doLogout()" class="bg-white/20 hover:bg-white/30 text-white text-sm font-600 px-3 py-2 rounded-xl">${t('logout')}</button>
        </div>
      </header>

      <!-- Post composer -->
      <div class="bg-white border-b border-gray-200 p-4 flex-shrink-0">
        <div class="max-w-5xl mx-auto flex gap-3 items-end">
          <textarea id="player-post-input" rows="2"
            placeholder="${t('writePost')}"
            class="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none resize-none"></textarea>
          <select id="player-platform-select" class="border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none">
            ${platforms.map(p => `<option value="${p}">${p}</option>`).join('')}
          </select>
          <button onclick="submitPlayerPost()"
            class="wave-gradient text-white font-600 px-5 py-3 rounded-xl hover:opacity-90 transition-all whitespace-nowrap">
            ${t('publish')}
          </button>
        </div>
      </div>

      <!-- Platform columns -->
      <div class="flex-1 flex overflow-hidden">
        ${platforms.map(p => `
          <div class="flex-1 flex flex-col border-r border-gray-200 last:border-r-0" style="min-width:0">
            <div class="px-4 py-3 border-b border-gray-200 flex-shrink-0 flex items-center gap-2" style="background:${getPlatformColor(p)}15">
              <span class="text-lg">${getPlatformIcon(p)}</span>
              <span class="font-700 text-sm" style="color:${getPlatformColor(p)}">${p}</span>
              <span class="text-xs text-gray-400 ml-auto">${platformPosts(p).length}</span>
            </div>
            <div class="flex-1 overflow-y-auto p-3 space-y-2" id="player-col-${p}">
              ${renderFeedPosts(platformPosts(p))}
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;
}

function attachPlayerEvents() {
  const input = document.getElementById('player-post-input');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submitPlayerPost();
    });
  }
}

function submitPlayerPost() {
  const input = document.getElementById('player-post-input');
  const platformSelect = document.getElementById('player-platform-select');
  if (!input) return;
  doPlayerPost(input.value, platformSelect ? platformSelect.value : 'X');
  input.value = '';
  // Update player columns
  const platforms = ['X', 'Facebook', 'Instagram', 'Reddit'];
  platforms.forEach(p => {
    const col = document.getElementById(`player-col-${p}`);
    if (col) col.innerHTML = renderFeedPosts(STATE.publishedPosts.filter(post => post.platform === p));
  });
}

// ─── MODALS ───────────────────────────────────────────────────
function renderModal() {
  let existing = document.getElementById('modal-overlay');
  if (existing) existing.remove();

  if (!STATE.modal) return;
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

  let content = '';
  if (STATE.modal === 'createRoom') content = renderCreateRoomModal();
  else if (STATE.modal === 'addInjection') content = renderAddInjectionModal();

  overlay.innerHTML = `<div class="modal-box bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">${content}</div>`;
  document.body.appendChild(overlay);
}

function closeModal() {
  STATE.modal = null;
  const el = document.getElementById('modal-overlay');
  if (el) el.remove();
}

function renderCreateRoomModal() {
  return `
    <h3 class="text-lg font-800 text-wavestone-dark mb-5">${t('createRoom')}</h3>
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-600 text-gray-600 mb-1">${t('roomName')}</label>
        <input id="modal-room-name" type="text" placeholder="Exercice de crise cyber Q1 2025"
          class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"
          onkeydown="if(event.key==='Enter')submitCreateRoom()"/>
      </div>
      <div class="flex gap-3 mt-5">
        <button onclick="submitCreateRoom()"
          class="flex-1 wave-gradient text-white font-700 py-3 rounded-xl hover:opacity-90 transition-all">
          ${t('createRoom')}
        </button>
        <button onclick="closeModal()"
          class="px-6 bg-gray-100 text-gray-600 font-600 py-3 rounded-xl hover:bg-gray-200 transition-all">
          ${t('cancel')}
        </button>
      </div>
    </div>`;
}

function submitCreateRoom() {
  const name = (document.getElementById('modal-room-name')||{}).value || '';
  doCreateRoom(name);
  closeModal();
}

function renderAddInjectionModal() {
  return `
    <h3 class="text-lg font-800 text-wavestone-dark mb-5">${t('addInjection')}</h3>
    <div class="space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('scheduledAt')} (min)</label>
          <input id="inj-at" type="number" min="0" placeholder="0"
            class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"/>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('platform')}</label>
          <select id="inj-platform" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none">
            <option>X</option><option>Facebook</option><option>Instagram</option><option>Reddit</option>
          </select>
        </div>
      </div>
      <div>
        <label class="block text-xs font-600 text-gray-600 mb-1">${t('account')}</label>
        <input id="inj-account" type="text" placeholder="@wavestone"
          class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"/>
      </div>
      <div>
        <label class="block text-xs font-600 text-gray-600 mb-1">${t('content')} (FR)</label>
        <textarea id="inj-content" rows="3" placeholder="Contenu de l'injection..."
          class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none resize-none"></textarea>
      </div>
      <div>
        <label class="block text-xs font-600 text-gray-600 mb-1">${t('content')} (EN)</label>
        <textarea id="inj-content-en" rows="2" placeholder="Injection content..."
          class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none resize-none"></textarea>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">Type média</label>
          <select id="inj-media" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none">
            <option value="text">Texte</option><option value="image">Image</option><option value="video">Vidéo</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-600 text-gray-600 mb-1">${t('botIntensity')} (1-5)</label>
          <input id="inj-bots" type="number" min="1" max="5" value="2"
            class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-wavestone focus:outline-none"/>
        </div>
      </div>
      <div class="flex gap-3 mt-4">
        <button onclick="submitAddInjection()"
          class="flex-1 wave-gradient text-white font-700 py-2.5 rounded-xl hover:opacity-90 transition-all">
          ${t('addInjection')}
        </button>
        <button onclick="closeModal()"
          class="px-5 bg-gray-100 text-gray-600 font-600 py-2.5 rounded-xl hover:bg-gray-200 transition-all">
          ${t('cancel')}
        </button>
      </div>
    </div>`;
}

function openAddInjectionModal() {
  STATE.modal = 'addInjection';
  renderModal();
}

function submitAddInjection() {
  const data = {
    scheduledAt: (document.getElementById('inj-at')||{}).value || '0',
    platform: (document.getElementById('inj-platform')||{}).value || 'X',
    account: (document.getElementById('inj-account')||{}).value || '@wavestone',
    content: (document.getElementById('inj-content')||{}).value || '',
    contentEN: (document.getElementById('inj-content-en')||{}).value || '',
    mediaType: (document.getElementById('inj-media')||{}).value || 'text',
    botIntensity: (document.getElementById('inj-bots')||{}).value || '2',
  };
  doAddInjection(data);
  closeModal();
  showToast('Injection ajoutée ✓', 'success');
}

// ─── ADMIN EVENT ATTACHMENT ────────────────────────────────────
function attachAdminEvents() {
  attachAdminTabEvents(STATE.adminTab);
}

function attachAdminTabEvents(tab) {
  // Events are inline — nothing to attach here for current tabs
}

function renderFullAdmin() {
  const app = document.getElementById('app');
  if (!app) return;
  if (STATE.screen === 'admin') {
    app.innerHTML = renderAdminPage();
    attachAdminEvents();
    if (STATE.adminTab === 'monitoring') renderCharts();
  }
}

// ─── INIT ─────────────────────────────────────────────────────
function init() {
  loadState();
  renderFull();
  // Demo: create test room if no rooms exist (for demoing)
  if (STATE.accounts.length === 0 && STATE.rooms.length === 0) {
    // Pre-create a demo account for testing
    const demoAccount = { email: 'demo@wavestone.com', name: 'Demo Organizer', passwordHash: hashPassword('wavestone2024'), createdAt: Date.now() };
    STATE.accounts.push(demoAccount);
    saveState();
  }
}

// Start
document.addEventListener('DOMContentLoaded', init);
