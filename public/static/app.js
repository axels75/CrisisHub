// ============================================================
//  CrisisHub — Application Frontend Complète
//  Wavestone Crisis Simulator
// ============================================================

// ─── Constantes ──────────────────────────────────────────────
const ADMIN_PASSWORD = 'wavestone2024'
const VERSION = '2.0'

// ─── i18n ────────────────────────────────────────────────────
const T = {
  FR: {
    appTitle: 'CrisisHub', appSubtitle: 'Simulateur de Crise Cyber',
    adminLogin: 'Accès Organisateur', playerLogin: "Rejoindre l'exercice",
    password: 'Mot de passe', joinCode: "Code d'invitation",
    teamName: "Nom de l'équipe", login: 'Connexion', join: 'Rejoindre',
    logout: 'Déconnexion', wrongPassword: 'Mot de passe incorrect',
    wrongCode: "Code d'invitation invalide",
    dashboard: 'Dashboard', timeline: 'Timeline', monitoring: 'Monitoring',
    settings: 'Paramètres', exerciseTitle: "Titre de l'exercice",
    duration: 'Durée (min)', start: 'Démarrer', pause: 'Pause',
    resume: 'Reprendre', stop: 'Arrêter', speed: 'Vitesse',
    elapsed: 'Écoulé', remaining: 'Restant', progress: 'Progression',
    injections: 'Injections', published: 'Publiées', pending: 'En attente',
    totalPosts: 'Posts joueurs',
    importExcel: 'Importer Excel', downloadTemplate: 'Télécharger Template',
    dropZone: 'Glissez votre fichier Excel ici ou cliquez',
    columnMapping: 'Mapping des colonnes', fileColumn: 'Colonne du fichier',
    targetField: 'Champ cible', validate: 'Valider & Importer',
    importSuccess: 'injections importées', importError: "Erreur d'import",
    preview: 'Aperçu', rows: 'lignes détectées',
    editInjection: "Modifier", deleteInjection: "Supprimer",
    flashPublish: 'Flash 🚀', scheduleAt: 'À', platform: 'Plateforme',
    account: 'Compte', content: 'Contenu', media: 'Média',
    botIntensity: 'Bots', addInjection: '+ Injection',
    post: 'Publier', reply: 'Répondre', repost: 'Republier',
    like: "J'aime", share: 'Partager',
    writePost: 'Rédiger une annonce officielle...',
    writeReply: 'Écrire une réponse...',
    chooseNetwork: 'Réseau', publishPost: 'Publier', cancel: 'Annuler',
    justNow: "À l'instant", minutesAgo: 'min', hoursAgo: 'h',
    botsActive: 'bots actifs', noPostsYet: 'Aucun post pour le moment...',
    playerActivity: 'Activité Joueurs', injectionActivity: 'Injections publiées',
    perPlatform: 'Par Plateforme', teams: 'Équipes', addTeam: '+ Équipe',
    teamCode: "Code d'invitation", copyCode: 'Copier',
    save: 'Sauvegarder', delete: 'Supprimer', edit: 'Modifier',
    close: 'Fermer', confirm: 'Confirmer', yes: 'Oui', no: 'Non',
    loading: 'Chargement...', noData: 'Aucune donnée',
    exerciseNotStarted: "L'exercice n'a pas encore démarré",
    waitOrganizer: "En attente de l'organisateur...",
    liveExercise: 'Exercice en cours', exercisePaused: 'Exercice en pause',
    exerciseEnded: 'Exercice terminé', langSwitch: 'EN',
  },
  EN: {
    appTitle: 'CrisisHub', appSubtitle: 'Cyber Crisis Simulator',
    adminLogin: 'Organizer Access', playerLogin: 'Join an Exercise',
    password: 'Password', joinCode: 'Invitation Code',
    teamName: 'Team Name', login: 'Login', join: 'Join',
    logout: 'Logout', wrongPassword: 'Wrong password',
    wrongCode: 'Invalid invitation code',
    dashboard: 'Dashboard', timeline: 'Timeline', monitoring: 'Monitoring',
    settings: 'Settings', exerciseTitle: 'Exercise Title',
    duration: 'Duration (min)', start: 'Start', pause: 'Pause',
    resume: 'Resume', stop: 'Stop', speed: 'Speed',
    elapsed: 'Elapsed', remaining: 'Remaining', progress: 'Progress',
    injections: 'Injections', published: 'Published', pending: 'Pending',
    totalPosts: 'Player Posts',
    importExcel: 'Import Excel', downloadTemplate: 'Download Template',
    dropZone: 'Drop your Excel file here or click to import',
    columnMapping: 'Column Mapping', fileColumn: 'File Column',
    targetField: 'Target Field', validate: 'Validate & Import',
    importSuccess: 'injections imported', importError: 'Import error',
    preview: 'Preview', rows: 'rows detected',
    editInjection: 'Edit', deleteInjection: 'Delete',
    flashPublish: 'Flash 🚀', scheduleAt: 'At', platform: 'Platform',
    account: 'Account', content: 'Content', media: 'Media',
    botIntensity: 'Bots', addInjection: '+ Injection',
    post: 'Post', reply: 'Reply', repost: 'Repost',
    like: 'Like', share: 'Share',
    writePost: 'Write an official statement...',
    writeReply: 'Write a reply...',
    chooseNetwork: 'Network', publishPost: 'Publish', cancel: 'Cancel',
    justNow: 'Just now', minutesAgo: 'min', hoursAgo: 'h',
    botsActive: 'bots active', noPostsYet: 'No posts yet...',
    playerActivity: 'Player Activity', injectionActivity: 'Published Injections',
    perPlatform: 'Per Platform', teams: 'Teams', addTeam: '+ Team',
    teamCode: 'Invitation Code', copyCode: 'Copy',
    save: 'Save', delete: 'Delete', edit: 'Edit',
    close: 'Close', confirm: 'Confirm', yes: 'Yes', no: 'No',
    loading: 'Loading...', noData: 'No data',
    exerciseNotStarted: 'Exercise has not started yet',
    waitOrganizer: 'Waiting for organizer...',
    liveExercise: 'Exercise in progress', exercisePaused: 'Exercise paused',
    exerciseEnded: 'Exercise ended', langSwitch: 'FR',
  }
}

// ─── State ────────────────────────────────────────────────────
let STATE = loadState()
let tickerInterval = null
let chartInstances = {}
let currentEditInjection = null
let excelFileData = null

function defaultState() {
  return {
    lang: 'FR', role: null, teamId: null,
    activeTab: 'timeline',
    activePlatform: 'X',
    exercise: {
      id: uid(), title: 'Exercice Crise Cyber — Wavestone',
      startedAt: null, pausedAt: null, elapsedPausedMs: 0,
      speed: 1, isRunning: false, totalDurationMin: 60,
      teams: [
        { id: 'team-a', name: 'Équipe Alpha', joinCode: 'ALPHA42', color: '#451DC7' },
        { id: 'team-b', name: 'Équipe Beta',  joinCode: 'BETA99',  color: '#E63946' },
        { id: 'team-c', name: 'Équipe Gamma', joinCode: 'GAMMA77', color: '#2A9D8F' },
      ]
    },
    injections: [], posts: []
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem('crisishub_v2')
    if (raw) return JSON.parse(raw)
  } catch(e) {}
  return defaultState()
}

function saveState() {
  localStorage.setItem('crisishub_v2', JSON.stringify(STATE))
  render()
}

function t(key) { return (T[STATE.lang] || T.FR)[key] || key }
function uid() { return Math.random().toString(36).slice(2, 11) }

// ─── Helpers temps ────────────────────────────────────────────
function getElapsedSec() {
  const ex = STATE.exercise
  if (!ex.startedAt) return 0
  const now = ex.pausedAt || Date.now()
  return Math.floor(((now - ex.startedAt - ex.elapsedPausedMs) * ex.speed) / 1000)
}

function fmtTime(sec) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function relTime(ts) {
  const diff = Math.floor((Date.now() - ts) / 1000)
  if (diff < 60) return t('justNow')
  if (diff < 3600) return `${Math.floor(diff/60)} ${t('minutesAgo')}`
  return `${Math.floor(diff/3600)} ${t('hoursAgo')}`
}

// ─── Platform config ──────────────────────────────────────────
const PLATFORMS = {
  X: {
    icon: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.254 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    color: '#000', bg: 'bg-black', textColor: 'text-white',
    label: 'X (Twitter)', borderClass: 'platform-x'
  },
  Facebook: {
    icon: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
    color: '#1877F2', bg: 'bg-blue-600', textColor: 'text-white',
    label: 'Facebook', borderClass: 'platform-facebook'
  },
  Instagram: {
    icon: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
    color: '#E4405F', bg: 'instagram-platform', textColor: 'text-white',
    label: 'Instagram', borderClass: 'platform-instagram'
  },
  Reddit: {
    icon: `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/></svg>`,
    color: '#FF4500', bg: 'bg-orange-600', textColor: 'text-white',
    label: 'Reddit', borderClass: 'platform-reddit'
  }
}

