/**
 * Optional historical audit. Run at the root of a trusted full clone after
 * npm ci. Only these fixed releases are executed; no working files change.
 * Node modules are reused only if all historic lock entries still match.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const releases = {
  A: '2942c93ee3fee22b45ed6076e9ca08038d558955',
  B: 'b4a6a1d4e5237d05000bb98c46646aa595e8f402',
  C: '6afbd18a5a6ec7798b39aca6041a5a6af8cf878a',
  D: 'b28e8bab29b932cef483f75ee705f8c741384575',
  E: '6fdd824706ada39352f28076d3b16064c6e65b53',
  F: 'b677955e002da17850173f8b108691a8604242d1',
  G: '49736c4e2fb5c4cb429c7368d8464b8a72643bb3',
  H: '67874133ed4a8626f22e5e90b5570fe6e0ce2e1a',
  I: '6a4864147978eb925b04d6164b381102cf3c9bf7',
  J: 'c0f24135f98a9295a08715e7d07a1ffd99216067',
  K: '8536cd912490b955c0ee42c9329af2ab4e59d8d4',
}
const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const lock = json('package-lock.json').packages
const stages = []
const seen = new Set()
const start = new Date().toISOString()
// A predates the app entry point. It served the geometry report under Vite.
async function geometry(root) {
  const server = await createServer({
    root,
    configFile: join(root, 'vite.config.ts'),
    cacheDir: join(root, '.cache/vite'),
    server: { host: '127.0.0.1', port: 0, hmr: false },
    optimizeDeps: { noDiscovery: true },
    logLevel: 'error',
  })
  try {
    await server.listen()
    const base = server.resolvedUrls.local[0]
    const paths = [
      'docs/qa/',
      'docs/qa/qa0.png',
      'docs/qa/qa1.png',
      'docs/qa/qa2.png',
      'docs/qa/thorax.json',
      'volumes/thorax/manifest.json',
    ]
    for (const path of paths) {
      const response = await fetch(new URL(path, base))
      assert.equal(response.status, 200, path)
      const bytes = new Uint8Array(await response.arrayBuffer())
      if (path.endsWith('.png')) assert.equal(bytes[0], 137)
      else if (path.endsWith('.json')) assert.ok(JSON.parse(new TextDecoder().decode(bytes)))
      else assert.match(new TextDecoder().decode(bytes), /id="dist"/)
    }
    return { entry: 'docs/qa/', http200: paths }
  } finally {
    await server.close()
  }
}
for (const [stage, sha] of Object.entries(releases)) {
  const root = mkdtempSync(join(tmpdir(), 'anatoslice-replay-'))
  try {
    const tar = join(root, 'release.tar')
    execFileSync('git', ['archive', '--format=tar', '--output=' + tar, sha])
    execFileSync('tar', ['-xf', tar, '-C', root])
    rmSync(tar)
    const files = json(join(root, 'package-lock.json')).packages
    for (const [name, old] of Object.entries(files)) {
      assert.ok(lock[name], name)
      assert.equal(old.version, lock[name].version, name)
      assert.equal(old.integrity, lock[name].integrity, name)
    }
    symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'junction')
    const run = (...args) =>
      execFileSync('npm', args, { cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 4_000_000 })
    const refs = run('run', 'check:refs', '--silent').trim()
    assert.match(refs, /References OK/)
    const sources = json(join(root, 'src/data/references.json'))
    const added = sources.filter((r) => !seen.has(r.id)).map(({ id, url }) => ({ id, url }))
    for (const r of sources) seen.add(r.id)
    run('test', '--silent', '--', '--reporter=json', '--outputFile=result.json')
    const result = json(join(root, 'result.json'))
    assert.ok(result.success && result.numPassedTests === result.numTotalTests)
    const serve =
      stage === 'A'
        ? await geometry(root)
        : {
            entry: 'index.html',
            buildBytes: Number(run('run', 'build', '--silent').match(/Pages assets: (\d+) bytes/)?.[1]),
          }
    if (stage !== 'A') assert.ok(serve.buildBytes > 0)
    const row = { stage, sha, vitest: result.numPassedTests, checkRefs: refs, added, ...serve }
    stages.push(row)
    console.log(stage, sha.slice(0, 7), row.vitest, refs, added.length, serve.buildBytes ?? serve.entry)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}
const report = {
  startUTC: start,
  completedUTC: new Date().toISOString(),
  node: process.version,
  method:
    'git archive; reuse npm ci with matching locked versions and integrity; npm test and npm run check:refs; Vite HTTP checks at A and npm run build at B through K. Historical builds, not the current public deployment.',
  stages,
}
if (process.argv.includes('--save'))
  writeFileSync('docs/qa/milestones.json', JSON.stringify(report, null, 2) + '\n')
