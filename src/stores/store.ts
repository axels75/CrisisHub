// ─── Store Global CrisisHub ───────────────────────────────────────────────
// Gestion d'état via localStorage + événements custom

import type { AppState, Injection, Post, BotComment, Platform, Team, Lang } from '../types'

const ADMIN_PASSWORD = 'wavestone2024'

const DEFAULT_TEAMS: Team[] = [
  { id: 'team-a', name: 'Équipe Alpha', joinCode: 'ALPHA42', color: '#451DC7' },
  { id: 'team-b', name: 'Équipe Beta', joinCode: 'BETA99', color: '#E63946' },
  { id: 'team-c', name: 'Équipe Gamma', joinCode: 'GAMMA77', color: '#2A9D8F' },
]

const BOT_NAMES = [
  'CyberWatch_FR', 'InfoLeaks', 'AnonSec', 'HackerNews_Bot', 'VeilleInfo',
  'AlerteRed', 'DataBreach_Alert', 'Le_Lanceur', 'SecureOrNot', 'ViralPress',
  'TechBuzz_Auto', 'CrisisTracker', 'MediaLeaks', 'InfoRapide', 'ScanNet',
  'PressePanic', 'CyberStorm_', 'ShadowByte', 'NetAlert_', 'LeakedData',
]

const BOT_COMMENTS_FR = [
  '🚨 ALERTE : Cette information se propage rapidement !',
  'Quelqu\'un peut confirmer ? #urgence',
  'Je l\'avais dit... ils auraient dû agir avant.',
  'Partagez un maximum, les gens doivent savoir !',
  'C\'est grave, vraiment grave cette fois.',
  'Encore eux... aucune surprise 🙄',
  'Les données de millions d\'utilisateurs compromises ?!',
  'Thread en cours sur les détails techniques 🧵',
  'Source ? J\'ai besoin de vérifier avant de RT',
  'Ma DM si vous avez plus d\'infos 👀',
  'La cybersécurité c\'est pas leur priorité apparemment',
  'Breaking : nos sources confirment l\'incident',
  'Retweetez pour que tout le monde soit informé !!',
  '⚠️ Mettez à jour vos mots de passe MAINTENANT',
  'Chaos total en ce moment dans les équipes IT...',
]

const BOT_COMMENTS_EN = [
  '🚨 ALERT: This information is spreading fast!',
  'Can anyone confirm? #urgent',
  'I said it... they should have acted sooner.',
  'Share widely, people need to know!',
  'This is serious, really serious this time.',
  'Them again... no surprise 🙄',
  'Millions of user records compromised?!',
  'Thread in progress on technical details 🧵',
  'Source? Need to verify before RT',
  'DM me if you have more info 👀',
  'Cybersecurity is clearly not their priority',
  'Breaking: our sources confirm the incident',
  'Retweet so everyone is informed !!',
  '⚠️ Update your passwords NOW',
  'Total chaos in IT teams right now...',
]

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function getState(): AppState {
  try {
    const raw = localStorage.getItem('crisishub_state')
    if (raw) return JSON.parse(raw)
  } catch {}
  return createDefaultState()
}

function createDefaultState(): AppState {
  return {
    lang: 'FR',
    role: null,
    teamId: null,
    exercise: {
      id: generateId(),
      title: 'Exercice Crise Cyber - Wavestone',
      startedAt: null,
      pausedAt: null,
      elapsedPausedMs: 0,
      speed: 1,
      isRunning: false,
      totalDurationMin: 60,
      teams: DEFAULT_TEAMS,
    },
    injections: [],
    posts: [],
    activePlatform: 'X',
  }
}

function saveState(state: AppState): void {
  localStorage.setItem('crisishub_state', JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('crisishub:update', { detail: state }))
}

export function subscribe(cb: (state: AppState) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent).detail)
  window.addEventListener('crisishub:update', handler)
  return () => window.removeEventListener('crisishub:update', handler)
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export function loginAdmin(password: string): boolean {
  if (password !== ADMIN_PASSWORD) return false
  const state = getState()
  state.role = 'admin'
  state.teamId = null
  saveState(state)
  return true
}