// ─── Bots ─────────────────────────────────────────────────────
const BOT_NAMES = ['CyberWatch_FR','InfoLeaks','AnonSec','HackerNews_Bot','VeilleInfo','AlerteRed','DataBreach_Alert','Le_Lanceur','SecureOrNot','ViralPress','TechBuzz_Auto','CrisisTracker','MediaLeaks','InfoRapide','ScanNet','PressePanic','CyberStorm_','ShadowByte','NetAlert_','LeakedData']
const BOT_COMMENTS = {
  FR: ['🚨 Cette info se propage !','Quelqu\'un peut confirmer ? #urgence','Je l\'avais dit... ils auraient dû agir avant.','Partagez max, les gens doivent savoir !','C\'est grave, vraiment grave.','Encore eux... aucune surprise 🙄','Données compromises ?!','Thread en cours 🧵','Source ? Besoin de vérifier avant de RT','Ma DM si vous avez plus d\'infos 👀','La cybersécurité c\'est pas leur priorité','Breaking : nos sources confirment','Retweetez pour informer tout le monde !!','⚠️ Mettez à jour vos mots de passe MAINTENANT','Chaos total dans les équipes IT...'],
  EN: ['🚨 This is spreading fast!','Can anyone confirm? #urgent','I said it... they should have acted sooner.','Share widely, people need to know!','This is serious, really serious.','Them again... no surprise 🙄','Millions of accounts compromised?!','Thread in progress 🧵','Source? Need to verify before RT','DM me if you have more info 👀','Cybersecurity is clearly not their priority','Breaking: sources confirm the incident','Retweet so everyone is informed !!','⚠️ Update your passwords NOW','Total chaos in IT teams right now...']
}

function scheduleBots(injectionId, intensity) {
  if (!intensity) return
  const count = intensity * 3 + Math.floor(Math.random() * intensity * 2)
  const comments = BOT_COMMENTS[STATE.lang] || BOT_COMMENTS.FR
  for (let i = 0; i < count; i++) {
    const delay = ((2000 + Math.random() * 12000) / intensity) * (i + 1)
    setTimeout(() => {
      const post = STATE.posts.find(p => p.injectionId === injectionId)
      if (!post) return
      post.comments = post.comments || []
      post.comments.push({
        id: uid(), authorName: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
        content: comments[Math.floor(Math.random() * comments.length)],
        timestamp: Date.now(), likes: Math.floor(Math.random() * 200)
      })
      post.likes = (post.likes || 0) + Math.floor(Math.random() * 15)
      post.shares = (post.shares || 0) + Math.floor(Math.random() * 4)
      saveState()
    }, delay)
  }
}

// ─── Exercise Engine ──────────────────────────────────────────
function startTicker() {
  if (tickerInterval) return
  tickerInterval = setInterval(() => {
    if (!STATE.exercise.isRunning) return
    const elapsed = getElapsedSec()
    let changed = false
    STATE.injections.forEach(inj => {
      if (!inj.published && inj.timestamp <= elapsed) {
        publishInjection(inj)
        changed = true
      }
    })
    if (changed) saveState()
    // Update timer display without full re-render
    const timerEl = document.getElementById('timer-display')
    if (timerEl) timerEl.textContent = fmtTime(elapsed)
    const progEl = document.getElementById('progress-bar-fill')
    if (progEl) {
      const pct = Math.min(100, (elapsed / (STATE.exercise.totalDurationMin * 60)) * 100)
      progEl.style.width = pct + '%'
    }
    const pctEl = document.getElementById('progress-pct')
    if (pctEl) {
      const pct = Math.min(100, (elapsed / (STATE.exercise.totalDurationMin * 60)) * 100)
      pctEl.textContent = Math.round(pct) + '%'
    }
  }, 500)
}

function stopTicker() {
  if (tickerInterval) { clearInterval(tickerInterval); tickerInterval = null }
}

function publishInjection(inj) {
  inj.published = true
  inj.publishedAt = Date.now()
  const post = buildPost(inj)
  STATE.posts.unshift(post)
  scheduleBots(inj.id, inj.botIntensity)
  showToast(`📡 Publication: ${inj.accountName} sur ${inj.platform}`, 'wavestone')
}

function buildPost(inj) {
  return {
    id: uid(), injectionId: inj.id, platform: inj.platform,
    accountName: inj.accountName, avatarUrl: inj.avatarUrl,
    content: STATE.lang === 'FR' ? inj.contentFR : inj.contentEN,
    mediaType: inj.mediaType || 'None', mediaUrl: inj.mediaUrl,
    timestamp: Date.now(), likes: Math.floor(Math.random() * 80),
    shares: Math.floor(Math.random() * 30), comments: [], isPlayerPost: false
  }
}

// ─── Toast ────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container')
  if (!container) return
  const colors = {
    success: 'bg-green-500 text-white', error: 'bg-red-500 text-white',
    wavestone: 'bg-wavestone text-white', warning: 'bg-yellow-500 text-white'
  }
  const toast = document.createElement('div')
  toast.className = `toast ${colors[type] || colors.success} fade-in`
  toast.textContent = msg
  container.appendChild(toast)
  setTimeout(() => toast.remove(), 3500)
}

// ─── RENDER PRINCIPAL ─────────────────────────────────────────
function render() {
  const app = document.getElementById('app')
  if (!app) return

  if (!STATE.role) { app.innerHTML = renderLogin(); return }
  if (STATE.role === 'admin') { app.innerHTML = renderAdminLayout(); initAdmin(); return }
  if (STATE.role === 'player') { app.innerHTML = renderPlayerLayout(); initPlayer(); return }
}

// ═══════════════════════════════════════════════════════════════
//  LOGIN PAGE
// ═══════════════════════════════════════════════════════════════
function renderLogin() {
  return `
<div class="h-screen w-screen flex items-center justify-center wave-gradient relative overflow-hidden">
  <!-- Décoration fond -->
  <div class="absolute inset-0 overflow-hidden pointer-events-none">
    <div class="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full"></div>
    <div class="absolute -bottom-20 -left-20 w-60 h-60 bg-white/5 rounded-full"></div>
    <div class="absolute top-1/2 left-1/4 w-40 h-40 bg-white/3 rounded-full"></div>
  </div>
  
  <!-- Logo + Titre -->
  <div class="relative z-10 w-full max-w-sm px-4">
    <div class="text-center mb-10">
      <div class="inline-flex items-center justify-center w-20 h-20 bg-white/15 backdrop-blur rounded-2xl mb-4 shadow-2xl">
        <span class="text-4xl">🛡️</span>
      </div>
      <h1 class="text-3xl font-black text-white tracking-tight">${t('appTitle')}</h1>
      <p class="text-white/70 text-sm mt-1 font-medium">${t('appSubtitle')}</p>
      <div class="mt-2 inline-block px-3 py-1 bg-white/10 rounded-full text-white/60 text-xs">
        Wavestone — Simulation Crise Cyber
      </div>
    </div>
    
    <!-- Tabs -->
    <div class="glass rounded-2xl p-1 flex mb-6">
      <button onclick="switchLoginTab('admin')" id="tab-admin"
        class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all active"
        style="background:rgba(255,255,255,0.15); color:white">
        🎯 ${t('adminLogin')}
      </button>
      <button onclick="switchLoginTab('player')" id="tab-player"
        class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
        style="color:rgba(255,255,255,0.6)">
        👥 ${t('playerLogin')}
      </button>
    </div>

    <!-- Admin Form -->
    <div id="form-admin" class="glass rounded-2xl p-6 space-y-4">
      <div>
        <label class="block text-white/70 text-xs font-semibold mb-1.5 uppercase tracking-wide">${t('password')}</label>
        <input type="password" id="admin-pwd" placeholder="••••••••••••"
          class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-transparent"
          onkeydown="if(event.key==='Enter') doAdminLogin()"/>
      </div>
      <div id="admin-error" class="hidden text-red-300 text-xs font-medium px-1">${t('wrongPassword')}</div>
      <button onclick="doAdminLogin()"
        class="w-full py-3 bg-white text-wavestone-dark font-bold rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm">
        ${t('login')} →
      </button>
      <p class="text-white/40 text-xs text-center">Demo: wavestone2024</p>
    </div>

    <!-- Player Form -->
    <div id="form-player" class="hidden glass rounded-2xl p-6 space-y-4">
      <div>
        <label class="block text-white/70 text-xs font-semibold mb-1.5 uppercase tracking-wide">${t('teamName')}</label>
        <input type="text" id="player-name" placeholder="Ex: Mon Équipe"
          class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-white/40"/>
      </div>
      <div>
        <label class="block text-white/70 text-xs font-semibold mb-1.5 uppercase tracking-wide">${t('joinCode')}</label>
        <input type="text" id="player-code" placeholder="Ex: ALPHA42" 
          class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-white/40"
          onkeydown="if(event.key==='Enter') doPlayerLogin()"/>
      </div>
      <div id="player-error" class="hidden text-red-300 text-xs font-medium px-1">${t('wrongCode')}</div>
      <button onclick="doPlayerLogin()"
        class="w-full py-3 bg-white text-wavestone-dark font-bold rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm">
        ${t('join')} →
      </button>
      <div class="text-white/40 text-xs text-center space-y-1">
        <p>Codes démo: ALPHA42 · BETA99 · GAMMA77</p>
      </div>
    </div>

    <!-- Lang Switch -->
    <div class="mt-4 text-center">
      <button onclick="toggleLang()" class="text-white/50 hover:text-white/80 text-xs font-medium transition-colors">
        🌐 ${t('langSwitch')}
      </button>
    </div>
  </div>
</div>`
}

