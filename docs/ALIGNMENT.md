# AnatoSlice | Đối chiếu mô hình và ảnh cắt lớp

[Phiếu giảng viên](REVIEW.md) · [Rà soát trong trình xem](https://imnguy06.github.io/anatoslice/#review) · [Biên bản kỹ thuật](MILESTONES.md)

Đường xanh ngọc là giao tuyến giữa các tam giác của mô hình đã giải nén và mặt phẳng ảnh. Các ảnh tĩnh này dùng riêng để kiểm tra hình học của sáu bộ dữ liệu. Trình xem tính lát cắt từ volume, không đọc các ảnh này. **Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.**

## Đọc bảng

1. Bấm vào từng hình để phóng lớn. Ở lát ngang và trán, bên phải người bệnh (R) ở bên trái màn hình. Ở lát dọc, phía trước (A) nằm bên trái màn hình. Đầu trên hình là A với lát ngang, S với lát trán và dọc.
2. Mở mục học tương ứng và chọn **MPR**. Số trên từng cột là vị trí lát trong bộ ảnh từ 1, theo thứ tự ngang (Z), trán (Y), dọc (X). Liên kết mở một mốc học trong bộ ảnh, có thể khác giao điểm kiểm tra. Giữ hướng mặc định khi so sánh.
3. Kiểm tra cả hai bên và vài lát kế cận. Nếu thấy lệch, ghi vào ô nhận xét tên bộ ảnh, cấu trúc, hướng, số lát, bên và đề xuất. Ghi riêng lỗi đặt tên, lỗi ranh giới nhãn và lỗi hiển thị. Chọn **Xuất nhận xét · Markdown** để lấy kết quả.

## Kết quả hình học

[Chương trình nén và đọc lại GLB](../scripts/prepare-data/compress.mjs) áp dụng phép biến đổi của từng nút trước khi [đo tại đỉnh và trọng tâm từng tam giác](../scripts/prepare-data/audit.py). Đã so khớp mã SHA-256 của sáu mô hình với sáu báo cáo. Cột P95 và lớn nhất là khoảng cách tuyệt đối tới biên nhãn nội suy, không phải sai số so với giải phẫu người thật. Một nhãn gốc sai vẫn có thể khớp hoàn toàn với mô hình tạo từ nhãn đó.

| Bộ dữ liệu | Số nhãn | Mẫu đo | P95 (mm) | Lớn nhất (mm) |
| --- | ---: | ---: | ---: | ---: |
| [CT lồng ngực](qa/thorax.json) | 30 | 267.633 | 0,3617 | 0,8429 |
| [CT bụng và chậu](qa/abdomen.json) | 28 | 423.026 | 0,3223 | 0,8717 |
| [MRI não, ảnh nền T1](qa/brain.json) | 40 | 467.325 | 0,1916 | 0,4999 |
| [CT ca tràn dịch màng phổi](qa/pleural.json) | 2 | 75.129 | 0,5025 | 0,9281 |
| [CT ca tràn dịch màng ngoài tim](qa/pericardial.json) | 2 | 56.070 | 0,4795 | 0,9312 |
| [CT ca nang thận trái](qa/renal.json) | 2 | 21.757 | 0,3264 | 0,6774 |

Sáu báo cáo có 1.310.940 mẫu đo. Có 98 nhãn của ba atlas và 6 nhãn riêng cho ba ca. Không cộng những nhãn của ca vào số cấu trúc học.

## CT lồng ngực

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/structure/thorax/8) · [s0372](../public/volumes/thorax/manifest.json) · 237 × 191 × 211 voxel, 1,5 mm đẳng hướng.

| Ngang · 120 / 211 | Trán · 101 / 191 | Dọc · 115 / 237 |
| --- | --- | --- |
| [![CT lồng ngực, ngang 120 / 211](qa/qa2.png)](qa/qa2.png) | [![CT lồng ngực, trán 101 / 191](qa/qa1.png)](qa/qa1.png) | [![CT lồng ngực, dọc 115 / 237](qa/qa0.png)](qa/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## CT bụng và chậu

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/structure/abdomen/1) · [s0193](../public/volumes/abdomen/manifest.json) · 257 × 173 × 277 voxel, 1,5 mm đẳng hướng.

| Ngang · 186 / 277 | Trán · 97 / 173 | Dọc · 133 / 257 |
| --- | --- | --- |
| [![CT bụng và chậu, ngang 186 / 277](qa/abdomen/qa2.png)](qa/abdomen/qa2.png) | [![CT bụng và chậu, trán 97 / 173](qa/abdomen/qa1.png)](qa/abdomen/qa1.png) | [![CT bụng và chậu, dọc 133 / 257](qa/abdomen/qa0.png)](qa/abdomen/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## MRI não, ảnh nền T1

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/structure/brain/1) · [ICBM152-2009c-sym](../public/volumes/brain/manifest.json) · 193 × 229 × 193 voxel, 1 mm đẳng hướng.

