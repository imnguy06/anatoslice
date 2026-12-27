# AnatoSlice | Lát đối chiếu đầu, mặt và cổ

62 mặt nạ thuộc 35 loại, chưa có xác nhận của người duyệt. Mỗi liên kết mở một tấm gồm các cặp ảnh: bên trái là ảnh không phủ, bên phải là cùng lát có viền màu. Tìm theo mã phía trên cặp ảnh. Một số tấm có cả nhãn cũ ngoài danh mục.

Muốn tìm nhanh trong ứng dụng, mở [số lát hiển thị trên thanh cuộn](vi-tri-lat.md). Dùng bảng dưới đây cho tọa độ kỹ thuật.

Chỉ số bắt đầu từ 0. Z là lát ngang; X là lát dọc. MRI cổ có thêm một lát dọc gốc cho từng mặt nạ. Số pixel là diện tích đếm trên lát Z trước khi đổi kích thước, không dùng để đo trên bệnh nhân.

Kiểm tra bên phải/trái, vị trí trong chuỗi, viền, chồng lấp và vùng bị cắt. Mở thêm các lát liền kề trong ứng dụng nếu còn nghi ngờ. Đây là đối chiếu kỹ thuật, không phải kết luận y khoa.

| Mã | Tên | Chuỗi | X, Y, Z | Lát ngang | Pixel | Lát dọc gốc | Dữ liệu |
| --- | --- | --- | --- | --- | ---: | --- | --- |
| head:1 | Xương sọ | CT | 41, 70, 72 | [Z=72](samples/head-ax-1.png) | 2984 |  | [ts2](https://zenodo.org/records/10047292) |
| head:3 | Xương hàm dưới | CT | 67, 118, 17 | [Z=17](samples/head-ax-1.png) | 471 |  | [ts2](https://zenodo.org/records/10047292) |
| face:1 | Xương hàm dưới | CT | 70, 115, 48 | [Z=48](samples/face-ax-1.png) | 645 |  | [ts2](https://zenodo.org/records/10047292) |
| face:2 | Xương hàm trên · một phần | CT | 66, 119, 86 | [Z=86](samples/face-ax-1.png) | 455 |  | [ts2](https://zenodo.org/records/10047292) |
| head:5 | Xoang trán | CT | 62, 136, 97 | [Z=97](samples/head-ax-1.png) | 291 |  | [ts2](https://zenodo.org/records/10047292) |
| face:6 | Xoang trán | CT | 59, 125, 133 | [Z=133](samples/face-ax-1.png) | 294 |  | [ts2](https://zenodo.org/records/10047292) |
| head:4 | Xoang hàm trên | CT | 45, 118, 65 | [Z=65](samples/head-ax-1.png) | 692 |  | [ts2](https://zenodo.org/records/10047292) |
| face:5 | Xoang hàm trên | CT | 50, 104, 105 | [Z=105](samples/face-ax-1.png) | 906 |  | [ts2](https://zenodo.org/records/10047292) |
| face:4 | Cung răng trên | CT | 52, 106, 77 | [Z=77](samples/face-ax-1.png) | 502 |  | [ts2](https://zenodo.org/records/10047292) |
| face:3 | Cung răng dưới | CT | 87, 96, 71 | [Z=71](samples/face-ax-1.png) | 187 |  | [ts2](https://zenodo.org/records/10047292) |
| head:2 | Não | CT | 58, 61, 114 | [Z=114](samples/head-ax-1.png) | 7112 |  | [ts2](https://zenodo.org/records/10047292) |
| brain:27 | Thùy đảo phải | T1 | 134, 145, 66 | [Z=66](samples/brain-ax-4.png) | 221 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:28 | Thùy đảo trái | T1 | 56, 125, 74 | [Z=74](samples/brain-ax-4.png) | 347 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:13 | Não thất bên phải | T1 | 116, 95, 94 | [Z=94](samples/brain-ax-2.png) | 373 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:14 | Não thất bên trái | T1 | 76, 95, 94 | [Z=94](samples/brain-ax-2.png) | 373 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:15 | Não thất III | T1 | 96, 109, 79 | [Z=79](samples/brain-ax-2.png) | 85 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:16 | Não thất IV | T1 | 96, 88, 47 | [Z=47](samples/brain-ax-2.png) | 119 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:3 | Nhân đuôi phải | T1 | 108, 148, 84 | [Z=84](samples/brain-ax-1.png) | 186 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:4 | Nhân đuôi trái | T1 | 84, 148, 84 | [Z=84](samples/brain-ax-1.png) | 186 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:5 | Nhân bèo sẫm phải | T1 | 119, 143, 75 | [Z=75](samples/brain-ax-1.png) | 319 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:6 | Nhân bèo sẫm trái | T1 | 73, 143, 75 | [Z=75](samples/brain-ax-1.png) | 319 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:7 | Nhân cầu nhạt phải | T1 | 113, 132, 76 | [Z=76](samples/brain-ax-1.png) | 172 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:8 | Nhân cầu nhạt trái | T1 | 79, 132, 76 | [Z=76](samples/brain-ax-1.png) | 172 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:1 | Đồi thị phải | T1 | 108, 112, 85 | [Z=85](samples/brain-ax-1.png) | 579 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:2 | Đồi thị trái | T1 | 84, 112, 85 | [Z=85](samples/brain-ax-1.png) | 579 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:17 | Thân não | T1 | 92, 105, 45 | [Z=45](samples/brain-ax-3.png) | 849 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:18 | Chất xám tiểu não | T1 | 60, 59, 43 | [Z=43](samples/brain-ax-3.png) | 3544 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:19 | Chất trắng tiểu não | T1 | 75, 79, 38 | [Z=38](samples/brain-ax-3.png) | 1332 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:20 | Thùy giun tiểu não | T1 | 96, 76, 67 | [Z=67](samples/brain-ax-3.png) | 482 |  | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| face:13 | Đốt đội C1 | CT | 78, 55, 88 | [Z=88](samples/face-ax-2.png) | 518 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:1 | Đốt sống C1 | CT | 85, 65, 119 | [Z=119](samples/cervical-ax-1.png) | 574 |  | [ts2](https://zenodo.org/records/10047292) |
| face:14 | Đốt trục C2 | CT | 65, 60, 74 | [Z=74](samples/face-ax-2.png) | 417 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:2 | Đốt sống C2 | CT | 68, 65, 109 | [Z=109](samples/cervical-ax-1.png) | 453 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:1 | Thân C2 · một phần | SE 3500-106 | 19, 163, 178 | [Z=178](samples/neck-mr-ax-1.png) | 372 | [X=18](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:15 | Đốt sống C3 | CT | 66, 61, 61 | [Z=61](samples/face-ax-2.png) | 414 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:3 | Đốt sống C3 | CT | 75, 66, 95 | [Z=95](samples/cervical-ax-1.png) | 570 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:2 | Thân C3 · một phần | SE 3500-106 | 18, 170, 145 | [Z=145](samples/neck-mr-ax-1.png) | 363 | [X=18](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:16 | Đốt sống C4 | CT | 64, 59, 49 | [Z=49](samples/face-ax-2.png) | 454 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:4 | Đốt sống C4 | CT | 69, 70, 83 | [Z=83](samples/cervical-ax-1.png) | 570 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:3 | Thân C4 · một phần | SE 3500-106 | 15, 167, 115 | [Z=115](samples/neck-mr-ax-1.png) | 393 | [X=15](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:17 | Đốt sống C5 | CT | 65, 58, 36 | [Z=36](samples/face-ax-3.png) | 328 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:5 | Đốt sống C5 | CT | 67, 68, 71 | [Z=71](samples/cervical-ax-1.png) | 622 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:4 | Thân C5 · một phần | SE 3500-106 | 15, 168, 86 | [Z=86](samples/neck-mr-ax-1.png) | 453 | [X=15](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:18 | Đốt sống C6 | CT | 62, 53, 25 | [Z=25](samples/face-ax-3.png) | 287 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:6 | Đốt sống C6 | CT | 76, 65, 59 | [Z=59](samples/cervical-ax-1.png) | 461 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:5 | Thân C6 · một phần | SE 3500-106 | 16, 166, 55 | [Z=55](samples/neck-mr-ax-1.png) | 444 | [X=15](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:19 | Đốt sống C7 | CT | 61, 45, 14 | [Z=14](samples/face-ax-3.png) | 279 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:7 | Đốt sống C7 | CT | 71, 62, 45 | [Z=45](samples/cervical-ax-1.png) | 357 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:6 | Thân C7 · một phần | SE 3500-106 | 19, 161, 26 | [Z=26](samples/neck-mr-ax-1.png) | 528 | [X=18](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| cervical:8 | Tủy sống | CT | 70, 52, 116 | [Z=116](samples/cervical-ax-1.png) | 215 |  | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:7 | Tủy sống cổ | SE 3500-106 | 18, 130, 198 | [Z=198](samples/neck-mr-ax-1.png) | 240 | [X=18](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| neck-mr:8 | Đĩa đệm C2–C3 đến C6–C7 | SE 3500-106 | 23, 168, 130 | [Z=130](samples/neck-mr-ax-1.png) | 363 | [X=24](samples/neck-mr-sag-1.png) | [hn-mri](https://zenodo.org/records/22688334) |
| face:8 | Xương móng | CT | 56, 80, 40 | [Z=40](samples/face-ax-1.png) | 116 |  | [ts2](https://zenodo.org/records/10047292) |
| face:9 | Sụn giáp | CT | 58, 74, 19 | [Z=19](samples/face-ax-2.png) | 180 |  | [ts2](https://zenodo.org/records/10047292) |
| face:7 | Khoang thanh quản (khí) | CT | 66, 69, 11 | [Z=11](samples/face-ax-1.png) | 166 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:10 | Khí quản | CT | 74, 69, 20 | [Z=20](samples/cervical-ax-2.png) | 241 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:9 | Tuyến giáp | CT | 86, 79, 36 | [Z=36](samples/cervical-ax-2.png) | 252 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:11 | Động mạch cảnh chung phải | CT | 89, 73, 20 | [Z=20](samples/cervical-ax-2.png) | 31 |  | [ts2](https://zenodo.org/records/10047292) |
| cervical:12 | Động mạch cảnh chung trái | CT | 59, 64, 2 | [Z=2](samples/cervical-ax-2.png) | 30 |  | [ts2](https://zenodo.org/records/10047292) |
| face:10 | Động mạch cảnh trong phải · một phần | CT | 89, 66, 49 | [Z=49](samples/face-ax-2.png) | 11 |  | [ts2](https://zenodo.org/records/10047292) |
| face:11 | Động mạch cảnh trong trái · một phần | CT | 43, 65, 47 | [Z=47](samples/face-ax-2.png) | 15 |  | [ts2](https://zenodo.org/records/10047292) |
| face:12 | Tĩnh mạch cảnh trong phải · một phần | CT | 91, 63, 19 | [Z=19](samples/face-ax-2.png) | 13 |  | [ts2](https://zenodo.org/records/10047292) |

Tra tên Latin, phân nhóm, cách nhận biết và vị trí trong tài liệu ở [bảng theo trường](fields.md). Xem ghi công và quyền dùng hình tại [CREDITS](../../CREDITS.md).
