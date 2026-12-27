# AnatoSlice | Kiểm kê trước khi đổi bộ dựng hình

Mốc đối chiếu là [8a05af5e220c60608fe46b25966d97ee5d935be8](https://github.com/imnguy06/anatoslice/tree/8a05af5e220c60608fe46b25966d97ee5d935be8) trên main. Bản sao tĩnh riêng chạy ở cổng 4230. Đã đối chiếu SHA-256 của 111 phản hồi trong [biên bản Pages của bản gốc](https://github.com/imnguy06/anatoslice/blob/8a05af5e220c60608fe46b25966d97ee5d935be8/docs/qa/live-assets.json), gồm cả URL thư mục và index.html. Đây là kiểm tra lại bản lưu, không thay cho việc truy cập một bản triển khai mới.

## Sơ đồ dữ liệu ở mốc gốc

| Mã | Tính năng quan sát | Nguồn dữ liệu, nơi xử lý và điều kiện phải giữ |
| --- | --- | --- |
| A | Mở bài, tải nhanh, nâng chất lượng, đổi vùng | App → lib/volume.openAtlas: tệp cấu hình → manifest RAS, xem trước NIfTI qua NiiVue, GLB và mặt nạ Uint8 đầy đủ, kiểm kích thước và SHA-256. upgrade chờ trọn tệp ảnh trước khi thay; hai chuỗi MRI đổi đồng thời. |
| B | Cặp 3D + phim, MPR, phóng ô, đổi chỗ và kéo vách | Panes chọn các ô đang dùng. SliceViewer tạo một WebGL2 cho từng ảnh hoặc fastSlice CPU; Viewer3D mở Canvas của React Three Fiber riêng hoặc CpuModel. Không có máy chủ dựng ảnh. |
| C | Ba trục, nghiêng hai góc, cuộn, kéo tay nắm, nhấp vào phim, phím mũi tên, PageUp/Down, 1/2/3, R | stores/study giữ một điểm RAS, axis và tilt. lib/space.plane, reslice.frame, toScreen/toWorld dùng tâm voxel và đơn vị mm. Chỉ mặt đang chọn nhận góc nghiêng. Giao điểm, bộ đếm, thước và R/L/A/P/S/I do overlay và Toolbar vẽ. |
| D | Xoay, dịch, phóng 3D; cắt, trong, nguyên khối; đổi phía và bật/tắt tấm; tìm đến cấu trúc | lib/mesh.unpackMesh mở GLB Meshopt từ cùng bài. Nhãn ID là thuộc tính lưới. Section lấy màu từ mask, không phải một CT khác. Viewer3D.Overlay chiếu điểm, mốc, góc và tay nắm từ camera. get().move và nearestLabelPoint nối trở về cùng thể tích. |
| E | W/L, thiết lập sẵn, đảo màu, lật, xoay 90°, pan/zoom, fit, giá trị HU/tín hiệu | PACS, SliceViewer, reslice và fast. Nội suy tuyến tính cho ảnh, không nội suy ID; scalar đọc trực tiếp mẫu gốc. MONOCHROME1 tính cùng tùy chọn đảo. |
| F | Hover, khóa, bỏ khóa, đồng bộ tên 3D, ẩn tên | Điểm thế giới → labelAt → nhãn trong structures.json theo dataset + ID. stores/section và shownames kiểm soát hiện/ẩn. Tooltip VI, Latin, nhóm, số và RAS. Không gán tên cho nền. |
| G | Lớp phủ tắt, viền, tô, độ đậm, nhóm và cây | stores/section.useMaskStyle → lib/section.maskStyle: LUT, opacity, ẩn, alpha, lọc. Chế độ nghỉ/khóa/hover dùng cùng mask; không gán nhãn tham chiếu cho người khác. |
| H | Danh sách trong lát, chú thích lề, phân trang, nhảy đến nhãn | lib/section.section lấy mẫu đúng mặt cắt, kể cả xiên. Anchor bên trong mỗi ID, leaderPage, paintLeaders và leaderAt sử dụng cùng f.b. StructureTree, tìm kiếm tên, Latin, không dấu và InfoPanel dùng danh mục, không dò theo khung bao. |
| I | Mặt cắt chuẩn, mốc bề mặt, sơ đồ, gợi ý và thuật ngữ | data/datasets + stores/section.navigateTo kiểm ID tại voxel trước khi nhảy. SliceGuide lấy mặt nạ của chính lát; InfoPanel/SourcesPanel dùng mã tài liệu có sẵn. |
| J | So hai cửa sổ và T1/T2 | CompareView dùng cùng điểm, cửa sổ độc lập. Cặp cùng khung dùng partner. Không gắn nhãn T1 lên T2 nếu chưa cho phép chiếu, phải giữ cảnh báo và thông tin ghi công. |
| K | X-quang mô phỏng, góc chiếu, chọn nhiều cấu trúc chồng | Radiograph + projection.worker tính tia qua thể tích CT và mặt nạ. Không thay ảnh chiếu bằng MPR. Phim PA đo CTR và hai phim bệnh học thật không phải DRR. |
| L | Hỏi tên / chỉ điểm, tự đọc, thi, chấm giờ, ôn sai, tiếp tục sau tải lại | Quiz, Practice, lib/learning dùng quiz.json và ID mặt nạ tại điểm. Khi mù phải ẩn lời giải, tên, ghi chú, hình 3D nếu cần; điểm không nhãn không được chấm. Tiến độ lưu tại máy. |
| M | Đo đoạn, đọc số, thực hành CT và CTR phim PA | Measurements, marks, overlay dùng khoảng cách mm và khóa lát; CTR dùng hai bề ngang trên phim thật kèm nguồn. Giữ hiệu chỉnh đầu mút bằng bàn phím và chuột. |
| N | Ghi chú, mũi tên, hoàn tác, trở lại lát, PNG | Annotations, stores/annotations, lib/marks theo khóa thể tích và mặt. exportSlice ghép canvas ảnh đang xem, crosshair, thước, nhãn, ghi chú, nguồn, giấy phép lên PNG. |
| O | Checklist, ca CT và đối chứng | Checklist/CaseMode, dữ liệu riêng từng ca. Điểm liên kết bằng relative, không dùng chung mask giữa hai bệnh nhân. |
| P | Bệnh học: tìm, lọc, học, tự đọc, so với đối chứng, câu hỏi, ghi công | stores/pathology + components/pathology; volume dùng SliceViewer, ghép chuỗi theo manifest, mapControl cho đối chứng. Ảnh đơn dùng CompareSplit, không có lát giả. Che tổn thương và đáp án trong tự đọc. |
| Q | Tệp cá nhân DICOM, NIfTI, huỷ tải, bảo mật | LocalFiles + lib/local.worker và bộ giải mã nội bộ. Lưới chuẩn hóa tại máy, không lấy mask atlas, không lưu ghi chú riêng, không gửi dữ liệu ra ngoài. |
| R | Nguồn, kiểm chứng, Credits, ngôn ngữ, hướng dẫn, cài đặt | SourcesPanel, lib/references, catalog, scripts/check-refs và export-references. Giữ nguyên dữ liệu học thuật, kết quả DOI/PMID lưu trước đây, chỉ bổ sung tín chỉ phần mềm ở đợt này. |
| S | PWA, tải tùy chọn, ngoại tuyến, chế độ máy yếu | main, fast.software, Settings, offline và scripts/service-worker.js. Thiết lập CPU/WebGL lưu tại thiết bị. PWA chỉ giữ tệp tĩnh của ứng dụng, không thu thập dữ liệu. |
| T | Chuột, bàn phím, cảm ứng, giao diện nhỏ, đường dẫn Pages | useKeys, Toolbar, Panes và CSS gốc. Kiểm thêm check-access, check-tablet, đường dẫn tương đối, service worker và CSP sau build. |

## Cách lập bằng chứng

Chạy scripts/check-atlas.mjs không dùng --record để không ghi đè biên bản các mốc đã duyệt. Bộ này thao tác thực tế trên ảnh, kể cả CT ngực 114 (đếm từ 0), hover ID 8, chọn ID 32, chuyển lát, lật chế độ lớp, tim bốn buồng, các vùng khác, quiz/thi, MPA, PA, ghi chú, tải PNG và màn hình nhỏ. Các đề thi có ngẫu nhiên được kiểm theo ID và đáp án của chính lần đó, không tính chênh ảnh hai đề khác nhau.

scripts/check-migration.mjs quay lại cùng chuỗi thao tác, ghi canvas ảnh và lớp chữ tách biệt cùng dữ liệu DOM ở mỗi mốc. Khi so hiệu năng, chạy riêng --measure trên bản tĩnh đã đóng băng, với profile Chromium mới cho mỗi lần, không service worker. Không dùng các số cũ của dự án làm số trước/sau. Bản test đếm WebGL2 có phát lệnh vẽ, không tính canvas thăm dò khả năng đồ họa. Soát riêng đường CPU, không công bố nó như hiệu năng WebGL.

Trên cùng máy, khởi động hai server độc lập cho hai thư mục dist. Đổi cổng nếu cần, giữ nguyên địa chỉ tương ứng giữa các lượt. Ví dụ:

```sh
node scripts/check-migration.mjs http://127.0.0.1:4230/anatoslice/ before
node scripts/check-migration.mjs http://127.0.0.1:4230/anatoslice/ before --measure
node scripts/check-migration.mjs http://127.0.0.1:4173/anatoslice/ after --next
node scripts/check-migration.mjs http://127.0.0.1:4173/anatoslice/ after --measure --next
```
