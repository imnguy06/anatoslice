import { integrate } from './projection'
import type { Input } from './projection'
let source: Input | undefined
self.onmessage = ({ data }: { data: Input | number }) => {
  if (typeof data !== 'number') {
    source = data
    return
  }
  if (!source) return
  try {
    const plate = integrate(source, data)
    self.postMessage(plate, { transfer: [plate.field.buffer, plate.visible.buffer] })
  } catch {
    self.postMessage(null)
  }
}
