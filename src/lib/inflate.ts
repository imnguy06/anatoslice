export async function gunzip(buffer: ArrayBuffer, max = 430_000_000): Promise<ArrayBuffer> {
  if (new Uint8Array(buffer, 0, 1)[0] !== 31) return buffer
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
  const reader = stream.getReader()
  const chunks: Uint8Array<ArrayBuffer>[] = []
  let bytes = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > max) {
      await reader.cancel()
      throw Error('size')
    }
    chunks.push(value as Uint8Array<ArrayBuffer>)
  }
  return new Blob(chunks).arrayBuffer()
}