window.switchLoginTab = (tab) => {
  document.getElementById('form-admin').classList.toggle('hidden', tab !== 'admin')
  document.getElementById('form-player').classList.toggle('hidden', tab !== 'player')
  const tabA = document.getElementById('tab-admin')
  const tabP = document.getElementById('tab-player')
  if (tab === 'admin') {
    tabA.style.background = 'rgba(255,255,255,0.15)'; tabA.style.color = 'white'
    tabP.style.background = 'transparent'; tabP.style.color = 'rgba(255,255,255,0.6)'
  } else {
    tabP.style.background = 'rgba(255,255,255,0.15)'; tabP.style.color = 'white'
    tabA.style.background = 'transparent'; tabA.style.color = 'rgba(255,255,255,0.6)'
  }
}

window.doAdminLogin = () => {
  const pwd = document.getElementById('admin-pwd')?.value
  if (pwd === ADMIN_PASSWORD) {
    STATE.role = 'admin'
    saveState()
    startTicker()
  } else {
    document.getElementById('admin-error')?.classList.remove('hidden')
    setTimeout(() => document.getElementById('admin-error')?.classList.add('hidden'), 2000)
  }
}

window.doPlayerLogin = () => {
  const code = document.getElementById('player-code')?.value?.toUpperCase()
  const team = STATE.exercise.teams.find(t => t.joinCode.toUpperCase() === code)
  if (team) {
    STATE.role = 'player'
    STATE.teamId = team.id
    saveState()
    startTicker()
  } else {
    document.getElementById('player-error')?.classList.remove('hidden')
    setTimeout(() => document.getElementById('player-error')?.classList.add('hidden'), 2000)
  }
}

window.toggleLang = () => { STATE.lang = STATE.lang === 'FR' ? 'EN' : 'FR'; saveState() }
window.doLogout = () => { stopTicker(); STATE.role = null; STATE.teamId = null; saveState() }

// ═══════════════════════════════════════════════════════════════
//  ADMIN LAYOUT
// ═══════════════════════════════════════════════════════════════
function renderAdminLayout() {
  const ex = STATE.exercise
  const elapsed = getElapsedSec()
  const totalSec = ex.totalDurationMin * 60
  const pct = Math.min(100, (elapsed / totalSec) * 100)
  const publishedCount = STATE.injections.filter(i => i.published).length
  const pendingCount = STATE.injections.filter(i => !i.published).length
  const team = STATE.exercise.teams.find(t => t.id === STATE.teamId)

  return `
<div class="h-screen flex overflow-hidden bg-gray-50">
  <!-- ─── SIDEBAR ─────────────────────────────────────── -->
  <aside class="w-64 wave-gradient flex flex-col flex-shrink-0 shadow-2xl">
    <!-- Logo -->
    <div class="p-6 border-b border-white/10">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center text-xl">🛡️</div>
        <div>
          <div class="text-white font-black text-lg leading-none">CrisisHub</div>
          <div class="text-white/50 text-xs mt-0.5">Organisateur</div>
        </div>
      </div>
    </div>

    <!-- Nav -->
    <nav class="flex-1 p-4 space-y-1">
      ${['timeline','monitoring','settings'].map(tab => `
      <button onclick="setAdminTab('${tab}')" id="nav-${tab}"
        class="sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 text-sm font-medium transition-all ${STATE.activeTab === tab ? 'active text-white' : ''}">
        ${tab === 'timeline' ? '📋' : tab === 'monitoring' ? '📊' : '⚙️'}
        <span>${t(tab)}</span>
        ${tab === 'timeline' && pendingCount > 0 ? `<span class="ml-auto bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">${pendingCount}</span>` : ''}
      </button>`).join('')}
    </nav>

    <!-- Controls Bas -->
    <div class="p-4 border-t border-white/10 space-y-3">
      <!-- Chrono -->
      <div class="bg-white/10 rounded-xl p-3">
        <div class="text-white/60 text-xs font-semibold uppercase tracking-wide mb-1">${t('elapsed')}</div>
        <div id="timer-display" class="text-white font-black text-2xl font-mono">${fmtTime(elapsed)}</div>
        <div class="mt-2 bg-white/10 rounded-full h-1.5">
          <div id="progress-bar-fill" class="bg-white rounded-full h-1.5 progress-bar" style="width:${pct}%"></div>
        </div>
        <div class="flex justify-between mt-1">
          <span id="progress-pct" class="text-white/50 text-xs">${Math.round(pct)}%</span>
          <span class="text-white/50 text-xs">${ex.totalDurationMin} min</span>
        </div>
      </div>

      <!-- Play/Pause/Stop -->
      <div class="flex gap-2">
        ${!ex.isRunning && !ex.startedAt ? `
        <button onclick="doStart()" class="flex-1 bg-green-500 hover:bg-green-400 text-white py-2 rounded-xl text-xs font-bold transition-all">
          ▶ ${t('start')}
        </button>` : ex.isRunning ? `
        <button onclick="doPause()" class="flex-1 bg-yellow-500 hover:bg-yellow-400 text-white py-2 rounded-xl text-xs font-bold transition-all">
          ⏸ ${t('pause')}
        </button>
        <button onclick="doStop()" class="bg-red-500 hover:bg-red-400 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all">
          ⏹
        </button>` : `
        <button onclick="doResume()" class="flex-1 bg-green-500 hover:bg-green-400 text-white py-2 rounded-xl text-xs font-bold transition-all">
          ▶ ${t('resume')}
        </button>
        <button onclick="doStop()" class="bg-red-500 hover:bg-red-400 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all">
          ⏹
        </button>`}
      </div>

      <!-- Speed -->
      <div class="flex items-center gap-2">
        <span class="text-white/60 text-xs">${t('speed')}:</span>
        ${[1,2,4].map(s => `
        <button onclick="setSpeed(${s})" class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${ex.speed === s ? 'bg-white text-wavestone' : 'bg-white/10 text-white/70 hover:bg-white/20'}">
          x${s}
        </button>`).join('')}
      </div>

      <!-- Lang + Logout -->
      <div class="flex gap-2">
        <button onclick="toggleLang()" class="flex-1 bg-white/10 hover:bg-white/20 text-white/80 py-2 rounded-xl text-xs font-medium transition-all">
          🌐 ${t('langSwitch')}
        </button>
        <button onclick="doLogout()" class="bg-white/10 hover:bg-white/20 text-white/80 px-3 py-2 rounded-xl text-xs transition-all">
          🚪
        </button>
      </div>
    </div>
  </aside>

  <!-- ─── MAIN CONTENT ───────────────────────────────────── -->
  <main class="flex-1 flex flex-col overflow-hidden">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 class="text-xl font-black text-wavestone-dark">${ex.title}</h1>
        <div class="flex items-center gap-3 mt-1">
          ${ex.isRunning ? `<span class="flex items-center gap-1.5 text-xs font-semibold text-green-600"><span class="w-2 h-2 bg-green-500 rounded-full status-live"></span>${t('liveExercise')}</span>` : ex.startedAt ? `<span class="text-xs font-semibold text-yellow-600">⏸ ${t('exercisePaused')}</span>` : `<span class="text-xs font-semibold text-gray-400">⭕ ${t('exerciseNotStarted')}</span>`}
          <span class="text-gray-300">|</span>
          <span class="text-xs text-gray-500">${publishedCount}/${STATE.injections.length} injections</span>
          <span class="text-gray-300">|</span>
          <span class="text-xs text-gray-500">${STATE.posts.filter(p=>p.isPlayerPost).length} posts joueurs</span>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <button onclick="openImporter()" class="flex items-center gap-2 px-4 py-2 bg-wavestone text-white rounded-xl text-sm font-semibold hover:bg-wavestone-dark transition-all shadow-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
          ${t('importExcel')}
        </button>
        <button onclick="addManualInjection()" class="flex items-center gap-2 px-4 py-2 border border-wavestone text-wavestone rounded-xl text-sm font-semibold hover:bg-wavestone-pale transition-all">
          + ${t('addInjection')}
        </button>
      </div>
    </header>

    <!-- Tab Content -->
    <div class="flex-1 overflow-hidden">
      <div id="tab-timeline" class="${STATE.activeTab === 'timeline' ? '' : 'hidden'} h-full">${renderTimelineTab()}</div>
      <div id="tab-monitoring" class="${STATE.activeTab === 'monitoring' ? '' : 'hidden'} h-full">${renderMonitoringTab()}</div>
      <div id="tab-settings" class="${STATE.activeTab === 'settings' ? '' : 'hidden'} h-full">${renderSettingsTab()}</div>
    </div>
  </main>
</div>
${renderImporterModal()}
${renderInjectionEditModal()}
`
}

window.setAdminTab = (tab) => {
  STATE.activeTab = tab
  saveState()
}

