// Firebase access for Cloudflare Workers: Web Crypto + REST, no firebase-admin.
export interface Env { FIREBASE_SA: string; FB_PROJECT_ID: string }

const b64 = (data: ArrayBuffer | string) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data)
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function sign(env: Env, claims: (email: string) => object) {
  const sa = JSON.parse(env.FIREBASE_SA)
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const now = Math.floor(Date.now() / 1000)
  const body = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iat: now, exp: now + 3600, ...claims(sa.client_email) }))}`
  return `${body}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(body)))}`
}

export const customToken = (env: Env, uid: string) => sign(env, (email) => ({
  iss: email, sub: email, uid, claims: { role: 'child' },
  aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',
}))

export async function accessToken(env: Env): Promise<string> {
  const assertion = await sign(env, (email) => ({
    iss: email, aud: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit',
  }))
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  })
  if (!res.ok) throw new Error('google auth failed')
  return ((await res.json()) as any).access_token
}

/** Returns the uid for a valid parent ID token, otherwise null. */
export async function verifyParent(env: Env, token: string, idToken: string): Promise<string | null> {
  if (!idToken) return null
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${env.FB_PROJECT_ID}/accounts:lookup`, {
    method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ idToken }),
  })
  if (!res.ok) return null
  const user = ((await res.json()) as any).users?.[0]
  // Child accounts come from custom tokens and have no email.
  return user && user.email && !user.disabled ? user.localId : null
}

const value = (v: unknown): any => typeof v === 'number' ? { integerValue: String(v) }
  : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: String(v) }
const plain = (fields: any = {}): any => Object.fromEntries(Object.entries<any>(fields).map(
  ([k, v]) => [k, 'integerValue' in v ? Number(v.integerValue) : Object.values(v)[0]]))

export function firestore(env: Env, token: string) {
  const root = `projects/${env.FB_PROJECT_ID}/databases/(default)/documents`
  const call = (suffix: string, body?: object) => fetch(`https://firestore.googleapis.com/v1/${root}${suffix}`, {
    method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const ok = async (res: Response) => {
    if (!res.ok) throw new Error(`firestore ${res.status}`)
    return res.json() as Promise<any>
  }
  const write = (path: string, data: object) => ({
    update: { name: `${root}/${path}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, value(v)])) },
    currentDocument: { exists: false },
  })
  return {
    async get(path: string) {
      const res = await call(`/${path}`)
      return res.status === 404 ? null : plain((await ok(res)).fields)
    },
    /** Creates all documents atomically; false if any already exists. */
    async create(docs: [string, object][]) {
      const res = await call(':commit', { writes: docs.map(([p, d]) => write(p, d)) })
      if (res.status === 409) return false
      await ok(res)
      return true
    },
    async countChildren(parentUid: string) {
      const rows = await ok(await call(':runQuery', { structuredQuery: {
        from: [{ collectionId: 'children' }],
        where: { fieldFilter: { field: { fieldPath: 'parentUid' }, op: 'EQUAL', value: value(parentUid) } },
      } }))
      return rows.filter((r: any) => r.document).length
    },
    /** Atomic counter; returns the new value. */
    async hit(path: string): Promise<number> {
      const res = await ok(await call(':commit', { writes: [{ transform: {
        document: `${root}/${path}`, fieldTransforms: [{ fieldPath: 'count', increment: value(1) }],
      } }] }))
      return Number(res.writeResults[0].transformResults[0].integerValue)
    },
  }
}

export const json = (data: object, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
