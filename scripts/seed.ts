import './admin-init'
import { getFirestore } from 'firebase-admin/firestore'
import { COLORS, LETTERS, NUMBERS } from './content'

const db = getFirestore()
const ride = (id: string, order: number, mechanic: string, requiredLevel: number, ar: string, fr: string, en: string, items: object[]) =>
  db.doc(`rides/${id}`).set({ order, mechanic, requiredLevel, title: { 'ar-DZ': ar, ar, fr, en }, items })

// Edit your payment details here, then run again.
await db.doc('settings/app').set({ whatsapp: '', baridimob: '', ccp: '', maxChildren: 3 }, { merge: true })
await ride('letters', 1, 'ferris', 1, 'عجلة الحروف', 'Roue des lettres', 'Letters Wheel',
  LETTERS.map(({ ch, word }) => ({ id: ch, glyph: ch.toUpperCase(), en: `${ch.toUpperCase()}, ${word}`, audio: `letter_${ch}_name_en` })))
await ride('colors', 2, 'carousel', 1, 'دوّامة الألوان', 'Carrousel des couleurs', 'Color Carousel',
  COLORS.map(([en, color]) => ({ id: en, glyph: '', en, color, audio: `color_${en}_en` })))
await ride('numbers', 3, 'carousel', 2, 'دوّامة الأرقام', 'Carrousel des nombres', 'Number Carousel',
  NUMBERS.map((en, i) => ({ id: en, glyph: String(i + 1), en, audio: `num_${i + 1}_en` })))
console.log('seeded')
