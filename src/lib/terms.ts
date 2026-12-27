import type { Lang, Structure } from './catalog'

/** Match complete, unambiguous names from this dataset. No inference about
 * laterality, abbreviations, or anatomy absent from the segmentation. */
export function termIndex(items: Structure[], lang: Lang) {
  const index = new Map<string, number>()
  for (const s of items) {
    for (const word of new Set([s[lang], s[lang].split(' · ')[0], s.latin])) {
      if (!word) continue
      const key = word.toLowerCase()
      index.set(key, index.has(key) && index.get(key) !== s.id ? 0 : s.id)
    }
  }
  const names = [...index.keys()].filter((n) => index.get(n)).sort((a, b) => b.length - a.length)
  const rx = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const pattern = rx
    ? new RegExp('(?<![\\p{L}\\p{M}\\p{N}])(' + rx + ')(?![\\p{L}\\p{M}\\p{N}])', 'giu')
    : null
  return (value: string) =>
    !pattern
      ? [{ word: value, id: 0 }]
      : value.split(pattern).map((word, i) => ({
          word,
          id: i % 2 ? (index.get(word.toLowerCase()) ?? 0) : 0,
        }))
}
