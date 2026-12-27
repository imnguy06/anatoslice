import { useMemo } from 'react'
import { ScanSearch, MapPin, LocateFixed } from 'lucide-react'
import { change, get, useStudy, useText, shownames } from '../stores/study'
import { focusAnchor, navigateTo, useSection } from '../stores/section'
import { checklist } from '../lib/learning'
import { termIndex } from '../lib/terms'
import { axNames } from '../lib/catalog'
import type { Section } from '../lib/section'
import { Notes } from './SourcesPanel'
import { Button, Pop } from './ui'
import ImageCredit from './pathology/ImageCredit'
import { MeasureShortcuts } from './Measurements'

export function Terms({ value }: { value: string }) {
  const lang = useStudy((s) => s.lang),
    items = useStudy((s) => s.items)
  const ready = useStudy((s) => s.mode === 'explore' && shownames(s))
  const words = useMemo(() => termIndex(items, lang), [items, lang])
  const t = useText()
  if (!ready) return value
  return (
    <>
      {words(value).map(({ word, id }, i) =>
        id ? (
          <button
            key={i}
            className="term-link"
            data-term={id}
            title={t('Đến ', 'Go to ') + word}
            onClick={() => {
              get().focus(id)
              if (innerWidth <= 960) change({ right: false })
            }}
          >
            {word}
          </button>
        ) : (
          word
        ),
      )}
    </>
  )
}
export function StandardSections() {
  const t = useText()
  const d = useStudy((s) => s.dataset),
    lang = useStudy((s) => s.lang)
  const available = useStudy((s) => !s.isLocal && s.mode === 'explore')
  const markers = useStudy((s) => s.landmarks)
  if (!available || !d.planes?.length) return null
  return (
    <Pop
      id="standard"
      icon={ScanSearch}
      text={<span>{t('Mặt cắt', 'Sections')}</span>}
      label={t('Mặt cắt chuẩn', 'Standard sections')}
      side="up"
    >
      <div className="standard-cuts">
        <h3>
          {d.name[lang]} · {t('Mặt cắt chuẩn', 'Standard sections')}
        </h3>
        {d.planes.map((p) => (
          <div key={p.id} className="cut-row">
            <button data-plane={p.id} onClick={() => navigateTo(p)}>
              <span>
                {p[lang]}
                {p.approximate ? ' ≈' : ''}
              </span>
              <small>
                {axNames[p.axis][lang]}
                {p.tilt.some(Boolean) ? ' · ' + p.tilt[0] + '° / ' + p.tilt[1] + '°' : ''}
              </small>
            </button>
            <Notes ids={p.referenceId} />
          </div>
        ))}
        {d.planes.some((p) => p.approximate) && (
          <p>{t('≈ Mặt cắt xấp xỉ theo mốc trên mẫu này.', '≈ Approximation based on this specimen.')}</p>
        )}
        <MeasureShortcuts />
        {!!d.landmarks?.length && (
          <>
            <div className="row-between">
              <h3>{t('Mốc bề mặt', 'Surface landmarks')}</h3>
              <Button
                icon={MapPin}
                id="landmarks"
                size={14}
                active={markers}
                label={t('Hiện mốc trên mô hình', 'Show 3D landmarks')}
                onClick={() => change({ landmarks: !markers, labels: true, max: '' })}
              >
                3D
              </Button>
            </div>
            {d.landmarks.map((m, i) => (
              <div key={m.id} className="cut-row">
                <button data-landmark={m.id} onClick={() => navigateTo(m)}>
                  {i + 1}. {m[lang]}
                </button>
                <Notes ids={m.referenceId} />
              </div>
            ))}
            <p>
              {t(
                'Mốc ước lượng theo xương. Khoang liên sườn là điểm giữa hai xương sườn, không phải nhãn mô.',
                'Bone-based estimates. An interspace marks a midpoint between ribs, not a segmented tissue.',
              )}
            </p>
          </>
        )}
      </div>
    </Pop>
  )
}

/** Build one SVG shape per label from the exact runs in the mask. Avoid a
 * drawing from another patient, a second orientation or a second affine. */
