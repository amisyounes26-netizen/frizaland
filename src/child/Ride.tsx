import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { play } from '../lib/sound'

export type Item = { id: string; glyph: string; en: string; audio: string; color?: string }
export type RideData = { id: string; mechanic: 'ferris' | 'carousel'; requiredLevel: number; title: Record<string, string>; items: Item[] }

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])

export default function Ride({ ride, onReward, onClose }: { ride: RideData; onReward: () => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<'ask' | 'wrong' | 'right'>('ask')
  const item = ride.items[index]
  const choices = useMemo(() => item
    ? shuffle([item, ...shuffle(ride.items.filter((o) => o.id !== item.id)).slice(0, 2)]) : [], [item, ride.items])
  useEffect(() => { if (item) play(item.audio, item.en) }, [item])

  const answer = (id: string) => {
    if (result === 'right') return
    if (id !== item.id) return setResult('wrong')
    setResult('right')
    onReward()
  }
  const motionProps = ride.mechanic === 'ferris'
    ? { initial: { rotate: -180, scale: 0.3 }, animate: { rotate: 0, scale: 1 } }
    : { initial: { x: 200, opacity: 0 }, animate: { x: 0, opacity: 1 } }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="card w-full max-w-md space-y-4">
        <button onClick={onClose} aria-label="close">✕</button>
        {!item ? <p className="text-5xl">🎉</p> : (
          <>
            <motion.button key={item.id} {...motionProps} className="btn text-3xl" onClick={() => play(item.audio, item.en)}>🔊</motion.button>
            <div className="grid grid-cols-3 gap-3">
              {choices.map((o) => (
                <button key={o.id} className="rounded-2xl border-4 border-brand-pink/30 p-4 text-4xl"
                  style={{ background: o.color }} onClick={() => answer(o.id)}>{o.glyph || ' '}</button>
              ))}
            </div>
            {result === 'wrong' && <p>{t('tryAgain')}</p>}
            {result === 'right' && (
              <>
                <p dir="ltr" className="text-3xl font-bold">{item.en} 🍓</p>
                <button className="btn" onClick={() => { setIndex(index + 1); setResult('ask') }}>{t('next')}</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