export function loginPlayer(code: string, teamName: string): { ok: boolean; team?: Team } {
  const state = getState()
  const team = state.exercise.teams.find(t => t.joinCode.toUpperCase() === code.toUpperCase())
  if (!team) return { ok: false }
  state.role = 'player'
  state.teamId = team.id
  saveState(state)
  return { ok: true, team }
}

export function logout(): void {
  const state = getState()
  state.role = null
  state.teamId = null
  saveState(state)
}

// ─── Exercise Control ──────────────────────────────────────────────────────

export function startExercise(title: string, durationMin: number): void {
  const state = getState()
  state.exercise.title = title
  state.exercise.totalDurationMin = durationMin
  state.exercise.startedAt = Date.now()
  state.exercise.pausedAt = null
  state.exercise.elapsedPausedMs = 0
  state.exercise.isRunning = true
  saveState(state)
}

export function pauseExercise(): void {
  const state = getState()
  if (!state.exercise.isRunning) return
  state.exercise.pausedAt = Date.now()
  state.exercise.isRunning = false
  saveState(state)
}

export function resumeExercise(): void {
  const state = getState()
  if (state.exercise.isRunning || !state.exercise.pausedAt) return
  state.exercise.elapsedPausedMs += Date.now() - state.exercise.pausedAt
  state.exercise.pausedAt = null
  state.exercise.isRunning = true
  saveState(state)
}

export function stopExercise(): void {
  const state = getState()
  state.exercise.isRunning = false
  state.exercise.startedAt = null
  state.exercise.pausedAt = null
  state.exercise.elapsedPausedMs = 0
  saveState(state)
}

export function setSpeed(speed: number): void {
  const state = getState()
  state.exercise.speed = speed
  saveState(state)
}

export function getElapsedSeconds(): number {
  const state = getState()
  const ex = state.exercise
  if (!ex.startedAt) return 0
  const now = ex.pausedAt || Date.now()
  return Math.floor(((now - ex.startedAt - ex.elapsedPausedMs) * ex.speed) / 1000)
}

// ─── Injections ────────────────────────────────────────────────────────────

export function addInjections(injections: Injection[]): void {
  const state = getState()
  state.injections.push(...injections)
  state.injections.sort((a, b) => a.timestamp - b.timestamp)
  saveState(state)
}

export function updateInjection(id: string, patch: Partial<Injection>): void {
  const state = getState()
  const idx = state.injections.findIndex(i => i.id === id)
  if (idx !== -1) {
    state.injections[idx] = { ...state.injections[idx], ...patch }
    saveState(state)
  }
}

export function deleteInjection(id: string): void {
  const state = getState()
  state.injections = state.injections.filter(i => i.id !== id)
  saveState(state)
}

export function flashPublish(id: string): void {
  const state = getState()
  const injection = state.injections.find(i => i.id === id)
  if (!injection) return
  injection.published = true
  injection.publishedAt = Date.now()
  // Créer le post correspondant
  const post = buildPostFromInjection(injection, state.lang)
  state.posts.unshift(post)
  saveState(state)
  // Déclencher les bots
  scheduleBots(id, injection.botIntensity, state.lang)
}

function buildPostFromInjection(injection: Injection, lang: Lang): Post {
  return {
    id: generateId(),
    injectionId: injection.id,
    platform: injection.platform,
    accountName: injection.accountName,
    avatarUrl: injection.avatarUrl,
    content: lang === 'FR' ? injection.contentFR : injection.contentEN,
    mediaType: injection.mediaType,
    mediaUrl: injection.mediaUrl,
    timestamp: Date.now(),
    likes: Math.floor(Math.random() * 50),
    shares: Math.floor(Math.random() * 20),
    comments: [],
    isPlayerPost: false,
  }
}

// ─── Posts Joueurs ─────────────────────────────────────────────────────────

