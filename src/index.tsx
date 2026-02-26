import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'
import { cors } from 'hono/cors'

type Bindings = { KV: KVNamespace }

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', cors())

// ─── KV helpers ──────────────────────────────────────────────
// State key  : "state"          → { accounts, rooms, lang }
// Posts key  : "posts:<roomId>" → { publishedPosts, playerPosts, ts }
// Room key   : "room:<roomId>"  → full room object (injections, teams, etc.)
// ─────────────────────────────────────────────────────────────

// GET  /api/state           → renvoie { accounts, rooms, lang }
app.get('/api/state', async (c) => {
  try {
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ accounts: [], rooms: [], lang: 'fr' })
    return c.json(JSON.parse(raw))
  } catch {
    return c.json({ accounts: [], rooms: [], lang: 'fr' })
  }
})

// POST /api/state           → sauvegarde { accounts, rooms, lang }
app.post('/api/state', async (c) => {
  try {
    const body = await c.req.json()
    // On isole les données légères (pas les posts)
    const payload = {
      accounts: body.accounts || [],
      rooms: body.rooms || [],
      lang: body.lang || 'fr',
    }
    await c.env.KV.put('state', JSON.stringify(payload))
    return c.json({ ok: true })
  } catch (e) {
    return c.json({ ok: false, error: String(e) }, 500)
  }
})

// GET  /api/posts/:roomId   → renvoie { publishedPosts, playerPosts, ts }
app.get('/api/posts/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const raw = await c.env.KV.get(`posts:${roomId}`)
    if (!raw) return c.json({ publishedPosts: [], playerPosts: [], ts: 0 })
    return c.json(JSON.parse(raw))
  } catch {
    return c.json({ publishedPosts: [], playerPosts: [], ts: 0 })
  }
})

// POST /api/posts/:roomId   → sauvegarde { publishedPosts, playerPosts }
app.post('/api/posts/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const body = await c.req.json()
    const payload = {
      publishedPosts: body.publishedPosts || [],
      playerPosts: body.playerPosts || [],
      ts: Date.now(),
    }
    // TTL 24h pour les posts (nettoyage automatique)
    await c.env.KV.put(`posts:${roomId}`, JSON.stringify(payload), { expirationTtl: 86400 })
    return c.json({ ok: true })
  } catch (e) {
    return c.json({ ok: false, error: String(e) }, 500)
  }
})

// GET  /api/room/:code      → lookup room par inviteCode (pour les joueurs)
app.get('/api/room/:code', async (c) => {
  try {
    const code = c.req.param('code').toUpperCase()
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ found: false }, 404)
    const state = JSON.parse(raw)
    const room = (state.rooms || []).find((r: any) => r.inviteCode === code)
    if (!room) return c.json({ found: false }, 404)
    // On renvoie les infos publiques (pas le hash de password)
    return c.json({
      found: true,
      roomId: room.id,
      name: room.name,
      exerciseTitle: room.exerciseTitle,
      hasPassword: !!(room.password && room.password.trim()),
      preTeams: (room.preTeams || []).map((pt: any) => ({
        name: pt.name,
        code: pt.code,
        emails: pt.emails || [],
        memberCount: (room.teams || []).filter((t: any) => t.preTeamIdx === (room.preTeams || []).indexOf(pt)).length,
      })),
    })
  } catch (e) {
    return c.json({ found: false, error: String(e) }, 500)
  }
})

// GET  /api/sim/:roomId     → état simulation (running, elapsed, speed, duration)
app.get('/api/sim/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
    const state = JSON.parse(raw)
    const room = (state.rooms || []).find((r: any) => r.id === roomId)
    if (!room) return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
    return c.json(room.simulation || { running: false, elapsed: 0, speed: 1, duration: room.duration || 60 })
  } catch {
    return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
  }
})

// ─── Static files ────────────────────────────────────────────
app.use('/static/*', serveStatic({ root: './public' }))

