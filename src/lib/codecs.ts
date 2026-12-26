// All three WASM assets are part of the static Pages build. Only the required
// decoder is instantiated, and only for the lifetime of one import worker.
import createLS from '@cornerstonejs/codec-charls/decodewasmjs'
import createJ2K from '@cornerstonejs/codec-openjpeg/decodewasmjs'
import createJPEG from '@cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs'
import ls from '@cornerstonejs/codec-charls/decodewasm?url'
import j2k from '@cornerstonejs/codec-openjpeg/decodewasm?url'
import jpeg from '@cornerstonejs/codec-libjpeg-turbo-8bit/decodewasm?url'
import { Decoder } from 'jpeg-lossless-decoder-js'

const options = (url: string) => ({
  ...(import.meta.env.SSR ? {} : { locateFile: () => url }),
  print: () => {},
  printErr: () => {},
})
let lsModule: ReturnType<typeof createLS> | undefined
let jpegModule: ReturnType<typeof createJPEG> | undefined
let j2kModule: ReturnType<typeof createJ2K> | undefined
async function load(uid: string) {
  if (uid === '4.50') return (await (jpegModule ??= createJPEG(options(jpeg)))).JPEGDecoder
  if (uid === '4.80' || uid === '4.81') return (await (lsModule ??= createLS(options(ls)))).JpegLSDecoder
  if (uid === '4.90' || uid === '4.91') return (await (j2kModule ??= createJ2K(options(j2k)))).J2KDecoder
  throw Error('syntax')
}
// PS3.5 G.2, G.3.2 and G.5. One monochrome byte plane per segment,
// most-significant first. Return little-endian interleaved samples.
export function rle(data: Uint8Array, pixels: number, step: number) {
  const view = new DataView(data.buffer, data.byteOffset, data.length)
  if (
    data.length < 64 ||
    ![1, 2].includes(step) ||
    view.getUint32(0, true) !== step ||
    view.getUint32(4, true) !== 64
  )
    throw Error('pixels')
  const out = new Uint8Array(pixels * step)
  for (let layer = 0; layer < step; layer++) {
    let i = view.getUint32(4 * (layer + 1), true)
    const end = layer + 1 === step ? data.length : view.getUint32(4 * (layer + 2), true)
    if (i < 64 || i >= end || end > data.length) throw Error('pixels')
    let n = 0
    while (n < pixels) {
      if (i >= end) throw Error('pixels')
      const code = view.getInt8(i++)
      if (code === -128) continue
      const run = Math.abs(code) + 1
      if (n + run > pixels || i + (code < 0 ? 1 : run) > end) throw Error('pixels')
      const val = code < 0 ? data[i++] : 0
      for (let j = 0; j < run; j++) out[n++ * step + step - layer - 1] = code < 0 ? val : data[i++]
    }
  }
  return out
}
type PixelShape = { width: number; height: number; bits: number; stored: number; signed: boolean }
// Verify dimensions against the bounded DICOM grid before a codec allocates
// a raster. DICOM JPEG 2000 data are raw codestreams, not boxed JP2 files.
function checkHeader(a: Uint8Array, kind: string, s: PixelShape) {
  const v = new DataView(a.buffer, a.byteOffset, a.byteLength)
  if (a.length < 12) throw Error('pixels')
  if (kind === '4.90' || kind === '4.91') {
    if (
      a.length < 43 ||
      v.getUint32(0) !== 0xff4fff51 ||
      v.getUint32(8) - v.getUint32(16) !== s.width ||
      v.getUint32(12) - v.getUint32(20) !== s.height ||
      v.getUint16(40) !== 1 ||
      (a[42] & 127) + 1 !== s.stored ||
      Boolean(a[42] & 128) !== s.signed
    )
      throw Error('pixels')
    return
  }
  if (v.getUint16(0) !== 0xffd8) throw Error('pixels')
  const sof = kind === '4.50' ? 0xc0 : kind === '4.57' || kind === '4.70' ? 0xc3 : 0xf7
  for (let i = 2; i + 10 <= a.length;) {
    if (a[i++] !== 0xff) break
    while (a[i] === 0xff) i++
    const marker = a[i++]
    if (marker === sof) {
      if (
        a[i + 2] !== s.stored ||
        v.getUint16(i + 3) !== s.height ||
        v.getUint16(i + 5) !== s.width ||
        a[i + 7] !== 1
      )
        throw Error('pixels')
      return
    }
    if (marker === 0xda || i + 2 > a.length) break
    const len = v.getUint16(i)
    if (len < 2) break
    i += len
  }
  throw Error('pixels')
}
export async function decodeFrame(kind: string, bytes: Uint8Array, shape: PixelShape): Promise<Uint8Array> {
  const { width, height, bits, stored } = shape,
    step = bits / 8
  if (kind === '5') return rle(bytes, width * height, step)
  if (!['4.50', '4.57', '4.70', '4.80', '4.81', '4.90', '4.91'].includes(kind)) throw Error('syntax')
  checkHeader(bytes, kind, shape)
  if (kind === '4.57' || kind === '4.70') {
    const d = new Decoder()
    const pixels = d.decode(bytes.buffer as ArrayBuffer, bytes.byteOffset, bytes.length, step)
    if (
      !pixels ||
      d.xDim !== width ||
      d.yDim !== height ||
      d.numComp !== 1 ||
      pixels.byteLength !== width * height * step
    )
      throw Error('pixels')
    return new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength)
  }
  const Ctor = await load(kind)
  const d = new Ctor()
  try {
    d.getEncodedBuffer(bytes.length).set(bytes)
    d.decode()
    const info = d.getFrameInfo()
    if (
      info.width !== width ||
      info.height !== height ||
      info.componentCount !== 1 ||
      info.bitsPerSample !== stored
    )
      throw Error('pixels')
    const decoded = d.getDecodedBuffer()
    if (decoded.byteLength !== width * height * step) throw Error('pixels')
    return new Uint8Array(decoded)
  } finally {
    d.delete()
  }
}
