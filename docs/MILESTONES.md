# AnatoSlice | Biên bản nghiệm thu

Ngày 27/12/2026 · [Mở AnatoSlice](https://imnguy06.github.io/anatoslice/) · [Mã nguồn và cách chạy](https://github.com/imnguy06/anatoslice) · [Trạng thái triển khai](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml)

Từng ảnh được chụp từ bản chạy ở mốc tương ứng. Ứng dụng nội suy CT trực tiếp từ volume, không dùng ảnh chụp để tạo lát cắt. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Các kết quả hình học, tốc độ và kiểm tra nguồn không phải thẩm định lâm sàng.

## Kết quả theo phiên bản

Đã chạy lại `npm test` và `npm run check:refs` lần lượt trên các commit A đến F trong bản sao tách biệt. Mốc G chạy cả hai trong GitHub Actions. Số mục là số hàng dữ liệu học, không tính bản ghi cấu hình atlas.

| Mốc và commit | Ảnh | Vitest | check:refs | Nguồn y khoa mới |
| --- | --- | ---: | --- | ---: |
| [A · Hình học](https://github.com/imnguy06/anatoslice/commit/2942c93ee3fee22b45ed6076e9ca08038d558955) | [Giao tuyến](milestones/a.png) | 17/17 | Đạt, 2 nguồn, 0 mục | 2 |
| [B · Cắt 3D](https://github.com/imnguy06/anatoslice/commit/b4a6a1d4e5237d05000bb98c46646aa595e8f402) | [Mặt phẳng](milestones/b.png) | 17/17 | Đạt, 9 nguồn, 36 mục | 7 |
| [C · Đồng bộ](https://github.com/imnguy06/anatoslice/commit/6afbd18a5a6ec7798b39aca6041a5a6af8cf878a) | [MPR](milestones/c.png) | 22/22 | Đạt, 9 nguồn, 36 mục | 0 |
| [D · Đo và chọn](https://github.com/imnguy06/anatoslice/commit/b28e8bab29b932cef483f75ee705f8c741384575) | [Thước đo](milestones/d.png) | 28/28 | Đạt, 11 nguồn, 38 mục | 2 |
| [E · Học](https://github.com/imnguy06/anatoslice/commit/6fdd824706ada39352f28076d3b16064c6e65b53) | [Câu hỏi](milestones/e.png) | 34/34 | Đạt, 15 nguồn, 76 mục | 4 |
| [F · So sánh và ngoại tuyến](https://github.com/imnguy06/anatoslice/commit/b677955e002da17850173f8b108691a8604242d1) | [Hai cửa sổ](milestones/f.png) | 44/44 | Đạt, 15 nguồn, 76 mục | 0 |
| [G · GitHub Pages](https://github.com/imnguy06/anatoslice/commit/49736c4e2fb5c4cb429c7368d8464b8a72643bb3) | [Bản công khai](milestones/g.png) | 44/44 | Đạt, 15 nguồn, 76 mục | 0 |

## A. Dữ liệu và hệ tọa độ

Chạy `npm ci && npm run dev`, mở đường dẫn `anatoslice/docs/qa/` ở máy cục bộ. Đối chiếu các giao tuyến của GLB đã giải nén với CT qua [ảnh mốc A](milestones/a.png) và [bảng sai số](qa/thorax.json).

- Nguồn mới: [Wasserthal, 2023, dữ liệu phiên bản 2.0.1](https://zenodo.org/records/10047292), [Wasserthal và cộng sự, 2023, bài báo mô tả phiên bản 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/). Giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- 17/17 Vitest; lint đạt; `npm run check:refs` đạt 2 nguồn ở mức dữ liệu, chưa nạp nội dung học. Crossref và PubMed E-utilities đã đối chiếu bài báo. DOI Zenodo do DataCite cấp, Crossref trả 404, đối chiếu bằng DataCite.
- 30 cấu trúc trên 237 × 191 × 211 voxel. RAS+, 1,5 mm đẳng hướng. GLB 1.198.524 byte. Bỏ lần làm mượt sau giảm tam giác vì làm xê dịch các đỉnh nối với cạnh dài. Kiểm lại 267.633 mẫu sau giải nén: P95 0,3617 mm; lớn nhất 0,8429 mm tới trường khoảng cách nội suy của nhãn. Không phải khoảng cách Hausdorff hay sai số so với giải phẫu thật.

## B. Mô hình, mặt phẳng và khung giao diện

[Ảnh B](milestones/b.png) · Chạy `npm run dev` tại commit của mốc. Meshopt → tọa độ thực kiểu float, camera trực giao, clip theo nửa không gian, tô mặt cắt từ tensor nhãn, điều khiển góc U/V. Dùng cây bên trái để chọn mốc. Vite tự gửi Content-Encoding gzip cho .gz: lưu thêm hai thuộc tính kiểm tra tệp sau giải nén.

- Thuật ngữ: [FIPAT TA2](https://ta2viewer.openanatomy.org/), [CĐ Y tế Hà Nội](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html). Hình ảnh học: [Zhang et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC11740042/), [Fleischner](https://pmc.ncbi.nlm.nih.gov/articles/PMC10902601/).
- Sáu cặp W/L lấy làm ví dụ hiển thị, không coi là chuẩn lâm sàng duy nhất: [phổi và trung thất](https://pmc.ncbi.nlm.nih.gov/articles/PMC12278964/), [sọ, xương và mô mềm](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [gan](https://pmc.ncbi.nlm.nih.gov/articles/PMC11614272/).
- 17/17 Vitest, lint đạt. Chromium: kéo tay nắm đổi 115 → 136, chọn Cắt hẳn, phím 3 sang lát dọc 116. `verify:refs` trực tuyến và `check:refs` đạt: 9 nguồn, 36 mục.

## C. Đồng bộ và MPR

[Hai khung](milestones/pair.png) · [MPR](milestones/c.png). NiiVue giải mã NIfTI; shader WebGL 2 lấy mẫu 3D theo cơ sở mặt phẳng RAS. Nhãn lấy láng giềng gần nhất, ảnh nội suy tuyến tính, phép đo đọc mảng gốc. Kéo vạch phân cách để đổi kích thước, kéo tiêu đề để đổi chỗ.

- Không thêm nguồn. `check:refs` đạt 9 nguồn, 36 mục. 22/22 Vitest, lint đạt. Kiểm tra mặt nghiêng, phép chiếu ngược và đủ 30 điểm neo trên ba trục.
- Chromium 1300 × 860: cuộn 115 → 116, tay nắm đổi y 486,81 → 485,33 px. Kéo tay nắm → CT 137. Bấm bên trái ảnh ngang nhận đúng thùy trên phổi phải.

## D. Cây cấu trúc, công cụ ảnh và tệp riêng

[Ảnh D](milestones/d.png) · Đo trong không gian mm, HU lấy từ voxel nguồn (không suy ra từ độ xám đã đặt cửa sổ). Mở tệp cục bộ chỉ sau khi xác nhận. Không ghép atlas vào ảnh chưa đăng ký.

- Nguồn mới: DICOM PS3.3 [C.7.6.2](https://dicom.nema.org/MEDICAL/DICOM/current/output/chtml/part03/sect_C.7.6.2.html) và [C.8.2](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.8.2.html). Đã đọc hai điều khoản; cổng mạng CLI trả 502 cho NEMA nên lưu biên nhận bản văn đã truy cập riêng trong `scripts/standard-evidence.json`.
- 28/28 Vitest, lint đạt. Có DICOM tổng hợp 12 bit có dấu, đổi LPS → RAS, hoán vị trục, thiếu/trùng lát, trộn series, từ chối ảnh xiên. Chromium: trước xác nhận vẫn 211 lát atlas; sau xác nhận mở NIfTI 119 × 96 × 106, không có yêu cầu ra ngoài máy hoặc phương thức khác GET. `check:refs` đạt 11 nguồn, 38 mục.

## E. Học và tra cứu

[Quiz](milestones/e.png) · [Ca có tổn thương và CT tham chiếu](milestones/cases.png) · [Thư viện](milestones/refs.png). 30 câu nhận diện lấy giải thích từ mục giải phẫu gốc, 10 câu/lượt. 6 bước rà soát theo các mục của Zhang và cộng sự; thứ tự là lựa chọn sư phạm, không phải hướng dẫn xử trí.

- Ảnh và nhãn: [Wasserthal, 2026](https://zenodo.org/records/20272295). CT đối chiếu s0372 mang nhãn no_pathology trong [meta.csv của atlas](https://zenodo.org/records/10047292). Không đăng ký các bệnh nhân với nhau. Mức cuộn theo tỉ lệ trường nhìn không bảo đảm cùng mốc giải phẫu.
- Bệnh cảnh trích riêng từ [Amini và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC12585927/) và [Sundberg & Mehta](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979900/), không phải bệnh sử của hai người trong CT. Giải thích màng ngoài tim: [Shanker và cộng sự, tóm tắt và hình 6](https://pmc.ncbi.nlm.nih.gov/articles/PMC12515519/). Màng phổi: mục Pleura / Effusion của Fleischner đã dùng ở B.
- 34/34 Vitest, lint và build đạt. Có kiểm thử chặn mất nguồn, trùng, mồ côi, sai DOI/PMID. `check:refs` đạt 15 nguồn, 76 mục. Kiểm tra trực tuyến mục mới bằng `npm run verify:refs -- --new`. Sai số lớn nhất tới biên nội suy: [0,9281 mm cho ca 1](qa/pleural.json), [0,9312 mm cho ca 2](qa/pericardial.json).

## F. So sánh, chú thích và ngoại tuyến

[Hai cửa sổ](milestones/f.png) · [PNG xuất từ trình xem](milestones/annotated.png) · [Khung 1024 × 768](milestones/tablet.png). A và B lấy cùng một mặt phẳng trên cùng CT, chỉnh W/L độc lập. Không dùng ảnh mô phỏng thay MRI. Mũi tên, phép đo và ghi chú thuộc một vùng, một hướng và một lát; tệp do người dùng mở chỉ dùng RAM.

- Không thêm nguồn y khoa. Đối chiếu lại bằng `npm run verify:refs`: 9 cặp DOI/PMID khớp Crossref và PubMed E-utilities; 2 DOI Zenodo xác nhận bởi DataCite sau khi Crossref trả 404; 2 tài liệu thuật ngữ; 2 điều khoản DICOM dùng biên nhận đã lưu. Xem [hồ sơ có URL, trạng thái, dấu thời gian và mã băm](../src/data/verification.json). Việc khớp định danh không thay thế đánh giá nội dung của giảng viên.
- `npm run check:refs` đạt 15 nguồn cho 76 mục: 30 cấu trúc, 30 câu, 2 ca, 6 bước đọc, 6 cửa sổ và 2 mục ảnh học. 44/44 Vitest và lint đạt. Có thử thêm bộ dữ liệu thuần cấu hình, cố ý bỏ nguồn, đổi ID nhãn, cắt cụt tệp và kiểm tra cả hai cách trình duyệt nhận gzip.
- [Kiểm thử CPU](qa/smoke.json): 9 nhóm đạt, 47 URL, không lỗi HTTP hay yêu cầu gửi tệp. Đã ngắt mạng, tải lại trang, mở hai ca sau khi lưu, thả NIfTI mẫu, kiểm tra localStorage và Cache Storage. Đã kiểm tra bố cục từ 360 × 780 tới 1440 × 900 trên Chromium, không phải máy tính bảng vật lý. [Kiểm thử WebGL 2](qa/webgl.json): dựng bằng SwiftShader, 6 nhóm chức năng, không dùng kết quả ấy để suy ra tốc độ GPU thật.
- Bản F: 47.831.369 byte. Dịch vụ ngoại tuyến chỉ nhận GET thuộc danh sách tệp đi kèm. Phiên bản cache phụ thuộc nội dung. Chế độ nhẹ dựng từ GLB, giữ tối đa 7 lớp độ sâu mỗi pixel, cắt theo mặt phẳng đang kéo, lấy màu mặt cắt từ nhãn và nội suy CT trên CPU. Giảm độ phân giải lúc di chuyển, vẽ lại khi dừng khoảng 125 ms. Không dùng ảnh dựng sẵn.

### Thời gian đồng bộ

`npm run preview`, Chromium 159.0.8154.6, 1366 × 768, 3D + CT, 8 bước làm nóng, sau đó 80 sự kiện cuộn và 80 di chuyển tay nắm. Mỗi bước đợi ảnh CT, lớp 3D, tay nắm và thanh lát thay đổi đồng bộ rồi đợi `requestAnimationFrame` kế tiếp. Đây là phép thử DOM tự động, không phải đo quang học độ trễ đầu vào đến màn hình. Khi dùng trình kết xuất CPU, tách số trước và sau khi đợi khung hình để thấy chi phí ghép hình.

| Cấu hình thử | P95 tính và vẽ, kéo / cuộn | P95 qua rAF tiếp, kéo / cuộn | Lượt ≥ 50 ms qua rAF | Tải đến bản đầy đủ ở máy cục bộ |
| --- | ---: | ---: | ---: | ---: |
| [Trình duyệt mặc định, tự chọn CPU](qa/bench-native.json) | 15,0 / 13,0 ms | 18,1 / 17,7 ms | 0/160 | 1.911 ms |
| [Tắt GPU, CPU](qa/bench-cpu.json) | 14,5 / 10,3 ms | 18,5 / 16,8 ms | 0/160 | 1.561 ms |
| [Ép ghép hình qua SwiftShader, ứng dụng chọn CPU](qa/bench-swiftshader.json) | 23,6 / 21,8 ms | 99,8 / 93,3 ms | 159/160 | 3.142 ms |

Mốc 50 ms đạt ở hai cấu hình đầu, không đạt khi ép SwiftShader. Không có GPU vật lý để đo đối chứng. Các giá trị tải cục bộ không dự báo thời gian tải từ Pages qua mạng di động.

## G. Kiểm tra trên GitHub Pages

[Ảnh chụp 1440 × 900](milestones/g.png) · [Bản công khai](https://imnguy06.github.io/anatoslice/) · [Lần triển khai đầu](https://github.com/imnguy06/anatoslice/actions/runs/51986262635). Chỉ tải thư mục dist lên Pages. Không dùng máy chủ tính toán hay dịch vụ triển khai thứ hai.

- **Triển khai**: [job kiểm thử](https://github.com/imnguy06/anatoslice/actions/runs/51986262635/job/160733947106) chạy Node.js 24.24.0, npm ci, lint, 44/44 Vitest, check:refs và build. [Job Pages](https://github.com/imnguy06/anatoslice/actions/runs/51986262635/job/160734218901) thành công. Bản ngoại tuyến 81441246c30e8aa1050e có 36 tệp cốt lõi và 10 tệp tùy chọn.
- **Tài nguyên**: [trang gốc và 48 tệp](qa/live-assets.json) đều HTTP 200 và khớp bản dựng, gồm cả 404.html, sw.js, phông chữ, mesh và ba bộ CT. Tổng 47.890.097 byte (47,89 MB); tệp lớn nhất 12.425.067 byte (12,43 MB). Cách kiểm lại: `npm run build`, sau đó `npm run check:pages` từ cùng phiên bản.
- **Thao tác thực tế**: [Chromium, CPU](qa/live.json) đạt 9 nhóm, 48 URL; [WebGL 2 qua SwiftShader](qa/live-webgl.json) đạt 6 nhóm, 38 URL. Không ghi nhận lỗi HTTP, lỗi trang hoặc yêu cầu gửi dữ liệu trong các luồng được thử. Đã kiểm tra hai chiều chọn cấu trúc và đổi lát, MPR, lát xiên, W/L, đo, xuất PNG, ngắt mạng, mở hai ca và thả tệp mẫu. Không thử với thông tin bệnh nhân thật.
- **Tốc độ trên Pages**: [Chromium mặc định 1366 × 768, trình dựng CPU](qa/bench-live-native.json), 80 thao tác kéo và 80 cuộn sau làm nóng. P95 đến khung hình tiếp theo là 29,6 ms khi kéo và 19,4 ms khi cuộn, tối đa 34,5 và 26,4 ms. Không lượt nào trong 160 lượt chạm ngưỡng 50 ms. Lần chạy này tải xong bản đầy đủ sau 1,925 giây. Kết quả riêng lần đo, không phải cam kết cho mọi thiết bị hoặc đường truyền.
- **Nguồn**: không thêm nguồn y khoa. `npm run check:refs` đạt 15 nguồn, 76 mục, không trùng hay mồ côi. Cả 30/30 cấu trúc, 30/30 câu hỏi và 2/2 ca đều có nguồn đã đối chiếu. Không còn hàng đánh dấu [CẦN NGUỒN] trong nội dung học. Tài liệu kỹ thuật mới: [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [giới hạn Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) và [ghi công, giấy phép](../NOTICE.md).

## Rà soát giao diện

Định hướng: sinh viên học bằng một điểm giải phẫu liên kết trên hai khung. Giao diện lấy cách bố trí của máy trạm đọc phim, giữ vùng điều khiển tối và gọn để người học tập trung vào CT và mô hình. Dấu hiệu nhận biết là tay nắm xanh ngọc trên mặt cắt đi cùng tâm ngắm của lát CT.

Đây là sản phẩm xây mới, không có giao diện cũ để so sánh. Có thể đối chiếu [khung 3D ban đầu](milestones/b.png) với [bản hoàn thiện](milestones/g.png). Quy trình dựa trên [unslop của Damir Sokolovsky](https://github.com/heydamir/unslop), có điều chỉnh theo chức năng y khoa.

| Hạng mục | Quyết định và cách kiểm tra |
| --- | --- |
| Khoảng cách | Dùng nút công cụ 32 px và nhóm theo thao tác. Cột tên, biểu tượng và nút mắt thẳng hàng để dò cấu trúc theo chiều dọc. |
| Màu | Nền #0E1114, bảng #151A1F, nhấn #2BB5A0. Dùng thêm đường viền, tên, điểm đánh dấu và dấu chọn để không buộc người học phân biệt màu. |
| Biểu tượng | Dùng bộ nét Lucide kèm mô tả thao tác. Nút ẩn nhãn và đặt lại luôn có phím tắt. |
| Câu chữ | Đặt tên theo tác vụ: Khám phá, Trắc nghiệm, Ca lâm sàng, Đọc phim. Phân biệt phim tham chiếu và bệnh cảnh minh họa khác người. |
| Chữ và số | Inter có dấu tiếng Việt cho văn bản. IBM Plex Mono cho HU, W/L, vị trí lát và tọa độ để số không nhảy cột. |
| Bố cục | Cây bên trái, hai khung ở giữa, thông tin và trích dẫn bên phải. Thu bảng khi màn hình hẹp, cho đổi thứ tự, thay đổi kích thước và phóng riêng từng khung. |
| Điều khiển | Viền mảnh, góc nút 5 px, chỉ báo tiêu điểm khi dùng bàn phím. Hướng và thước tỷ lệ nằm sát mép để không che giải phẫu ở tâm ảnh. |
| Ảnh | Lát CT lấy từ volume, 3D từ nhãn trong cùng nghiên cứu. Không tạo ảnh minh họa bằng AI và không sử dụng lời nhắc tạo ảnh. |
| Chuyển động | Phản hồi màu trong 140 ms, di chuyển camera khi định vị. Tôn trọng tùy chọn giảm chuyển động; không thêm hiệu ứng chuyển cảnh giữa các lát. |

## Giới hạn và giai đoạn 2

- **Kiểm duyệt**: cần giảng viên chẩn đoán hình ảnh rà từng nhãn, diễn giải, ca và bản dịch. Đối chiếu DOI/PMID và kiểm tra nhãn không thể thay thế bước này.
- **Thiết bị**: cần đo trên GPU vật lý, iPad và máy cấu hình thấp, nhất là trường hợp ghép hình phần mềm chậm. Đã có điều khiển bàn phím, chỉ báo tiêu điểm và thử kích thước màn hình, chưa chứng nhận tuân thủ WCAG AA toàn diện.
- **Ca lâm sàng**: không được diễn giải hai CT như phim trước và sau điều trị của một người. [Nguồn ảnh](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0; metadata bên trong bản tải ghi Apache 2.0. Đã giữ ghi công và cả văn bản giấy phép. Cần làm rõ khác biệt với tác giả trước khi tái sử dụng rộng hơn.
- **Dữ liệu riêng**: không ghép mô hình atlas lên phim người khác. Chưa xử lý DICOM nén, đa khung hoặc ảnh nguồn xiên. Chỉ mở tệp đã ẩn danh.
- **Mở rộng**: ưu tiên bộ đa phương thức đã đồng đăng ký để so sánh MRI T1/T2 hoặc CT/MRI. Sau đó mới thêm hình chiếu mô phỏng từ CT, ghi rõ không phải phim X-quang thật, rồi thêm vùng đầu não bằng cấu hình riêng.
