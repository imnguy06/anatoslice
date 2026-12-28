# AnatoSlice | Đối chiếu 57 mã nhãn mới

Đây là bảng tra lát cho bản mở rộng mũi, xoang và thần kinh sọ. Cả 57 mã đang chờ người kiểm tra. Việc chọn trúng một điểm trong mặt nạ không xác minh đường biên hay giá trị lâm sàng. Chỉ dùng để học, không dùng để chẩn đoán.

## Cách đối chiếu

1. Mở **Giải phẫu**, chọn đúng tên bộ ảnh ở từng bảng, rồi tìm cấu trúc. Mã số chỉ có nghĩa trong chính bộ ảnh đó.
2. Mở **Nguồn nhãn và sai số** trong thẻ cấu trúc, chọn **Mẫu đối chiếu kỹ thuật · lát ngang**. Cũng có thể chọn mặt Ngang và cuộn tới tử số ở cột Lát. Không cộng thêm 1.
3. Bấm số lát trong bảng để mở PNG. Bên trái là ảnh không phủ, bên phải là cùng lát có viền của đúng một mã. Ở tờ tổng hợp, Z đếm từ 0, còn thanh cuộn đếm từ 1. Cột X, Y, Z là chỉ số voxel RAS+ tính từ 0, không phải milimét.
4. So bên, hình dạng, vị trí, mép cắt và vùng chồng lấp. Xem thêm hai lát kề, nhất là ở viền mỏng. Dùng thanh cuộn của ứng dụng để kiểm tra sự liên tục, không chỉ dựa vào một hình chụp. Đánh giá riêng chữ trên ảnh và khả năng nhận diện qua hình học khuôn mặt trước khi chia sẻ.

Số điểm là số pixel mang mã này trên lát gốc trong lưới đóng gói, trước khi phóng ảnh. Ảnh đối chiếu dùng một màu viền thống nhất và cửa sổ dành cho rà soát; không phải màu, độ phóng hay độ tương phản cố định của ứng dụng.

## Đầu, mũi và xoang