// ─── Controls exercice ────────────────────────────────────────
window.doStart = () => {
  const title = document.getElementById('setting-title')?.value || STATE.exercise.title
  const dur = parseInt(document.getElementById('setting-duration')?.value || STATE.exercise.totalDurationMin)
  STATE.exercise.title = title
  STATE.exercise.totalDurationMin = dur
  STATE.exercise.startedAt = Date.now()
  STATE.exercise.pausedAt = null
  STATE.exercise.elapsedPausedMs = 0
  STATE.exercise.isRunning = true
  saveState()
  showToast('🚀 ' + t('liveExercise'), 'wavestone')
}
window.doPause = () => {
  STATE.exercise.pausedAt = Date.now()
  STATE.exercise.isRunning = false
  saveState()
  showToast('⏸ ' + t('exercisePaused'), 'warning')
}
window.doResume = () => {
  STATE.exercise.elapsedPausedMs += Date.now() - STATE.exercise.pausedAt
  STATE.exercise.pausedAt = null
  STATE.exercise.isRunning = true
  saveState()
  showToast('▶ ' + t('liveExercise'), 'wavestone')
}
window.doStop = () => {
  if (!confirm(t('confirm') + ' ?')) return
  STATE.exercise.isRunning = false
  STATE.exercise.startedAt = null
  STATE.exercise.pausedAt = null
  STATE.exercise.elapsedPausedMs = 0
  saveState()
  showToast('⏹ ' + t('exerciseEnded'), 'error')
}
window.setSpeed = (s) => { STATE.exercise.speed = s; saveState() }

// ─── TIMELINE TAB ─────────────────────────────────────────────
function renderTimelineTab() {
  const injections = [...STATE.injections].sort((a, b) => a.timestamp - b.timestamp)
  const elapsed = getElapsedSec()

  return `
<div class="h-full overflow-y-auto p-6">
  ${injections.length === 0 ? `
  <div class="flex flex-col items-center justify-center h-64 text-gray-400">
    <div class="text-6xl mb-4">📋</div>
    <p class="font-medium">${t('noData')}</p>
    <p class="text-sm mt-1">Importez un fichier Excel ou ajoutez des injections manuellement</p>
  </div>` : `
  <div class="space-y-2">
    ${injections.map((inj, i) => renderInjectionRow(inj, elapsed, i)).join('')}
  </div>`}
</div>`
}

function renderInjectionRow(inj, elapsed, index) {
  const pl = PLATFORMS[inj.platform] || PLATFORMS.X
  const isNext = !inj.published && STATE.injections.filter(i => !i.published).indexOf(inj) === 0
  const botColors = ['','badge-bot-1','badge-bot-2','badge-bot-3','badge-bot-4','badge-bot-5']
  const content = STATE.lang === 'FR' ? inj.contentFR : inj.contentEN

  return `
<div class="injection-row bg-white rounded-xl border ${inj.published ? 'border-green-200 bg-green-50/30' : isNext ? 'border-wavestone/40 shadow-md' : 'border-gray-200'} p-4 transition-all">
  <div class="flex items-start gap-4">
    <!-- Timeline indicator -->
    <div class="flex flex-col items-center mt-1">
      <div class="timeline-dot w-4 h-4 rounded-full border-2 flex-shrink-0 ${inj.published ? 'bg-green-500 border-green-500' : isNext ? 'bg-wavestone border-wavestone active' : 'bg-white border-gray-300'}"></div>
      <div class="w-0.5 h-full bg-gray-200 mt-1 flex-1 min-h-4"></div>
    </div>

    <!-- Contenu -->
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-2 flex-wrap">
        <!-- Timestamp -->
        <span class="text-xs font-black text-wavestone-dark font-mono bg-wavestone-pale px-2 py-0.5 rounded-lg">
          ${fmtTime(inj.timestamp)}
        </span>
        <!-- Platform badge -->
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-white ${pl.bg}">
          ${pl.icon} ${inj.platform}
        </span>
        <!-- Account -->
        <span class="text-sm font-semibold text-gray-700">${inj.accountName}</span>
        <!-- Status -->
        ${inj.published ? `<span class="ml-auto text-xs font-semibold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">✅ ${t('published')}</span>` : isNext ? `<span class="ml-auto text-xs font-semibold text-wavestone bg-wavestone-pale px-2 py-0.5 rounded-full">⏳ Prochaine</span>` : `<span class="ml-auto text-xs text-gray-400">${t('pending')}</span>`}
        <!-- Bot intensity -->
        ${inj.botIntensity > 0 ? `<span class="injection-pill ${botColors[inj.botIntensity]}">🤖 x${inj.botIntensity}</span>` : ''}
      </div>

      <!-- Contenu message -->
      <p class="text-sm text-gray-700 line-clamp-2 leading-relaxed">${content}</p>

      ${inj.mediaUrl ? `<div class="mt-2 text-xs text-gray-400">📎 Média: ${inj.mediaType}</div>` : ''}
    </div>

    <!-- Actions -->
    <div class="flex gap-2 flex-shrink-0">
      ${!inj.published ? `
      <button onclick="flashPublish('${inj.id}')" title="${t('flashPublish')}"
        class="flex items-center gap-1 px-3 py-1.5 bg-wavestone text-white rounded-lg text-xs font-bold hover:bg-wavestone-dark transition-all">
        🚀 Flash
      </button>` : ''}
      <button onclick="editInjection('${inj.id}')" title="${t('editInjection')}"
        class="p-1.5 text-gray-400 hover:text-wavestone hover:bg-wavestone-pale rounded-lg transition-all">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
      </button>
      <button onclick="deleteInjection('${inj.id}')" title="${t('deleteInjection')}"
        class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </button>
    </div>
  </div>
</div>`
}

window.flashPublish = (id) => {
  const inj = STATE.injections.find(i => i.id === id)
  if (!inj) return
  publishInjection(inj)
  saveState()
}

window.deleteInjection = (id) => {
  if (!confirm(t('confirm') + ' ?')) return
  STATE.injections = STATE.injections.filter(i => i.id !== id)
  saveState()
}

// ─── MONITORING TAB ───────────────────────────────────────────
function renderMonitoringTab() {
  const platformCounts = { X: 0, Facebook: 0, Instagram: 0, Reddit: 0 }
  STATE.posts.forEach(p => { if (platformCounts[p.platform] !== undefined) platformCounts[p.platform]++ })

  return `
<div class="h-full overflow-y-auto p-6">
  <!-- Stats Cards -->
  <div class="grid grid-cols-4 gap-4 mb-6">
    ${[
      { label: t('published'), val: STATE.injections.filter(i=>i.published).length, icon: '📡', color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
      { label: t('pending'), val: STATE.injections.filter(i=>!i.published).length, icon: '⏳', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' },
      { label: t('totalPosts'), val: STATE.posts.filter(p=>p.isPlayerPost).length, icon: '👥', color: 'text-wavestone', bg: 'bg-wavestone-pale border-wavestone/20' },
      { label: 'Total Commentaires', val: STATE.posts.reduce((s,p)=>s+(p.comments||[]).length,0), icon: '💬', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
    ].map(s => `
    <div class="bg-white border ${s.bg} rounded-xl p-4">
      <div class="text-2xl mb-2">${s.icon}</div>
      <div class="text-3xl font-black ${s.color}">${s.val}</div>
      <div class="text-xs text-gray-500 font-medium mt-1">${s.label}</div>
    </div>`).join('')}
  </div>

  <!-- Charts -->
  <div class="grid grid-cols-2 gap-6">
    <div class="bg-white border border-gray-200 rounded-xl p-5">
      <h3 class="font-bold text-gray-800 mb-4">${t('perPlatform')}</h3>
      <canvas id="chart-platform" height="200"></canvas>
    </div>
    <div class="bg-white border border-gray-200 rounded-xl p-5">
      <h3 class="font-bold text-gray-800 mb-4">Activité dans le temps</h3>
      <canvas id="chart-activity" height="200"></canvas>
    </div>
  </div>

  <!-- Live Feed Posts joueurs -->
  <div class="mt-6 bg-white border border-gray-200 rounded-xl p-5">
    <h3 class="font-bold text-gray-800 mb-4">Posts Joueurs Récents</h3>
    ${STATE.posts.filter(p=>p.isPlayerPost).slice(0,5).map(p => `
    <div class="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${PLATFORMS[p.platform]?.bg || 'bg-gray-400'}">
        ${p.platform[0]}
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-gray-800">${p.accountName}</span>
          <span class="text-xs text-gray-400">${relTime(p.timestamp)}</span>
        </div>
        <p class="text-sm text-gray-600 truncate">${p.content}</p>
      </div>
    </div>`).join('') || `<p class="text-gray-400 text-sm">${t('noPostsYet')}</p>`}
  </div>
</div>`
}

function initMonitoringCharts() {
  const platformCounts = { X: 0, Facebook: 0, Instagram: 0, Reddit: 0 }
  STATE.posts.forEach(p => { if (platformCounts[p.platform] !== undefined) platformCounts[p.platform]++ })

  // Destroy existing charts
  Object.values(chartInstances).forEach(c => c.destroy())
  chartInstances = {}

  const platformCanvas = document.getElementById('chart-platform')
  if (platformCanvas) {
    chartInstances.platform = new Chart(platformCanvas, {
      type: 'doughnut',
      data: {
        labels: Object.keys(platformCounts),
        datasets: [{ data: Object.values(platformCounts), backgroundColor: ['#000','#1877F2','#E4405F','#FF4500'], borderWidth: 0 }]
      },
      options: { responsive: true, plugins: { legend: { position: 'right', labels: { font: { family: 'Montserrat', size: 12 } } } } }
    })
  }

  // Activité temporelle (posts par minute)
  const activityCanvas = document.getElementById('chart-activity')
  if (activityCanvas) {
    const buckets = {}
    STATE.posts.forEach(p => {
      const min = Math.floor((Date.now() - p.timestamp) / 60000)
      const key = `${min}m ago`
      buckets[key] = (buckets[key] || 0) + 1
    })
    const labels = Object.keys(buckets).slice(0, 10).reverse()
    const data = labels.map(k => buckets[k])
    chartInstances.activity = new Chart(activityCanvas, {
      type: 'bar',
      data: {
        labels, datasets: [
          { label: 'Posts', data, backgroundColor: '#451DC720', borderColor: '#451DC7', borderWidth: 2, borderRadius: 6 }
        ]
      },
      options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#f3f4f6' } }, x: { grid: { display: false } } } }
    })
  }
}

