# AnatoSlice | Biên bản nghiệm thu

Ngày 27/12/2026 · [Mở AnatoSlice](https://imnguy06.github.io/anatoslice/) · [Mã nguồn và cách chạy](https://github.com/imnguy06/anatoslice) · [Trạng thái triển khai](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml)

[Mở chế độ rà soát](https://imnguy06.github.io/anatoslice/#review) · [Phiếu 236 mục và 39 tài liệu](REVIEW.md) · [18 ảnh đối chiếu mô hình](ALIGNMENT.md) · [Kiểm tra lại DOI và PMID](qa/online-identifiers.json)

Từng ảnh được chụp từ bản chạy ở mốc tương ứng. Ứng dụng nội suy CT và MRI trực tiếp từ volume, không dùng ảnh chụp để tạo lát cắt. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Các kết quả hình học, tốc độ và kiểm tra nguồn không phải thẩm định lâm sàng.

## Kết quả theo phiên bản

Đã chạy lại `npm test` và `npm run check:refs` trên từng commit A đến K trong thư mục tạm riêng. [Nhật ký 11 mốc](qa/milestones.json) ghi mã phiên bản, số kiểm thử, kết quả kiểm tra nguồn và danh sách ID kèm URL mới ở mỗi mốc. Cột cuối chỉ đếm lần đầu một nguồn xuất hiện trong danh mục. Số mục không tính bản ghi cấu hình atlas.

[Chương trình chạy lại](../scripts/replay-milestones.mjs) dùng Node.js 20.20.2 trong lần kiểm tra này. Mốc A chưa có trình xem nên kiểm tra HTTP 200 và định dạng của trang hình học cùng năm tài nguyên. B đến K đều qua `npm run build`. Các lần dựng lại dùng chung bộ phụ thuộc sau khi kiểm tra phiên bản và mã toàn vẹn trong từng lockfile. Số byte trong nhật ký là của bản dựng tạm, không phải số byte phục vụ từ Pages. Xem [kết quả bản công khai](#kiểm-tra-bản-mở-rộng-trên-github-pages) để đánh giá phiên bản hiện tại.

| Mốc và commit | Ảnh | Vitest | check:refs | Nguồn y khoa mới |
| --- | --- | ---: | --- | ---: |
| [A · Hình học](https://github.com/imnguy06/anatoslice/commit/2942c93ee3fee22b45ed6076e9ca08038d558955) | [Giao tuyến](milestones/a.png) | 17/17 | Đạt, 2 nguồn, 0 mục | 2 |
| [B · Cắt 3D](https://github.com/imnguy06/anatoslice/commit/b4a6a1d4e5237d05000bb98c46646aa595e8f402) | [Mặt phẳng](milestones/b.png) | 17/17 | Đạt, 9 nguồn, 36 mục | 7 |
| [C · Đồng bộ](https://github.com/imnguy06/anatoslice/commit/6afbd18a5a6ec7798b39aca6041a5a6af8cf878a) | [MPR](milestones/c.png) | 22/22 | Đạt, 9 nguồn, 36 mục | 0 |
| [D · Đo và chọn](https://github.com/imnguy06/anatoslice/commit/b28e8bab29b932cef483f75ee705f8c741384575) | [Thước đo](milestones/d.png) | 28/28 | Đạt, 11 nguồn, 38 mục | 2 |
| [E · Học](https://github.com/imnguy06/anatoslice/commit/6fdd824706ada39352f28076d3b16064c6e65b53) | [Câu hỏi](milestones/e.png) | 34/34 | Đạt, 15 nguồn, 76 mục | 4 |
| [F · So sánh và ngoại tuyến](https://github.com/imnguy06/anatoslice/commit/b677955e002da17850173f8b108691a8604242d1) | [Hai cửa sổ](milestones/f.png) | 44/44 | Đạt, 15 nguồn, 76 mục | 0 |
| [G · GitHub Pages](https://github.com/imnguy06/anatoslice/commit/49736c4e2fb5c4cb429c7368d8464b8a72643bb3) | [Bản công khai](milestones/g.png) | 44/44 | Đạt, 15 nguồn, 76 mục | 0 |
| [H · Não, bụng và ca thận](https://github.com/imnguy06/anatoslice/commit/67874133ed4a8626f22e5e90b5570fe6e0ce2e1a) | [MRI và nhãn](milestones/h.png) | 44/44 | Đạt, 15 nguồn, 76 mục | 0 (bổ sung ở I) |
| [I · Đa phương thức](https://github.com/imnguy06/anatoslice/commit/6a4864147978eb925b04d6164b381102cf3c9bf7) | [T1 và T2](milestones/i-compare.png) | 57/57 | Đạt, 30 nguồn, 233 mục | 15 |
| [J · Phim riêng](https://github.com/imnguy06/anatoslice/commit/c0f24135f98a9295a08715e7d07a1ffd99216067) | [Hai chuỗi thử](milestones/j.png) | 73/73 | Đạt, 37 nguồn, 236 mục | 7 |
| [K · Rà soát chuyên môn](https://github.com/imnguy06/anatoslice/commit/8536cd912490b955c0ee42c9329af2ab4e59d8d4) | [Phiếu trên MRI](milestones/k.png) | 82/82 | Đạt, 39 nguồn, 236 mục | 2 |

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

- Không thêm nguồn y khoa. Đối chiếu lại bằng `npm run verify:refs`: 9 cặp DOI/PMID khớp Crossref và PubMed E-utilities; 2 DOI Zenodo xác nhận bởi DataCite sau khi Crossref trả 404; 2 tài liệu thuật ngữ; 2 điều khoản DICOM dùng biên nhận đã lưu. Xem [hồ sơ có URL, trạng thái, dấu thời gian và mã băm](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/src/data/verification.json). Việc khớp định danh không thay thế đánh giá nội dung của giảng viên.
- `npm run check:refs` đạt 15 nguồn cho 76 mục: 30 cấu trúc, 30 câu, 2 ca, 6 bước đọc, 6 cửa sổ và 2 mục ảnh học. 44/44 Vitest và lint đạt. Có thử thêm bộ dữ liệu thuần cấu hình, cố ý bỏ nguồn, đổi ID nhãn, cắt cụt tệp và kiểm tra cả hai cách trình duyệt nhận gzip.
- [Kiểm thử CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/smoke.json): 9 nhóm đạt, 47 URL, không lỗi HTTP hay yêu cầu gửi tệp. Đã ngắt mạng, tải lại trang, mở hai ca sau khi lưu, thả NIfTI mẫu, kiểm tra localStorage và Cache Storage. Đã kiểm tra bố cục từ 360 × 780 tới 1440 × 900 trên Chromium, không phải máy tính bảng vật lý. [Kiểm thử WebGL 2](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/webgl.json): dựng bằng SwiftShader, 6 nhóm chức năng, không dùng kết quả ấy để suy ra tốc độ GPU thật.
- Bản F: 47.831.369 byte. Dịch vụ ngoại tuyến chỉ nhận GET thuộc danh sách tệp đi kèm. Phiên bản cache phụ thuộc nội dung. Chế độ nhẹ dựng từ GLB, giữ tối đa 7 lớp độ sâu mỗi pixel, cắt theo mặt phẳng đang kéo, lấy màu mặt cắt từ nhãn và nội suy CT trên CPU. Giảm độ phân giải lúc di chuyển, vẽ lại khi dừng khoảng 125 ms. Không dùng ảnh dựng sẵn.

### Thời gian đồng bộ

`npm run preview`, Chromium 159.0.8154.6, 1366 × 768, 3D + CT, 8 bước làm nóng, sau đó 80 sự kiện cuộn và 80 di chuyển tay nắm. Mỗi bước đợi ảnh CT, lớp 3D, tay nắm và thanh lát thay đổi đồng bộ rồi đợi `requestAnimationFrame` kế tiếp. Đây là phép thử DOM tự động, không phải đo quang học độ trễ đầu vào đến màn hình. Khi dùng trình kết xuất CPU, tách số trước và sau khi đợi khung hình để thấy chi phí ghép hình.

| Cấu hình thử | P95 tính và vẽ, kéo / cuộn | P95 qua rAF tiếp, kéo / cuộn | Lượt ≥ 50 ms qua rAF | Tải đến bản đầy đủ ở máy cục bộ |
| --- | ---: | ---: | ---: | ---: |
| [Trình duyệt mặc định, tự chọn CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-native.json) | 15,0 / 13,0 ms | 18,1 / 17,7 ms | 0/160 | 1.911 ms |
| [Tắt GPU, CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-cpu.json) | 14,5 / 10,3 ms | 18,5 / 16,8 ms | 0/160 | 1.561 ms |
| [Ép ghép hình qua SwiftShader, ứng dụng chọn CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-swiftshader.json) | 23,6 / 21,8 ms | 99,8 / 93,3 ms | 159/160 | 3.142 ms |

Mốc 50 ms đạt ở hai cấu hình đầu, không đạt khi ép SwiftShader. Không có GPU vật lý để đo đối chứng. Các giá trị tải cục bộ không dự báo thời gian tải từ Pages qua mạng di động.

## G. Kiểm tra trên GitHub Pages

[Ảnh chụp 1440 × 900](milestones/g.png) · [Bản công khai](https://imnguy06.github.io/anatoslice/) · [Lần triển khai đầu](https://github.com/imnguy06/anatoslice/actions/runs/51986262635). Chỉ tải thư mục dist lên Pages. Không dùng máy chủ tính toán hay dịch vụ triển khai thứ hai.

- **Triển khai**: [job kiểm thử](https://github.com/imnguy06/anatoslice/actions/runs/51986262635/job/160733947106) chạy Node.js 24.24.0, npm ci, lint, 44/44 Vitest, check:refs và build. [Job Pages](https://github.com/imnguy06/anatoslice/actions/runs/51986262635/job/160734218901) thành công. Bản ngoại tuyến 81441246c30e8aa1050e có 36 tệp cốt lõi và 10 tệp tùy chọn.
- **Tài nguyên**: [trang gốc và 48 tệp](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/live-assets.json) đều HTTP 200 và khớp bản dựng, gồm cả 404.html, sw.js, phông chữ, mesh và ba bộ CT. Tổng 47.890.097 byte (47,89 MB); tệp lớn nhất 12.425.067 byte (12,43 MB). Cách kiểm lại: `npm run build`, sau đó `npm run check:pages` từ cùng phiên bản.
- **Thao tác thực tế**: [Chromium, CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/live.json) đạt 9 nhóm, 48 URL; [WebGL 2 qua SwiftShader](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/live-webgl.json) đạt 6 nhóm, 38 URL. Không ghi nhận lỗi HTTP, lỗi trang hoặc yêu cầu gửi dữ liệu trong các luồng được thử. Đã kiểm tra hai chiều chọn cấu trúc và đổi lát, MPR, lát xiên, W/L, đo, xuất PNG, ngắt mạng, mở hai ca và thả tệp mẫu. Không thử với thông tin bệnh nhân thật.
- **Tốc độ trên Pages**: [Chromium mặc định 1366 × 768, trình dựng CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-live-native.json), 80 thao tác kéo và 80 cuộn sau làm nóng. P95 đến khung hình tiếp theo là 29,6 ms khi kéo và 19,4 ms khi cuộn, tối đa 34,5 và 26,4 ms. Không lượt nào trong 160 lượt chạm ngưỡng 50 ms. Lần chạy này tải xong bản đầy đủ sau 1,925 giây. Kết quả riêng lần đo, không phải cam kết cho mọi thiết bị hoặc đường truyền.
- **Nguồn**: không thêm nguồn y khoa. `npm run check:refs` đạt 15 nguồn, 76 mục, không trùng hay mồ côi. Cả 30/30 cấu trúc, 30/30 câu hỏi và 2/2 ca đều có nguồn đã đối chiếu. Không còn hàng đánh dấu [CẦN NGUỒN] trong nội dung học. Tài liệu kỹ thuật mới: [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [giới hạn Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) và [ghi công, giấy phép](../NOTICE.md).

## H. Dựng thêm ba bộ ảnh và kiểm tra giao tuyến

[MRI não](milestones/h.png) · [CT bụng chậu](milestones/h-abdomen.png) · [CT ca thận](milestones/h-renal.png). Dùng [công cụ dựng](../scripts/prepare-data/) để nạp ảnh và nhãn cùng không gian, xuất hai mức ảnh, GLB nén và ba giao tuyến mỗi bộ. So sánh tâm voxel và affine của từng chuỗi, kiểm tra điểm neo thuộc đúng mã nhãn trước khi đưa vào bài học.

| Bộ ảnh | Dữ liệu sử dụng | Mẫu kiểm tra | P95 / lớn nhất tới biên nhãn (mm) |
| --- | --- | ---: | ---: |
| [Não](qa/brain.json) | T1/T2 đối xứng 2009c, 1 mm, 40 nhãn | 467.325 | 0,1916 / 0,4999 |
| [Bụng và chậu](qa/abdomen.json) | CT s0193, 1,5 mm, 28 nhãn | 423.026 | 0,3223 / 0,8717 |
| [Ca nang thận](qa/renal.json) | CT s0150, 2 nhãn | 21.757 | 0,3264 / 0,6774 |

- **Nguồn ảnh**: [TotalSegmentator v2](https://zenodo.org/records/10047292) như A; mới dùng [ICBM 152 2009c đối xứng](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009), [CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) và [Manera và cộng sự, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/). [Giữ riêng điều khoản MNI](../public/MNI-COPYING.txt). CC0 cho nhãn không thay giấy phép ảnh nền. T1/T2 là ảnh trung bình, không phải hai chuỗi của một bệnh nhân.
- **Kiểm tra**: 44/44 Vitest; `check:refs` đạt 15 nguồn cho 76 mục đang hiển thị. H chỉ đóng gói bộ ảnh mới và ghi công trong [NOTICE](../NOTICE.md), chưa bật trong bộ chọn; I đăng ký nguồn và nội dung. [Phép đo](../scripts/prepare-data/audit.py) lấy mọi đỉnh và trọng tâm tam giác sau giải nén như A, không đo độ chính xác của người gán nhãn.

## I. MRI, X-quang mô phỏng và ba vùng học

[Não](milestones/i.png) · [T1 / T2](milestones/i-compare.png) · [MPR](milestones/i-mpr.png) · [Tablet mô phỏng](milestones/i-tablet.png) · [Bụng chậu](milestones/i-abdomen.png) · [Ca thận](milestones/i-renal.png) · [Hình chiếu DRR](milestones/i-drr.png). T1 và T2 dùng chung điểm cắt và có cửa sổ riêng; đơn vị tương đối. DRR cộng dồn suy giảm dọc tia song song qua CT, tính trong Web Worker, cho đổi góc từ −90° đến 90°. Một điểm ảnh có thể chồng nhiều cấu trúc, không thể đọc nó như một voxel.

- **Nguồn 1–3**: đăng ký [ICBM](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009), [CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) và [bài báo CerebrA](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/) đã dùng cho H.
- **Nguồn 4–7**: [Joseph, bảng 1 về tín hiệu MRI](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [Telford & Vattoth, các nhân sâu](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [Tubbs và cộng sự, hải mã](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [Marcus và cộng sự, mốc giải phẫu trên CT đầu](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf).
- **Nguồn 8–9**: [Pannu & Oliphant, khoang bụng](https://pmc.ncbi.nlm.nih.gov/articles/PMC4584112/) và [Kobayashi và cộng sự, bệnh sử minh họa](https://pmc.ncbi.nlm.nih.gov/articles/PMC8889350/). Bài báo mô tả bên phải; bài tập mở CT của người khác có nhãn bên trái. Không dùng bệnh sử để suy ra bên tổn thương trên phim này.
- **Nguồn 10–12**: [Staub & Murphy, nguyên lý DRR](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/), [Paalvast và cộng sự, DRR từ CT ngực](https://pmc.ncbi.nlm.nih.gov/articles/PMC12572527/), [Yepes-Velasco và cộng sự, tập đọc phim có hệ thống](https://pmc.ncbi.nlm.nih.gov/articles/PMC13081502/). Trình tự học không phải phác đồ lâm sàng.
- **Nguồn 13–15**: DICOM [nhóm chức năng đa khung](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.6.16.html), [cách mã hóa](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_8.2.html), [bảng chuyển đổi](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.11.html).
- **Kiểm tra**: 57/57 Vitest; `check:refs` đạt 30 nguồn, 233 mục. [Kiểm thử](../tests/modalities.test.ts) kiểm lưới RAS, ảnh xem trước, nhãn, phía cơ thể, các đường chiếu và đồng bộ chuỗi. Chọn **Cài đặt → Lưu mọi bộ ảnh** khi có mạng để dùng các vùng và ca ngoại tuyến.

## J. Tệp NIfTI, DICOM và so sánh đã căn chỉnh

[Cửa sổ hai chuỗi](milestones/j.png) · [Kiểm thử bộ giải mã](../tests/import.test.ts). Chỉ đọc sau khi người dùng xác nhận. Web Worker tổ chức lát theo tọa độ, kiểm tra hình học, giải mã, nội suy trục xiên về RAS và chuyển kết quả về bộ nhớ tạm. Tệp riêng không được ghép atlas, lưu trong cache hoặc đưa vào báo cáo nhận xét.

- **Bốn nguồn DICOM**: [hệ quy chiếu](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.4.html), [đoạn byte](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.2.html), [bộ giải mã RLE](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.3.2.html), [tiêu đề RLE](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.5.html).
- **Ba nguồn NIfTI**: [qform và sform](https://nifti.nimh.nih.gov/nifti-1/documentation/nifti1fields/nifti1fields_pages/qsform.html), [NIfTI-1 FAQ](https://nifti.nimh.nih.gov/nifti-1/documentation/faq/), [NIfTI-2](https://nifti.nimh.nih.gov/nifti-2/). [Biên nhận cho các tiêu chuẩn](../scripts/standard-evidence.json).
- **Kiểm tra**: 73/73 Vitest; `check:refs` đạt 37 nguồn, 236 mục. Dùng [tệp tổng hợp](../tests/phantoms/) cho DICOM thô, RLE, JPEG thường và không mất dữ liệu, JPEG-LS, JPEG 2000, đa khung, NIfTI xiên và so cặp. Chặn trường hợp thiếu xác nhận, lệch hệ hoặc không đủ phần chồng. Không tự đăng ký CT với MRI.

## K. Phiếu giảng viên và kiểm tra trước công bố

[Phiếu tương tác](https://imnguy06.github.io/anatoslice/#review) · [Bản Markdown](REVIEW.md) · [Mốc giải phẫu](milestones/k.png) · [Đáp án](milestones/k-quiz.png) · [Ca dịch màng ngoài tim](milestones/k-case.png) · [Điện thoại mô phỏng](milestones/k-mobile.png). Trạng thái mặc định là **Chưa duyệt**. Có thể di chuyển trên phim, về mốc, đánh dấu và ghi đề xuất. Các nhận xét ở lại trên trình duyệt, tách khỏi lịch sử ôn tập. Muốn trả lại cho người soạn phải chọn **Xuất nhận xét · Markdown** rồi tự gửi tệp.

- **Hai nguồn mới**: [ESC 2025, §11.7.3, §11.8.2 và bảng 17](https://academic.oup.com/eurheartj/article/46/40/3952/8234483) về tràn dịch và chèn ép tim, [bài tiếng Việt về hồi hải mã](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261) chỉ dùng cho thuật ngữ. Bài thứ hai in năm 2012, xuất bản trực tuyến năm 2022 theo tạp chí và [Crossref](https://api.crossref.org/works/10.55046/vjrnm.7.261.2012).
- **Độ phủ**: 98/98 mục cấu trúc, 98/98 câu hỏi, 3/3 ca, 24/24 bước đọc, 6/6 cửa sổ CT và 7/7 lưu ý kỹ thuật có nguồn. Đây là số mục theo vùng, không phải 98 thuật ngữ khác nhau. Không còn mục đánh dấu `[CẦN NGUỒN]` trong dữ liệu học. [Danh mục](../src/data/references.json) có 39 bản ghi, không trùng hay mồ côi.
- **Định danh**: [biên nhận của trình kiểm tra](../src/data/verification.json) chứa 21 DOI tại Crossref, 3 DOI dữ liệu được DataCite xác nhận sau khi Crossref trả 404 và 19 PMID khớp PubMed E-utilities. 19 PMID là của các bài đã có DOI. 15 tài liệu không gắn DOI/PMID có biên nhận nội dung. Lượt cập nhật hàng loạt bằng CLI bị [Crossref giới hạn, HTTP 429](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/), không ghi đè biên nhận. [Lượt kiểm tra độc lập](qa/online-identifiers.json) đối chiếu lại đủ 24/24 DOI và tên tài liệu, 19/19 PMID, tên bài và DOI.
- **Kiểm tra tại máy**: lint, 82/82 Vitest, `check:refs`, `worksheet -- --check` và build đạt. CI chặn phiếu lệch nội dung. [Kiểm thử phiếu](../tests/faculty.test.ts) đọc nhãn từ thể tích ở các mốc. [Kiểm thử trình duyệt](qa/review.json) lần theo 236 đường dẫn, bao gồm hướng, vị trí, nhãn, nguồn, đáp án, ca và các góc chiếu tương ứng.
- **Khả năng tiếp cận**: [axe-core và bàn phím](qa/access.json) kiểm tra 16 trạng thái và 5 chuỗi phím sau khi sửa tên truy cập và gạch chân liên kết. Không phát hiện vi phạm tự động. Các trường hợp `reviewManually` về độ tương phản, nội dung canvas và trình đọc màn hình vẫn cần người kiểm tra.
- **Tốc độ cục bộ**: Chromium mặc định 1366 × 768 dùng CPU. P95 kéo / cuộn qua rAF lần lượt là [22,9 / 17,0 ms cho CT ngực](qa/bench-native.json), [16,8 / 18,5 ms cho CT bụng](qa/bench-native-abdomen.json), [23,2 / 18,3 ms cho T1](qa/bench-native-brain.json) và [29,6 / 17,2 ms cho T2](qa/bench-native-brain-t2.json). Không có lượt nào trong 640 lượt đạt hoặc vượt 50 ms. Cùng phương pháp như F.

## Kiểm tra bản mở rộng trên GitHub Pages

[Trình xem trên máy tính](milestones/k-live.png) · [Phiếu trên WebKit dọc](milestones/k-live-tablet.png) · [Lần triển khai mã ứng dụng đã đo](https://github.com/imnguy06/anatoslice/actions/runs/51996754724). Hai job kiểm tra và phát hành đều thành công. Phiên bản này giữ phiếu mở khi xoay màn hình và sửa dòng chữ bị cắt trong ô chọn của WebKit. Không thêm nguồn y khoa so với K.

- **Bản dựng**: 109.850.063 byte (109,85 MB), tệp lớn nhất 14.658.108 byte, GLB lớn nhất 2.105.868 byte. [Trang gốc và 70 tệp](qa/live-assets.json) trả HTTP 200 và khớp bản dựng. Service Worker `3d3b6a3b8196d5106683` lưu 41 tệp ban đầu và có 27 tệp tùy chọn. Dùng **Cài đặt → Lưu mọi bộ ảnh** trước khi học ngoại tuyến ở vùng khác.
- **Thao tác trên Pages**: [Chromium dùng CPU](qa/live.json) qua 17 nhóm trên 70 URL, [WebGL 2 qua SwiftShader](qa/live-webgl.json) qua 13 nhóm trên 65 URL. Đã thử kéo và cuộn hai chiều, MPR, nghiêng, chọn cấu trúc từ hai phía, W/L, đo, xuất ảnh, DRR, đổi vùng, so T1/T2, tệp riêng tổng hợp và xuất nhận xét. Luồng CPU còn kiểm tra tải lại không mạng, kéo thả và màn hình nhỏ. Không ghi nhận lỗi HTTP, lỗi trang, yêu cầu bên thứ ba hay tải dữ liệu lên trong các luồng đã thử.
- **Đối chiếu hình học**: [18 ảnh cắt theo ba hướng](ALIGNMENT.md) có số lát kèm theo để kiểm tra lại. Mã SHA-256 của 6 GLB khớp với báo cáo tương ứng. Trên 1.310.940 điểm đo, P95 của từng bộ nằm trong khoảng 0,1916 đến 0,5025 mm, lớn nhất toàn bộ 0,9312 mm. Mốc so sánh là biên của nhãn nội suy, không phải giải phẫu được chuyên gia xác nhận.
- **Phiếu chuyên môn**: [236/236 liên kết](qa/live-review.json) mở đúng mục và khớp với danh sách của [phiếu song ngữ](REVIEW.md). Phép thử kiểm tra cả dữ liệu hiển thị, chẳng hạn số lát, mã nhãn, nguồn, đáp án hoặc góc chiếu theo loại mục. Mỗi mục vẫn ở trạng thái **Chưa duyệt** trên một trình duyệt mới.
- **Cảm ứng**: [Chromium](qa/live-tablet-chromium.json) qua 7 nhóm, [WebKit](qa/live-tablet-webkit.json) qua 5 nhóm trên Linux, mô phỏng 1080 × 810 và 810 × 1080. Cả hai giữ mục đang xem qua lần xoay, đổi lát, MPR, DRR và T1/T2. Chỉ Chromium đã thử thêm kéo tay nắm, xoay một ngón và phóng hai ngón. Khi thử nhanh, một cú chạm ngay sau thao tác vuốt có thể không được nhận; lần kiểm tra dùng điểm dừng ổn định trước khi thả tay. Chưa thử trên iPad vật lý.
- **Khả năng tiếp cận**: [16 trạng thái và 5 chuỗi phím](qa/live-access.json) không có vi phạm do axe-core tự động phát hiện. Có 11 trạng thái cần xem lại độ tương phản. Theo [công thức W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) và [các màu CSS](../src/index.css), chữ chú thích nguồn trên nền bảng đạt 9,82:1, chữ của dòng đang chọn đạt 7,06:1 và ba ký hiệu RAS trên nền trống đạt 12,13:1. Chưa thể suy rộng sang chữ trên nền ảnh thay đổi, nội dung bị che, các thao tác phóng lớn hoặc trình đọc màn hình.

### Tốc độ trên bản công khai

[Chương trình đo](../scripts/bench.mjs) chạy tuần tự trên [GitHub Pages](https://imnguy06.github.io/anatoslice/) bằng Chromium 159.0.8154.6 mặc định, khung 1366 × 768, trình dựng CPU và Canvas 2D. Dùng chế độ hai khung, ảnh đầy đủ, lát ngang. Mỗi loại thao tác có 8 lần làm nóng, sau đó đếm 80 lần cập nhật ảnh, tay nắm, thanh lát và lớp 3D đồng bộ đến lần gọi `requestAnimationFrame` kế tiếp. P95 là thời gian mà ít nhất 95% lượt trong nhóm không vượt quá. Thời gian tải ban đầu không tính vào phép đo thao tác.

| Bộ ảnh và nhật ký | P95 kéo | P95 cuộn | Lâu nhất khi kéo / cuộn | Lượt ≥ 50 ms |
| --- | ---: | ---: | ---: | ---: |
| [CT lồng ngực](qa/bench-live-native.json) | 19,3 ms | 17,5 ms | 47,3 / 28,4 ms | 0/160 |
| [CT bụng và chậu](qa/bench-live-native-abdomen.json) | 17,4 ms | 16,8 ms | 33,0 / 20,3 ms | 0/160 |
| [MRI não T1](qa/bench-live-native-brain.json) | 22,1 ms | 18,5 ms | 33,3 / 43,5 ms | 0/160 |
| [MRI não T2](qa/bench-live-native-brain-t2.json) | 22,2 ms | 18,3 ms | 33,1 / 42,7 ms | 0/160 |

Cả 640 lượt dưới 50 ms ở cấu hình này. Đây là phép đo tự động ở trình duyệt sau khi tải xong, không phải độ trễ từ ngón tay đến màn hình vật lý. [Phép thử ép SwiftShader ở mốc F](#thời-gian-đồng-bộ) từng vượt ngưỡng; việc WebGL 2 qua kiểm tra chức năng không có nghĩa là mọi cấu hình đều đạt tốc độ đó. Chưa có số đo trên GPU vật lý, iPad hay các tệp riêng kích thước lớn.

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

## Giới hạn và hướng tiếp theo

- **Kiểm duyệt**: cần giảng viên chẩn đoán hình ảnh rà từng nhãn, diễn giải, ca và bản dịch. Đối chiếu DOI/PMID và kiểm tra nhãn không thể thay thế bước này.
- **Thiết bị**: cần đo trên GPU vật lý, iPad và máy cấu hình thấp, nhất là trường hợp ghép hình phần mềm chậm. Đã thử nhiều cỡ khung nhìn và tự động kiểm tra giao diện, chưa chứng nhận tuân thủ WCAG AA toàn diện.
- **Ca lâm sàng**: không được diễn giải hai CT như phim trước và sau điều trị của một người. [Nguồn ảnh](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0; metadata bên trong bản tải ghi Apache 2.0. Đã giữ ghi công và cả văn bản giấy phép. Cần làm rõ khác biệt với tác giả trước khi tái sử dụng rộng hơn.
- **Dữ liệu riêng**: không ghép mô hình atlas lên phim người khác. Chỉ mở tệp đã ẩn danh, đúng các [kiểu được hỗ trợ](../README.md#phim-riêng-tại-máy). Các thử nghiệm với tệp tổng hợp không thay thế kiểm thử tương thích nhiều hãng máy.
- **Mở rộng**: ưu tiên xử lý các đánh dấu **Cần sửa**, kiểm thử trên phần cứng thật và tìm một bộ CT/MRI cùng người đã căn chỉnh, được phép công bố. T1 và T2 của mẫu não cùng lưới; X-quang đang là hình chiếu mô phỏng từ CT, không phải phim chụp trực tiếp.