**sinonasal · s1107**. Wasserthal, J. [Dataset with segmentations of 117 important anatomical structures in 1228 CT images](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CT s1107, một lưới RAS+ 1,5 mm từ đỉnh sọ đến cổ trên. Tạo đầu tệp mới, cắt vùng và lọc thành phần. Giữ nhãn não, C1, C2 từ v2.0.1. Tạo thêm nhãn trên chính CT này bằng mô hình 115, 775 và 776. Nhãn sọ có đối chiếu chéo ở tầng răng. Lưới, ảnh xem trước, mặt cắt và DRR đều từ ca này, không ghép ca. [Chi tiết xử lý](sinonasal-provenance.json).

CT: xem kỹ chỗ tiếp giáp sọ và răng, bờ nhãn cầu ở vùng mặt, phần thông nhau của các khoang và hai đoạn mạch nhỏ. Các lớp xoang hàm và xoang trán là nhãn gộp; không tách thêm bên. Tâm ngắm ở vùng lỗ thông không phải một nhãn của lỗ thông.

Ảnh tổng hợp: [Tờ 1](anh/sinonasal/pairs-1.jpg), [Tờ 2](anh/sinonasal/pairs-2.jpg), [Tờ 3](anh/sinonasal/pairs-3.jpg). [Các mức lấy mẫu](anh/sinonasal/field.jpg).

| Mã | Cấu trúc | Lát / tổng | X, Y, Z | Số điểm | Nguồn viền |
| ---: | --- | ---: | --- | ---: | --- |
| 1 | Xương sọ | [**95 / 179**](anh/sinonasal/01.png) | 62, 17, 94 | 3318 | s1107 + 115 |
| 2 | Não | [**129 / 179**](anh/sinonasal/02.png) | 61, 60, 128 | 7623 | s1107 · gốc |
| 3 | Xương hàm dưới | [**26 / 179**](anh/sinonasal/03.png) | 70, 123, 25 | 645 | 115 |
| 4 | Đốt đội C1 | [**66 / 179**](anh/sinonasal/04.png) | 78, 63, 65 | 518 | s1107 · gốc |
| 5 | Đốt trục C2 | [**52 / 179**](anh/sinonasal/05.png) | 65, 68, 51 | 417 | s1107 · gốc |
| 6 | Nhãn cầu phải | [**103 / 179**](anh/sinonasal/06.png) | 88, 120, 102 | 172 | 775 |
| 7 | Nhãn cầu trái | [**100 / 179**](anh/sinonasal/07.png) | 44, 122, 99 | 163 | 775 |
| 8 | Xoang hàm trên | [**83 / 179**](anh/sinonasal/08.png) | 50, 112, 82 | 906 | 115 |
| 9 | Xoang trán | [**111 / 179**](anh/sinonasal/09.png) | 59, 133, 110 | 294 | 115 |
| 10 | Hốc mũi phải | [**74 / 179**](anh/sinonasal/10.png) | 71, 139, 73 | 187 | 775 |
| 11 | Hốc mũi trái | [**82 / 179**](anh/sinonasal/11.png) | 61, 93, 81 | 157 | 775 |
| 12 | Họng mũi (tỵ hầu) | [**75 / 179**](anh/sinonasal/12.png) | 66, 87, 74 | 188 | 775 |
| 13 | Động mạch cảnh trong phải · một phần | [**27 / 179**](anh/sinonasal/13.png) | 89, 74, 26 | 11 | 776 |
| 14 | Động mạch cảnh trong trái · một phần | [**25 / 179**](anh/sinonasal/14.png) | 43, 73, 24 | 15 | 776 |

## Não, nền sọ và cổ trên

**cranial-mr · s0491**. Wasserthal, J.; Akinci D'Antonoli, T. [TotalSegmentator MRI dataset: 1296 MRI images with segmentations for 50 anatomical regions](https://zenodo.org/records/22688334), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). MRI s0491, v3.0.0, meta.csv: mri head, GR+IR, TR 1800 ms, TE 2,43 ms. Cổ trên nằm một phần trong trường ảnh. Tạo đầu tệp mới, đưa ảnh và nhãn về RAS+ 1 mm. Dùng tủy và đĩa gốc; phân đoạn não bằng SynthSeg 1.0 và mô-đun vỏ S3 2.0 trên chính s0491, giới hạn trong nhãn não gốc. Không có nhãn dây sọ, mạch, xương hay khí. Không ghép với CT. [Chi tiết xử lý](cranial-mr-provenance.json).

MRI chính: kiểm tra dải vỏ ở các rãnh, các nhân nhỏ, bờ tiểu não, tủy và đĩa đệm sát rìa ảnh. Không gán tầng cho đĩa. Không dùng viền gần đó để xác định dây sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang.

Ảnh tổng hợp: [Tờ 1](anh/cranial-mr/pairs-1.jpg), [Tờ 2](anh/cranial-mr/pairs-2.jpg), [Tờ 3](anh/cranial-mr/pairs-3.jpg), [Tờ 4](anh/cranial-mr/pairs-4.jpg), [Tờ 5](anh/cranial-mr/pairs-5.jpg), [Tờ 6](anh/cranial-mr/pairs-6.jpg). [Các mức lấy mẫu](anh/cranial-mr/field.jpg).

| Mã | Cấu trúc | Lát / tổng | X, Y, Z | Số điểm | Nguồn viền |
| ---: | --- | ---: | --- | ---: | --- |
| 1 | Đồi thị phải | [**127 / 217**](anh/cranial-mr/01.png) | 109, 99, 126 | 445 | SynthSeg 1.0 |
| 2 | Đồi thị trái | [**126 / 217**](anh/cranial-mr/02.png) | 87, 97, 125 | 511 | SynthSeg 1.0 |
| 3 | Nhân đuôi phải | [**140 / 217**](anh/cranial-mr/03.png) | 106, 127, 139 | 260 | SynthSeg 1.0 |
| 4 | Nhân đuôi trái | [**139 / 217**](anh/cranial-mr/04.png) | 85, 125, 138 | 240 | SynthSeg 1.0 |
| 5 | Nhân bèo sẫm phải | [**132 / 217**](anh/cranial-mr/05.png) | 115, 127, 131 | 277 | SynthSeg 1.0 |
| 6 | Nhân bèo sẫm trái | [**131 / 217**](anh/cranial-mr/06.png) | 75, 120, 130 | 290 | SynthSeg 1.0 |
| 7 | Nhân cầu nhạt phải | [**129 / 217**](anh/cranial-mr/07.png) | 112, 119, 128 | 100 | SynthSeg 1.0 |
| 8 | Nhân cầu nhạt trái | [**126 / 217**](anh/cranial-mr/08.png) | 79, 113, 125 | 94 | SynthSeg 1.0 |
| 9 | Hải mã phải | [**106 / 217**](anh/cranial-mr/09.png) | 122, 114, 105 | 454 | SynthSeg 1.0 |
| 10 | Hải mã trái | [**107 / 217**](anh/cranial-mr/10.png) | 70, 106, 106 | 520 | SynthSeg 1.0 |
| 11 | Thể hạnh nhân phải | [**113 / 217**](anh/cranial-mr/11.png) | 117, 120, 112 | 201 | SynthSeg 1.0 |
| 12 | Thể hạnh nhân trái | [**110 / 217**](anh/cranial-mr/12.png) | 71, 116, 109 | 130 | SynthSeg 1.0 |
| 13 | Não thất bên phải | [**118 / 217**](anh/cranial-mr/13.png) | 122, 81, 117 | 125 | SynthSeg 1.0 |
| 14 | Não thất bên trái | [**122 / 217**](anh/cranial-mr/14.png) | 81, 76, 121 | 72 | SynthSeg 1.0 |
| 15 | Não thất III | [**119 / 217**](anh/cranial-mr/15.png) | 99, 96, 118 | 78 | SynthSeg 1.0 |
| 16 | Não thất IV | [**87 / 217**](anh/cranial-mr/16.png) | 98, 87, 86 | 70 | SynthSeg 1.0 |
| 17 | Thân não | [**94 / 217**](anh/cranial-mr/17.png) | 97, 104, 93 | 586 | SynthSeg 1.0 |
| 18 | Vỏ tiểu não | [**63 / 217**](anh/cranial-mr/18.png) | 86, 85, 62 | 2723 | SynthSeg 1.0 |
| 19 | Chất trắng tiểu não | [**81 / 217**](anh/cranial-mr/19.png) | 81, 84, 80 | 1332 | SynthSeg 1.0 |
| 20 | Tủy cổ trên | [**38 / 217**](anh/cranial-mr/20.png) | 97, 100, 37 | 122 | s0491 · gốc |
| 21 | Đĩa đệm cổ trong trường chụp | [**14 / 217**](anh/cranial-mr/21.png) | 94, 116, 13 | 97 | s0491 · gốc |
| 22 | Chất trắng đại não | [**146 / 217**](anh/cranial-mr/22.png) | 73, 92, 145 | 7337 | SynthSeg 1.0 |
| 23 | Vỏ thùy trán phải | [**119 / 217**](anh/cranial-mr/23.png) | 107, 129, 118 | 455 | SynthSeg S3 |
| 24 | Vỏ thùy trán trái | [**119 / 217**](anh/cranial-mr/24.png) | 74, 133, 118 | 369 | SynthSeg S3 |
| 25 | Vỏ thùy đỉnh phải | [**145 / 217**](anh/cranial-mr/25.png) | 107, 70, 144 | 1284 | SynthSeg S3 |
| 26 | Vỏ thùy đỉnh trái | [**125 / 217**](anh/cranial-mr/26.png) | 63, 43, 124 | 1234 | SynthSeg S3 |
| 27 | Vỏ thùy thái dương phải | [**92 / 217**](anh/cranial-mr/27.png) | 144, 85, 91 | 1269 | SynthSeg S3 |
| 28 | Vỏ thùy thái dương trái | [**95 / 217**](anh/cranial-mr/28.png) | 71, 120, 94 | 2032 | SynthSeg S3 |
| 29 | Vỏ thùy chẩm phải | [**109 / 217**](anh/cranial-mr/29.png) | 107, 60, 108 | 1023 | SynthSeg S3 |
| 30 | Vỏ thùy chẩm trái | [**101 / 217**](anh/cranial-mr/30.png) | 100, 51, 100 | 884 | SynthSeg S3 |
| 31 | Vỏ thùy đảo phải | [**126 / 217**](anh/cranial-mr/31.png) | 129, 133, 125 | 298 | SynthSeg S3 |
| 32 | Vỏ thùy đảo trái | [**125 / 217**](anh/cranial-mr/32.png) | 60, 116, 124 | 280 | SynthSeg S3 |
| 33 | Vỏ hồi đai phải | [**128 / 217**](anh/cranial-mr/33.png) | 104, 76, 127 | 55 | SynthSeg S3 |
| 34 | Vỏ hồi đai trái | [**140 / 217**](anh/cranial-mr/34.png) | 88, 147, 139 | 163 | SynthSeg S3 |

## Ổ mắt phải và dây II · atlas

**orbit-mr · MR-Eye-v3**. Barranco Hernandez, J.; Luyken, A. K.; Stachs, P.; Esteban, O.; Aleman-Gomez, Y.; Streckenbach, F.; Stachs, O.; Langner, S.; Franceschiello, B.; Bach Cuadra, M. [MR-Eye atlas: a large-scale atlas of the eye based on T1-weighted MR imaging](https://zenodo.org/records/20414338), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atlas T1 trung bình của ổ mắt phải, không phải ảnh một người. Không đồng bộ với MRI não hay CT. Chỉ dùng bản v3, ảnh kết hợp và phân đoạn thủ công gốc, không dùng mô hình. Hiệu chỉnh độ nghiêng RAS+ 1 mm, thu gọn vùng, nhân tín hiệu với 1.000 rồi làm tròn, thay đầu tệp, lấy mẫu lại nhãn theo láng giềng gần nhất và dựng lưới. Không chuyển nhãn sang ca khác. [Chi tiết xử lý](orbit-mr-provenance.json).

Atlas T1 trung bình, chỉ ổ mắt phải. Mã 3 là một đoạn dây II. Kiểm tra trên thêm mặt trán và các lát kề; không suy diễn phần tiếp nối, bên trái hay thần kinh của ca MRI chính.

Ảnh tổng hợp: [Tờ 1](anh/orbit-mr/pairs-1.jpg), [Tờ 2](anh/orbit-mr/pairs-2.jpg). [Các mức lấy mẫu](anh/orbit-mr/field.jpg).

| Mã | Cấu trúc | Lát / tổng | X, Y, Z | Số điểm | Nguồn viền |
| ---: | --- | ---: | --- | ---: | --- |
| 1 | Thể thủy tinh phải | [**30 / 55**](anh/orbit-mr/01.png) | 35, 65, 29 | 37 | MR-Eye · thủ công gốc |
| 2 | Nhãn cầu phải · trừ thể thủy tinh | [**29 / 55**](anh/orbit-mr/02.png) | 35, 55, 28 | 370 | MR-Eye · thủ công gốc |
| 3 | Dây thị giác phải (II) · một đoạn | [**31 / 55**](anh/orbit-mr/03.png) | 30, 43, 30 | 208 | MR-Eye · thủ công gốc |
| 4 | Mỡ trong nón cơ phải | [**25 / 55**](anh/orbit-mr/04.png) | 34, 44, 24 | 223 | MR-Eye · thủ công gốc |
| 5 | Mỡ ngoài nón cơ phải | [**17 / 55**](anh/orbit-mr/05.png) | 39, 46, 16 | 277 | MR-Eye · thủ công gốc |
| 6 | Cơ thẳng ngoài mắt phải | [**27 / 55**](anh/orbit-mr/06.png) | 32, 30, 26 | 127 | MR-Eye · thủ công gốc |
| 7 | Cơ thẳng trong mắt phải | [**28 / 55**](anh/orbit-mr/07.png) | 21, 40, 27 | 128 | MR-Eye · thủ công gốc |
| 8 | Cơ thẳng dưới mắt phải | [**22 / 55**](anh/orbit-mr/08.png) | 26, 38, 21 | 82 | MR-Eye · thủ công gốc |
| 9 | Cơ thẳng trên mắt phải | [**40 / 55**](anh/orbit-mr/09.png) | 32, 43, 39 | 70 | MR-Eye · thủ công gốc |

## Điều kiện trước công bố

Tất cả các hàng trên đã có ảnh đối chiếu kỹ thuật, chưa có xác nhận thủ công của người duyệt cho bản lấy mẫu và đóng gói này. Đối chiếu tối thiểu một lát cho từng cấu trúc, kể cả cấu trúc trùng tên trên ảnh cũ; nên kiểm cả 57 mã theo bên và bộ ảnh. Kiểm tra riêng [hai lát CT được OCR báo](anh/sinonasal/inspect.jpg). Đây không phải là danh sách đủ điều kiện công bố.

Xem [phạm vi và giới hạn](README.md), [mặt cắt và bài đọc](bai-doc.md), [thẻ từng nhãn](the-nhan.md) và [tài liệu dẫn](nguon.md).
