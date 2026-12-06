import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { browserSessionPersistence, setPersistence, signInWithCustomToken } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { useAuth } from '../contexts/AuthCtx'
import { useEffect } from 'react'

const KEYS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split('')

export default function CodeLogin() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { role } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (role === 'child') nav('/park', { replace: true }) }, [role, nav])

  const submit = async () => {
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/child-login', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }),
      })
      if (!res.ok) setError(t(res.status === 429 ? 'locked' : 'badCode'))
      else {
        await setPersistence(auth, browserSessionPersistence)
        await signInWithCustomToken(auth, (await res.json()).token)
      }
    } catch {
      setError(t('error'))
    }
    setBusy(false)
  }

  return (
    <main className="mx-auto max-w-sm space-y-3 p-4 text-center">
      <div className="text-7xl">🍓</div>
      <p>{t('enterCode')}</p>
      <output dir="ltr" className="card block h-16 text-3xl tracking-widest">{code}</output>
      {error && <p className="text-brand-red">{error}</p>}
      <div dir="ltr" className="grid grid-cols-6 gap-2">
        {KEYS.map((k) => <button key={k} className="rounded-xl bg-white p-3 shadow" onClick={() => setCode((c) => (c + k).slice(0, 8))}>{k}</button>)}
        <button className="col-span-2 rounded-xl bg-brand-pink/20" onClick={() => setCode((c) => c.slice(0, -1))}>⌫</button>
        <button className="btn col-span-6" disabled={busy || code.length < 8} onClick={submit}>{t('enter')}</button>
      </div>
    </main>
  )
}
