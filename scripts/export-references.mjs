/** Regenerate the field-level index from the same records, numbers and
 * serializers used by the shipped application. Run only after check:refs. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { runnerImport } from 'vite'
import assert from 'node:assert/strict'
const { module: api } = await runnerImport('./src/lib/references.ts', { configFile: false })
const { refs, byId, refNumber, bibtex, ris } = api
const json = (name) => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const receipts = json('verification')
const studies = readdirSync('src/data/datasets')
  .filter((x) => x.endsWith('.json'))
  .map((f) => json('datasets/' + f.slice(0, -5)))
  .sort((a, b) => Number(b.id === 'thorax') - Number(a.id === 'thorax') || a.id.localeCompare(b.id))
const structures = json('structures').concat(studies.flatMap((d) => d.items || []))
const quiz = json('quiz'),
  checklist = json('checklist'),
  pathology = json('pathology')
const label = (d) => d.modality + ' ' + d.name.vi
const url = (path) => path.replaceAll('(', '%28').replaceAll(')', '%29')
const link = (name, href) => '[' + name + '](' + url(href) + ')'
const citation = (id) => link(refNumber(id), byId(id).url)
const cite = (ids) => [...new Set(ids.filter(Boolean))].map(citation).join(', ')
const rows = []
const line = (s) => rows.push(s, '')
const table = (headers, data) => {
  const row = (values) => {
    assert.equal(values.length, headers.length)
    for (const a of values)
      assert.ok(a !== undefined && a !== null && String(a).trim(), 'Empty column: ' + values.join())
    rows.push(
      '| ' + values.map((x) => String(x).replaceAll('|', '&#124;').replaceAll('\n', ' ')).join(' | ') + ' |',
    )
  }
  row(headers)
  row(headers.map(() => '---'))
  for (const item of data) row(item)
  rows.push('')
}
const date = refs
  .map((r) => r.accessed)
  .sort()
  .at(-1)
  .split('-')
  .reverse()
  .join('/')
line('# AnatoSlice | Tra cứu theo nội dung và tài liệu')
line(
  'Cập nhật ' +
    date +
    '. Số trích dẫn trùng với [thư viện của ứng dụng](https://imnguy06.github.io/anatoslice/). Mở số để xem bản gốc, hoặc tra vị trí trong [danh mục ' +
    refs.length +
    ' tài liệu](#danh-mục-tài-liệu). Có thể tải [BibTeX](qa/anatoslice.bib) và [RIS](qa/anatoslice.ris). Đối chiếu thư mục không phải thẩm định lâm sàng.',
)
line(
  '[Bệnh học](#nguồn-cho-từng-bệnh) · [Trình tự đọc bệnh học](#trình-tự-đọc-bệnh-học) · [Giải phẫu và trắc nghiệm](#giải-phẫu-và-trắc-nghiệm) · [Mặt cắt](#mặt-cắt-và-mốc-bề-mặt) · [Bước đọc giải phẫu](#trình-tự-đọc-giải-phẫu) · [Đo](#đo-lường) · [Cửa sổ](#cửa-sổ-và-kỹ-thuật) · [Ảnh và giấy phép](#ghi-công-từng-đầu-vào)',
)
line('## Nguồn cho từng bệnh')
line(
  'Tên bệnh dùng bảng thuật ngữ Việt, Anh và Latin: ' +
    cite(['icd-vn', 'icd-la']) +
    '. Các cột lấy từ từng trường của [hồ sơ ca](../src/data/pathology.json). “Khác ca” chỉ một bệnh sử riêng, không phải dữ kiện của người có phim. “Theo nhóm” không mô tả một người cụ thể. Nguồn ảnh không thay cho y văn.',
)
table(
  ['Bệnh', 'Ảnh', 'Bệnh sử', 'Dấu hiệu', 'Vị trí', 'Phân biệt', 'Bẫy', 'Phân loại'],
  pathology.map((c) => [
    c.name.vi,
    cite([c.sourceId, c.additionalSource]),
    { separate: 'Khác ca', cohort: 'Theo nhóm', same: 'Cùng ảnh' }[c.historyType] +
      ': ' +
      cite(c.history.referenceId),
    ...['signs', 'location', 'differential', 'pitfalls', 'classification'].map((k) => cite(c[k].referenceId)),
  ]),
)
line('### Bài tập CT trong tab Giải phẫu')
line(
  'Ba bài sau dùng lại CT của ba bệnh trong danh mục chứ không phải ba bệnh mới. Bệnh sử và CT thuộc các nguồn khác nhau.',
)
table(
  ['Bài tập', 'Nguồn cho bài tập, ảnh, bệnh sử và đáp án'],
  json('cases').map((c) => [c.name.vi, cite(c.referenceId)]),
)
line('## Trình tự đọc bệnh học')
line(
  'Mỗi bước dùng nguồn riêng trong [bảng kiểm](../src/data/pathology-checklists.json). Thứ tự do ứng dụng sắp xếp cho mục đích học, không phải phác đồ.',
)
for (const c of json('pathology-checklists')) {
  line('### ' + c.vi)
  table(
    ['Bước', 'Điểm cần quan sát', 'Tài liệu'],
    c.steps.map((s, i) => [i + 1, s.vi, cite(s.referenceId)]),
  )
}
line('## Giải phẫu và trắc nghiệm')
line(
  'Có ' +
    structures.length +
    ' nhãn theo bộ ảnh và ' +
    quiz.length +
    ' [câu nhận diện](../src/data/quiz.json). Mã TA2 là mã thuật ngữ, không phải số trang. Với [giáo trình Cấu tạo và chức năng của cơ thể](' +
    byId('yhn').url +
    '), trang trình xem bằng trang in cộng bốn. Nguồn khác dùng số liên kết riêng. Phải và trái chỉ bên cơ thể, không phải bên màn hình.',
)
line(
  'Cột cuối dẫn tới các nguồn của tên gọi, mô tả, lưu ý trên phim và câu hỏi. Các dòng “Dấu hiệu cần nhìn” lấy từ lưu ý của cấu trúc hiện diện hoặc từ bước đọc có điểm neo trong lát. Mục “một phần” không đại diện toàn bộ cấu trúc. [Xem dữ liệu nhãn và phương pháp](../src/data/structures.json).',
)
for (const d of studies) {
  line('### ' + label(d))
  const list = structures.filter((x) => x.dataset === d.id).sort((a, b) => a.id - b.id)
  table(
    ['Mã nhãn · câu', 'Cấu trúc', 'Latin · English', 'TA2', 'Tiếng Việt', 'Nhãn gốc', 'Tài liệu'],
    list.map((s) => {
      const q = quiz.find((x) => x.dataset === d.id && x.answer === s.id)
      const page = s.page
        ? link('Tr. ' + s.page, byId('yhn').url.replace('page1.html', 'page' + (s.page + 4) + '.html'))
        : citation(s.referenceId.find((id) => id === 'hippocampus-vi') ?? s.referenceId[0])
      const term =
        s.part && s.ta ? link('Phần ' + s.part + ' · ' + s.ta, byId('ta2').parts[s.part - 2]) : 'Không gán mã'
      const kind =
        s.origin.coverage === 'partial' ? ' · một phần' : s.origin.coverage === 'grouped' ? ' · gộp' : ''
      return [
        s.labelId + (q ? ' · ' + q.id : ''),
        s.vi,
        s.latin + ' · ' + s.en,
        term,
        page,
        citation(s.origin.sourceId) + ' · ' + s.origin.mask.join(' + ') + kind,
        cite([...s.referenceId, ...(q?.referenceId || [])]),
      ]
    }),
  )
}
line('## Mặt cắt và mốc bề mặt')
line(
  'Tọa độ là chỉ số voxel RAS+ sau cắt vùng, bắt đầu từ 0. Hai góc là thông số U/V của AnatoSlice, được chọn cho đúng bộ ảnh, không phải góc chuẩn áp cho người bệnh khác. Mốc khoảng liên sườn không được gán một loại mô.',
)
const axes = { axial: 'Ngang', sagittal: 'Dọc', coronal: 'Trán' }
table(
  ['Bộ ảnh', 'Mặt cắt hoặc mốc', 'X, Y, Z', 'Trục · U/V', 'Tài liệu'],
  studies.flatMap((d) =>
    [...(d.planes || []), ...(d.landmarks || [])].map((p) => [
      link(label(d), '../src/data/datasets/' + d.id + '.json'),
      p.vi + (p.approximate ? ' · xấp xỉ' : ''),
      p.point.join(', '),
      p.axis ? axes[p.axis] + ' · ' + p.tilt.join('° / ') + '°' : 'Mốc 3D · ước lượng',
      cite(p.referenceId),
    ]),
  ),
)
line('## Trình tự đọc giải phẫu')
line(
  'Danh sách lấy từ [bảng kiểm](../src/data/checklist.json). Các bước xem hình chiếu CT không thay cho đọc một phim X-quang thu nhận thực tế.',
)
table(
  ['Vùng', 'Mục', 'Điểm cần xem', 'Mục hoặc trang tra cứu', 'Tài liệu'],
  checklist.map((c) => [
    label(studies.find((d) => d.id === c.dataset)),
    c.title.vi,
    c.instruction.vi,
    c.section,
    cite(c.referenceId),
  ]),
)
line('## Đo lường')
line(
  'Phép đo do người học đặt mốc. Không suy diễn kết luận lâm sàng từ số đo hay dùng tham chiếu ngoài điều kiện ghi trong tài liệu.',
)
table(
  ['Bài tập', 'Điều kiện áp dụng và giới hạn', 'Tài liệu'],
  json('measurements').map((m) => [m.title.vi, m.vi, cite(m.referenceId)]),
)
line('## Cửa sổ và kỹ thuật')
line(
  'Các cặp độ rộng và mức là ví dụ [cửa sổ CT](../src/data/presets.json), không phải ngưỡng chẩn đoán. MRI dùng cường độ của từng chuỗi, không phải HU.',
)
table(
  ['Cửa sổ CT', 'Độ rộng (W)', 'Mức (L)', 'Tài liệu'],
  json('presets').map((s) => [s.vi, s.width, s.level, cite(s.referenceId)]),
)
table(
  ['Ghi chú', 'Tài liệu'],
  json('imaging').map((m) => [m.title.vi, cite(m.referenceId)]),
)
line('## Ghi công từng đầu vào')
line(
  'Mỗi dòng ghi tác giả, mã bộ ảnh, thay đổi và giấy phép phái sinh. Đọc thêm [NOTICE](../NOTICE.md) về trường hợp Dataset315, phim Hellerhoff và [thông báo MNI](../public/MNI-COPYING.txt). Các sơ đồ là hình sinh từ mặt nạ, không trích hình từ bài báo.',
)
table(
  ['Mã', 'Tác giả, mã ca và nguồn', 'Giấy phép', 'Truy cập', 'Chỉnh sửa'],
  [...json('attribution'), ...pathology].map((a) => [
    a.id,
    a.author + ' · ' + link(a.study, a.source) + ' · ' + cite([a.sourceId, a.additionalSource]),
    link(a.derivativeLicense, a.licenseUrl),
    a.accessed,
    a.changes.vi,
  ]),
)
line('## Danh mục tài liệu')
const items = Object.values(receipts)
line(
  'Trong [biên nhận lưu theo mã](../src/data/verification.json) có ' +
    items.filter((r) => r.doi).length +
    ' DOI (' +
    items.filter((r) => r.crossref?.status === 200).length +
    ' khớp trực tiếp với Crossref; ' +
    items.filter((r) => r.datacite && r.crossref?.status === 404).length +
    ' khớp DataCite sau khi Crossref trả 404) và ' +
    items.filter((r) => r.pubmed).length +
    ' PMID qua PubMed E-utilities. Một bài có thể có cả hai mã. Xem [phản hồi theo định danh](qa/online-identifiers.json). Các tài liệu không có định danh dùng bản ghi trang, không tự cấp mã hay số trang.',
)
const sections = new Map([
  [1, 'Nền tảng CT, thuật ngữ và ca ngực'],
  [16, 'Atlas, MRI, bụng chậu và hình chiếu'],
  [28, 'DICOM và NIfTI'],
  [38, 'Tim, hải mã, ngực và bụng'],
  [48, 'Thần kinh và khớp háng'],
  [61, 'Dữ liệu, bảng thuật ngữ và phim đối chiếu'],
  [71, 'Giải phẫu trực tiếp trên phim'],
])
let chunk = []
const flush = () => {
  if (chunk.length) table(['Số', 'Trích dẫn từ thư viện', 'Vị trí tra cứu, giấy phép và định danh'], chunk)
  chunk = []
}
for (const [i, r] of refs.entries()) {
  const n = i + 1
  if (sections.has(n)) {
    flush()
    line('### ' + sections.get(n))
  }
  const apa = r.apa.replace(/https?:\/\/\S+$/, '').trim()
  const ids = [r.location, link('Bản gốc', r.url)]
  if (r.doi) ids.push(link('DOI ' + r.doi, 'https://doi.org/' + r.doi))
  if (r.pmid) ids.push(link('PMID ' + r.pmid, 'https://pubmed.ncbi.nlm.nih.gov/' + r.pmid + '/'))
  if (r.licenseUrl && r.license) ids.push(link(r.license, r.licenseUrl))
  ids.push('Truy cập ' + r.accessed)
  chunk.push([n, apa, ids.join(' · ')])
}
flush()
const exports = {
  'SOURCES.md': rows.join('\n'),
  'qa/anatoslice.bib': bibtex(refs),
  'qa/anatoslice.ris': ris(refs)
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+$/gm, ''),
}
for (const [name, body] of Object.entries(exports)) {
  const path = 'docs/' + name
  assert.ok(!body.includes('[CẦN NGUỒN]') && !body.includes('undefined'), path)
  if (process.argv.includes('--check'))
    assert.equal(body === readFileSync(path, 'utf8'), true, 'Run npm run docs:refs to refresh ' + path)
  else writeFileSync(path, body)
  console.log(path, Buffer.byteLength(body), 'bytes,', refs.length, 'references')
}
