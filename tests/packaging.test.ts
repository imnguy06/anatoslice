import { afterEach, expect, it, vi } from 'vitest'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, cpSync, mkdirSync, symlinkSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { download } from '../src/lib/volume'
import { allStructures, primary } from '../src/lib/catalog'
import manifest from '../public/volumes/thorax/manifest.json'

afterEach(() => vi.unstubAllGlobals())

it('loads the exact same labels whether the server serves gzip or the browser has already inflated it', async () => {
  const file = manifest.labels,
    packed = readFileSync('public/' + file.url)
  for (const data of [packed, gunzipSync(packed)]) {
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array(data)))
    let progress = 0
    const bytes = await download(file, new AbortController().signal, (n) => {
      progress += n
    })
    expect(progress).toBeCloseTo(file.bytes)
    expect(Buffer.from(bytes).equals(data)).toBe(true)
  }
})

it('rejects truncated asset downloads, not just HTTP errors', async () => {
  vi.stubGlobal('fetch', async () => new Response(new Uint8Array([31, 139, 8])))
  await expect(download(manifest.labels, new AbortController().signal, () => {})).rejects.toThrow(
    /Incomplete/,
  )
})

it('accepts a config-only atlas extension and blocks missing sources or mismatched labels in that config', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'anatoslice-catalog-'))
  try {
    cpSync('src/data', join(cwd, 'src/data'), { recursive: true })
    mkdirSync(join(cwd, 'public'))
    for (const folder of ['models', 'volumes', 'cases'])
      symlinkSync(resolve('public', folder), join(cwd, 'public', folder), 'dir')
    const id = 'fixture',
      path = join(cwd, 'src/data/datasets/fixture.json')
    const items = allStructures.filter((s) => s.dataset === 'thorax').map((s) => ({ ...s, dataset: id }))
    writeFileSync(join(cwd, 'public/fixture.json'), JSON.stringify({ ...manifest, id }))
    const check = () => {
      writeFileSync(path, JSON.stringify({ ...primary, id, manifest: 'fixture.json', items }))
      execFileSync(process.execPath, [resolve('scripts/check-refs.mjs')], { cwd, stdio: 'pipe' })
    }
    expect(check).not.toThrow()
    const first = items[0]
    items[0] = { ...first, referenceId: [] }
    expect(check).toThrow(/missing referenceId/)
    items[0] = { ...first, clinical: { ...first.clinical, vi: '[CẦN NGUỒN]' } }
    expect(check).toThrow(/unresolved source/)
    items[0] = { ...first, id: 200 }
    expect(check).toThrow(/missing terms/)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}, 30000)
