import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, mergeDocuments } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import { withoutStoredNormals } from './normal-free.mjs'

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
})
const strip = process.argv.includes('--without-normals')
const codes = process.argv.slice(2).filter(arg => arg !== '--without-normals')
for (const code of codes.length ? codes : ['thorax']) {
  const dir = path.join('.cache', 'mesh', code)
  const manifest = JSON.parse(await fs.readFile(path.join(dir, 'manifest.json'), 'utf8'))
  const doc = await io.read(path.join(dir, '1.glb'))
  const scene = doc.getRoot().listScenes()[0]
  // Merge into a single file to avoid a waterfall of 30 network requests.
  for (const obj of manifest.objects) {
    const id = obj.id,
      item = id === 1 ? doc : await io.read(path.join(dir, id + '.glb'))
    const mesh = item.getRoot().listMeshes()[0]
    mesh.setName('label_' + id)
    const node = item
      .getRoot()
      .listNodes()
      .find((n) => n.getMesh() === mesh)
    node.setName('label_' + id).setExtras({ id })
    if (id !== 1) {
      const graph = mergeDocuments(doc, item)
      const other = graph.get(item.getRoot().listScenes()[0])
      for (const root of other.listChildren()) scene.addChild(root)
      other.dispose()
    }
  }
  const main = doc.getRoot().listBuffers()[0]
  for (const a of doc.getRoot().listAccessors()) a.setBuffer(main)
  for (const buf of doc.getRoot().listBuffers().slice(1)) buf.dispose()
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16 }))
  const packed = await io.writeBinary(doc)
  const data = strip ? withoutStoredNormals(packed) : packed
  const sha256 = createHash('sha256').update(data).digest('hex')
  const url = (manifest.casePack ? 'cases/' : 'models/') + code + '/mesh.' + sha256.slice(0, 10) + '.glb'
  if (data.byteLength > 5_000_000) throw Error('GLB exceeds 5 MB')
  await fs.writeFile(path.join('public', url), data)
  manifest.model = { url, sha256, bytes: data.byteLength }
  // Read the actual final GLB back, bake the node transform, and audit it against labels.
  const check = await io.readBinary(data)
  for (const object of manifest.objects) {
    const node = check
      .getRoot()
      .listNodes()
      .find((n) => n.getExtras().id === object.id)
    const prim = node.getMesh().listPrimitives()[0],
      pos = prim.getAttribute('POSITION')
    const m = node.getWorldMatrix(),
      v = [],
      vertices = new Float32Array(pos.getCount() * 3)
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v)
      for (let k = 0; k < 3; k++)
        vertices[3 * i + k] = m[k] * v[0] + m[k + 4] * v[1] + m[k + 8] * v[2] + m[k + 12]
    }
    await fs.writeFile(path.join(dir, object.id + '.xyz'), vertices)
    await fs.writeFile(path.join(dir, object.id + '.faces'), new Uint32Array(prim.getIndices().getArray()))
  }
  await fs.writeFile('public/' + (manifest.casePack ? 'cases/' : 'volumes/') + code + '/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  console.log(code, 'meshopt GLB:', data.length, 'bytes;', manifest.objects.length, 'structures')
}
