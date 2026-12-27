# AnatoSlice | Đối chiếu mô hình và ảnh cắt lớp

[Biên bản kỹ thuật](MILESTONES.md)

Đường xanh ngọc là giao tuyến giữa các tam giác của mô hình đã giải nén và mặt phẳng ảnh. 27 hình tĩnh này dành riêng cho kiểm tra hình học của ba atlas và sáu ca CT/MRI. Trình xem nội suy volume, không lấy các hình này để giả lập lát cắt. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.**

## Đọc bảng

1. Bấm vào từng hình để phóng lớn. Ở lát ngang và trán, bên phải người bệnh (R) ở bên trái màn hình. Ở lát dọc, phía trước (A) nằm bên trái màn hình. Cạnh trên là A với lát ngang, S với lát trán và dọc.
2. Với atlas, chọn **MPR**. Với ca trong **Bệnh học hình ảnh**, dùng phím 1, 2, 3. Số ở từng cột tính từ 1 theo thứ tự ngang (Z), trán (Y), dọc (X). Giao điểm kiểm tra của atlas có thể khác lát khởi đầu. Giữ hướng mặc định khi đối chiếu.
3. Kiểm tra hai bên và vài lát kế cận. Các mặt phẳng trán và dọc sử dụng tỷ lệ vật lý theo mm, không dàn mỗi voxel thành hình vuông. Phân biệt sai nhãn gốc, dịch chuyển bề mặt khi giảm tam giác và sai phép hiển thị.

## Kết quả hình học

[Chương trình nén và đọc lại GLB](../scripts/prepare-data/compress.mjs) áp dụng phép biến đổi của từng nút trước khi [đo tại đỉnh và trọng tâm từng tam giác](../scripts/prepare-data/audit.py). Đã đối chiếu SHA-256 của chín GLB cắt được với từng báo cáo. Các số đo là khoảng cách tuyệt đối ước tính tới trường biên nhãn nội suy, không phải khoảng cách Hausdorff hay sai số giải phẫu. Một nhãn gốc sai vẫn có thể khớp với mô hình tạo từ nhãn đó.

| Bộ dữ liệu | Số nhãn | Mẫu đo | P95 (mm) | Lớn nhất (mm) |
| --- | ---: | ---: | ---: | ---: |
| [CT lồng ngực](qa/thorax.json) | 30 | 267.633 | 0,3617 | 0,8429 |
| [CT bụng và chậu](qa/abdomen.json) | 28 | 423.026 | 0,3223 | 0,8717 |
| [MRI não, ảnh nền T1](qa/brain.json) | 40 | 467.325 | 0,1916 | 0,4999 |
| [CT ca tràn dịch màng phổi](qa/pleural.json) | 2 | 75.129 | 0,5025 | 0,9281 |
| [CT ca tràn dịch màng ngoài tim](qa/pericardial.json) | 2 | 56.070 | 0,4795 | 0,9312 |
| [CT ca nang thận trái](qa/renal.json) | 2 | 21.757 | 0,3264 | 0,6774 |
| [MRI nhồi máu não](qa/stroke.json) | 2 | 37.575 | 0,5416 | 1,0689 |
| [MRI u thần kinh đệm](qa/glioma.json) | 2 | 37.650 | 0,2762 | 0,5732 |
| [CT ung thư biểu mô tuyến ống tụy](qa/pdac.json) | 2 | 35.831 | 0,4962 | 0,6913 |

Tổng cộng **1.421.996 mẫu đo** cho 98 cấu trúc atlas và 12 nhãn của sáu ca. Nhãn 2 của mỗi ca là phần dùng để chấm vị trí. Hai báo cáo riêng cho [mô hình háng dùng trong bài gãy xương](qa/neck.json) và [bài thoái hóa](qa/cox.json) chỉ kiểm tra nén mesh so với vùng minh họa tạo trên s0193. Không đưa chúng vào tổng, không chiếu lên X-quang và không đo độ khớp với xương của người trên phim.

## CT lồng ngực

[s0372](../public/volumes/thorax/manifest.json) · 237 × 191 × 211 voxel, 1,5 mm đẳng hướng.

