# AnatoSlice | Biên bản nghiệm thu

Ngày 27/12/2026 · [Mở AnatoSlice](https://imnguy06.github.io/anatoslice/) · [Mã nguồn và cách chạy](https://github.com/imnguy06/anatoslice) · [Trạng thái triển khai](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml)

[Bệnh học hình ảnh, B8a–f](PATHOLOGY.md) · [Tra nguồn theo từng nội dung](SOURCES.md) · [27 ảnh đối chiếu mô hình](ALIGNMENT.md) · [Kiểm tra lại DOI và PMID](qa/online-identifiers.json) · [Giấy phép và tác giả](../NOTICE.md)

Bản hiện tại gồm Giải phẫu và Bệnh học hình ảnh. Ứng dụng nội suy CT và MRI trực tiếp từ volume; hai ca X-quang tĩnh chỉ cho phép phóng ảnh, không dựng chuỗi lát giả. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Các kết quả hình học, tốc độ và kiểm tra nguồn không phải thẩm định lâm sàng.

## Bản tích hợp ngày 27/12/2026

- **Giải phẫu**: 3 vùng, 98 cấu trúc, 98 câu hỏi, 24 bước đọc, 3 bài tìm tổn thương. [Bệnh học hình ảnh](PATHOLOGY.md) có 8 bệnh thuộc 4 hệ, trong đó có ba ca CT cũng dùng cho bài tập ở tab Giải phẫu. Hai tab không cộng thành 11 bệnh độc lập.
- **Kiểm thử tại máy**: lint, 85/85 Vitest, `npm run check:refs` và build đạt. Kiểm tra 70 nguồn trên 256 mục cấp cao, 3 atlas và 8 ca bệnh; từng bước đọc, trường lâm sàng, giấy phép, tệp ảnh và điểm neo đều được kiểm tra riêng trong [script](../scripts/prepare-cases/validate.mjs). Dữ liệu đã qua [kiểm tra siêu dữ liệu và chữ trên ảnh](qa/pixels.json), không phải chứng nhận ẩn danh.
- **Nguồn bổ sung**: sau J đã có [hướng dẫn ESC](https://academic.oup.com/eurheartj/article/46/40/3952/8234483) và [thuật ngữ hải mã, Điện quang & Y học hạt nhân Việt Nam](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261). 31 nguồn tiếp theo được ghi theo [mốc B8a–f](PATHOLOGY.md). Không còn mục đánh dấu `[CẦN NGUỒN]` trong nội dung học. Đây là kiểm tra truy vết, không phải xác nhận độc lập mọi nhận định.
- **Ảnh chụp**: ảnh A–G minh họa bản lịch sử. Ảnh giao tuyến H, màn hình MRI tại I và cửa sổ nạp tệp J đã được chụp lại trên phiên bản hiện tại. T1 và nhãn lấy từ [CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/); T2 lấy từ [Koutsouvelis](https://zenodo.org/records/15470657), không phải hai chuỗi của cùng một người. Xem [ghi công và thay đổi](../NOTICE.md).

### Bản công khai trên GitHub Pages

Đã kiểm tra [AnatoSlice](https://imnguy06.github.io/anatoslice/) sau khi [bản tích hợp f0a7424](https://github.com/imnguy06/anatoslice/commit/f0a74241efabb7328cb8bcae143707173b8c6e05) qua [kiểm thử và dựng](https://github.com/imnguy06/anatoslice/actions/runs/52054117612/job/160951777559) và [xuất bản](https://github.com/imnguy06/anatoslice/actions/runs/52054117612/job/160952140812). Kho công khai, chỉ tệp tĩnh trong dist được đưa lên Pages. Phiên bản bộ nhớ đệm `4e6b2174aad9da38d6ef` gồm 41 tệp cốt lõi và 56 tệp tải thêm.

| Kiểm tra | Bằng chứng và phạm vi |
| --- | --- |
| Tệp trên Pages | [Trang gốc và 99 tệp](qa/live-assets.json) cùng trả HTTP 200, nội dung khớp bản dựng, kể cả 404.html, phông, ảnh, GLB và Service Worker. Tổng 127.603.458 byte (127,60 MB), tệp lớn nhất 15.934.266 byte. Có 11 GLB, lớn nhất 2.105.868 byte. |
| Giải phẫu | [14 nhóm kiểm tra trên CPU](qa/live.json), gồm chọn hai chiều, lát nghiêng, MPR, W/L, đo, chú thích, xuất PNG, quiz, MRI và hình chiếu. Đã thử ngắt mạng, mở lại, thả tệp mẫu sau xác nhận và đóng tệp. Không thấy yêu cầu gửi dữ liệu hoặc liên hệ bên thứ ba trong luồng thử. |
| Bệnh học hình ảnh | [13 nhóm kiểm tra trên CPU](qa/live-pathology.json) với đủ 8 ca. Đổi lát hai chiều trên 6 volume, so sánh ảnh độc lập, bật tắt tổn thương, thử hai ảnh tĩnh, đánh dấu, chấm và ôn. Tải lại ngoại tuyến vẫn dùng được ca CT, MRI và X-quang đã lưu, kể cả ảnh đối chiếu. |
| WebGL 2 | Khi buộc dựng bằng SwiftShader, đạt [11 nhóm Giải phẫu](qa/live-webgl.json) và [12 nhóm Bệnh học hình ảnh](qa/live-pathology-webgl.json), có đủ 8 ca. Đây là kiểm tra chức năng qua phần mềm, không phải phép đo tốc độ GPU vật lý. |
| Cảm ứng | Đạt [7 nhóm trên Chromium](qa/live-tablet-chromium.json) và [5 nhóm trên WebKit](qa/live-tablet-webkit.json) khi mô phỏng màn hình ngang và dọc. Cả hai trình duyệt đều thử chuyển DWI/ADC, tắt gợi ý, chọn điểm, chẩn đoán và nộp. Chỉ Chromium thử cả kéo tay nắm và cử chỉ nhiều ngón. |
| Tiếp cận | [22 trạng thái và 6 luồng bàn phím](qa/live-access.json) trên Chromium, axe-core không phát hiện vi phạm tự động. Còn các vùng chưa kết luận về độ tương phản. Kiểm tra tự động không chứng nhận WCAG AA hay khả năng đọc canvas. |
| Tài liệu | Xuất [BibTeX](qa/anatoslice.bib) và [RIS](qa/anatoslice.ris) bằng hai nút trong thư viện công khai. Đối chiếu từng bản ghi với [dữ liệu nguồn](../src/data/references.json): mỗi tệp có 70 mục, 70 URL, 49 DOI và 40 PMID. Bản RIS trong kho được chuẩn hóa xuống dòng và bỏ khoảng trắng cuối dòng. |

**Ảnh chụp trực tiếp trên Pages**: [Giải phẫu](milestones/anatomy-live.png), [B8a · CT và mô hình](milestones/b8-live-a.png), [B8b · Đối chiếu](milestones/b8-live-b.png), [B8c · Tổn thương trên MRI](milestones/b8-live-c.png), [B8d · Tự đọc](milestones/b8-live-d.png), [kết quả](milestones/b8-live-d-result.png), [trình tự đọc](milestones/b8-live-d-checklist.png), [B8e · X-quang](milestones/b8-live-e.png), [B8f · Ghi công](milestones/b8-live-f.png), [điện thoại](milestones/b8-live-mobile.png) và [máy tính bảng](milestones/b8-live-tablet.png). Ảnh Giải phẫu dùng [Wasserthal, s0372](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), truy cập 27/12/2026, cắt vùng, dựng mesh và tô nhãn. Các ảnh B8 dùng đúng [tác giả, mã ca và điều khoản của từng mốc](PATHOLOGY.md#mốc-triển-khai-và-cách-kiểm-tra); [phần X-quang của Hellerhoff](https://commons.wikimedia.org/wiki/File:Mediale_Schenkelhalsfraktur_links_83W_-_CR_ap_-_001.jpg) giữ [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

### Thời gian đồng bộ

Trên [GitHub Pages](https://imnguy06.github.io/anatoslice/), cả 12 cấu hình đạt mục tiêu P95 dưới 50 ms cho cả kéo và cuộn. **960/960 lần kéo** và **958/960 lần cuộn** hoàn tất dưới 50 ms. Hai ngoại lệ đều là cuộn: ADC 77,2 ms và CT nang thận 53,1 ms. P95 cao nhất trong các cấu hình là 27,8 ms khi kéo và 19,0 ms khi cuộn. Không thể cam kết mọi lần đổi lát hoặc mọi thiết bị đều đạt ngưỡng này.

Phép thử chạy tuần tự trên Chromium 159.0.8154.6, màn hình 1366 × 768, chế độ mặc định tự chọn CPU. Mỗi cấu hình làm nóng 8 bước cho từng thao tác rồi ghi 80 lần kéo và 80 lần cuộn, mỗi lần đúng một lát. [Mã đo](../scripts/bench.mjs) đợi ảnh, vị trí tay nắm, thanh lát và mô hình cùng cập nhật rồi đợi khung hình kế tiếp. Số liệu tính bằng ms, không bao gồm tải dữ liệu, không phải độ trễ quang học hay phép đo GPU thật. Không thử độ trễ cuộn lát đối với hai phim đơn.

| Bộ ảnh và dữ liệu đo | P95 kéo | P95 cuộn | Kéo lâu nhất | Cuộn lâu nhất | Lượt ≥ 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Ngực · CT](qa/bench-live-native.json) | 16,8 | 17,6 | 34,8 | 41,1 | 0 |
| [Bụng và chậu · CT](qa/bench-live-native-abdomen.json) | 16,8 | 17,2 | 18,9 | 27,4 | 0 |
| [Não · MRI T1](qa/bench-live-native-brain.json) | 18,6 | 19,0 | 32,9 | 19,7 | 0 |
| [Não · MRI T2](qa/bench-live-native-brain-t2.json) | 17,0 | 16,9 | 38,8 | 17,4 | 0 |
| [Nhồi máu não · MRI DWI](qa/bench-live-native-stroke.json) | 16,9 | 18,9 | 33,0 | 47,5 | 0 |
| [Nhồi máu não · MRI ADC](qa/bench-live-native-stroke-adc.json) | 16,9 | 18,3 | 17,0 | 77,2 | 1 |
| [U thần kinh đệm · MRI T1+C](qa/bench-live-native-glioma.json) | 16,7 | 16,7 | 17,0 | 16,7 | 0 |
| [U thần kinh đệm · MRI FLAIR](qa/bench-live-native-glioma-flair.json) | 18,9 | 17,1 | 32,2 | 18,2 | 0 |
| [Tràn dịch màng phổi · CT](qa/bench-live-native-pleural.json) | 16,8 | 16,9 | 33,3 | 19,9 | 0 |
| [Tràn dịch màng ngoài tim · CT](qa/bench-live-native-pericardial.json) | 16,7 | 16,9 | 17,0 | 18,6 | 0 |
| [Nang thận trái · CT](qa/bench-live-native-renal.json) | 16,8 | 18,2 | 32,9 | 53,1 | 1 |
| [Ung thư biểu mô tuyến ống tụy · CT](qa/bench-live-native-pdac.json) | 27,8 | 17,5 | 33,4 | 20,6 | 0 |

**Khởi động**: trong lần gọi đầu của cấu hình FLAIR, trình xem CT ngực mặc định chưa báo sẵn sàng trong 90 giây. Lúc đó chưa chọn ca bệnh và chưa thu mẫu đổi lát. Chạy lại đúng lệnh [đã đo được FLAIR](qa/bench-live-native-glioma-flair.json). Sau đó, [bốn lượt mở độc lập](qa/live-startup.json) đều tải đủ CT ngực trong 1,424–1,908 giây và lưu được dữ liệu ngoại tuyến ban đầu. Chưa xác định nguyên nhân lần chờ quá hạn; không gộp lượt đó vào kết quả độ trễ. Nếu gặp màn hình báo lỗi tải, kiểm tra mạng rồi chọn **Thử lại**.

### Kiểm tra tương tác tại máy

Trong môi trường Chromium thử nghiệm, trình duyệt mặc định chọn đường dựng CPU. [Chương trình đo](../scripts/bench.mjs) đợi lát ảnh, mô hình và tay nắm theo kịp một bước rồi đợi khung hình kế tiếp. Sau làm nóng, mỗi cấu hình có 80 bước kéo và 80 bước cuộn, mỗi lần đúng một lát. Đây là độ trễ qua khung hình kế tiếp, không đo bằng cảm biến trên màn hình.

- **12 cấu hình**: [ngực](qa/bench-native.json), [bụng](qa/bench-native-abdomen.json), [T1](qa/bench-native-brain.json), [T2](qa/bench-native-brain-t2.json), [DWI](qa/bench-native-stroke.json), [ADC](qa/bench-native-stroke-adc.json), [T1+C](qa/bench-native-glioma.json), [FLAIR](qa/bench-native-glioma-flair.json), [dịch màng phổi](qa/bench-native-pleural.json), [dịch màng ngoài tim](qa/bench-native-pericardial.json), [nang thận](qa/bench-native-renal.json), [tụy](qa/bench-native-pdac.json). P95 cao nhất 33,2 ms khi kéo, 18,0 ms khi cuộn. Có 2/1.920 lần từ 50 ms trở lên, lớn nhất 62,8 ms. Không khẳng định mọi khung đều dưới 50 ms.
- **Chức năng**: Giải phẫu đạt [14 nhóm trên CPU](qa/smoke.json) và [11 nhóm trên WebGL 2](qa/webgl.json). Bệnh học đạt [13 nhóm trên CPU](qa/pathology.json) và [12 nhóm trên WebGL 2](qa/pathology-webgl.json), bao phủ 8 ca. WebGL này chạy bằng SwiftShader, không phải GPU vật lý.
- **Cảm ứng mô phỏng**: [Chromium](qa/tablet-chromium.json) và [WebKit](qa/tablet-webkit.json) đều thử đổi lát, đổi chuỗi MRI, chuyển xoay màn hình và nộp câu trả lời. Không suy rộng thành kết quả Safari trên thiết bị thật.
- **Khả năng tiếp cận**: [axe-core và phím tắt](qa/access.json) không báo vi phạm tự động ở 22 trạng thái, 6 luồng bàn phím đạt. Các vùng canvas, quy tắc chưa kết luận và trải nghiệm với trình đọc màn hình vẫn cần kiểm tra riêng.

### Giới hạn và ưu tiên tiếp theo

- **Đối chiếu**: ảnh bình thường đến từ người khác hoặc mẫu trung bình. Cuộn tới mốc gần tương ứng, không chồng khít hai người. Đặc biệt, đối chiếu não là [mẫu T1 CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), không phải DWI, ADC, T1 sau tiêm hay FLAIR bình thường cùng chuỗi. Nên bổ sung mẫu khỏe mạnh đúng chuỗi khi có quyền phân phối. Hai vùng minh họa ở háng dùng xương của [s0193](https://zenodo.org/records/10047292), không phải phép tái tạo từ X-quang.
- **Nội dung**: [bảng từng bệnh](PATHOLOGY.md#đối-chiếu-theo-từng-bệnh) phân biệt sáu bệnh sử từ ca khác, một mô tả theo nhóm và một bệnh sử của chính ảnh. Kiểm tra [định danh](qa/online-identifiers.json) xác nhận 41 DOI qua Crossref, 8 DOI dữ liệu qua DataCite sau khi Crossref trả 404, và 40 PMID qua PubMed E-utilities. Số này có giao nhau. Cần đối chiếu chuyên môn độc lập trước khi sử dụng trong đào tạo chính thức.
- **Quyền sử dụng**: không dùng MedPix. Riêng hai ca tràn dịch có [bản phát hành Zenodo](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0, còn [tệp mô tả trong bộ dữ liệu](qa/dataset315-metadata.json) ghi Apache 2.0. Giữ ghi công, mô tả chỉnh sửa và cả hai thông báo theo [NOTICE](../NOTICE.md). Nên xác nhận với tác giả trước khi phân phối rộng hơn.
- **Thiết bị và riêng tư**: ưu tiên thử trên iPad, GPU vật lý và trình đọc màn hình. Mỗi lần thêm ca phải kiểm tra giấy phép, đầu tệp và chữ in trên ảnh trước khi công khai. [Quét 1.926 lát và 4 ảnh tĩnh](qa/pixels.json) cùng [xem lại 11 lát có cờ](../scripts/prepare-cases/release.json) không phát hiện chữ nhận diện trong những ảnh được xem, nhưng không bảo đảm phát hiện mọi nguy cơ. Không dùng tệp bệnh nhân có định danh.

### Quyết định giao diện

Giữ bố cục trạm đọc phim thay vì mở thêm trang giới thiệu. Sinh viên nhìn một cấu trúc qua hai biểu diễn của cùng vị trí; tín hiệu nhận diện là mặt cắt viền xanh ngọc và điểm ngắm đồng bộ. Các phần không phải hình ảnh giữ nền than, đường phân cách mảnh và thao tác ngắn. [Quy trình unslop của Damir Sokolovsky](https://github.com/heydamir/unslop) được điều chỉnh cho trạm học này theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

| Lượt | Điều chỉnh và kiểm tra |
| --- | --- |
| Khoảng cách | Bộ lọc sát nhau; nhóm cơ quan ngăn bằng đường mảnh. Chừa khoảng 12–16 px cho nội dung đọc. |
| Màu | Nền #0E1114, nhấn #2BB5A0. Màu của mô hình mang nghĩa giải phẫu; đường viền, dấu chọn và chữ cho biết trạng thái ngay cả khi không phân biệt màu. |
| Biểu tượng | Giữ Lucide nét mảnh. Nút thu gọn có tên truy cập và chú giải, không dùng biểu tượng trang trí thay kết quả học. |
| Câu chữ | Phân biệt ảnh thật, vùng minh họa, ảnh đối chiếu và bệnh sử trích từ ca khác. Ẩn gợi ý trước khi người học nộp. |
| Chữ và số | Inter cho văn bản tiếng Việt và tiếng Anh, IBM Plex Mono cho số lát và W/L. Phông được đóng gói tại chỗ. |
| Bố cục | Đặt danh mục bệnh cạnh mô hình và ảnh. Trên màn hình hẹp, xếp hai khung theo chiều dọc và thu danh mục, thông tin thành ngăn mở khi cần. |
| Chi tiết | Dòng ghi công dưới ảnh mở tại chỗ. Có trạng thái đang tải, không tìm thấy, thử lại, ôn sai và thông báo khi không thể lưu. |
| Hình ảnh | Dùng chính dữ liệu CT, MRI, X-quang và mesh; không dùng hình sinh tự động thay phim hay viết lời nhắc tạo ảnh. |
| Chuyển động | Chỉ phản hồi thao tác và đổi trạng thái. Có quy tắc giảm chuyển động; không dùng hiệu ứng lặp trang trí. |

## Kết quả lịch sử theo phiên bản

Đã chạy lại `npm test` và `npm run check:refs` trên từng commit A đến J trong thư mục tạm riêng. [Nhật ký 10 mốc](qa/milestones.json) ghi mã phiên bản, số kiểm thử, kết quả kiểm tra nguồn và danh sách ID kèm URL mới ở mỗi mốc. Cột cuối chỉ đếm lần đầu một nguồn xuất hiện trong danh mục. Số mục không tính bản ghi cấu hình atlas.

[Chương trình chạy lại](../scripts/replay-milestones.mjs) dùng Node.js 20.20.2 trong lần kiểm tra này. Mốc A chưa có trình xem nên kiểm tra HTTP 200 và định dạng của trang hình học cùng năm tài nguyên. B đến J đều qua `npm run build`. Các lần dựng lại dùng chung bộ phụ thuộc sau khi kiểm tra phiên bản và mã toàn vẹn trong từng lockfile. Số byte trong nhật ký là của bản dựng tạm, không phải số byte phục vụ từ Pages. Các con số của F và G là lần thử cũ; không dùng làm chỉ số tốc độ hay dung lượng của bản tích hợp.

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

- Không thêm nguồn y khoa. Đối chiếu lại bằng `npm run verify:refs`: 9 cặp DOI/PMID khớp Crossref và PubMed E-utilities; 2 DOI Zenodo xác nhận bởi DataCite sau khi Crossref trả 404; 2 tài liệu thuật ngữ; 2 điều khoản DICOM dùng biên nhận đã lưu. Xem [hồ sơ có URL, trạng thái, dấu thời gian và mã băm](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/src/data/verification.json). Việc khớp định danh không thay thế đánh giá nội dung y khoa.
- `npm run check:refs` đạt 15 nguồn cho 76 mục: 30 cấu trúc, 30 câu, 2 ca, 6 bước đọc, 6 cửa sổ và 2 mục ảnh học. 44/44 Vitest và lint đạt. Có thử thêm bộ dữ liệu thuần cấu hình, cố ý bỏ nguồn, đổi ID nhãn, cắt cụt tệp và kiểm tra cả hai cách trình duyệt nhận gzip.
- [Kiểm thử CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/smoke.json): 9 nhóm đạt, 47 URL, không lỗi HTTP hay yêu cầu gửi tệp. Đã ngắt mạng, tải lại trang, mở hai ca sau khi lưu, thả NIfTI mẫu, kiểm tra localStorage và Cache Storage. Đã kiểm tra bố cục từ 360 × 780 tới 1440 × 900 trên Chromium, không phải máy tính bảng vật lý. [Kiểm thử WebGL 2](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/webgl.json): dựng bằng SwiftShader, 6 nhóm chức năng, không dùng kết quả ấy để suy ra tốc độ GPU thật.
- Bản F: 47.831.369 byte. Dịch vụ ngoại tuyến chỉ nhận GET thuộc danh sách tệp đi kèm. Phiên bản cache phụ thuộc nội dung. Chế độ nhẹ dựng từ GLB, giữ tối đa 7 lớp độ sâu mỗi pixel, cắt theo mặt phẳng đang kéo, lấy màu mặt cắt từ nhãn và nội suy CT trên CPU. Giảm độ phân giải lúc di chuyển, vẽ lại khi dừng khoảng 125 ms. Không dùng ảnh dựng sẵn.

### Thời gian đồng bộ của bản F

`npm run preview`, Chromium 159.0.8154.6, 1366 × 768, 3D + CT, 8 bước làm nóng, sau đó 80 sự kiện cuộn và 80 di chuyển tay nắm. Mỗi bước đợi ảnh CT, lớp 3D, tay nắm và thanh lát thay đổi đồng bộ rồi đợi `requestAnimationFrame` kế tiếp. Đây là phép thử DOM tự động, không phải đo quang học độ trễ đầu vào đến màn hình. Khi dùng trình kết xuất CPU, tách số trước và sau khi đợi khung hình để thấy chi phí ghép hình.

| Cấu hình thử | P95 tính và vẽ, kéo / cuộn | P95 qua rAF tiếp, kéo / cuộn | Lượt ≥ 50 ms qua rAF | Tải đến bản đầy đủ ở máy cục bộ |
| --- | ---: | ---: | ---: | ---: |
| [Trình duyệt mặc định, tự chọn CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-native.json) | 15,0 / 13,0 ms | 18,1 / 17,7 ms | 0/160 | 1.911 ms |
| [Tắt GPU, CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-cpu.json) | 14,5 / 10,3 ms | 18,5 / 16,8 ms | 0/160 | 1.561 ms |
| [Ép ghép hình qua SwiftShader, ứng dụng chọn CPU](https://github.com/imnguy06/anatoslice/blob/f898fb659d2e1fd00f37d5228cb88479a026baae/docs/qa/bench-swiftshader.json) | 23,6 / 21,8 ms | 99,8 / 93,3 ms | 159/160 | 3.142 ms |

Mốc 50 ms đạt ở hai cấu hình đầu, không đạt khi ép SwiftShader. Không có GPU vật lý để đo đối chứng. Các giá trị tải cục bộ không dự báo thời gian tải từ Pages qua mạng di động.

## G. Lần đầu kiểm tra trên GitHub Pages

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
| [Não](qa/brain.json) | Lưới T1 đối xứng 2009c, 1 mm, 40 nhãn | 467.325 | 0,1916 / 0,4999 |
| [Bụng và chậu](qa/abdomen.json) | CT s0193, 1,5 mm, 28 nhãn | 423.026 | 0,3223 / 0,8717 |
| [Ca nang thận](qa/renal.json) | CT s0150, 2 nhãn | 21.757 | 0,3264 / 0,6774 |

- **Nguồn ảnh**: [TotalSegmentator v2](https://zenodo.org/records/10047292) như A; mới dùng [ICBM 152 2009c đối xứng](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009), [CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) và [Manera và cộng sự, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/). [Giữ riêng điều khoản MNI](../public/MNI-COPYING.txt). Bản mới thay T2 bằng [mẫu 2009a tách sọ, CC BY 4.0](https://zenodo.org/records/15470657) và nội suy theo tọa độ MNI; khác biệt ở bờ não vẫn có thể còn. T1/T2 là ảnh trung bình, không phải hai chuỗi của một bệnh nhân.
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

[Cửa sổ hai chuỗi](milestones/j.png) · [Kiểm thử bộ giải mã](../tests/import.test.ts). Chỉ đọc sau khi người dùng xác nhận. Web Worker tổ chức lát theo tọa độ, kiểm tra hình học, giải mã, nội suy trục xiên về RAS và chuyển kết quả về bộ nhớ tạm. Tệp riêng không được ghép atlas, lưu vào bộ nhớ đệm hay gửi lên mạng.

- **Bốn nguồn DICOM**: [hệ quy chiếu](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.4.html), [đoạn byte](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.2.html), [bộ giải mã RLE](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.3.2.html), [tiêu đề RLE](https://dicom.nema.org/medical/dicom/current/output/chtml/part05/sect_G.5.html).
- **Ba nguồn NIfTI**: [qform và sform](https://nifti.nimh.nih.gov/nifti-1/documentation/nifti1fields/nifti1fields_pages/qsform.html), [NIfTI-1 FAQ](https://nifti.nimh.nih.gov/nifti-1/documentation/faq/), [NIfTI-2](https://nifti.nimh.nih.gov/nifti-2/). [Biên nhận cho các tiêu chuẩn](../scripts/standard-evidence.json).
- **Kiểm tra**: 73/73 Vitest; `check:refs` đạt 37 nguồn, 236 mục. Dùng [tệp tổng hợp](../tests/phantoms/) cho DICOM thô, RLE, JPEG thường và không mất dữ liệu, JPEG-LS, JPEG 2000, đa khung, NIfTI xiên và so cặp. Chặn trường hợp thiếu xác nhận, lệch hệ hoặc không đủ phần chồng. Không tự đăng ký CT với MRI.

Đối chiếu kỹ thuật không thay thế thẩm định chuyên môn. Xem phần tiếp theo trong [hồ sơ bệnh học hình ảnh](PATHOLOGY.md).
