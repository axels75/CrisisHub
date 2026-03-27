import { Hono } from 'hono'
import { cors } from 'hono/cors'

interface Env {
  KV: KVNamespace
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', cors())

app.get('/api/state', async (c) => {
  try {
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ accounts: [], rooms: [], lang: 'fr' })
    return c.json(JSON.parse(raw))
  } catch (e) {
    return c.json({ accounts: [], rooms: [], lang: 'fr' })
  }
})

app.post('/api/state', async (c) => {
  try {
    const body = await c.req.json()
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

app.get('/api/posts/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const raw = await c.env.KV.get(`posts:${roomId}`)
    if (!raw) return c.json({ publishedPosts: [], playerPosts: [], ts: 0 })
    return c.json(JSON.parse(raw))
  } catch (e) {
    return c.json({ publishedPosts: [], playerPosts: [], ts: 0 })
  }
})

app.post('/api/posts/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const body = await c.req.json()
    const payload = {
      publishedPosts: body.publishedPosts || [],
      playerPosts: body.playerPosts || [],
      ts: Date.now(),
    }
    await c.env.KV.put(`posts:${roomId}`, JSON.stringify(payload), { expirationTtl: 86400 })
    return c.json({ ok: true })
  } catch (e) {
    return c.json({ ok: false, error: String(e) }, 500)
  }
})

app.get('/api/room/:code', async (c) => {
  try {
    const code = c.req.param('code').toUpperCase()
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ found: false }, 404)
    const state = JSON.parse(raw)
    const room = (state.rooms || []).find((r: any) => r.inviteCode === code)
    if (!room) return c.json({ found: false }, 404)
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

app.get('/api/sim/:roomId', async (c) => {
  try {
    const roomId = c.req.param('roomId')
    const raw = await c.env.KV.get('state')
    if (!raw) return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
    const state = JSON.parse(raw)
    const room = (state.rooms || []).find((r: any) => r.id === roomId)
    if (!room) return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
    return c.json(room.simulation || { running: false, elapsed: 0, speed: 1, duration: room.duration || 60 })
  } catch (e) {
    return c.json({ running: false, elapsed: 0, speed: 1, duration: 60 })
  }
})

// Fallback: serve static assets
app.get('*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw)
})

export const onRequest: PagesFunction<Env> = (context) => {
  return app.fetch(context.request, context.env, context)
}
