import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { doc, increment, onSnapshot, updateDoc, type DocumentData } from 'firebase/firestore'
import { db } from '../lib/firebase'
import Game from '../game/Game'
import { askGrownUp } from './gate'

export default function Park() {
  const { id } = useParams()
  const nav = useNavigate()
  const [kid, setKid] = useState<DocumentData | null | undefined>(undefined)
  useEffect(() => onSnapshot(doc(db, 'children', id!), (s) => setKid(s.data() ?? null), () => setKid(null)), [id])

  if (kid === undefined) return <p className="p-8 text-center text-4xl">🍓</p>
  if (kid === null) return <Navigate to="/play" replace />
  return (
    <Game key={id} name={kid.nickname} berries={kid.strawberries ?? 0}
      onReward={() => { updateDoc(doc(db, 'children', id!), { strawberries: increment(1) }).catch(console.error) }}
      onExit={() => { if (askGrownUp()) nav('/play') }} />
  )
}
