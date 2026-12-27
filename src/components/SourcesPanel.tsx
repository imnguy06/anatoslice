import { useState } from 'react'
import { BookOpen, ChevronDown, Download, Search, ExternalLink, ArrowLeft, Check } from 'lucide-react'
import { useText, useStudy, change } from '../stores/study'
import { getGroups, datasets, disclaimer, updated, asset } from '../lib/catalog'
import type { Structure } from '../lib/catalog'
import { refs, refNumber, byId, bibtex, ris, filterRefs, downloadBlob } from '../lib/references'
import type { Ref } from '../lib/references'
import { Button, Modal } from './ui'
import proof from '../data/verification.json'
import { credits, diseases, type Credit } from '../lib/pathology'
import { CreditDetails } from './pathology/ImageCredit'
const order = (ids: string[]) => [...new Set(ids)].sort((a, b) => refNumber(a) - refNumber(b))
const libraryGroups = [...new Map(datasets.flatMap(getGroups).map((group) => [group.id, group])).values()]
const ext = { target: '_blank', rel: 'noreferrer' } as const

export function Notes({ ids }: { ids: string[] }) {
  const modal = useStudy((s) => s.modal)
  return (
    <sup>
      {order(ids).map((id) => {
        const ref = byId(id)
        return modal !== 'none' ? (
          <a {...ext} key={id} title={ref.title} href={ref.url}>
            [{refNumber(id)}]
          </a>
        ) : (
          <button
            title={ref.title}
            key={id}
            aria-label={'[' + refNumber(id) + '] ' + ref.title}
            onClick={() => change({ modal: 'sources', sourceId: id })}
          >
            [{refNumber(id)}]
          </button>
        )
      })}
    </sup>
  )
}
export function Sources({ ids, item }: { ids: string[]; item?: Structure }) {
  const t = useText()
  return (
    <details className="sources">
      <summary>
        <BookOpen size={15} />
        {t('Nguồn', 'Sources')} <span className="small-count">{ids.length}</span>
        <ChevronDown size={14} />
      </summary>
      {order(ids).map((id) => (
        <Citation key={id} entry={byId(id)} brief item={item} />
      ))}
    </details>
  )
}
function Locate({ entry: r, item }: { entry: Ref; item?: Structure }) {
  const t = useText()
  if (r.id === 'yhn' && item?.page)
    return (
      <a href={r.url.replace('page1.html', 'page' + (item.page + 4) + '.html')} {...ext}>
        {t('Trang in', 'Printed p.')} {item.page} · {t('trình xem', 'viewer')} {item.page + 4}
      </a>
    )
  if (r.id === 'ta2' && item?.ta && item.part && r.parts)
    return (
      <a href={r.parts[item.part - 2]} {...ext}>
        TA2 · {t('Phần', 'Part')} {item.part}, ID {item.ta}
      </a>
    )
  return <span>{r.location}</span>
}
function Citation({ entry: r, brief = false, item }: { entry: Ref; brief?: boolean; item?: Structure }) {
  const t = useText()
  const level =
    r.type === 'software'
      ? t('Phần mềm', 'Software')
      : r.type === 'standard'
        ? t('Tiêu chuẩn', 'Standard')
        : r.type === 'textbook'
          ? t('Giáo trình', 'Textbook')
          : r.type === 'dataset'
            ? t('Dữ liệu', 'Dataset')
            : r.level === 'guideline'
              ? t('Hướng dẫn hiệp hội', 'Society guideline')
              : r.level === 'education'
                ? t('Tài liệu giảng dạy', 'Teaching material')
                : r.level === 'case'
                  ? t('Ca minh họa', 'Case report')
                  : t('Bài bình duyệt', 'Peer reviewed')
  const receipt = proof[r.id as keyof typeof proof]
  const doi = r.doi ? 'https://doi.org/' + r.doi : ''
  const text = r.apa.replace(doi || r.url, '').trim()
  const split = text.lastIndexOf(r.publisher + ', ')
  return (
    <div className={'citation' + (brief ? ' brief' : '')}>
      <div className="refmeta">
        <button title={r.title} onClick={() => change({ modal: 'sources', sourceId: r.id })}>
          [{refNumber(r.id)}]
        </button>
        <span>{level}</span>
        {!brief && (
          <span>
            <Check size={13} />
            {t('Đã đối chiếu', 'Verified')}
          </span>
        )}
      </div>
      <p>
        {r.type === 'article' && split > 0 ? (
          <>
            {text.slice(0, split)}
            <em>
              {r.publisher}, {r.volume}
            </em>
            {text.slice(split + r.publisher.length + 2 + (r.volume?.length ?? 0))}
          </>
        ) : (
          text
        )}{' '}
        {doi && (
          <a {...ext} href={doi}>
            {doi}
          </a>
        )}
      </p>
      <div className="refpt">
        <Locate entry={r} item={item} />
      </div>
      <div className="external">
        <a {...ext} href={r.url}>
          {t('Mở tài liệu', 'Read original')} <ExternalLink size={12} />
        </a>
        {r.pmid && (
          <a {...ext} href={'https://pubmed.ncbi.nlm.nih.gov/' + r.pmid + '/'}>
            PMID {r.pmid}
          </a>
        )}
      </div>
      {!brief && (
        <>
          {r.parts && (
            <div className="external">
              {r.parts.map((href, i) => (
                <a {...ext} key={href} href={href}>
                  {t('Phần', 'Part')} {i + 2} (PDF)
                </a>
              ))}
            </div>
          )}
          <div className="proof">
            {t('Truy cập', 'Accessed')} {r.accessed}
            {'crossref' in receipt &&
              (receipt.crossref.status === 200 ? (
                <a {...ext} href={receipt.crossref.url}>
                  Crossref 200
                </a>
              ) : (
                <span>
                  {t(
                    'DOI do DataCite cấp, không thuộc Crossref',
                    'DataCite DOI, not registered with Crossref',
                  )}
                </span>
              ))}
            {'datacite' in receipt && (
              <a {...ext} href={receipt.datacite.url}>
                DataCite {receipt.datacite.status}
              </a>
            )}
            {'pubmed' in receipt && (
              <a {...ext} href={receipt.pubmed.url}>
                PubMed E-utilities
              </a>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export function Library() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    id = useStudy((s) => s.sourceId)
  const [q, search] = useState(''),
    [group, filter] = useState('')
  const active = useStudy((s) => s.items.find((i) => i.id === s.selected))
  const list = id ? [byId(id)] : filterRefs(q, group)
  const save = (format: string) =>
    downloadBlob(
      new Blob([format === 'bib' ? bibtex(list) : ris(list)], { type: 'text/plain;charset=utf-8' }),
      'anatoslice.' + format,
    )
  return (
    <Modal title={t('Tài liệu tham khảo', 'References')}>
      <div className="library-tools">
        {id ? (
          <Button
            label={t('Tất cả tài liệu', 'All references')}
            icon={ArrowLeft}
            onClick={() => change({ sourceId: '' })}
          >
            {t('Tất cả tài liệu', 'All references')}
          </Button>
        ) : (
          <>
            <div className="searchbox">
              <Search size={15} />
              <input
                aria-label={t('Tìm tài liệu', 'Search references')}
                value={q}
                onChange={(e) => search(e.target.value)}
                placeholder={t('Tác giả, tên, DOI, PMID', 'Author, title, DOI, PMID')}
              />
            </div>
            <select
              aria-label={t('Lọc theo hệ', 'Filter by system')}
              value={group}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">{t('Mọi hệ cơ quan', 'All systems')}</option>
              {libraryGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g[lang]}
                </option>
              ))}
            </select>
          </>
        )}
        <Button
          label="BibTeX"
          disabled={!list.length}
          className="ml-auto"
          icon={Download}
          size={15}
          onClick={() => save('bib')}
        >
          BibTeX
        </Button>
        <Button label="RIS" disabled={!list.length} icon={Download} size={15} onClick={() => save('ris')}>
          RIS
        </Button>
      </div>
      <p className="notice">
        {list.length} {t('tài liệu', 'references')} · APA 7 ·{' '}
        {t('Xuất danh sách đang hiển thị', 'Export the displayed list')}
      </p>
      {!list.length && (
        <p className="empty">
          {t('Không tìm thấy tài liệu. Thử xóa bộ lọc.', 'No results. Try clearing the filter.')}
        </p>
      )}
      {list.map((r) => (
        <Citation entry={r} key={r.id} item={id ? active : undefined} />
      ))}
    </Modal>
  )
}

export function Credits() {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const docs: Credit[] = [...diseases, ...credits]
  return (
    <Modal title={t('Dữ liệu và giấy phép', 'Credits and licenses')}>
      <div className="credits">
        <p>
          {disclaimer[lang]} {t('Cập nhật', 'Updated')} {updated}.
        </p>
        <p>
          {t(
            'Học tập cá nhân, phi thương mại. Không quảng cáo, không thu phí, không theo dõi người dùng. Giấy phép dữ liệu độc lập với mã MIT.',
            'Personal, noncommercial study. No ads, fees or user tracking. Data terms are separate from the MIT code license.',
          )}
        </p>
        <h3>{t('Phim, mô hình và ảnh đối chiếu', 'Scans, models and controls')}</h3>
        <div className="credit-index">
          {docs.map((x) => {
            const c = diseases.find((a) => a.id === x.id)
            const atlas = datasets.find((a) => a.id === x.id)
            const labels: Record<string, string> = {
              'hip-model': t('Mô hình háng 3D', '3D hip model'),
              'normal-ap': t('Chậu thẳng đối chiếu', 'Reference AP pelvis'),
              'normal-hip': t('Háng trái đối chiếu', 'Reference left hip'),
              'brain-t2': t('Mẫu não T2', 'T2 brain template'),
              'chest-pa': t('X-quang ngực PA · Đo tỷ số tim–lồng ngực', 'PA chest film · CTR practice'),
            }
            return (
              <details key={x.id} data-credit={x.id}>
                <summary>
                  <ChevronDown size={15} />
                  <span>
                    {c?.name[lang] ?? (atlas ? 'Atlas · ' + atlas.name[lang] : (labels[x.id] ?? x.id))}
                    <small>
                      {x.study} · {x.author.split('; ')[0]}
                      {x.author.includes('; ') ? t(' và cs.', ' et al.') : ''}
                    </small>
                  </span>
                  <span>{x.license}</span>
                </summary>
                <div>
                  <CreditDetails entry={x} />
                  {c && (
                    <p>
                      {c.accuracy[lang]} {t('Tham chiếu', 'Control')}:{' '}
                      {credits.find((a) => a.id === c.control)?.study}.
                      {c.modelCredit && ' 3D: ' + credits.find((a) => a.id === c.modelCredit)?.study + '.'}
                    </p>
                  )}
                </div>
              </details>
            )
          })}
        </div>
        <h3>{t('Hồ sơ bộ dữ liệu', 'Dataset records')}</h3>
        {refs
          .filter((r) => r.type === 'dataset')
          .map((r) => (
            <section key={r.id}>
              <h3>
                {r.id === 'icbm'
                  ? t('ICBM · Tài liệu gốc về hệ mẫu', 'ICBM · Upstream template documentation')
                  : datasets
                      .filter((d) => d.referenceId.includes(r.id))
                      .map((d) => 'Atlas · ' + d.name[lang])
                      .join(', ') || t('Ca minh họa', 'Teaching cases')}
              </h3>
              <p>
                {r.apa.split('https:')[0]}{' '}
                <a {...ext} href={r.url}>
                  {r.publisher}
                </a>{' '}
                ·{' '}
                <a {...ext} href={r.licenseUrl}>
                  {r.license}
                </a>
              </p>
              <p>
                {r.location} · {t('Truy cập', 'Accessed')} {r.accessed}
              </p>
              {r.id === 'icbm' && (
                <p>
                  {t(
                    'Giữ thông báo gốc. Tệp T1 và nhãn lấy từ bản CerebrA (CC0), T2 từ bản 2009a tách sọ (CC BY 4.0).',
                    'Original notice retained. T1 and labels from the CerebrA release (CC0); T2 from skull-stripped 2009a (CC BY 4.0).',
                  )}{' '}
                  <a {...ext} href={asset('MNI-COPYING.txt')}>
                    MNI COPYING · Louis Collins / McGill University
                  </a>
                </p>
              )}
              {r.id === 'effusions' && (
                <p>
                  {t(
                    'Zenodo và DataCite ghi CC BY 4.0; trường licence của dataset.json trong tệp nén ghi Apache 2.0. Bản này ghi công theo hồ sơ phát hành.',
                    'Zenodo and DataCite state CC BY 4.0. The archived dataset.json licence field says Apache 2.0. Attribution follows the public record.',
                  )}
                </p>
              )}
            </section>
          ))}
        <p>
          {t(
            'Sáu bộ CT/MRI: dựng bề mặt từ nhãn cùng chuỗi bằng marching cubes, làm mượt, giảm tam giác và nén meshopt. Hai X-quang: vị trí màu trên mô hình s0193 chỉ minh họa, không phải phân đoạn. Bản chuyển đổi ảnh Hellerhoff giữ CC BY-SA 4.0.',
            'Six CT/MRI volumes: marching cubes from same-study masks, smoothing, decimation and meshopt. The two radiograph examples use illustrative zones on model s0193, not segmentations. The adapted Hellerhoff radiograph remains CC BY-SA 4.0.',
          )}
        </p>
        <h3>{t('Thuật ngữ và tài liệu', 'Terminology and literature')}</h3>
        <p>
          <a {...ext} href={byId('ta2').url}>
            FIPAT · Terminologia Anatomica 2
          </a>{' '}
          ·{' '}
          <a {...ext} href={byId('yhn').url}>
            Trường Cao đẳng Y tế Hà Nội
          </a>
          .{' '}
          {t(
            'Các bài báo được diễn giải, không sao chép hình.',
            'Articles paraphrased, figures not reproduced.',
          )}
        </p>
        <h3>{t('Mã nguồn và thiết kế', 'Software and design')}</h3>
        <p>
          AnatoSlice · MIT. Cornerstone3D 5.29.8 · MIT. vtk.js 36.4.1 · BSD-3-Clause. React, Three.js, NiiVue,
          dicom-parser, Lucide. Inter &amp; IBM Plex Mono · SIL Open Font License.{' '}
          {import.meta.env.PROD && (
            <a {...ext} href={asset('third-party.txt')}>
              {t('Toàn văn giấy phép', 'Full license text')}
            </a>
          )}
        </p>
        <p>
          {t('Quy trình thiết kế có điều chỉnh từ', 'Design process adapted from')}{' '}
          <a {...ext} href="https://github.com/heydamir/unslop">
            unslop
          </a>{' '}
          · Damir Sokolovsky (@heydamir) ·{' '}
          <a {...ext} href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </a>
          .
        </p>
      </div>
    </Modal>
  )
}
