export function play(file: string, fallback: string) {
  const speak = () => {
    if (!('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(fallback)
    u.lang = 'en-US'
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  }
  new Audio(`/audio/${file}.mp3`).play().catch(speak)
}
