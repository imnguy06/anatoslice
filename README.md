# AnatoSlice

[Mở trình xem](https://imnguy06.github.io/anatoslice/) · [Biên bản từng mốc và ảnh chụp](docs/MILESTONES.md) · [GitHub Actions](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml) · [Dữ liệu và giấy phép](NOTICE.md)

Kéo mặt cắt trên mô hình lồng ngực để xem CT tại cùng vị trí. Cuộn trên phim để di chuyển mặt cắt ngược lại. Máy khách đọc dữ liệu NIfTI, GLB và nhãn phân đoạn thật. Không cần máy chủ xử lý, tài khoản, khóa API hay dịch vụ dựng ảnh bên ngoài.

> **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Mô hình minh họa, vị trí xấp xỉ, chỉ dùng cho học tập, không dùng chẩn đoán. Cập nhật nội dung: 27/12/2026.

![Mô hình 3D và CT lồng ngực tại cùng một điểm giải phẫu trên GitHub Pages](docs/milestones/g.png)

## Dùng thử trong một phút

1. Kéo tay nắm giữa viền xanh để chuyển lát. Kéo hai nút tròn để nghiêng. Đổi **Bán trong** sang **Cắt hẳn** hoặc **Nguyên khối** để kiểm tra phần bị cắt. Kéo chuột trái trên mô hình để xoay, chuột phải để dịch, cuộn để phóng. Cảm ứng: một ngón xoay, hai ngón dịch và phóng.
2. Bấm một điểm trong phổi trên CT, quan sát điểm trỏ, tên và phần tô trên mô hình. Bấm trên mô hình để chọn ngược lại. Mở **MPR** xem ba mặt phẳng kèm 3D. Kéo tiêu đề để đổi vị trí khung, kéo đường chia để đổi kích thước.
3. Dùng **Ctrl+K** tìm theo tiếng Việt không dấu, tiếng Anh hoặc Latin. Chọn cấu trúc để đưa mặt cắt qua điểm neo nằm trong nhãn. Cây cấu trúc có nút ẩn từng mục, hộp kiểm nhóm và thanh độ đục. Tắt **Nhãn** để tự kiểm tra.
4. Trên ảnh, kéo chuột phải để chỉnh W/L hoặc chọn một trong 6 cửa sổ có nguồn. Dùng thước, đầu dò HU, mũi tên, ghi chú; biểu tượng ảnh ở tiêu đề xuất PNG có nhãn, nguồn và cảnh báo. Trong **So sánh**, hai khung dùng cùng CT, cùng mặt cắt và W/L riêng. Không có MRI đồng đăng ký trong bản này.

| Phím | Thao tác |
| --- | --- |
| 1, 2, 3 | Ngang, trán, dọc |
| ↑ ↓ hoặc → ← | Tiến, lùi một lát |
| Page Down, Page Up | Tiến, lùi 10 lát |
| Ctrl+K hoặc Cmd+K | Tìm cấu trúc |
| R, L, D | Đặt lại, ẩn/hiện nhãn, hiện/ẩn FPS và thời gian tải |
| Ctrl+Z hoặc Cmd+Z | Hoàn tác chú thích cuối |
| Esc | Thoát hộp thoại hoặc khung phóng lớn |

Trong **Trắc nghiệm**, mỗi lượt có tối đa 10 trong 30 câu. Câu sai đến hạn sau 10 phút; có thể ôn ngay trong danh sách câu sai. **Đọc phim** có 6 bước. **Ca lâm sàng** cho chọn một điểm rồi kiểm tra với mask tổn thương hoặc hiện đáp án. Nhấn số trích dẫn để xem bài gốc, hoặc dùng **Tài liệu** để lọc theo hệ, tìm DOI/PMID và xuất BibTeX/RIS. Nút chữ i mở ghi công, nút dấu hỏi mở hướng dẫn bốn bước.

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
npm run build
npm run preview -- --host 127.0.0.1
```

Mở [bản preview](http://127.0.0.1:4173/anatoslice/). Không mở index.html trực tiếp qua file://. Trong terminal khác, nếu môi trường kiểm thử chưa có Chromium cho Playwright, cài Chromium bằng lệnh đầu:

```sh
npx playwright install chromium
npm run smoke
npm run smoke -- --webgl
npm run bench -- --native
npm run bench -- --strict
npm run bench -- --swiftshader
```

Các script trình duyệt chạy trên bản preview, không phải máy chủ HMR. Có thể truyền URL tuyệt đối kết thúc bằng dấu / và thêm `--save` để ghi báo cáo. `--native` giữ cấu hình trình duyệt mặc định, không đảm bảo có GPU thật. `--strict` tắt GPU và yêu cầu P95 dưới 50 ms ở cả kéo và cuộn. Ý nghĩa phép đo, cấu hình chậm và giới hạn thử nghiệm nằm trong [biên bản F](docs/MILESTONES.md#thời-gian-đồng-bộ).

Để kiểm tra **sau triển khai**, đợi job Pages xanh rồi thực hiện từ đúng phiên bản đã build. Lệnh đầu dùng curl so sánh nội dung trang gốc và từng tệp với dist, kể cả 404.html, Service Worker và các ca tùy chọn. Chạy đo tốc độ riêng, không chạy song song với bài thử WebGL. Nếu đổi tên repo, truyền URL mới cho cả bốn lệnh.

```sh
npm run check:pages -- https://imnguy06.github.io/anatoslice/
npm run smoke -- https://imnguy06.github.io/anatoslice/
npm run smoke -- https://imnguy06.github.io/anatoslice/ --webgl
npm run bench -- https://imnguy06.github.io/anatoslice/ --native --strict
```

## Dữ liệu, tọa độ và giới hạn

- **Atlas**: [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), s0372, nhãn no_pathology trong meta.csv. Một CT lồng ngực, 237 × 191 × 211 voxel, khoảng cách 1,5 mm trên ba trục, 30 mục, có gộp xương theo nhóm. Nhãn này không phải lời xác nhận phim bình thường của bác sĩ. [Bài báo gốc](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/) mô tả phiên bản trước, không thay cho hồ sơ v2.
- **Hai bài tập tìm tổn thương**: [Dataset315](https://zenodo.org/records/20272295), tràn dịch màng phổi và màng ngoài tim. Ảnh và bệnh cảnh là của những người khác nhau. Bệnh cảnh tương ứng từ [Amini và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC12585927/) và [Sundberg & Mehta](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979900/). Phim đối chiếu cuộn theo tỉ lệ trường nhìn, không đồng đăng ký giữa bệnh nhân.
- **Quy ước**: RAS+, đơn vị mm. Gốc là tâm voxel đầu sau cắt vùng, không phải gốc DICOM ban đầu. Trục dương X hướng sang phải người bệnh, Y ra trước, Z lên trên. Lát ngang và trán mặc định hiển thị phải người bệnh ở trái màn hình. Hướng ảnh thay đổi theo lật, xoay, nghiêng. [Kiểm tra giao tuyến](docs/milestones/a.png) đối chiếu hình học với mask, không đo độ chính xác so với người bệnh.
- **Tệp riêng**: chỉ mở ảnh đã ẩn danh và có quyền sử dụng. Có cảnh báo trước khi đọc. Chấp nhận một NIfTI 3D đơn kênh có sform/qform, hoặc một series DICOM CT/MR MONOCHROME, không nén, đơn khung, Little Endian, khoảng cách đều, thẳng trục. Không hỗ trợ ảnh nguồn xiên, đa khung, JPEG/JPEG 2000, chuỗi thời gian hoặc ghép nhiều series. Có thể tái tạo lát xiên từ volume thẳng trục. Tối đa 2.048 tệp, 320 MB và 110 triệu voxel; bộ nhớ khả dụng trên thiết bị có thể thấp hơn. NIfTI không tự nhận là HU, phải xác nhận đơn vị. Không áp mesh atlas lên tệp riêng.
- **Lưu tại máy**: tệp riêng và ghi chú lên tệp đó chỉ nằm trong RAM. Không tải lên, không lưu vào localStorage hay cache ứng dụng. Tệp PNG người học chủ động lưu có thể chứa thông tin in sẵn trên phim. Chỉ lưu tiến độ học, tùy chọn và chú thích trên dữ liệu đi kèm vào localStorage. Không ghi thông tin nhận dạng vào ghi chú. Xóa dữ liệu trang sẽ mất tiến độ.
- **Ngoại tuyến**: khi hiện “Ngoại tuyến”, mã và atlas chính đã lưu. Các ca tải khi mở hoặc chọn **Cài đặt → Lưu cả hai ca**. Bài báo ngoài ứng dụng vẫn cần mạng. Sau bản phát hành mới, đóng các tab cũ rồi mở lại và kiểm tra trạng thái. Trình duyệt có thể dọn bộ nhớ đệm khi thiếu dung lượng.

## Kiến trúc

Vite, React, TypeScript, Tailwind và một Zustand store trong [study.ts](src/stores/study.ts) giữ giao điểm RAS, trục, góc, nhãn và các tham số ảnh. [space.ts](src/lib/space.ts) dùng cùng cơ sở cho 3D, MPR, con trỏ và phép đo. Mesh của Three.js, React Three Fiber và drei được cắt theo nửa không gian, tô mặt cắt bằng nhãn. NiiVue giải mã NIfTI; shader WebGL 2 lấy mẫu texture 3D cho CT và nhãn. [Đường dựng nhẹ](src/lib/depth.ts) cũng lấy hình học GLB thật và [nội suy volume bằng CPU](src/lib/fast.ts). Không dùng chuỗi ảnh minh họa làm bộ cắt.

## Thêm một atlas CT không sửa mã lõi

1. Đặt NIfTI nén và manifest trong `public/volumes/<id>/`, meshopt GLB trong `public/models/<id>/`. Xem [manifest mẫu](public/volumes/thorax/manifest.json). Tất cả URL trong manifest là đường dẫn tương đối với public. Cần cùng lưới RAS cho CT và nhãn, cùng biên vật lý cho preview, tệp nhãn NIfTI-1 uint8 với vox_offset 352, nhãn 0 là nền, nhãn 1–255 trùng ID của mesh. Ghi bằng script bên dưới để có đúng số byte và SHA-256.
2. Tạo `src/data/datasets/<id>.json` như [cấu hình thorax](src/data/datasets/thorax.json). Đặt `id` duy nhất, tên vi/en, `modality` là CT, `manifest`, `initialPoint` theo chỉ số voxel từ 0, `initialLabel`, `defaultPreset` và `referenceId` bắt đầu bằng nguồn dataset. Với vùng mới, khai báo `groups` gồm id, vi, en, opacity và `items` gồm các mục đúng mẫu [structures.json](src/data/structures.json) với trường dataset mới. Không khai báo cùng mục cả hai nơi.
3. Bộ nạp dùng `import.meta.glob` để tự thêm vùng vào bộ chọn khi build. Chỉ các chế độ có dữ liệu phù hợp mới hiện. Nếu cần, thêm hàng có dataset tương ứng ở [quiz](src/data/quiz.json), [checklist](src/data/checklist.json) hoặc [cases](src/data/cases.json). Nếu nguồn mới chưa có, khai báo đầy đủ và xác minh trước khi build. Không tái sử dụng nguồn của vùng khác cho thuận tiện.
4. Kiểm tra điểm neo trong nhãn, hướng hai bên, sai số mesh, giấy phép và khả năng nhận dạng lại trước khi phát hành. Chạy lại lint, test, check:refs, build và smoke. [Kiểm thử đóng gói](tests/packaging.test.ts) có ví dụ thêm atlas qua cấu hình và cố ý làm sai để kiểm tra chốt chặn.

### Dựng lại dữ liệu từ bản gốc

Dùng môi trường Python riêng (đã chạy với Python 3.14), sau khi `npm ci`. Chạy từ thư mục gốc. Bộ tải chỉ đọc các đoạn ZIP của nghiên cứu cần dùng từ Zenodo, yêu cầu máy chủ hỗ trợ Range và HTTP 206. Bản gốc, dữ liệu trung gian và mesh chưa nén nằm trong .cache, không đưa lên Git.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/prepare-data/requirements.txt
python scripts/prepare-data/fetch.py atlas s0372 meta
python scripts/prepare-data/fetch.py cases 2zHKMjiC9JcwK4Fc 4aNzm3bJxzZGwh1O meta
python scripts/prepare-data/build.py thorax pleural pericardial
node scripts/prepare-data/compress.mjs thorax pleural pericardial
python scripts/prepare-data/audit.py thorax pleural pericardial
```

Với bộ mới, cung cấp CT và các mask nhị phân cùng affine, cùng kích thước trong `.cache/atlas/<study>/`. Tạo cấu hình xử lý theo [thorax.json](scripts/prepare-data/thorax.json). Khoảng cắt của từng trục bao gồm chỉ số đầu, không bao gồm chỉ số cuối. Chọn kích thước lẻ, nhãn liên tiếp từ 1 và các cặp phải/trái cần kiểm tra. Truyền tên cấu hình cho ba lệnh cuối. Quy tắc gộp: nhãn sau ghi đè phần chồng lên nhãn trước. Kiểm tra trường overlap và ảnh giao tuyến trong `.cache/mesh/<id>/`. Khi đổi dữ liệu, rà lại tệp có hash cũ trước khi loại khỏi public.

## Kiểm soát nguồn

[Danh mục APA 7](src/data/references.json) và [biên nhận xác minh](src/data/verification.json) là hai tệp riêng. Mỗi mô tả, câu hỏi, ca, bước đọc, preset và mục kỹ thuật dùng danh sách referenceId. Thuật ngữ tham chiếu [FIPAT TA2](https://ta2viewer.openanatomy.org/) và [giáo trình của Trường Cao đẳng Y tế Hà Nội](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html). Nguồn từng bài có URL, định danh khi có và vị trí tra cứu trong ứng dụng.

- **Kiểm tra không cần mạng**: `npm run check:refs` chống nguồn thiếu, trùng, mồ côi, ID không tồn tại, định danh hoặc tiêu đề không khớp, thiếu biên nhận, mục chưa xác minh và nhãn lệch manifest. Chạy trực tiếp trong workflow và cả trong build. Việc sửa bản ghi thư mục làm thay đổi dấu vân tay và yêu cầu đối chiếu lại.
- **Kiểm tra trực tuyến**: `npm run verify:refs` dùng curl và API Crossref, PubMed E-utilities. Hai DOI Zenodo không do Crossref cấp: lưu phản hồi 404 của Crossref và xác nhận qua DataCite. Dùng `npm run verify:refs -- --new` cho mục mới hoặc đã đổi. Với tiêu chuẩn DICOM không có DOI/PMID, dùng [biên nhận nội dung](scripts/standard-evidence.json); cần đọc lại bản gốc trước khi đổi phiên bản. CI đọc biên nhận đã lưu, không gọi API y văn ở mỗi lần push.
- **Kiểm tra con người**: xác minh tên tác giả, ấn bản, trang, đoạn mô tả và quyền sử dụng; không tự điền thông tin thiếu. Kiểm tra tự động không đánh giá tính đúng đắn của diễn giải y khoa. Giá trị W/L là ví dụ từ bài báo, không phải chuẩn áp dụng cho mọi máy.

## GitHub Pages

1. Dùng repo công khai tên `anatoslice`. Ở **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions** theo [hướng dẫn GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Push lên main hoặc chạy tay **Actions → Check and deploy AnatoSlice → Run workflow**. [Workflow](.github/workflows/deploy.yml) cài theo lockfile, kiểm tra, đóng gói dist, rồi dùng job riêng có quyền Pages và OIDC để triển khai. Không dùng nhánh chứa bản build, Vercel hay dịch vụ khác.
3. Nếu đổi tên repo, Actions mặc định dùng tên mới. Để ghi đè, đặt biến Actions `VITE_BASE_PATH`; khi chạy local dùng `VITE_BASE_PATH=/ten-moi/ npm run build`. [Vite](vite.config.ts) mặc định dùng /anatoslice/. Đường dẫn tài nguyên và phạm vi Service Worker theo base. Một trang dùng state, không có đường dẫn /quiz. Post-build sao chép index thành 404.html.
4. Theo [giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), site không quá 1 GB, triển khai tối đa 10 phút, băng thông mềm 100 GB/tháng. Mốc mềm 10 build/giờ không áp dụng cho workflow Actions tùy chỉnh này. Dự án tự chặn nếu dist vượt 300 MB, tệp quá lớn hoặc GLB khi dựng vượt 5 MB. Dùng tên có hash và cache có phiên bản, không phụ thuộc header tùy chỉnh. Nếu mở rộng sang GitHub Releases, phải thử CORS, quyền tải và điều chỉnh chính sách kết nối trước; hiện không dùng Releases làm CDN.

## Giấy phép và hướng tiếp theo

[MIT](LICENSE) cho mã gốc. [NOTICE](NOTICE.md) ghi tác giả, giấy phép, thay đổi dữ liệu, khác biệt khai báo của Dataset315 và giấy phép phông chữ. Bản dựng có third-party.txt. Khi dùng lại ảnh hoặc mesh, giữ ghi công dữ liệu, không chỉ viện dẫn MIT.

Ưu tiên tiếp theo là phản biện nội dung với giảng viên chẩn đoán hình ảnh, đánh giá hiệu năng GPU/thao tác cảm ứng trên máy thật rồi mới thêm bộ MRI T1/T2 đã đăng ký, mô phỏng hình chiếu X-quang có ghi nhãn và vùng giải phẫu khác. Chưa hỗ trợ so sánh CT/MRI đăng ký theo bệnh nhân, PACS bệnh viện hoặc mục đích chẩn đoán.