// ─── SPA fallback ────────────────────────────────────────────
app.get('*', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>CrisisHub — Wavestone</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🛡️</text></svg>"/>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet"/>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            wavestone: '#451DC7',
            'wavestone-dark': '#25106B',
            'wavestone-light': '#6B45E8',
            'wavestone-pale': '#EDE9FF',
          },
          fontFamily: { sans: ['Montserrat', 'sans-serif'] }
        }
      }
    }
  </script>
  <style>
    * { font-family: 'Montserrat', sans-serif; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
    ::-webkit-scrollbar-thumb { background: #451DC7; border-radius: 10px; }
    ::-webkit-scrollbar-thumb:hover { background: #25106B; }
    .wave-gradient { background: linear-gradient(135deg, #451DC7 0%, #25106B 100%); }
    .wave-gradient-light { background: linear-gradient(135deg, #6B45E8 0%, #451DC7 100%); }
    .glass { background: rgba(255,255,255,0.08); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.15); }
    .post-card { transition: transform 0.18s ease, box-shadow 0.18s ease; }
    .post-card:hover { transform: translateY(-2px); box-shadow: 0 10px 35px rgba(69,29,199,0.13); }
    .post-tag-noise  { font-size:11px; font-weight:700; padding:1px 8px; border-radius:999px; background:rgba(255,255,255,0.25); color:#fff; }
    .post-tag-player { font-size:11px; font-weight:700; padding:1px 8px; border-radius:999px; background:rgba(255,255,255,0.25); color:#fff; }
    .post-tag-inj    { font-size:11px; font-weight:700; padding:1px 8px; border-radius:999px; background:rgba(255,255,255,0.25); color:#fff; }
    .injection-row { border-left: 4px solid transparent; border-radius: 12px; transition: background 0.15s; }
    .injection-row:hover { background: #f8f6ff; }
    .inj-platform-badge { display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:700; color:#fff; }
    .badge-bot-1 { background: #d1fae5; color: #065f46; }
    .badge-bot-2 { background: #fef3c7; color: #92400e; }
    .badge-bot-3 { background: #fed7aa; color: #9a3412; }
    .badge-bot-4 { background: #fecaca; color: #991b1b; }
    .badge-bot-5 { background: #fce7f3; color: #831843; }
    .progress-bar { transition: width 1s linear; }
    .timeline-dot { transition: all 0.3s ease; }
    .timeline-dot.active { animation: pulse 2s infinite; }
    @keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(69,29,199,0.4); } 70% { box-shadow: 0 0 0 8px rgba(69,29,199,0); } }
    .fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .slide-in { animation: slideIn 0.3s ease-out; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
    .status-live { animation: livePulse 2s infinite; }
    @keyframes livePulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    #toast-container { position: fixed; bottom: 24px; right: 24px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; }
    .toast { padding: 12px 20px; border-radius: 12px; font-size: 14px; font-weight: 500; box-shadow: 0 8px 30px rgba(0,0,0,0.2); max-width: 320px; }
    .modal-overlay { animation: overlayIn 0.2s ease-out; }
    @keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
    .modal-box { animation: modalIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
    @keyframes modalIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
    .nav-tab.active { background: white; color: #451DC7; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .sidebar-item.active { background: rgba(255,255,255,0.15); }
    .sidebar-item:hover { background: rgba(255,255,255,0.1); }
    .injection-pill { font-size: 11px; padding: 2px 8px; border-radius: 20px; font-weight: 600; }
    .reply-box { display:none; }
    .reply-box:not(.hidden) { display:block; }
    /* Spinner de chargement */
    .ch-spinner { width:32px;height:32px;border:3px solid #e0d9ff;border-top-color:#451DC7;border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin { to { transform:rotate(360deg); } }
  </style>
</head>
<body class="bg-gray-50">
<div id="app"></div>
<div id="toast-container"></div>
<link rel="stylesheet" href="/static/style.css"/>
<script src="/static/app.js"></script>
</body>
</html>`)
})

export default app
