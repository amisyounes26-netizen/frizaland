import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { collection, doc, onSnapshot, query, where, type DocumentData } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthCtx'
import { askGrownUp } from './gate'

export default function Profiles() {
  const user = useAuth().user!
  const nav = useNavigate()
  const [active, setActive] = useState<boolean | null>(null)
  const [kids, setKids] = useState<DocumentData[] | null>(null)
  useEffect(() => onSnapshot(doc(db, 'users', user.uid), (s) => setActive(s.data()?.status === 'active')), [user.uid])
  useEffect(() => onSnapshot(query(collection(db, 'children'), where('parentUid', '==', user.uid)),
    (s) => setKids(s.docs.map((d) => ({ ...d.data(), id: d.id })))), [user.uid])

  if (active === false) return <Navigate to="/parent" replace />
  if (active === null || !kids) return <p className="p-8 text-center text-4xl">🍓</p>

  return (
    <main className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 overflow-auto bg-candy p-4">
      <img src="/art/friza.webp" alt="" className="w-32" />
      <div className="flex flex-wrap justify-center gap-5">
        {kids.map((k, i) => (
          <button key={k.id} className="w-36 rounded-4xl bg-white p-3 shadow-soft active:scale-95" onClick={() => nav(`/park/${k.id}`)}>
            <img src="/art/friza-jump.webp" alt="" className="mx-auto h-24" style={{ filter: `hue-rotate(${i * 90}deg)` }} />
            <b className="text-xl">{k.nickname}</b>
          </button>
        ))}
        {kids.length === 0 && <Link className="rounded-4xl bg-white p-6 text-5xl" to="/parent">➕</Link>}
      </div>
      <button className="rounded-full bg-white px-5 py-3 text-2xl" onClick={() => askGrownUp() && nav('/parent')}>👨‍👩‍👧</button>
    </main>
  )
}
