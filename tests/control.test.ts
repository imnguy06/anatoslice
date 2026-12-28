import { afterEach, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { base, datasets, type Manifest } from '../src/lib/catalog'
import { openAtlas } from '../src/lib/volume'

afterEach(() => vi.unstubAllGlobals())

for (const id of ['brain', 'abdomen', 'thorax']) {
  it('only requests the primary preview and mask for the 2D control: ' + id, async () => {
    const study = datasets.find((d) => d.id === id)!
    const m: Manifest = JSON.parse(readFileSync('public/' + study.manifest, 'utf8'))
    const requests: string[] = []
    const signal = new AbortController().signal
    const progress: number[] = []
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      expect(init.signal).toBe(signal)
      const path = url.slice(base.length)
      requests.push(path)
      if (path === study.manifest) {
        if (m.sequences) m.sequences = Object.fromEntries(Object.entries(m.sequences).reverse())
        return Response.json(m)
      }
      return new Response(new Uint8Array(readFileSync('public/' + path)))
    })
    const ref = await openAtlas(study, signal, (n) => progress.push(n), 'control2d')
    const expected = m.sequences ? m.sequences[study.defaultPreset].preview : m.preview!
    expect(requests.sort()).toEqual([study.manifest, expected.url, m.labels.url].sort())
    expect(ref.model).toBeUndefined()
    expect(ref.partner).toBeUndefined()
    expect(ref.labels.length).toBe(m.dims.reduce((s, n) => s * n, 1))
    expect(ref.modality).toBe(id === 'brain' ? 'MRI T1' : 'CT')
    expect(progress.at(-1)).toBe(98)
    if (id === 'brain') {
      requests.length = 0
      const full = await openAtlas(study, signal, () => {})
      expect(full.partner?.modality).toBe('MRI T2')
      expect(full.window).toEqual(ref.window)
      expect(full.model?.byteLength).toBe(m.model.bytes)
      expect(requests).toContain(m.sequences!.T2.preview.url)
    }
  })
}
