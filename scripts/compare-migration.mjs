// Compare the actual layer pixels on the same CT/MRI slices, ignoring 3D illumination.
import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
const [before = 'before', after = 'after', platform = 'webgl'] = process.argv.slice(2)
const path = (name, file) => '.cache/cs3d/' + name + '/' + platform + '/' + file
const read = async (name) => JSON.parse(await readFile(path(name, 'visual.json'), 'utf8')).runs[0].captures
const [a, b] = await Promise.all([read(before), read(after)])
const rows = []
const issues = []
const dir = '.cache/cs3d/' + after + '/compare-' + platform
await mkdir(dir, { recursive: true })
const pixels = async (file) => sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
// A grey CT/MRI pixel is achromatic; background (5,6,6) is not a label.
// Distance is symmetric, in screen pixels under the Chebyshev metric.
function map({ info: { width: w, height: h }, data: p }) {
  const d = new Uint16Array(w * h)
  for (let i = 0; i < d.length; i++) {
    const r = p[i * 3],
      g = p[i * 3 + 1],
      b = p[i * 3 + 2]
    if (Math.max(r, g, b) - Math.min(r, g, b) > 2) continue
    const x = i % w
    d[i] =
      Math.min(
        x ? d[i - 1] : 60000,
        i >= w ? d[i - w] : 60000,
        i >= w && x ? d[i - w - 1] : 60000,
        i >= w && x < w - 1 ? d[i - w + 1] : 60000,
      ) + 1
  }
  for (let i = d.length - 1; i >= 0; i--) {
    const x = i % w,
      above = i < d.length - w
    d[i] = Math.min(
      d[i],
      1 +
        Math.min(
          x < w - 1 ? d[i + 1] : 60000,
          above ? d[i + w] : 60000,
          above && x ? d[i + w - 1] : 60000,
          above && x < w - 1 ? d[i + w + 1] : 60000,
        ),
    )
  }
  return d
}
async function compare(file, labels) {
  const [p, q] = await Promise.all([before, after].map((k) => pixels(path(k, file))))
  assert.deepEqual([p.info.width, p.info.height], [q.info.width, q.info.height])
  const n = p.data.length / 3,
    delta = Buffer.alloc(3 * n)
  const colorRows = new Set()
  let changed = 0,
    sum = 0,
    peak = 0,
    mask = 0,
    nextMask = 0,
    changedColorPixels = 0,
    peakColorDelta = 0,
    xor = 0,
    farthest = 0,
    overOne = 0
  const m = labels && map(p),
    t = labels && map(q)
  for (let i = 0; i < n; i++) {
    let max = 0
    for (let j = 3 * i; j < 3 * i + 3; j++) {
      const d = Math.abs(p.data[j] - q.data[j])
      sum += d
      delta[j] = Math.min(255, d * 8)
      max = Math.max(max, d)
    }
    peak = Math.max(max, peak)
    if (max > 0) changed++
    if (labels) {
      if (!m[i]) mask++
      if (!t[i]) nextMask++
      // The same colored position can have different intensity without
      // moving. Report those pixels separately rather than calling it exact.
      if (!m[i] && !t[i] && max) {
        changedColorPixels++
        peakColorDelta = Math.max(peakColorDelta, max)
        colorRows.add(Math.floor(i / p.info.width))
      }
      if (Boolean(m[i]) !== Boolean(t[i])) {
        xor++
        const d = m[i] + t[i]
        if (d > 1) overOne++
        farthest = Math.max(farthest, d)
      }
    }
  }
  const { width, height } = p.info
  const channels = await Promise.all(
    [before, after].map((k) => sharp(path(k, file)).ensureAlpha().extractChannel('alpha').raw().toBuffer()),
  )
  const alphaChanged = channels[0].reduce((n, v, i) => n + Number(v !== channels[1][i]), 0)
  const raw = { width, height, channels: 3 }
  if (labels) {
    await sharp({ create: { width: width * 3 + 4, height, channels: 3, background: '#4a5456' } })
      .composite([p.data, q.data, delta].map((input, i) => ({ input, raw, top: 0, left: i * (width + 2) })))
      .png()
      .toFile(dir + '/' + file)
  }
  rows.push({
    file,
    width,
    height,
    pixels: n,
    changed,
    alphaChanged,
    meanAbsoluteChannelError: sum / (3 * n),
    peak,
    ...(labels
      ? {
          mask,
          nextMask,
          xor,
          farthest,
          overOne,
          changedColorPixels,
          peakColorDelta,
          colorDeltaRows: [...colorRows],
        }
      : {}),
  })
  if (labels && xor) issues.push(file + ': ' + xor + ' different colored pixel locations')
  if (alphaChanged) issues.push(file + ': ' + alphaChanged + ' changed alpha values')
  if (file.endsWith('-overlay.png') && changed) issues.push(file + ': ' + changed + ' changed overlay pixels')
}
assert.deepEqual(
  a.map((c) => c.name),
  b.map((c) => c.name),
)
for (const [i, c] of a.entries()) {
  try {
    assert.deepEqual(c, b[i])
  } catch (e) {
    issues.push(c.name + ': ' + e.message.slice(0, 1200))
  }
  for (const state of c.states) {
    for (const layer of ['scan', 'overlay'])
      await compare(c.name + '-' + state.k + '-' + layer + '.png', layer === 'scan')
  }
}
await compare('04-export.png', false)
const result = { before, after, platform, checkpoints: a.length, rows, issues }
await writeFile(dir + '/pixels.json', JSON.stringify(result, null, 2) + '\n')
console.table(
  rows.map(({ file, changed, mask, xor, farthest, overOne, meanAbsoluteChannelError }) => ({
    file,
    changed,
    mask,
    xor,
    farthest,
    overOne,
    mae: +meanAbsoluteChannelError.toFixed(4),
  })),
)
assert.deepEqual(issues, [])
