import { plane, project, unproject } from './space'
import type { V, Axis, Angles, Plane } from './space'
import type { Volume } from './volume'
import type { MaskStyle } from './section'
export type XY = [number, number]
export type Display = {
  point: V
  tilt: Angles
  quarter: number
  flip: boolean
  zoom: number
  pan: XY
  ww: number
  wl: number
  invert: boolean
  selected: number
  hovered: number
  showCross: boolean
  style?: MaskStyle
}
export type Frame = Display & {
  w: number
  h: number
  axis: Axis
  b: Plane
  px: number
  origin: XY
  v: Volume
}
export function frame(v: Volume, axis: Axis, w: number, h: number, options: Display): Frame {
  const b = plane(v, options.point, axis, options.tilt, options.quarter, options.flip)
  const margin = Math.min(30, Math.min(w, h) * 0.065)
  const px = options.zoom * Math.min((w - margin) / b.width, (h - margin) / b.height)
  return { ...options, w, h, axis, v, b, px, origin: [w / 2 + options.pan[0], h / 2 + options.pan[1]] }
}
export const toScreen = (p: V, f: Frame): XY => {
  const [u, v] = project(p, f.b)
  return [f.origin[0] + u * f.px, f.origin[1] + v * f.px]
}
export const toWorld = ([x, y]: XY, f: Frame) =>
  unproject((x - f.origin[0]) / f.px, (y - f.origin[1]) / f.px, f.b)

