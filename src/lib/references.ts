import refs from '../data/references.json'
import cases from '../data/cases.json'
import pathology from '../data/pathology.json'
import reading from '../data/pathology-checklists.json'
import { allStructures, fold } from './catalog'
export type Ref = (typeof refs)[number]
export { refs }
export const refNumber = (id: string) => refs.findIndex((r) => r.id === id) + 1
export const byId = (id: string) => refs[refNumber(id) - 1]

export function filterRefs(q: string, group: string) {
  const ids = new Set(
    [...allStructures, ...cases, ...pathology].filter((s) => s.group === group).flatMap((x) => x.referenceId),
  )
  for (const c of pathology.filter((c) => c.group === group))
    for (const id of reading.find((r) => r.id === c.checklist)?.referenceId ?? []) ids.add(id)
  return refs.filter(
    (r) =>
      (!group || ids.has(r.id)) &&
      fold([r.apa, r.pmid, r.location, r.author, r.publisher, r.title].join(' ')).includes(fold(q)),
  )
}
export function bibtex(items: Ref[]) {
  const escape = (s: string) => s.replace(/[&%#_]/g, (c) => '\\' + c)
  return (
    items
      .map((r) => {
        const type = r.type === 'article' ? 'article' : r.type === 'textbook' ? 'book' : 'misc'
        const fields: Record<string, string | number | undefined | null> = {
          title: '{' + escape(r.title) + '}',
          author: r.author
            .split('; ')
            .map((s) => (s.includes(',') ? escape(s) : '{' + escape(s) + '}'))
            .join(' and '),
          year: r.year,
          [type === 'article' ? 'journal' : 'publisher']: escape(r.publisher),
          volume: r.volume,
          number: r.issue,
          pages: r.pages?.replace(/–/g, '--'),
          edition: r.edition,
          doi: r.doi,
          pmid: r.pmid,
          url: r.url,
          urldate: r.accessed,
        }
        return (
          '@' +
          type +
          '{anato-' +
          r.id +
          ',\n' +
          Object.entries(fields)
            .filter(([, value]) => value)
            .map(([k, val]) => '  ' + k + ' = {' + val + '}')
            .join(',\n') +
          '\n}'
        )
      })
      .join('\n\n') + '\n'
  )
}
export function ris(items: Ref[]) {
  return (
    items
      .map((r) => {
        const [start, end] = r.pages?.split('–') ?? []
        const fields = {
          TI: r.title,
          PY: r.year,
          AU: r.author.split('; '),
          ...(r.type === 'article' ? { JO: r.publisher } : { PB: r.publisher }),
          VL: r.volume,
          IS: r.issue,
          SP: start,
          EP: end,
          ET: r.edition,
          DO: r.doi,
          AN: r.pmid,
          UR: r.url,
          Y2: r.accessed,
        }
        return [
          'TY  - ' +
            (r.type === 'article'
              ? 'JOUR'
              : r.type === 'textbook'
                ? 'BOOK'
                : r.type === 'dataset'
                  ? 'DATA'
                  : 'STD'),
          ...Object.entries(fields).flatMap(([k, v]) =>
            !v ? [] : (Array.isArray(v) ? v : [v]).map((x) => k + '  - ' + x),
          ),
          'ER  - ',
        ].join('\r\n')
      })
      .join('\r\n\r\n') + '\r\n'
  )
}
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
