/** Simple question so small children stay out of the parent area. Not a security control. */
export function askGrownUp() {
  const a = 6 + Math.floor(Math.random() * 4)
  const b = 6 + Math.floor(Math.random() * 4)
  return window.prompt(`👨‍👩‍👧  ${a} × ${b} = ?`) === String(a * b)
}