const vs = `#version 300 es
void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`
const fs = `#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D volume;
uniform sampler3D mask;
uniform sampler2D colors;
uniform int layer;
uniform float opacity, pixel;
uniform bool dim;
uniform vec3 stepMm, grid, maskStep, maskGrid, center, u, v;
uniform vec2 origin;
uniform float scale, high, low, width, level;
uniform bool invert;
out vec4 rgba;
float label(vec3 p){
  if(any(lessThan(p,-maskStep*.5))||any(greaterThanEqual(p,(maskGrid-.5)*maskStep)))return 0.;
  return floor(texture(mask,(p/maskStep+.5)/maskGrid).r*255.+.5);
}
void main(){
  vec2 q=(gl_FragCoord.xy-origin)/scale;
  vec3 p=center+u*q.x-v*q.y;
  vec3 uvw=(p/stepMm+.5)/grid;
  if(any(lessThan(uvw,vec3(0.)))||any(greaterThan(uvw,vec3(1.)))){
    rgba=vec4(.018,.022,.025,1.);return;
  }
  float sampleValue=texture(volume,uvw).r;
  if(isnan(sampleValue)||isinf(sampleValue)){rgba=vec4(.018,.022,.025,1.);return;}
  float gray=clamp((sampleValue-level)/width+.5,0.,1.);
  vec3 rgb=vec3(invert?1.-gray:gray);
  if(layer>0){
    float id=label(p);
    vec4 col=texelFetch(colors,ivec2(int(id),0),0);
    if(id>0.5&&col.a>.0){
      bool activeId=id==high||id==low;
      float r=pixel*(activeId?1.95:1.05);
      vec3 dx=u*r,dy=v*r;
      bool edge=label(p-dx)!=id||label(p+dx)!=id||label(p-dy)!=id||label(p+dy)!=id;
      float k=(edge?1.0:layer==2?(activeId?.54:.38):0.)*opacity;
      if(dim&&!activeId)k*=.38;
      vec3 ink=activeId?(id==low?vec3(.95,1.,.94):vec3(.27,.99,.82)):col.rgb;
      if(edge&&activeId&&gray>.64&&!invert)ink=vec3(.04,.69,.59);
      rgb=mix(rgb,ink,k);
    }
  }else if(layer<0&&(high>.5||low>.5)){
    float id=label(p);
    if(id>.5&&(id==high||id==low)){
      vec3 dx=u*1.65/scale,dy=v*1.65/scale;
      bool edge=label(p-dx)!=id||label(p+dx)!=id||label(p-dy)!=id||label(p+dy)!=id;
      rgb=mix(rgb,vec3(.19,.89,.77),edge?.96:id==low?.32:.18);
    }
  }
  rgba=vec4(rgb,1.);
}`
export function createRenderer(canvas: HTMLCanvasElement, v: Volume) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    preserveDrawingBuffer: true,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('WebGL 2 required')
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? 'Shader compile error')
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? 'Shader link error')
  gl.useProgram(program)
  const locations = new Map<string, WebGLUniformLocation | null>()
  const loc = (id: string) => {
    if (!locations.has(id)) locations.set(id, gl.getUniformLocation(program, id))
    return locations.get(id)!
  }
  function texture(unit: number, dims: V, data: Float32Array | Uint8Array) {
    const t = gl!.createTexture(),
      g = gl!
    const scalar = unit === 0
    g.activeTexture(g.TEXTURE0 + unit)
    g.bindTexture(g.TEXTURE_3D, t)
    for (const wrap of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T, g.TEXTURE_WRAP_R])
      g.texParameteri(g.TEXTURE_3D, wrap, g.CLAMP_TO_EDGE)
    for (const field of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
      g.texParameteri(g.TEXTURE_3D, field, scalar ? g.LINEAR : g.NEAREST)
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1)
    g.texImage3D(
      g.TEXTURE_3D,
      0,
      scalar ? g.R16F : g.R8,
      ...dims,
      0,
      g.RED,
      scalar ? g.FLOAT : g.UNSIGNED_BYTE,
      data,
    )
    g.uniform1i(loc(scalar ? 'volume' : 'mask'), unit)
    return t
  }
  // The source remains at native precision in RAM for measurements.
  const ct = texture(
    0,
    v.image.dims,
    v.image.values instanceof Float32Array ? v.image.values : new Float32Array(v.image.values),
  )
  const mask = v.labels.length ? texture(1, v.dims, v.labels) : texture(1, [1, 1, 1], new Uint8Array(1))
  const table = gl.createTexture()
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, table)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.uniform1i(loc('colors'), 2)
  let last: MaskStyle | undefined
  if (gl.getError() !== gl.NO_ERROR) throw Error('Could not allocate 3D texture')
  gl.uniform3fv(loc('grid'), v.image.dims)
  gl.uniform3fv(loc('stepMm'), v.image.spacing)
  gl.uniform3fv(loc('maskGrid'), v.dims)
  gl.uniform3fv(loc('maskStep'), v.spacing)
  return {
    render(f: Frame, dpr: number) {
      const w = Math.round(f.w * dpr),
        h = Math.round(f.h * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.uniform2f(loc('origin'), f.origin[0] * dpr, h - f.origin[1] * dpr)
      gl.uniform3fv(loc('center'), f.b.center)
      gl.uniform3fv(loc('u'), f.b.u)
      gl.uniform3fv(loc('v'), f.b.v)
      gl.uniform1f(loc('scale'), f.px * dpr)
      gl.uniform1f(loc('width'), f.ww)
      gl.uniform1f(loc('level'), f.wl)
      gl.uniform1f(loc('high'), f.selected)
      gl.uniform1f(loc('low'), f.hovered)
      const t = f.style
      if (t && t !== last) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, t.lut)
      last = t
      gl.uniform1i(loc('layer'), !t ? -1 : t.mode === 'off' ? 0 : t.mode === 'outline' ? 1 : 2)
      gl.uniform1i(loc('dim'), t?.dim ? 1 : 0)
      gl.uniform1f(loc('opacity'), t?.opacity ?? 1)
      gl.uniform1f(loc('pixel'), 1 / f.px)
      gl.uniform1i(loc('invert'), +f.invert)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteTexture(ct)
      gl.deleteTexture(mask)
      gl.deleteTexture(table)
      gl.deleteProgram(program)
    },
  }
}
