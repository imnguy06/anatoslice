import { asset, base } from './catalog'
import { change, get } from '../stores/study'
type Status = { ready: boolean; all: boolean; size?: number; error?: boolean }

export async function updateOffline(store = false) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) {
    change({ offline: 'unavailable' })
    return
  }
  if (store) change({ offline: 'saving', offlineDone: 0 })
  try {
    const worker = (await navigator.serviceWorker.ready).active
    if (!worker) throw Error('No active worker')
    const response = await new Promise<Status>((resolve, reject) => {
      const channel = new MessageChannel()
      const timer = window.setTimeout(() => reject(Error('Service worker timed out')), store ? 180000 : 20000)
      channel.port1.onmessage = (e) => {
        if (e.data.progress) {
          change({ offlineDone: e.data.done, offlineBytes: e.data.size })
          return
        }
        clearTimeout(timer)
        channel.port1.close()
        resolve(e.data)
      }
      worker.postMessage(store ? 'store' : 'status', [channel.port2])
    })
    if (!response.ready || response.error) throw Error('Cache unavailable')
    change({ offline: response.all ? 'all' : 'atlas', offlineBytes: response.size ?? 0, offlineDone: 0 })
  } catch {
    change({ offline: store ? 'failed' : 'unavailable' })
  }
}
export async function beginOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) {
    change({ offline: 'unavailable' })
    return
  }
  try {
    const reg = await navigator.serviceWorker.register(asset('sw.js'), {
      scope: base,
      updateViaCache: 'none',
    })
    const pending = reg.installing
    pending?.addEventListener('statechange', () => {
      if (pending.state === 'redundant' && get().offline === 'preparing') change({ offline: 'unavailable' })
    })
    await updateOffline()
  } catch {
    change({ offline: 'unavailable' })
  }
}
