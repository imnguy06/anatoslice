import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import type { Manifest } from '../src/lib/catalog'

const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

// Only grant the streaming fast path to already-canonical atlases. Files
// requiring reorientation/scaling still go through the original NiiVue path.
export function sliceIndex(root: string) {
  const result: Record<string, string[]> = {}
  for (const name of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    if (!name.endsWith('manifest.json')) continue
    const m = JSON.parse(readFileSync(join(root, name), 'utf8')) as Manifest
    if (m.convention !== 'RAS' || m.illustration) continue
    const files = m.sequences ? Object.values(m.sequences).map((s) => s.image) : m.ct ? [m.ct] : []
    for (const file of files) {
      if (!file.rawSha256 || result[file.sha256]) continue
      const bytes = readFileSync(join(root, file.url))
      const raw = gunzipSync(bytes)
      if (sha(bytes) !== file.sha256 || sha(raw) !== file.rawSha256 || raw.length !== file.rawBytes)
        throw Error('Unexpected NIfTI digest: ' + file.url)
      const [x, y, z] = m.dims
      const stride = 2 * x * y
      if (
        raw.length !== 352 + z * stride ||
        raw.readInt32LE(0) !== 348 ||
        raw.readInt16LE(40) !== 3 ||
        raw.readInt16LE(70) !== 4 ||
        raw.readInt16LE(72) !== 16 ||
        raw.readFloatLE(108) !== 352 ||
        raw.readFloatLE(112) !== 1 ||
        raw.readFloatLE(116) !== 0 ||
        raw.readInt16LE(254) === 0 ||
        (raw[123] & 7) !== 2 ||
        raw.toString('ascii', 344, 347) !== 'n+1' ||
        m.dims.some((d, i) => d !== raw.readUint16LE(42 + 2 * i)) ||
        m.spacing.some(
          (mm, i) =>
            Math.abs(mm - raw.readFloatLE(80 + i * 4)) > 1e-4 ||
            m.spacing.some(
              (_, j) => Math.abs(raw.readFloatLE(280 + i * 16 + j * 4) - (i === j ? mm : 0)) > 1e-4,
            ),
        )
      )
        continue
      const proofs = [sha(raw.subarray(0, 352))]
      for (let k = 0; k < z; k++) proofs.push(sha(raw.subarray(352 + k * stride, 352 + (k + 1) * stride)))
      result[file.sha256] = proofs
    }
  }
  return result
}

/** Build-time only. No duplicated scan, repository sidecar or range server. */
export function proofModule(): Plugin {
  const id = 'virtual:anatoslice-slice-proofs'
  let root = 'public'
  return {
    name: 'anatoslice-slice-proofs',
    configResolved(config) {
      root = config.publicDir
    },
    resolveId(name) {
      if (name === id) return '\0' + id
    },
    load(name) {
      if (name === '\0' + id) return 'export default ' + JSON.stringify(sliceIndex(root))
    },
  }
}
