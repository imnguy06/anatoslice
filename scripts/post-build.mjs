import { appendFile, copyFile, readdir, stat, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
const policy =
  "default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; img-src 'self' data: blob:; connect-src 'self' blob: data:; font-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:"
const html = await readFile('dist/index.html', 'utf8')
await writeFile(
  'dist/index.html',
  html.replace('<head>', '<head>\n    <meta http-equiv="Content-Security-Policy" content="' + policy + '">'),
)
await copyFile('dist/index.html', 'dist/404.html')
// The JS bundle license report does not include every font or packages
// that omit the upstream copyright text from their npm tarball.
for (const path of [
  'LICENSE',
  'NOTICE.md',
  'public/MNI-COPYING.txt',
  'node_modules/dicom-parser/LICENSE',
  'node_modules/jpeg-lossless-decoder-js/LICENSE',
  'node_modules/@cornerstonejs/codec-charls/LICENSE',
  'licenses/Cornerstone3D.txt',
  'node_modules/@kitware/vtk.js/LICENSE',
  ...'Inter IBM-Plex-Mono NiiVue react-three-fiber maath Apache-2.0 CornerstoneCodecs CharLS OpenJPEG libjpeg-turbo IJG'
    .split(' ')
    .map((id) => 'licenses/' + id + '.txt'),
]) {
  await appendFile('dist/third-party.txt', '\n\n## ' + path + '\n\n' + (await readFile(path, 'utf8')))
}
const files = (await readdir('dist', { recursive: true })).sort()
let total = 0
const core = [],
  optional = [],
  versionHash = createHash('sha256')
const configs = (await readdir('src/data/datasets')).filter((n) => n.endsWith('.json')).sort()
const primary = JSON.parse(
  await readFile(
    'src/data/datasets/' + (configs.includes('thorax.json') ? 'thorax.json' : configs[0]),
    'utf8',
  ),
)
const meta = JSON.parse(await readFile('dist/' + primary.manifest, 'utf8'))
const mainFiles = meta.sequences
  ? Object.values(meta.sequences).flatMap((s) => [s.preview, s.image])
  : [meta.preview, meta.ct]
const atlas = new Set([primary.manifest, meta.model.url, meta.labels.url, ...mainFiles.map((f) => f.url)])
const bytes = {}
for (const name of files) {
  const f = await stat(path.join('dist', name))
  if (!f.isFile() || name === 'sw.js') continue
  if (f.size >= 100_000_000) throw Error('Asset too large: ' + name)
  total += f.size
  const url = name.split(path.sep).join('/')
  versionHash.update(url).update(await readFile(path.join('dist', name)))
  if (url === '404.html') continue
  if (!atlas.has(url) && /^(models|volumes|cases)\//.test(url)) {
    optional.push(url)
    bytes[url] = f.size
  } else core.push(url)
}
const code = await readFile('scripts/service-worker.js', 'utf8')
const version = versionHash.update(code).digest('hex').slice(0, 20)
const initialCT = meta.ct && core.includes(meta.ct.url) ? meta.ct : undefined
const sw = 'self.BUILD=' + JSON.stringify({ version, core, optional, bytes, initialCT }) + ';\n' + code
await writeFile('dist/sw.js', sw)
total += Buffer.byteLength(sw)
if (total > 300_000_000) throw Error('Site exceeds 300 MB')
console.log('Offline', version, core.length, 'core files;', optional.length, 'on demand')
console.log('Pages assets:', total, 'bytes')
