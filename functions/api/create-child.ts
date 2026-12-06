import { accessToken, firestore, json, verifyParent, type Env } from '../_lib/google'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 32 symbols, so byte % 32 is unbiased
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ALPHABET[b % 32]).join('')

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const body = (await request.json().catch(() => null)) as any
  const nickname = String(body?.nickname ?? '').trim().slice(0, 30)
  if (!nickname) return json({ error: 'nickname' }, 400)

  const token = await accessToken(env)
  const uid = await verifyParent(env, token, request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '')
  if (!uid) return json({ error: 'unauthorized' }, 401)
  const db = firestore(env, token)
  if ((await db.get(`users/${uid}`))?.status !== 'active') return json({ error: 'inactive' }, 403)
  const max = (await db.get('settings/app'))?.maxChildren ?? 3
  if ((await db.countChildren(uid)) >= max) return json({ error: 'limit' }, 409)

  for (let i = 0; i < 5; i++) {
    const code = randomCode()
    const id = `child_${crypto.randomUUID()}`
    const created = await db.create([
      [`codes/${code}`, { childId: id, parentUid: uid }],
      [`children/${id}`, { parentUid: uid, nickname, accessCode: code, strawberries: 0, createdAt: new Date() }],
    ])
    if (created) return json({ ok: true })
  }
  return json({ error: 'retry' }, 500)
}
