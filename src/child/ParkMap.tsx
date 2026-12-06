import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { signOut } from 'firebase/auth'
import { collection, doc, increment, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { LEVELS, levelOf } from '../lib/levels'
import Ride, { type RideData } from './Ride'

export default function ParkMap() {
  const { t, i18n } = useTranslation()
  const uid = auth.currentUser!.uid
  const [rides, setRides] = useState<RideData[]>([])
  const [open, setOpen] = useState<RideData | null>(null)
  const [berries, setBerries] = useState<number | null>(null)
  const [levelUp, setLevelUp] = useState(0)
  const last = useRef<number | null>(null)

  useEffect(() => onSnapshot(query(collection(db, 'rides'), orderBy('order')),
    (s) => setRides(s.docs.map((d) => ({ ...d.data(), id: d.id }) as RideData))), [])
  useEffect(() => onSnapshot(doc(db, 'children', uid), (s) => setBerries(s.data()?.strawberries ?? 0)), [uid])
  useEffect(() => {
    if (berries === null) return
    const level = levelOf(berries)
    if (last.current !== null && level > last.current) setLevelUp(level)
    last.current = level
  }, [berries])

  const level = levelOf(berries ?? 0)
  const next = LEVELS[level]
  const reward = () => { updateDoc(doc(db, 'children', uid), { strawberries: increment(1) }).catch(console.error) }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 text-center">
      <div className="card">
        <p className="font-bold">🧺 {berries ?? 0} 🍓 · {t('level')} {level}</p>
        <progress className="w-full" value={berries ?? 0} max={next ?? (berries || 1)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {rides.map((r) => (
          <motion.button key={r.id} whileTap={{ scale: 0.9 }} animate={{ y: [0, -6, 0] }}
            transition={{ y: { repeat: Infinity, duration: 3 } }}
            className="card disabled:opacity-40" disabled={level < r.requiredLevel} onClick={() => setOpen(r)}>
            <div className="text-6xl">{level < r.requiredLevel ? '🔒' : r.mechanic === 'ferris' ? '🎡' : '🎠'}</div>
            <p>{r.title[i18n.language] ?? r.title.en}</p>
          </motion.button>
        ))}
      </div>
      <button className="underline" onClick={() => signOut(auth)}>{t('logout')}</button>
      {open && <Ride ride={open} onReward={reward} onClose={() => setOpen(null)} />}
      {levelUp > 0 && (
        <button className="fixed inset-0 z-50 bg-candy text-4xl font-bold text-white" onClick={() => setLevelUp(0)}>
          🎉 {t('levelUp', { n: levelUp })}
        </button>
      )}
    </main>
  )
}
