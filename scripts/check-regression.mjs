// Re-run the approved suites without --record or --save. Capture only their
// actual output, never mix evidence for this branch with docs/qa on main.
import { spawn } from 'node:child_process'
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const root = process.argv.find((arg) => arg.startsWith('http://')) ?? 'http://127.0.0.1:4173/anatoslice/'
assert.equal(new URL(root).hostname, '127.0.0.1')
const suites = {
  'atlas-webgl': ['check:atlas', '--webgl'],
  'atlas-cpu': ['check:atlas'],
  'pacs-webgl': ['smoke', '--webgl'],
  'pacs-cpu': ['smoke'],
  'cases-webgl': ['check:pathology', '--webgl'],
  'cases-cpu': ['check:pathology'],
  'tablet-chromium': ['check:tablet'],
  'tablet-webkit': ['check:tablet', '--webkit'],
  access: ['check:access'],
  anchors: ['scripts/check-anchors.mjs'],
  'anchors-webgl': ['scripts/check-anchors.mjs', '--cornerstone'],
}
const selected = process.argv.slice(2).filter((arg) => !arg.startsWith('http://'))
const post = '.cache/cs3d/post'
await mkdir(post + '/gates', { recursive: true })
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const index = hash(await readFile('dist/index.html'))
async function verifySite() {
  for (const file of ['index.html', 'sw.js']) {
    const remote = await fetch(root + file)
    assert.ok(remote.ok)
    const local = hash(await readFile('dist/' + file))
    assert.equal(hash(new Uint8Array(await remote.arrayBuffer())), local, root + file)
    if (file === 'index.html') assert.equal(local, index, 'build changed during run')
  }
}
for (const id of selected.length ? selected : Object.keys(suites)) {
  await verifySite()
  assert.ok(Object.hasOwn(suites, id), 'Unknown suite: ' + id)
  const [cmd, ...flags] = suites[id]
  const args = cmd.endsWith('.mjs')
    ? ['node', cmd, root, ...flags]
    : ['npm', 'run', cmd, '--', root, ...flags]
  const startedUTC = new Date().toISOString()
  console.log(startedUTC, id, args.join(' '))
  const child = spawn(args[0], args.slice(1), { stdio: ['ignore', 'pipe', 'pipe'] })
  let output = ''
  for (const pipe of [child.stdout, child.stderr]) {
    pipe.setEncoding('utf8')
    pipe.on('data', (data) => {
      output += data
      process.stdout.write(data)
    })
  }
  const code = await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', resolve)
  })
  const receipt = {
    id,
    args,
    startedUTC,
    endedUTC: new Date().toISOString(),
    indexSha256: index,
    code,
    lines: output.trim().split(/\r?\n/),
  }
  await writeFile(post + '/gates/' + id + '.json', JSON.stringify(receipt, null, 2) + '\n')
  if (code !== 0) {
    process.exitCode = 1
    continue
  }
  await verifySite()
  if (id.startsWith('atlas-')) {
    const folder = 'direct-' + id.slice(6)
    const report = JSON.parse(await readFile('.cache/' + folder + '.json', 'utf8'))
    assert.deepEqual(report.errors, [])
    assert.equal(report.root, root)
    const baseline = JSON.parse(
      await readFile('.cache/cs3d/pre/' + folder + '.json', 'utf8').catch((error) => {
        if (error.code !== 'ENOENT') throw error
        return readFile('docs/cornerstone/before/' + folder + '.json', 'utf8')
      }),
    )
    assert.deepEqual(report.checks, baseline.checks)
    assert.deepEqual(report.captures, baseline.captures)
    await mkdir(join(post, folder), { recursive: true })
    await copyFile('.cache/' + folder + '.json', join(post, folder + '.json'))
    for (const name of report.captures) await copyFile(join('.cache', folder, name), join(post, folder, name))
  }
}
