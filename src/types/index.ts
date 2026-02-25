// ─── Types CrisisHub ───────────────────────────────────────────────────────

export type Platform = 'X' | 'Facebook' | 'Instagram' | 'Reddit'
export type MediaType = 'Image' | 'Video' | 'Link' | 'None'
export type Lang = 'FR' | 'EN'
export type UserRole = 'admin' | 'player'

export interface Injection {
  id: string
  timestamp: number        // secondes depuis le début de l'exercice
  platform: Platform
  accountName: string
  avatarUrl?: string
  contentFR: string
  contentEN: string
  mediaType: MediaType
  mediaUrl?: string
  botIntensity: number     // 1-5
  published: boolean
  publishedAt?: number     // ts réel de publication
  likes?: number
  shares?: number
  comments?: number
}

export interface Post {
  id: string
  injectionId?: string     // lié à une injection ou null si post joueur
  platform: Platform
  accountName: string
  avatarUrl?: string
  content: string
  mediaType: MediaType
  mediaUrl?: string
  timestamp: number        // ts réel (Date.now())
  likes: number
  shares: number
  comments: BotComment[]
  isPlayerPost: boolean
  teamId?: string
  parentId?: string        // pour les réponses/threads
}

export interface BotComment {
  id: string
  authorName: string
  content: string
  timestamp: number
  likes: number
}

export interface Team {
  id: string
  name: string
  joinCode: string
  color: string
}

export interface ExerciseState {
  id: string
  title: string
  startedAt: number | null
  pausedAt: number | null
  elapsedPausedMs: number
  speed: number            // 1, 2, 4
  isRunning: boolean
  totalDurationMin: number
  teams: Team[]
}

export interface ColumnMapping {
  timestamp: string
  platform: string
  accountName: string
  contentFR: string
  contentEN: string
  mediaType: string
  mediaUrl: string
  botIntensity: string
}

export interface AppState {
  lang: Lang
  role: UserRole | null
  teamId: string | null
  exercise: ExerciseState
  injections: Injection[]
  posts: Post[]
  activePlatform: Platform
}
