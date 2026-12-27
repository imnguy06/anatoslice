# AnatoSlice | Báo cáo chuyển lõi Cornerstone3D và vtk.js

Bản thử trên [nhánh feature/cornerstone-vtk](https://github.com/imnguy06/anatoslice/tree/feature/cornerstone-vtk) so với [mốc 8a05af5](https://github.com/imnguy06/anatoslice/tree/8a05af5e220c60608fe46b25966d97ee5d935be8) ngày 27/12/2026. Không gộp vào `main`, không chạy workflow phát hành và không thay [trang GitHub Pages đang dùng](https://imnguy06.github.io/anatoslice/). Đây là đối chiếu kỹ thuật, không phải xác nhận giải phẫu hay thẩm định chẩn đoán.

Trong 20 nhóm đã kiểm, **13 giữ nguyên, 7 thay đổi và không ghi nhận nhóm nào bị mất**. Vị trí vùng màu trùng nhau trong 32 cặp phim WebGL được so và 168/168 điểm nhãn khớp mốc gốc. Bốn ô MPR giờ dùng chung một ngữ cảnh WebGL và tốn ít bộ nhớ hơn trong phép thử. Tuy nhiên, WebGL phần mềm tải ban đầu chậm hơn và **không đạt dưới 50 ms/lát khi kéo liên tục**. Trên máy này nên để chế độ Tự động, vốn chọn CPU. Chưa nên thay bản công khai trước khi đo trên GPU thật.

## Đọc kết quả

- **Phạm vi bảo toàn:** `src/data`, `structures.json`, `public`, mô hình, mặt nạ, bộ câu hỏi, `src/stores`, CSS nguồn, workflow, danh mục trích dẫn và biên bản đã duyệt không đổi. Phần hiển thị văn bản chỉ bổ sung ghi công phần mềm được yêu cầu.
- **Cách phân loại:** “Giữ nguyên” nghĩa là cùng thao tác và kết quả trong các tình huống đã đối chiếu. “Thay đổi” gồm cả thay đổi cơ chế trực tiếp được yêu cầu và khác biệt nhìn thấy được. Không coi hai bộ dựng hình là giống hệt từng pixel.
- **Đọc bằng chứng:** [Kiểm kê trước khi sửa](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/BASELINE.md) liệt kê chi tiết đường dữ liệu A đến T. [Hồ sơ đo và kiểm thử](https://github.com/imnguy06/anatoslice/tree/feature/cornerstone-vtk/docs/cornerstone) chứa `summary.json`, các mẫu gốc và ảnh tiêu biểu. ZIP kèm theo có ảnh đủ kích thước, cả lớp ảnh và lớp chữ riêng.
- **Đối chứng gốc:** bản tĩnh lưu riêng có 110 tệp, 134.933.882 byte. Cả 111 giá trị SHA-256, gồm cả đường dẫn thư mục và `index.html`, khớp [biên bản của lần phát hành gốc](https://github.com/imnguy06/anatoslice/blob/8a05af5e220c60608fe46b25966d97ee5d935be8/docs/qa/live-assets.json). Các phép đo mới đều chạy trên hai bản tĩnh tại máy, không so tốc độ mạng GitHub với máy cục bộ.

## Bảng tính năng

| Mã | Tính năng | Kết quả | Quan sát và bằng chứng |
| --- | --- | --- | --- |
| A | Mở bài, nâng chất lượng, đổi vùng | Thay đổi | WebGL nâng dần từng đoạn lát đã kiểm thay vì chờ đủ tệp. Khi chuyển ngực sang bụng, yêu cầu cũ bị hủy; chỉ còn lưới ảnh và lưới nhãn hiện tại. `stream/result.json`. |
| B | Cặp 3D + phim, MPR, đổi vị trí và kích thước ô | Thay đổi | Một ngữ cảnh WebGL chung cho ba mặt phẳng và ô 3D. Phóng ô, đổi vách và kéo đổi chỗ vẫn giữ đúng lát, kiểm tại `t10` đến `t12`. |
| C | Giao điểm, R/L/A/P/S/I, trục, nghiêng, kéo, cuộn, phím | Giữ nguyên | Cùng một điểm RAS. Ở MPR, bấm ô trán đổi bộ chỉ số từ (114, 112, 115) sang (105, 112, 118) trên cả hai bản, theo thứ tự ngang, trán, dọc, đếm từ 0. `08-mpr`, `09-coronal-pick` và `tests/sync.test.ts`. |
| D | Mô hình 3D, chọn ngược về phim, mặt cắt và camera | Thay đổi | Dựng lại chính lưới GLB qua vtk.js. Ánh sáng, độ nổi và pha trong suốt khác. Chọn đúng ID, cắt hẳn, bán trong, đảo phía, nguyên khối và ẩn/hiện mặt cắt vẫn chạy. `10-pick-3d` và `t13` đến `t17`. |
| E | Preset, W/L, đảo sắc độ, lật, xoay, pan, zoom, vừa khung, HU/tín hiệu | Thay đổi | Hành vi và con số đọc từ voxel giữ nguyên. Màu kết xuất WebGL có sai khác nhỏ, rõ ở rìa khi đảo sắc độ. `t00` đến `t09`; kiểm tra PACS cả hai chế độ. |
| F | Hover, chú giải, khóa, bỏ khóa, ẩn tên | Giữ nguyên | CT ngực lát 115/211: ID 8, tên Việt/Latin, nhóm và RAS. Đã bỏ khóa trước khi chọn lại trên phim, tránh nhầm với kết quả tìm kiếm. `02-hover`, `03-locked` và `post/picks.json`. |
| G | Tắt, viền, tô, độ đậm, ẩn nhóm, cây | Giữ nguyên | Lớp mới dùng trực tiếp các ID của mặt nạ cũ, lọc và tô nổi theo trạng thái cũ. `06-fill`, `m1-filters`. |
| H | Cấu trúc trong lát, chú thích lề, đường dẫn, nhảy ID | Giữ nguyên | Danh sách theo lát đối chiếu với quét độc lập mặt nạ. Danh sách ID, nhãn, điểm neo và lớp chữ được kiểm tách khỏi nền phim. `04-labels`, `05-step`, `m1-labels`. |
| I | Mặt cắt chuẩn, mốc bề mặt, sơ đồ, liên kết thuật ngữ | Giữ nguyên | 20 cấu hình mặt cắt và 3 mốc. Có kiểm tra tự động tọa độ và điều hướng; ảnh đại diện ở cả năm vùng, gồm mặt xiên. `tests/section.test.ts`, `m2-*`. |
| J | So hai cửa sổ, MRI T1/T2 | Giữ nguyên | Cuộn liên kết, W/L riêng, đổi bên. Không tự đặt tên T1 lên T2; giữ tùy chọn chiếu nhãn có cảnh báo. Khi tải dần, hai chuỗi chỉ mở đến lát chung đã kiểm. |
| K | X-quang mô phỏng và tia chiếu | Giữ nguyên | Giữ worker chiếu từ CT, góc 0°, 45°, 90° và chọn nhiều cấu trúc cùng tia. Không biến ảnh X-quang đơn thành thể tích giả. `m1-projection`. |
| L | Tự đọc, Hỏi tôi, thi, chấm, hẹn ôn | Giữ nguyên | Che đáp án, bỏ điểm nền, kiểm chấm đúng/sai, hết giờ, tải lại tiếp tục và làm lại câu sai. Kiểm theo ID của đề đang chạy, không so pixel hai đề ngẫu nhiên. `m3-ask`, `m3-exam`, `m3-result`. |
| M | Đo, đọc giá trị, bài tập CT và CTR trên phim PA | Giữ nguyên | Khoảng cách gắn đơn vị và lát; kéo/chỉnh đầu mút bằng phím. Kiểm tra hộp đo ở nhiều kích thước. `m3-measure`, `m3-pa`. |
| N | Ghi chú, mũi tên, hoàn tác, mở lại, PNG | Thay đổi | Dữ liệu chú thích và cách dùng giữ nguyên. Xuất PNG có nhãn, thước, đánh dấu và ghi công. Tệp WebGL khác sắc độ ở một số pixel vì dùng nền mới. `04-export`, `m3-annotated`, `m3-export`. |
| O | Checklist, ca CT và thể tích đối chứng | Giữ nguyên | Đã mở ca, đo, đổi cửa sổ độc lập, trở về bài gốc và kiểm tra ngoại tuyến. Không dùng chung nhãn giữa hai người. Biên bản `pacs-*` và `cases-*`. |
| P | Bệnh học hình ảnh | Giữ nguyên | Cả 8 ca, gồm 6 ca thể tích và 2 phim đơn. Kiểm lọc, lớp tổn thương, đối chứng, tự đọc, chấm, ghi công, lưu và ôn sai. 12 nhóm WebGL, 13 nhóm CPU gồm kiểm tra ngoại tuyến bổ sung. |
| Q | DICOM/NIfTI cục bộ, riêng tư | Giữ nguyên | Dùng tệp thử với nhiều bộ giải mã. Từ chối hai lưới không đủ chồng lấp, yêu cầu xác nhận đồng đăng ký trước khi xem cặp, không lưu phim. Không thấy tải lên hay yêu cầu bên thứ ba trong các lượt được giám sát. |
| R | Tài liệu, ghi công, VI/EN, hướng dẫn | Thay đổi | Thêm tên, phiên bản và giấy phép hai thư viện. Không thay nội dung y khoa, nguồn, DOI/PMID hay nội dung bài thi. |
| S | PWA, gói ngoại tuyến và máy yếu | Thay đổi | Giữ chế độ CPU. Thêm xử lý riêng cho HTML cùng nguồn được lưu sau chuyển hướng về thư mục gốc. Thử mất WebGL, chuyển sang CPU, cuộn rồi bật lại GPU tại đúng số lát. |
| T | Cảm ứng, bàn phím, màn hình hẹp, truy cập | Giữ nguyên | Chromium và WebKit giả lập máy tính bảng; kiểm tra ở chế độ dọc/ngang. 34 trạng thái tự động không ghi nhận vi phạm trong các luật đã chạy, thêm 9 kiểm tra bàn phím. Không thay thế thử bằng thiết bị thật. |

## So ảnh và nhãn

Cùng Chromium, cùng kích thước 1.440 × 900, DPR 1, so sánh trong từng chế độ, không so CPU với WebGL. Chuỗi chính có 15 mốc thao tác và 19 cặp ảnh do hai mốc MPR có ba mặt phẳng. Chuỗi công cụ có thêm 13 cặp ảnh và 5 ảnh kiểm tra chế độ 3D mỗi bản.

| Cảnh WebGL | Bản gốc | Bản mới | So sánh |
| --- | --- | --- | --- |
| Chú thích CT ngực, lát 115/211 | [Trước khi đổi lõi](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/before/webgl/04-labels.png) | [Sau khi đổi lõi](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/webgl/04-labels.png) | [Phim trước, sau và phần chênh RGB](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/compare-webgl/04-labels-slice-scan.png) |
| MPR, cùng giao điểm RAS | [Bốn ô gốc](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/before/webgl/08-mpr.png) | [Bốn ô Cornerstone3D](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/webgl/08-mpr.png) | [Biên bản so từng mặt cắt](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/compare-webgl/pixels.json) |

| Đối chiếu | WebGL | CPU dự phòng |
| --- | ---: | ---: |
| Cặp phim so trực tiếp | 32 | 32 |
| Tổng pixel phim, có lặp theo thao tác | 8.757.724 | 7.939.885 |
| Số vị trí có màu trên mỗi bản | 239.535 | 221.317 |
| Vị trí màu xuất hiện hoặc biến mất giữa hai bản (XOR) | 0 | 0 |
| Cặp lớp chữ, đường dẫn, thước và giao điểm khớp toàn bộ RGBA | 32/32 | 32/32 |
| Pixel phim khác RGB, kể cả mức xám | 21.392 | 0 |
| Trong đó, vị trí vẫn có màu nhưng khác sắc độ | 486 | 0 |
| PNG thường, số pixel khác trên 1.608.960 | 4.413 | 0 |
| PNG sau đổi W/L và đảo sắc độ, số pixel khác trên 1.608.960 | 7.999 | 0 |

- **Cách đọc:** tách vùng có màu bằng điều kiện hiệu giữa kênh RGB lớn nhất và nhỏ nhất trên 2 đơn vị, loại nền gần đen và ảnh xám. So sánh tập vị trí theo hai chiều, không nới ngưỡng lệch một pixel. Đây không phải phép so ID giải phẫu của mọi voxel; kiểm ID độc lập là phép thử khác.
- **Sai khác:** trong 486 vị trí màu khác RGB, 417 thuộc hai hàng y = 150, 498 ở [mép ảnh gối](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/compare-webgl/11-knee-slice-scan.png), chênh tối đa 47/255 trên một kênh. 67 thuộc ảnh não, 1 khi zoom và 1 khi pan, mỗi kênh chênh tối đa 1/255 trong ba trường hợp này. PNG thường có sai số tuyệt đối trung bình 0,0153/255 mỗi kênh, bản đổi cửa sổ 0,1533/255. Không coi hình 3D hay nền phim WebGL là giống hệt.
- **Tự xem:** trong ZIP, đối chiếu `before/webgl` với `after/webgl`, `before-tools/webgl` với `after-tools/webgl`. `*-scan.png` là ảnh có lớp nhãn, `*-overlay.png` là lớp chữ. Mỗi bộ ba trong `compare-webgl` xếp lần lượt bản trước, bản sau và chênh lệch RGB nhân 8. Thư mục `pre/direct-*` và `post/direct-*` lưu tình huống học tập đầy đủ, 21 ảnh mỗi chế độ mỗi bản.

### Đối chiếu theo ID

Trong Chromium, cả WebGL và CPU đều chọn đúng **168/168 điểm nhãn**: ngực 69, bụng và chậu 37, não 40, cột sống cổ 18, gối 4. Các dòng theo ID của [lượt Cornerstone3D](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/post/picks.json) khớp từng trường với [biên bản trình duyệt đã duyệt](https://github.com/imnguy06/anatoslice/blob/8a05af5e220c60608fe46b25966d97ee5d935be8/docs/qa/live-anchors.json). Lượt CPU có [kết quả theo vùng](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/post/gates/anchors.json).

- **Phép thử:** mỗi ID lấy một điểm neo của chính mặt nạ. Quét độc lập cả lát để kiểm danh sách, tìm theo tên, bỏ khóa, rê chuột và bấm lại trên phim. Kiểm tên Việt, Latin, hệ, RAS, số ID, dấu mốc 3D, liên kết thuật ngữ và trích dẫn. Trên WebGL còn đợi cả hai ô Cornerstone3D vẽ xong đúng lát. Đây không phải kiểm tra từng voxel hay mọi đường biên.
- **Lần không đạt:** lượt WebGL đầu hết 15 giây chờ nút bỏ khóa ở điểm thứ 51, sau 50 điểm đã qua. Nhật ký và ảnh lỗi nằm trong `attempts/anchors-webgl-15s.*` của ZIP. Chỉ tăng hạn chờ của bộ kiểm tra WebGL lên 90 giây, chạy lại từ điểm đầu, không bỏ trường hợp nào. [Lượt chạy lại](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/post/gates/anchors-webgl.json) xác nhận tính đúng, không chứng minh phản hồi nhanh.

## Cách tích hợp

- **WebGL:** [Cornerstone3D Core 5.29.8](https://registry.npmjs.org/@cornerstonejs/core/5.29.8) với [giấy phép MIT](https://raw.githubusercontent.com/cornerstonejs/cornerstone3D/48fccf0f4e9d234bc4791e904634187f6d8795b3/LICENSE), [vtk.js 36.4.1](https://registry.npmjs.org/@kitware/vtk.js/36.4.1) với [giấy phép BSD-3-Clause](https://raw.githubusercontent.com/Kitware/vtk-js/c2aa926e19bf7b87f50d141864092684d0c40fb6/LICENSE). Một `TiledRenderingEngine` ghép ba `ORTHOGRAPHIC` và một `VOLUME_3D`. Ô 3D dựng lưới GLB có sẵn bằng actor của vtk.js, không phải ray casting tạo ra một bộ giải phẫu mới. Three.js chỉ đảm nhiệm hình học, camera, điều khiển và chọn tia trên đường dựng mới.
- **Nhãn:** `ImageVolume` và `VoxelManager` trỏ tới cùng mảng mẫu dùng cho học và thi. `vtkImageResliceMapper` nhận ảnh, labelmap Uint8 và bảng màu ID. Nội suy tuyến tính cho mức xám, láng giềng gần nhất cho ID. Lớp chữ cũ, thước và giao điểm vẫn dùng cùng khung RAS. Không chuyển hệ thống câu hỏi sang một kho nhãn riêng.
- **Tải dần:** bước dựng tạo chỉ mục SHA-256 từ tiêu đề NIfTI và mỗi lát cho 14 chuỗi thể tích đóng gói tương thích. Không tạo thêm bản sao CT trên máy chủ, không cần máy chủ Range. Đọc tuần tự qua một phản hồi HTTP mỗi tệp, không phải truy xuất ngẫu nhiên theo lát. Miền chưa kiểm tiếp tục dùng ảnh xem trước. Cặp MRI chờ phần chung. Tệp không đủ điều kiện, môi trường thiếu API và CPU dùng đường tải nguyên tệp đã có.
- **Phép thử dòng dữ liệu:** [kiểm soát tiến độ trả dữ liệu CT thật](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/stream/result.json), quan sát 0, 43, 167 rồi 211 lát. Khi mới có 43 lát, ảnh xem trước của lát chỉ số 114 chưa thay. Khi đã có 167 lát, vùng 370 × 277 pixel trùng bản đủ, khác 0 byte trong vùng so. Đã thấy cập nhật một phần texture, hủy lượt tải khi đổi bài và thu hồi lưới cũ. Kiểm tra toàn tệp vẫn chạy, có thử dữ liệu lỗi, tệp cụt, hủy và rút phần tạm khi kiểm cuối thất bại.
- **Vòng đời:** tháo actor, ngừng theo dõi, giảm số người dùng từng lưới và loại khỏi cache khi về 0. Khi hết ô, giải phóng tài nguyên đồ họa và có thể tái dùng cửa sổ rỗng tối đa 15 giây. Sau đổi bài còn 2 lưới, có 1 ngữ cảnh tải lưới xuyên suốt. Trong thử nghiệm mất context có chủ ý, số lát giao diện sau khi cuộn bằng CPU và sau khi bật lại GPU cùng là 181.

## Hiệu năng trên cấu hình thấp

Máy thử là máy ảo KVM Linux, 2 vCPU Intel Xeon 2,90 GHz, RAM 7,77 GiB, không swap, Chromium 159.0.8154.6, khung 1.366 × 768, DPR 1. Đo CT ngực, bắt đầu từ lát 115/211, HTTP cục bộ, chặn service worker ở cả hai bản. So WebGL ép bằng SwiftShader với chính nó, CPU dự phòng với chính nó. **Cột CPU không phải tốc độ của Cornerstone3D.**

| Chỉ số | WebGL trước | WebGL sau | CPU trước | CPU sau |
| --- | ---: | ---: | ---: | ---: |
| Ảnh đầu, ms | 686,0 | 1.616,7 | 548,4 | 537,2 |
| Ảnh đủ và có tay nắm 3D, ms | 3.043,3 | 4.762,3 | 1.642,4 | 1.734,2 |
| Cuộn cặp 3D + CT, FPS đồng bộ | 1,04 | 1,58 | 59,60 | 60,16 |
| Cuộn MPR 4 ô, FPS đồng bộ | 1,27 | 1,70 | 51,16 | 48,38 |
| Cuộn cặp 3D + CT, p95 ms | 1.900,1 | 1.093,2 | 19,4 | 17,7 |
| Cuộn MPR, p95 ms | 1.635,4 | 838,1 | 22,6 | 26,2 |
| PSS cặp 3D + CT, MiB | 604,50 | 680,98 | 443,42 | 441,30 |
| PSS MPR, MiB | 767,52 | 702,62 | 448,37 | 448,00 |
| Ngữ cảnh WebGL tham gia vẽ, cặp / MPR | 2 / 4 | 1 / 1 | 0 / 0 | 0 / 0 |

Như vậy, MPR dùng ít hơn 64,90 MiB PSS khi ép WebGL, còn cặp 3D + CT dùng nhiều hơn 76,48 MiB. Ảnh đầu xuất hiện chậm hơn 930,7 ms trong phép thử này. FPS cuộn MPR của CPU giảm từ 51,16 xuống 48,38; với ba lượt đo, không thể khẳng định các chênh lệch nhỏ là ổn định hoặc suy ra nguyên nhân.

### Kéo mặt phẳng và ngưỡng 50 ms

Khi kéo liên tục, **0/60 bước trên WebGL phần mềm** của bản mới đạt dưới 50 ms, dù p95 có cải thiện. Đường CPU đạt 60/60 bước trên cùng máy. Kết quả này chỉ áp dụng cho cấu hình và lát cắt đã thử, không phải bảo đảm trên GPU thật.

| Kéo liên tục, mỗi bước đúng một lát | WebGL trước | WebGL sau | CPU trước | CPU sau |
| --- | ---: | ---: | ---: | ---: |
| p50, ms | 909,9 | 657,5 | 16,6 | 16,6 |
| p95, ms | 1.450,4 | 792,9 | 32,9 | 29,7 |
| Bước chậm nhất trong 60 bước, ms | 1.894,7 | 1.611,5 | 52,5 | 36,1 |
| Bước dưới 50 ms | 2/60 | 0/60 | 59/60 | 60/60 |
| Lát đồng bộ mỗi giây | 1,14 | 1,52 | 53,29 | 54,85 |

- **Kéo liên tục, `step-drag.json`:** ba hồ sơ mới mỗi cấu hình, mỗi hồ sơ 4 bước làm nóng và 20 bước đo. Đo độ dời của tay nắm khi chuyển 10 lát để suy ra độ dời một lát. Giữ chuột, phát tiếp sự kiện di chuyển mô phỏng từ trong trang ngay khi khung trước đồng bộ. Kiểm đúng chỉ số phim, thanh trượt, chuyển động tay nắm và tín hiệu vẽ 3D mỗi bước. Không đợi lệnh từ trình điều khiển giữa các bước.
- **Kéo rời, `drag.json`:** thử riêng 20 sự kiện chuột do trình duyệt phát sau 4 lần làm nóng, di chuyển 3 pixel CSS mỗi lần, có bước qua nhiều lát. Chỉ tính từ khi trình xử lý nhận sự kiện đến khi quan sát được các tín hiệu vẽ. p95 WebGL tăng từ 17,3 lên 40,5 ms, CPU giảm từ 14,8 xuống 12,2 ms. Các sự kiện có khoảng nghỉ và không tính thời gian chờ trước khi chuyển đến trang, nên không dùng kết quả này để kết luận kéo liên tục đạt 50 ms.
- **Tự động trên máy thử:** chạy riêng công cụ `scripts/bench.mjs --native` có bật service worker và không ép bộ dựng. Cả [bản trước](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/before/auto.json) và [bản sau](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/after/auto.json) chọn CPU. Với 80 bước kéo mỗi bản, p95 là 23,2 và 19,7 ms, cả hai đều đạt 80/80 bước dưới 50 ms. Trong 80 bước **cuộn** bản mới có 1 bước từ 50 ms trở lên, tối đa 62,6 ms. Đây là một lượt riêng, không gộp với bảng ba hồ sơ.
- **Giới hạn phép đo:** các mốc đồng bộ trong trình duyệt không đo thời gian đến khi màn hình vật lý đổi điểm ảnh. Chế độ CPU giữ cơ chế cũ: giảm số điểm ảnh khi kéo rồi làm nét khi dừng. Thời gian tương tác không phải thời gian làm nét cuối cùng.

### Cách đo và diễn giải

- **Thời gian tải:** ba hồ sơ trình duyệt mới mỗi bản và chế độ. Tính từ lúc bắt đầu tải trang đến khi đánh dấu đã vẽ lát 114, đếm từ 0. Mốc tiếp theo đòi ứng dụng đủ dữ liệu và có tay nắm. Lõi mới còn đợi xác nhận đã chép ảnh đầy đủ và khung 3D cùng chỉ số. Lõi cũ không có cùng tín hiệu WebGL, nên điều kiện sau nghiêm ngặt hơn.
- **Cuộn đồng bộ:** phát sự kiện cuộn trong trang, chờ ảnh đổi đúng một lát, tay nắm 3D di chuyển và có tín hiệu dựng mô hình. Mốc WebGL cũ theo lệnh vẽ hình học, mốc mới theo khung được ghép. Bỏ 4 bước đầu của mỗi bố cục, tính số bước hoàn tất chia cho tổng thời gian của 16 bước WebGL hoặc 60 bước CPU. Đây không phải tần số làm tươi của màn hình hay đếm số lần gọi hàm vẽ.
- **Bộ nhớ:** ngay trước mỗi chuỗi cuộn, yêu cầu thu gom rác rồi cộng PSS từ `smaps_rollup` của tất cả tiến trình trong phiên Chromium. PSS phân bổ các trang dùng chung theo tỷ lệ, không chỉ là heap JavaScript. Chỉ đếm các ngữ cảnh phát lệnh vẽ trong chuỗi thao tác, không tính thăm dò WebGL ban đầu.
- **Thống kê:** báo trung vị của ba kết quả từng phiên. Phân vị trong phiên lấy theo hạng làm tròn lên, nên p95 khi chỉ có 16 bước là bước chậm nhất của phiên đó. Không chạy các bài đo đồng thời với nhau. Có thể tính lại bằng `node scripts/summarize-migration.mjs` và xem [bản tổng hợp máy đọc được](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/summary.json).

## Kiểm tra đóng gói và phát hành

- **Mã và nguồn:** `npm test` đạt [132/132 trong 13 tệp](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/post/unit.json), gồm 6 phép thử mới cho tải dần. `npm run check:refs` kiểm được 83 tài liệu trong hồ sơ đã lưu, 412 mục, 5 atlas, 8 ca, không trùng hoặc mồ côi. `node scripts/export-references.mjs --check` xác nhận danh mục Markdown, BibTeX và RIS. Lần này không chạy lại truy vấn DOI hay PMID trực tuyến và không sửa bản xác minh cũ.
- **Hành vi:** cả [11 bộ kiểm tra trình duyệt](https://github.com/imnguy06/anatoslice/tree/feature/cornerstone-vtk/docs/cornerstone/post/gates) đều đạt ở lượt cuối. CPU và WebGL đều qua cùng 14 nhóm M1 đến M3, mỗi bên chụp đủ 21 cảnh như bản gốc. Bộ PACS chạy thêm thao tác hai chiều, phim riêng, đo, ảnh chiếu, cặp MRI và đối chứng. Chromium cảm ứng dùng CPU, có thử xoay một ngón và thu phóng hai ngón. WebKit 27.2 dùng WebGL, thử thao tác chạm và chuyển hướng màn hình, không thử hai ngón hay Safari trên iPad thật.
- **Vercel tại máy:** dùng `@vercel/static-build` 41.1.0 trong thư mục tạm, `npm ci` và build với đường dẫn `/`. Đối chiếu từng tệp theo [cấu hình Build Output v3](https://vercel.com/docs/build-output-api/configuration) và [thư mục static](https://vercel.com/docs/build-output-api/primitives), phục vụ đầu ra bằng Vite preview. Không dùng tên miền hay hệ thống định tuyến thật của Vercel.
- **Cloudflare tại máy:** [Wrangler Pages dev](https://developers.cloudflare.com/pages/functions/local-development/) 4.177.0, ngày tương thích 2026-12-17. Trình thử chuyển hướng `index.html` về `/`, phù hợp [quy tắc bỏ đuôi HTML](https://developers.cloudflare.com/pages/configuration/serving-pages/). Tải lại ngoại tuyến từng bị lỗi. Bản sửa chỉ tạo lại phản hồi HTML từ bản lưu sau chuyển hướng đúng về thư mục gốc của ứng dụng, giữ nguyên thân và header; đã kiểm lại với mạng tắt.
- **Giới hạn:** tại mỗi môi trường trong [hai lượt thử cục bộ](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/hosts/local.json), kiểm đủ 114 phản hồi, ba mặt cắt và ô 3D, cuộn đồng bộ, tải lại CT từ service worker khi tắt mạng. Không tạo dự án, liên kết tài khoản, tải dữ liệu lên hay triển khai trực tuyến trên hai dịch vụ. Yêu cầu ban đầu chỉ cho phép phát hành trên GitHub Pages, còn lần này chỉ làm ở nhánh riêng.
- **Bản tĩnh GitHub Pages:** `npm run lint`, `npm run build` và kiểm tra `index.html` trùng `404.html` đều đạt. Đã kiểm [114 phản hồi HTTP tại máy](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/post/build.json), gồm trang gốc và 113 tệp trên đường dẫn `/anatoslice/`. Tổng dung lượng 137.066.593 byte, tăng 2.132.711 byte so với bản trước, dưới 300 MB. GLB lớn nhất 2.105.868 byte. Service worker có 44 tệp lõi, 67 tệp theo yêu cầu. Tệp CSS sau build trùng SHA-256 bản cũ. Vite cảnh báo gói dựng ảnh nạp động khoảng 2,70 MB sau rút gọn, khoảng 762 kB khi gzip, vượt ngưỡng cảnh báo 1.900 kB. Không tắt cảnh báo.
- **Phiên bản thử:** trang chính có SHA-256 `f3705ac4352ce4a5c4a32075af014e633a5e9163b0872e8e596ae44df99a6f53`. So thư mục đã dùng cho đối chiếu ảnh và bản dựng lại sau sửa ngoại tuyến, chỉ `sw.js` khác. Việc thêm hồ sơ vào Git không chép ảnh kiểm thử vào trang học.

## Tệp thay đổi

| Phạm vi | Tệp |
| --- | --- |
| Ghim thư viện, build và chỉ mục | `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `scripts/slice-index.ts`, `scripts/xml-url.mjs`, `scripts/post-build.mjs`, `scripts/service-worker.js` |
| Nối vào ứng dụng | `src/main.tsx`, `src/components/SliceViewer.tsx`, `src/components/Viewer3D.tsx`, `src/components/CpuModel.tsx`, `src/components/SourcesPanel.tsx` (chỉ dòng phần mềm) |
| Mảng ảnh và luồng tải | `src/lib/volume.ts`, `src/lib/slices.ts`, `src/slice-proofs.d.ts` |
| Bộ dựng trong `src/lib/cornerstone/` | `load.ts`, `engine.ts`, `volume.ts`, `film.ts`, `surface.ts`, `render.ts`, `labelmap.glsl`, `cap.glsl` |
| Kiểm thử và tái lập | `tests/slices.test.ts`, `scripts/check-anchors.mjs`, `scripts/check-stream.mjs`, `scripts/check-migration.mjs`, `scripts/migration-tools.mjs`, `scripts/compare-migration.mjs`, `scripts/check-regression.mjs`, `scripts/check-static-hosts.mjs`, `scripts/summarize-migration.mjs` |
| Ghi công và hồ sơ | `CREDITS.md`, `licenses/Cornerstone3D.txt`, `docs/cornerstone/BASELINE.md`, `docs/cornerstone/README.md` và các ảnh, JSON cùng biên bản trong `docs/cornerstone/`. [FILES.txt](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/docs/cornerstone/FILES.txt) liệt kê từng đường dẫn theo Git. |

## Giới hạn còn lại

- **Đồ họa:** kết quả SwiftShader là phép thử ép WebGL bằng phần mềm, không phải tốc độ GPU thật. Cần thử GPU tích hợp và Safari/iPad thật trước khi quyết định thay bản công khai. Không suy ra máy khác đạt 50 ms từ số đo của máy này.
- **Ảnh:** khử răng cưa thực tế trả `antialias: true` dù đã yêu cầu tắt. Cần xem kỹ rìa trường nhìn, mức xám khi đảo và độ rõ cấu trúc bán trong suốt trên GPU đích. Không lấy sự trùng màu làm xác nhận ranh giới giải phẫu.
- **Tải và bộ nhớ:** luồng lát đầy đủ cần lưới tạm, phần xử lý phản hồi và chỉ mục. Số lưới còn lại không chứng minh không có rò rỉ qua nhiều giờ. PSS không phải VRAM hay đỉnh bộ nhớ. Không thể kết luận băng thông cải thiện từ thử nghiệm HTTP tại máy.
- **Bảo trì:** lớp nối dùng các điểm mở rộng nội bộ của bộ dựng dạng ô và shader của phiên bản vtk.js đã ghim. Khi nâng thư viện, cần kiểm lại ảnh, chọn điểm, mất context, tải dần và PNG. Chế độ CPU là dự phòng độc lập, không dùng làm bằng chứng cho tốc độ của Cornerstone3D.

## Cách kiểm tra lại

Tại gốc nhánh, `node scripts/summarize-migration.mjs` đọc lại số liệu lưu cùng mã, tính lại bảng và đối chiếu các dòng ID với biên bản đã duyệt. Không cần cài trình duyệt để đọc các biên bản này. Muốn chạy mới, dùng Node tương thích trong `package.json`, Chromium/WebKit của Playwright và Linux có quyền đọc PSS; chạy riêng các phép đo để tránh tranh CPU.

```sh
npm ci
npm run lint
npm test
npm run check:refs
node scripts/export-references.mjs --check
npm run build
npm run check:stream
```

Dựng mốc gốc trong thư mục khác bằng `git worktree add --detach ../anatoslice-moc 8a05af5e220c60608fe46b25966d97ee5d935be8`. Trong đó chạy `npm ci` và `npm run build`. Mỗi thư mục chạy `npm run preview -- --host 127.0.0.1 --strictPort --port PORT` ở một cửa sổ riêng, thay PORT bằng 4230 cho bản gốc và 4173 cho bản mới.

```sh
mkdir -p .cache/cs3d/pre
npm run check:atlas -- http://127.0.0.1:4230/anatoslice/
npm run check:atlas -- http://127.0.0.1:4230/anatoslice/ --webgl
cp -R .cache/direct-cpu .cache/direct-webgl .cache/direct-cpu.json .cache/direct-webgl.json .cache/cs3d/pre/
node scripts/check-regression.mjs
node scripts/bench.mjs http://127.0.0.1:4230/anatoslice/ --native
node scripts/bench.mjs http://127.0.0.1:4173/anatoslice/ --native
for mode in "" "--cpu"; do
  for stage in before after; do
    root=http://127.0.0.1:4230/anatoslice/
    extra=""
    if [ "$stage" = after ]; then root=http://127.0.0.1:4173/anatoslice/; extra=--next; fi
    node scripts/check-migration.mjs "$root" "$stage" $extra $mode
    node scripts/check-migration.mjs "$root" "$stage-tools" $extra $mode --tools
    node scripts/check-migration.mjs "$root" "$stage" $extra $mode --measure
    node scripts/check-migration.mjs "$root" "$stage" $extra $mode --drag
    node scripts/check-migration.mjs "$root" "$stage" $extra $mode --step-drag
  done
done
for mode in cpu webgl; do
  node scripts/compare-migration.mjs before after "$mode"
  node scripts/compare-migration.mjs before-tools after-tools "$mode"
done
# Tách công cụ kiểm thử hosting khỏi package-lock của ứng dụng, dùng Node 24.
npm install --prefix .cache/cs3d/hosts --no-save --package-lock=false wrangler@4.177.0 @vercel/static-build@41.1.0
node scripts/check-static-hosts.mjs
node scripts/summarize-migration.mjs .cache/cs3d
```

Ảnh chụp và ảnh sai khác là hình dẫn xuất từ dữ liệu giáo dục của dự án, không phải dữ liệu người dùng. Xem [ghi công và giới hạn tái sử dụng từng bộ](https://github.com/imnguy06/anatoslice/blob/8a05af5e220c60608fe46b25966d97ee5d935be8/NOTICE.md) và [ghi công phần mềm](https://github.com/imnguy06/anatoslice/blob/feature/cornerstone-vtk/CREDITS.md). Giữ các thông báo này khi chuyển tiếp.
