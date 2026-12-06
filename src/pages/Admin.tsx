import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { signOut } from 'firebase/auth'
import { collection, doc, onSnapshot, query, serverTimestamp, where, writeBatch, type DocumentData } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

export default function Admin() {
  const { t } = useTranslation()
  const [rows, setRows] = useState<DocumentData[]>([])
  useEffect(() => onSnapshot(query(collection(db, 'users'), where('status', '==', 'pending')),
    (s) => setRows(s.docs.map((d) => ({ ...d.data(), id: d.id })))), [])

  const activate = async (id: string) => {
    const by = auth.currentUser!.uid
    const batch = writeBatch(db)
    batch.update(doc(db, 'users', id), { status: 'active', activatedAt: serverTimestamp(), activatedBy: by })
    batch.set(doc(collection(db, 'adminLogs')), { action: 'activate', target: id, by, at: serverTimestamp() })
    await batch.commit()
  }

  return (
    <main className="mx-auto max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-bold">{t('pending')} ({rows.length})</h1>
      {rows.map((r) => (
        <div key={r.id} className="card flex items-center justify-between gap-2">
          <div><b>{r.name}</b><p className="text-sm">{r.email} · {r.phone}</p></div>
          <button className="btn" onClick={() => activate(r.id)}>{t('activate')}</button>
        </div>
      ))}
      <button className="underline" onClick={() => signOut(auth)}>{t('logout')}</button>
    </main>
  )
}
