/** Export the additional per-field evidence and technical review index.
 * Does not infer medical facts or change check:refs, the viewer or atlas. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const json = async (name) => JSON.parse(await readFile(name + '.json', 'utf8'))
const dir = 'docs/head-neck/'
const [all, refs, proof, review, quiz, steps] = await Promise.all(
  [
    'src/data/structures',
    'src/data/references',
    'src/data/verification',
    dir + 'review',
    'src/data/quiz',
    'src/data/checklist',
  ].map(json),
)
const studies = ['head', 'face', 'cervical', 'brain', 'neck-mr']
const packs = new Map()
for (const id of studies) {
  const spec = await json('src/data/datasets/' + id)
  const manifest = JSON.parse(await readFile('public/' + spec.manifest, 'utf8'))
  packs.set(id, { spec, manifest })
}
const order = [
  ['skull', 'mandible', 'maxilla', 'frontal', 'maxsinus', 'upper', 'lower'],
  [
    'brain',
    'insula',
    'lateral',
    'third',
    'fourth',
    'caudate',
    'putamen',
    'pallidum',
    'thalamus',
    'stem',
    'cerebellum',
  ],
  ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'cord', 'disc'],
  ['hyoid', 'cartilage', 'larynx', 'trachea', 'thyroid', 'cca', 'ica', 'ijv'],
]
const titles = {
  location: 'Vị trí',
  relations: 'Liên quan',
  ct: 'CT, cửa sổ W/L (HU)',
  mri: 'MRI, tín hiệu',
  supply: 'Cấp máu hoặc dinh dưỡng',
  innervation: 'Thần kinh, theo phạm vi nêu',
  pathways: 'Đường dẫn truyền',
  nerveRelation: 'Liên quan thần kinh',
  pitfall: 'Bẫy khi đọc',
  derivation: 'Phương pháp',
  extent: 'Phạm vi mặt nạ',
  sampling: 'Lấy mẫu MRI',
}
const cells = all
  .filter((s) => s.headNeck)
  .sort((a, b) => studies.indexOf(a.dataset) - studies.indexOf(b.dataset) || a.id - b.id)
const key = (s) => s.dataset + ':' + s.labelId
const seen = new Map(cells.map((s) => [key(s), s]))
const concepts = (rows) => new Set(rows.map((s) => s.headNeck.concept))
const byConcept = (id) => cells.filter((s) => s.headNeck.concept === id)
const library = new Map(refs.map((r) => [r.id, r]))
const report = new Set()
const esc = (s) => String(s).replaceAll('|', '&#124;').replaceAll('\n', ' ')
function cite(ids) {
  assert.ok(ids.length)
  return [...new Set(ids)]
    .map((id) => {
      const entry = library.get(id)
      assert.ok(entry?.url && entry.apa && entry.location && proof[id]?.checked, id)
      assert.equal(entry.status, 'verified')
      report.add(id)
      return '[' + id + '](' + entry.url + ')'
    })
    .join(', ')
}
const axial = new Map(review.samples.filter((s) => s.concept && s.axis === 'Z').map((s) => [key(s), s]))
const native = new Map(review.samples.filter((s) => s.concept && s.axis === 'X').map((s) => [key(s), s]))
for (const name of new Set(review.samples.map((s) => s.image))) {
  assert.match(name, /^[a-z0-9-]+\.png$/)
  const png = await readFile(dir + 'samples/' + name)
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Invalid ' + name)
}
assert.equal(seen.size, 62)
assert.equal(seen.size, cells.length)
assert.equal(axial.size, cells.length)
assert.equal(native.size, 8)
assert.equal(review.expertConfirmed, false)
assert.deepEqual(concepts(cells), new Set(order.flat()))
assert.equal(order.flat().length, 35)
const list = (targets) => order.flat().filter((id) => targets.has(id))
const displayed = new Set(),
  practiced = new Set(),
  plates = []
for (const [id, { spec }] of packs) {
  for (const view of spec.projectionViews ?? []) {
    const names = (labels, set) =>
      labels.map((i) => {
        const s = seen.get(id + ':' + i)
        assert.ok(s)
        set.add(s.headNeck.concept)
        return s.vi
      })
    const labels = names(view.labels, displayed)
    const practice = names(view.practice, practiced)
    const guide = steps.filter((g) => g.dataset === id && g.projection === view.angle)
    assert.ok(guide.length > 0)
    plates.push({ dataset: id, angle: view.angle, labels, practice, steps: guide.map((g) => g.id) })
  }
}
assert.equal(displayed.size, 11)
assert.equal(practiced.size, 10)
let nFields = 0
const coverage = {
  sections: order.map((ids) => ({ name: byConcept(ids[0])[0].headNeck.section, concepts: ids })),
  concepts: list(concepts(cells)),
  instances: cells.length,
  CT: list(concepts(cells.filter((s) => packs.get(s.dataset).spec.modality === 'CT'))),
  MRI: list(concepts(cells.filter((s) => packs.get(s.dataset).spec.modality === 'MRI'))),
  DRR: list(displayed),
  DRRpractice: list(practiced),
  plates,
  sourceFields: 0,
  samples: axial.size,
  expertConfirmed: false,
}
const text = [
  '# AnatoSlice | Đầu, mặt và cổ: đối chiếu từng trường',
  '',
  'Danh mục gồm **35 loại cấu trúc, 62 mặt nạ** thuộc năm bộ ảnh. Mỗi dòng ghi rõ phạm vi nhãn trong gói, không lấy một mặt nạ của ca này để suy vị trí ở ca khác. CT có 24 loại, MRI có 18; 7 loại cùng xuất hiện trên hai phương thức. Hai bên và những lần lặp giữa các ca không tăng số loại.',
  '',
  'Chỉ dùng để học, không dùng chẩn đoán. Tất cả 62 mục có trạng thái kiểm tra tự động trong AnatoSlice, **chưa được chuyên gia xác nhận**. Việc hiệu chỉnh atlas gốc, nếu có, không phải bước xác nhận bản đóng gói. Các bờ nhỏ có thể lệch; không suy vị trí dây thần kinh sọ, tuyến yên hoặc ống tai trong.',
  '',
  '## Cách tra',
  '',
  '- **Mã**: dataset:labelId. Màu là màu hiển thị. Cột chuỗi có nhãn liệt kê phương thức mà gói thực sự cung cấp mặt nạ. Có mô tả CT hoặc MRI không có nghĩa là có mặt nạ cho cả hai.',
  '- **Vị trí**: X/Y/Z cục bộ, đếm từ 0 theo RAS+. Khi giao diện đánh số từ 1, cộng 1. Bảng [lát đối chiếu](review-matrix.md) dẫn đến từng cặp ảnh gốc và đường viền.',
  '- **Bằng chứng**: mỗi mã nguồn trỏ thẳng đến giấy tờ, bài nghiên cứu hoặc bộ dữ liệu. Tra cuối tệp theo mã để xem APA, mục/hình/bảng thực tế và biên nhận kiểm tra định danh. Cửa sổ W/L là cài đặt hiển thị, không phải trị số HU bình thường của một cơ quan.',
  '- **Phạm vi**: phân biệt mạch vùng với mạch từng mô, liên quan với chi phối, bó dẫn truyền với dây ngoại biên. Không suy chi phối của xương từ chi phối của khớp, hoặc của sụn từ cơ kế cận.',
  '',
  '## Chưa có hoặc không áp dụng',
  '',
  '- **Chưa có nhãn**: tĩnh mạch cảnh trong trái, từng răng, các thùy đại não nguyên khối ngoài thùy đảo, dây thần kinh sọ, tuyến yên, ống tai trong; C1 và cung sau riêng trên MRI cổ. Nhãn khí không phải nhãn toàn bộ thành thanh quản.',
  '- **[CẦN NGUỒN]**: chi phối thần kinh riêng của thành tĩnh mạch cảnh trong người. Không điền trường này bằng đường đi của dây X hay kết quả trên động vật. Chỉ giữ trường liên quan và bằng chứng về vi mạch thành mạch.',
  '- **Không áp dụng**: chi phối ngoại biên của lòng não thất hoặc cột khí. Dữ liệu đi kèm nói về đám rối mạch mạc, vùng hoặc mô xung quanh, không gán mạch hay dây thần kinh cho dịch và khí.',
  '- **Không có cặp đồng đăng ký**: không so CT và MRI như cùng một người. T1 2009c và T2 2009a là hai mẫu trung bình khác nhau. Không dùng T2 làm bằng chứng của một mặt nạ gốc T2.',
  '',
]
const reviewRows = [
  '# AnatoSlice | Lát đối chiếu đầu, mặt và cổ',
  '',
  '62 mặt nạ thuộc 35 loại, chưa có xác nhận của người duyệt. Mỗi liên kết mở một tấm gồm các cặp ảnh: bên trái là ảnh không phủ, bên phải là cùng lát có viền màu. Tìm theo mã phía trên cặp ảnh. Một số tấm có cả nhãn cũ ngoài danh mục.',
  '',
  'Muốn tìm nhanh trong ứng dụng, mở [số lát hiển thị trên thanh cuộn](vi-tri-lat.md). Dùng bảng dưới đây cho tọa độ kỹ thuật.',
  '',
  'Chỉ số bắt đầu từ 0. Z là lát ngang; X là lát dọc. MRI cổ có thêm một lát dọc gốc cho từng mặt nạ. Số pixel là diện tích đếm trên lát Z trước khi đổi kích thước, không dùng để đo trên bệnh nhân.',
  '',
  'Kiểm tra bên phải/trái, vị trí trong chuỗi, viền, chồng lấp và vùng bị cắt. Mở thêm các lát liền kề trong ứng dụng nếu còn nghi ngờ. Đây là đối chiếu kỹ thuật, không phải kết luận y khoa.',
  '',
  '| Mã | Tên | Chuỗi | X, Y, Z | Lát ngang | Pixel | Lát dọc gốc | Dữ liệu |',
  '| --- | --- | --- | --- | --- | ---: | --- | --- |',
]
for (const group of order) {
  const section = byConcept(group[0])[0].headNeck.section
  text.push('## ' + section + ' (' + group.length + ')', '')
  for (const concept of group) {
    const members = byConcept(concept)
    const info = members[0].headNeck
    text.push(
      '### ' + info.name.vi + ' / ' + info.name.en,
      '',
      '| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |',
      '| --- | --- | --- | --- | --- |',
    )
    const fields = new Map()
    for (const s of members) {
      const record = axial.get(key(s))
      const sagittal = native.get(key(s))
      const { manifest } = packs.get(s.dataset)
      const voxel = manifest.objects.find((x) => x.id === s.labelId)
      assert.equal(s.headNeck.section, section)
      assert.equal(s.id, s.labelId)
      assert.equal(s.verification, 'automatic')
      assert.equal(s.headNeck.check.expertConfirmed, false)
      assert.equal(record.concept, concept)
      assert.deepEqual(record.point, voxel.point)
      assert.equal(record.point[2], s.headNeck.check.index)
      assert.ok(record.pixels > 0)
      if (sagittal) assert.ok(sagittal.pixels > 0 && sagittal.point[0] % 3 === 0)
      assert.deepEqual(
        quiz.find((q) => q.dataset === s.dataset && q.answer === s.labelId)?.referenceId,
        s.referenceIds,
      )
      cite(s.referenceIds)
      const source = cite([s.origin.sourceId])
      const tags = [
        s.origin.coverage === 'partial' ? 'Một phần' : s.origin.coverage === 'grouped' ? 'Gộp' : '',
        s.origin.originalMask === false ? 'tạo thêm từ cùng CT' : '',
        source,
      ].filter(Boolean)
      text.push(
        '| ' +
          [key(s), s.vi + ' / ' + s.latin + ' / ' + s.en, s.modalities.join(', '), s.color, tags.join(' · ')]
            .map(esc)
            .join(' | ') +
          ' |',
      )
      const link = (x) => '[' + x.axis + '=' + x.point[x.axis === 'Z' ? 2 : 0] + '](samples/' + x.image + ')'
      reviewRows.push(
        '| ' +
          [
            key(s),
            s.vi,
            record.series,
            record.point.join(', '),
            link(record),
            record.pixels,
            sagittal ? link(sagittal) : '',
            source,
          ]
            .map(esc)
            .join(' | ') +
          ' |',
      )
      for (const [field, value] of Object.entries(s.headNeck.fields)) {
        assert.ok(titles[field] && value.vi && value.en)
        assert.ok(value.referenceIds.every((id) => s.referenceIds.includes(id)))
        nFields++
        const code = JSON.stringify([field, value.vi, value.referenceIds])
        if (!fields.has(code)) fields.set(code, { title: titles[field], value, applies: [] })
        fields.get(code).applies.push(key(s))
      }
    }
    text.push('')
    for (const { title, value, applies } of fields.values()) {
      const subset = applies.length === members.length ? '' : ' (' + applies.join(', ') + ')'
      text.push(
        '- **' +
          title +
          subset +
          '**: ' +
          value.vi.replace(/\.$/, '') +
          ' (' +
          cite(value.referenceIds) +
          ').',
      )
    }
    if (concept === 'ijv') text.push('- **Chi phối thành mạch**: [CẦN NGUỒN].')
    text.push('')
  }
}
coverage.sourceFields = nFields
text.push(
  '## X-quang mô phỏng theo góc',
  '',
  'Chỉ những mốc có trong danh sách sau mới hiện trên DRR. Chấm theo tia chiếu giao nhãn đích, không giả định duy nhất một cấu trúc trên tia. 11 loại có thể hiện, 10 loại dùng để hỏi. Xoang trán chỉ dùng minh họa (' +
    cite(['drr', 'ts2']) +
    ').',
  '',
)
for (const p of plates) {
  text.push(
    '### ' + packs.get(p.dataset).spec.name.vi + ' · ' + p.angle + '°',
    '',
    '- **Mốc chiếu mô phỏng**: ' + p.labels.join('; ') + '.',
    '- **Dùng để hỏi**: ' + p.practice.join('; ') + '.',
  )
  for (const step of steps.filter((g) => g.dataset === p.dataset && g.projection === p.angle)) {
    text.push(
      '- **' +
        step.title.vi +
        '**: ' +
        step.instruction.vi.replace(/\.$/, '') +
        ' (' +
        cite(step.referenceId) +
        ').',
    )
  }
  text.push('')
}
for (const [id, { spec }] of packs) {
  for (const record of [
    spec,
    ...(spec.planes ?? []),
    ...(spec.landmarks ?? []),
    ...steps.filter((s) => s.dataset === id),
  ]) {
    if (record.referenceId) cite(record.referenceId)
  }
}
const additional = refs.filter((r) => r.id.startsWith('hn-'))
assert.ok(additional.every((r) => report.has(r.id)))
text.push(
  '## Tra cứu mã nguồn và vị trí trong tài liệu',
  '',
  'Mã bắt đầu bằng hn- là tài liệu bổ sung (' +
    additional.length +
    ' mục). Mã khác đã dùng ở bản gốc. Vị trí của mẫu CT bổ sung được ghi theo s0152 và s1107 trong bộ v2.0.1 bên cạnh vị trí tham chiếu cũ. Chỉ cung cấp số trang khi có trong dữ liệu đã kiểm tra.',
  '',
)
for (const id of [...report].sort()) {
  const ref = library.get(id)
  const log = proof[id]
  const receipt = []
  if (ref.doi) {
    assert.ok(log.crossref?.status === 200 || (log.crossref?.status === 404 && log.datacite?.status === 200))
    receipt.push('[Crossref ' + log.crossref.status + '](' + log.crossref.url + ')')
    if (log.datacite) receipt.push('[DataCite ' + log.datacite.status + '](' + log.datacite.url + ')')
  }
  if (ref.pmid) {
    assert.equal(String(log.pubmed?.pmid), String(ref.pmid))
    receipt.push('[PMID ' + ref.pmid + ', E-utilities](' + log.pubmed.url + ')')
  }
  const loc =
    id === 'ts2' ? 'HN: s0152, s1107, s0021 · ct.nii.gz và segmentations/; ' + ref.location : ref.location
  text.push(
    '### ' + id,
    '',
    ref.apa,
    '',
    '- **Đối chiếu**: [' + loc.replaceAll('[', '(').replaceAll(']', ')') + '](' + ref.url + ').',
    '- **Kiểm tra**: ' +
      log.checked.slice(0, 10) +
      ' UTC' +
      (receipt.length ? ' · ' + receipt.join(' · ') : ' · kiểm tra tài liệu trực tuyến') +
      '.',
    '',
  )
}
reviewRows.push(
  '',
  'Tra tên Latin, phân nhóm, cách nhận biết và vị trí trong tài liệu ở [bảng theo trường](fields.md). Xem ghi công và quyền dùng hình tại [CREDITS](../../CREDITS.md).',
  '',
)
// The viewer slider uses one-based positions. The PNG captions use the
// zero-based RAS grid. Keep separate links for the MRI acquisition planes.
const positions = [
  '# AnatoSlice | Tra nhanh số lát trên màn hình',
  '',
  'Chọn đúng bộ ảnh và chuỗi trong **Giải phẫu**. Các số có dạng **vị trí / tổng số vị trí** như trên thanh cuộn, bắt đầu từ 1. Không cộng thêm 1. Dùng mặt cắt chuẩn, không nghiêng.',
  '',
  '1. Chọn cấu trúc, mở **Nguồn nhãn và sai số** rồi bấm **Mẫu đối chiếu kỹ thuật** để về lát ngang. Hoặc chọn **Ngang** và cuộn đến số ghi trong bảng.',
  '2. Bấm số lát ở bảng này để mở ảnh đối chiếu. Tìm mã trên tấm ảnh, so bên trái không phủ với bên phải có đường viền. Số Z hoặc X in trên ảnh bắt đầu từ 0, nhỏ hơn số trên thanh cuộn một đơn vị.',
  '3. Xem thêm các lát liền trước và liền sau, nhất là nơi mạch nhỏ hoặc ranh giới sát răng. Với MRI cổ, chọn **Dọc** và ưu tiên cột lát gốc. Không dùng hình chiếu X-quang để suy vị trí theo chiều sâu.',
  '',
  'Các liên kết chỉ dẫn tới 62 mặt nạ của 35 loại đã chọn. Nhãn tự động chưa được chuyên gia xác nhận. Chỉ dùng để học, không dùng chẩn đoán.',
  '',
]
for (const [id, { spec, manifest }] of packs) {
  const rows = cells.filter((s) => s.dataset === id)
  const sagittal = id === 'neck-mr'
  const series = axial.get(key(rows[0])).series
  const position = (entry, axis) => {
    const i = axis === 'X' ? 0 : 2
    const n = entry.point[i]
    assert.equal(entry.axis, axis)
    assert.ok(Number.isInteger(n) && n >= 0 && n < manifest.dims[i])
    assert.equal(entry.series, series)
    return '[' + (n + 1) + ' / ' + manifest.dims[i] + '](samples/' + entry.image + ')'
  }
  positions.push(
    '## ' + spec.name.vi + ' · ' + (series === 'CT' ? 'CT' : 'MRI ' + series),
    '',
    'Bộ ' +
      id +
      ', ' +
      manifest.study +
      ' · ' +
      rows.length +
      ' mã. Dữ liệu: ' +
      cite([rows[0].origin.sourceId]) +
      '.',
    '',
  )
  if (sagittal)
    positions.push(
      'Chỉ 13 trong 37 vị trí dọc tương ứng tâm lát gốc. Các lát ngang là ảnh tái tạo. Lát dọc gốc trong bảng có thể khác vị trí chọn mặc định của cấu trúc.',
      '',
    )
  positions.push(
    '| Mã trên ảnh | Cấu trúc | Ngang |' + (sagittal ? ' Dọc gốc |' : ''),
    '| --- | --- | ---: |' + (sagittal ? ' ---: |' : ''),
  )
  for (const s of rows) {
    const fields = [id + ' #' + String(s.labelId).padStart(2, '0'), s.vi, position(axial.get(key(s)), 'Z')]
    if (sagittal) fields.push(position(native.get(key(s)), 'X'))
    positions.push('| ' + fields.map(esc).join(' | ') + ' |')
  }
  positions.push('')
}
positions.push(
  'Tra [tọa độ kỹ thuật](review-matrix.md), [nguồn cho từng trường](fields.md) và [quyền dùng ảnh](../../CREDITS.md). Các cặp ảnh giúp đối chiếu, không thay thế bước kiểm tra của con người.',
  '',
)
for (const [file, value] of [
  ['fields.md', text.join('\n')],
  ['review-matrix.md', reviewRows.join('\n')],
  ['vi-tri-lat.md', positions.join('\n')],
  ['coverage.json', JSON.stringify(coverage, null, 2) + '\n'],
]) {
  if (process.argv.includes('--check')) {
    assert.equal((await readFile(dir + file, 'utf8')) === value, true, 'Regenerate ' + file)
  } else await writeFile(dir + file, value)
}
console.log(
  'HN index:',
  seen.size,
  'masks;',
  coverage.concepts.length,
  'concepts;',
  nFields,
  'field instances;',
  report.size,
  'sources;',
  additional.length,
  'new.',
)
