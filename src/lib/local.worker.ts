import { importStudy } from './importStudy'
import type { ImportRequest } from './importStudy'
const codes = new Set([
  'size',
  'registration',
  'geometry',
  'orientation',
  'syntax',
  'series',
  'pixels',
  'scale',
  'spacing',
  'inconsistent',
])
self.onmessage = async ({ data }: { data: ImportRequest }) => {
  try {
    let last = 0
    const output = await importStudy(data, (progress) => {
      if (progress > last) {
        last = progress
        self.postMessage({ progress })
      }
    })
    const transfer = [output.image.values.buffer]
    if (output.other) transfer.push(output.other.values.buffer)
    self.postMessage({ output }, { transfer })
  } catch (err) {
    // A thrown value may contain a parser's full dataset. Do not log it or
    // send raw messages (including filenames and identifiers) to the UI.
    self.postMessage({ error: err instanceof Error && codes.has(err.message) ? err.message : 'format' })
  }
}
