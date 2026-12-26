import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { cross } from './space'
import type { V, Plane } from './space'
import type { Structure } from './catalog'
import type { Volume } from './volume'

export type Part = { id: number; geometry: T.BufferGeometry }
export async function unpackMesh(data: ArrayBuffer) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene } = await loader.parseAsync(data, '')
  scene.updateMatrixWorld(true)
  const parts: Part[] = []
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    const id = node.userData.id || Number(node.name.replace(/^label_/, ''))
    if (!id) return
    // Meshopt produces normalized integers. Transform float positions,
    // never write millimetres back through the quantised glTF accessor.
    const src = node.geometry.getAttribute('position')
    const pos = new T.Float32BufferAttribute(new Float32Array(3 * src.count), 3)
    const v = new T.Vector3()
    for (let i = 0; i < src.count; i++) {
      v.fromBufferAttribute(src, i).applyMatrix4(node.matrixWorld)
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    const geometry = new T.BufferGeometry().setAttribute('position', pos).setIndex(node.geometry.index)
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    parts.push({ id, geometry })
  })
  if (!parts.length) throw Error('No labelled meshes')
  return parts
}
export const vec = (v: V) => new T.Vector3(...v)
export const rotation = (b: Plane) =>
  new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(vec(b.u), vec(b.v), vec(cross(b.u, b.v))),
  )
export function maskTexture(v: Volume) {
  const map = new T.Data3DTexture(v.labels, ...v.dims)
  map.format = T.RedFormat
  map.minFilter = map.magFilter = T.NearestFilter
  map.unpackAlignment = 1
  map.needsUpdate = true
  return map
}
export function lut(items: Structure[], hidden: number[], alpha: Record<string, number>, selected: number) {
  const colors = new Uint8Array(256 * 4)
  for (const s of items) {
    const c = new T.Color(s.color).convertLinearToSRGB()
    const opacity = hidden.includes(s.id) ? 0 : (alpha[s.group] ?? 1)
    colors.set([c.r * 255, c.g * 255, c.b * 255, opacity * (selected === s.id ? 255 : 214)], s.id * 4)
  }
  const texture = new T.DataTexture(colors, 256, 1)
  texture.needsUpdate = true
  return texture
}
// Occupancy comes from the very same labels sampled by the 2D reslicer.
export const capVertex = `
varying vec3 p;
void main(){
  p=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
export const capFragment = `
precision highp sampler3D;
varying vec3 p;
uniform sampler3D mask;
uniform sampler2D colors;
uniform vec3 spacing;
uniform vec3 dims;
uniform float cut;
void main(){
  vec3 f=(p/spacing+.5)/dims;
  if(any(lessThan(f,vec3(0.)))||any(greaterThan(f,vec3(1.))))discard;
  float id=floor(texture(mask,f).r*255.+.5);
  vec4 c=texture2D(colors,vec2((id+.5)/256.,.5));
  vec3 cell=p/27.;
  vec3 grid=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec3(.0001));
  vec3 line=(1.-smoothstep(vec3(.1),vec3(.8),grid))*step(vec3(.0001),fwidth(cell));
  float g=max(line.x,max(line.y,line.z));
  vec4 glass=vec4(.09,.75,.65,.145+.105*g);
  gl_FragColor=c.a>0.&&cut>0.?vec4(mix(c.rgb,vec3(.23,.78,.7),.12),c.a):glass;
}`