export function addPlayerPost(platform: Platform, content: string, teamId: string, parentId?: string): void {
  const state = getState()
  const team = state.exercise.teams.find(t => t.id === teamId)
  const post: Post = {
    id: generateId(),
    platform,
    accountName: `🏢 ${team?.name || 'Équipe'}`,
    content,
    mediaType: 'None',
    timestamp: Date.now(),
    likes: 0,
    shares: 0,
    comments: [],
    isPlayerPost: true,
    teamId,
    parentId,
  }
  state.posts.unshift(post)
  saveState(state)
}

export function likePost(id: string): void {
  const state = getState()
  const post = state.posts.find(p => p.id === id)
  if (post) { post.likes++; saveState(state) }
}

// ─── Moteur de Bots ───────────────────────────────────────────────────────

function scheduleBots(injectionId: string, intensity: number, lang: Lang): void {
  if (intensity === 0) return
  const count = intensity * 3 + Math.floor(Math.random() * intensity * 2)
  const comments = lang === 'FR' ? BOT_COMMENTS_FR : BOT_COMMENTS_EN

  for (let i = 0; i < count; i++) {
    const delay = (1000 + Math.random() * 15000 * (6 - intensity)) / intensity
    setTimeout(() => {
      const state = getState()
      const post = state.posts.find(p => p.injectionId === injectionId)
      if (!post) return
      const comment: BotComment = {
        id: generateId(),
        authorName: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
        content: comments[Math.floor(Math.random() * comments.length)],
        timestamp: Date.now(),
        likes: Math.floor(Math.random() * 200),
      }
      post.comments.push(comment)
      post.likes += Math.floor(Math.random() * 10)
      post.shares += Math.floor(Math.random() * 3)
      saveState(state)
    }, delay * (i + 1))
  }
}

// ─── Ticker Auto-Publication ───────────────────────────────────────────────

let tickerInterval: number | null = null

export function startTicker(): void {
  if (tickerInterval) return
  tickerInterval = window.setInterval(() => {
    const state = getState()
    if (!state.exercise.isRunning) return
    const elapsed = getElapsedSeconds()
    let changed = false
    for (const injection of state.injections) {
      if (!injection.published && injection.timestamp <= elapsed) {
        injection.published = true
        injection.publishedAt = Date.now()
        const post = buildPostFromInjection(injection, state.lang)
        state.posts.unshift(post)
        changed = true
        scheduleBots(injection.id, injection.botIntensity, state.lang)
      }
    }
    if (changed) saveState(state)
  }, 1000)
}

export function stopTicker(): void {
  if (tickerInterval) {
    clearInterval(tickerInterval)
    tickerInterval = null
  }
}

// ─── Teams ─────────────────────────────────────────────────────────────────

export function addTeam(name: string): void {
  const state = getState()
  const code = name.substring(0, 4).toUpperCase() + Math.floor(Math.random() * 99)
  const colors = ['#451DC7', '#E63946', '#2A9D8F', '#F4A261', '#8338EC', '#06D6A0']
  const team: Team = {
    id: generateId(),
    name,
    joinCode: code,
    color: colors[state.exercise.teams.length % colors.length],
  }
  state.exercise.teams.push(team)
  saveState(state)
}

export function deleteTeam(id: string): void {
  const state = getState()
  state.exercise.teams = state.exercise.teams.filter(t => t.id !== id)
  saveState(state)
}

// ─── Misc ──────────────────────────────────────────────────────────────────

export function setLang(lang: Lang): void {
  const state = getState()
  state.lang = lang
  saveState(state)
}

export function setActivePlatform(platform: Platform): void {
  const state = getState()
  state.activePlatform = platform
  saveState(state)
}

export function updateExercise(patch: Partial<AppState['exercise']>): void {
  const state = getState()
  state.exercise = { ...state.exercise, ...patch }
  saveState(state)
}

export function resetExercise(): void {
  const fresh = createDefaultState()
  saveState(fresh)
}

export { getState, ADMIN_PASSWORD }
