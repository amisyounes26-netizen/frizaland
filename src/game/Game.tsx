import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { play } from '../lib/sound'
import { LEVELS, levelOf } from '../lib/levels'
import './game.css'

type Props = { name: string; berries: number; onReward: () => void; onExit: () => void }
type RideId = 'letters' | 'colors' | 'numbers'
type Target = { key: string; say: string; audio: string; label?: string; x: number; y: number }

// Positions are pixels inside the artwork, converted to percentages.
const pct = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` })

const WORDS = 'apple ball cat dog egg fish grapes hat igloo jam kite lion moon nest orange penguin queen rabbit sun tree umbrella van watermelon fox yo-yo zebra'.split(' ')
const WHEEL: [number, number][] = [[1287, 217], [1541, 290], [1725, 480], [1787, 737], [1735, 987], [1594, 1163], [1288, 1250], [981, 1163], [822, 988], [784, 737], [850, 480], [1030, 290]]
const HORSES: [string, number, number][] = [['red', 690, 925], ['blue', 960, 925], ['yellow', 1270, 935], ['green', 1610, 850], ['orange', 1720, 995], ['purple', 1975, 915]]
const SADDLES: [number, number][] = [[660, 915], [935, 920], [1255, 925], [1515, 900], [1700, 945], [1910, 915]]
const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six']

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])

function targets(ride: RideId, round: number): Target[] {
  if (ride === 'letters') return WHEEL.map(([x, y], i) => {
    const n = (round * 12 + i) % 26
    const c = String.fromCharCode(97 + n)
    return { key: c, label: c.toUpperCase(), say: `${c.toUpperCase()}. ${WORDS[n]}`, audio: `letter_${c}_name_en`, x: x - 640, y: y - 60 }
  })
  if (ride === 'colors') return HORSES.map(([c, x, y]) => ({ key: c, say: c, audio: `color_${c}_en`, x: x - 370, y: y - 40 }))
  return SADDLES.map(([x, y], i) => ({ key: NUMBERS[i], label: String(i + 1), say: NUMBERS[i], audio: `num_${i + 1}_en`, x: x - 370, y: y - 40 }))
}

let audioCtx: AudioContext | undefined
function tune(notes: number[]) {
  try {
    audioCtx ??= new AudioContext()
    notes.forEach((f, i) => {
      const o = audioCtx!.createOscillator(), g = audioCtx!.createGain(), t = audioCtx!.currentTime + i * 0.1
      o.frequency.value = f
      g.gain.setValueAtTime(0.12, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
      o.connect(g).connect(audioCtx!.destination)
      o.start(t); o.stop(t + 0.2)
    })
  } catch { /* sound is optional */ }
}
function say(text: string) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.3
  speechSynthesis.speak(u)
}

function Ride({ id, onReward, onClose }: { id: RideId; onReward: () => void; onClose: () => void }) {
  const [round] = useState(() => Math.floor(Math.random() * 3))
  const [items] = useState(() => targets(id, round))
  const [queue, setQueue] = useState<Target[] | null>(null) // null = discovery mode
  const [heard, setHeard] = useState<string[]>([])
  const [mark, setMark] = useState<{ key: string; ok: boolean } | null>(null)
  const [score, setScore] = useState(0)
  const timer = useRef<number>()
  const goal = queue?.[0]
  const ask = useCallback((t: Target) => say(id === 'letters' ? `Where is ${t.label}?` : `Where is ${t.say}?`), [id])
  useEffect(() => { if (goal) { const h = window.setTimeout(() => ask(goal), 500); return () => clearTimeout(h) } }, [goal, ask])
  useEffect(() => () => clearTimeout(timer.current), [])
  const done = queue !== null && queue.length === 0

  const tap = (t: Target) => {
    if (!queue) {
      play(t.audio, t.say)
      setHeard((h) => h.includes(t.key) ? h : [...h, t.key])
      setMark({ key: t.key, ok: true })
      return
    }
    if (!goal || mark?.ok) return
    const ok = t.key === goal.key
    setMark({ key: t.key, ok })
    if (!ok) { tune([220, 180]); say('Try again'); return }
    tune([523, 659, 784, 1046]); onReward(); setScore((s) => s + 1)
    timer.current = window.setTimeout(() => { setMark(null); setQueue((q) => q!.slice(1)) }, 1200)
  }

  return (
    <div className={`fz-ride fz-${id}`}>
      <button className="fz-round fz-back" onClick={onClose} aria-label="back">🏠</button>
      <div className="fz-top">
        {!queue ? (
          <button className="fz-big" disabled={heard.length < 3} onClick={() => { setMark(null); setQueue(shuffle(items).slice(0, 5)) }}>
            {heard.length < 3 ? `👆 ${'⭐'.repeat(heard.length)}${'☆'.repeat(3 - heard.length)}` : '▶️'}
          </button>
        ) : goal ? <button className="fz-big" onClick={() => ask(goal)}>🔊 ❓</button> : null}
        <div className="fz-score">{'🍓'.repeat(score)}</div>
      </div>
      <div className={`fz-stage fz-stage-${id}`}>
        <img src={`/art/${id === 'letters' ? 'wheel' : 'carousel'}.webp`} alt="" />
        {items.map((t) => (
          <button key={t.key} aria-label={t.say} onClick={() => tap(t)}
            className={`fz-spot ${mark?.key === t.key ? (mark.ok ? 'fz-yes' : 'fz-no') : ''}`}
            style={id === 'letters' ? pct(t.x, t.y, 1300, 1340) : pct(t.x, t.y, 1840, 1340)}>
            {t.label && <b>{t.label}</b>}
          </button>
        ))}
        {mark?.ok && <span className="fz-fly">{queue ? '🍓' : '✨'}</span>}
      </div>
      <img className="fz-host" src={`/art/${mark?.ok && queue ? 'friza-jump' : 'friza'}.webp`} alt="" />
      {done && (
        <div className="fz-win">
          <img src="/art/friza-jump.webp" alt="" />
          <p>{'🍓'.repeat(score)}</p>
          <button className="fz-big" onClick={onClose}>🏠</button>
        </div>
      )}
    </div>
  )
}

const W = 2576, H = 1438
const PLACES: { id: RideId; icon: string; x: number; y: number; w: number; h: number; door: [number, number]; level: number }[] = [
  { id: 'letters', icon: '🔤', x: 1290, y: 450, w: 620, h: 660, door: [1290, 840], level: 1 },
  { id: 'colors', icon: '🎨', x: 465, y: 610, w: 440, h: 500, door: [520, 960], level: 1 },
  { id: 'numbers', icon: '🔢', x: 2200, y: 770, w: 330, h: 330, door: [2150, 960], level: 2 },
]
const BALLOONS: [number, number][] = [[250, 260], [830, 240], [1820, 300], [2380, 420], [900, 1050], [1900, 1120]]

export default function Game({ name, berries, onReward, onExit }: Props) {
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [pos, setPos] = useState<[number, number]>([1290, 1250])
  const [flip, setFlip] = useState(false)
  const [walking, setWalking] = useState(false)
  const [ride, setRide] = useState<RideId | null>(null)
  const [popped, setPopped] = useState<number[]>([])
  const [levelUp, setLevelUp] = useState(0)
  const level = levelOf(berries)
  const lastLevel = useRef(level)
  const timers = useRef<number[]>([])
  const walkTimer = useRef<number>()

  useEffect(() => {
    const resize = () => setView({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', resize)
    const pending = timers.current
    return () => { window.removeEventListener('resize', resize); pending.forEach(clearTimeout); clearTimeout(walkTimer.current) }
  }, [])
  useEffect(() => {
    if (level > lastLevel.current) { setLevelUp(level); tune([523, 659, 784, 1046, 1318]) }
    lastLevel.current = level
  }, [level])

  const scale = Math.max(view.w / W, view.h / H)
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v))
  const camX = clamp(view.w / 2 - pos[0] * scale, view.w - W * scale)
  const camY = clamp(view.h / 2 - pos[1] * scale, view.h - H * scale)

  const walk = (x: number, y: number, then?: () => void) => {
    clearTimeout(walkTimer.current)
    setFlip(x < pos[0]); setPos([x, y]); setWalking(true)
    walkTimer.current = window.setTimeout(() => { setWalking(false); then?.() }, 1100)
  }
  const ground = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / scale, y = (e.clientY - box.top) / scale
    walk(Math.min(W - 150, Math.max(150, x)), Math.min(H - 60, Math.max(700, y)))
  }
  const pop = (i: number) => {
    tune([900, 1400]); setPopped((p) => [...p, i])
    say(['Hello!', 'Wow!', 'Good job!', 'Yay!', 'Thank you!', 'Bye bye!'][i])
    timers.current.push(window.setTimeout(() => setPopped((p) => p.filter((n) => n !== i)), 5000))
  }

  const next = LEVELS[level]
  const prev = LEVELS[level - 1]
  const fill = next ? ((berries - prev) / (next - prev)) * 100 : 100

  return (
    <div className="fz-game" dir="ltr">
      <div className="fz-world" onClick={ground}
        style={{ width: W * scale, height: H * scale, transform: `translate(${camX}px, ${camY}px)` }}>
        <img className="fz-map" src="/art/park.webp" alt="" />
        {PLACES.map((p) => {
          const locked = level < p.level
          return (
            <button key={p.id} aria-label={p.id} className="fz-place"
              style={{ ...pct(p.x, p.y, W, H), width: p.w * scale, height: p.h * scale }}
              onClick={(e) => {
                e.stopPropagation()
                if (locked) { tune([220, 180]); say('Keep playing to unlock this ride'); return }
                walk(p.door[0], p.door[1], () => setRide(p.id))
              }}>
              <span>{locked ? '🔒' : p.icon}</span>
            </button>
          )
        })}
        {BALLOONS.map(([x, y], i) => !popped.includes(i) && (
          <button key={i} aria-label="balloon" className="fz-balloon" style={{ ...pct(x, y, W, H), animationDelay: `${i * 0.4}s` }}
            onClick={(e) => { e.stopPropagation(); pop(i) }}>🎈</button>
        ))}
        <div className="fz-friza" style={{ ...pct(pos[0], pos[1], W, H), width: 230 * scale }}>
          <img className={walking ? 'fz-walk' : 'fz-idle'} src="/art/friza.webp" alt="" style={{ scale: flip ? '-1 1' : '1 1' }} />
        </div>
      </div>
      <div className="fz-hud">
        <img src="/art/basket.webp" alt="" />
        <div><strong>{name}</strong><span>🍓 {berries} · ⭐ {level}</span><i><em style={{ width: `${fill}%` }} /></i></div>
      </div>
      <button className="fz-round fz-exit" onClick={onExit} aria-label="parents">👨‍👩‍👧</button>
      {ride && <Ride id={ride} onReward={onReward} onClose={() => setRide(null)} />}
      {levelUp > 0 && (
        <button className="fz-level" onClick={() => setLevelUp(0)}><strong>⭐ {levelUp} ⭐</strong></button>
      )}
    </div>
  )
}
