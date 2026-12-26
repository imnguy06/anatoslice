/** Compare a deployed Pages site with a fresh local build of the same revision.
 * Includes the homepage, 404.html and files such as optional study volumes that
 * a successful first page view would not necessarily download. */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { relative } from 'node:path'

const args = process.argv.slice(2)
const root = new URL(args.find((a) => a.startsWith('https://')) ?? 'https://imnguy06.github.io/anatoslice/')
if (!root.pathname.endsWith('/') || root.search || root.hash) throw Error('Give a site root ending with /')
const run = promisify(execFile)
const entries = await readdir('dist', { withFileTypes: true, recursive: true })
const paths = entries
  .filter((e) => e.isFile())
  .map((e) => relative('dist', e.parentPath + '/' + e.name).replaceAll('\\', '/'))
  .sort()
if (!['index.html', '404.html', 'sw.js'].every((p) => paths.includes(p))) throw Error('Build it first')
const pending = ['', ...paths]
const report = {
  root: root.href,
  checkedUTC: new Date().toISOString(),
  count: paths.length,
  bytes: 0,
  largest: 0,
  issues: [],
  responses: [],
}
async function worker() {
  while (pending.length) {
    const route = pending.shift()
    const local = await readFile('dist/' + (route || 'index.html'))
    if (route) {
      report.bytes += local.length
      report.largest = Math.max(report.largest, local.length)
    }
    try {
      const { stdout } = await run(
        'curl',
        [
          '--silent',
          '--show-error',
          '--max-time',
          '90',
          '--compressed',
          '-w',
          '%{http_code}',
          new URL(route, root).href,
        ],
        { encoding: 'buffer', maxBuffer: 128_000_000 },
      )
      const body = stdout.subarray(0, -3)
      const status = Number(stdout.subarray(-3).toString())
      const equal = body.equals(local)
      const decoded = !equal && route.endsWith('.gz') && body.equals(gunzipSync(local))
      if (status !== 200 || !(equal || decoded)) {
        report.issues.push({ route, status, bytes: body.length, expectedBytes: local.length })
      } else {
        report.responses.push({
          route: route || './',
          status,
          decoded,
          sha256: createHash('sha256').update(local).digest('hex'),
        })
      }
    } catch (err) {
      report.issues.push({ route, error: err.message })
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker))
report.responses.sort((a, b) => a.route.localeCompare(b.route))
if (report.issues.length) {
  console.error(report.issues)
  process.exitCode = 1
} else {
  if (args.includes('--save'))
    await writeFile('docs/qa/live-assets.json', JSON.stringify(report, null, 2) + '\n')
  console.log(
    'HTTP 200, content matches: homepage +',
    report.count,
    'build files;',
    report.bytes,
    'bytes; largest',
    report.largest,
  )
}
