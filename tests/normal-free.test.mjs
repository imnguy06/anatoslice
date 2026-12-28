import { expect, it } from 'vitest'
import { Buffer } from 'node:buffer'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import { withoutStoredNormals } from '../scripts/prepare-data/normal-free.mjs'
import { unpackMesh } from '../src/lib/mesh'

it('keeps labelled primitives including a shared triangle stream identical in the viewer', async () => {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
  })
  const doc = new Document(), scene = doc.createScene(), buf = doc.createBuffer()
  doc.getRoot().setDefaultScene(scene)
  const acc = (type, arr) => doc.createAccessor().setType(type).setBuffer(buf).setArray(arr)
  for (const id of [1, 2]) {
    const name = 'label_' + id
    const points = [0, 0, 0, 4, 0, 0, 0, 1, 0], indices = [0, 1, 2]
    if (id === 2) {
      points.push(4, 1, 0)
      indices.push(2, 1, 3)
    }
    const primitive = doc.createPrimitive()
      .setAttribute('POSITION', acc('VEC3', new Float32Array(points)))
      .setAttribute('NORMAL', acc('VEC3', Float32Array.from(points, (_, i) => Number(i % 3 === 2))))
      .setIndices(acc('SCALAR', new Uint16Array(indices)))
    scene.addChild(doc.createNode(name).setExtras({ id }).setMesh(doc.createMesh(name).addPrimitive(primitive)))
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16 }))
  const packed = Buffer.from(await io.writeBinary(doc))
  const slim = withoutStoredNormals(packed)
  const unpack = (b) => unpackMesh(Uint8Array.from(b).buffer)
  const original = await unpack(packed), next = await unpack(slim)
  expect(next.map((x) => x.id)).toEqual([1, 2])
  for (const [k, { geometry: g }] of next.entries()) {
    const old = original[k].geometry
    expect(g.index.array).toEqual(old.index.array)
    expect(g.attributes.position.array).toEqual(old.attributes.position.array)
    expect(g.attributes.normal.array).toEqual(old.attributes.normal.array)
  }
  const glb = JSON.parse(slim.subarray(20, 20 + slim.readUInt32LE(12)))
  expect(glb.bufferViews.filter((v) => v.target === 34963)).toHaveLength(1)
  expect(glb.accessors).toHaveLength(4)
  expect(glb.meshes.every((m) => !('NORMAL' in m.primitives[0].attributes))).toBe(true)
  expect(() => withoutStoredNormals(packed.subarray(0, packed.length - 1))).toThrow()
  expect(() => withoutStoredNormals(slim)).toThrow()
})
