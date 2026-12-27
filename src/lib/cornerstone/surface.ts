import vtkDataArray from '@kitware/vtk.js/Common/Core/DataArray'
import vtkPolyData from '@kitware/vtk.js/Common/DataModel/PolyData'
import vtkPlane from '@kitware/vtk.js/Common/DataModel/Plane'
import vtkActor from '@kitware/vtk.js/Rendering/Core/Actor'
import vtkMapper from '@kitware/vtk.js/Rendering/Core/Mapper'
import {
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector2,
  Vector3,
  Plane as HitPlane,
} from 'three'
import type { OrthographicCamera } from 'three'
import { get, shownames } from '../../stores/study'
import { vec, type Part } from '../mesh'
import { labelAt, type Volume } from '../volume'
import { sub, dot, scale, linearIndex, type Plane, type V } from '../space'
import { camera, viewport, type Tile } from './engine'
import { reslicer } from './film'
import { retainMask, palette } from './volume'
import capShader from './cap.glsl?raw'

// GLB has already been transformed into local RAS millimetres in unpackMesh.
// Retain its vertex arrays; only the vtk connectivity needs a different layout.
function triangleSet({ geometry }: Part) {
  const data = vtkPolyData.newInstance()
  data.getPoints().setData(geometry.getAttribute('position').array, 3)
  const normals = vtkDataArray.newInstance({
    name: 'Normals',
    numberOfComponents: 3,
    values: geometry.getAttribute('normal').array,
  })
  data.getPointData().setNormals(normals)
  const ids = geometry.getIndex()?.array
  const n = ids?.length ?? geometry.getAttribute('position').count
  const cells = new Uint32Array((4 * n) / 3)
  for (let i = 0, j = 0; i < n; i += 3) {
    cells[j++] = 3
    cells[j++] = ids ? ids[i] : i
    cells[j++] = ids ? ids[i + 1] : i + 1
    cells[j++] = ids ? ids[i + 2] : i + 2
  }
  data.getPolys().setData(cells)
  return {
    data,
    dispose() {
      normals.delete()
      data.delete()
    },
  }
}
function actorFor(tile: Tile, mesh: ReturnType<typeof triangleSet>, ghost: boolean) {
  const actor = vtkActor.newInstance()
  const mapper = vtkMapper.newInstance()
  mapper.setInputData(mesh.data)
  mapper.setScalarVisibility(false)
  actor.setMapper(mapper)
  const prop = actor.getProperty()
  prop.setInterpolationToPhong()
  prop.setAmbient(0.38)
  prop.setDiffuse(0.67)
  prop.setSpecular(0.055)
  prop.setSpecularPower(20)
  prop.setBackfaceCulling(ghost)
  tile.view.getRenderer().addActor(actor)
  return {
    actor,
    mapper,
    prop,
    dispose() {
      actor.delete()
      mapper.delete()
    },
  }
}

