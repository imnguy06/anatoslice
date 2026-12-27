import { Enums, TiledRenderingEngine, getShouldUseCPURendering, init } from '@cornerstonejs/core'
import type { Types } from '@cornerstonejs/core'
import { change, get } from '../../stores/study'
import type { Axis, V } from '../space'

const orientations = {
  axial: Enums.OrientationAxis.AXIAL,
  sagittal: Enums.OrientationAxis.SAGITTAL,
  coronal: Enums.OrientationAxis.CORONAL,
}
export function fallback(error: unknown) {
  if (get().low) return
  console.warn('Cornerstone3D: switching to the CPU renderer', error)
  change({ low: true })
}

/** The same offscreen WebGL window services every live React pane. Flush at
 * the end of a React commit (before paint), not on the next frame after the
 * crosshair has already moved. IMAGE_RENDERED signals the actual tile copy.
 * All protected Cornerstone hooks are isolated in this class. */
class AtlasEngine extends TiledRenderingEngine {
  private queued = false
  private resized = false
  private failed = false
  private tileLayout() {
    const tiles = this.getViewports()
    if (!tiles.length) return
    const width = tiles.reduce((n, t) => n + t.canvas.width, 0)
    const height = Math.max(...tiles.map((t) => t.canvas.height))
    // A normal engine.resize() resets a volume camera and re-applies the
    // uncapped browser DPR. Here the approved film geometry owns both.
    const win = this.getOffscreenMultiRenderWindow()
    const container = this.offScreenCanvasContainer
    if (width !== container.width || height !== container.height) {
      container.width = width
      container.height = height
      win.resize()
    }
    let x = 0
    for (const t of tiles) {
      const { width: w, height: h } = t.canvas
      t.sx = x
      t.sy = 0
      t.sWidth = w
      t.sHeight = h
      win.getRenderer(t.id).setViewport(x / width, 1 - h / height, (x + w) / width, 1)
      x += w
    }
  }
  schedule(view: Types.IViewport, w: number, h: number) {
    if (this.failed || this.hasBeenDestroyed || view.isDisabled) return
    const canvas = view.canvas
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      this.resized = true
    }
    this._needsRender.add(view.id)
    if (this.queued) return
    this.queued = true
    queueMicrotask(() => {
      this.queued = false
      if (this.hasBeenDestroyed || !this._needsRender.size || this.failed) return
      try {
        if (this.resized) this.tileLayout()
        this.resized = false
        if (this._animationFrameHandle !== null) cancelAnimationFrame(this._animationFrameHandle)
        this._renderFlaggedViewports()
      } catch (error) {
        this.failed = true
        fallback(error)
      }
    })
  }
}

let shared: AtlasEngine | undefined
let expire: number | undefined
const onLoss = () => fallback(Error('WebGL context lost'))
function acquire() {
  clearTimeout(expire)
  if (shared) return shared
  init({
    debug: {},
    rendering: {
      renderingEngineMode: Enums.RenderingEngineModeEnum.Tiled,
      webGlContextCount: 1,
      useGenericViewport: false,
      lossyDownsampling: { interactive: false, final: false },
    },
  })
  if (getShouldUseCPURendering()) throw Error('WebGL 2 unavailable')
  const engine = new AtlasEngine('anatoslice')
  // Request one sample per output pixel, as on the original 2D films. MSAA
  // otherwise blends the background into the first/last row of the volume.
  const win = engine.getOffscreenMultiRenderWindow().getOpenGLRenderWindow()
  const gl = win.get3DContext({
    antialias: false,
    preserveDrawingBuffer: false,
    depth: true,
    alpha: true,
    powerPreference: 'high-performance',
  }) as WebGL2RenderingContext
  if (!gl || !(gl instanceof WebGL2RenderingContext)) {
    engine.destroy()
    throw Error('WebGL 2 unavailable')
  }
  gl.canvas.addEventListener('webglcontextlost', onLoss)
  shared = engine
  return engine
}
function release(engine: AtlasEngine) {
  // React tears down the preview before mounting the full frame, or all
  // panes before a layout change. Reuse the window within that commit.
  queueMicrotask(() => {
    if (shared !== engine || engine.getViewports().length) return
    const win = engine.getOffscreenMultiRenderWindow().getOpenGLRenderWindow()
    const gl = win.get3DContext() as WebGL2RenderingContext
    const destroy = () => {
      if (shared !== engine || engine.getViewports().length) return
      shared = undefined
      gl?.canvas.removeEventListener('webglcontextlost', onLoss)
      engine.destroy()
    }
    if (gl && !gl.isContextLost()) {
      const resources = win as typeof win & { releaseGraphicsResources: () => void }
      resources.releaseGraphicsResources()
      win.setSize(1, 1)
      // Leave no study textures in a detached engine. Reuse the empty
      // window during the next lesson's fetch rather than consuming a new
      // WebGL context on every dataset switch.
      if (!get().low) {
        clearTimeout(expire)
        expire = window.setTimeout(destroy, 15000)
        return
      }
    }
    destroy()
  })
}

export function viewport(canvas: HTMLCanvasElement, name: string, axis: Axis | '3d', onDraw: () => void) {
  const engine = acquire()
  const element = canvas.parentElement!.parentElement as HTMLDivElement
  const model = axis === '3d'
  const originalTab = element.getAttribute('tabindex'),
    touch = element.style.touchAction
  const background: V = model ? [16 / 255, 20 / 255, 23 / 255] : [5 / 255, 6 / 255, 6 / 255]
  canvas.width = Math.max(2, canvas.clientWidth)
  canvas.height = Math.max(2, canvas.clientHeight)
  try {
    engine.enableElement({
      element,
      viewportId: name,
      type: model ? Enums.ViewportType.VOLUME_3D : Enums.ViewportType.ORTHOGRAPHIC,
      defaultOptions: {
        background,
        parallelProjection: true,
        ...(!model ? { orientation: orientations[axis] } : {}),
      },
    })
    const view = engine.getViewport(name)
    if (view.canvas !== canvas) throw Error('Cornerstone must reuse the workbook canvas')
    const didPaint = () => {
      canvas.dataset.engine = 'cornerstone'
      canvas.dataset.viewport = view.type
      canvas.dataset.tiles = String(engine.getViewports().length)
      onDraw()
    }
    element.addEventListener(Enums.Events.IMAGE_RENDERED, didPaint)
    return {
      view,
      draw(w: number, h: number, dpr: number) {
        if (w && h) engine.schedule(view, Math.max(2, Math.round(w * dpr)), Math.max(2, Math.round(h * dpr)))
      },
      dispose() {
        element.removeEventListener(Enums.Events.IMAGE_RENDERED, didPaint)
        view.removeAllActors()
        engine.disableElement(name)
        if (originalTab === null) element.removeAttribute('tabindex')
        else element.setAttribute('tabindex', originalTab)
        element.style.touchAction = touch
        delete canvas.dataset.engine
        delete canvas.dataset.drawn
        delete canvas.dataset.quality
        delete canvas.dataset.composed
        release(engine)
      },
    }
  } catch (error) {
    if (engine.getViewport(name)) engine.disableElement(name)
    release(engine)
    throw error
  }
}
export type Tile = ReturnType<typeof viewport>
export function camera(tile: Tile, position: V, target: V, up: V, halfHeight: number) {
  const active = tile.view.getRenderer().getActiveCamera()
  active.setParallelProjection(true)
  active.setPosition(...position)
  active.setFocalPoint(...target)
  active.setViewUp(...up)
  active.setParallelScale(halfHeight)
  active.setClippingRange(0.1, 5000)
}
