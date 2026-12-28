# AnatoSlice | Giải phẫu trực tiếp trên phim

[Mở trạm học](https://imnguy06.github.io/anatoslice/) · [Biên bản](MILESTONES.md) · [Tra nguồn theo nội dung](SOURCES.md) · [Bệnh học hình ảnh](PATHOLOGY.md) · [Quyền sử dụng](../NOTICE.md)

**Thử với bốn buồng tim:** mở Lồng ngực → Mặt cắt → Bốn buồng tim, bật Chú thích rồi bấm Tâm thất trái trên phim. Bấm tiếp “tâm nhĩ trái” trong đoạn mô tả và chuyển qua Đối chiếu lát. Di chuyển một vài lát để thấy đường viền, danh sách, sơ đồ và mô hình cùng đổi theo. Mặt cắt tim đặt sẵn là ước lượng cho bộ CT này, không phải mặt cắt chuẩn đã được thẩm định.

[![Tâm thất trái và bốn buồng tim trên CT](milestones/direct/m2-heart.png)](milestones/direct/m2-heart.png)

CT s0372 và mặt nạ của Wasserthal, [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292) và [v1.0](https://zenodo.org/records/6802614). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), truy cập 27/12/2026. Đã cắt vùng, gộp nhãn sau khi đối chiếu dữ liệu, dựng lại lát xiên, mô hình và chú thích. Chỉ dùng để học, không thay thế chẩn đoán.

## Ba mốc, một bản tích hợp

Cả ba nhóm chạy trên cùng một bản, không phải ba lần phát hành khác nhau. [Nhật ký trên GitHub Pages](qa/direct-live-cpu.json) và [bản dựng tại máy](qa/direct-cpu.json) đều đạt 14 nhóm trên CPU. Trường `stage` tách từng mốc. Mỗi lần chạy [check:atlas](../scripts/check-atlas.mjs) đều kiểm tra nguồn trước khi nạp phim. [126 bài Vitest trong 12 tệp](qa/direct-unit.json) kiểm tra chung, không cộng lặp giữa các mốc.

[Kiểm tra WebGL 2 trên bản dựng tại máy](qa/direct-webgl.json) cũng đạt đúng 14 nhóm, kể cả chuyển từ cửa sổ máy tính sang điện thoại khi đang nhập đáp án. Bài thử này dùng SwiftShader, tức triển khai WebGL bằng phần mềm. Không lấy thời gian chạy nó để dự báo tốc độ trên phần cứng của người học.

| Mốc | Ảnh và thao tác có thể thử lại | Kết quả trình duyệt trên bản dựng | Kết quả `check:refs` trên cùng bản |
| --- | --- | --- | --- |
| M1 · Nhãn theo lát | [Chú thích](milestones/direct/m1-labels.png), [lọc nhóm và độ đục](milestones/direct/m1-filters.png), [hình chiếu CT](milestones/direct/m1-projection.png) | 3/3 nhóm. Rê chuột, khóa, bỏ khóa; đổi lát, cập nhật danh sách và chọn đúng phần trong lát. Lọc, ẩn tên, kiểm tra tia qua nhiều cấu trúc. | Đạt, 83 tài liệu, 412 mục cấp cao, 5 atlas, 8 ca. |
| M2 · Điều hướng và đối chiếu | [Bốn buồng](milestones/direct/m2-heart.png), [trục ngắn và sơ đồ](milestones/direct/m2-map.png), [mốc bề mặt](milestones/direct/m2-landmarks.png), [rốn gan](milestones/direct/m2-abdomen.png), [C4](milestones/direct/m2-cervical.png), [sụn chêm](milestones/direct/m2-knee.png), [hạch nền](milestones/direct/m2-brain.png), [T1 và T2](milestones/direct/m2-compare.png) | 4/4 nhóm. Kiểm tra góc, ID trong mặt nạ, liên kết trong đoạn văn, SVG và nguồn từng dòng. Cuộn cặp MRI và kiểm tra hai ghi công khi người dùng bật chiếu nhãn. | Đạt, kiểm thêm 20 mặt cắt và 3 mốc có tọa độ, nguồn và điểm neo. |
| M3 · Học, đo và xuất | [Tự đọc](milestones/direct/m3-self.png), [đáp án](milestones/direct/m3-reveal.png), [Hỏi tôi](milestones/direct/m3-ask.png), [Thi](milestones/direct/m3-exam.png), [điểm và ôn](milestones/direct/m3-result.png), [thước trên CT](milestones/direct/m3-measure.png), [tỷ số trên PA](milestones/direct/m3-pa.png), [ghi chú](milestones/direct/m3-annotated.png), [PNG đã tải xuống](milestones/direct/m3-export.png), [điện thoại](milestones/direct/m3-phone.png) | 7/7 nhóm. Kiểm tra ẩn gợi ý, cho điểm, hết giờ, lưu và tiếp tục, làm lại câu sai, kéo và dùng bàn phím để đo, tải PNG thật và xem lại ghi chú. | Đạt, mỗi câu nhận diện, bước đọc và cả hai phép đo đều có tài liệu. |

Trong 21 hình minh chứng có 20 ảnh chụp giao diện và một tệp tải trực tiếp bằng nút xuất PNG từ [bản chạy trên GitHub Pages](https://github.com/imnguy06/anatoslice/actions/runs/52063002868). Ảnh thi đến từ bộ đề ngẫu nhiên nên thứ tự ở lần chạy sau có thể khác. Các ảnh dùng dữ liệu của từng dòng ở bảng bên dưới, không lấy hình trong bài báo hoặc hình tạo sinh thay cho phim.

### Kiểm tra từng điểm trên phim công khai

Trên [trang học](https://imnguy06.github.io/anatoslice/), [bài thử độc lập](../scripts/check-anchors.mjs) đạt [168/168 điểm chọn](qa/live-anchors.json) ở khung 1.680 × 990 px: ngực 69, bụng và chậu 37, não 40, cổ 18, gối 4. Mỗi hàng báo cáo có mã, tọa độ voxel, tên Việt và Latin, nhóm, số nhãn trên lát và số tài liệu được đối chiếu. Tổng 886 lượt kiểm tra tiêu đề nguồn cho nhãn có tính lặp, không phải 886 tài liệu khác nhau.

1. Đọc tệp nhãn NIfTI đóng gói, xác nhận mã tại điểm neo. Quét toàn bộ mặt cắt ở chỉ số đó rồi so tập mã khác 0 với danh sách trong lát của ứng dụng.
2. Dùng tìm kiếm để đến lát tương ứng, sau đó bỏ khóa và xác nhận không có mục nào đang được chọn. Tính tọa độ trên ảnh từ kích thước, khoảng cách voxel, hướng và khung hiển thị, không gọi mã lấy mẫu của ứng dụng.
3. Đưa chuột tới điểm và kiểm tra chú giải. Bấm vào phim, đối chiếu mã, tên ở cả ba ngôn ngữ, tên trên mô hình và tiêu đề của từng nguồn. Số trích dẫn trong tiêu đề được kiểm tra riêng với danh mục.

Đây là kiểm tra đường đi của dữ liệu từ tệp đến giao diện ở một vị trí cho mỗi nhãn. Nếu mặt nạ sai trong dữ liệu gốc, phần mềm vẫn có thể hiển thị nhất quán vùng sai đó. Bài thử không thay cho đọc phim từng lát.

## Dữ liệu và phạm vi của nhãn

| Bộ ảnh, tác giả và giấy phép | Số nhãn và câu nhận diện | Bước đọc | Giới hạn |
| --- | ---: | ---: | --- |
| CT s0372 · Wasserthal [v1](https://zenodo.org/records/6802614) và [v2](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 69 | 13 | Có bốn buồng tim riêng. Nhãn cơ tim và thân động mạch phổi chỉ bao phủ một phần. Không tự suy đoán van hay vách. |
| CT s0193 · Wasserthal [v2](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 37 | 8 | Bụng, chậu, thắt lưng và một phần khung xương. Rốn gan là mặt cắt đặt sẵn, không phải một cơ quan được phân đoạn. |
| MRI não T1 · Manera và cs. [CerebrA 2009c](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [CC0](https://creativecommons.org/publicdomain/zero/1.0/); T2 · Koutsouvelis [2009a](https://zenodo.org/records/15470657), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 40 | 6 | Hai mẫu trung bình trên lưới MNI, không phải hai chuỗi của một người. Mặc định T2 không có nhãn. Khi chủ động bật, nhãn chiếu từ T1 có cảnh báo và hai ghi công. [Thông báo MNI](../public/MNI-COPYING.txt). |
| CT s0021 · Wasserthal [v2](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 18 | 3 | Cổ và cột sống cổ. Giới hạn trường nhìn để bỏ vùng mặt. [Xem mẫu 18 nhãn](qa/neck-review.png). |
| MRI gối phải oks001 · Erdemir và Chokhandre [Open Knee(s)](https://doi.org/10.18735/4e78-1311), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 4 | 5 | Mẫu vật, chuỗi Cartilage T1 xóa mỡ. [Bốn nhãn một phần](qa/knee-review.png): đầu dưới xương đùi, đầu trên xương chày và hai sừng sau sụn chêm. Không tự vẽ thêm dây chằng. |
| X-quang PA thực · Häggström [Commons 61738612](https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_%28PA%29_chest_radiograph_%28X-ray%29.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | 0 | Không cộng | Ảnh đơn để tự đặt hai đường ngang. Bỏ siêu dữ liệu, thu nhỏ, giữ ký hiệu bên. Không gán chiều sâu hoặc mang mặt nạ của một CT khác sang phim này. |

Năm atlas có **168 cặp bộ ảnh và mã nhãn**, không phải 168 cơ quan khác nhau. Truy cập dữ liệu 27/12/2026. Phép xử lý chung gồm cắt vùng, quy đổi RAS+, làm mới đầu tệp, nén và dựng hình từ mặt nạ. [Chi tiết từng đầu vào và chỉnh sửa](SOURCES.md#ghi-công-từng-đầu-vào). CT atlas chưa có xác nhận về tình trạng cản quang, ứng dụng không tự gán thì tiêm từ màu ảnh.

- **Nguồn gốc và trạng thái**: [hồ sơ từng nhãn](../src/data/structures.json) tách phương pháp tạo nhãn gốc (`origin`) khỏi trạng thái kiểm tra tại AnatoSlice (`verification`). Nhãn có sẵn không mặc nhiên được công nhận đúng về lâm sàng. Khi một cấu trúc có nhiều đoạn, cùng mã có thể xuất hiện ở nhiều vị trí.
- **Tách bán tự động**: [mã cho gối](https://github.com/imnguy06/anatoslice/blob/395e3850e559f10b29c65e2d4a4ccce1b629da00/scripts/prepare-data/knee.py) chọn vùng theo tín hiệu của chính MRI, với điểm mồi và giới hạn theo mẫu; dùng [scikit-image 0.26.0](https://scikit-image.org/docs/stable/license.html) và [SciPy 1.18.1](https://scipy.org/about/) theo điều khoản BSD. Không dùng mô hình dựng sẵn của một gối khác. [Nguồn phương pháp thu MRI](https://pmc.ncbi.nlm.nih.gov/articles/PMC7890148/) và [giới hạn khi đọc MRI gối](https://pmc.ncbi.nlm.nih.gov/articles/PMC7571514/).
- **Chọn trên lát**: [bộ lấy mẫu](../src/lib/section.ts) đọc ID tại cùng tọa độ với ảnh, không suy ra sự hiện diện từ hộp bao 3D. Điểm neo nằm bên trong vùng có nhãn. Khi ảnh hẹp, có thể chuyển trang nhãn hoặc phóng khung. Dùng **Trong lát này** nếu muốn giữ nguyên mặt cắt, **Tất cả** nếu muốn tới điểm đại diện của toàn bộ cấu trúc.
- **Ảnh chiếu và bệnh học**: trên [DRR](https://pmc.ncbi.nlm.nih.gov/articles/PMC12572527/) từ CT, một tia có thể cắt nhiều cấu trúc, do đó cần chọn từ các kết quả dọc tia. Với [8 ca bệnh](PATHOLOGY.md), chỉ dùng nhãn và vùng minh họa của ca đó. Không phủ nhãn atlas khác lên tổn thương hay lên tệp người học thả vào.
- **Mốc trên mô hình**: góc ức và mỏm mũi kiếm bám nhãn xương ức. Mốc khoang liên sườn V trái ở giữa hai nhãn xương sườn, với ID nền 0. Đây là mốc tham chiếu ước lượng, không phải phân đoạn da hay một cấu trúc mới. [Cấu hình và tọa độ](../src/data/datasets/thorax.json) · [CT xương ức](https://pmc.ncbi.nlm.nih.gov/articles/PMC4931775/).

## Kiểm tra 30 mẫu lồng ngực

[![Mỗi ô là một mặt nạ và một lát ngang tại điểm neo](qa/atlas-thorax.png)](qa/atlas-thorax.png)

Mở ảnh ở kích thước gốc để xem từng đường viền. Đây là CT s0372 của Wasserthal, [v2.0.1](https://zenodo.org/records/10047292) và [v1.0](https://zenodo.org/records/6802614), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), truy cập 27/12/2026, đổi cửa sổ và tô riêng viền của một nhãn mỗi ô. Mã v1 hoặc v2 trong bảng chỉ nguồn của nhãn, không chỉ phiên bản ứng dụng.

- **Khớp dữ liệu**: [script](../scripts/prepare-data/build.py) đối chiếu kích thước, affine và giá trị của toàn bộ 19.333.120 voxel CT trước khi ghép nhãn giữa hai bản, không dựa duy nhất vào tên s0372. Dấu vết nằm ở `identityChecks` của [manifest](../public/volumes/thorax/manifest.json). Nhãn 69 chỉ lấy phần liên thông của nhãn động mạch phổi ở Z = 117–123 theo [điểm mồi](../scripts/prepare-data/thorax.json).
- **Cách đọc**: bảng theo thứ tự trái sang phải, trên xuống dưới. Tọa độ là chỉ số voxel RAS+ bắt đầu từ 0, cột “Lát” là số bắt đầu từ 1 trên giao diện ngang chưa nghiêng. [Script độc lập](../scripts/prepare-data/contacts.py) kiểm tra ID tại điểm trước khi vẽ. Cột P95 là khoảng cách ước tính của bề mặt GLB tới biên phân đoạn nội suy trên toàn nhãn, không phải sai số của lát hoặc của cơ thể thật. [Số đo gốc](qa/thorax.json) · [33 hình đối chiếu](ALIGNMENT.md).
- **Mức xác nhận**: đã xem trực quan các mẫu bằng trợ lý để rà bên, vùng và viền, ngoài kiểm tra tự động. Đó không phải kiểm tra thủ công bởi người có chuyên môn. Trạng thái vẫn là `automatic`; không có nhãn nào được nâng thành `manual` từ bài thử. Cần xem kỹ các mạch nhỏ, bờ sát dải nhiễu, phần cơ tim và ống mạch bị cắt ngắn.

| Mã | Nhãn | Mặt nạ | X, Y, Z | Lát | P95 (mm) |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | Thùy trên phổi phải | [v2.0.1](https://zenodo.org/records/10047292) | 156, 80, 159 | 160 | 0,3376 |
| 2 | Thùy giữa phổi phải | [v2.0.1](https://zenodo.org/records/10047292) | 171, 130, 94 | 95 | 0,3034 |
| 3 | Thùy dưới phổi phải | [v2.0.1](https://zenodo.org/records/10047292) | 164, 65, 83 | 84 | 0,3722 |
| 4 | Thùy trên phổi trái | [v2.0.1](https://zenodo.org/records/10047292) | 73, 75, 152 | 153 | 0,3713 |
| 5 | Thùy dưới phổi trái | [v2.0.1](https://zenodo.org/records/10047292) | 74, 63, 74 | 75 | 0,3637 |
| 6 | Khí quản | [v2.0.1](https://zenodo.org/records/10047292) | 118, 93, 164 | 165 | 0,3238 |
| 7 | Cơ tim · một phần | [v1.0](https://zenodo.org/records/6802614) | 100, 122, 104 | 105 | 0,3080 |
| 8 | Động mạch chủ | [v2.0.1](https://zenodo.org/records/10047292) | 115, 112, 114 | 115 | 0,3117 |
| 9 | Tĩnh mạch phổi | [v2.0.1](https://zenodo.org/records/10047292) | 137, 97, 112 | 113 | 0,3469 |
| 10 | Tĩnh mạch chủ trên | [v2.0.1](https://zenodo.org/records/10047292) | 131, 102, 128 | 129 | 0,2922 |
| 11 | Tĩnh mạch chủ dưới | [v2.0.1](https://zenodo.org/records/10047292) | 130, 101, 80 | 81 | 0,3179 |
| 12 | Tiểu nhĩ trái | [v2.0.1](https://zenodo.org/records/10047292) | 98, 99, 119 | 120 | 0,2926 |
| 13 | Thân động mạch cánh tay đầu | [v2.0.1](https://zenodo.org/records/10047292) | 119, 107, 158 | 159 | 0,2957 |
| 14 | Động mạch dưới đòn phải | [v2.0.1](https://zenodo.org/records/10047292) | 127, 101, 178 | 179 | 0,2945 |
| 15 | Động mạch dưới đòn trái | [v2.0.1](https://zenodo.org/records/10047292) | 106, 87, 162 | 163 | 0,3139 |
| 16 | Động mạch cảnh chung phải | [v2.0.1](https://zenodo.org/records/10047292) | 131, 103, 209 | 210 | 0,3139 |
| 17 | Động mạch cảnh chung trái | [v2.0.1](https://zenodo.org/records/10047292) | 113, 103, 158 | 159 | 0,3007 |
| 18 | Tĩnh mạch cánh tay đầu phải | [v2.0.1](https://zenodo.org/records/10047292) | 133, 108, 165 | 166 | 0,2966 |
| 19 | Tĩnh mạch cánh tay đầu trái | [v2.0.1](https://zenodo.org/records/10047292) | 106, 105, 170 | 171 | 0,3062 |
| 20 | Thực quản | [v2.0.1](https://zenodo.org/records/10047292) | 111, 98, 68 | 69 | 0,3185 |
| 21 | Tủy sống | [v2.0.1](https://zenodo.org/records/10047292) | 119, 67, 12 | 13 | 0,3109 |
| 22 | Đốt sống T1 | [v2.0.1](https://zenodo.org/records/10047292) | 118, 85, 196 | 197 | 0,3245 |
| 23 | Xương ức | [v2.0.1](https://zenodo.org/records/10047292) | 113, 123, 164 | 165 | 0,3023 |
| 24 | Xương sườn 1 phải | [v2.0.1](https://zenodo.org/records/10047292) | 145, 78, 202 | 203 | 0,3321 |
| 31 | Tâm thất trái | [v1.0](https://zenodo.org/records/6802614) | 89, 114, 91 | 92 | 0,3038 |
| 32 | Tâm thất phải | [v1.0](https://zenodo.org/records/6802614) | 120, 128, 82 | 83 | 0,3080 |
| 33 | Tâm nhĩ trái | [v1.0](https://zenodo.org/records/6802614) | 115, 94, 106 | 107 | 0,3022 |
| 34 | Tâm nhĩ phải | [v1.0](https://zenodo.org/records/6802614) | 132, 110, 97 | 98 | 0,3245 |
| 35 | Động mạch phổi · gộp | [v1.0](https://zenodo.org/records/6802614) | 105, 106, 131 | 132 | 0,3226 |
| 69 | Thân động mạch phổi · một phần | [v1.0](https://zenodo.org/records/6802614) | 100, 114, 120 | 121 | 0,2874 |

## Cách học và diễn giải số đo

1. **Tự đọc**: chọn một điểm khi tên, mô hình và gợi ý đã ẩn. Có thể nhập tiếng Việt không dấu, tiếng Anh hoặc Latin rồi xem đáp án. Điểm không có mặt nạ không được xem là một cấu trúc đã biết và không bị tính điểm trong chế độ này.
2. **Hỏi tôi**: chọn tên cho vùng được đánh dấu hoặc bấm vào cấu trúc được nêu tên. Khi câu hỏi yêu cầu chỉ một mục đã biết, chọn nhầm nền là sai. Đáp án hiện điểm cần tìm và tài liệu.
3. **Thi**: đề nhận diện dùng ngân hàng câu hỏi của atlas hiện tại hoặc trộn năm bộ ảnh, không phải đề chẩn đoán của tab Bệnh học. Tối đa 10 câu với tổng thời gian 30 giây nhân số câu; không làm mới đồng hồ khi tải lại. [Quy tắc](../src/lib/drills.ts) chấm bằng ID của voxel; hết giờ tính các câu chưa nộp như bỏ qua. [Lịch ôn](../src/lib/learning.ts) và tiến độ lưu tại trình duyệt. Kịch bản kiểm thử chủ động chỉ đúng 5 điểm, bỏ 5 câu, kiểm tra kết quả 5/10, làm lại đúng 5 câu còn thiếu rồi thử hết giờ 0/5. Đây là dữ liệu thử, không phải điểm người học.
4. **Đường kính thân động mạch phổi**: tập kéo thước tại mức phân nhánh, không suy ra bờ từ vùng tô. [Truong và cs., CT measurements và Hình 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3275437/) báo cáo bách phân vị 90 làm tròn 29 mm ở nam và 27 mm ở nữ trong mẫu tham chiếu khỏe mạnh với CT tim đồng bộ ECG không cản quang. Chưa xác nhận s0372 cùng kỹ thuật. Không coi đây là ngưỡng chẩn đoán.
5. **Tỷ số tim–lồng ngực**: trên phim PA chuyên biệt, đặt A cho bề ngang bóng tim và B cho bề ngang trong lồng ngực. Chỉnh từng đầu bằng kéo hoặc phím mũi tên. [Truszkiewicz và cs.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8125954/) nêu khoảng 0,42–0,50, không áp dụng khoảng này cho AP hoặc DRR. Các đường trong ảnh chụp chỉ minh họa thao tác, không phải kết quả đo chuẩn.
6. **Ghi chú**: vẽ mũi tên hoặc ghi nội dung riêng rồi xuất PNG từ thanh tiêu đề khung phim. Xuất đúng góc, cửa sổ, lớp đang hiển thị và trang nhãn hiện tại. Trước khi chia sẻ ảnh, kiểm tra mọi ghi chú và thông tin nhận diện. Tệp do người dùng mở không được đưa lên mạng.

## Nguồn thêm ở từng mốc

Số 1–70 đã có trước đợt này. Danh mục sau liệt kê 13 tài liệu bổ sung theo lần sử dụng đầu tiên. [Thư viện đầy đủ](SOURCES.md#giải-phẫu-trực-tiếp-trên-phim) có thông tin thư mục, vị trí, DOI, PMID nếu có, URL và ngày truy cập. [Biên nhận](qa/online-identifiers.json) tách xác nhận Crossref và DataCite.

- **M1**: [72 · giải phẫu mạch phổi](https://pmc.ncbi.nlm.nih.gov/articles/PMC6039811/), [76 · cách thu ảnh gối](https://pmc.ncbi.nlm.nih.gov/articles/PMC7890148/), [77 · MRI gối](https://pmc.ncbi.nlm.nih.gov/articles/PMC7571514/), [78 · nhãn tim TotalSegmentator v1](https://zenodo.org/records/6802614), [79 · Open Knee(s)](https://doi.org/10.18735/4e78-1311), [81 · thuật ngữ khớp gối](https://yhn.edu.vn/portals/0/tailieu/PHCN/giaiphauchucnang/files/basic-html/page124.html), [82 · scikit-image](https://scikit-image.org/docs/stable/license.html), [83 · SciPy](https://scipy.org/about/).
- **M2**: [71 · mặt cắt tim](https://pmc.ncbi.nlm.nih.gov/articles/PMC2706116/), [75 · xương ức](https://pmc.ncbi.nlm.nih.gov/articles/PMC4931775/).
- **M3**: [73 · đường kính động mạch phổi](https://pmc.ncbi.nlm.nih.gov/articles/PMC3275437/), [74 · tỷ số tim–lồng ngực](https://pmc.ncbi.nlm.nih.gov/articles/PMC8125954/), [80 · phim PA](https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_%28PA%29_chest_radiograph_%28X-ray%29.jpg).

## Tái lập kiểm thử

Dùng [môi trường và quy trình trong README](../README.md#chạy-tại-máy). Sau khi dựng và chạy preview, các lệnh này chạy trên Chromium. `--through=1` và `--through=2` dừng sau mốc tương ứng. Khi chạy đầy đủ, bài thử tạo ngữ cảnh mới sau khi mô phỏng quá hạn, để đồng hồ thử không ảnh hưởng phép đo.

```sh
npm run check:refs
node scripts/export-references.mjs --check
npm run check:atlas -- --through=1
npm run check:atlas -- --through=2
npm run check:atlas -- --record
npm run check:atlas -- --webgl --record
node scripts/check-anchors.mjs https://imnguy06.github.io/anatoslice/ --save
npm run bench -- --native --strict --labels
```

[Tệp kiểm tra cùng mặt phẳng, tâm nhãn và liên kết thuật ngữ](../tests/section.test.ts) đọc các NIfTI đã đóng gói. [Tệp kiểm tra học và đo](../tests/drills.test.ts) kiểm tra cách tính điểm và số đo. [Giao thức đo và kết quả trên Pages](MILESTONES.md#thời-gian-đồng-bộ) tách kiểm tra tương tác khỏi tính đúng đắn y khoa.
