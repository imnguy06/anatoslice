import { asset, base, type FileInfo } from './catalog'

// Only used for the primary atlas's full CT, after its preview has been
// published. Do not await serviceWorker.ready: that would serialize the
// first volume behind the whole PWA. Controlled pages use the normal GET.
export async function openingCT(file: FileInfo, signal: AbortSignal): Promise<Response | undefined> {
  if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return
  const service = navigator.serviceWorker
  if (service.controller) return
  const registration = await service.getRegistration(base)
  const worker = registration?.installing ?? registration?.waiting ?? registration?.active
  if (!worker || worker.scriptURL !== new URL(asset('sw.js'), location.href).href || signal.aborted) return
  const url = new URL(asset(file.url), location.href).href
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel()
    function finish(response?: Response) {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      port1.close()
      resolve(response)
    }
    const cancel = () => finish()
    // A previous worker, private browsing or an interrupted registration
    // must not leave the viewer stuck waiting for an optional handoff.
    let timer = window.setTimeout(cancel, 1200)
    signal.addEventListener('abort', cancel, { once: true })
    port1.onmessageerror = cancel
    port1.onmessage = ({ data }) => {
      if (data === 'accepted') {
        clearTimeout(timer)
        timer = window.setTimeout(cancel, 20000)
      } else if (data instanceof ReadableStream && !signal.aborted) {
        // Cancelling this tab's branch does not abort the PWA or another tab.
        finish(new Response(data.pipeThrough(new TransformStream(), { signal })))
      } else finish()
    }
    try {
      worker.postMessage({ type: 'opening-ct', url, sha256: file.sha256 }, [port2])
    } catch {
      finish()
    }
  })
}
