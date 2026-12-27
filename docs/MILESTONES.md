# AnatoSlice | Biên bản nghiệm thu

Ngày 27/12/2026 · [Mở AnatoSlice](https://imnguy06.github.io/anatoslice/) · [Mã nguồn và cách chạy](https://github.com/imnguy06/anatoslice) · [Trạng thái triển khai](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml)

[Giải phẫu trên phim, M1–M3](DIRECT.md) · [Bệnh học hình ảnh, B8a–f](PATHOLOGY.md) · [Tra nguồn](SOURCES.md) · [33 ảnh giao tuyến](ALIGNMENT.md) · [Định danh](qa/online-identifiers.json) · [Giấy phép](../NOTICE.md)

Bản tích hợp cắt CT và MRI ngay trong trình duyệt, đồng bộ mô hình với phim và cho phép thực hành trực tiếp trên ảnh. Mở **Giải phẫu → Lồng ngực → Mặt cắt → Bốn buồng tim** rồi bật **Chú thích** để thử. Hai phim X-quang bệnh và phim ngực PA để đo là ảnh đơn, không có lát cắt giả. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.**

## Bản tích hợp ngày 27/12/2026

- **Giải phẫu**: 5 atlas phủ ngực, bụng, chậu, não, cổ, các đoạn cột sống và gối phải. Có 168 mục theo cặp bộ ảnh và mã nhãn, 168 câu nhận diện, 35 bước đọc, 20 mặt cắt và 3 mốc bề mặt. Xem [21 hình minh chứng và danh sách 30 mẫu ngực](DIRECT.md). Các nhãn đã qua kiểm tra kỹ thuật, chưa được người có chuyên môn xác nhận thủ công.
- **Bệnh học**: [8 bệnh thuộc 4 hệ](PATHOLOGY.md) với 6 bộ CT/MRI có nhãn tổn thương, 2 phim X-quang đơn và 23 bước đọc. Ba bài CT trong Giải phẫu sử dụng lại ca bệnh, không tính thành 11 bệnh. Chế độ thi tính điểm theo nhãn giải phẫu. Chế độ tự đọc phim bệnh tính riêng vị trí và chẩn đoán.
- **Kiểm tra nội dung**: lint, [126/126 Vitest](qa/direct-unit.json), `npm run check:refs` và build đều đạt. Kiểm tra 83 nguồn trên 412 mục cấp cao; [script chính](../scripts/check-refs.mjs) và [bộ kiểm tra ca](../scripts/prepare-cases/validate.mjs) kiểm cả trường lâm sàng, phép đo, mốc, điểm neo, giấy phép và riêng tư. Không có mục `[CẦN NGUỒN]` trong nội dung học đang xuất bản.
- **Nguồn**: sau J có [hướng dẫn ESC](https://academic.oup.com/eurheartj/article/46/40/3952/8234483) và [thuật ngữ hải mã](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261), sau đó là [31 mục cho B8](PATHOLOGY.md#nguồn-mới-và-vị-trí-tra-cứu) và [13 tài liệu M1–M3](DIRECT.md#nguồn-thêm-ở-từng-mốc). [Bảng tra](SOURCES.md) và các tệp [BibTeX](qa/anatoslice.bib), [RIS](qa/anatoslice.ris) dùng cùng thư viện với giao diện. Đã đối chiếu cả 83 URL, 58 DOI và 47 PMID trong mỗi định dạng. Bản RIS trong kho chuẩn hóa xuống dòng và bỏ khoảng trắng cuối dòng.
- **Hình học**: đã khớp mã SHA-256 của 11 tệp GLB với báo cáo, đối chiếu [1.640.669 mẫu và 33 ảnh giao tuyến](ALIGNMENT.md). Hai mô hình háng minh họa không đưa vào thống kê. Khoảng cách tới mặt nạ không chứng minh độ chính xác giải phẫu của mặt nạ.
- **Lịch sử**: [hồ sơ bản B8 trước khi bổ sung M1–M3](https://github.com/imnguy06/anatoslice/blob/2ae551d452879254b46707d1377db1a486edb7d3/docs/MILESTONES.md) đi kèm [lần triển khai B8](https://github.com/imnguy06/anatoslice/actions/runs/52055572093). Kết quả từ A tới J được giữ ở phần lịch sử, không phải kết quả đo của bản hiện tại.

### Bản công khai trên GitHub Pages

[Mở ứng dụng](https://imnguy06.github.io/anatoslice/) · [Ảnh khi mở](milestones/anatomy-live.png) · [Mã bản chạy c713370](https://github.com/imnguy06/anatoslice/commit/c713370f7b2847e4ce6d1b25a44dacbdb8390230) · [Kết quả GitHub Actions](https://github.com/imnguy06/anatoslice/actions/runs/52063002868) · [Cấu hình triển khai](../.github/workflows/deploy.yml)

GitHub Actions đã kiểm tra kiểu, lint, chạy 126 bài kiểm thử, đối chiếu nguồn và tệp xuất, dựng trang rồi triển khai thành công. GitHub Pages phân phối tệp tĩnh; không dùng máy chủ xử lý ảnh. [Đối chiếu trang gốc và 110 tệp](qa/live-assets.json) cho 111 phản hồi HTTP 200, nội dung trùng bản dựng, không có tệp lỗi. Trong đó có 404.html, Service Worker, phông, bộ giải mã, các khối ảnh tùy chọn và mô hình.

| Hạng mục | Kết quả trên trang công khai | Bằng chứng |
| --- | --- | --- |
| Dung lượng | 134.933.882 byte (134,93 MB), tệp lớn nhất 15.934.266 byte. Có 13 mô hình GLB, lớn nhất 2.105.868 byte. | [Kết quả tải từng đường dẫn](qa/live-assets.json) · [GLB lớn nhất](../public/volumes/brain/manifest.json) |
| Nhãn, điều hướng và học tập | 3/3 nhóm M1, 4/4 M2, 7/7 M3. Tải PNG thật, kiểm tra hết giờ và trở lại câu hỏi trên điện thoại. | [Nhật ký](qa/direct-live-cpu.json) · [Ảnh minh chứng](DIRECT.md#ba-mốc-một-bản-tích-hợp) |
| Chọn từng nhãn | 168/168 điểm từ 5 bộ ảnh. So khớp danh sách trên lát với mặt nạ, bỏ chọn, rê và bấm lại trên phim. Đối chiếu tên ở bảng thông tin và trên mô hình. | [Từng điểm](qa/live-anchors.json) · [Cách kiểm tra](DIRECT.md#kiểm-tra-từng-điểm-trên-phim-công-khai) |
| Thao tác và ngoại tuyến | 14 nhóm kiểm tra hồi quy, 110 URL trong phiên thử. Có MPR, cắt xiên, chọn hai chiều, tệp thử cá nhân và tải lại khi mất mạng. Không ghi nhận yêu cầu bên thứ ba hoặc gửi tệp trong các luồng này. | [Nhật ký Chromium](qa/live.json) |
| Bệnh học | 13 nhóm đạt trên 8 ca, gồm điểm đúng/sai, ôn lại, đổi chuỗi, ảnh tĩnh, ghi công, 11 kích thước cửa sổ và đọc ngoại tuyến. | [Nhật ký](qa/live-pathology.json) · [10 ảnh chụp](PATHOLOGY.md#thử-trực-tiếp-trên-github-pages) |
| WebGL 2 trên Pages | 11 nhóm tương tác chung và 12 nhóm bệnh học đạt, không ghi nhận lỗi trong hai lượt. Thử riêng trên Chromium với trình kết xuất phần mềm SwiftShader. Không cộng lặp với nhóm CPU hoặc dùng làm số đo tốc độ GPU. | [Giải phẫu và tệp riêng](qa/live-webgl.json) · [Cả 8 ca bệnh](qa/live-pathology-webgl.json) |
| Cảm ứng mô phỏng | 7 nhóm đạt trên Chromium và 5 trên WebKit, ở 1080 × 810 và 810 × 1080. | [Chromium](qa/live-tablet-chromium.json) · [WebKit](qa/live-tablet-webkit.json) |
| Bàn phím và hỗ trợ tiếp cận | 9 luồng bàn phím đạt. axe-core không báo vi phạm tự động ở 34 trạng thái. Đây không phải chứng nhận WCAG. | [Kết quả và các mục còn phải xem thủ công](qa/live-access.json) |

Service Worker phiên bản `f0f6080ef7da5e4efa51` có 41 tệp lõi và 67 tệp tải theo nhu cầu. [Chương trình dựng](../scripts/post-build.mjs) không đưa chính sw.js và 404.html vào hai nhóm này. Để học toàn bộ khi ngoại tuyến, vào **Cài đặt → Lưu mọi bộ ảnh** khi còn mạng và đợi ứng dụng xác nhận. Nếu thấy bản cũ, đóng các thẻ AnatoSlice rồi mở lại; không cần xóa dữ liệu học.

### Kiểm tra tương tác tại máy

- **Nhãn và học tập**: [14 nhóm trên CPU](qa/direct-cpu.json), gồm 3 nhóm M1, 4 nhóm M2 và 7 nhóm M3. [Bảng kiểm](DIRECT.md#ba-mốc-một-bản-tích-hợp) liên kết từng thao tác, hình đầu ra và kết quả kiểm tra nguồn. Mẫu [PNG xuất trực tiếp](milestones/direct/m3-export.png) có đường dẫn, ghi chú và ghi công; CT s0372 của Wasserthal [v2](https://zenodo.org/records/10047292) và [v1](https://zenodo.org/records/6802614), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), truy cập 27/12/2026, cắt vùng, đổi cửa sổ và thêm chú thích.
- **WebGL 2**: [14/14 nhóm M1–M3](qa/direct-webgl.json) đều đạt trên Chromium với SwiftShader. Trong đó có phép thử đổi từ cửa sổ máy tính sang điện thoại giữa lúc nhập đáp án, rồi trở về câu hỏi để chấm. Dùng kết quả này để kiểm tra chức năng, không suy ra tốc độ GPU vật lý.
- **Chức năng**: Giải phẫu đạt [14 nhóm kiểm tra hồi quy](qa/smoke.json). Bệnh học đạt [13 nhóm](qa/pathology.json) gồm 8 ca, thao tác chấm và tải lại khi ngoại tuyến. Đây là phép thử khác với 14 nhóm chuyên về nhãn ở trên.
- **Cảm ứng**: [7 nhóm trên Chromium](qa/tablet-chromium.json) và [5 nhóm trên WebKit](qa/tablet-webkit.json) với màn hình 1080 × 810 và 810 × 1080 mô phỏng. Không thay cho thử nghiệm iPad thật.
- **Khả năng tiếp cận**: [axe-core và phím tắt](qa/access.json) không báo vi phạm tự động ở 34 trạng thái và 9 luồng bàn phím đạt. Canvas, quy tắc chưa kết luận và trải nghiệm với trình đọc màn hình vẫn cần kiểm tra riêng, chưa thể coi đây là chứng nhận WCAG AA.

### Thời gian đồng bộ

Thử trên Chromium 159.0.8154.6, khung 1366 × 768, trình duyệt mặc định tự chọn CPU. Chạy tuần tự từng cấu hình trên bản tối ưu. Mỗi thao tác làm nóng 8 lượt rồi đo 80 lượt, từng lượt đúng một lát. [Mã đo](../scripts/bench.mjs) đợi ảnh, tay nắm, thanh lát và mô hình cập nhật, sau đó đợi khung hình kế tiếp. Các số tính bằng ms, không tính tải dữ liệu, không phải độ trễ của màn hình vật lý hoặc phép đo trên GPU thật.

**Trên GitHub Pages**: 2.397 trong 2.400 lượt đổi lát dưới 50 ms, gồm 1.198/1.200 lượt kéo và 1.199/1.200 lượt cuộn. Cả 15 cấu hình đạt tiêu chí P95 dưới 50 ms ở cả hai thao tác. P95 cao nhất trong các cấu hình là 32,9 ms khi kéo và 20,2 ms khi cuộn. Đây không phải P95 gộp của toàn bộ dữ liệu.

Ba lượt chưa đạt mục tiêu từng lát là kéo trên MRI gối (72 ms), cuộn MRI não T2 (73,1 ms) và kéo trên CT tràn dịch màng phổi (59,1 ms). Cả hai cấu hình của CT ngực trong atlas, có và không có đường chú thích, đều không ghi nhận lượt nào từ 50 ms trở lên. Chưa có bằng chứng để quy nguyên nhân cho dữ liệu hay thiết bị. Mỗi dòng dẫn tới nhật ký có thời gian đo UTC, trục cắt và thống kê `throughNextRafMs` của [bản triển khai c713370](https://github.com/imnguy06/anatoslice/actions/runs/52063002868).

| Cấu hình trên GitHub Pages | P95 kéo | P95 cuộn | Kéo lâu nhất | Cuộn lâu nhất | Lượt ≥ 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [CT ngực](qa/bench-live-native.json) | 32,9 | 19,2 | 38,5 | 30,2 | 0 |
| [CT ngực, bật Chú thích](qa/bench-live-native-labels.json) | 19,8 | 18,7 | 49,5 | 30,3 | 0 |
| [CT bụng và chậu](qa/bench-live-native-abdomen.json) | 27,5 | 17,3 | 35,2 | 20,9 | 0 |
| [CT cổ](qa/bench-live-native-cervical.json) | 19,2 | 16,7 | 33,6 | 19 | 0 |
| [MRI gối, T1 xóa mỡ, mặt dọc](qa/bench-live-native-knee.json) | 17 | 20,2 | 72 | 30,5 | 1 |
| [MRI não T1](qa/bench-live-native-brain.json) | 19,5 | 17,4 | 32,9 | 38,3 | 0 |
| [MRI não T2](qa/bench-live-native-brain-t2.json) | 16,9 | 17,3 | 17,1 | 73,1 | 1 |
| [Nhồi máu não, DWI](qa/bench-live-native-stroke.json) | 16,9 | 16,7 | 34,8 | 16,8 | 0 |
| [Nhồi máu não, ADC](qa/bench-live-native-stroke-adc.json) | 16,9 | 18,8 | 17 | 31,5 | 0 |
| [U thần kinh đệm, T1 sau tiêm](qa/bench-live-native-glioma.json) | 16,7 | 17,2 | 17,1 | 37 | 0 |
| [U thần kinh đệm, FLAIR](qa/bench-live-native-glioma-flair.json) | 16,9 | 16,9 | 28,3 | 17,2 | 0 |
| [CT tràn dịch màng phổi](qa/bench-live-native-pleural.json) | 16,8 | 16,8 | 59,1 | 17,5 | 1 |
| [CT tràn dịch màng ngoài tim](qa/bench-live-native-pericardial.json) | 16,9 | 16,8 | 17,1 | 36,4 | 0 |
| [CT nang thận trái](qa/bench-live-native-renal.json) | 16,7 | 16,7 | 16,9 | 17,4 | 0 |
| [CT ung thư biểu mô tuyến ống tụy](qa/bench-live-native-pdac.json) | 18,3 | 16,9 | 33,2 | 18,9 | 0 |

**Bản tại máy**: cả 7 cấu hình có P95 kéo và cuộn dưới 50 ms. Trong 1.120 lượt, có một lần kéo đạt 57 ms. Không thể cam kết mọi lần đổi lát hoặc mọi thiết bị đều đạt ngưỡng. Đây là lần đo trước điều chỉnh ghi công T1 khi chiếu lên T2, không phải đo mạng công khai.

| Cấu hình trên preview | P95 kéo | P95 cuộn | Kéo lâu nhất | Cuộn lâu nhất | Lượt ≥ 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [CT ngực](qa/bench-native.json) | 17,3 | 17,1 | 57 | 21,3 | 1 |
| [CT ngực, bật Chú thích](qa/bench-native-labels.json) | 21,9 | 21,1 | 30,9 | 26,3 | 0 |
| [CT bụng và chậu](qa/bench-native-abdomen.json) | 17,6 | 17,2 | 41,6 | 22,3 | 0 |
| [MRI não T1](qa/bench-native-brain.json) | 18,1 | 19,1 | 33,2 | 48,2 | 0 |
| [MRI não T2](qa/bench-native-brain-t2.json) | 18,7 | 16,9 | 36,1 | 33,2 | 0 |
| [CT cổ](qa/bench-native-cervical.json) | 17,1 | 16,7 | 33,4 | 20,3 | 0 |
| [MRI gối T1 xóa mỡ](qa/bench-native-knee.json) | 19,1 | 18,3 | 28 | 21,8 | 0 |

### Giới hạn và ưu tiên tiếp theo

- **Nhãn**: [Cơ tim và thân động mạch phổi](DIRECT.md#kiểm-tra-30-mẫu-lồng-ngực) có độ phủ một phần. Mặt cắt tim xiên và mốc bề mặt là ước lượng. [MRI gối](https://doi.org/10.18735/4e78-1311) chỉ có bốn nhãn bán tự động một phần. Ưu tiên kiểm tra trực tiếp các bờ và bổ sung mặt nạ được thẩm định trước khi mở rộng chấm điểm.
- **Đối chiếu**: ảnh bình thường đến từ người khác hoặc mẫu trung bình. Cuộn tới mốc gần tương ứng, không chồng khít hai người. Đặc biệt, đối chiếu não là [mẫu T1 CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), không phải DWI, ADC, T1 sau tiêm hay FLAIR bình thường cùng chuỗi. Nên bổ sung mẫu khỏe mạnh đúng chuỗi khi có quyền phân phối. Hai vùng minh họa ở háng dùng xương của [s0193](https://zenodo.org/records/10047292), không phải phép tái tạo từ X-quang.
- **T2**: mẫu não của [Koutsouvelis](https://zenodo.org/records/15470657) không có nhãn riêng. T1 và T2 đặt chung lưới không có nghĩa là phim của cùng một người. Nếu chọn chiếu nhãn sang T2, kiểm tra bờ trên ảnh gốc.
- **Nội dung**: [bảng từng bệnh](PATHOLOGY.md#đối-chiếu-theo-từng-bệnh) phân biệt sáu bệnh sử từ ca khác, một mô tả theo nhóm và một bệnh sử của chính ảnh. Kiểm tra [định danh](qa/online-identifiers.json) xác nhận 48 DOI qua Crossref, 10 DOI dữ liệu qua DataCite sau khi Crossref trả 404, và 47 PMID qua PubMed E-utilities. Số này có giao nhau. Cần đối chiếu chuyên môn độc lập trước khi sử dụng trong đào tạo chính thức.
- **Quyền sử dụng**: không dùng MedPix. Riêng hai ca tràn dịch có [bản phát hành Zenodo](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0, còn [tệp mô tả trong bộ dữ liệu](qa/dataset315-metadata.json) ghi Apache 2.0. Giữ ghi công, mô tả chỉnh sửa và cả hai thông báo theo [NOTICE](../NOTICE.md). Nên xác nhận với tác giả trước khi phân phối rộng hơn.
- **Thiết bị và riêng tư**: ưu tiên thử trên iPad, GPU vật lý và trình đọc màn hình. Mỗi lần thêm ca phải kiểm tra giấy phép, đầu tệp và chữ in trên ảnh trước khi công khai. [Quét 2.160 lát và 5 ảnh tĩnh](qa/pixels.json) cùng [xem lại 11 lát có cờ](../scripts/prepare-cases/release.json) không phát hiện chữ nhận diện trong những ảnh được xem, nhưng không bảo đảm phát hiện mọi nguy cơ. Không dùng tệp bệnh nhân có định danh.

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
