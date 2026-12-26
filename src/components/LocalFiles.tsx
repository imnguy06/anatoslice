import { useEffect, useState, useRef } from 'react'
import { ShieldCheck, FolderOpen, Upload } from 'lucide-react'
import { change, get, useStudy, useText } from '../stores/study'
import { Button, Modal } from './ui'
import { Notes } from './SourcesPanel'
import imaging from '../data/imaging.json'
export default function LocalFiles() {
  const modal = useStudy((s) => s.modal),
    t = useText(),
    picker = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([]),
    [ct, setCT] = useState(false)
  const [progress, setProgress] = useState(-1),
    [failed, fail] = useState(false),
    [drag, dragging] = useState(false)
  const revision = useRef(0)
  const ready = (list: File[]) => {
    setFiles(list)
    setCT(false)
    fail(false)
    setProgress(-1)
    change({ modal: 'files' })
  }
  useEffect(() => {
    if (modal !== 'files') {
      revision.current++
      setFiles([])
      setProgress(-1)
      fail(false)
      setCT(false)
    }
  }, [modal])
  useEffect(() => {
    const onDrag = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
      dragging(true)
    }
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) dragging(false)
    }
    const onDrop = (e: DragEvent) => {
      const files = e.dataTransfer?.files
      if (!files?.length) return
      e.preventDefault()
      revision.current++
      dragging(false)
      ready(Array.from(files))
    }
    window.addEventListener('dragover', onDrag)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onDrag)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', onDrop)
    }
  }, [])
  const open = async () => {
    setProgress(0)
    fail(false)
    const id = ++revision.current
    try {
      const { readLocal, loadLocal } = await import('../lib/local')
      const data = await readLocal(files, ct, (n) => {
        if (revision.current === id) setProgress(n)
      })
      if (id === revision.current && get().modal === 'files') loadLocal(data)
    } catch {
      if (id === revision.current) {
        fail(true)
        setProgress(-1)
      }
    }
  }
  const nii = files.length === 1 && /\.nii(\.gz)?$/i.test(files[0].name)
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
              'DICOM có thể chứa tên, mã bệnh nhân trong thẻ hoặc chữ in trên ảnh. Chỉ mở dữ liệu đã ẩn danh và được phép sử dụng.',
              'DICOM tags or burned-in text can contain patient identifiers. Only open de-identified data you are allowed to use.',
            )}
          </p>
          <p>
            {t(
              'Tệp được đọc trong bộ nhớ trình duyệt, không tải lên mạng, không lưu vào bộ nhớ đệm. Không ghép mô hình mẫu vào phim riêng.',
              'Files stay in browser memory. No upload, no cache. The atlas model is not registered to your scan.',
            )}
          </p>
          <p className="notice">
            {t(
              'Một NIfTI 3D (.nii, .nii.gz) hoặc một chuỗi DICOM CT/MR không nén, đơn khung, Little Endian. Trục vuông góc, khoảng cách đều. Tối đa 320 MB và 110 triệu voxel.',
              'One 3D NIfTI (.nii, .nii.gz) or an uncompressed CT/MR DICOM series, single-frame, Little Endian. Axis-aligned, uniform spacing. Limit: 320 MB and 110 million voxels.',
            )}
            <Notes ids={imaging[0].referenceId} />
          </p>
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) ready(Array.from(e.target.files))
              e.target.value = ''
            }}
          />
          <Button
            className="file-pick"
            label={t('Chọn tệp', 'Choose files')}
            disabled={progress >= 0}
            icon={FolderOpen}
            onClick={() => picker.current?.click()}
          >
            {files.length
              ? files.length + t(' tệp đã chọn', ' files selected')
              : t('Chọn tệp hoặc thả vào đây', 'Choose files or drop here')}
          </Button>
          {nii && (
            <label className="opt">
              <input type="checkbox" checked={ct} onChange={(e) => setCT(e.target.checked)} />
              {t('Tôi xác nhận đây là CT theo đơn vị HU', 'I confirm this is CT in HU')}
            </label>
          )}
          {failed && (
            <p className="notice" role="alert">
              {t(
                'Không thể mở. Kiểm tra định dạng, dung lượng, thông tin hướng ảnh và xem có trộn nhiều chuỗi hoặc thiếu lát không.',
                'Unable to open. Check format, size, orientation, missing slices or mixed series.',
              )}
            </p>
          )}
          {progress >= 0 ? (
            <progress max="100" value={progress} />
          ) : (
            <div className="dialog-actions">
              <Button label={t('Hủy', 'Cancel')} onClick={() => change({ modal: 'none' })}>
                {t('Hủy', 'Cancel')}
              </Button>
              <Button
                id="confirm-local"
                label={t('Xác nhận và mở tại máy', 'Confirm and open locally')}
                className="primary"
                disabled={!files.length}
                onClick={open}
              >
                {t('Xác nhận và mở tại máy', 'Confirm and open locally')}
              </Button>
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
