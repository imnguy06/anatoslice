// Only the static, labelled, single-primitive GLBs produced by compress.mjs.
// The viewer constructs its own normals after transforming positions to mm.
// This pass never invokes an encoder: even shared triangle streams stay intact.
import assert from 'node:assert/strict'

const ext = 'EXT_meshopt_compression'
const align = n => Math.ceil(n / 4) * 4
const keys = (obj, names) => assert.deepEqual(Object.keys(obj).sort(), names.split(' ').sort())
const u32 = (...ns) => {
  const b = Buffer.alloc(ns.length * 4)
  ns.forEach((n, i) => b.writeUInt32LE(n, 4 * i))
  return b
}

export function withoutStoredNormals(input) {
  const b = Buffer.from(input)
  const len = b.readUInt32LE(12)
  assert.ok(len % 4 === 0 && len + 28 <= b.length)
  assert.ok(b.subarray(0, 20).equals(u32(0x46546c67, 2, b.length, len, 0x4e4f534a)))
  const g = JSON.parse(b.toString('utf8', 20, 20 + len))
  keys(g, 'asset accessors bufferViews buffers meshes nodes scenes scene extensionsUsed extensionsRequired')
  assert.equal(g.asset.version, '2.0')
  assert.deepEqual(g.extensionsRequired, [ext, 'KHR_mesh_quantization'])
  assert.deepEqual(g.extensionsUsed, g.extensionsRequired)
  const bin = b.subarray(len + 28)
  assert.ok(b.subarray(20 + len, 28 + len).equals(u32(bin.length, 0x004e4942)))
  assert.equal(g.buffers.length, 2)
  assert.deepEqual(g.buffers[0], { byteLength: bin.length })
  keys(g.buffers[1], 'byteLength extensions')
  assert.deepEqual(g.buffers[1].extensions, { [ext]: { fallback: true } })
  assert.ok(g.nodes.length && g.nodes.length === g.meshes.length)
  for (const node of g.nodes) {
    keys({ scale: null, translation: null, ...node }, 'name extras translation scale mesh')
    assert.ok(Number.isInteger(node.extras.id) && g.meshes[node.mesh])
  }

  const skip = new Set(), discard = new Set(), keep = new Set()
  for (const mesh of g.meshes) {
    keys(mesh, mesh.extras === undefined ? 'name primitives' : 'name extras primitives')
    assert.equal(mesh.primitives.length, 1)
    const p = mesh.primitives[0]
    keys(p, 'indices attributes mode')
    assert.equal(p.mode, 4)
    keys(p.attributes, 'POSITION NORMAL')
    const { POSITION, NORMAL } = p.attributes
    const xyz = g.accessors[POSITION], normal = g.accessors[NORMAL]
    assert.ok(xyz.type === 'VEC3' && normal.type === 'VEC3' && normal.count === xyz.count)
    assert.equal(g.accessors[p.indices].type, 'SCALAR')
    assert.ok(!skip.has(NORMAL) && !discard.has(normal.bufferView))
    skip.add(NORMAL)
    discard.add(normal.bufferView)
    keep.add(POSITION)
    keep.add(p.indices)
  }

  const retained = new Set()
  for (const [i, a] of g.accessors.entries()) {
    assert.ok(!a.sparse && !a.extensions && g.bufferViews[a.bufferView])
    assert.notEqual(skip.has(i), keep.has(i))
    assert.equal(skip.has(i), discard.has(a.bufferView), 'NORMAL shares a retained view')
    if (keep.has(i)) retained.add(a.bufferView)
  }
  const views = [], viewMap = new Map(), chunks = []
  let oldBin = 0, oldFallback = 0, offset = 0, fallback = 0
  for (const [i, v] of g.bufferViews.entries()) {
    keys(v.extensions, ext)
    const c = v.extensions[ext]
    assert.ok(v.buffer === 1 && c.buffer === 0 && c.byteOffset === oldBin && v.byteOffset === oldFallback)
    assert.ok(Number.isInteger(c.byteLength) && c.byteLength > 0 && c.byteOffset + c.byteLength <= bin.length)
    assert.ok(v.byteLength > 0 && v.byteLength === c.byteStride * c.count)
    oldBin += align(c.byteLength)
    oldFallback += align(v.byteLength)
    if (discard.has(i)) {
      assert.equal(c.mode, 'ATTRIBUTES')
      continue
    }
    assert.ok(retained.has(i))
    chunks.push(bin.subarray(c.byteOffset, oldBin))
    c.byteOffset = offset
    v.byteOffset = fallback
    offset += align(c.byteLength)
    fallback += align(v.byteLength)
    viewMap.set(i, views.push(v) - 1)
  }
  assert.equal(oldBin, bin.length)
  assert.equal(oldFallback, g.buffers[1].byteLength)
  g.buffers[0].byteLength = offset
  g.buffers[1].byteLength = fallback
  g.bufferViews = views
  const newIds = new Map()
  g.accessors = g.accessors.filter((a, i) => {
    if (skip.has(i)) return false
    a.bufferView = viewMap.get(a.bufferView)
    newIds.set(i, newIds.size)
    return true
  })
  for (const mesh of g.meshes) {
    const p = mesh.primitives[0]
    p.indices = newIds.get(p.indices)
    p.attributes = { POSITION: newIds.get(p.attributes.POSITION) }
  }
  const json = Buffer.from(JSON.stringify(g)), size = align(json.length)
  const header = u32(0x46546c67, 2, 28 + size + offset, size, 0x4e4f534a)
  return Buffer.concat([header, json, Buffer.alloc(size - json.length, 32), u32(offset, 0x004e4942), ...chunks])
}
