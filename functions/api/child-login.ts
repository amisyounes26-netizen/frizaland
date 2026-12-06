import { accessToken, customToken, firestore, json, type Env } from '../_lib/google'

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const body = (await request.json().catch(() => null)) as any
  const code = String(body?.code ?? '').toUpperCase()
  if (!/^[A-Z2-9]{8}$/.test(code)) return json({ error: 'bad code' }, 400)

  const db = firestore(env, await accessToken(env))
  // 10 attempts per IP per 5-minute window. The IP comes from Cloudflare only, never from the client body.
  const ip = (request.headers.get('cf-connecting-ip') ?? 'local').replace(/[^\w.:-]/g, '')
  if ((await db.hit(`rateLimits/${ip}_${Math.floor(Date.now() / 300000)}`)) > 10) return json({ error: 'locked' }, 429)

  const entry = await db.get(`codes/${code}`)
  if (!entry || (await db.get(`users/${entry.parentUid}`))?.status !== 'active') return json({ error: 'not found' }, 401)
  return json({ token: await customToken(env, entry.childId) })
}
