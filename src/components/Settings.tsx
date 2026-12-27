import { useEffect, useState } from 'react'
import { CloudDownload, Check } from 'lucide-react'
import { change, get, useStudy, useText } from '../stores/study'
import { loadStored, saveStored } from '../lib/learning'
import { software } from '../lib/fast'
import { updateOffline } from '../lib/offline'
import { Modal, Button } from './ui'

export default function Settings() {
  const t = useText(),
    low = useStudy((s) => s.low),
    offline = useStudy((s) => s.offline)
  const [value, setValue] = useState(() => loadStored('renderer', 'auto' as string))
  const debug = useStudy((s) => s.debug)
  const bytes = useStudy((s) => s.offlineBytes),
    done = useStudy((s) => s.offlineDone)
  const choices = [
    ['auto', t('Tự động', 'Automatic')],
    ['cpu', t('Nhẹ · CPU', 'Low · CPU')],
    ['gpu', 'WebGL 2'],
  ]
  const choose = (id: string) => {
    saveStored('renderer', id)
    setValue(id)
    change({ low: id === 'cpu' || (id === 'auto' && software()) })
  }
  useEffect(() => {
    if (['atlas', 'all'].includes(get().offline)) void updateOffline()
  }, [])
  const status = {
    preparing: t('Đang chuẩn bị bản ngoại tuyến.', 'Preparing offline copy.'),
    unavailable: t(
      'Chưa lưu ngoại tuyến. Kiểm tra HTTPS và dung lượng trình duyệt.',
      'Offline copy unavailable. Check HTTPS and browser storage.',
    ),
    atlas: t(
      'Đã lưu CT ngực và bài học. Các vùng khác và ca bệnh được lưu khi mở. Có thể tải phần còn lại ngay.',
      'Chest CT and lessons saved. Other regions and cases are cached on demand. You can save the rest now.',
    ),
    all: t(
      'Đã lưu các atlas, chuỗi MRI, ca bệnh và phim đối chiếu trên trình duyệt này.',
      'All atlases, MRI series, case studies and reference images are saved in this browser.',
    ),
    failed: t(
      'Chưa lưu đủ. Kiểm tra kết nối hoặc bộ nhớ trống rồi thử tiếp.',
      'Incomplete download. Check your connection or free storage and retry.',
    ),
    saving: t('Đang lưu dữ liệu.', 'Saving data.'),
  }
  return (
    <Modal title={t('Cài đặt', 'Settings')} small>
      <div className="settings">
        <h3>{t('Dựng ảnh', 'Rendering')}</h3>
        <div className="segmented">
          {choices.map(([key, label]) => (
            <Button
              key={key}
              id={'render-' + key}
              label={label}
              active={value === key}
              onClick={() => choose(key)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p>
          {t('Đang dùng: ', 'In use: ')}
          {low ? 'CPU. ' : 'WebGL 2. '}
          {t(
            'Chế độ nhẹ giảm độ phân giải khi kéo rồi vẽ lại khi dừng. Phép đo dùng lưới đang mở, không đo màu màn hình.',
            'Low mode temporarily reduces resolution during movement. Measurements sample the loaded grid, not the display.',
          )}
        </p>
        <label className="opt">
          <input type="checkbox" checked={debug} onChange={(e) => change({ debug: e.target.checked })} />
          {t('Hiện FPS và thời gian tải', 'Show FPS and load times')} <kbd>D</kbd>
        </label>
        <h3>{t('Dùng ngoại tuyến', 'Offline access')}</h3>
        <p role="status">{status[offline]}</p>
        {['atlas', 'failed', 'saving'].includes(offline) && (
          <Button
            id="cache-cases"
            label={t('Lưu mọi bộ ảnh', 'Cache all studies')}
            icon={CloudDownload}
            disabled={offline === 'saving'}
            onClick={() => void updateOffline(true)}
          >
            {t('Lưu mọi bộ ảnh', 'Cache all studies')}
            {bytes > 0 && ' · ' + ((bytes - done) / 1e6).toFixed(1) + ' MB'}
          </Button>
        )}
        {offline === 'saving' && bytes > 0 && (
          <progress aria-label={status.saving} max={bytes} value={done} />
        )}
        {offline === 'all' && (
          <div className="stored">
            <Check size={16} />
            {t('Sẵn sàng ngoại tuyến', 'Offline ready')}
          </div>
        )}
        <p>
          {t(
            'Chỉ lưu dữ liệu đi kèm ứng dụng. Các đường dẫn tới bài báo cần kết nối mạng.',
            'Only built-in data is cached. Original article links need an internet connection.',
          )}
        </p>
      </div>
    </Modal>
  )
}

export function Meter() {
  const t = useText(),
    low = useStudy((s) => s.low),
    local = useStudy((s) => s.isLocal)
  const first = useStudy((s) => s.firstMs),
    full = useStudy((s) => s.fullMs)
  const [rate, setRate] = useState({ fps: 0, steps: 0, ms: 0 })
  useEffect(() => {
    let count = 0,
      stamp = performance.now(),
      handle = 0,
      previous = get().frameTime
    let steps = 0,
      delay = 0
    const frame = () => {
      const now = performance.now(),
        current = get().frameTime
      if (current > previous) {
        delay = now - current
        previous = current
        steps++
      }
      count++
      if (now - stamp >= 550) {
        setRate({
          fps: Math.round((1000 * count) / (now - stamp)),
          steps: Math.round((1000 * steps) / (now - stamp)),
          ms: Math.round(delay),
        })
        count = 0
        steps = 0
        stamp = now
      }
      handle = requestAnimationFrame(frame)
    }
    handle = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(handle)
  }, [])
  return (
    <output className="meter num" id="debug" aria-live="off">
      {low ? 'CPU' : 'WebGL 2'} · {rate.fps} FPS (rAF)
      <br />
      {rate.steps} {t('lát/s', 'slices/s')} · {rate.ms} ms → rAF
      {!local && (
        <>
          <br />
          {t('Tải nhanh', 'Preview')} {Math.round(first)} ms · {t('Đủ', 'Full')} {Math.round(full)} ms
        </>
      )}
    </output>
  )
}
