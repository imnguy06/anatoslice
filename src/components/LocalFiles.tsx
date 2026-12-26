import { useEffect, useState, useRef } from 'react'
import { ShieldCheck, FolderOpen, Upload, FileCheck2 } from 'lucide-react'
import { change, get, useStudy, useText } from '../stores/study'
import type { InputSeries } from '../lib/importStudy'
import type { Text } from '../lib/catalog'
import { Button, Modal } from './ui'
import { Notes } from './SourcesPanel'
import imaging from '../data/imaging.json'

const init = (): InputSeries => ({ files: [], hu: false })
const supported = (id: string) => imaging.find((entry) => entry.id === id)?.referenceId ?? []
function feedback(code: string, t: Text) {
  if (code === 'registration')
    return t(
      'Không thể đồng bộ. Kiểm tra người chụp, hệ tọa độ và vùng phủ của hai chuỗi. Có thể mở riêng từng chuỗi.',
      'Cannot synchronize. Check the subject, coordinate system and coverage. You can open each series separately.',
    )
  if (code === 'size')
    return t(
      'Vượt giới hạn tệp hoặc kích thước lưới sau khi xoay. Hãy giảm vùng khảo sát.',
      'Input or reoriented grid exceeds the limit. Use a smaller region.',
    )
  if (code === 'spacing' || code === 'inconsistent')
    return t(
      'Lát bị trùng, thiếu, không đều hoặc thuộc nhiều chuỗi. Chọn một chuỗi duy nhất cho mỗi ô.',
      'Duplicate, missing or irregular slices, or mixed series. Select one series per field.',
    )
  if (code === 'orientation' || code === 'geometry')
    return t(
      'Thiếu hoặc sai hướng, vị trí lát hay đơn vị đo. Không thể xác định trái và phải.',
      'Invalid orientation, position or spatial units. Left and right cannot be verified.',
    )
  return t(
    'Không đọc được dữ liệu. Kiểm tra định dạng nén, số chiều, loại điểm ảnh và hệ số chuyển đổi.',
    'Cannot read the study. Check compression, dimensions, pixel type and rescale parameters.',
  )
}
function Picker({
  series,
  index,
  set,
  disabled,
}: {
  series: InputSeries
  index: number
  set: (value: InputSeries) => void
  disabled: boolean
}) {
  const t = useText(),
    picker = useRef<HTMLInputElement>(null)
  const nii = series.files.length === 1 && /\.nii(\.gz)?$/i.test(series.files[0].name)
  const title = t('Chuỗi ', 'Series ') + index
  const assign = (files: FileList) => {
    if (files.length && !disabled) set({ files: Array.from(files), hu: false })
  }
  return (
    <div className="local-picker">
      <input
        id={'pick-' + index}
        ref={picker}
        type="file"
        multiple
        hidden
        disabled={disabled}
        aria-label={title}
        onChange={(e) => {
          if (e.target.files) assign(e.target.files)
          e.target.value = ''
        }}
      />
      <Button
        className="file-pick"
        label={t('Chọn tệp · ', 'Choose files · ') + title}
        disabled={disabled}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          assign(e.dataTransfer.files)
        }}
        icon={series.files.length ? FileCheck2 : FolderOpen}
        onClick={() => picker.current?.click()}
      >
        {title} ·{' '}
        {series.files.length
          ? (nii ? 'NIfTI · ' : '') + series.files.length + t(' tệp đã chọn', ' files selected')
          : t('Chọn hoặc thả tệp vào đây', 'Choose or drop files here')}
      </Button>
      {nii && (
        <label className="opt">
          <input
            type="checkbox"
            disabled={disabled}
            checked={series.hu}
            onChange={(e) => set({ ...series, hu: e.target.checked })}
          />
          {t('Xác nhận chuỗi ' + index + ' là CT, đơn vị HU', 'Series ' + index + ' is CT calibrated in HU')}
        </label>
      )}
    </div>
  )
}
export default function LocalFiles() {
  const modal = useStudy((s) => s.modal),
    t = useText()
  const [primary, first] = useState<InputSeries>(init)
  const [partner, second] = useState<InputSeries>()
  const [confirmed, confirm] = useState(false)
  const [progress, setProgress] = useState(-1),
    [error, fail] = useState(''),
    [drag, dragging] = useState(false)
  const current = useRef<AbortController | null>(null)
  const busy = progress >= 0
  function clear() {
    current.current?.abort()
    current.current = null
    fail('')
    setProgress(-1)
    confirm(false)
    dragging(false)
  }
  useEffect(() => {
    if (modal !== 'files') {
      clear()
      first(init())
      second(undefined)
    }
  }, [modal])
  useEffect(() => {
    const onDrag = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
      if (get().modal !== 'files') dragging(true)
    }
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) dragging(false)
    }
    const onDrop = (e: DragEvent) => {
      const files = e.dataTransfer?.files
      if (!files?.length) return
      e.preventDefault()
      if (get().modal === 'files') return
      clear()
      first({ files: Array.from(files), hu: false })
      second(undefined)
      change({ modal: 'files' })
    }
    window.addEventListener('dragover', onDrag)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', onDrop)
    return () => {
      current.current?.abort()
      window.removeEventListener('dragover', onDrag)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', onDrop)
    }
  }, [])
  const open = async () => {
    if (current.current || !primary.files.length || (partner && (!confirmed || !partner.files.length))) return
    const job = new AbortController()
    current.current = job
    setProgress(0)
    fail('')
    try {
      const { readLocal, loadLocal } = await import('../lib/local')
      const data = await readLocal({ primary, partner, confirmed }, job.signal, (n) => {
        if (!job.signal.aborted) setProgress(n)
      })
      if (!job.signal.aborted && get().modal === 'files') loadLocal(data)
    } catch (err) {
      if (!job.signal.aborted) {
        fail(err instanceof Error ? err.message : 'format')
        setProgress(-1)
      }
    } finally {
      if (current.current === job) current.current = null
    }
  }
  return (
    <>
      {drag && (
        <div className="dropfield">
          <Upload />
          {t('Thả tệp để xem tại máy', 'Drop files to view locally')}
        </div>
      )}
      {modal === 'files' && (
        <Modal title={t('Mở dữ liệu tại máy', 'Open local data')} small>
          <p className="file-warning">
            <ShieldCheck size={20} />
            {t(
              'Tên hoặc mã bệnh nhân có thể nằm trong thẻ DICOM hoặc in trên ảnh. Chỉ mở dữ liệu đã ẩn danh và được phép sử dụng.',
              'DICOM tags or burned-in text can contain patient identifiers. Only open de-identified data you are allowed to use.',
            )}
          </p>
          <p>
            {t(
              'Tệp và chú thích chỉ nằm trong bộ nhớ trình duyệt. Không tải lên, không lưu đệm, không ghép mô hình atlas vào phim riêng.',
              'Files and notes stay in browser memory. No uploads, caching or atlas overlays on private scans.',
            )}
          </p>
          <p className="notice import-limit">
            {t(
              'NIfTI 3D hoặc DICOM CT/MR đơn sắc. Tổng tối đa 320 MB và 110 triệu voxel.',
              '3D NIfTI or monochrome CT/MR DICOM. Combined limit: 320 MB and 110 million voxels.',
            )}
          </p>
          <Picker
            series={primary}
            index={1}
            set={(x) => {
              clear()
              first(x)
            }}
            disabled={busy}
          />
          <label className="opt">
            <input
              id="link-series"
              type="checkbox"
              checked={!!partner}
              disabled={busy}
              onChange={(e) => {
                clear()
                second(e.target.checked ? init() : undefined)
              }}
            />
            {t('So sánh thêm một chuỗi đã căn chỉnh', 'Compare a second aligned series')}
          </label>
          {partner && (
            <>
              <Picker
                series={partner}
                index={2}
                set={(x) => {
                  clear()
                  second(x)
                }}
                disabled={busy}
              />
              <label className="opt">
                <input
                  id="confirm-registration"
                  type="checkbox"
                  disabled={busy || !primary.files.length || !partner.files.length}
                  checked={confirmed}
                  onChange={(e) => confirm(e.target.checked)}
                />
                {t(
                  'Tôi đã kiểm tra hai chuỗi cùng đối tượng, cùng vùng và đã đăng ký không gian.',
                  'I verified the same subject, region and spatial registration.',
                )}
              </label>
              <p className="notice import-limit">
                {t(
                  'DICOM: cùng Study và Frame of Reference. NIfTI: cùng lưới và hệ tọa độ. Ứng dụng không tự đăng ký ảnh.',
                  'DICOM: same Study and Frame of Reference. NIfTI: same grid and coordinate space. No automatic registration.',
                )}{' '}
                <Notes ids={supported('alignment')} />
              </p>
            </>
          )}
          <details className="formats">
            <summary>{t('Định dạng và giới hạn', 'Formats and limits')}</summary>
            <p>
              {t(
                'NIfTI-1/2 (.nii, .nii.gz): ảnh vô hướng, có đơn vị và sform hoặc qform.',
                'NIfTI-1/2 (.nii, .nii.gz): scalar data with units and sform or qform.',
              )}{' '}
              <Notes ids={supported('nifti')} />
            </p>
            <p>
              {t(
                'DICOM 8/16 bit: một hoặc nhiều khung, lưới đều. Little Endian, RLE, JPEG Baseline 8 bit, JPEG Lossless, JPEG-LS, JPEG 2000.',
                '8/16-bit DICOM: single or multi-frame, uniform grid. Little Endian, RLE, 8-bit baseline JPEG, JPEG Lossless, JPEG-LS, JPEG 2000.',
              )}{' '}
              <Notes ids={supported('dicom')} /> <Notes ids={supported('rle')} />
            </p>
            <p>
              {t(
                'Tối đa 2.048 tệp mỗi chuỗi, 2.048 voxel mỗi chiều. Ảnh xiên được nội suy về RAS. Không dùng chuỗi động hoặc trộn nhiều pha.',
                'Up to 2,048 files per series and 2,048 voxels per axis. Oblique grids are resampled to RAS. Do not mix phases or use dynamic scans.',
              )}
            </p>
          </details>
          {error && (
            <p className="notice import-error" role="alert">
              {feedback(error, t)}
            </p>
          )}
          {busy && <progress aria-label={t('Đang đọc tệp', 'Reading files')} max="100" value={progress} />}
          <div className="dialog-actions">
            <Button
              label={t('Hủy', 'Cancel')}
              onClick={() => {
                clear()
                change({ modal: 'none' })
              }}
            >
              {t('Hủy', 'Cancel')}
            </Button>
            <Button
              id="confirm-local"
              label={t('Xác nhận và mở tại máy', 'Confirm and open locally')}
              className="primary"
              disabled={busy || !primary.files.length || (!!partner && (!confirmed || !partner.files.length))}
              onClick={open}
            >
              {busy
                ? t('Đang đọc', 'Reading') + ' · ' + progress + '%'
                : t('Xác nhận và mở tại máy', 'Confirm and open locally')}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
