# AnatoSlice

> **Pha 2, nhánh đo kiểm riêng.** Bản cài từ nhánh này có 9 atlas và 8 ca bệnh. Đã rút hai bộ MRI `knee` và `orbit-mr` khỏi dữ liệu phục vụ, bộ chọn và ngân hàng học. Các biên bản đo, quyền và ảnh lịch sử đến [395e385](https://github.com/imnguy06/anatoslice/commit/395e3850e559f10b29c65e2d4a4ccce1b629da00) phản ánh đúng phiên bản cũ. Xem [danh mục nguồn theo nội dung hiện tại](docs/SOURCES.md). Liên kết Pages dẫn đến bản đã phát hành, không phải bản nhánh này.

[Mở ứng dụng](https://imnguy06.github.io/anatoslice/) · [Biên bản và ảnh theo mốc](docs/MILESTONES.md) · [GitHub Actions](https://github.com/imnguy06/anatoslice/actions/workflows/deploy.yml) · [Giấy phép](NOTICE.md) · [Bệnh học hình ảnh](docs/PATHOLOGY.md)

[Học ngay trên lát cắt](docs/DIRECT.md) · [168 điểm chọn trên Pages trước bản đầu, mặt và cổ](docs/qa/live-anchors.json) · [Tra tài liệu theo từng dấu hiệu, cấu trúc và bước đọc phim](docs/SOURCES.md) · [BibTeX](docs/qa/anatoslice.bib) · [RIS](docs/qa/anatoslice.ris)

> **Nhánh kiểm tra đầu, mặt và cổ (28/12/2026)**: [bốn mốc và cách chạy](docs/head-neck/README.md) · [62 mặt nạ của 35 loại cấu trúc](docs/head-neck/review-matrix.md) · [đối chiếu từng trường với nguồn](docs/head-neck/fields.md). Liên kết Pages dẫn đến bản đã phát hành, không phải bản đang rà soát. Nhãn tự động chưa được chuyên gia xác nhận.

Kéo mặt phẳng trên mô hình 3D để xem ngay lát CT hoặc MRI tương ứng. Cuộn trên phim để dịch mặt phẳng ngược lại. Ở các ca có volume, mô hình tổn thương dùng nhãn cùng lưới. Mọi phép dựng ảnh, cắt lát, chấm bài và lưu tiến độ chạy trong trình duyệt.

AnatoSlice phục vụ học tập cá nhân, phi thương mại. Không tài khoản, quảng cáo, thu phí, phân tích hành vi hay tải phim riêng lên máy chủ. Chỉ dùng GitHub Pages để phân phối tệp tĩnh; các liên kết y văn mở trang của nhà xuất bản khi bạn bấm.

> **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.** Mô hình minh họa, vị trí xấp xỉ, chỉ dùng cho học tập, không dùng chẩn đoán. Cập nhật nội dung: 27/12/2026.

![Mặt cắt bốn buồng tim ước lượng, vị trí tâm thất trái và nhãn của chính lát CT](docs/milestones/direct/m2-heart.png)

CT s0372 của Wasserthal, J., [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292) và [nhãn tim v1.0](https://zenodo.org/records/6802614), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), truy cập 27/12/2026. Cắt vùng, ghép nhãn trên CT giống nhau từng voxel, dựng mesh, tái tạo lát xiên và chú thích. [Chi tiết giấy phép](NOTICE.md).

[Đối chiếu mô hình với ảnh gốc](docs/ALIGNMENT.md) theo ba hướng trên 11 bộ ảnh của bản trước. Đường xanh ngọc trên 33 hình là giao tuyến với mô hình đã nén rồi đọc lại. Hai minh họa khớp háng từ CT độc lập không tính vào số này. Ba gói bổ sung có kết quả kiểm tra riêng cho [đầu](docs/qa/head.json), [mặt](docs/qa/face.json) và [MRI cổ](docs/qa/neck-mr.json).

| Vùng | Ảnh học | Cấu trúc | Câu hỏi | Bước đọc | Bài tập tìm tổn thương |
| --- | --- | ---: | ---: | ---: | --- |
| Lồng ngực, cột sống ngực | CT, hình chiếu DRR, phim PA riêng để đo | 69 | 69 | 13 | Dịch màng phổi, dịch màng ngoài tim |
| Bụng và chậu, thắt lưng | CT, hình chiếu DRR | 37 | 37 | 8 | Nang thận trái |
| Não | MRI T1 và T2 của hai mẫu trung bình | 40 | 40 | 8 | Không có ca cá nhân trong atlas |
| Cổ, cột sống cổ | CT, hình chiếu DRR | 18 | 18 | 7 | Không có |
| Đầu và sọ | CT não, xương và DRR | 5 | 5 | 6 | Không có |
| Mặt và xoang | CT, đoạn cổ và DRR | 19 | 19 | 10 | Không có |
| Cột sống cổ, MRI | SE 3500-106, nhãn một phần | 8 | 8 | 3 | Không có |
| Đầu, mũi và xoang | CT và DRR | 14 | 14 | 15 | Không có |
| Não, nền sọ và cổ trên | MRI GR+IR | 34 | 34 | 20 | Không có |

Nhánh này có 244 mục theo cặp vùng và mã nhãn, 244 câu nhận diện, 90 bước đọc giải phẫu (kể cả hình chiếu), 59 mặt cắt đặt sẵn và 6 mốc bề mặt. Một cấu trúc như động mạch chủ có thể có ở hơn một bộ ảnh. Không coi 244 mục là 244 cơ quan khác nhau. Nguồn khác: [CerebrA 2449c, T1 và nhãn](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [mẫu T2 2449a](https://zenodo.org/records/15470657) và [PA ngực của Häggström](https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg). [X-quang mô phỏng](https://pmc.ncbi.nlm.nih.gov/articles/PMC12572527/) là hình chiếu từ CT, khác với phim PA và hai X-quang thật của tab Bệnh học hình ảnh.

## Giải phẫu trực tiếp trên phim

1. Trong **Khám phá**, chọn **Mặt cắt → Bốn buồng tim** rồi bật **Chú thích**. Rê chuột lên một buồng tim, bấm để khóa, cuộn vài lát và theo dõi danh sách **Trong lát này**. Bấm tên trong danh sách để đặt tâm vào phần đang thấy. Mục **Tất cả** đưa tới điểm neo của toàn bộ cấu trúc.
2. Dùng nút bộ lọc cạnh **Chú thích** để chọn viền, tô hoặc tắt, đổi độ đục và nhóm hiển thị. Trên khung hẹp, dùng phân trang hoặc phóng lớn để đọc hết nhãn. Các nhãn chỉ đến vùng phân đoạn thực sự hiện trên phim. Ảnh chiếu có thể có nhiều cấu trúc trên một tia.
3. Mở **Đối chiếu lát** để bấm vào vùng trên sơ đồ SVG, xem các điểm cần đọc và nguồn. Trong **Cấu trúc**, bấm thuật ngữ có gạch chân để chuyển mặt cắt. Mở **Nguồn nhãn và sai số** để xem xuất xứ, mức kiểm tra và giới hạn. Bộ 30 mẫu ngực có [ảnh đối chiếu kỹ thuật](docs/qa/atlas-thorax.png), chưa được xác nhận lâm sàng.
4. Mở **Trắc nghiệm** để tự nhập tên trong **Tự đọc**, chọn tên hoặc chỉ vị trí trong **Hỏi tôi**, hoặc **Thi** với đề ngẫu nhiên. Mặc định tối đa 10 câu, tổng thời gian bằng 30 giây nhân số câu. Đề, điểm và lịch ôn lưu tại máy. Đề trộn vùng dùng tám atlas, khác bài chấm chẩn đoán trong tab bệnh học.
   Trên hình chiếu thẳng hoặc nghiêng của CT đầu, mặt hoặc cổ, chọn **Luyện đọc hình chiếu**. Chỉ hỏi các mốc đã chọn cho tư thế này. Một tia có thể đi qua nhiều nhãn. Ghi chú và tiến độ của hình chiếu được tách theo bộ ảnh, phiên bản nhãn và góc, không dùng chung với các lát CT/MRI.
5. Mở **Đo** ở CT ngực để luyện đặt thước hoặc đo tỷ số trên phim PA độc lập. [Nghiên cứu Framingham](https://pmc.ncbi.nlm.nih.gov/articles/PMC3275437/) và [tổng quan về tỷ số tim–lồng ngực](https://pmc.ncbi.nlm.nih.gov/articles/PMC8125954/) ghi điều kiện đo khác nhau. Phần mềm không tự nhận bờ, kết luận bình thường hay chẩn đoán. Thêm mũi tên và ghi chú trên lát CT/MRI, sau đó xuất PNG ở tiêu đề khung ảnh.

## Bệnh học hình ảnh

Chọn tab **Bệnh học hình ảnh** bên cạnh **Giải phẫu**. Tìm bệnh có hoặc không dấu, lọc theo kỹ thuật và độ khó. Trong **Học theo bệnh**, bấm số trích dẫn để mở tài liệu. Mở dòng dưới từng khung để xem tác giả, mã ca, nơi phát hành, giấy phép, ngày truy cập và thay đổi. Nút chữ i mở toàn bộ ghi công.

| Hệ | Hai bài học | Phim thật |
| --- | --- | --- |
| Thần kinh | [Nhồi máu não](https://zenodo.org/records/7960856), [u thần kinh đệm lan tỏa](https://zenodo.org/records/22205631) | MRI DWI/ADC và T1 sau tiêm/FLAIR |
| Ngực | [Tràn dịch màng phổi, tràn dịch màng ngoài tim](https://zenodo.org/records/20272295) | Hai volume CT |
| Bụng và chậu | [Nang thận trái](https://zenodo.org/records/10047292), [ung thư biểu mô tuyến ống tụy](https://zenodo.org/records/5510650) | Hai volume CT |
| Cơ xương khớp | [Gãy cổ xương đùi](https://commons.wikimedia.org/wiki/File:Mediale_Schenkelhalsfraktur_links_83W_-_CR_ap_-_001.jpg), [thoái hóa khớp háng](https://commons.wikimedia.org/wiki/File:Severe_(T%C3%B6nnis_grade_3)_osteoarthritis_of_the_hip.jpg) | Hai X-quang tĩnh, không dựng giả chuỗi lát cắt |

- **Ca đầy đủ lát cắt**: kéo mặt phẳng, cuộn hoặc đổi trục. Tắt **Tổn thương** để tự quan sát; biểu tượng tâm ngắm đưa về vùng gợi ý. Sáu ca dùng chung công cụ ảnh với atlas, trong đó ba CT cũng có bài tập tìm tổn thương ở tab Giải phẫu, không phải ba bệnh bổ sung.
- **Ca ảnh minh họa**: phóng ảnh thật; không đo, không chỉnh W/L hay cuộn lát ảo. Vùng khoanh trên ảnh và vùng màu trên xương s0193 chỉ giúp định vị. Vị trí minh họa, không phải đo đạc.
- **So sánh**: đặt phim bên cạnh ảnh bình thường cùng vùng. Với volume, cuộn đồng bộ hai chiều quanh mốc gần đúng và chỉnh cửa sổ độc lập. CT đối chiếu thuộc người khác; MRI dùng mẫu T1 trung bình, khác chuỗi xung. Không đồng đăng ký và không dùng để so tín hiệu định lượng.
- **Tự đọc phim**: dùng nút trên thanh đầu để vào một ca ẩn danh tính bệnh, hoặc **Tự đọc ca này** để luyện lại ca đã mở. Đánh dấu một điểm, chọn chẩn đoán, rồi bấm **Xem đáp án**. Chỉ được điểm khi cả hai đúng. Ca sai đến hạn sau 10 phút, có thể ôn ngay; trả lời đúng liên tiếp giãn thành 1, 3, 7, 14, 30 ngày. Có năm trình tự đọc, tổng cộng 23 bước kèm nguồn. Tiến độ và dấu tích được lưu trên trình duyệt.
- **Giới hạn**: bệnh sử có nhãn riêng cho ca trong tài liệu khác, mô tả theo nhóm hoặc thông tin của chính ảnh. Không suy diễn bệnh sử cho người trong ảnh. [Hồ sơ ca, nguồn, ảnh chụp và kiểm thử](docs/PATHOLOGY.md).

> Ca minh họa phục vụ học tập, không dùng chẩn đoán.

## Dùng thử trong một phút

1. Kéo tay nắm giữa viền xanh để chuyển lát. Kéo hai nút tròn để nghiêng. Đổi **Bán trong** sang **Cắt hẳn** hoặc **Nguyên khối** để kiểm tra phần bị cắt. Kéo chuột trái trên mô hình để xoay, chuột phải để dịch, cuộn để phóng. Cảm ứng: một ngón xoay, hai ngón dịch và phóng.
2. Bấm một điểm trong phổi trên CT, quan sát điểm trỏ, tên và phần tô trên mô hình. Bấm trên mô hình để chọn ngược lại. Mở **MPR** xem ba mặt phẳng kèm 3D. Kéo tiêu đề để đổi vị trí khung, kéo đường chia để đổi kích thước.
3. Dùng **Ctrl+K** tìm theo tiếng Việt không dấu, tiếng Anh hoặc Latin. Chọn cấu trúc để đưa mặt cắt qua điểm neo nằm trong nhãn. Cây cấu trúc có nút ẩn từng mục, hộp kiểm nhóm và thanh độ đục. Nhấn **L** để ẩn hoặc hiện tên.
4. Kéo chuột phải trên ảnh để chỉnh W/L hoặc chọn một trong 6 cửa sổ CT. Dùng thước, đầu dò HU trên CT, mũi tên và ghi chú. Nút hình ảnh ở tiêu đề xuất PNG kèm nhãn, nguồn và cảnh báo. **So sánh** trên atlas CT dùng hai cửa sổ độc lập của cùng một lát.
5. Mở **Lồng ngực** trên thanh công cụ để đổi vùng. Với não, chọn T1 hoặc T2 để đổi chuỗi, hoặc **T1 / T2** để cuộn hai ảnh cùng vị trí. T2 không có nhãn riêng, mặc định không chiếu nhãn T1 sang T2. Nếu chủ động bật, nhãn chỉ để đối chiếu, có thể lệch bờ giữa hai mẫu. Cường độ MRI là đơn vị tương đối, không phải HU. [Ảnh so sánh](docs/milestones/direct/m2-compare.png).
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
npm run check:atlas -- --record
npm run check:atlas -- --webgl
node scripts/check-anchors.mjs
npm run check:pathology -- --shots --save
npm run check:access
npm run check:tablet
npm run bench -- --native --strict
npm run bench -- --native --strict --labels
npm run bench -- --native --strict --dataset=cervical
npm run bench -- --native --strict --dataset=neck-mr
npm run bench -- --native --strict --dataset=abdomen
npm run bench -- --native --strict --dataset=brain
npm run bench -- --native --strict --dataset=brain --t2
npm run bench -- --native --strict --case=pdac
npm run bench -- --native --strict --case=stroke --second
```

- **Chức năng**: các script Playwright chạy trên bản preview, không phải máy chủ HMR. `smoke` kiểm tra dựng ảnh, ca, tệp riêng, học và ngoại tuyến. `--webgl` buộc dựng WebGL 2 qua SwiftShader để kiểm tra tính năng, không đo GPU thật. `check:access` dùng axe-core và các thao tác bàn phím. `check:pathology` kiểm tra cả 8 ca, lớp màu, đối chiếu, phóng ảnh tĩnh, chấm đúng/sai, lưu, tải lại và ôn ngoại tuyến. Truyền `--case=stroke|glioma|pleural|pericardial|renal|pdac` cho `bench` (chọn một tên); `--second` chọn ADC hoặc FLAIR.
- **Từng cấu trúc**: [check-anchors.mjs](scripts/check-anchors.mjs) giải nén riêng tệp nhãn, kiểm tra điểm trong mặt nạ và so toàn bộ mã của lát với danh sách trên trang. Sau đó bỏ khóa, rê và bấm trên phim để kiểm tra tên Việt, Anh, Latin, nhóm, mã, thông tin, nguồn và tên trên mô hình. [Kết quả trên Pages](docs/qa/live-anchors.json) chỉ đánh giá phần mềm, không xác nhận ranh giới hoặc chẩn đoán.
- **Cảm ứng**: `check:tablet` mô phỏng màn hình 1080 × 810 và 810 × 1080. Thử chạm đổi lát, MPR, hình chiếu nghiêng, đổi T1/T2, xoay màn hình. Chromium thử thêm kéo tay nắm, xoay một ngón và phóng hai ngón. Để chạy bản WebKit, cài thêm bằng `npx playwright install webkit` cùng các thư viện hệ thống mà Playwright yêu cầu rồi chạy `npm run check:tablet -- --webkit`. Đây không phải kiểm tra trên iPad thật.
- **Thời gian**: chạy riêng từng lệnh đo. `--native` giữ cấu hình Chromium mặc định; bỏ cờ này để tắt GPU hoặc dùng `--swiftshader` để ép ghép hình phần mềm. `--strict` chỉ kiểm tra ngưỡng P95 dưới 50 ms ở cả kéo và cuộn. [Phương pháp](docs/MILESTONES.md#thời-gian-đồng-bộ) tính tới rAF kế tiếp, không đo màn hình vật lý.
- **Sau triển khai**: đợi Pages xanh rồi kiểm tra với cùng bản dựng. Có thể thêm `--save` ở cuối các lệnh để ghi báo cáo vào `docs/qa/`. `check:pages` dùng curl so sánh nội dung trang gốc và từng tệp với dist, kể cả 404.html, Service Worker và các bộ tùy chọn.

```sh
SITE=https://imnguy06.github.io/anatoslice/
npm run check:pages -- "$SITE"
npm run check:atlas -- "$SITE" --record
node scripts/check-anchors.mjs "$SITE" --save
npm run check:access -- "$SITE"
npm run check:pathology -- "$SITE" --save --shots
npm run check:pathology -- "$SITE" --webgl --save
npm run check:tablet -- "$SITE"
npm run check:tablet -- "$SITE" --webkit
npm run smoke -- "$SITE"
npm run smoke -- "$SITE" --webgl
npm run bench -- "$SITE" --native --strict
npm run bench -- "$SITE" --native --strict --labels
npm run bench -- "$SITE" --native --strict --dataset=cervical
npm run bench -- "$SITE" --native --strict --dataset=neck-mr
npm run bench -- "$SITE" --native --strict --dataset=abdomen
npm run bench -- "$SITE" --native --strict --dataset=brain
npm run bench -- "$SITE" --native --strict --dataset=brain --t2
for id in stroke glioma pleural pericardial renal pdac; do
  npm run bench -- "$SITE" --native --strict --case="$id"
done
for id in stroke glioma; do
  npm run bench -- "$SITE" --native --strict --case="$id" --second
done
```

Để kiểm tra lại [10 mốc A đến J](docs/qa/milestones.json), dùng bản sao Git có đủ lịch sử và đã chạy `npm ci`. Từ thư mục gốc, chạy `node scripts/replay-milestones.mjs`. Chỉ dùng trong kho tin cậy vì lệnh thực thi mã của từng commit trong thư mục tạm. Mỗi mốc chạy Vitest và kiểm tra nguồn; mốc A kiểm tra trang hình học qua HTTP, các mốc còn lại dựng ứng dụng. Thêm `--save` nếu muốn cập nhật nhật ký. Không chạy đồng thời với phép đo thời gian.

## Dữ liệu, tọa độ và giới hạn

- **Đầu, mặt và cổ**: s0152 và s1107 từ [TotalSegmentator CT v2.0.1](https://zenodo.org/records/10047292); s0417 từ [TotalSegmentator MRI v3.0.0](https://zenodo.org/records/22688334). Xem [quy trình tái tạo](docs/head-neck/REPRODUCE.md), [giấy phép](CREDITS.md) và [giới hạn từng mặt nạ](docs/head-neck/fields.md). Không ghép CT với MRI từ ca khác.

- **Atlas CT**: [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), s0372 (ngực, 237 × 191 × 211), s0193 (bụng chậu, 257 × 173 × 277) và s0021 (cổ, 147 × 95 × 133), 1,5 mm đẳng hướng. Nhãn tim và động mạch phổi lấy từ [v1.0](https://zenodo.org/records/6802614) sau đối chiếu toàn bộ CT s0372. Mặt cắt tim là xấp xỉ. Chưa xác nhận tình trạng cản quang. Nhãn no_pathology trong meta.csv không thay cho kết luận của bác sĩ. [Bài báo gốc](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/) mô tả phiên bản trước, không thay thế hồ sơ v2.
- **Atlas MRI**: T1 và nhãn từ [CerebrA 2009c đối xứng](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), CC0. T2 từ [Koutsouvelis 2009a đối xứng, đã tách sọ](https://zenodo.org/records/15470657), CC BY 4.0. T2 nội suy theo tọa độ MNI về 193 × 229 × 193, 1 mm của T1. Biên hai mẫu có thể khác, không dùng để đánh giá khớp vi thể hay so sánh ngoài sọ. Đây không phải phim cá nhân, không có CT não đi kèm và không dùng HU cho MRI. Giữ [thông báo MNI](public/MNI-COPYING.txt).
- **Ba ca thực hành**: hai tràn dịch từ [Dataset315](https://zenodo.org/records/20272295) và nhãn nang thận trái s0150 từ [TotalSegmentator v2](https://zenodo.org/records/10047292). Bệnh sử trích riêng từ [Amini và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC12585927/), [Sundberg & Mehta](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979900/) và [Kobayashi và cộng sự](https://pmc.ncbi.nlm.nih.gov/articles/PMC8889350/), **không phải bệnh sử của người có CT**. Ca trong bài của Kobayashi ở bên phải, nhãn CT thực hành ở bên trái. CT đối chiếu của người khác cuộn theo tỉ lệ trường nhìn, không đồng đăng ký, không phải ảnh trước và sau điều trị.
- **Quy ước**: RAS+, đơn vị mm. Gốc là tâm voxel đầu sau cắt vùng, không phải gốc DICOM ban đầu. Trục dương X sang phải người bệnh, Y ra trước, Z lên trên. Lát ngang và trán mặc định hiển thị phải người bệnh ở trái màn hình. Hướng ảnh thay đổi theo lật, xoay, nghiêng. [Kiểm tra giao tuyến](docs/milestones/a.png) đối chiếu hình học với nhãn chứ không đo độ chính xác so với người bệnh.
- **Ngoại tuyến**: trang tự lưu mã, bài học và CT ngực trước. Mở từng bộ khi có mạng hoặc vào **Cài đặt → Lưu mọi bộ ảnh** và chờ **Sẵn sàng ngoại tuyến**. Liên kết đến bài báo vẫn cần mạng. Sau cập nhật, đóng các tab cũ rồi mở lại để kích hoạt phiên bản mới. Trình duyệt có thể dọn cache nếu thiếu dung lượng.

### Phim riêng tại máy

- **Bảo mật**: chỉ chọn tệp đã ẩn danh và có quyền sử dụng. Thẻ DICOM và chữ in sẵn trên ảnh có thể chứa thông tin nhận dạng. Tệp chỉ được đọc sau khi xác nhận, xử lý trong Web Worker, không tải lên và không ghép mesh atlas vào phim riêng. Tệp cùng ghi chú trên đó chỉ ở RAM; PNG do người học chủ động xuất có thể giữ chữ in trên ảnh.
- **NIfTI**: một tệp .nii hoặc .nii.gz 3D đơn kênh cho mỗi chuỗi, phiên bản 1 hoặc 2, có đơn vị và [sform hoặc qform](https://nifti.nimh.nih.gov/nifti-1/documentation/nifti1fields/nifti1fields_pages/qsform.html). Phải tự xác nhận đơn vị HU nếu phù hợp. Không đoán trái/phải khi hai phép biến đổi mâu thuẫn về chiều.
- **DICOM**: CT/MR MONOCHROME1/2 8 hoặc 16 bit, không nén Little Endian, RLE, JPEG Baseline 8 bit, JPEG Lossless, JPEG-LS hoặc JPEG 2000 [theo các cú pháp hỗ trợ](src/lib/codecs.ts). Chấp nhận từng lát và [đa khung](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.6.16.html) có đủ hướng, vị trí và khoảng cách đều. Nội suy ảnh xiên về RAS. Không dùng ảnh màu, chuỗi động hay trộn pha.
- **So sánh hai chuỗi**: phải xác nhận cùng người và đã căn chỉnh. Hai chuỗi DICOM cần cùng nghiên cứu và [Frame of Reference](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.4.html), chuỗi khác nhau và trường nhìn chồng đủ. Hai NIfTI phải có cùng lưới và mã không gian. Ứng dụng không tự đăng ký ảnh; qua kiểm tra hình học không bảo đảm khớp giải phẫu.
- **Giới hạn**: tối đa 2.048 tệp hoặc lát mỗi chuỗi, 2.048 voxel mỗi chiều, tổng 320 MB và 110 triệu voxel. Lưới sau nội suy cũng có giới hạn. Bộ nhớ khả dụng có thể thấp hơn. Tiến độ học, tùy chọn và chú thích trên dữ liệu đi kèm dùng localStorage. Xóa dữ liệu trang sẽ mất các mục này.

## Kiến trúc

Vite, React, TypeScript, Tailwind và một Zustand store trong [study.ts](src/stores/study.ts) giữ giao điểm RAS, trục, góc, nhãn và các tham số ảnh. [space.ts](src/lib/space.ts) dùng cùng cơ sở cho 3D, MPR, con trỏ và phép đo. Mesh của Three.js, React Three Fiber và drei được cắt theo nửa không gian, tô mặt cắt bằng nhãn. NiiVue giải mã NIfTI; shader WebGL 2 lấy mẫu texture 3D cho CT và nhãn. [Đường dựng nhẹ](src/lib/depth.ts) cũng lấy hình học GLB thật và [nội suy volume bằng CPU](src/lib/fast.ts). Không dùng chuỗi ảnh minh họa làm bộ cắt.

## Thêm atlas CT hoặc MRI không sửa mã lõi

1. Đặt NIfTI nén và manifest trong `public/volumes/<id>/`, meshopt GLB trong `public/models/<id>/`. Xem [CT](public/volumes/thorax/manifest.json), [MRI một chuỗi](public/volumes/neck-mr/manifest.json) hoặc [MRI hai chuỗi](public/volumes/brain/manifest.json). Dùng đường dẫn tương đối với public. Ảnh và nhãn cùng lưới RAS; preview cùng biên vật lý. Nhãn NIfTI-1 uint8 với vox_offset 352, 0 là nền, 1–255 trùng ID mesh. MRI có một hoặc hai khóa trong sequences, mỗi khóa có preview/image, signalScale và cửa sổ hiển thị. Dùng script dựng ở phần tiếp theo để lưu số byte và SHA-256.
2. Tạo `src/data/datasets/<id>.json` như [bụng chậu](src/data/datasets/abdomen.json) hoặc [não](src/data/datasets/brain.json). Đặt id duy nhất, tên vi/en, modality (CT hoặc MRI), manifest, initialPoint theo chỉ số voxel từ 0, initialLabel, defaultPreset và referenceId bắt đầu bằng nguồn dataset. Khai báo groups gồm id, vi, en, opacity và items theo mẫu [structures.json](src/data/structures.json) với trường dataset mới. Không khai báo trùng cả hai nơi.
3. Bộ nạp dùng `import.meta.glob` để tự thêm vùng vào bộ chọn khi build. Chỉ các chế độ có dữ liệu phù hợp mới hiện. Nếu cần, thêm hàng có dataset tương ứng ở [quiz](src/data/quiz.json), [checklist](src/data/checklist.json) hoặc [cases](src/data/cases.json). Nếu nguồn mới chưa có, khai báo đầy đủ và xác minh trước khi build. Không tái sử dụng nguồn của vùng khác cho thuận tiện.
4. Với nghiên cứu mới, thêm ghi công vào [attribution.json](src/data/attribution.json), giấy phép và băm manifest đã duyệt vào [release.json](scripts/prepare-cases/release.json). Kiểm tra ảnh, đưa kết quả quét vào [pixels.json](docs/qa/pixels.json), kiểm tra trực quan từng lát có cờ rồi mới ghi trạng thái. Không đổi mã viewer hay bỏ kiểm tra. Mọi tệp ảnh, nhãn và mô hình trong thư mục public/cases, public/models và public/volumes phải có trong cấu hình.
5. Khai báo `labelId`, tên ba ngôn ngữ, mô tả và lưu ý đọc phim song ngữ, màu, `hierarchy` (hệ, cơ quan, phần), `category`, `modalities`, `verification` và `origin` (bộ ảnh, mặt nạ gốc, phương pháp, phiên bản và quyền). Đặt `referenceIds` trùng với `referenceId` ở từng cấu trúc và từng ca bệnh. Với mặt cắt đặt sẵn, khai báo `planes` theo [cấu hình MRI cổ](src/data/datasets/neck-mr.json): trục, góc, điểm, ID mặt nạ thực và nguồn. `landmarks` cho phép neo vào nhãn xương hoặc khe trống giữa hai nhãn. Không đoán nhãn cho vùng trống.
6. Kiểm tra điểm neo trong nhãn, hướng hai bên, sai số mesh, giấy phép và khả năng nhận dạng lại. Chạy lại lint, test, check:refs, build, smoke và check:atlas. [Kiểm thử đóng gói](tests/packaging.test.ts) có ví dụ thêm atlas qua cấu hình và cố ý làm sai để kiểm tra chốt chặn.

### Dựng lại dữ liệu từ bản gốc

Dùng môi trường Python riêng (đã chạy với Python 3.14), sau khi `npm ci`. Chạy từ thư mục gốc. Bộ tải chỉ đọc các đoạn ZIP của nghiên cứu cần dùng từ Zenodo, yêu cầu máy chủ hỗ trợ Range và HTTP 206. Bản gốc, dữ liệu trung gian và mesh chưa nén nằm trong .cache, không đưa lên Git.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/prepare-data/requirements.txt
python scripts/prepare-data/fetch.py atlas s0372 s0193 s0021 s0150 meta
python scripts/prepare-data/fetch.py cardiac s0372
python scripts/prepare-data/fetch.py cases 2zHKMjiC9JcwK4Fc 4aNzm3bJxzZGwh1O meta
python scripts/prepare-data/fetch-mni.py
python scripts/prepare-data/pa.py
studies="thorax abdomen brain cervical pleural pericardial renal"
python scripts/prepare-data/build.py $studies
node scripts/prepare-data/compress.mjs --without-normals thorax abdomen brain cervical renal
# Hai ca L1: giữ cấu hình nén trước đó.
node scripts/prepare-data/compress.mjs pleural pericardial
python scripts/prepare-data/audit.py $studies
python scripts/prepare-cases/build_cases.py
node scripts/prepare-data/compress.mjs --without-normals stroke glioma pdac neck cox
python scripts/prepare-data/audit.py stroke glioma pdac neck cox
# Cần Tesseract 5 và bộ ngôn ngữ eng, chỉ ở bước chuẩn bị dữ liệu.
python scripts/prepare-cases/audit_pixels.py --save
python scripts/prepare-data/contacts.py
```

Trước lệnh `pa.py`, tải **Original file** từ [phim PA, Commons ID 61738612](https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg) vào `.cache/pa.jpg`. Script dừng nếu SHA-256 không trùng tệp đã xem. Không đưa các tệp gốc vào public.

Với MRI, [bộ tải](scripts/prepare-data/fetch-mni.py) kiểm tra mã SHA-256 của T1, nhãn và T2 ở hai bản phát hành độc lập. Kiểm tra phép chuyển giữa hai affine và độ phủ trước khi đổi lưới T2. [Cấu hình não](scripts/prepare-data/brain.json) ánh xạ từng mã gốc sang mã bài học. Không thay bằng atlas bất đối xứng. Với các ca bệnh, xem [quy trình nguồn ảnh, phân đoạn và quét chữ](docs/PATHOLOGY.md#thêm-và-dựng-lại-ca).

Với bộ mới, cung cấp CT và các mask nhị phân cùng affine, cùng kích thước trong `.cache/atlas/<study>/`. Tạo cấu hình xử lý theo [thorax.json](scripts/prepare-data/thorax.json). Khoảng cắt của từng trục bao gồm chỉ số đầu, không bao gồm chỉ số cuối. Chọn kích thước lẻ, nhãn liên tiếp từ 1 và các cặp phải/trái cần kiểm tra. Truyền tên cấu hình cho ba lệnh cuối. Quy tắc gộp: nhãn sau ghi đè phần chồng lên nhãn trước. Kiểm tra trường overlap và ảnh giao tuyến trong `.cache/mesh/<id>/`. Khi đổi dữ liệu, rà lại tệp có hash cũ trước khi loại khỏi public.

### Kiểm lại GLB và thông báo quyền của nhánh đo kiểm

Với đầu, mặt và cổ, sau khi tạo đủ dữ liệu trung gian theo các quy trình riêng, dùng `node scripts/prepare-data/compress.mjs --without-normals head face neck-mr sinonasal cranial-mr`. Tham số này chỉ bỏ luồng `NORMAL` độc lập của GLB Meshopt tương thích, không mặc định áp dụng cho mọi bộ mới. Không áp dụng cho `pleural` hoặc `pericardial`. Đây là hướng dẫn tái dựng từ dữ liệu nguồn, không phải lệnh cần chạy khi chỉ học hoặc build web.

Khi chuyển từ bản [395e385](https://github.com/imnguy06/anatoslice/commit/395e3850e559f10b29c65e2d4a4ccce1b629da00), hàm [withoutStoredNormals](scripts/prepare-data/normal-free.mjs) nhận trực tiếp byte GLB đã phát hành, không nén lại vị trí hay chỉ số. Chép biên nhận ban đầu vào [docs/qa/395e385](docs/qa/395e385) trước khi ghi biên nhận mới ở `docs/qa/<id>.json`. So từng node sau giải mã: ID, thứ tự, XYZ theo mm, chỉ số tam giác, pháp tuyến tính lại, hộp bao và khoảng cách với nhãn. Không coi SHA của tệp mới là bằng chứng khớp hình học. Giữ ảnh kiểm tra cùng góc, lát và cửa sổ. Khi đổi GLB phải cập nhật đường dẫn có băm, số byte, SHA-256 trong manifest, băm manifest trong [release.json](scripts/prepare-cases/release.json) và URL kỹ thuật phụ thuộc nếu có. Không lấy một lần dựng lại từ ảnh gốc để thay thế phép so sánh hai GLB.

Xem [chỉ mục CREDITS](CREDITS.md) để tra quyền từng gói, đối chứng và ảnh dẫn xuất. Chưa phát hành lại hai ca Dataset315 nếu chưa giải quyết điểm L1 giữa [hồ sơ quyền dữ liệu](https://api.datacite.org/dois/10.5281/zenodo.20272295) và [metadata trong ZIP](docs/qa/dataset315-metadata.json).

## Kiểm soát nguồn

[Danh mục APA 7](src/data/references.json) và [biên nhận xác minh](src/data/verification.json) là hai tệp riêng. Mỗi mô tả, câu hỏi, ca, bước đọc, preset và mục kỹ thuật dùng danh sách referenceId. Thuật ngữ tham chiếu [FIPAT TA2](https://ta2viewer.openanatomy.org/) và [giáo trình của Trường Cao đẳng Y tế Hà Nội](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html). Nguồn từng bài có URL, định danh khi có và vị trí tra cứu trong ứng dụng.

- **Kiểm tra không cần mạng**: `npm run check:refs` chống nguồn thiếu, trùng, mồ côi, ID không tồn tại, định danh hoặc tiêu đề không khớp, thiếu biên nhận, mục chưa xác minh và nhãn lệch manifest. Chạy trực tiếp trong workflow và cả trong build. Việc sửa bản ghi thư mục làm thay đổi dấu vân tay và yêu cầu đối chiếu lại.
- **Kiểm tra trực tuyến**: `npm run verify:refs -- --report` đối chiếu mã và tiêu đề qua Crossref, PubMed E-utilities. Trong 75 DOI, 64 khớp trực tiếp và 11 DOI dữ liệu trả 404 ở Crossref rồi được xác nhận ở DataCite. Cả hai phản hồi được ghi lại; 86 PMID có biên nhận PubMed. Chỉ kiểm mục mới hoặc thay đổi bằng `npm run verify:refs -- --new --report`. Xem [chỉ mục tra cứu](docs/qa/online-identifiers.json). Các tiêu chuẩn và bảng thuật ngữ không có mã dùng [biên nhận tài liệu](scripts/standard-evidence.json). CI kiểm biên nhận có sẵn, không phụ thuộc tính sẵn sàng của API.
- **Bảng tra cứu**: `npm run docs:refs` kiểm tra nguồn rồi kết xuất lại [chỉ mục](docs/SOURCES.md), BibTeX và RIS từ dữ liệu và bộ xuất của ứng dụng. Chạy lệnh này trước khi commit các thay đổi nội dung. CI dùng `node scripts/export-references.mjs --check` để phát hiện bản trích xuất cũ. Bản RIS trong kho chỉ chuẩn hóa xuống dòng và bỏ khoảng trắng ở cuối dòng.
- **Kiểm tra ca**: thiếu tên tác giả, mã ca, quyền phái sinh, ngày, nguồn ảnh, hai tài liệu y khoa độc lập hoặc nguồn cho từng bước đều làm kiểm tra thất bại. Chặn tệp không khai báo, header NIfTI có chữ/phần mở rộng, WebP có khối ngoài ảnh, trường hồ sơ định danh và băm không khớp. Phải xem ảnh trực tiếp; OCR không chứng minh ẩn danh tuyệt đối.
- **Kiểm tra con người**: xác minh tên tác giả, ấn bản, trang, đoạn mô tả và quyền sử dụng; không tự điền thông tin thiếu. Kiểm tra tự động không đánh giá tính đúng đắn của diễn giải y khoa. Giá trị W/L là ví dụ từ bài báo, không phải chuẩn áp dụng cho mọi máy.

## GitHub Pages

1. Dùng repo công khai tên `anatoslice`. Ở **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions** theo [hướng dẫn GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Push lên main hoặc chạy tay **Actions → Check and deploy AnatoSlice → Run workflow**. [Workflow](.github/workflows/deploy.yml) cài theo lockfile, kiểm tra, đóng gói dist, rồi dùng job riêng có quyền Pages và OIDC để triển khai. Không dùng nhánh chứa bản build, Vercel hay dịch vụ khác.
3. Nếu đổi tên repo, Actions mặc định dùng tên mới. Để ghi đè, đặt biến Actions `VITE_BASE_PATH`; khi chạy local dùng `VITE_BASE_PATH=/ten-moi/ npm run build`. [Vite](vite.config.ts) mặc định dùng /anatoslice/. Đường dẫn tài nguyên và phạm vi Service Worker theo base. Một trang dùng state, không có đường dẫn /quiz. Post-build sao chép index thành 404.html.
4. Theo [giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), site không quá 1 GB, triển khai tối đa 10 phút, băng thông mềm 100 GB/tháng. Mốc mềm 10 build/giờ không áp dụng cho workflow Actions tùy chỉnh này. Dự án tự chặn nếu dist vượt 300 MB, tệp quá lớn hoặc GLB khi dựng vượt 5 MB. Dùng tên có hash và cache có phiên bản, không phụ thuộc header tùy chỉnh. Nếu mở rộng sang GitHub Releases, phải thử CORS, quyền tải và điều chỉnh chính sách kết nối trước; hiện không dùng Releases làm CDN.

## Giấy phép và hướng tiếp theo

[MIT](LICENSE) chỉ áp dụng cho mã nguồn gốc. [NOTICE](NOTICE.md) ghi tác giả, mã ca, giấy phép, chỉnh sửa và quyền riêng của từng ảnh, mô hình và phông chữ. [Bản chuyển đổi phim Hellerhoff](https://commons.wikimedia.org/wiki/File:Mediale_Schenkelhalsfraktur_links_83W_-_CR_ap_-_001.jpg) và phần ảnh khi chụp lại giữ [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Dataset315 có hai khai báo khác nhau, xem NOTICE. Bản dựng có third-party.txt. Không dùng ảnh từ MedPix hoặc nguồn cấm phái sinh.

Ưu tiên tiếp theo là thử trên iPad và GPU vật lý, kiểm tra khả năng dùng bằng trình đọc màn hình, rồi mới mở rộng dữ liệu đã được thẩm định. Ứng dụng không kết nối PACS bệnh viện, không tự đăng ký CT với MRI và không đưa ra chẩn đoán.
