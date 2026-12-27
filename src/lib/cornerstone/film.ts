import vtkPlane from '@kitware/vtk.js/Common/DataModel/Plane'
import vtkImageSlice from '@kitware/vtk.js/Rendering/Core/ImageSlice'
import vtkImageResliceMapper from '@kitware/vtk.js/Rendering/Core/ImageResliceMapper'
import { Enums } from '@cornerstonejs/core'
import { add, cross, scale } from '../space'
import { toWorld, type Frame } from '../reslice'
import { partial, observeSlices } from '../slices'
import { camera, viewport, fallback } from './engine'
import { retain, retainMask, palette, activeGrids } from './volume'
import labelmap from './labelmap.glsl?raw'

export function reslicer(fragment: string) {
  const plane = vtkPlane.newInstance()
  const mapper = vtkImageResliceMapper.newInstance({ slicePlane: plane })
  const actor = vtkImageSlice.newInstance()
  const shader = (code: string) =>
    mapper.set({ viewSpecificProperties: { OpenGL: { FragmentShaderCode: code } } }, true)
  shader(fragment)
  actor.setMapper(mapper)
  return {
    plane,
    mapper,
    actor,
    shader,
    dispose() {
      actor.delete()
      mapper.delete()
      plane.delete()
    },
  }
}

/** The vtkImageSlice is a real actor on an ORTHOGRAPHIC Cornerstone
 * VolumeViewport, not an overlay on an independently rendered WebGL canvas.
 * Its inputs are the live image, native labelmap, ID palette, and, while
 * streaming, the already-verified prefix of the full-quality volume. */
export function film(canvas: HTMLCanvasElement, name: string, first: Frame) {
  const v = first.v
  let last = first,
    ratio = 1,
    pending = 0,
    ready = 0,
    uploaded = 0,
    painted = false,
    closed = false
  const tile = viewport(canvas, name, first.axis, () => {
    painted = true
    uploaded = ready
    canvas.dataset.drawn = String(last.b.index)
    canvas.dataset.quality = v.quality
    canvas.dataset.slices = String(v.quality === 'full' ? v.dims[2] : ready)
    canvas.dataset.grids = String(activeGrids())
    canvas.dataset.axis = last.axis
  })
  const source = retain(v.image, v.image.values, v),
    mask = retainMask(v),
    lut = palette()
  const slice = reslicer(labelmap)
  const { mapper, actor, plane } = slice
  mapper.setInputData(source.data)
  mapper.addInputData(mask.data)
  mapper.addInputData(lut.data)
  actor.getProperty(0).setInterpolationTypeToLinear()
  actor.getProperty(1).setInterpolationTypeToNearest()
  actor.getProperty(2).setInterpolationTypeToNearest()
  // Match the mapper's default: a mean slab of thickness zero (one sample).
  // The viewport fidelity tracker needs this hint for a non-volume mapper.
  tile.view.addActor({
    uid: source.id,
    actor,
    referencedId: source.id,
    blendMode: Enums.BlendModes.AVERAGE_INTENSITY_BLEND,
  })
  let native: ReturnType<typeof retain> | undefined
  let style: Frame['style']
  const render = (f: Frame, dpr: number) => {
    if (closed || !f.w || !f.h) return
    const previous = last
    last = f
    ratio = dpr
    const { b } = f
    // Screen-right and screen-DOWN determine viewing direction. b.n only
    // defines positive scroll and would mirror two views and some flips.
    const halfW = Math.round(f.w * dpr) / (2 * dpr),
      halfH = Math.round(f.h * dpr) / (2 * dpr)
    const target = toWorld([halfW, halfH], f)
    camera(tile, add(target, scale(cross(b.v, b.u), 1200)), target, scale(b.v, -1), halfH / f.px)
    plane.setNormal(...b.n)
    plane.setOrigin(...b.center)
    const incoming = partial(v.image)
    if (incoming) {
      if (!native) {
        native = retain(incoming.image, incoming.image.values, v, true)
        if (mapper.getNumberOfInputPorts() === 4) mapper.setInputData(native.data, 3)
        else mapper.addInputData(native.data)
        slice.shader(labelmap.replace('#define INPUTS 3', '#define INPUTS 4'))
        actor.getProperty(3).setInterpolationTypeToLinear()
      } else if (uploaded && uploaded < incoming.ready) {
        actor
          .getProperty(3)
          .setUpdatedExtents([[0, v.dims[0] - 1, 0, v.dims[1] - 1, uploaded, incoming.ready - 1]])
        native.data.modified()
      }
      ready = incoming.ready
    } else if (native) {
      // If an upgrade fails and the preview remains mounted, drop the
      // staging grid as well as the cursor's access to its partial values.
      mapper.setInputData(null, 3)
      actor.getProperty(3).setUpdatedExtents([])
      slice.shader(labelmap)
      native.release()
      native = undefined
      ready = uploaded = 0
    }
    for (const i of native ? [0, 3] : [0]) {
      const prop = actor.getProperty(i)
      prop.setColorWindow(f.ww)
      prop.setColorLevel(f.wl)
    }
    const t = f.style
    let dirty = style !== t || !painted
    if (style !== t) {
      if (t) for (let i = 0; i < 1024; i++) lut.values[i] = t.lut[i] / 255
      style = t
    }
    const params = [
      !t ? -1 : t.mode === 'off' ? 0 : t.mode === 'outline' ? 1 : 2,
      t?.opacity ?? 1,
      +f.invert,
      t?.dim ? 1 : 0,
      f.selected,
      f.hovered,
      dpr,
      ready,
      ...b.center,
      f.px * dpr,
      ...b.u,
      1 / f.px,
      ...b.v,
      0,
      f.origin[0] * dpr,
      Math.round(f.h * dpr) - f.origin[1] * dpr,
      0,
      0,
      ...v.spacing,
      0,
      ...v.image.spacing,
      0,
    ]
    dirty ||= params.some((n, i) => Math.fround(n) !== lut.values[1024 + i])
    if (dirty) {
      lut.values.set(params, 1024)
      lut.modified()
    }
    if (dirty || f.ww !== previous.ww || f.wl !== previous.wl || f.w !== previous.w || f.h !== previous.h)
      tile.draw(f.w, f.h, dpr)
  }
  const unwatch =
    v.quality === 'low'
      ? observeSlices(v.image, () => {
          if (pending || closed) return
          pending = requestAnimationFrame(() => {
            pending = 0
            try {
              render(last, ratio)
            } catch (err) {
              fallback(err)
            }
          })
        })
      : undefined
  return {
    render,
    dispose() {
      closed = true
      unwatch?.()
      cancelAnimationFrame(pending)
      tile.dispose()
      slice.dispose()
      lut.release()
      native?.release()
      mask.release()
      source.release()
    },
  }
}
