// Needs Python's edge-tts:  pip install edge-tts   (online service, no key)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { COLORS, LETTERS, NUMBERS } from './content'

const clips: [string, string][] = [
  ...LETTERS.map(({ ch, word }): [string, string] => [`letter_${ch}_name_en`, `${ch.toUpperCase()}. ${word}.`]),
  ...COLORS.map(([en]): [string, string] => [`color_${en}_en`, en]),
  ...NUMBERS.map((en, i): [string, string] => [`num_${i + 1}_en`, en]),
]
mkdirSync('public/audio', { recursive: true })
for (const [name, text] of clips) {
  const file = `public/audio/${name}.mp3`
  if (existsSync(file)) continue
  execFileSync('edge-tts', ['--voice', 'en-US-AnaNeural', '--text', text, '--write-media', file], { stdio: 'inherit' })
}
console.log(`${clips.length} clips ready`)
