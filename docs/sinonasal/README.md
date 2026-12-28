# AnatoSlice | Mũi, xoang và thần kinh sọ

> Tài liệu lưu trữ của [bản 395e385](https://github.com/imnguy06/anatoslice/commit/395e3850e559f10b29c65e2d4a4ccce1b629da00). Bộ `orbit-mr` trong các ảnh, bước thực hành và số liệu sau không còn trong bản Pha 2. [Tra dữ liệu và nguồn hiện tại](../SOURCES.md).

Bản rà soát ngày **28/12/2026** có ba bộ ảnh bổ sung, 57 mã nhãn, 29 mặt cắt, 39 mục hướng dẫn và 57 câu nhận diện mới. **Chưa công bố và chưa đủ nhãn cho toàn bộ yêu cầu.** Trên ca MRI chính chỉ 2/5 nhóm có viền thật. Đoạn dây II có nhãn nằm trong một atlas T1 độc lập, không phải trên ca này. Chỉ dùng để học, không dùng để chẩn đoán.

Nhánh cục bộ `feature/sinonasal-cranial-atlas` tách từ [bản đã duyệt 1073e36](https://github.com/imnguy06/anatoslice/commit/1073e36c66c6f7ac888299e191b3952c73ab0c73). Tại thời điểm lập hồ sơ, [kho công khai](https://github.com/imnguy06/anatoslice) và [GitHub Pages](https://imnguy06.github.io/anatoslice/) vẫn là bản trước. Phê duyệt 35 loại, 62 mã cũ không áp dụng cho 57 mã này. Chưa chạy GitHub Actions trên nhánh mới.

## Mở và kiểm tra

1. Giải nén trọn gói chạy thử. Trong thư mục có `mo-anatoslice.py`, chạy `py -3 mo-anatoslice.py` trên Windows hoặc `python3 mo-anatoslice.py` trên macOS/Linux. Giữ cửa sổ lệnh mở. Chương trình chỉ phục vụ tệp tĩnh trên địa chỉ vòng lặp của máy, không xử lý phim ở máy chủ.
2. Trong **Giải phẫu**, bấm tên vùng ở góc trái. Chọn **Đầu, mũi và xoang** để xem CT, **Não, nền sọ và cổ trên** để xem MRI chính, hoặc **Ổ mắt phải và dây II · atlas** để xem một đoạn dây II trên T1. Chọn **Cổ và cột sống cổ** để xem hai hình chiếu cổ cũ.
3. Ở **Khám phá**, chọn **Mặt cắt** và mở **Trong lát này**. Mục **Đối chiếu lát** có bảng dấu hiệu. Dùng **Đọc phim** để đọc lần lượt các bài của bộ ảnh, kể cả những mốc chưa có nhãn.
4. Tra [57 cặp ảnh cùng số lát](doi-chieu-57.md), [thông tin từng mã](the-nhan.md), [mặt cắt và bài đọc](bai-doc.md) hoặc [tài liệu, vị trí và biên nhận](nguon.md). Trong thẻ cấu trúc, mở **Nguồn nhãn và sai số**, chọn **Mẫu đối chiếu kỹ thuật · lát ngang**. Số lát trên màn hình tính từ 1; tọa độ voxel trong tệp tính từ 0.

## Kết quả theo mốc

Một mã là một giá trị mặt nạ trong một bộ ảnh, không phải một loại giải phẫu duy nhất. Đếm loại bằng cách gộp hai bên nhưng không gộp hai đốt sống hoặc hai nhân khác nhau. Các mẫu số tách theo đúng đơn vị: loại cần tìm, nhóm có viền, dây sọ, tư thế và câu hỏi. Không cộng các tỷ lệ khác đơn vị, không lấy số mã thay cho số cấu trúc đã được người kiểm tra.

| Mốc | Độ phủ và ảnh minh chứng | Vitest | `npm run check:refs`: nguồn / mục | Trình duyệt: CPU ; WebGL 2 |
| --- | --- | ---: | ---: | ---: |
| Đối chứng 1073e36 | 8 bộ giải phẫu, 8 ca bệnh | 166/166 | 125 / 504 | Mốc đối chiếu |
| CT | [4/4 nhóm, 14 mã, 11/25 loại](screens/m1-sinonasal-groups.png) | 174/174 | 131 / 541 | 2/2 ; 2/2 |
| MRI | [2/5 nhóm trên s0491](screens/m2-cranial-mr-thalamus.png), [atlas T1 riêng](screens/m2-atlas-optic-review.png) | 190/190 | 147 / 653 | 5/5 ; 5/5 |
| DRR | [4/4 tư thế cơ bản](screens/m3-sinonasal-90.png), chưa có há miệng | 190/190 | 147 / 660 | 4/4 ; 4/4 |
| Học và thi | [57/57 mã mới có câu hỏi](screens/m4-cranial-mr-exam.png), 3 bộ ảnh và 4 hình chiếu | 190/190 | 147 / 660 | 7/7 ; 7/7 |

Vitest và số mục nguồn là số tích lũy tại từng mốc. Hai chế độ trình duyệt được chạy lại trên cùng bản dựng tích hợp cuối, không cộng các lượt vào Vitest. Mốc học và thi dùng lại dữ liệu đã nạp ở ba mốc trước. Hồ sơ kiểm thử có [danh sách kịch bản và ảnh theo chế độ](qa/evidence-index.json), cùng 6 biên bản JSON và 106 PNG cho mỗi chế độ trong gói mã nguồn. Mỗi nhóm 106 tệp gồm 99 ảnh giao diện và 7 PNG xuất từ chính ứng dụng.

## CT đầu, mũi và xoang

Một khối [TotalSegmentator CT v2.0.1, s1107](https://zenodo.org/records/10047292) chứa từ đỉnh sọ tới cổ trên. Ảnh, mặt nạ, mô hình và hình chiếu cùng xuất phát từ ca này. Bốn nhóm bật tắt độc lập, 10 mặt cắt và 11 bài CT. Cửa sổ dùng lại preset xương 2800/600 và mô mềm 350/50 HU theo thứ tự W/L, nằm trong [Bảng 1 về cửa sổ CT](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/).

| Nhóm | Loại có viền / bảng kiểm | Mã | Có viền | Chưa có nhãn riêng |
| --- | ---: | ---: | --- | --- |
| Não | 1/1 | 1 | Não gộp | Không chia thùy trên CT này |
| Sọ-mặt, ổ mắt, cổ trên | 5/7 | 6 | Xương sọ, hàm dưới, C1, C2, nhãn cầu hai bên một phần | Nền sọ riêng, thành hốc mắt riêng |
| Hốc mũi, họng mũi, xoang | 4/16 | 5 | Hốc mũi phải và trái, họng mũi, xoang hàm trên, xoang trán | 12 loại ghi ngay sau bảng |
| Mạch máu | 1/1 | 2 | Đoạn cảnh trong bên phải và bên trái | Không ngoại suy phần còn lại của mạch |
| Tổng trên s1107 | 11/25 | 14 | Đủ 4/4 đích mũi-xoang được nêu để tìm nhãn | Còn 14 loại chưa có viền riêng |

Mẫu số 25 là bảng kiểm làm việc của lần mở rộng, không phải danh sách mới đã được người dùng phê duyệt. Mỗi loại xoang hàm hoặc xoang trán chỉ có một lớp gộp hai bên. Viền sọ không phải viền nền sọ riêng và viền nhãn cầu không phải viền ổ mắt. Răng và hàm trên thuộc bài trước, không được tính thêm vào ca này.

- **Chưa có nhãn mũi-xoang**: vách ngăn; ba cuốn mũi trên, giữa, dưới; xoang sàng; xoang bướm; phức hợp lỗ thông xoang và năm thành phần được hỏi là lỗ thông xoang hàm, phễu sàng, ngách giữa, bóng sàng, mỏm móc. Phức hợp được tính một lần ở cấp tổng thể và năm lần cho năm mục chi tiết. Các mốc bổ trợ như khe bán nguyệt, ngách trán, ngách trên và dưới cũng chỉ có mô tả.
- **Mặt cắt dẫn đường**: [trán 118/151, vùng lỗ thông](screens/m1-sinonasal-omc.png), [ngang 95/179, vùng sàng-bướm](screens/m1-sinonasal-ethmoid-sphenoid-panel.png), [dọc 68/129, vùng vách ngăn](screens/m1-sinonasal-septum.png), [dọc 64/129, vùng cuốn mũi](screens/m1-sinonasal-turbinates-panel.png). Cả bốn đều là mốc xấp xỉ. Tâm ngắm lần lượt thuộc xoang hàm, hốc mũi trái, họng mũi và hốc mũi trái; không phải điểm đã xác định của những cấu trúc còn thiếu.
- **Đường dẫn lưu**: bảng đọc hướng dẫn tìm đường thoát của xoang hàm, trán, các nhóm tế bào sàng và xoang bướm. Vị trí tra lại: [Nasal Cavity, Structure and Function](https://www.ncbi.nlm.nih.gov/books/NBK544232/), [Nose Paranasal Sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [Güngör và cộng sự, Hình 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841358/) và [Daniels và cộng sự, đường thoát xoang trán](https://pmc.ncbi.nlm.nih.gov/articles/PMC7973969/).
- **Dữ liệu và công cụ**: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) cho ảnh và dẫn xuất. Tác vụ mở [TotalSegmentator 115, 775 và 776](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md) theo [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0.txt). Suy luận riêng trên CPU với fold 0, không phải bộ mô hình gộp chính thức. Tra [phương pháp và mã băm](sinonasal-provenance.json) và [hai đoạn mạch cổ](screens/m1-sinonasal-carotid.png).

## MRI não, dây thần kinh và cổ trên

Ca chính dùng [TotalSegmentator MRI v3.0.0, s0491](https://zenodo.org/records/22688334), có 34 mã thuộc 21 loại, 15 mặt cắt và 20 mục đọc. Trường chụp chỉ có một phần cổ trên, vùng mặt đã mờ một phần ở nguồn. Metadata của ca ghi GR+IR, TR 1800 ms, TE 2,43 ms; không dùng các thông số này để tự gán T1, T2 hoặc tình trạng tiêm thuốc. Xem [quy trình lấy mẫu và suy luận](cranial-mr-provenance.json).

| Nhóm được yêu cầu trên s0491 | Độ phủ | Mã | Giới hạn |
| --- | --- | ---: | --- |
| Não | 6/6 nhóm con có đại diện, 19 loại | 32 | Vỏ các thùy, hạch nền, đồi thị, não thất, thân não, tiểu não. Không phải toàn thể tích từng thùy. |
| Dây thần kinh sọ | 0/12 có viền, 12/12 có bài | 0 | I–XII đều ghi “chưa có nhãn”. Tâm ngắm của bài chỉ cấu trúc thật lân cận. |
| Mạch máu | 0/1 nhóm | 0 | Chưa có nhãn mạch. Không dùng vùng sáng hoặc tối đơn thuần để suy ra vị trí mạch. |
| Mô mềm cổ | 1/1 nhóm có đại diện, 2 loại | 2 | [Tủy cổ trên](screens/m2-cranial-mr-cord.png) và phần đĩa đệm trong trường chụp. Không gán tầng, không đại diện cho cả cổ. |
| Xoang-mũi | 0/1 nhóm | 0 | Chưa có nhãn xoang, hốc mũi, vách ngăn, cuốn mũi hoặc phức hợp lỗ thông. Không gắn nhãn xương hay khí. |

**Chưa đạt mục tiêu năm nhóm cùng có viền trên một ca MRI.** Cấu hình có năm nhóm, nhưng khung đã duyệt tự ẩn nhóm không có mặt nạ. Chỉ não và mô mềm cổ trên có công tắc hoạt động. Ba nhóm còn lại có hướng dẫn trong **Đọc phim**. Không tạo lớp rỗng hoặc mượn viền từ CT. Không có cặp CT và MRI đã đăng ký cùng vị trí, nên không đồng bộ hai ca; so sánh hai cửa sổ của cùng CT vẫn hoạt động.

### Thần kinh sọ

Mỗi bài I–XII ghi đường đi, cửa xương liên quan, chức năng, chuỗi gợi ý và giới hạn nhận diện. Ví dụ, [bài dây IV](screens/m2-lesson-cn04.png) phân biệt mốc thân não với dây chưa có viền. Xem [Romano và cộng sự, Hình 1 và Bảng 1–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420596/), [Kim và cộng sự, Bảng 1–2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/) và [Casselman và cộng sự, chương 12](https://www.ncbi.nlm.nih.gov/books/NBK608599/). Chuỗi gợi ý không phải danh sách chuỗi đã thu ở s0491.

**Ổ mắt phải và dây II · atlas** dùng [MR-Eye v3, T1 trung bình](https://zenodo.org/records/20414338). Đây là bộ ảnh độc lập, không phải lần chụp khác của s0491. Dùng riêng ảnh kết hợp và mặt nạ thủ công gốc, lấy mẫu lại trên cùng lưới. Có 4 mặt cắt, 4 bài và 9 mã: một đoạn dây II phải, thể thủy tinh, phần nhãn cầu còn lại, bốn cơ thẳng và hai khoang mỡ. Xem [lát ngang 31/55](screens/m2-atlas-optic-review.png), [mặt trán](screens/m2-orbit-mr-cone.png), [hồ sơ xử lý](orbit-mr-provenance.json) và [bài đã bình duyệt](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/).

Atlas riêng có một đoạn của **1/12** dây. Chưa có viền dây I, III, IV, V, VI, VII, VIII, IX, X, XI, XII; chưa có viền dây II trái, phần còn lại của dây II phải hay giao thoa. Không chuyển bất kỳ nhãn nào sang MRI chính. Nhãn gốc này là thủ công, nhưng bản lấy mẫu lại chỉ được kiểm tra tự động, chưa được chuyên gia xác nhận.

### Giấy phép MRI

- **Ảnh**: MRI s0491 theo [CC BY 4.0](https://zenodo.org/records/22688334); MR-Eye chỉ dùng [giấy phép bản v3](https://zenodo.org/records/20414338/files/D_License.txt?download=1). Dẫn xuất giữ CC BY 4.0, ghi công, phiên bản và thay đổi. [Ghi công MR-Eye theo yêu cầu bộ dữ liệu](mr-eye-acknowledgement.json) tách khỏi tài liệu y khoa.
- **Phân đoạn**: dùng [SynthSeg 1.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/) và [bước phân vùng vỏ S3 2.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/) trên s0491, không dùng ảnh của người khác. Đối chiếu [giấy phép](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/LICENSE.txt), [phạm vi trọng số](https://github.com/BBillot/SynthSeg/issues/114#issuecomment-7012658016), [bản ONNX](https://github.com/tractometry/tractometry-data/releases/tag/Synthseg_ONNX) và [Bảng 1 dùng để gộp vùng vỏ](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/table/T1/). Không kèm trọng số trong bản phân phối.
- **Không dùng**: [HaN-Seg](https://zenodo.org/records/7442914) vì [điều khoản không phái sinh](https://creativecommons.org/licenses/by-nc-nd/4.0/); [OpticNerveSeg](https://zenodo.org/records/21457212) có thỏa thuận sử dụng dữ liệu riêng. Không đưa ảnh hay nhãn phái sinh từ hai nguồn này vào bản mở rộng.

## X-quang mô phỏng

Ảnh chiếu được tính trong trình duyệt từ khối CT. Đây là **DRR mô phỏng**, không phải phim X-quang chụp thật. Viền là **mốc chiếu mô phỏng** của mặt nạ cùng ca, không định vị độ sâu. Hai CT dùng [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), dẫn xuất [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Đối chiếu nguyên lý chiếu ở [Projection definition](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/), không coi mô phỏng này là mô hình vật lý đầy đủ.

| Tư thế | Nguồn | Mốc có viền và có thể dùng để thi | Không gắn |
| --- | --- | --- | --- |
| [Sọ thẳng](screens/m3-sinonasal-0.png) | s1107 | 2/2 mốc đã chọn: sọ và hàm dưới | Không gắn răng, thần kinh hay mô mềm |
| [Sọ nghiêng](screens/m3-sinonasal-90.png) | s1107 | 2/2: sọ và hàm dưới | Không suy trái, phải từ phần chồng hình |
| [Cổ thẳng](screens/m3-cervical-0.png) | s0021, giữ nguyên | C3–C5, 3/7 nếu đối chiếu C1–C7 | C1, C2, C6, C7 |
| [Cổ nghiêng](screens/m3-cervical-90.png) | s0021, giữ nguyên | C2–C6, 5/7 nếu đối chiếu C1–C7 | C1, C7 |

[Góc chéo](screens/m3-no-oblique-labels.png) không hiện nhãn. Không có dữ liệu tư thế há miệng phù hợp; không giả lập bằng cách xoay CT. Không thêm phép đo độ ưỡn hay khoảng mô mềm trước đốt vì chưa có bộ tham chiếu áp dụng được cho các hình chiếu này.

## Học và thi

- **Nhận diện**: 14/14 mã CT, 34/34 mã MRI chính và 9/9 mã atlas có câu hỏi. Không yêu cầu bấm vào dây sọ hay mốc mũi-xoang chưa có mặt nạ. Xem [Tự đọc trên CT](screens/m4-sinonasal-self.png), [Hỏi tôi trên atlas](screens/m4-orbit-mr-ask.png) và [Thi trên MRI](screens/m4-cranial-mr-exam.png).
- **Đọc phim**: 11 mục CT, 20 mục MRI chính, 4 mục atlas và 4 mục hình chiếu sọ mới. Giữ nguyên hướng dẫn cổ. Bảng dấu hiệu, nguồn và điểm dẫn đường dùng cùng khung đã duyệt.
- **Ghi chú và PNG**: kiểm tra ghi chú và xuất ảnh cho ba bộ thể tích và bốn tư thế DRR, gồm [ghi chú cổ nghiêng](screens/m4-drr-cervical-90-note.png) và [PNG xuất từ sọ nghiêng](screens/m4-drr-sinonasal-90-export.png). Ghi chú và ôn tập DRR tách theo tư thế. Ảnh dùng giấy phép của bộ nguồn; mã ứng dụng theo [MIT](../../LICENSE).
- **Kiểm thử chấm điểm**: khi tự động bấm điểm đã biết của mặt nạ, đề mẫu trả CT 10/10, MRI 10/10, atlas 9/9, sọ 2/2 mỗi tư thế, cổ thẳng 3/3 và cổ nghiêng 5/5. Đây là kiểm tra luồng thi, không phải tỷ lệ chính xác của phân đoạn hay điểm của người học.

## So với bản đã duyệt

| Thành phần | Trước | Sau | Đối chiếu |
| --- | ---: | ---: | --- |
| Mã cấu trúc / câu hỏi | 200 / 200 | 257 / 257 | Giữ nguyên các bản ghi cũ theo đúng thứ tự |
| Hướng dẫn / tài liệu / ghi công | 60 / 125 / 13 | 99 / 147 / 16 | Không sửa mục cũ, bổ sung 39 / 22 / 3 |
| Bộ giải phẫu / ca bệnh | 8 / 8 | 11 / 8 | Thêm ba bộ giải phẫu, không thêm bệnh |
| Dung lượng bản tĩnh | 151.414.736 byte | 173.711.488 byte | Tăng 22.296.752 byte, dưới 300 MB |
| Mã lõi, giao diện, kiểm nguồn, kiểm thử, quy trình triển khai | 1073e36 | Không đổi | Không phát hiện chỉnh sửa các tệp này hay tài sản cũ |

Các thay đổi nằm trong dữ liệu JSON, cấu hình bộ ảnh và bản ghi phát hành, tệp khối ảnh, mô hình, tài liệu nguồn, giấy phép và hồ sơ đối chiếu. Hồ sơ kỹ thuật kèm danh sách tệp theo Git và bản so từng loại dữ liệu. Dòng “Cập nhật 27/12/2026” trên giao diện vẫn lấy từ `src/lib/catalog.ts:109` của lõi. Không đổi dòng này; ngày của hồ sơ mới là 28/12/2026.

### Hình học và hồi quy

Ảnh, mặt nạ và trục mô hình dùng quy ước RAS+. Kiểm tra 29/29 điểm mặt cắt nằm trong đúng nhãn dẫn đường, 16 cặp trái/phải theo vị trí tương đối và 57/57 điểm mẫu có mặt nạ. Ảnh xem trước lấy cách hai voxel trên mỗi trục. Các số đo sau là khoảng cách từ điểm lấy mẫu trên lưới 3D tới mặt phân cách nội suy của mặt nạ cùng bộ, không phải sai số so với giải phẫu thật.

| Bộ ảnh | Lưới, bước đẳng hướng | Dung lượng GLB | Khoảng cách p95 / lớn nhất |
| --- | --- | ---: | ---: |
| [CT s1107](../qa/sinonasal.json) | 129 × 151 × 179, 1,5 mm | 904.240 byte | 0,3089 / 0,7088 mm |
| [MRI s0491](../qa/cranial-mr.json) | 193 × 235 × 217, 1 mm | 3.203.228 byte | 0,1853 / 0,4998 mm |
| [MR-Eye v3](../qa/orbit-mr.json) | 67 × 87 × 55, 1 mm | 101.504 byte | 0,1925 / 0,4590 mm |

Kiểm tra chọn trên phim đạt [257/257 mã trên CPU](qa/anchors.json). Trên [Cornerstone3D, WebGL 2 qua SwiftShader](qa/anchors-webgl.json), 57/57 mã mới trả cùng kết quả với CPU: danh sách trong lát, tên khi rê chuột, chọn trên phim, mốc 3D và nguồn. Đây là so khớp ở một điểm cho mỗi mã, không phải duyệt toàn bộ đường biên.

Lần so ảnh đầu gặp hai kích thước khung 254 × 363 và 454 × 649 vì chụp ở hai thời điểm khác nhau của quá trình tinh chỉnh. Công cụ kiểm tra ngoài ứng dụng chờ thêm 250 ms như nhau trên cả hai bản rồi đồng bộ lại, không đổi trình so sánh hay mã hiển thị. [39 cặp ảnh, lớp phủ và PNG xuất tại 15 điểm kiểm CPU](qa/compared-still.json) có 0/10.876.916 pixel khác màu hoặc alpha. Kết quả chỉ áp dụng cho các khung đã so khi đứng yên, không phải mọi màn hình hoặc mọi thời điểm chuyển động.

### Tốc độ và bản dựng

Đo bằng Chromium 159.0.8154.6 ở 1366 × 768, bộ dựng CPU, sau khi tải đủ ảnh. Mỗi tổ hợp có 80 lần kéo và 80 lần cuộn. Đo tới lần `requestAnimationFrame` tiếp sau khi đồng bộ, không phải độ trễ vật lý của màn hình. Dấu gạch chéo trong bảng là **kéo / cuộn**, đơn vị ms.

| Bộ ảnh | p95 tắt chú thích | p95 bật chú thích | Lớn nhất trong cả hai chế độ |
| --- | ---: | ---: | ---: |
| CT s1107 | 26,6 / 21,8 | 21,6 / 19,8 | 34,3 |
| MRI s0491 | 23,6 / 23,6 | 27,4 / 18,9 | 43,7 |
| Atlas ổ mắt | 17,0 / 18,4 | 24,2 / 18,9 | 40,2 |
| CT ngực đối chứng 1073e36 | 22,1 / 16,9 | 20,5 / 24,2 | 43,6 |
| CT ngực đối chứng bản mới | 28,7 / 25,4 | 22,8 / 22,6 | 36,2 |

Không lần nào trong 960 thao tác trên ba bộ mới đạt hoặc vượt 50 ms. Một số p95 ở ngực tăng, đặc biệt khi tắt chú thích. Đây là một môi trường thử cục bộ, không kết luận tốc độ cho mọi máy hay GPU vật lý. Lượt đối chiếu CPU ghi nhận thời gian từ mở trang tới tải đủ ảnh và tay kéo lần lượt khoảng 1,50 và 1,83 giây.

Node 24.24.0: cài theo tệp khóa, lint, Vitest, kiểm nguồn, chỉ mục, BibTeX, RIS và bản dựng tĩnh đạt. Trang chủ cùng 143 tệp bản dựng trả HTTP 200 và khớp nội dung cục bộ. `index.html` và `404.html` giống nhau. Có 44 tệp lõi ngoại tuyến và 97 tệp tải theo nhu cầu, cần mở bộ ảnh khi còn kết nối để lưu trước. Vite còn cảnh báo gói mã lớn. Không thay thư viện hay đổi cách chia mã. Đây không phải kiểm tra phiên bản mới trên GitHub Pages.

## Nguồn, quyền riêng tư và điều kiện công bố

- **Nguồn**: [danh mục theo mốc](nguon.md) có 22 tài liệu mới và 41 tài liệu dùng lại. Trong phần thêm, 13 DOI khớp trực tiếp Crossref. DOI bộ MR-Eye trả 404 ở Crossref và khớp [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20414338). Có 20 PMID khớp PubMed E-utilities và một tài liệu phần mềm chỉ có trang dự án. Một tài liệu có thể có cả DOI và PMID. Lỗi tạm thời HTTP 429 của Crossref được xử lý bằng kiểm tra theo đợt, không sửa bộ kiểm hay tự điền biên nhận.
- **Tra cứu**: xem [biên nhận định danh](../../src/data/verification.json), [nguồn từng trường](../SOURCES.md), [BibTeX](../qa/anatoslice.bib), [RIS](../qa/anatoslice.ris), [phiên bản, giấy phép và điều kiện trích dẫn](../../CREDITS.md) và [thông báo bản quyền](../../NOTICE.md). Không có mục `[CẦN NGUỒN]` mới trong 57 nhãn, 57 câu và 39 mục đọc. [Hồ sơ cũ](../head-neck/fields.md) còn một nội dung `[CẦN NGUỒN]` về chi phối thần kinh riêng của thành tĩnh mạch cảnh trong ở người, giữ nguyên và không suy diễn.
- **Sàng lọc ảnh**: không phát hành DICOM thô. Đầu NIfTI được tạo lại, không có trường văn bản định danh hay phần mở rộng. OCR quét 451 lát ngang của ba bộ mới; [hai lát CT 149 và 153](anh/sinonasal/inspect.jpg) được báo để xem lại. Kiểm tra hình ảnh bằng AI chưa thấy chữ định danh trên các ảnh đã xem. OCR chỉ thử một cửa sổ mỗi chuỗi, không đánh giá được nguy cơ nhận diện từ hình học khuôn mặt. Xem [CT](anh/sinonasal/screen.json), [MRI](anh/cranial-mr/screen.json) và [atlas](anh/orbit-mr/screen.json). Chức năng mở phim riêng vẫn yêu cầu đồng ý, không tải phim lên máy chủ.
- **Chưa được chuyên gia xác nhận**: phải có người kiểm ít nhất một lát cho mỗi cấu trúc trước khi công bố. Nên kiểm cả 57 mã theo đúng bộ và bên, kèm lát kế cận và các hình chiếu. Xem kỹ vùng mắt, đoạn mạch nhỏ, dải vỏ, bờ tủy và điểm chồng lấp. Không dùng viền lân cận để suy ra dây sọ, tuyến yên, ống tai trong hay phức hợp lỗ thông xoang.
- **Phát hành**: cần đánh giá riêng nguy cơ tái nhận diện từ ảnh và mô hình đầu mặt, xử lý mọi sai lệch, rồi xác nhận phạm vi muốn đăng cho đúng phiên bản. Chỉ sau bước này mới đưa nhánh lên GitHub công khai, chạy Actions và kiểm tra lại GitHub Pages. Không triển khai sang nền tảng khác.
