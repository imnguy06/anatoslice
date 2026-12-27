// Recompute from the recorded samples without launching browsers or fetching
// anything. Pass .cache/cs3d to audit a fresh local run. The archived reports
// use the same relative names. Never overwrite the original docs/qa reports.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const dir = process.argv.slice(2).find((s) => !s.startsWith('--')) ?? 'docs/cornerstone'
const load = async (path) => JSON.parse(await readFile(join(dir, path + '.json'), 'utf8'))
const round = (number) => Math.round(number * 100) / 100
const add = (values) => values.reduce((sum, v) => sum + v, 0)
function median(list) {
  assert.ok(list.length && list.every(Number.isFinite))
  const ordered = [...list].sort((a, b) => a - b)
  const index = Math.floor(ordered.length / 2)
  return round((ordered[index] + ordered[ordered.length - 1 - index]) / 2)
}
const first = await load('before/webgl/metrics')
const { machine, chromium, viewport } = first
const performance = {}
const comparisons = {}
const direct = {}
const imageTotals = {}
for (const mode of ['webgl', 'cpu']) {
  const oldAtlas = await load('pre/direct-' + mode).catch((error) => {
    if (error.code !== 'ENOENT') throw error
    return load('before/direct-' + mode)
  })
  const newAtlas = await load('post/direct-' + mode)
  for (const atlas of [oldAtlas, newAtlas]) {
    assert.equal(atlas.engine, mode)
    assert.equal(atlas.chromium, chromium)
    assert.deepEqual(atlas.errors, [])
  }
  assert.deepEqual(newAtlas.checks, oldAtlas.checks)
  assert.deepEqual(newAtlas.captures, oldAtlas.captures)
  direct[mode] = { identicalTests: newAtlas.checks.length, pairedScenes: newAtlas.captures.length }
  for (const stage of ['before', 'after']) {
    const key = stage + '/' + mode
    const wheel = await load(key + '/metrics')
    const drag = await load(key + '/drag')
    const continuous = await load(key + '/step-drag')
    for (const series of [wheel, drag, continuous]) {
      assert.deepEqual(series.machine, machine)
      assert.deepEqual(series.viewport, viewport)
      assert.equal(series.chromium, chromium)
      assert.equal(series.cpu, mode === 'cpu')
      assert.ok(series.runs.length)
      for (const r of series.runs) assert.deepEqual(r.errors, [])
    }
    const { runs } = wheel
    const values = (fn) => median(runs.map(fn))
    const rolling = (name) => {
      const size = runs[0][name].frames
      const contexts = Object.keys(runs[0][name].contextsDrawing).length
      for (const r of runs) {
        const { timesMs, fps, p95ms, contextsDrawing } = r[name]
        const pss = r[name + 'Memory']
        assert.equal(pss.pssKiB, add(pss.processes.map(([, kib]) => kib)))
        assert.equal(timesMs.length, size)
        const ordered = [...timesMs].sort((a, b) => a - b)
        assert.equal(round((1000 * size) / add(timesMs)), fps)
        assert.equal(round(ordered[Math.ceil(0.95 * size) - 1]), p95ms)
        assert.equal(Object.keys(contextsDrawing).length, contexts)
      }
      return {
        stepsPerRun: size,
        activeContexts: contexts,
        fps: values((r) => r[name].fps),
        p95ms: values((r) => r[name].p95ms),
        pssMiB: values((r) => r[name + 'Memory'].pssKiB / 1024),
      }
    }
    const series = drag.runs.map(({ drag }) => {
      assert.equal(drag.warmup.length, 4)
      assert.equal(drag.samples.length, 20)
      const times = drag.samples.map((point) => point.ms).sort((a, b) => a - b)
      assert.ok(times.every((t) => Number.isFinite(t) && t >= 0))
      assert.equal(drag.p50ms, times[9])
      assert.equal(drag.p95ms, times[18])
      assert.equal(drag.under50ms, times.filter((v) => v < 50).length)
      return times
    })
    const moves = series.flat()
    const percentile = (p) => median(series.map((sorted) => sorted[Math.ceil(p * sorted.length) - 1]))
    const steps = continuous.runs.map(({ stepDrag: { warmup, samples } }) => {
      assert.equal(warmup.length, 4)
      assert.equal(samples.length, 20)
      let index = 114
      for (const [i, s] of [...warmup, ...samples].entries()) {
        index += i % 8 < 4 ? 1 : -1
        assert.equal(s.index, index)
        assert.ok(Number.isFinite(s.ms) && s.ms > 0)
      }
      return samples.map((s) => s.ms).sort((a, b) => a - b)
    })
    const allSteps = steps.flat()
    performance[key] = {
      freshProfiles: runs.length,
      firstScanMs: values((r) => r.timings.firstScanMs),
      fullAndHandleMs: values((r) => r.timings.fullAndHandleMs),
      pair: rolling('pair'),
      mpr: rolling('mpr'),
      continuousOneSliceDrag: {
        freshProfiles: steps.length,
        samples: allSteps.length,
        under50ms: allSteps.filter((ms) => ms < 50).length,
        p50ms: median(steps.map((s) => s[9])),
        p95ms: median(steps.map((s) => s[18])),
        maxMs: round(Math.max(...allSteps)),
        updatesPerSecond: median(steps.map((s) => (1000 * s.length) / add(s))),
      },
      drag: {
        freshProfiles: series.length,
        samples: moves.length,
        under50ms: moves.filter((ms) => ms < 50).length,
        p50ms: percentile(0.5),
        p95ms: percentile(0.95),
        maxMs: round(Math.max(...moves)),
      },
    }
  }
  for (const tag of ['after', 'after-tools']) {
    const key = tag + '/compare-' + mode
    const { rows, issues, checkpoints } = await load(key + '/pixels')
    const scans = rows.filter((r) => r.file.endsWith('-scan.png'))
    const overlays = rows.filter((r) => r.file.endsWith('-overlay.png'))
    const exports = rows.filter((r) => r.file.endsWith('-export.png'))
    assert.ok(scans.length > 0 && exports.length)
    assert.equal(scans.length, overlays.length)
    assert.ok(rows.every((r) => r.width * r.height === r.pixels && r.alphaChanged === 0))
    assert.ok(scans.every((s) => s.xor === 0 && s.mask === s.nextMask))
    assert.ok(overlays.every((s) => s.changed === 0))
    comparisons[key] = {
      checkpoints,
      pairedFilms: scans.length,
      scanPixels: add(scans.map((s) => s.pixels)),
      changedScanPixels: add(scans.map((s) => s.changed)),
      colorMaskBefore: add(scans.map((s) => s.mask)),
      colorMaskAfter: add(scans.map((s) => s.nextMask)),
      colorMaskXor: add(scans.map((s) => s.xor)),
      changedColorPixels: add(scans.map((s) => s.changedColorPixels)),
      peakColorDelta: Math.max(...scans.map((s) => s.peakColorDelta)),
      farthestPixel: Math.max(...scans.map((s) => s.farthest)),
      changedOverlayRGB: add(overlays.map((s) => s.changed)),
      changedAlpha: add(rows.map((s) => s.alphaChanged)),
      exports,
      issues,
    }
  }
  const subsets = [comparisons['after/compare-' + mode], comparisons['after-tools/compare-' + mode]]
  imageTotals[mode] = Object.fromEntries(
    [
      'pairedFilms',
      'scanPixels',
      'changedScanPixels',
      'colorMaskBefore',
      'colorMaskAfter',
      'colorMaskXor',
      'changedColorPixels',
      'changedOverlayRGB',
      'changedAlpha',
    ].map((key) => [key, add(subsets.map((s) => s[key]))]),
  )
}
const ids = [
  'atlas-cpu',
  'atlas-webgl',
  'pacs-cpu',
  'pacs-webgl',
  'cases-cpu',
  'cases-webgl',
  'anchors',
  'anchors-webgl',
  'tablet-chromium',
  'tablet-webkit',
  'access',
]
const gates = {}
const hosts = await load('hosts/local')
for (const id of ids) {
  const record = await load('post/gates/' + id)
  assert.equal(record.id, id)
  assert.equal(record.indexSha256, hosts.unchangedPagesIndex)
  gates[id] = record.code
}
const anchors = await load('post/picks')
assert.deepEqual(anchors.errors, [])
assert.deepEqual(anchors.studies, JSON.parse(await readFile('docs/qa/live-anchors.json', 'utf8')).studies)
const picksByStudy = Object.fromEntries(anchors.studies.map((s) => [s.id, s.rows.length]))
assert.equal(add(Object.values(picksByStudy)), anchors.passed)
const stream = await load('stream/result')
assert.deepEqual(stream.errors, [])
assert.equal(stream.partialDifferenceBytes, 0)
assert.equal(stream.aborted, true)
assert.equal(stream.gridContextsThroughLessonSwitch, 1)
assert.equal(stream.gridsAfterSwitch, 2)
assert.equal(stream.cpuAfterLoss, stream.resumed)
const planes = ['axial', 'coronal', 'sagittal', 'volume3d']
assert.deepEqual([...stream.planes].sort(), planes)
const localHosts = {}
for (const key of ['vercel', 'cloudflare']) {
  const { urls, views, linkedScroll, offlineHomeFromSW, offlineCT, errors } = hosts[key]
  assert.deepEqual(errors, [])
  assert.deepEqual([...views].sort(), planes)
  assert.equal(urls, hosts.rootBuild.files + 1)
  assert.ok(linkedScroll && offlineHomeFromSW && offlineCT)
  localHosts[key] = { urls, views, linkedScroll, offlineHomeFromSW, offlineCT }
}
const report = {
  machine,
  chromium,
  viewport,
  indexSha256: hosts.unchangedPagesIndex,
  performance,
  direct,
  imageTotals,
  comparisons,
  picksByStudy,
  nativeSlices: stream.steps.map((s) => s.slices),
  partialDifferenceBytes: stream.partialDifferenceBytes,
  lessonChangeAborted: stream.aborted,
  gridsAfterSwitch: stream.gridsAfterSwitch,
  gridContextsThroughLessonSwitch: stream.gridContextsThroughLessonSwitch,
  gates,
  localHosts,
}
const text = JSON.stringify(report, null, 2) + '\n'
if (process.argv.includes('--save')) {
  assert.ok(['docs/cornerstone', '.cache/cs3d'].some((p) => resolve(p) === resolve(dir)))
  await writeFile(join(dir, 'summary.json'), text)
} else process.stdout.write(text)
if (
  Object.values(gates).some((code) => code !== 0) ||
  Object.values(comparisons).some((c) => c.issues.length)
)
  process.exitCode = 1
