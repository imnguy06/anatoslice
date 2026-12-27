import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { ShieldCheck, RefreshCcw, HardDriveDownload } from 'lucide-react'
import { activeVolume, change, get, useStudy, useText, isBlind } from './stores/study'
import { updated, disclaimer } from './lib/catalog'
import { voxelToWorld } from './lib/space'
import { openAtlas, upgrade } from './lib/volume'
import type { Volume } from './lib/volume'
import { Head, Toolbar, Transport, useKeys } from './components/Toolbar'
import { Button, Brand, Modal } from './components/ui'
import InfoPanel from './components/InfoPanel'
import StructureTree from './components/StructureTree'
import Panes, { Divider } from './components/Panes'
import LocalFiles from './components/LocalFiles'
import { Library, Credits } from './components/SourcesPanel'
import { restoreMarks } from './stores/annotations'
import Annotations from './components/Annotations'
import Settings, { Meter } from './components/Settings'
import DiseaseList from './components/pathology/DiseaseList'
import CaseViewer, { CaseTools } from './components/pathology/CaseViewer'
import { ComparisonNote, StillZoom } from './components/pathology/CompareSplit'
import { openDisease } from './stores/pathology'
import { pathWarning } from './lib/pathology'
function Workbench({ v }: { v: Volume }) {
  const left = useStudy((s) => s.left),
    right = useStudy((s) => s.right)
  const local = useStudy((s) => s.isLocal)
  const path = useStudy((s) => s.mode === 'pathology')
  const blind = useStudy(isBlind)
  const [l, setL] = useState(0),
    [r, setR] = useState(0),
    t = useText()
  useEffect(() => {
    const narrow = matchMedia('(max-width: 960px)'),
      small = matchMedia('(max-width: 1150px)')
    const adapt = () => {
      const s = get()
      if (!s.isLocal)
        change({
          left: !small.matches && (s.mode === 'explore' || (s.mode === 'pathology' && !s.readMode)),
          right: !narrow.matches,
        })
    }
    narrow.addEventListener('change', adapt)
    small.addEventListener('change', adapt)
    return () => {
      narrow.removeEventListener('change', adapt)
      small.removeEventListener('change', adapt)
    }
  }, [])
  return (
    <main
      style={{ '--left': l ? l + 'px' : undefined, '--right': r ? r + 'px' : undefined } as CSSProperties}
    >
      {left && !local && (
        <button
          className="veil veil-left"
          aria-label={path ? t('Đóng danh mục', 'Dismiss case list') : t('Đóng cây cấu trúc', 'Dismiss tree')}
          onClick={() => change({ left: false })}
        />
      )}
      {right && !local && (
        <button
          className="veil veil-right"
          aria-label={t('Đóng thông tin', 'Dismiss information')}
          onClick={() => change({ right: false })}
        />
      )}
      {path ? !blind && <DiseaseList /> : left && !local && <StructureTree />}
      {left && !local && (
        <Divider
          panel="left"
          label={t('Chiều rộng danh sách', 'List width')}
          value={l || 248}
          set={setL}
          min={205}
          max={365}
        />
      )}
      <div className="workspace">
        <Panes v={v} />
        {path && <ComparisonNote />}
        {v.meta?.illustration ? <StillZoom /> : <Transport v={v} />}
      </div>
      {right && !local && (
        <Divider
          panel="right"
          label={t('Chiều rộng thông tin', 'Information width')}
          value={r || 270}
          set={setR}
          min={230}
          max={395}
        />
      )}
      {path ? <CaseViewer key={v.key} /> : !local && <InfoPanel />}
    </main>
  )
}
function QuickGuide() {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  return (
    <Modal title={t('Hướng dẫn nhanh', 'Quick guide')} small>
      <ol className="steps">
        <li>
          {t(
            'Chọn vùng ở thanh công cụ: CT ngực, CT bụng và chậu hoặc MRI não. Có thể so sánh T1 với T2 hoặc tạo X-quang mô phỏng từ CT.',
            'Choose chest CT, abdominal and pelvic CT, or brain MRI. Compare T1 and T2 or simulate an X-ray from CT.',
          )}
        </li>
        <li>
          {t(
            'Kéo mô hình để xoay, chuột phải để dịch, cuộn để phóng. Kéo tay nắm giữa viền để chuyển lát, hai nút tròn để nghiêng.',
            'Drag to orbit, right-drag to pan and scroll to zoom. Drag the central grip to move the plane and the round handles to tilt it.',
          )}
        </li>
        <li>
          {t(
            'Trên ảnh, cuộn hoặc dùng ↑ ↓ để chuyển lát. Kéo chuột phải để chỉnh W/L. Phím 1, 2, 3 đổi mặt phẳng.',
            'On the slice, scroll or use ↑ ↓ to step. Right-drag for W/L. Switch planes with 1, 2, 3.',
          )}
        </li>
        <li>
          {t(
            'Tìm bằng Ctrl+K. L ẩn nhãn, R đặt lại. Trong Bệnh học hình ảnh, chọn Tự đọc phim, đánh dấu bất thường và chọn chẩn đoán trước khi xem đáp án.',
            'Ctrl+K searches, L hides labels, R resets. In Imaging pathology, choose Self-read, mark the abnormality and select a diagnosis before revealing the answer.',
          )}
        </li>
      </ol>
      <p className="notice">{disclaimer[lang]}</p>
      <div className="guide-actions">
        <Button
          className="primary"
          label={t('Tiếp tục', 'Continue')}
          onClick={() => change({ modal: 'none' })}
        >
          {t('Tiếp tục', 'Continue')}
        </Button>
      </div>
    </Modal>
  )
}
export default function App() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    v = useStudy((s) => s.volume),
    d = useStudy((s) => s.dataset)
  const [progress, setProgress] = useState(0),
    [full, setFull] = useState(0),
    [error, fail] = useState(false)
  const [retry, again] = useState(0),
    ready = useStudy((s) => s.ready),
    modal = useStudy((s) => s.modal)
  const debug = useStudy((s) => s.debug),
    offline = useStudy((s) => s.offline),
    saved = useStudy((s) => s.marksSaved)
  const local = useStudy((s) => s.isLocal)
  useKeys()
  const display = useStudy((s) => activeVolume(s))
  const projection = useStudy((s) => s.layout === 'projection')
  const path = useStudy((s) => s.mode === 'pathology')
  const reading = useStudy((s) => s.readMode)
  const caseProgress = useStudy((s) => s.caseProgress)
  const failed = path ? caseProgress < 0 : error
  const percent = path ? caseProgress : progress
  const retryStudy = () => (path ? void openDisease(get().caseId, get().readMode) : again(retry + 1))
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    if (local || path) return
    const controller = new AbortController(),
      signal = controller.signal
    const start = performance.now()
    fail(false)
    setProgress(0)
    setFull(0)
    ;(async () => {
      try {
        const preview = await openAtlas(d, signal, setProgress)
        if (signal.aborted || get().mode === 'pathology') return
        change({
          volume: preview,
          alternate: false,
          ...(preview.window ?? {}),
          ...(preview.partner?.window ? { second: preview.partner.window } : {}),
          marks: restoreMarks(preview),
          point: voxelToWorld(d.initialPoint, preview),
          firstMs: performance.now() - start,
        })
        setProgress(100)
        const max = await upgrade(preview, signal, setFull)
        if (!signal.aborted && get().referenceVolume === preview)
          change({ referenceVolume: max, fullMs: performance.now() - start })
        if (!signal.aborted && get().volume === preview) {
          change({ volume: max, fullMs: performance.now() - start })
          setFull(100)
        }
      } catch (err) {
        if (!signal.aborted) {
          fail(true)
          console.error(err)
        }
      }
    })()
    return () => controller.abort()
  }, [d, local, retry, path])
  const warning = t(
    'Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.',
    'For study only, not a substitute for clinical diagnosis.',
  )
  return (
    <div
      className={'app' + (path ? ' path-app' : '')}
      data-ready={v && ready ? 'yes' : 'no'}
      data-quality={v?.quality}
      data-offline={offline}
    >
      <Head />
      {path ? <CaseTools /> : <Toolbar />}
      {v ? (
        <Workbench key={path ? v.key + (reading ? ':read' : ':study') : 'atlas'} v={v} />
      ) : (
        <main className="loading">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="loading-box" role="status">
            <Brand />
            {failed ? (
              <>
                <p>
                  {t(
                    'Không thể mở dữ liệu. Kiểm tra kết nối rồi thử lại.',
                    'Failed to load. Check your connection and retry.',
                  )}
                </p>
                <Button icon={RefreshCcw} label={t('Thử lại', 'Retry')} onClick={retryStudy}>
                  {t('Thử lại', 'Retry')}
                </Button>
              </>
            ) : (
              <>
                <p>
                  {t('Đang tải mô hình và ảnh', 'Loading 3D model and images')} · {percent}%
                </p>
                <progress
                  aria-label={t('Tải mô hình và ảnh', 'Load model and images')}
                  max="100"
                  value={percent}
                />
              </>
            )}
            <p className="notice">
              {disclaimer[lang]}
              <br />
              {warning} · {updated}
            </p>
          </div>
        </main>
      )}
      <footer>
        <span className="validation">
          <ShieldCheck size={14} />
          {warning}
        </span>
        <div className="footer-status">
          {['atlas', 'all'].includes(offline) && !local && !path && (
            <button
              className="cached"
              title={t('Đã lưu atlas ngoại tuyến', 'Atlas cached offline')}
              onClick={() => change({ modal: 'settings' })}
            >
              <HardDriveDownload size={14} />
              {offline === 'all' ? t('Ngoại tuyến', 'Offline ready') : t('Đã lưu CT ngực', 'Chest CT saved')}
            </button>
          )}
          {v?.quality === 'low' && !local && (
            <span>
              {failed
                ? t('Chỉ có bản xem nhanh', 'Preview only')
                : t('Đang tải', 'Loading') + ' ' + (path ? caseProgress : full) + '%'}
            </span>
          )}
          {path && <span className="path-footer">{pathWarning[lang]}</span>}
          {v && !v.meta?.illustration && (
            <span className="num">
              {projection ? t('X-quang mô phỏng', 'Simulated X-ray') : display?.modality}
              {v.key === 'brain' ? t(' · Mẫu trung bình', ' · Average template') : ''}
              {display?.resampled ? t(' · Tái tạo RAS', ' · RAS reslice') : ''}
              {' · '}
              {v.dims.join(' × ')} · {v.spacing[2].toFixed(1)} mm
            </span>
          )}
          <span>
            {t('Cập nhật', 'Updated')} {updated}
          </span>
        </div>
      </footer>
      {!saved && (
        <span className="save-error" role="alert">
          {t(
            'Không lưu được chú thích. Xuất PNG trước khi rời trang.',
            'Could not save annotations. Export a PNG before leaving.',
          )}
        </span>
      )}
      {debug && <Meter />}
      {modal === 'settings' && <Settings />}
      {modal === 'guide' && <QuickGuide />}
      {modal === 'sources' && <Library />}
      {modal === 'credits' && <Credits />}
      {(modal === 'note' || modal === 'marks') && <Annotations />}
      <LocalFiles />
    </div>
  )
}