export function traceSection(m: Section) {
  const paths = new Map<number, string>()
  for (let y = 0; y < m.height; y++) {
    const row = y * m.width
    for (let x = 0; x < m.width;) {
      const id = m.pixels[row + x]
      const start = x++
      while (x < m.width && m.pixels[row + x] === id) x++
      if (id)
        paths.set(id, (paths.get(id) ?? '') + 'M' + start + ' ' + y + 'h' + (x - start) + 'v1H' + start + 'Z')
    }
  }
  return paths
}
export function SliceGuide() {
  const { m, anchors } = useSection()
  const d = useStudy((s) => s.dataset),
    items = useStudy((s) => s.items),
    lang = useStudy((s) => s.lang)
  const selected = useStudy((s) => s.selected),
    hovered = useStudy((s) => s.hovered)
  const axis = useStudy((s) => s.axis),
    v = useStudy((s) => s.volume)
  const paths = useMemo(() => (m ? traceSection(m) : null), [m])
  const t = useText()
  if (!m || !paths || !v)
    return (
      <div className="empty">
        {t('Không có mặt nạ đang bật cho chuỗi này.', 'No active mask for this series.')}
      </div>
    )
  const rows = anchors
    .map((a) => ({ a, item: items.find((i) => i.id === a.id)! }))
    .filter((r) => r.item)
    .sort((a, b) => Number(b.a.id === selected) - Number(a.a.id === selected) || b.a.count - a.a.count)
  const chosen = rows.find((r) => r.a.id === (hovered || selected))
  const checks = checklist.filter(
    (c) => c.dataset === d.id && c.projection === undefined && rows.some((r) => r.a.id === c.anchor),
  )
  const observed = new Set(checks.map((c) => c.anchor))
  const extras = rows.filter((r) => !observed.has(r.a.id)).slice(0, Math.max(1, 4 - checks.length))
  const sourceIds = [...new Set(rows.flatMap((r) => r.item.origin?.sourceId ?? []))]
  return (
    <div className="article slice-guide">
      <div className="row-between">
        <h2>{t('Sơ đồ đối chiếu', 'Slice map')}</h2>
        <span className="num">
          {axNames[axis][lang]} · {m.b.index + 1}
        </span>
      </div>
      <figure className="diagram">
        <svg
          key={d.id}
          viewBox={'0 0 ' + m.width + ' ' + m.height}
          preserveAspectRatio="none"
          style={{ aspectRatio: m.b.width / m.b.height, width: (215 * m.b.width) / m.b.height }}
          aria-label={t('Cùng mặt phẳng với phim', 'Same plane as the scan')}
          role="img"
          shapeRendering="crispEdges"
        >
          {rows.map(({ a, item }) => (
            <path
              key={a.id}
              d={paths.get(a.id)}
              data-segment={a.id}
              fill={a.id === (hovered || selected) ? '#58ead4' : item.color}
              opacity={chosen && a.id !== chosen.a.id ? 0.5 : 1}
              onPointerEnter={() => change({ hovered: a.id })}
              onPointerLeave={() => change({ hovered: 0 })}
              onClick={() => focusAnchor(a)}
            >
              <title>{item[lang]}</title>
            </path>
          ))}
        </svg>
        <figcaption>
          {chosen ? chosen.item[lang] : t('Chọn một vùng trên sơ đồ', 'Select a region')}
        </figcaption>
        <div className="diagram-credit">
          {t('SVG từ mặt nạ gốc', 'SVG from the source masks')}
          <Notes ids={sourceIds} />
        </div>
        <ImageCredit name="3d" v={v} />
      </figure>
      <h3>{t('Dấu hiệu cần nhìn ở lát này', 'What to look for here')}</h3>
      {!rows.length && <p>{t('Không có nhãn đang bật ở lát này.', 'No enabled label in this section.')}</p>}
      {[
        ...checks.map((c) => ({
          title: c.title,
          text: c.instruction,
          ids: c.referenceId,
          id: c.anchor,
          key: c.id,
        })),
        ...extras.map(({ item }) => ({
          title: item,
          text: item.clinical,
          ids: item.referenceId,
          id: item.id,
          key: 's' + item.id,
        })),
      ]
        .sort((a, b) => Number(b.id === selected) - Number(a.id === selected))
        .map((c) => (
          <section className="look-for" key={c.key} data-guide={c.id}>
            <button onClick={() => focusAnchor(anchors.find((a) => a.id === c.id)!)}>
              <LocateFixed size={15} />
              {c.title[lang]}
            </button>
            <p>
              <Terms value={c.text[lang]} />
              <Notes ids={c.ids} />
            </p>
          </section>
        ))}
      <details className="map-index">
        <summary>
          {t('Chú giải', 'Legend')} · {rows.length}
        </summary>
        {rows.map(({ a, item }) => (
          <button key={a.id} onClick={() => focusAnchor(a)}>
            <span className="dot" style={{ background: item.color }} />
            {item[lang]}
          </button>
        ))}
      </details>
    </div>
  )
}
