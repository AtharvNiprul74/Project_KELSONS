// Two-letter monogram for a client, used until a real logo is added
const SKIP = new Set(['&', 'pvt.', 'pvt', 'ltd.', 'ltd', 'inc.', 'inc', 'unit-ii', 'engg.', 'co.', 'and'])

export function initials(name) {
  const words = (name || '').split(/\s+/).filter((w) => w && !SKIP.has(w.toLowerCase()))
  const letters = words.slice(0, 2).map((w) => w[0].toUpperCase())
  return letters.join('') || '?'
}
