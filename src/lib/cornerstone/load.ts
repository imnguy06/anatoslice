import { useEffect, useState } from 'react'
import { change } from '../../stores/study'
import { enableSlices } from '../slices'

type Core = typeof import('./render')
let loaded: Core | undefined
let task: Promise<Core | undefined> | undefined
function warm() {
  return (task ??= import('./render')
    .then((value) => (loaded = value))
    .catch((error) => {
      task = undefined
      console.warn('Cornerstone3D could not be loaded', error)
      change({ low: true })
      return undefined
    }))
}
export function configureRenderer(low: boolean) {
  enableSlices(!low)
  if (!low) void warm()
}
// Loading is shared and asynchronous. No second canvas or GPU fallback
// renderer is created while waiting for Cornerstone.
export function useCore(low: boolean) {
  const [core, set] = useState(loaded)
  useEffect(() => {
    if (low || core) return
    let mounted = true
    void warm().then((value) => {
      if (mounted) set(value)
    })
    return () => {
      mounted = false
    }
  }, [low, core])
  return low ? undefined : core
}
