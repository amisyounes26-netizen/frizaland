import { doc, writeBatch } from 'firebase/firestore'
import { db } from './firebase'

const LETTERS = ['apple', 'ball', 'cat', 'dog', 'egg']
const COLORS = [['red', '#ef4444'], ['blue', '#3b82f6'], ['yellow', '#facc15'], ['green', '#22c55e']]
const NUMBERS = ['one', 'two', 'three', 'four', 'five']

export async function seed(settings: { whatsapp: string; baridimob: string; ccp: string }) {
  const batch = writeBatch(db)
  const ride = (id: string, order: number, mechanic: string, requiredLevel: number, ar: string, fr: string, en: string, items: object[]) =>
    batch.set(doc(db, 'rides', id), { order, mechanic, requiredLevel, title: { 'ar-DZ': ar, ar, fr, en }, items })
  batch.set(doc(db, 'settings', 'app'), { ...settings, maxChildren: 3 })
  ride('letters', 1, 'ferris', 1, 'عجلة الحروف', 'Roue des lettres', 'Letters Wheel',
    LETTERS.map((w) => ({ id: w[0], glyph: w[0].toUpperCase(), en: `${w[0].toUpperCase()}, ${w}`, audio: `letter_${w[0]}_name_en` })))
  ride('colors', 2, 'carousel', 1, 'دوّامة الألوان', 'Carrousel des couleurs', 'Color Carousel',
    COLORS.map(([en, color]) => ({ id: en, glyph: '', en, color, audio: `color_${en}_en` })))
  ride('numbers', 3, 'carousel', 2, 'دوّامة الأرقام', 'Carrousel des nombres', 'Number Carousel',
    NUMBERS.map((en, i) => ({ id: en, glyph: String(i + 1), en, audio: `num_${i + 1}_en` })))
  await batch.commit()
}
