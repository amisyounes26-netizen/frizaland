import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthCtx'

export default function ParentAuth({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { role } = useAuth()
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fields = mode === 'register' ? (['name', 'phone', 'email', 'password'] as const) : (['email', 'password'] as const)

  useEffect(() => {
    if (!busy && (role === 'parent' || role === 'admin')) nav(`/${role}`, { replace: true })
  }, [role, busy, nav])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      if (mode === 'login') await signInWithEmailAndPassword(auth, f.email, f.password)
      else {
        const { user } = await createUserWithEmailAndPassword(auth, f.email, f.password)
        await setDoc(doc(db, 'users', user.uid), {
          role: 'parent', status: 'pending', name: f.name, phone: f.phone, email: user.email, createdAt: serverTimestamp(),
        })
      }
    } catch {
      setError(t('error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">{t(mode)}</h1>
      {fields.map((k) => (
        <input key={k} required className="field" placeholder={t(k)} value={f[k]}
          type={k === 'email' || k === 'password' ? k : 'text'}
          onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      ))}
      {error && <p className="text-brand-red">{error}</p>}
      <button className="btn w-full" disabled={busy}>{t(mode)}</button>
    </form>
  )
}