| Ngang · 87 / 193 | Trán · 113 / 229 | Dọc · 110 / 193 |
| --- | --- | --- |
| [![MRI não, ảnh nền T1, ngang 87 / 193](qa/brain/qa2.png)](qa/brain/qa2.png) | [![MRI não, ảnh nền T1, trán 113 / 229](qa/brain/qa1.png)](qa/brain/qa1.png) | [![MRI não, ảnh nền T1, dọc 110 / 193](qa/brain/qa0.png)](qa/brain/qa0.png) |

Ảnh và nhãn: [MNI ICBM 2009c đối xứng](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009), [điều khoản MNI](../public/MNI-COPYING.txt) và [nhãn CerebrA, CC0](https://doi.gin.g-node.org/10.12751/g-node.be5e62/). T1 và T2 là ảnh trung bình trên cùng lưới, không phải phim một cá nhân.

## CT ca tràn dịch màng phổi

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/case/pleural) · [2zHKMjiC9JcwK4Fc](../public/volumes/pleural/manifest.json) · 249 × 209 × 181 voxel, 1,5 mm đẳng hướng.

| Ngang · 50 / 181 | Trán · 43 / 209 | Dọc · 91 / 249 |
| --- | --- | --- |
| [![CT ca tràn dịch màng phổi, ngang 50 / 181](qa/pleural/qa2.png)](qa/pleural/qa2.png) | [![CT ca tràn dịch màng phổi, trán 43 / 209](qa/pleural/qa1.png)](qa/pleural/qa1.png) | [![CT ca tràn dịch màng phổi, dọc 91 / 249](qa/pleural/qa0.png)](qa/pleural/qa0.png) |

Ảnh và nhãn: [Wasserthal, Dataset315](https://zenodo.org/records/20272295). Xem [khác biệt về giấy phép](#quyền-sử-dụng-hình).

## CT ca tràn dịch màng ngoài tim

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/case/pericardial) · [4aNzm3bJxzZGwh1O](../public/volumes/pericardial/manifest.json) · 247 × 219 × 177 voxel, 1,5 mm đẳng hướng.

| Ngang · 32 / 177 | Trán · 148 / 219 | Dọc · 97 / 247 |
| --- | --- | --- |
| [![CT ca tràn dịch màng ngoài tim, ngang 32 / 177](qa/pericardial/qa2.png)](qa/pericardial/qa2.png) | [![CT ca tràn dịch màng ngoài tim, trán 148 / 219](qa/pericardial/qa1.png)](qa/pericardial/qa1.png) | [![CT ca tràn dịch màng ngoài tim, dọc 97 / 247](qa/pericardial/qa0.png)](qa/pericardial/qa0.png) |

Ảnh và nhãn: [Wasserthal, Dataset315](https://zenodo.org/records/20272295). Xem [khác biệt về giấy phép](#quyền-sử-dụng-hình).

## CT ca nang thận trái

[Mở mục trong bộ ảnh](https://imnguy06.github.io/anatoslice/#review/case/renal) · [s0150](../public/volumes/renal/manifest.json) · 219 × 199 × 149 voxel, 1,5 mm đẳng hướng.

| Ngang · 99 / 149 | Trán · 74 / 199 | Dọc · 51 / 219 |
| --- | --- | --- |
| [![CT ca nang thận trái, ngang 99 / 149](qa/renal/qa2.png)](qa/renal/qa2.png) | [![CT ca nang thận trái, trán 74 / 199](qa/renal/qa1.png)](qa/renal/qa1.png) | [![CT ca nang thận trái, dọc 51 / 219](qa/renal/qa0.png)](qa/renal/qa0.png) |

Ảnh và nhãn: [Wasserthal, TotalSegmentator v2.0.1](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Quyền sử dụng hình

Nguồn, điều khoản và các bước biến đổi được ghi ở [NOTICE](../NOTICE.md). Với Dataset315, [hồ sơ Zenodo](https://zenodo.org/records/20272295) và [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295) ghi CC BY 4.0, nhưng trường `licence` trong [metadata đi kèm kho dữ liệu](qa/dataset315-metadata.json) ghi Apache 2.0. Đã giữ ghi công, giải thích khác biệt và kèm [văn bản Apache 2.0](../licenses/Apache-2.0.txt). Cần hỏi tác giả trước khi sử dụng lại rộng hơn.
