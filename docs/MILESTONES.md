# AnatoSlice | Biên bản nghiệm thu

Mỗi ảnh được chụp từ bản chạy tại mốc tương ứng, không dùng để vẽ lát CT trong trình xem. Thời gian và sai số kiểm thử kỹ thuật không phải kết quả thẩm định lâm sàng.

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