| Ngang · 120 / 211 | Trán · 101 / 191 | Dọc · 115 / 237 |
| --- | --- | --- |
| [![CT lồng ngực, ngang 120 / 211](qa/qa2.png)](qa/qa2.png) | [![CT lồng ngực, trán 101 / 191](qa/qa1.png)](qa/qa1.png) | [![CT lồng ngực, dọc 115 / 237](qa/qa0.png)](qa/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## CT bụng và chậu

[s0193](../public/volumes/abdomen/manifest.json) · 257 × 173 × 277 voxel, 1,5 mm đẳng hướng.

| Ngang · 186 / 277 | Trán · 97 / 173 | Dọc · 133 / 257 |
| --- | --- | --- |
| [![CT bụng và chậu, ngang 186 / 277](qa/abdomen/qa2.png)](qa/abdomen/qa2.png) | [![CT bụng và chậu, trán 97 / 173](qa/abdomen/qa1.png)](qa/abdomen/qa1.png) | [![CT bụng và chậu, dọc 133 / 257](qa/abdomen/qa0.png)](qa/abdomen/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## MRI não, ảnh nền T1

[ICBM152-2009c-sym](../public/volumes/brain/manifest.json) · 193 × 229 × 193 voxel, 1 mm đẳng hướng.

| Ngang · 87 / 193 | Trán · 113 / 229 | Dọc · 110 / 193 |
| --- | --- | --- |
| [![MRI não, ảnh nền T1, ngang 87 / 193](qa/brain/qa2.png)](qa/brain/qa2.png) | [![MRI não, ảnh nền T1, trán 113 / 229](qa/brain/qa1.png)](qa/brain/qa1.png) | [![MRI não, ảnh nền T1, dọc 110 / 193](qa/brain/qa0.png)](qa/brain/qa0.png) |

Ảnh T1 và nhãn: [Manera, Dadar, Fonov & Collins, CerebrA](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Bản này dùng thêm T2 từ [Koutsouvelis 2009a](https://zenodo.org/records/15470657), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), tách sọ, đổi lưới, không dùng để tạo đường viền trong bảng. Hai mẫu là trung bình quần thể, không phải phim cùng người. Giữ [thông báo gốc MNI](../public/MNI-COPYING.txt).

## CT ca tràn dịch màng phổi

[2zHKMjiC9JcwK4Fc](../public/volumes/pleural/manifest.json) · 249 × 209 × 181 voxel, 1,5 mm đẳng hướng.

| Ngang · 50 / 181 | Trán · 43 / 209 | Dọc · 91 / 249 |
| --- | --- | --- |
| [![CT ca tràn dịch màng phổi, ngang 50 / 181](qa/pleural/qa2.png)](qa/pleural/qa2.png) | [![CT ca tràn dịch màng phổi, trán 43 / 209](qa/pleural/qa1.png)](qa/pleural/qa1.png) | [![CT ca tràn dịch màng phổi, dọc 91 / 249](qa/pleural/qa0.png)](qa/pleural/qa0.png) |

Ảnh và nhãn: [Wasserthal, Dataset315](https://zenodo.org/records/20272295). Xem [khác biệt về giấy phép](#quyền-sử-dụng-hình).

## CT ca tràn dịch màng ngoài tim

[4aNzm3bJxzZGwh1O](../public/volumes/pericardial/manifest.json) · 247 × 219 × 177 voxel, 1,5 mm đẳng hướng.

| Ngang · 32 / 177 | Trán · 148 / 219 | Dọc · 97 / 247 |
| --- | --- | --- |
| [![CT ca tràn dịch màng ngoài tim, ngang 32 / 177](qa/pericardial/qa2.png)](qa/pericardial/qa2.png) | [![CT ca tràn dịch màng ngoài tim, trán 148 / 219](qa/pericardial/qa1.png)](qa/pericardial/qa1.png) | [![CT ca tràn dịch màng ngoài tim, dọc 97 / 247](qa/pericardial/qa0.png)](qa/pericardial/qa0.png) |

Ảnh và nhãn: [Wasserthal, Dataset315](https://zenodo.org/records/20272295). Xem [khác biệt về giấy phép](#quyền-sử-dụng-hình).

## CT ca nang thận trái

[s0150](../public/volumes/renal/manifest.json) · 219 × 199 × 149 voxel, 1,5 mm đẳng hướng.

| Ngang · 99 / 149 | Trán · 74 / 199 | Dọc · 51 / 219 |
| --- | --- | --- |
| [![CT ca nang thận trái, ngang 99 / 149](qa/renal/qa2.png)](qa/renal/qa2.png) | [![CT ca nang thận trái, trán 74 / 199](qa/renal/qa1.png)](qa/renal/qa1.png) | [![CT ca nang thận trái, dọc 51 / 219](qa/renal/qa0.png)](qa/renal/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## MRI nhồi máu não

[sub-strokecase0102](../public/cases/stroke/manifest.json) · DWI, 165 × 177 × 83 voxel, 0,875 × 0,875 × 2 mm. Viền tổn thương từ msk; đường ngoài từ tín hiệu não đã tách sọ, không phải nhãn thùy não.

| Ngang · 50 / 83 | Trán · 112 / 177 | Dọc · 57 / 165 |
| --- | --- | --- |
| [![DWI ngang](qa/stroke/qa2.png)](qa/stroke/qa2.png) | [![DWI trán](qa/stroke/qa1.png)](qa/stroke/qa1.png) | [![DWI dọc](qa/stroke/qa0.png)](qa/stroke/qa0.png) |

Hernandez Petzsche và cộng sự, [ISLES 2022](https://zenodo.org/records/7960856), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mặt nạ được lấy mẫu theo láng giềng gần nhất; không làm mượt dữ liệu dùng để chấm điểm.

## MRI u thần kinh đệm lan tỏa

[127, trước mổ](../public/cases/glioma/manifest.json) · T1 sau tiêm, 155 × 169 × 147 voxel, 1 mm đẳng hướng. Vùng màu lấy từ nhãn 1 và 3. Không dùng vùng tín hiệu quanh lõi mang nhãn 2 của bản gốc.

| Ngang · 114 / 147 | Trán · 88 / 169 | Dọc · 105 / 155 |
| --- | --- | --- |
| [![T1 sau tiêm ngang](qa/glioma/qa2.png)](qa/glioma/qa2.png) | [![T1 sau tiêm trán](qa/glioma/qa1.png)](qa/glioma/qa1.png) | [![T1 sau tiêm dọc](qa/glioma/qa0.png)](qa/glioma/qa0.png) |

Bartnik và cộng sự, [Warsaw v3](https://zenodo.org/records/22205631), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Đường ngoài chỉ cho thấy phạm vi tín hiệu sau tách sọ.

## CT ung thư biểu mô tuyến ống tụy

[C3N_00249](../public/cases/pdac/manifest.json) · Thì tĩnh mạch cửa, 381 × 381 × 85 voxel, 0,82422 × 0,82422 × 2 mm. Viền tụy và u lấy từ hai nhãn cùng ca.

| Ngang · 62 / 85 | Trán · 226 / 381 | Dọc · 145 / 381 |
| --- | --- | --- |
| [![CT tụy ngang](qa/pdac/qa2.png)](qa/pdac/qa2.png) | [![CT tụy trán](qa/pdac/qa1.png)](qa/pdac/qa1.png) | [![CT tụy dọc](qa/pdac/qa0.png)](qa/pdac/qa0.png) |

Suman và cộng sự, [phân đoạn tụy](https://zenodo.org/records/5510650), phim [NCI CPTAC-PDA, TCIA](https://www.cancerimagingarchive.net/collection/cptac-pda/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Đường viền là giao tuyến với nhãn của ca, không phải đánh giá mô học.

## Quyền sử dụng hình

Truy cập các bộ ảnh ngày 27/12/2026. Hình minh họa ở đây là lát RAS+ cắt vùng, điều chỉnh thang xám và chồng đường giao tuyến do AnatoSlice dựng, giữ điều khoản của ảnh gốc. Mở [sổ ghi công](../NOTICE.md) để xem đủ tác giả và thay đổi từng bộ.

Nguồn, điều khoản và các bước biến đổi được ghi ở [NOTICE](../NOTICE.md). Với Dataset315, [hồ sơ Zenodo](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0, nhưng trường `licence` trong [metadata đi kèm kho dữ liệu](qa/dataset315-metadata.json) ghi Apache 2.0. Đã giữ ghi công, giải thích khác biệt và kèm [văn bản Apache 2.0](../licenses/Apache-2.0.txt). Cần hỏi tác giả trước khi sử dụng lại rộng hơn.
