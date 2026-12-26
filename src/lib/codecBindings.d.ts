/** Bindings for the decode-only modules in the private worker. */
declare module '@cornerstonejs/codec-*/decodewasmjs' {
  interface Decoder {
    getEncodedBuffer(size: number): Uint8Array
    decode(): void
    getFrameInfo(): {
      width: number
      height: number
      componentCount: number
      bitsPerSample: number
      isSigned?: boolean
    }
    getDecodedBuffer(): Uint8ClampedArray
    delete(): void
  }
  export default function create(options: {
    locateFile?: (name: string) => string
    print: (line: string) => void
    printErr: (line: string) => void
  }): Promise<Record<string, new () => Decoder>>
}
declare module 'jpeg-lossless-decoder-js' {
  export class Decoder {
    xDim: number
    yDim: number
    numComp: number
    decode(
      buffer: ArrayBuffer,
      offset: number,
      length: number,
      numBytes: number,
    ): Uint8Array | Uint16Array | null
  }
}