// ─── SETTINGS TAB ─────────────────────────────────────────────
function renderSettingsTab() {
  const ex = STATE.exercise
  return `
<div class="h-full overflow-y-auto p-6 space-y-6">
  <!-- Config exercice -->
  <div class="bg-white border border-gray-200 rounded-xl p-6">
    <h3 class="font-bold text-gray-800 mb-4 flex items-center gap-2">⚙️ Configuration de l'exercice</h3>
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">${t('exerciseTitle')}</label>
        <input id="setting-title" type="text" value="${ex.title}"
          class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 focus:border-wavestone"/>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">${t('duration')}</label>
        <input id="setting-duration" type="number" value="${ex.totalDurationMin}" min="5" max="480"
          class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 focus:border-wavestone"/>
      </div>
    </div>
    <div class="flex gap-3 mt-4">
      <button onclick="saveSettings()" class="px-5 py-2.5 bg-wavestone text-white rounded-xl text-sm font-semibold hover:bg-wavestone-dark transition-all">
        ${t('save')}
      </button>
      <button onclick="resetAll()" class="px-5 py-2.5 border border-red-300 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-all">
        🗑️ Réinitialiser tout
      </button>
    </div>
  </div>

  <!-- Teams -->
  <div class="bg-white border border-gray-200 rounded-xl p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="font-bold text-gray-800 flex items-center gap-2">👥 ${t('teams')}</h3>
      <button onclick="showAddTeam()" class="px-4 py-2 bg-wavestone text-white rounded-xl text-sm font-semibold hover:bg-wavestone-dark transition-all">
        ${t('addTeam')}
      </button>
    </div>
    <div class="space-y-3" id="teams-list">
      ${ex.teams.map(team => `
      <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div class="w-4 h-4 rounded-full flex-shrink-0" style="background:${team.color}"></div>
        <div class="flex-1">
          <div class="font-semibold text-gray-800 text-sm">${team.name}</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="font-mono text-xs bg-gray-200 px-2 py-0.5 rounded font-bold">${team.joinCode}</span>
            <button onclick="copyCode('${team.joinCode}')" class="text-xs text-wavestone hover:underline font-medium">${t('copyCode')}</button>
          </div>
        </div>
        <button onclick="deleteTeam('${team.id}')" class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>`).join('')}
    </div>
    <div id="add-team-form" class="hidden mt-4 flex gap-3">
      <input id="new-team-name" type="text" placeholder="Nom de l'équipe"
        class="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30"/>
      <button onclick="addTeam()" class="px-5 py-2.5 bg-wavestone text-white rounded-xl text-sm font-semibold hover:bg-wavestone-dark transition-all">${t('save')}</button>
    </div>
  </div>
</div>`
}

window.saveSettings = () => {
  STATE.exercise.title = document.getElementById('setting-title')?.value || STATE.exercise.title
  STATE.exercise.totalDurationMin = parseInt(document.getElementById('setting-duration')?.value) || STATE.exercise.totalDurationMin
  saveState()
  showToast('✅ ' + t('save'), 'success')
}

window.resetAll = () => {
  if (!confirm('Réinitialiser tout l\'exercice ? Cette action est irréversible.')) return
  STATE.injections = []; STATE.posts = []
  STATE.exercise.startedAt = null; STATE.exercise.pausedAt = null
  STATE.exercise.elapsedPausedMs = 0; STATE.exercise.isRunning = false
  saveState()
  showToast('🔄 Exercice réinitialisé', 'warning')
}

window.showAddTeam = () => { document.getElementById('add-team-form')?.classList.toggle('hidden') }
window.addTeam = () => {
  const name = document.getElementById('new-team-name')?.value?.trim()
  if (!name) return
  const code = name.substring(0,4).toUpperCase() + Math.floor(Math.random()*99)
  const colors = ['#451DC7','#E63946','#2A9D8F','#F4A261','#8338EC','#06D6A0']
  STATE.exercise.teams.push({ id: uid(), name, joinCode: code, color: colors[STATE.exercise.teams.length % colors.length] })
  saveState()
  showToast('✅ Équipe ajoutée: ' + code, 'success')
}
window.deleteTeam = (id) => {
  STATE.exercise.teams = STATE.exercise.teams.filter(t => t.id !== id)
  saveState()
}
window.copyCode = (code) => {
  navigator.clipboard?.writeText(code)
  showToast('📋 Code copié: ' + code, 'success')
}

// ─── INJECTION EDIT MODAL ─────────────────────────────────────
function renderInjectionEditModal() {
  return `
<div id="injection-edit-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm modal-overlay">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto modal-box">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-black text-wavestone-dark">✏️ Modifier l'injection</h2>
      <button onclick="closeInjectionEdit()" class="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
    </div>
    <div id="injection-edit-body"></div>
  </div>
</div>`
}

