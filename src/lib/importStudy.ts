import { readDicom, stack } from './dicom'
import { readNifti } from './localNifti'
import { canonical, MAX_COUNT, rasGrid, validatePair } from './spatial'
import type { Native, LocalImage } from './spatial'

export type InputSeries = { files: File[]; hu: boolean }
export type ImportRequest = { primary: InputSeries; partner?: InputSeries; confirmed: boolean }
export type LocalStudy = { image: LocalImage; other?: LocalImage }
export type ImportMessage = { progress: number } | { output: LocalStudy } | { error: string }
const isNifti = (f: File) => /\.nii(\.gz)?$/i.test(f.name)
async function series(
  { files, hu }: InputSeries,
  limit: number,
  report: (progress: number) => void,
): Promise<Native> {
  if (!files.length || files.length > 2048) throw Error('size')
  if (files.some(isNifti)) {
    if (files.length !== 1) throw Error('inconsistent')
    report(0.15)
    return readNifti(await files[0].arrayBuffer(), hu, limit)
  }
  const slices = []
  for (const [i, file] of files.entries()) {
    const batch = await readDicom(new Uint8Array(await file.arrayBuffer()), limit, (t) =>
      report((i + t) / files.length),
    )
    limit -= batch[0].pixels.length * batch.length
    slices.push(...batch)
    if (slices.length > 2048) throw Error('size')
  }
  return stack(slices)
}
/** Only these explicit output fields may cross the worker boundary. */
export async function importStudy(
  request: ImportRequest,
  progress: (n: number) => void,
): Promise<LocalStudy> {
  const { primary, partner, confirmed } = request
  if (partner && !confirmed) throw Error('registration')
  const files = primary.files.concat(partner?.files ?? [])
  if (files.reduce((n, f) => n + f.size, 0) > 320_000_000) throw Error('size')
  const a = await series(primary, MAX_COUNT, (t) => progress(Math.round((partner ? 35 : 72) * t)))
  const limit = partner ? MAX_COUNT / 2 : MAX_COUNT
  const grid = rasGrid(a, limit)
  if (!partner) {
    progress(78)
    return { image: canonical(a, grid, limit) }
  }
  const b = await series(partner, MAX_COUNT - a.values.length, (t) => progress(Math.round(35 + 35 * t)))
  validatePair(a, b)
  progress(76)
  const image = canonical(a, grid, limit)
  progress(87)
  const other = canonical(b, grid, limit)
  return { image, other }
}
