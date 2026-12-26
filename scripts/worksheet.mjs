/** A deterministic faculty copy built from the same typed index as the UI.
 * Vite resolves the dataset glob in memory. It does not bind an HTTP port. */
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const root =
  process.argv.find((arg) => arg.startsWith('https://')) ?? 'https://imnguy06.github.io/anatoslice/'
assert.ok(root.endsWith('/') && !/[?#]/.test(root))
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
})
try {
  const { entries, sections, sourceLinks, reviewChoices } = await server.ssrLoadModule('/src/lib/faculty.ts')
  const { structuresFor, axNames, updated } = await server.ssrLoadModule('/src/lib/catalog.ts')
  const { refs, byId } = await server.ssrLoadModule('/src/lib/references.ts')
  const lines = []
  const p = (...text) => lines.push(...text, '')
  const heading = (n) => String(n).padStart(3, '0')
  const cache = new Map()
  async function load(path) {
    if (!cache.has(path)) cache.set(path, JSON.parse(await readFile('public/' + path, 'utf8')))
    return cache.get(path)
  }
  p('# AnatoSlice | Phiếu rà soát chuyên môn')
  p(
    'Bản nội dung ' +
      updated +
      ' · ' +
      entries.length +
      ' mục · ' +
      refs.length +
      ' tài liệu. [Mở trình xem](' +
      root +
      ') hoặc [bắt đầu rà soát](' +
      root +
      '#review).',
  )
  p(
    '**Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Đây là phiếu trống, chưa thể hiện ý kiến của giảng viên. Các phép kiểm tự động không thay thế thẩm định giải phẫu hoặc lâm sàng.',
  )
  p('## Cách rà soát')
  p(
    '1. Bấm tên mục để mở mô hình và ảnh đúng mốc. Kiểm tra hướng phải/trái theo ký hiệu R/L, di chuyển vài lát hai bên, thử MPR. Nút **Về mốc** khôi phục vị trí và thiết lập của mục.',
    '2. So tên Việt, Anh, Latin với trang in và mã TA2. Khi TA2 chỉ có thuật ngữ gốc, phần chỉ bên được bổ sung theo nhãn ảnh. Đánh giá riêng ranh giới mask, mô tả, hướng dẫn đọc và phạm vi mà từng tài liệu thực sự hỗ trợ.',
    '3. Trong trình xem, chọn **Đạt** hoặc **Cần sửa**, ghi vị trí, đề xuất và tài liệu đối chiếu. Dùng **Chưa duyệt** cạnh nút Về mốc để bỏ qua các mục đã làm. Có thể điền trực tiếp vào bản sao tệp này nếu không dùng trình xem.',
    '4. Chọn **Xuất nhận xét** để lấy một bản Markdown có tất cả trạng thái và liên kết. Trình duyệt lưu nhận xét cục bộ, không gửi cho bất kỳ ai. Xuất trước khi đổi thiết bị hoặc xóa dữ liệu trang. Không ghi thông tin nhận dạng bệnh nhân.',
  )
  const site = new URL(root)
  const owner = site.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)?.[1]
  const project = site.pathname.match(/^\/([a-zA-Z0-9_.-]+)\/$/)?.[1]
  if (owner && project)
    p(
      '[Xem 18 ảnh đối chiếu mô hình và mặt cắt](https://github.com/' +
        owner +
        '/' +
        project +
        '/blob/main/docs/ALIGNMENT.md). Mỗi bộ ảnh có ba hướng và số lát để kiểm tra hình học, không phải kết quả duyệt y khoa.',
    )
  p('Người rà soát: ____________________ · Chuyên môn: ____________________ · Ngày: __________')
  p('## Chỉ mục')
  p(
    '| Mục | Nhóm | Số lượng |',
    '| --- | --- | ---: |',
    ...sections.map(
      (s) =>
        '| ' +
        heading(s.start + 1) +
        '–' +
        heading(s.start + s.list.length) +
        ' | ' +
        s.label.vi +
        ' | ' +
        s.list.length +
        ' |',
    ),
  )
  p(
    'Chỉ số lát dưới đây bắt đầu từ 1 như thanh cuộn. Tọa độ điểm lấy từ manifest sau chuẩn hóa RAS, không phải tọa độ DICOM gốc. Với hình chiếu DRR, kiểm tra góc và đường viền thay vì gán độ sâu cho một pixel.',
  )
  p(
    'Bệnh sử là ví dụ từ bài báo, không phải bệnh sử của người có phim CT. Hai CT trong mỗi ca là hai người khác nhau; cuộn theo tỉ lệ trường nhìn không phải đăng ký giải phẫu. MRI não là mẫu trung bình của [MNI](' +
      byId('icbm').url +
      '), nhãn [CerebrA](' +
      byId('cerebra').url +
      '). X-quang là [hình chiếu mô phỏng](' +
      byId('drr-chest').url +
      ').',
  )
  let number = 0
  for (const group of sections) {
    p('## ' + group.label.vi)
    if (group.list[0].question)
      p(
        'Câu hỏi nhận diện: “Đây là cấu trúc nào?” Xác định cấu trúc có viền màu trên lát cắt. Kiểm tra đáp án, độ phân biệt giữa bốn lựa chọn và giải thích. Các lựa chọn được đảo thứ tự ở chế độ học.',
      )
    for (const e of group.list) {
      const { dataset: d, item, question, step, lesson, preset, note } = e
      const m = await load(lesson?.manifest ?? d.manifest)
      const at = m.objects.find((o) => o.id === e.anchor)
      assert.ok(at, e.key)
      const axis = e.axis ?? 'axial'
      const dim = { axial: 2, coronal: 1, sagittal: 0 }[axis]
      const view =
        e.projection !== undefined
          ? 'DRR ' + e.projection + '°'
          : (e.compare ? 'T1 / T2' : d.modality === 'MRI' ? (e.window ?? d.defaultPreset) : 'CT') +
            ' · ' +
            axNames[axis].vi +
            ' · lát ' +
            (at.point[dim] + 1) +
            '/' +
            m.dims[dim]
      const target = structuresFor(d.id).find((s) => s.id === e.anchor)
      const position = m.study + ' · ' + view + ' · ' + (lesson?.label.vi ?? target.vi)
      p('### ' + heading(++number) + ' · [' + e.title.vi + '](' + root + '#review/' + e.key + ')')
      const detail = ['- **Mốc**: ' + position + '.']
      if (question) {
        const ids = reviewChoices(question)
        const options = ids.map((id, i) => 'ABCD'[i] + '. ' + structuresFor(d.id).find((s) => s.id === id).vi)
        detail.push(
          '- **Lựa chọn**: ' + options.join(' · ') + '.',
          '- **Đáp án**: ' +
            'ABCD'[ids.indexOf(item.id)] +
            '. ' +
            item.vi +
            ' (' +
            item.en +
            '). ' +
            item.description.vi,
          '- **Giải thích tiếng Anh**: ' + item.description.en,
        )
      } else if (item) {
        detail.push(
          '- **Tên**: ' + item.vi + ' · ' + item.en + ' · ' + item.latin + '.',
          '- **Giải phẫu**: ' + item.description.vi + ' / ' + item.description.en,
          '- **Khi đọc phim**: ' + item.clinical.vi + ' / ' + item.clinical.en,
        )
      } else if (lesson) {
        detail.push(
          '- **Bệnh cảnh riêng từ y văn**: ' +
            lesson.history.vi +
            ' / ' +
            lesson.history.en +
            ' [Báo cáo ca](' +
            byId(lesson.referenceId[2]).url +
            ').',
          '- **Đề bài**: ' + lesson.task.vi + ' / ' + lesson.task.en,
          '- **Nhãn thực hành**: ' + lesson.label.vi + ' / ' + lesson.label.en + '.',
          '- **Giải thích**: ' + lesson.explanation.vi + ' / ' + lesson.explanation.en,
          '- **Phim tham chiếu khác người**: ' + (await load(d.manifest)).study + '.',
        )
      } else if (step) {
        detail.push(
          '- **Thao tác**: ' + step.instruction.vi + ' / ' + step.instruction.en,
          '- **Vị trí đối chiếu**: ' +
            step.section +
            '. ' +
            (step.projection === undefined ? 'Thiết lập: ' + step.preset + '.' : 'Hình chiếu mô phỏng.'),
        )
      } else if (preset) {
        detail.push(
          '- **Trị số ví dụ**: ' +
            preset.en +
            ' · W ' +
            preset.width +
            ' / L ' +
            preset.level +
            '. ' +
            byId(preset.referenceId[0]).location +
            '.',
        )
        if (preset.id === 'brain')
          detail.push(
            '- **Giới hạn**: chỉ kiểm tra trị số. Ảnh nền là CT ngực; không có CT não trong atlas này.',
          )
      } else if (note) {
        detail.push('- **Nội dung**: ' + note.vi + ' / ' + note.en)
        if (['dicom', 'nifti', 'alignment', 'rle'].includes(note.id))
          detail.push(
            '- **Phạm vi**: ghi chú về bộ đọc tệp. Mốc bên cạnh chỉ là ảnh atlas đi kèm, không phải tệp của giảng viên.',
          )
      }
      detail.push(
        '- **Đối chiếu**: ' + sourceLinks(e) + '.',
        '- **Ý kiến**: [ ] Đạt · [ ] Cần sửa · Nhận xét: ____________________',
      )
      p(...detail)
    }
  }
  p('## Tra cứu chi tiết theo số trích dẫn')
  p(
    'Số trong danh mục trùng với số chú thích của trình xem. Mỗi bản ghi ghi địa chỉ gốc và vị trí cần xem. Ngày xuất bản ở bài báo và ngày đối chiếu hồ sơ là hai thông tin khác nhau.',
  )
  for (const [i, r] of refs.entries()) {
    p('### ' + (i + 1) + ' · ' + r.id)
    const link = r.doi ? 'https://doi.org/' + r.doi : r.url
    p(r.apa.replace(link, '[' + (r.doi ? 'DOI ' + r.doi : 'Tài liệu gốc') + '](' + link + ')'))
    p(
      'Vị trí: ' +
        r.location.replace(/\.$/, '') +
        '. [Mở tài liệu](' +
        r.url +
        ')' +
        (r.pmid ? ' · [PMID ' + r.pmid + '](https://pubmed.ncbi.nlm.nih.gov/' + r.pmid + '/)' : '') +
        (r.licenseUrl ? ' · [' + r.license + '](' + r.licenseUrl + ')' : '') +
        ' · Truy cập ' +
        r.accessed +
        '.',
    )
  }
  const file = 'docs/REVIEW.md',
    result = lines.join('\n')
  assert.equal(number, entries.length)
  assert.equal(new Set(entries.map((e) => e.key)).size, number)
  assert.ok(!result.includes('undefined') && !result.includes('[CẦN NGUỒN]'))
  if (process.argv.includes('--check'))
    assert.ok(result === (await readFile(file, 'utf8')), 'Run npm run worksheet and review its diff')
  else await writeFile(file, result)
  console.log(
    file,
    number,
    'review links,',
    refs.length,
    'source records,',
    Buffer.byteLength(result),
    'bytes',
  )
} finally {
  await server.close()
}