window.editInjection = (id) => {
  currentEditInjection = STATE.injections.find(i => i.id === id)
  if (!currentEditInjection) return
  const inj = currentEditInjection
  document.getElementById('injection-edit-body').innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Heure (sec)</label>
          <input id="edit-ts" type="number" value="${inj.timestamp}" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30"/>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Plateforme</label>
          <select id="edit-plat" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30">
            ${['X','Facebook','Instagram','Reddit'].map(p => `<option value="${p}" ${inj.platform === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Compte</label>
          <input id="edit-account" type="text" value="${inj.accountName}" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30"/>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Intensité bots (0-5)</label>
          <input id="edit-bot" type="number" min="0" max="5" value="${inj.botIntensity}" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30"/>
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Contenu FR</label>
        <textarea id="edit-contentfr" rows="3" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 resize-none">${inj.contentFR}</textarea>
      </div>
      <div>
        <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Contenu EN</label>
        <textarea id="edit-contenten" rows="3" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 resize-none">${inj.contentEN}</textarea>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Type Média</label>
          <select id="edit-media-type" class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30">
            ${['None','Image','Video','Link'].map(m => `<option value="${m}" ${inj.mediaType === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">URL Média</label>
          <input id="edit-media-url" type="text" value="${inj.mediaUrl || ''}" placeholder="https://..." class="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30"/>
        </div>
      </div>
      <div class="flex gap-3 pt-2">
        <button onclick="saveInjectionEdit()" class="flex-1 bg-wavestone text-white py-3 rounded-xl font-bold hover:bg-wavestone-dark transition-all">${t('save')}</button>
        <button onclick="closeInjectionEdit()" class="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-all">${t('cancel')}</button>
      </div>
    </div>`
  document.getElementById('injection-edit-modal')?.classList.remove('hidden')
}

window.saveInjectionEdit = () => {
  if (!currentEditInjection) return
  const idx = STATE.injections.findIndex(i => i.id === currentEditInjection.id)
  if (idx === -1) return
  STATE.injections[idx] = {
    ...STATE.injections[idx],
    timestamp: parseInt(document.getElementById('edit-ts')?.value) || 0,
    platform: document.getElementById('edit-plat')?.value || 'X',
    accountName: document.getElementById('edit-account')?.value || 'Anonyme',
    botIntensity: parseInt(document.getElementById('edit-bot')?.value) || 0,
    contentFR: document.getElementById('edit-contentfr')?.value || '',
    contentEN: document.getElementById('edit-contenten')?.value || '',
    mediaType: document.getElementById('edit-media-type')?.value || 'None',
    mediaUrl: document.getElementById('edit-media-url')?.value || undefined,
  }
  STATE.injections.sort((a, b) => a.timestamp - b.timestamp)
  currentEditInjection = null
  document.getElementById('injection-edit-modal')?.classList.add('hidden')
  saveState()
  showToast('✅ Injection modifiée', 'success')
}

window.closeInjectionEdit = () => {
  document.getElementById('injection-edit-modal')?.classList.add('hidden')
  currentEditInjection = null
}

window.addManualInjection = () => {
  const newInj = {
    id: uid(), timestamp: 0, platform: 'X', accountName: 'Nouveau Compte',
    contentFR: 'Contenu FR...', contentEN: 'Content EN...',
    mediaType: 'None', botIntensity: 2, published: false
  }
  STATE.injections.push(newInj)
  STATE.activeTab = 'timeline'
  saveState()
  editInjection(newInj.id)
}

// ─── IMPORTER MODAL ───────────────────────────────────────────
function renderImporterModal() {
  return `
<div id="importer-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm modal-overlay">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8 modal-box">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-black text-wavestone-dark flex items-center gap-3">
        <span class="text-2xl">📊</span> ${t('importExcel')}
      </h2>
      <button onclick="closeImporter()" class="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
    </div>

    <!-- Download Template -->
    <button onclick="downloadTemplate()"
      class="mb-6 flex items-center gap-2 px-5 py-3 bg-wavestone-pale text-wavestone border border-wavestone/30 rounded-xl hover:bg-wavestone/10 transition-all text-sm font-semibold">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
      ${t('downloadTemplate')} (CrisisHub_Template.xlsx)
    </button>

    <!-- Drop Zone -->
    <div id="drop-zone"
      class="border-2 border-dashed border-wavestone/40 rounded-2xl p-12 text-center cursor-pointer hover:border-wavestone hover:bg-wavestone/3 transition-all"
      ondrop="handleFileDrop(event)" ondragover="event.preventDefault()"
      onclick="document.getElementById('excel-file-input').click()">
      <div class="text-5xl mb-4">📁</div>
      <p class="text-gray-600 font-semibold">${t('dropZone')}</p>
      <p class="text-gray-400 text-sm mt-2">.xlsx, .xls — Colonnes: Timestamp, Platform, Account_Name, Content_FR, Content_EN, Media_Type, Media_URL, Bot_Intensity</p>
    </div>
    <input type="file" id="excel-file-input" accept=".xlsx,.xls" class="hidden" onchange="handleFileInput(event)"/>

    <!-- Mapping Panel -->
    <div id="mapping-panel" class="hidden mt-6">
      <div id="preview-info" class="text-sm text-gray-500 mb-4 font-medium"></div>
      <h3 class="text-lg font-black text-wavestone-dark mb-4">🔗 ${t('columnMapping')}</h3>
      <div id="mapping-grid" class="grid grid-cols-2 gap-3 mb-6"></div>
      <div id="import-errors" class="hidden p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 mb-4"></div>
      <div class="flex gap-3">
        <button onclick="validateAndImport()"
          class="flex-1 bg-wavestone text-white py-3 rounded-xl font-black hover:bg-wavestone-dark transition-all">
          ✅ ${t('validate')}
        </button>
        <button onclick="closeImporter()"
          class="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium">
          ${t('cancel')}
        </button>
      </div>
    </div>
  </div>
</div>`
}

window.openImporter = () => {
  excelFileData = null
  document.getElementById('mapping-panel')?.classList.add('hidden')
  document.getElementById('drop-zone')?.classList.remove('hidden')
  document.getElementById('importer-modal')?.classList.remove('hidden')
}

window.closeImporter = () => {
  document.getElementById('importer-modal')?.classList.add('hidden')
  excelFileData = null
}

window.downloadTemplate = () => {
  const TEMPLATE_COLUMNS = ['Timestamp','Platform','Account_Name','Content_FR','Content_EN','Media_Type','Media_URL','Bot_Intensity']
  const TEMPLATE_DATA = [
    ['00:05','X','CyberWatch_FR','ALERTE: Fuite de données massive détectée sur les serveurs de TechCorp. Millions de comptes compromis. 🚨 #databreach','ALERT: Massive data breach detected on TechCorp servers. Millions of accounts compromised. 🚨 #databreach','None','','4'],
    ['00:15','Facebook','Le Monde Cyber','Notre journaliste confirme: des hackers auraient pénétré les systèmes internes. L\'entreprise refuse de communiquer.','Our journalist confirms: hackers allegedly penetrated internal systems. The company refuses to communicate.','Image','https://picsum.photos/600/400?random=1','3'],
    ['00:30','Instagram','infosec_daily','Screenshot des données volées circulant sur les forums underground... #hacked #databreach','Screenshot of stolen data circulating on underground forums... #hacked #databreach','Image','https://picsum.photos/600/400?random=2','5'],
    ['01:00','Reddit','r/cybersecurity','[MEGATHREAD] TechCorp Data Breach - Tout ce que nous savons. Mise à jour toutes les heures.','[MEGATHREAD] TechCorp Data Breach - Everything we know. Updated hourly.','None','','2'],
    ['01:30','X','Hacker_Shadow_','Nous avons vos données. 48h pour négocier. #ransomware #TechCorp','We have your data. 48h to negotiate. #ransomware #TechCorp','None','','5'],
  ]
  const ws_data = [TEMPLATE_COLUMNS, ...TEMPLATE_DATA]
  const ws = {}
  ws_data.forEach((row, r) => row.forEach((cell, c) => {
    const ref = XLSX.utils.encode_cell({c, r})
    ws[ref] = { v: cell, t: 's' }
  }))
  ws['!ref'] = XLSX.utils.encode_range({ s: {c:0,r:0}, e: {c:TEMPLATE_COLUMNS.length-1, r:ws_data.length-1} })
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Injections')
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'CrisisHub_Template.xlsx'; a.click()
  URL.revokeObjectURL(url)
}

window.handleFileDrop = (e) => {
  e.preventDefault()
  const file = e.dataTransfer?.files?.[0]
  if (file) processExcelFile(file)
}

window.handleFileInput = (e) => {
  const file = e.target?.files?.[0]
  if (file) processExcelFile(file)
}

function processExcelFile(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const wb = XLSX.read(data, { type: 'array' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json(ws, { header: 1 })
      if (json.length < 2) { showToast('Fichier vide', 'error'); return }
      const headers = json[0].map(h => String(h || '').trim())
      const rows = json.slice(1).filter(r => r.some(c => c !== undefined && c !== ''))
      excelFileData = { headers, rows }
      document.getElementById('drop-zone')?.classList.add('hidden')
      document.getElementById('preview-info').textContent = `📄 ${file.name} — ${rows.length} ${t('rows')}`
      renderMappingGrid(headers)
      document.getElementById('mapping-panel')?.classList.remove('hidden')
    } catch(err) {
      showToast(t('importError') + ': ' + err.message, 'error')
    }
  }
  reader.readAsArrayBuffer(file)
}

const MAPPING_FIELDS = [
  { key: 'timestamp', label: 'Timestamp', hint: 'MM:SS' },
  { key: 'platform', label: 'Plateforme', hint: 'X/Facebook/Instagram/Reddit' },
  { key: 'accountName', label: 'Nom du compte', hint: 'Auteur' },
  { key: 'contentFR', label: 'Contenu FR', hint: 'Message français' },
  { key: 'contentEN', label: 'Contenu EN', hint: 'Message anglais' },
  { key: 'mediaType', label: 'Type Média', hint: 'None/Image/Video' },
  { key: 'mediaUrl', label: 'URL Média', hint: 'Optionnel' },
  { key: 'botIntensity', label: 'Intensité Bots', hint: '0-5' },
]

function autoMapHeaders(headers) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const find = (...keys) => headers.find(h => keys.some(k => norm(h).includes(norm(k)))) || ''
  return {
    timestamp: find('timestamp','time','heure','temps'),
    platform: find('platform','plateforme','reseau'),
    accountName: find('account','auteur','author','name','compte'),
    contentFR: find('content_fr','contentfr','message_fr','content fr'),
    contentEN: find('content_en','contenten','message_en','content en'),
    mediaType: find('media_type','mediatype','media','type'),
    mediaUrl: find('media_url','mediaurl','url','image','video'),
    botIntensity: find('bot_intensity','botintensity','bot','intensity','bruit'),
  }
}

function renderMappingGrid(headers) {
  const autoMap = autoMapHeaders(headers)
  const grid = document.getElementById('mapping-grid')
  if (!grid) return
  grid.innerHTML = MAPPING_FIELDS.map(field => `
    <div class="bg-gray-50 border border-gray-200 rounded-xl p-3">
      <div class="text-xs font-bold text-wavestone-dark mb-1">${field.label}</div>
      <div class="text-xs text-gray-400 mb-2">${field.hint}</div>
      <select id="map-${field.key}" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-wavestone/30 bg-white">
        <option value="">— Non mappé —</option>
        ${headers.map(h => `<option value="${h}" ${h === autoMap[field.key] ? 'selected' : ''}>${h}</option>`).join('')}
      </select>
    </div>`).join('')
}

window.validateAndImport = () => {
  if (!excelFileData) return
  const { headers, rows } = excelFileData
  const mapping = {}
  MAPPING_FIELDS.forEach(f => { mapping[f.key] = document.getElementById(`map-${f.key}`)?.value || '' })

  const errors = []
  const injections = []
  const idx = key => headers.indexOf(key)
  const get = (row, field) => {
    const col = mapping[field]
    if (!col) return ''
    const i = idx(col)
    return i >= 0 ? String(row[i] || '').trim() : ''
  }
  const parseTs = val => {
    const s = String(val || '').trim()
    const parts = s.split(':').map(Number)
    if (parts.length === 2) return parts[0]*60 + parts[1]
    if (parts.length === 3) return parts[0]*3600 + parts[1]*60 + parts[2]
    const n = parseFloat(s); return isNaN(n) ? 0 : n
  }
  const parsePlat = val => {
    const s = String(val||'').toLowerCase()
    if (s==='x'||s.includes('twitter')) return 'X'
    if (s.includes('face')||s==='fb') return 'Facebook'
    if (s.includes('insta')||s==='ig') return 'Instagram'
    if (s.includes('reddit')||s==='rd') return 'Reddit'
    return 'X'
  }
  const parseMedia = val => {
    const s = String(val||'').toLowerCase()
    if (s.includes('image')||s.includes('img')||s.includes('photo')) return 'Image'
    if (s.includes('video')||s.includes('vid')) return 'Video'
    if (s.includes('link')||s.includes('url')) return 'Link'
    return 'None'
  }

  rows.forEach((row, i) => {
    const cfr = get(row, 'contentFR'), cen = get(row, 'contentEN')
    if (!cfr && !cen) { errors.push(`Ligne ${i+2}: contenu vide`); return }
    injections.push({
      id: uid(), timestamp: parseTs(get(row,'timestamp')),
      platform: parsePlat(get(row,'platform')),
      accountName: get(row,'accountName') || 'Compte Anonyme',
      contentFR: cfr || cen, contentEN: cen || cfr,
      mediaType: parseMedia(get(row,'mediaType')),
      mediaUrl: get(row,'mediaUrl') || undefined,
      botIntensity: Math.min(5, Math.max(0, parseInt(get(row,'botIntensity'))||2)),
      published: false
    })
  })

  const errDiv = document.getElementById('import-errors')
  if (errors.length > 0 && errDiv) {
    errDiv.textContent = errors.slice(0,5).join(' | ')
    errDiv.classList.remove('hidden')
  }
  if (injections.length === 0) { showToast('Aucune injection valide', 'error'); return }

  STATE.injections.push(...injections)
  STATE.injections.sort((a,b) => a.timestamp - b.timestamp)
  STATE.activeTab = 'timeline'
  closeImporter()
  saveState()
  showToast(`✅ ${injections.length} ${t('importSuccess')}`, 'success')
}

// ─── initAdmin ────────────────────────────────────────────────
function initAdmin() {
  if (STATE.activeTab === 'monitoring') setTimeout(initMonitoringCharts, 100)
}

// ═══════════════════════════════════════════════════════════════
//  PLAYER LAYOUT
// ═══════════════════════════════════════════════════════════════
function renderPlayerLayout() {
  const ex = STATE.exercise
  const team = ex.teams.find(t => t.id === STATE.teamId)
  const platforms = ['X','Facebook','Instagram','Reddit']

  return `
<div class="h-screen flex flex-col overflow-hidden bg-gray-100">
  <!-- Header Player -->
  <header class="wave-gradient px-6 py-3 flex items-center justify-between flex-shrink-0 shadow-lg">
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center text-lg">🛡️</div>
        <span class="text-white font-black text-lg">CrisisHub</span>
      </div>
      <div class="w-px h-6 bg-white/20"></div>
      ${team ? `<div class="flex items-center gap-2">
        <div class="w-3 h-3 rounded-full" style="background:${team.color}"></div>
        <span class="text-white/80 text-sm font-semibold">${team.name}</span>
      </div>` : ''}
    </div>

    <div class="flex items-center gap-3">
      <!-- Status exercice -->
      <div class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full">
        ${ex.isRunning ? `<span class="w-2 h-2 bg-green-400 rounded-full status-live"></span><span class="text-white text-xs font-semibold">${t('liveExercise')}</span>` : ex.startedAt ? `<span class="text-yellow-300 text-xs font-semibold">⏸ ${t('exercisePaused')}</span>` : `<span class="text-white/60 text-xs">${t('exerciseNotStarted')}</span>`}
      </div>
      <!-- Chrono -->
      <div class="text-white/80 text-sm font-mono font-bold" id="player-timer">${fmtTime(getElapsedSec())}</div>
      <!-- Lang + Logout -->
      <button onclick="toggleLang()" class="text-white/60 hover:text-white text-xs transition-colors">🌐</button>
      <button onclick="doLogout()" class="text-white/60 hover:text-white text-xs transition-colors">🚪</button>
    </div>
  </header>

  <!-- Platform Switcher -->
  <div class="bg-white border-b border-gray-200 px-6 py-0 flex items-center gap-1 flex-shrink-0">
    ${platforms.map(pl => {
      const p = PLATFORMS[pl]
      const postCount = STATE.posts.filter(p => p.platform === pl).length
      return `
      <button onclick="setPlatform('${pl}')" id="plat-tab-${pl}"
        class="nav-tab flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all border-b-2 ${STATE.activePlatform === pl ? 'border-wavestone text-wavestone' : 'border-transparent text-gray-500 hover:text-gray-700'}">
        <span class="flex items-center gap-1.5">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded text-white ${p.bg}" style="${pl === 'Instagram' ? 'background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)' : ''}">
            ${p.icon}
          </span>
          ${pl}
        </span>
        ${postCount > 0 ? `<span class="bg-gray-200 text-gray-600 text-xs px-1.5 py-0.5 rounded-full font-bold">${postCount}</span>` : ''}
      </button>`
    }).join('')}
    
    <div class="ml-auto">
      <button onclick="openPostComposer()"
        class="flex items-center gap-2 px-5 py-2 bg-wavestone text-white rounded-xl text-sm font-bold hover:bg-wavestone-dark transition-all shadow-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        ${t('post')}
      </button>
    </div>
  </div>

  <!-- Feed Principal -->
  <div class="flex-1 overflow-y-auto" id="social-feed">
    ${renderSocialFeed(STATE.activePlatform)}
  </div>
</div>
${renderPostComposerModal()}
${renderReplyModal()}
`
}

window.setPlatform = (pl) => {
  STATE.activePlatform = pl
  saveState()
  const feed = document.getElementById('social-feed')
  if (feed) { feed.innerHTML = renderSocialFeed(pl); initPlayerTimer() }
  // Update tabs
  ;['X','Facebook','Instagram','Reddit'].forEach(p => {
    const tab = document.getElementById(`plat-tab-${p}`)
    if (tab) {
      tab.className = tab.className.replace(/border-wavestone text-wavestone|border-transparent text-gray-500 hover:text-gray-700/g, '')
      if (p === pl) tab.className += ' border-wavestone text-wavestone'
      else tab.className += ' border-transparent text-gray-500 hover:text-gray-700'
    }
  })
}

// ─── Social Feed ──────────────────────────────────────────────
function renderSocialFeed(platform) {
  const posts = STATE.posts.filter(p => p.platform === platform)

  if (posts.length === 0) {
    return `<div class="flex flex-col items-center justify-center h-64 text-gray-400">
      <div class="text-6xl mb-4">${PLATFORMS[platform]?.icon || '📱'}</div>
      <p class="font-medium">${t('noPostsYet')}</p>
      ${!STATE.exercise.isRunning && !STATE.exercise.startedAt ? `<p class="text-sm mt-1">${t('waitOrganizer')}</p>` : ''}
    </div>`
  }

  const topLevelPosts = posts.filter(p => !p.parentId)
  return `<div class="max-w-2xl mx-auto py-4 px-4 space-y-4">
    ${topLevelPosts.map(post => renderPostCard(post, platform)).join('')}
  </div>`
}

function renderPostCard(post, platform) {
  const pl = PLATFORMS[platform]
  const replies = STATE.posts.filter(p => p.parentId === post.id && p.platform === platform)
  const botCount = (post.comments || []).length

  const avatarLetter = (post.accountName || '?')[0].toUpperCase()
  const avatarBg = post.isPlayerPost ? '#451DC7' : (pl?.color || '#888')

  return `
<div class="post-card bg-white rounded-2xl border border-gray-200 overflow-hidden fade-in">
  ${renderPlatformHeader(platform, post)}
  
  <div class="p-5">
    <!-- Author -->
    <div class="flex items-start gap-3 mb-3">
      <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm"
        style="background:${avatarBg}">
        ${avatarLetter}
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-bold text-gray-900 text-sm">${post.accountName}</span>
          ${!post.isPlayerPost ? `<svg class="w-4 h-4 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` : ''}
          ${post.isPlayerPost ? `<span class="text-xs bg-wavestone-pale text-wavestone px-2 py-0.5 rounded-full font-semibold">Joueur</span>` : ''}
        </div>
        <div class="text-gray-400 text-xs mt-0.5">${relTime(post.timestamp)}</div>
      </div>
    </div>

    <!-- Content -->
    <p class="text-gray-800 text-sm leading-relaxed mb-3 whitespace-pre-line">${post.content}</p>

    <!-- Media -->
    ${post.mediaType === 'Image' && post.mediaUrl ? `
    <div class="rounded-xl overflow-hidden mb-3 bg-gray-100">
      <img src="${post.mediaUrl}" alt="media" class="w-full max-h-72 object-cover" onerror="this.style.display='none'"/>
    </div>` : ''}

    <!-- Bots -->
    ${botCount > 0 ? `
    <div class="text-xs text-gray-400 mb-2 flex items-center gap-1">
      🤖 <span>${botCount} ${t('botsActive')}</span>
    </div>` : ''}

    <!-- Stats -->
    <div class="flex items-center gap-6 pt-2 border-t border-gray-100">
      <button onclick="likePost('${post.id}')" class="flex items-center gap-1.5 text-gray-500 hover:text-red-500 text-xs font-medium transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        <span id="likes-${post.id}">${post.likes || 0}</span>
      </button>
      <button onclick="openReply('${post.id}', '${platform}')" class="flex items-center gap-1.5 text-gray-500 hover:text-wavestone text-xs font-medium transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
        ${(replies.length + botCount) > 0 ? `<span>${replies.length + botCount}</span>` : t('reply')}
      </button>
      <button class="flex items-center gap-1.5 text-gray-500 hover:text-green-600 text-xs font-medium transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
        ${post.shares || 0}
      </button>
    </div>

    <!-- Bot Comments preview -->
    ${botCount > 0 ? `
    <div class="mt-3 space-y-2 border-t border-gray-100 pt-3">
      ${(post.comments || []).slice(-2).map(c => `
      <div class="flex items-start gap-2">
        <div class="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">${c.authorName[0]}</div>
        <div class="flex-1 bg-gray-50 rounded-lg px-3 py-2">
          <span class="text-xs font-semibold text-gray-700">${c.authorName} </span>
          <span class="text-xs text-gray-600">${c.content}</span>
          <div class="text-xs text-gray-400 mt-0.5">❤️ ${c.likes} · ${relTime(c.timestamp)}</div>
        </div>
      </div>`).join('')}
    </div>` : ''}

    <!-- Thread Réponses joueurs -->
    ${replies.length > 0 ? `
    <div class="mt-3 space-y-3 border-l-2 border-wavestone/30 pl-4 ml-3">
      ${replies.map(reply => renderReplyCard(reply)).join('')}
    </div>` : ''}
  </div>
</div>`
}

function renderPlatformHeader(platform, post) {
  const pl = PLATFORMS[platform]
  const headers = {
    X: `<div class="h-1 bg-black"></div>`,
    Facebook: `<div class="h-1 bg-blue-600"></div>`,
    Instagram: `<div class="h-1" style="background:linear-gradient(90deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)"></div>`,
    Reddit: `<div class="h-1 bg-orange-600"></div>`,
  }
  return headers[platform] || ''
}

function renderReplyCard(reply) {
  return `
<div class="flex items-start gap-2 fade-in">
  <div class="w-8 h-8 rounded-full bg-wavestone flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
    ${(reply.accountName || '?')[0].toUpperCase()}
  </div>
  <div class="flex-1 bg-wavestone-pale rounded-xl px-3 py-2">
    <div class="text-xs font-bold text-wavestone">${reply.accountName}</div>
    <p class="text-sm text-gray-700 mt-0.5">${reply.content}</p>
    <div class="text-xs text-gray-400 mt-1">${relTime(reply.timestamp)}</div>
  </div>
</div>`
}

window.likePost = (id) => {
  const post = STATE.posts.find(p => p.id === id)
  if (post) { post.likes++; saveState(); const el = document.getElementById(`likes-${id}`); if(el) el.textContent = post.likes }
}

// ─── Post Composer Modal ──────────────────────────────────────
function renderPostComposerModal() {
  return `
<div id="post-composer-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm modal-overlay">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 modal-box">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-black text-wavestone-dark">📣 ${t('post')}</h2>
      <button onclick="closePostComposer()" class="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
    </div>
    
    <!-- Platform Selector -->
    <div class="mb-4">
      <label class="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">${t('chooseNetwork')}</label>
      <div class="flex gap-2">
        ${['X','Facebook','Instagram','Reddit'].map(pl => {
          const p = PLATFORMS[pl]
          return `<button onclick="selectComposerPlatform('${pl}')" id="comp-${pl}"
            class="flex-1 flex flex-col items-center gap-1 py-2 rounded-xl border-2 transition-all text-xs font-semibold ${STATE.activePlatform === pl ? 'border-wavestone bg-wavestone-pale text-wavestone' : 'border-gray-200 text-gray-500 hover:border-gray-300'}"
            style="${STATE.activePlatform === pl ? '' : ''}">
            <span class="inline-flex items-center justify-center w-6 h-6 rounded-full text-white ${p.bg}" style="${pl === 'Instagram' ? 'background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)' : ''}">${p.icon}</span>
            ${pl}
          </button>`
        }).join('')}
      </div>
    </div>

    <!-- Content -->
    <div class="mb-5">
      <label class="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">${t('content')}</label>
      <textarea id="composer-content" rows="5" maxlength="500"
        class="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 focus:border-wavestone resize-none"
        placeholder="${t('writePost')}"
        oninput="document.getElementById('char-count').textContent=this.value.length"></textarea>
      <div class="text-right text-xs text-gray-400 mt-1"><span id="char-count">0</span>/500</div>
    </div>

    <div class="flex gap-3">
      <button onclick="submitPost()"
        class="flex-1 bg-wavestone text-white py-3 rounded-xl font-black hover:bg-wavestone-dark transition-all">
        🚀 ${t('publishPost')}
      </button>
      <button onclick="closePostComposer()"
        class="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium">
        ${t('cancel')}
      </button>
    </div>
  </div>
</div>`
}

function renderReplyModal() {
  return `
<div id="reply-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm modal-overlay">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 modal-box">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-black text-wavestone-dark">💬 ${t('reply')}</h2>
      <button onclick="closeReply()" class="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
    </div>
    <div id="reply-context" class="bg-gray-50 rounded-xl p-4 mb-4 text-sm text-gray-600 italic"></div>
    <textarea id="reply-content" rows="4" maxlength="280"
      class="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-wavestone/30 resize-none mb-4"
      placeholder="${t('writeReply')}"></textarea>
    <div class="flex gap-3">
      <button onclick="submitReply()"
        class="flex-1 bg-wavestone text-white py-3 rounded-xl font-black hover:bg-wavestone-dark transition-all">
        🚀 ${t('reply')}
      </button>
      <button onclick="closeReply()"
        class="px-6 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium">
        ${t('cancel')}
      </button>
    </div>
  </div>
</div>`
}

let replyTargetId = null, replyPlatform = null

window.openPostComposer = () => { document.getElementById('post-composer-modal')?.classList.remove('hidden') }
window.closePostComposer = () => { document.getElementById('post-composer-modal')?.classList.add('hidden') }
window.selectComposerPlatform = (pl) => {
  STATE.activePlatform = pl
  ;['X','Facebook','Instagram','Reddit'].forEach(p => {
    const btn = document.getElementById(`comp-${p}`)
    if (!btn) return
    btn.className = btn.className.replace(/border-wavestone bg-wavestone-pale text-wavestone|border-gray-200 text-gray-500 hover:border-gray-300/g, '')
    if (p === pl) btn.className += ' border-wavestone bg-wavestone-pale text-wavestone'
    else btn.className += ' border-gray-200 text-gray-500 hover:border-gray-300'
  })
}

window.submitPost = () => {
  const content = document.getElementById('composer-content')?.value?.trim()
  if (!content) { showToast('Contenu requis', 'error'); return }
  const team = STATE.exercise.teams.find(t => t.id === STATE.teamId)
  const post = {
    id: uid(), platform: STATE.activePlatform,
    accountName: `🏢 ${team?.name || 'Mon Équipe'}`,
    content, mediaType: 'None', timestamp: Date.now(),
    likes: 0, shares: 0, comments: [], isPlayerPost: true, teamId: STATE.teamId
  }
  STATE.posts.unshift(post)
  closePostComposer()
  saveState()
  showToast('✅ Post publié sur ' + STATE.activePlatform, 'success')
  const feed = document.getElementById('social-feed')
  if (feed) feed.innerHTML = renderSocialFeed(STATE.activePlatform)
}

window.openReply = (postId, platform) => {
  replyTargetId = postId; replyPlatform = platform
  const post = STATE.posts.find(p => p.id === postId)
  const ctx = document.getElementById('reply-context')
  if (ctx && post) ctx.innerHTML = `<strong>${post.accountName}</strong>: "${post.content.substring(0,100)}..."`
  document.getElementById('reply-modal')?.classList.remove('hidden')
}

window.closeReply = () => { document.getElementById('reply-modal')?.classList.add('hidden'); replyTargetId = null }

window.submitReply = () => {
  const content = document.getElementById('reply-content')?.value?.trim()
  if (!content || !replyTargetId) return
  const team = STATE.exercise.teams.find(t => t.id === STATE.teamId)
  const reply = {
    id: uid(), platform: replyPlatform || STATE.activePlatform,
    accountName: `🏢 ${team?.name || 'Mon Équipe'}`,
    content, mediaType: 'None', timestamp: Date.now(),
    likes: 0, shares: 0, comments: [], isPlayerPost: true,
    teamId: STATE.teamId, parentId: replyTargetId
  }
  STATE.posts.unshift(reply)
  closeReply()
  saveState()
  showToast('✅ Réponse publiée', 'success')
  const feed = document.getElementById('social-feed')
  if (feed) feed.innerHTML = renderSocialFeed(replyPlatform || STATE.activePlatform)
}

// ─── initPlayer ───────────────────────────────────────────────
function initPlayer() {
  initPlayerTimer()
}

function initPlayerTimer() {
  const timerEl = document.getElementById('player-timer')
  if (timerEl) {
    clearInterval(window._playerTimerInterval)
    window._playerTimerInterval = setInterval(() => {
      if (timerEl) timerEl.textContent = fmtTime(getElapsedSec())
    }, 1000)
  }
}

// ─── Boot ─────────────────────────────────────────────────────
function init() {
  render()
  if (STATE.role) startTicker()
  // Polling pour les updates cross-tab simulé
  setInterval(() => {
    const fresh = loadState()
    if (JSON.stringify(fresh) !== JSON.stringify(STATE)) {
      STATE = fresh
      render()
      if (STATE.role) startTicker()
    }
  }, 2000)
}

document.addEventListener('DOMContentLoaded', init)
