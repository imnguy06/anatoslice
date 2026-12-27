# AnatoSlice | Chạy và đối chiếu gói đầu, mặt và cổ

Chỉ dùng để học, không dùng chẩn đoán. Các bài thử dưới đây xác nhận phần mềm đọc đúng tệp, giao diện phản ứng đúng và kết quả có thể kiểm tra lại. Chúng không chứng minh mặt nạ đúng về giải phẫu và không thay thế việc một người xem từng cặp ảnh.

## Chạy bản đã đóng gói

Không cần Python hoặc mô hình AI nếu chạy từ mã nguồn có sẵn trong kho. Dùng Node theo `package.json` và khởi chạy từ thư mục gốc có `package-lock.json`. Với ZIP bản xem thử riêng, chỉ cần làm theo `DOC-TRUOC.md` trong ZIP thay vì cài môi trường phát triển.

~~~sh
npm ci
npm run lint
npm test
npm run check:refs
node scripts/export-references.mjs --check
node scripts/head-neck-index.mjs --check
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
~~~

Mở đường dẫn `/anatoslice/` tại địa chỉ cục bộ mà Vite in ra. Mặc định là [trang chạy trên máy](http://127.0.0.1:4173/anatoslice/). Dùng cửa sổ lệnh thứ hai cho kiểm thử. Không đổi `base`, không bật workflow hay tải dữ liệu lên mạng chỉ để kiểm tra.

~~~sh
npx playwright install chromium
base=http://127.0.0.1:4173/anatoslice/
node scripts/check-head-neck.mjs "$base"
node scripts/check-head-neck.mjs "$base" --webgl
node scripts/check-anchors.mjs "$base"
node scripts/smoke.mjs "$base"
node scripts/check-atlas.mjs "$base"
node scripts/check-pathology.mjs "$base"
node scripts/check-access.mjs "$base"
~~~

Hai báo cáo nằm trong `.cache/hn/qa-cpu/` và `.cache/hn/qa-webgl/`. Chỉ đọc các tên xuất hiện trong `captures` của `report.json` vừa tạo thành công. Không dùng ảnh từ các lần chạy dở. WebGL 2 trong phép thử dùng SwiftShader, không phải phép đo GPU vật lý.

### Đo thao tác

Chạy các lệnh dưới đây lần lượt, không chạy bài thử nặng song song. Mỗi kiểu thao tác có 8 lần khởi động không tính điểm và 80 sự kiện một lát. Đo từ sự kiện tới khi ảnh và mô hình cùng đổi, sau đó đợi một nhịp vẽ tiếp theo. Cờ `--strict` kiểm p95 nhỏ hơn 50 ms, không cam kết thời gian trên mọi thiết bị.

~~~sh
for id in head face cervical brain; do
  node scripts/bench.mjs "$base" --dataset="$id" --strict
done
node scripts/bench.mjs "$base" --dataset=brain --t2 --strict
node scripts/bench.mjs "$base" --dataset=neck-mr --sweep=10 --strict
for id in head face cervical brain; do
  node scripts/bench.mjs "$base" --dataset="$id" --labels --strict
done
node scripts/bench.mjs "$base" --dataset=neck-mr --sweep=10 --labels --strict
~~~

Sáu cấu hình mặc định và năm cấu hình bật đường dẫn nhãn cho tổng cộng 1.760 thao tác. Không bật nhãn gốc trên T2. Xem cả số lần đạt hoặc vượt 50 ms trong `throughNextRafMs.atLeast50ms`, kể cả khi p95 đạt. Chuỗi MRI cổ ngắn nên đảo chiều sau 10 bước, không thay số mẫu. Mỗi bước ở đây là một vị trí hiển thị, không phải một lát thu nhận mới. Phép thử này không đo thời gian dựng DRR hay thời gian ánh sáng phát ra từ màn hình.

### Đối chiếu bản cũ

Dựng một bản tĩnh độc lập của [mốc gốc 62ae09c](https://github.com/imnguy06/anatoslice/commit/62ae09ce840ad93955c9a6e32b9db79933c8624d) với cùng Node, Chromium và đường dẫn cơ sở. Chạy bản đó trên cổng khác, ví dụ 4174. Trong thư mục của nhánh mới, dùng cùng một tập lệnh kiểm tra cả hai để tránh sai số do thay bộ chụp.

~~~sh
node scripts/check-migration.mjs http://127.0.0.1:4174/anatoslice/ hn-baseline --cpu
node scripts/check-migration.mjs "$base" hn-final --cpu
node scripts/compare-migration.mjs hn-baseline hn-final cpu
~~~

Kết quả so sánh là `.cache/cs3d/hn-final/compare-cpu/pixels.json`. Chỉ xét các lớp ảnh, lớp phủ và PNG liệt kê ở đó. Không suy ra mọi màn hình, mọi góc chiếu hoặc mọi thiết bị đều giống nhau.

## Đối chiếu mặt nạ và tài liệu

1. Dùng [bảng tra số lát trên thanh cuộn](vi-tri-lat.md) hoặc [bảng tọa độ 62 mặt nạ](review-matrix.md) để mở đúng tấm ảnh. Đối chiếu mã in trên cặp, vùng được tô, bên phải/trái, điểm và lát lân cận. Bên trái là ảnh không nhãn, bên phải là đường biên của cùng một lát. Đối với MRI cổ, ưu tiên cột X có tâm lát thu nhận.
2. Đối chiếu tên và từng trường ở [bảng bằng chứng](fields.md) với mục/hình/bảng ghi trong tài liệu. Nguồn thiếu được đánh dấu tại đây, không đưa phát biểu chưa có nguồn vào app. Phân biệt chứng cứ mô tả y khoa với bằng chứng về vùng mặt nạ thực tế.
3. [Tệp xác minh](../../src/data/verification.json) giữ các phản hồi đã rút gọn. Chỉ khi thêm hoặc đổi nguồn mới chạy `npm run verify:refs -- --new --report`, rồi `npm run docs:refs` và `node scripts/head-neck-index.mjs`. Không sửa `check:refs` để bỏ qua lỗi.
4. [Lệnh dựng tấm ảnh](../../scripts/prepare-data/hn_review.py) đọc trực tiếp NIfTI phát hành. Để tạo lại, cài các thư viện trong `scripts/prepare-data/requirements.txt` rồi chạy `python scripts/prepare-data/hn_review.py --out .cache/hn/review`. So tệp `slices.json` và các PNG mới với [nhật ký](review.json) và [ảnh đối chiếu](samples/), không tự nâng trạng thái xác nhận.

## Tái tạo dữ liệu gốc khi thực sự cần

Các bước này chỉ dành cho người duy trì. Thực hiện trong bản sao riêng, giữ bản trước để so sánh và không đưa `.cache` lên Git. Thư mục `public` của phiên bản đang dùng đã có các gói hoàn chỉnh. Không cần tải lại dữ liệu để học.

- **Nguồn CT**: tệp mở của [TotalSegmentator CT v2.0.1](https://zenodo.org/records/10047292). Chỉ tải s0152 và s1107. CT cổ s0021 không dựng lại.
- **Nguồn MRI**: [TotalSegmentator MRI v3.0.0](https://zenodo.org/records/22688334), mã s0417. Không xử lý lại [T1 và nhãn CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) hoặc [T2 2009a](https://zenodo.org/records/15470657).
- **Trọng số**: đặt đúng ba tệp ZIP chưa giải nén vào `.cache/hn/`: Dataset115_mandible.zip, Dataset113_ToothFairy3.zip từ [v2.5.0-weights](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.5.0-weights) và Dataset776_headneck_bones_vessels_492subj.zip từ [v2.3.0-weights](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.3.0-weights). Mã chạy kiểm SHA-256 trước khi đọc. Không dùng tệp thay thế. Xem [giấy phép và bài trích dẫn](../../CREDITS.md).
- **Công cụ**: dùng môi trường riêng cho gói [PyTorch 2.10.0 CPU](https://pytorch.org/get-started/previous-versions/) và [dynamic-network-architectures 0.4.4](https://pypi.org/project/dynamic-network-architectures/0.4.4/). Chỉ cần các module mạng để suy luận, không dùng CLI hoặc dịch vụ tách nhãn từ xa. Môi trường dựng ảnh đã dùng Python 3.14.8. Phiên bản và quyền sử dụng của các thư viện nằm trong CREDITS.

~~~sh
python -m pip install -r scripts/prepare-data/requirements.txt
python scripts/prepare-data/fetch.py atlas s0152 s1107
python scripts/prepare-data/fetch_cervical_mri.py s0417
python scripts/prepare-data/head_inference.py head face jaw larynx vessels
python scripts/prepare-data/hn_packs.py head face neck-mr
node scripts/prepare-data/compress.mjs head face neck-mr
python scripts/prepare-data/audit.py head face neck-mr
~~~

Lệnh tạo gói ghi tệp có tên kèm băm. Trước khi chạy lại phần đóng gói, chuyển riêng thư mục của ba gói cũ trong `public/volumes/` và `public/models/` sang nơi sao lưu ngoài `public` để không còn tệp thừa. Giữ nguyên các thư mục khác. Tính toán dấu phẩy động có thể khác theo nền tảng: khi băm thay đổi, dừng và đối chiếu đầu vào, affine, số voxel, vùng chồng lấp, lưới và các cặp ảnh trước khi cập nhật hồ sơ duyệt.

### Quy tắc không suy diễn

- **s0152**: phần sọ khi đã loại răng, xử lý chồng lấp và áp dụng đồng thuận ở vùng răng chỉ được mất voxel, không được nhận thêm voxel. Không gán phần mất cho hàm dưới. [Biên bản](provenance/head.json) lưu số bỏ theo Z, băm mặt nạ loại và cấu hình nguồn.
- **s1107**: hàm trên là phần giao của ba nhãn, không phải toàn xương. Không dựa vào đối xứng để tạo tĩnh mạch cảnh trong trái. [Biên bản](provenance/face.json) tách từng tác vụ và mặt nạ đầu vào.
- **s0417**: phân biệt 13 vị trí dọc gốc và 24 vị trí xen giữa. Tất cả 13 tâm gốc phải trùng mức xám và nhãn khi lấy mỗi ba vị trí. Không ngoại suy C1 hoặc các cung sau. Xem [phép lấy mẫu](provenance/neck-mr.json).
- **DRR**: mỗi góc dùng danh sách mốc riêng trong `projectionViews` của cấu hình. Tia ảnh và nhãn dùng cùng hình học. Kiểm tra khả năng nhìn thấy trên chính hình chiếu trước khi thêm vào `labels` hoặc `practice`. Không tự sao danh sách CT sang DRR.

Chưa công bố khi chưa đối chiếu thủ công, chưa đánh giá nguy cơ nhận diện qua hình học đầu mặt hoặc thiếu quyền phân phối. Không đánh dấu nhãn là đã được chuyên gia xác nhận từ kết quả đo phần mềm.
