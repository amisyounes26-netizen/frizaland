import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { signOut } from 'firebase/auth'
import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where, type DocumentData } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthCtx'
import { levelOf } from '../lib/levels'

export default function Dashboard() {
  const { t } = useTranslation()
  const user = useAuth().user!
  const [me, setMe] = useState<DocumentData | null | undefined>(undefined)
  const [settings, setSettings] = useState<DocumentData>({})
  const [kids, setKids] = useState<DocumentData[]>([])
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => onSnapshot(doc(db, 'users', user.uid), (s) => setMe(s.data() ?? null)), [user.uid])
  useEffect(() => onSnapshot(doc(db, 'settings', 'app'), (s) => setSettings(s.data() ?? {})), [])
  useEffect(() => onSnapshot(query(collection(db, 'children'), where('parentUid', '==', user.uid)),
    (s) => setKids(s.docs.map((d) => ({ ...d.data(), id: d.id })))), [user.uid])

  const addChild = async () => {
    setBusy(true); setMsg('')
    try {
      const res = await fetch('/api/create-child', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${await user.getIdToken()}` },
        body: JSON.stringify({ nickname: name }),
      })
      if (res.ok) setName('')
      else setMsg(t(res.status === 409 ? 'maxChildren' : 'error'))
    } catch {
      setMsg(t('error'))
    }
    setBusy(false)
  }

  // Repairs an account whose profile was not saved during registration.
  const repair = () => setDoc(doc(db, 'users', user.uid), {
    role: 'parent', status: 'pending', name: '', phone: '', email: user.email, createdAt: serverTimestamp(),
  })

  const out = <button className="underline" onClick={() => signOut(auth)}>{t('logout')}</button>
  if (me === undefined) return <p className="p-8 text-center">…</p>
  if (me === null) return <main className="space-y-3 p-6 text-center"><button className="btn" onClick={repair}>{t('activate')}</button><br />{out}</main>

  if (me.status !== 'active') {
    const number = String(settings.whatsapp ?? '').replace(/\D/g, '')
    const text = encodeURIComponent(`${t('activate')} - ${user.email} - ${user.uid}`)
    return (
      <main className="mx-auto max-w-md space-y-3 p-6 text-center">
        <h1 className="text-2xl font-bold">⏳ {t('pending')}</h1>
        <p>{t('price')}</p>
        <div className="card"><p>Baridimob: {settings.baridimob || '—'}</p><p>CCP: {settings.ccp || '—'}</p></div>
        <p className="text-sm">{t('terms')}</p>
        {number && <a className="btn block" href={`https://wa.me/${number}?text=${text}`} target="_blank" rel="noreferrer">WhatsApp</a>}
        {out}
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">{t('children')}</h1>
      <div className="flex gap-2">
        <input className="field" maxLength={30} placeholder={t('name')} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn" disabled={busy || !name.trim()} onClick={addChild}>+</button>
      </div>
      {kids.length > 0 && <Link className="btn block text-center" to="/play">🎡 {t('childEntry')}</Link>}
      {msg && <p className="text-brand-red">{msg}</p>}
      {kids.map((k) => (
        <div key={k.id} className="card flex items-center justify-between">
          <div><b>{k.nickname}</b><p>🍓 {k.strawberries} · {t('level')} {levelOf(k.strawberries)}</p></div>
          <Link className="btn" to={`/park/${k.id}`}>▶️</Link>
        </div>
      ))}
      {out}
    </main>
  )
}
