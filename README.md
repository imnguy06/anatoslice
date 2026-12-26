# AnatoSlice

[Mở ứng dụng](https://imnguy06.github.io/anatoslice/) · [Rà soát cho giảng viên](https://imnguy06.github.io/anatoslice/#review) · [Phiếu 236 mục](docs/REVIEW.md) · [Biên bản và ảnh theo mốc](docs/MILESTONES.md) · [GitHub Actions](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml) · [Giấy phép](NOTICE.md)

Kéo mặt phẳng trên mô hình 3D để xem ngay lát CT hoặc MRI tương ứng. Cuộn trên phim để dịch mặt phẳng ngược lại. Ảnh lấy từ volume, mô hình dựng từ nhãn cùng lưới. Trình duyệt chạy toàn bộ công việc, không cần tài khoản hay máy chủ xử lý phim.

> **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Mô hình minh họa, vị trí xấp xỉ, chỉ dùng cho học tập, không dùng chẩn đoán. Cập nhật nội dung: 27/12/2026.

![Kiểm tra cấu trúc não trên mô hình 3D và MRI](docs/milestones/i.png)

[Đối chiếu mô hình với ảnh gốc](docs/ALIGNMENT.md) theo ba hướng trên sáu bộ ảnh. Các đường xanh ngọc trên 18 hình là giao tuyến sau khi đọc lại mô hình nén, không phải kết luận lâm sàng.

| Vùng | Ảnh học | Cấu trúc | Câu hỏi | Bước đọc | Bài tập tìm tổn thương |
| --- | --- | ---: | ---: | ---: | --- |
| Lồng ngực | CT, hình chiếu DRR | 30 | 30 | 11 | Dịch màng phổi, dịch màng ngoài tim |
| Bụng và chậu | CT, hình chiếu DRR | 28 | 28 | 7 | Nang thận trái |
| Não | MRI T1, T2 của mẫu trung bình | 40 | 40 | 6 | Không có ca cá nhân |

Nguồn ảnh: [TotalSegmentator v2](https://zenodo.org/records/10047292), [Dataset315](https://zenodo.org/records/20272295), [MNI ICBM 2009c](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009) và [CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/). [X-quang mô phỏng](https://pmc.ncbi.nlm.nih.gov/articles/PMC12572527/) là hình chiếu qua CT, không phải ảnh X-quang chụp trực tiếp.

## Dùng thử trong một phút

1. Kéo tay nắm giữa viền xanh để chuyển lát. Kéo hai nút tròn để nghiêng. Đổi **Bán trong** sang **Cắt hẳn** hoặc **Nguyên khối** để kiểm tra phần bị cắt. Kéo chuột trái trên mô hình để xoay, chuột phải để dịch, cuộn để phóng. Cảm ứng: một ngón xoay, hai ngón dịch và phóng.
2. Bấm một điểm trong phổi trên CT, quan sát điểm trỏ, tên và phần tô trên mô hình. Bấm trên mô hình để chọn ngược lại. Mở **MPR** xem ba mặt phẳng kèm 3D. Kéo tiêu đề để đổi vị trí khung, kéo đường chia để đổi kích thước.
3. Dùng **Ctrl+K** tìm theo tiếng Việt không dấu, tiếng Anh hoặc Latin. Chọn cấu trúc để đưa mặt cắt qua điểm neo nằm trong nhãn. Cây cấu trúc có nút ẩn từng mục, hộp kiểm nhóm và thanh độ đục. Tắt **Nhãn** để tự kiểm tra.
4. Kéo chuột phải trên ảnh để chỉnh W/L hoặc chọn một trong 6 cửa sổ CT. Dùng thước, đầu dò HU trên CT, mũi tên và ghi chú. Nút hình ảnh ở tiêu đề xuất PNG kèm nhãn, nguồn và cảnh báo. **So sánh** trên atlas CT dùng hai cửa sổ độc lập của cùng một lát.
5. Mở **Lồng ngực** trên thanh công cụ để chuyển sang **Bụng và chậu** hoặc **Não**. Với não, chọn T1 hoặc T2 để đổi chuỗi, hoặc **T1 / T2** để cuộn cả hai ảnh cùng vị trí. Cường độ MRI là đơn vị tương đối, không phải HU. [Ảnh so sánh](docs/milestones/i-compare.png).
6. Trong **Khám phá** trên CT, chọn **X-quang**. Chuyển thẳng, chếch, nghiêng hoặc kéo góc từ −90° đến 90°. Bấm vào vùng chồng hình để xem các cấu trúc trên cùng đường chiếu. Không gán cho điểm đó một độ sâu hoặc một số HU duy nhất. [Ảnh DRR](docs/milestones/i-drr.png).

| Phím | Thao tác |
| --- | --- |
| 1, 2, 3 | Ngang, trán, dọc |
| ↑ ↓ hoặc → ← | Tiến, lùi một lát |
| Page Down, Page Up | Tiến, lùi 10 lát |
| Ctrl+K hoặc Cmd+K | Tìm cấu trúc |
| R, L, D | Đặt lại, ẩn/hiện nhãn, hiện/ẩn FPS và thời gian tải |
| Ctrl+Z hoặc Cmd+Z | Hoàn tác chú thích cuối |
| Esc | Thoát hộp thoại hoặc khung phóng lớn |

Trong **Trắc nghiệm**, mỗi lượt có tối đa 10 câu của vùng đang chọn. Câu sai đến hạn sau 10 phút và có thể ôn ngay. **Đọc phim** mở danh sách từng bước, mỗi bước dẫn tới mốc và tài liệu. Trong **Ca lâm sàng**, chọn một điểm rồi kiểm tra với mặt nạ tổn thương hoặc mở đáp án. Nhấn số trích dẫn để xem chi tiết. Dùng **Tài liệu** để lọc theo hệ, tìm DOI/PMID và xuất BibTeX/RIS. Nút chữ i mở ghi công, nút dấu hỏi mở hướng dẫn.

## Rà soát chuyên môn

1. Mở [phiếu tương tác](https://imnguy06.github.io/anatoslice/#review) hoặc **Hướng dẫn nhanh → Rà soát cho giảng viên**. Dùng [bản Markdown](docs/REVIEW.md) nếu muốn đọc toàn văn song ngữ, đáp án và trang nguồn trước khi kiểm tra trên ảnh.
2. Chọn nhóm và mục. Thử [hải mã phải](https://imnguy06.github.io/anatoslice/#review/structure/brain/9), [câu hỏi tương ứng](https://imnguy06.github.io/anatoslice/#review/quiz/brain-9) hoặc [ca màng ngoài tim](https://imnguy06.github.io/anatoslice/#review/case/pericardial). Rà từ mốc sang các lát bên cạnh. **Về mốc** đặt lại vị trí, hướng và thiết lập; nhận xét vẫn gắn với mục đã mở. Trên điện thoại, bấm **Rà soát** để mở lại bảng.
3. Đánh dấu **Đạt**, **Cần sửa** hoặc **Chưa duyệt** và ghi đề xuất. Nút **Chưa duyệt** cạnh **Về mốc** chuyển tới mục chờ duyệt tiếp theo. Chọn **Xuất nhận xét · Markdown** trước khi đổi thiết bị, xóa dữ liệu hoặc chuyển phiên bản nội dung.
4. Gửi tệp đã xuất cho người làm nội dung bằng kênh riêng. Trang này không gửi đi, không công bố ý kiến và không ghi điểm cho sinh viên. Các quyết định chỉ nằm trên cùng trình duyệt của người rà soát, phân theo ngày phiên bản nội dung. Không ghi định danh người bệnh.

Phiếu chứa 98 cấu trúc, 98 câu hỏi, 3 ca, 24 bước đọc, 6 cửa sổ CT và 7 mục kỹ thuật. Mọi mục ban đầu đều chưa duyệt. Đối chiếu nguồn và kiểm tra kỹ thuật không phải là phê duyệt chuyên môn.

## Chạy tại máy

Dùng Node.js 24 như CI hoặc Node.js thỏa trường engines trong package.json. Các tệp mẫu đã được dựng sẵn trong repo. Không cần Python nếu chỉ chạy ứng dụng.

```sh
git clone https://github.com/imnguy06/anatoslice.git
cd anatoslice
npm ci
npm run dev
```

Mở [trình xem cục bộ](http://localhost:5173/anatoslice/) hoặc URL Vite in ra. Để thử bản tối ưu và Service Worker, chạy:

```sh
npm run lint
npm test
npm run check:refs
npm run worksheet -- --check
npm run build
npm run preview -- --host 127.0.0.1
```

Mở [bản preview](http://127.0.0.1:4173/anatoslice/). Không mở index.html trực tiếp qua file://. Trong terminal khác, nếu môi trường kiểm thử chưa có Chromium cho Playwright, cài Chromium bằng lệnh đầu:

```sh
npx playwright install chromium
npm run smoke
npm run smoke -- --webgl
npm run check:access
npm run check:review
npm run check:tablet
npm run bench -- --native --strict
npm run bench -- --native --strict --dataset=abdomen
npm run bench -- --native --strict --dataset=brain
npm run bench -- --native --strict --dataset=brain --t2
```

- **Chức năng**: các script Playwright chạy trên bản preview, không phải máy chủ HMR. `smoke` kiểm tra dựng ảnh, ca, tệp riêng, học, ngoại tuyến và rà soát. `--webgl` buộc dựng WebGL 2 qua SwiftShader để kiểm tra tính năng, không đo GPU thật. `check:access` dùng axe-core và các thao tác bàn phím. `check:review` lần theo từng URL của phiếu, kiểm tra lát đã vẽ, nhãn, nguồn, đáp án, góc chiếu và đối chiếu khi có.
- **Cảm ứng**: `check:tablet` mô phỏng màn hình 1080 × 810 và 810 × 1080. Thử chạm đổi lát, MPR, hình chiếu nghiêng, đổi T1/T2, xoay màn hình khi phiếu đang mở và quay lại mốc. Chromium thử thêm kéo tay nắm, xoay một ngón và phóng hai ngón. Để chạy bản WebKit, cài thêm bằng `npx playwright install webkit` cùng các thư viện hệ thống mà Playwright yêu cầu rồi chạy `npm run check:tablet -- --webkit`. Đây không phải kiểm tra trên iPad thật.
- **Thời gian**: chạy riêng từng lệnh đo. `--native` giữ cấu hình Chromium mặc định; bỏ cờ này để tắt GPU hoặc dùng `--swiftshader` để ép ghép hình phần mềm. `--strict` chỉ kiểm tra ngưỡng P95 dưới 50 ms ở cả kéo và cuộn. [Phương pháp](docs/MILESTONES.md#thời-gian-đồng-bộ) tính tới rAF kế tiếp, không đo màn hình vật lý.
- **Sau triển khai**: đợi Pages xanh rồi kiểm tra với cùng bản dựng. Có thể thêm `--save` ở cuối các lệnh để ghi báo cáo vào `docs/qa/`. `check:pages` dùng curl so sánh nội dung trang gốc và từng tệp với dist, kể cả 404.html, Service Worker và các bộ tùy chọn.

```sh
SITE=https://imnguy06.github.io/anatoslice/
npm run check:pages -- "$SITE"
npm run check:review -- "$SITE"
npm run check:access -- "$SITE"
npm run check:tablet -- "$SITE"
npm run check:tablet -- "$SITE" --webkit
npm run smoke -- "$SITE"
npm run smoke -- "$SITE" --webgl
npm run bench -- "$SITE" --native --strict
npm run bench -- "$SITE" --native --strict --dataset=abdomen
npm run bench -- "$SITE" --native --strict --dataset=brain
npm run bench -- "$SITE" --native --strict --dataset=brain --t2
```

Để kiểm tra lại [11 mốc A đến K](docs/qa/milestones.json), dùng bản sao Git có đủ lịch sử và đã chạy `npm ci`. Từ thư mục gốc, chạy `node scripts/replay-milestones.mjs`. Chỉ dùng trong kho tin cậy vì lệnh thực thi mã của từng commit trong thư mục tạm. Mỗi mốc chạy Vitest và kiểm tra nguồn; mốc A kiểm tra trang hình học qua HTTP, các mốc còn lại dựng ứng dụng. Thêm `--save` nếu muốn cập nhật nhật ký. Không chạy đồng thời với phép đo thời gian.

## Dữ liệu, tọa độ và giới hạn

- **Atlas CT**: [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), s0372 (ngực, 237 × 191 × 211) và s0193 (bụng chậu, 257 × 173 × 277), khoảng cách 1,5 mm đẳng hướng. Nhãn no_pathology trong meta.csv không thay cho kết luận của bác sĩ. [Bài báo gốc](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/) mô tả phiên bản trước, không thay thế hồ sơ v2.
- **Atlas MRI**: cặp T1w/T2w [ICBM 2009c đối xứng](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009) và [nhãn CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) trên cùng lưới 193 × 229 × 193, 1 mm. Ảnh trung bình quần thể, không phải dữ liệu của một người. Không dùng thang HU trên MRI. Không có CT não đi kèm.
- **Ba ca thực hành**: hai tràn dịch từ [Dataset315](https://zenodo.org/records/20272295) và nhãn nang thận trái s0150 từ [TotalSegmentator v2](https://zenodo.org/records/10047292). Bệnh sử trích riêng từ [Amini và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC12585927/), [Sundberg & Mehta](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979900/) và [Kobayashi và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC8889350/), **không phải bệnh sử của người có CT**. Ca trong bài của Kobayashi ở bên phải, nhãn CT thực hành ở bên trái. CT đối chiếu của người khác cuộn theo tỉ lệ trường nhìn, không đồng đăng ký, không phải ảnh trước và sau điều trị.
- **Quy ước**: RAS+, đơn vị mm. Gốc là tâm voxel đầu sau cắt vùng, không phải gốc DICOM ban đầu. Trục dương X sang phải người bệnh, Y ra trước, Z lên trên. Lát ngang và trán mặc định hiển thị phải người bệnh ở trái màn hình. Hướng ảnh thay đổi theo lật, xoay, nghiêng. [Kiểm tra giao tuyến](docs/milestones/a.png) đối chiếu hình học với nhãn chứ không đo độ chính xác so với người bệnh.
- **Ngoại tuyến**: trang tự lưu mã, bài học và CT ngực trước. Mở từng bộ khi có mạng hoặc vào **Cài đặt → Lưu mọi bộ ảnh** và chờ **Sẵn sàng ngoại tuyến**. Liên kết đến bài báo vẫn cần mạng. Sau cập nhật, đóng các tab cũ rồi mở lại để kích hoạt phiên bản mới. Trình duyệt có thể dọn cache nếu thiếu dung lượng.

### Phim riêng tại máy

- **Bảo mật**: chỉ chọn tệp đã ẩn danh và có quyền sử dụng. Thẻ DICOM và chữ in sẵn trên ảnh có thể chứa thông tin nhận dạng. Tệp chỉ được đọc sau khi xác nhận, xử lý trong Web Worker, không tải lên và không ghép mesh atlas vào phim riêng. Tệp cùng ghi chú trên đó chỉ ở RAM; PNG do người học chủ động xuất có thể giữ chữ in trên ảnh.
- **NIfTI**: một tệp .nii hoặc .nii.gz 3D đơn kênh cho mỗi chuỗi, phiên bản 1 hoặc 2, có đơn vị và [sform hoặc qform](https://nifti.nimh.nih.gov/nifti-1/documentation/nifti1fields/nifti1fields_pages/qsform.html). Phải tự xác nhận đơn vị HU nếu phù hợp. Không đoán trái/phải khi hai phép biến đổi mâu thuẫn về chiều.
- **DICOM**: CT/MR MONOCHROME1/2 8 hoặc 16 bit, không nén Little Endian, RLE, JPEG Baseline 8 bit, JPEG Lossless, JPEG-LS hoặc JPEG 2000 [theo các cú pháp hỗ trợ](src/lib/codecs.ts). Chấp nhận từng lát và [đa khung](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.6.16.html) có đủ hướng, vị trí và khoảng cách đều. Nội suy ảnh xiên về RAS. Không dùng ảnh màu, chuỗi động hay trộn pha.
- **So sánh hai chuỗi**: phải xác nhận cùng người và đã căn chỉnh. Hai chuỗi DICOM cần cùng nghiên cứu và [Frame of Reference](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.4.html), chuỗi khác nhau và trường nhìn chồng đủ. Hai NIfTI phải có cùng lưới và mã không gian. Ứng dụng không tự đăng ký ảnh; qua kiểm tra hình học không bảo đảm khớp giải phẫu.
- **Giới hạn**: tối đa 2.048 tệp hoặc lát mỗi chuỗi, 2.048 voxel mỗi chiều, tổng 320 MB và 110 triệu voxel. Lưới sau nội suy cũng có giới hạn. Bộ nhớ khả dụng có thể thấp hơn. Tiến độ học, tùy chọn, nhận xét và chú thích trên dữ liệu đi kèm dùng localStorage. Xóa dữ liệu trang sẽ mất các mục này.

## Kiến trúc

Vite, React, TypeScript, Tailwind và một Zustand store trong [study.ts](src/stores/study.ts) giữ giao điểm RAS, trục, góc, nhãn và các tham số ảnh. [space.ts](src/lib/space.ts) dùng cùng cơ sở cho 3D, MPR, con trỏ và phép đo. Mesh của Three.js, React Three Fiber và drei được cắt theo nửa không gian, tô mặt cắt bằng nhãn. NiiVue giải mã NIfTI; shader WebGL 2 lấy mẫu texture 3D cho CT và nhãn. [Đường dựng nhẹ](src/lib/depth.ts) cũng lấy hình học GLB thật và [nội suy volume bằng CPU](src/lib/fast.ts). Không dùng chuỗi ảnh minh họa làm bộ cắt.

## Thêm atlas CT hoặc cặp MRI không sửa mã lõi

1. Đặt NIfTI nén và manifest trong `public/volumes/<id>/`, meshopt GLB trong `public/models/<id>/`. Xem [mẫu CT](public/volumes/thorax/manifest.json) và [mẫu MRI](public/volumes/brain/manifest.json). Dùng đường dẫn tương đối với public. Ảnh và nhãn cùng lưới RAS; preview cùng biên vật lý. Nhãn NIfTI-1 uint8 với vox_offset 352, 0 là nền, 1–255 trùng ID mesh. MRI cần cả sequences.T1 và sequences.T2 với cặp preview/image, signalScale và cửa sổ hiển thị. Dùng script dựng ở phần tiếp theo để lưu số byte và SHA-256.
2. Tạo `src/data/datasets/<id>.json` như [bụng chậu](src/data/datasets/abdomen.json) hoặc [não](src/data/datasets/brain.json). Đặt id duy nhất, tên vi/en, modality (CT hoặc MRI), manifest, initialPoint theo chỉ số voxel từ 0, initialLabel, defaultPreset và referenceId bắt đầu bằng nguồn dataset. Khai báo groups gồm id, vi, en, opacity và items theo mẫu [structures.json](src/data/structures.json) với trường dataset mới. Không khai báo trùng cả hai nơi.
3. Bộ nạp dùng `import.meta.glob` để tự thêm vùng vào bộ chọn khi build. Chỉ các chế độ có dữ liệu phù hợp mới hiện. Nếu cần, thêm hàng có dataset tương ứng ở [quiz](src/data/quiz.json), [checklist](src/data/checklist.json) hoặc [cases](src/data/cases.json). Nếu nguồn mới chưa có, khai báo đầy đủ và xác minh trước khi build. Không tái sử dụng nguồn của vùng khác cho thuận tiện.
4. Kiểm tra điểm neo trong nhãn, hướng hai bên, sai số mesh, giấy phép và khả năng nhận dạng lại. Chạy `npm run worksheet` để đồng bộ phiếu với dữ liệu mới, rồi chạy lại lint, test, check:refs, build và smoke. [Kiểm thử đóng gói](tests/packaging.test.ts) có ví dụ thêm atlas qua cấu hình và cố ý làm sai để kiểm tra chốt chặn.

### Dựng lại dữ liệu từ bản gốc

Dùng môi trường Python riêng (đã chạy với Python 3.14), sau khi `npm ci`. Chạy từ thư mục gốc. Bộ tải chỉ đọc các đoạn ZIP của nghiên cứu cần dùng từ Zenodo, yêu cầu máy chủ hỗ trợ Range và HTTP 206. Bản gốc, dữ liệu trung gian và mesh chưa nén nằm trong .cache, không đưa lên Git.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/prepare-data/requirements.txt
python scripts/prepare-data/fetch.py atlas s0372 s0193 s0150 meta
python scripts/prepare-data/fetch.py cases 2zHKMjiC9JcwK4Fc 4aNzm3bJxzZGwh1O meta
python scripts/prepare-data/fetch-mni.py
python scripts/prepare-data/build.py thorax abdomen brain pleural pericardial renal
node scripts/prepare-data/compress.mjs thorax abdomen brain pleural pericardial renal
python scripts/prepare-data/audit.py thorax abdomen brain pleural pericardial renal
```

Riêng MRI, [bộ tải](scripts/prepare-data/fetch-mni.py) kiểm tra SHA-256 của hai ZIP MNI 2009c đối xứng và đối chiếu bản quyền COPYING. [Cấu hình não](scripts/prepare-data/brain.json) ánh xạ từng mã nhãn gốc sang mã dùng trong bài học. Giữ cùng phiên bản và phép biến đổi, không thay bằng atlas bất đối xứng.

Với bộ mới, cung cấp CT và các mask nhị phân cùng affine, cùng kích thước trong `.cache/atlas/<study>/`. Tạo cấu hình xử lý theo [thorax.json](scripts/prepare-data/thorax.json). Khoảng cắt của từng trục bao gồm chỉ số đầu, không bao gồm chỉ số cuối. Chọn kích thước lẻ, nhãn liên tiếp từ 1 và các cặp phải/trái cần kiểm tra. Truyền tên cấu hình cho ba lệnh cuối. Quy tắc gộp: nhãn sau ghi đè phần chồng lên nhãn trước. Kiểm tra trường overlap và ảnh giao tuyến trong `.cache/mesh/<id>/`. Khi đổi dữ liệu, rà lại tệp có hash cũ trước khi loại khỏi public.

## Kiểm soát nguồn

[Danh mục APA 7](src/data/references.json) và [biên nhận xác minh](src/data/verification.json) là hai tệp riêng. Mỗi mô tả, câu hỏi, ca, bước đọc, preset và mục kỹ thuật dùng danh sách referenceId. Thuật ngữ tham chiếu [FIPAT TA2](https://ta2viewer.openanatomy.org/) và [giáo trình của Trường Cao đẳng Y tế Hà Nội](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html). Nguồn từng bài có URL, định danh khi có và vị trí tra cứu trong ứng dụng.

- **Kiểm tra không cần mạng**: `npm run check:refs` chống nguồn thiếu, trùng, mồ côi, ID không tồn tại, định danh hoặc tiêu đề không khớp, thiếu biên nhận, mục chưa xác minh và nhãn lệch manifest. Chạy trực tiếp trong workflow và cả trong build. Việc sửa bản ghi thư mục làm thay đổi dấu vân tay và yêu cầu đối chiếu lại.
- **Kiểm tra trực tuyến**: `npm run verify:refs` dùng curl và API Crossref, PubMed E-utilities. Với hai DOI Zenodo và một DOI G-Node, lưu cả phản hồi 404 của Crossref lẫn xác nhận của DataCite. Dùng `npm run verify:refs -- --new` cho mục mới hoặc đã đổi. Với tiêu chuẩn DICOM và tài liệu NIfTI không có DOI/PMID, dùng [biên nhận nội dung](scripts/standard-evidence.json); cần đọc lại bản gốc trước khi đổi phiên bản. CI kiểm tra biên nhận đã lưu và phiếu rà soát, không gọi API y văn mỗi lần push.
- **Kiểm tra con người**: xác minh tên tác giả, ấn bản, trang, đoạn mô tả và quyền sử dụng; không tự điền thông tin thiếu. Kiểm tra tự động không đánh giá tính đúng đắn của diễn giải y khoa. Giá trị W/L là ví dụ từ bài báo, không phải chuẩn áp dụng cho mọi máy.

## GitHub Pages

1. Dùng repo công khai tên `anatoslice`. Ở **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions** theo [hướng dẫn GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Push lên main hoặc chạy tay **Actions → Check and deploy AnatoSlice → Run workflow**. [Workflow](.github/workflows/deploy.yml) cài theo lockfile, kiểm tra, đóng gói dist, rồi dùng job riêng có quyền Pages và OIDC để triển khai. Không dùng nhánh chứa bản build, Vercel hay dịch vụ khác.
3. Nếu đổi tên repo, Actions mặc định dùng tên mới. Để ghi đè, đặt biến Actions `VITE_BASE_PATH`; khi chạy local dùng `VITE_BASE_PATH=/ten-moi/ npm run build`. [Vite](vite.config.ts) mặc định dùng /anatoslice/. Đường dẫn tài nguyên và phạm vi Service Worker theo base. Một trang dùng state, không có đường dẫn /quiz. Post-build sao chép index thành 404.html.
4. Theo [giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), site không quá 1 GB, triển khai tối đa 10 phút, băng thông mềm 100 GB/tháng. Mốc mềm 10 build/giờ không áp dụng cho workflow Actions tùy chỉnh này. Dự án tự chặn nếu dist vượt 300 MB, tệp quá lớn hoặc GLB khi dựng vượt 5 MB. Dùng tên có hash và cache có phiên bản, không phụ thuộc header tùy chỉnh. Nếu mở rộng sang GitHub Releases, phải thử CORS, quyền tải và điều chỉnh chính sách kết nối trước; hiện không dùng Releases làm CDN.

## Giấy phép và hướng tiếp theo

[MIT](LICENSE) cho mã gốc. [NOTICE](NOTICE.md) ghi tác giả, giấy phép, thay đổi dữ liệu, khác biệt khai báo của Dataset315 và giấy phép phông chữ. Bản dựng có third-party.txt. Khi dùng lại ảnh hoặc mesh, giữ ghi công dữ liệu, không chỉ viện dẫn MIT.

Ưu tiên tiếp theo là xử lý ý kiến từ [phiếu giảng viên](docs/REVIEW.md), thử trên iPad và GPU vật lý, kiểm tra khả năng dùng bằng trình đọc màn hình, rồi mới mở rộng dữ liệu đã được thẩm định. Ứng dụng không kết nối PACS bệnh viện, không tự đăng ký CT với MRI và không đưa ra chẩn đoán.