export function surface(canvas: HTMLCanvasElement, v: Volume, parts: Part[]) {
  let composed = -1
  const tile = viewport(canvas, '3d', '3d', () => {
    canvas.dataset.composed = String(composed)
    canvas.dataset.meshes = String(parts.length)
  })
  const plane = vtkPlane.newInstance(),
    opposite = vtkPlane.newInstance()
  const mask = retainMask(v),
    lut = palette(),
    cap = reslicer(capShader)
  cap.mapper.setInputData(mask.data)
  cap.mapper.addInputData(lut.data)
  cap.actor.getProperty(0).setInterpolationTypeToNearest()
  cap.actor.getProperty(1).setInterpolationTypeToNearest()
  cap.actor.setForceTranslucent(true)
  tile.view.addActor({ uid: mask.id, actor: cap.actor, referencedId: mask.id })
  const hitMaterial = new MeshBasicMaterial({ side: DoubleSide })
  const objects = parts.map((part) => {
    const mesh = triangleSet(part)
    const solid = actorFor(tile, mesh, false),
      ghost = actorFor(tile, mesh, true)
    ghost.mapper.addClippingPlane(opposite)
    const pick = new Mesh(part.geometry, hitMaterial)
    pick.userData.id = part.id
    return { id: part.id, solid, ghost, mesh, pick }
  })
  let style: unknown[] = [],
    lastView: unknown[] = []
  const picks: Mesh[] = []
  const ray = new Raycaster()
  const color = new Color()
  const material = () => {
    const s = get()
    const { items, clip, alpha, hidden, hovered, selected } = s
    const dim =
      s.lock &&
      !!selected &&
      shownames(s) &&
      (s.mode === 'explore' || s.mode === 'check') &&
      !hidden.includes(selected)
    const current = [items, clip, alpha, hidden, selected, hovered, dim]
    if (current.every((item, i) => item === style[i])) return
    style = current
    picks.length = 0
    lut.values.fill(0)
    lut.values.set(v.spacing, 1024)
    for (const it of items) {
      const a = hidden.includes(it.id) || clip === 'solid' ? 0 : (alpha[it.group] ?? 1)
      color.set(it.color).convertLinearToSRGB()
      lut.values.set([color.r, color.g, color.b, a * (it.id === selected ? 1 : 214 / 255)], 4 * it.id)
    }
    lut.modified()
    for (const { id, solid, ghost, pick } of objects) {
      const it = items.find((item) => item.id === id)
      const a = it && !hidden.includes(id) ? (alpha[it.group] ?? 1) : 0
      solid.actor.setVisibility(!!a)
      ghost.actor.setVisibility(!!a && clip === 'context')
      if (!a || !it) continue
      const active = id === selected,
        hot = id === hovered
      pick.userData.pickAlpha = active ? 1 : a
      picks.push(pick)
      if (clip === 'solid') solid.mapper.removeAllClippingPlanes()
      else if (!solid.mapper.getNumberOfClippingPlanes()) solid.mapper.addClippingPlane(plane)
      const opacity = active || hot ? Math.max(0.85, a) : a * (dim ? 0.43 : 1)
      color.set(it.color)
      if (hot || active)
        color.add(
          new Color(hot ? '#237668' : it.dataset === 'thorax' ? '#7b3d25' : '#0c4b41').multiplyScalar(
            hot ? 0.7 : 1,
          ),
        )
      color.convertLinearToSRGB()
      for (const { prop } of [solid, ghost]) prop.setColor(color.r, color.g, color.b)
      solid.prop.setOpacity(opacity)
      ghost.prop.setOpacity(opacity * (active || hot ? 0.94 : 0.64))
      // Preserve the old foreground priority of the selected ghost: do not
      // average it with every translucent structure behind the clipped half.
      ghost.actor.setForceOpaque(active || hot)
    }
  }
  return {
    paint(b: Plane, cam: OrthographicCamera, target: Vector3, w: number, h: number) {
      const s = get()
      material()
      const dpr = Math.min(devicePixelRatio, 1.55)
      // An image-quality upgrade replaces the CT samples, never the GLB or
      // its mask. Moving the crosshair within the same plane is SVG-only.
      const nextView = [
        style,
        s.cutSide,
        s.planeVisible,
        b.index,
        ...b.n,
        ...b.center,
        ...cam.matrixWorld.elements,
        ...target.toArray(),
        cam.zoom,
        w,
        h,
        dpr,
      ]
      if (nextView.every((n, i) => n === lastView[i])) return
      lastView = nextView
      plane.setNormal(...scale(b.n, s.cutSide))
      opposite.setNormal(...scale(b.n, -s.cutSide))
      cap.plane.setNormal(...b.n)
      for (const p of [plane, opposite, cap.plane]) p.setOrigin(...b.center)
      cap.actor.setVisibility(s.planeVisible)
      const up = new Vector3(0, 1, 0).applyQuaternion(cam.quaternion)
      camera(tile, cam.position.toArray(), target.toArray(), up.toArray(), h / (2 * cam.zoom))
      composed = b.index
      tile.draw(w, h, dpr)
    },
    pick(cam: OrthographicCamera, b: Plane, x: number, y: number) {
      // Exactly the same GLB triangles, clip test and foreground preference
      // as the old path. Raycaster is CPU math only, never a second renderer.
      const s = get()
      ray.setFromCamera(new Vector2(2 * x - 1, 1 - 2 * y), cam)
      const hits = ray
        .intersectObjects(picks, false)
        .filter((hit) => s.clip !== 'cut' || dot(sub(hit.point.toArray(), b.center), b.n) * s.cutSide >= -0.1)
      const obj = hits.find((hit) => hit.object.userData.pickAlpha >= 0.5) ?? hits[0]
      const pos =
        s.planeVisible &&
        ray.ray.intersectPlane(
          new HitPlane().setFromNormalAndCoplanarPoint(vec(b.n), vec(b.center)),
          new Vector3(),
        )
      const p = pos ? pos.toArray() : undefined
      const inPlane = !!p && linearIndex(p, v) >= 0
      const frontCap = inPlane && !!pos && (!obj || ray.ray.origin.distanceTo(pos) < obj.distance)
      if (p && frontCap) {
        const id = labelAt(v, p)
        if (id && !s.hidden.includes(id)) return { p, id, inPlane, frontCap }
      }
      const point: V = obj?.point.toArray() ?? p ?? b.center
      return { id: Number(obj?.object.userData.id ?? 0), p: point, inPlane, frontCap: frontCap && !obj }
    },
    dispose() {
      tile.dispose()
      for (const { solid, ghost, mesh } of objects) {
        solid.dispose()
        ghost.dispose()
        mesh.dispose()
      }
      hitMaterial.dispose()
      plane.delete()
      opposite.delete()
      cap.dispose()
      mask.release()
      lut.release()
    },
  }
}
