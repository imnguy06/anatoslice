# AnatoSlice | Phần mềm dựng ảnh

Tệp này bổ sung ghi công phần mềm cho [NOTICE.md](NOTICE.md). Các điều khoản của ảnh, nhãn, mô hình và tài liệu học tập trong thông báo gốc vẫn áp dụng riêng.

| Thành phần | Phiên bản ghim | Giấy phép và bản quyền |
| --- | --- | --- |
| [Cornerstone3D Core](https://registry.npmjs.org/@cornerstonejs/core/5.29.8), [Metadata](https://registry.npmjs.org/@cornerstonejs/metadata/5.29.8), [Utils](https://registry.npmjs.org/@cornerstonejs/utils/5.29.8) | 5.29.8 | [MIT, Copyright (c) 2019 Open Health Imaging Foundation](https://raw.githubusercontent.com/cornerstonejs/cornerstone3D/48fccf0f4e9d234bc4791e904634187f6d8795b3/LICENSE) |
| [vtk.js, @kitware/vtk.js](https://registry.npmjs.org/@kitware/vtk.js/36.4.1) | 36.4.1 | [BSD-3-Clause, Copyright (c) 2016, Kitware Inc.](https://raw.githubusercontent.com/Kitware/vtk-js/c2aa926e19bf7b87f50d141864092684d0c40fb6/LICENSE) |

Trong bản tĩnh, mục Ghi công mở third-party.txt chứa văn bản giấy phép đi kèm. Các gói được đóng trong ứng dụng, không nạp từ CDN khi xem phim.

## Đầu, mặt và cổ | AnatoSlice HN v1

Các mã dưới đây là mã nghiên cứu trong bản phát hành công khai. Không dùng ảnh từ bài báo làm phim mẫu. Tài liệu hướng dẫn được diễn giải, không cấp lại quyền đối với bài báo. Xem [thông báo đầy đủ](NOTICE.md), [chỉ mục bằng chứng theo trường](docs/head-neck/fields.md) và [hồ sơ từng lần xử lý](docs/head-neck/provenance/).

### Ảnh và nhãn có sẵn

| Gói sử dụng | Tác giả, phiên bản, quyền tải và sử dụng lại | Phạm vi dẫn xuất và trích dẫn |
| --- | --- | --- |
| CT đầu `head`, mặt và xoang `face`, cổ `cervical` | J. Wasserthal (2023), [TotalSegmentator CT v2.0.1](https://zenodo.org/records/10047292). Kho mở, tệp Totalsegmentator_dataset_v201.zip, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). | s0152: não, sọ đã loại vùng răng; s1107: sọ dùng đối chiếu hàm trên và C1–C7 có sẵn; s0021: dùng lại thể tích cổ và nhãn cũ. Dẫn [Wasserthal và cộng sự (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/) theo yêu cầu tác giả. Bài báo mô tả v1, không thay cho hồ sơ v2.0.1. |
| MRI cổ `neck-mr` | J. Wasserthal và T. Akinci D'Antonoli (2026), [TotalSegmentator MRI v3.0.0](https://zenodo.org/records/22688334). Kho mở, tệp TotalsegmentatorMRI_dataset_v300.zip, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). | s0417: MRI SE, TR 3500 ms, TE 106 ms, không tự suy tên chuỗi. Dùng các nhãn vertebrae, spinal_cord và intervertebral_discs của chính MRI. Dẫn [Akinci D'Antonoli và cộng sự (2025)](https://pubmed.ncbi.nlm.nih.gov/39964271/). Thông số và số ca phát hành lấy từ Zenodo, không suy từ đoàn hệ của bài báo. |
| MRI não `brain`, T1 và nhãn | A. Manera, M. Dadar, V. Fonov và D. L. Collins (2020), [CerebrA, G-Node](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), tải ZIP mở, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). | T1 MNI-ICBM 2009c đối xứng. Tái sử dụng ảnh và nhãn não đã đóng gói, không chạy mô hình CT trên MRI. Dẫn [Manera và cộng sự (2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/) và giữ thông báo gốc của MNI. |
| MRI não `brain`, T2 | P. Koutsouvelis (2025), [bộ mẫu đã tách sọ v1](https://zenodo.org/records/15470657), tải mở, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) và thông báo MNI. | T2 trung bình 2009a đối xứng, nội suy sang lưới MNI của T1 để so tín hiệu. Không có nhãn T2 độc lập, không phải T1/T2 của một cá nhân. Xem [ICBM 152, 2009](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009). |
| DRR thẳng và nghiêng | Ba CT nêu trên. Phần ảnh, đường biên trích từ nhãn, ảnh chụp kiểm tra và PNG dẫn xuất giữ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) của CT. | Tính trong trình duyệt từ thể tích và chiếu nhãn theo cùng tia. Đây là mô phỏng, không phải ảnh X-quang thu nhận hay phép đo chuẩn hóa. [Nguyên lý tính DRR](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/). |

Khi tái sử dụng ảnh CC BY, giữ tên tác giả, bản phát hành, liên kết gốc và giấy phép, ghi rõ thay đổi và không hàm ý tác giả xác nhận sản phẩm. Biến đổi chung: cắt trường nhìn, RAS+, gốc cục bộ, đầu NIfTI mới, mặt nạ số nguyên, xem trước, lưới GLB, sơ đồ và chú thích. Không phát hành hồ sơ lâm sàng, DICOM, ảnh thô ngoài vùng học hoặc trọng số. Mục đích của bản AnatoSlice này là học tập cá nhân, phi thương mại; điều đó không thay đổi quyền do tác giả gốc cấp.

Khi sao chép hai mẫu não phải giữ nguyên [MNI COPYING](public/MNI-COPYING.txt), kể cả Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. Thuật ngữ tham chiếu [FIPAT, Terminologia Anatomica 2.07 qua TA2 Viewer](https://ta2viewer.openanatomy.org/); số TA là mã thuật ngữ, không phải giá trị voxel. Không đóng gói lại atlas thuật ngữ.

### Nhãn CT tạo bổ sung, không có nguyên trạng trong ZIP CT

Chỉ dùng ba tác vụ được tài liệu [TotalSegmentator, bản 8806051](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md) xếp vào nhóm mở [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0.txt). Tải ZIP từ phần Assets của bản trọng số tương ứng, giữ nguyên tên và đối chiếu SHA-256 trong [bộ chạy CPU](scripts/prepare-data/head_inference.py). Không dùng tác vụ có điều kiện cấp phép riêng. Giấy phép công cụ không thay thế quyền đối với ảnh đầu vào.

| Trọng số và tác vụ | Cách dùng trên CT cùng ca | Bài dẫn theo dự án gốc |
| --- | --- | --- |
| [v2.5.0-weights](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.5.0-weights), Dataset115_mandible.zip, `craniofacial_structures` | Hàm dưới, xoang trán, xoang hàm và hai cung răng. Trên s0152 loại vùng răng khỏi nhãn sọ, không gán nhãn từng răng. | [Beyer và cộng sự (2026)](https://pubmed.ncbi.nlm.nih.gov/41298214/) |
| [v2.5.0-weights](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.5.0-weights), Dataset113_ToothFairy3.zip, `teeth` | Chỉ dùng phần giao giữa upper_jawbone, sọ của 115 và mặt nạ sọ có sẵn của s1107. Kết quả là một phần xương hàm trên. Dữ liệu huấn luyện CBCT khác CT mẫu; không ngoại suy độ chính xác. | [Bolelli và cộng sự (2025)](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html) |
| [v2.3.0-weights](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.3.0-weights), Dataset776_headneck_bones_vessels_492subj.zip, `headneck_bones_vessels` | S1107: cột khí thanh quản, xương móng, sụn giáp và các đoạn động mạch cảnh trong. Chỉ giữ một đoạn tĩnh mạch cảnh trong phải. Không suy đối xứng bên trái. | [Walter và cộng sự (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/) |

AnatoSlice HN v1 dùng bộ nạp CPU riêng với fold 0, không chạy CLI TotalSegmentator chuẩn. Cắt vùng để cung cấp ngữ cảnh, chuẩn hóa theo plans, suy luận theo ô, cộng điểm dự đoán có trọng số tại tâm voxel ban đầu, lấy lớp có điểm cao nhất. [Mã đóng gói](scripts/prepare-data/hn_packs.py) kiểm affine, lọc thành phần rời và xử lý chồng lấp theo thứ tự cấu hình. [Nhật ký s0152](docs/head-neck/provenance/head.json) và [s1107](docs/head-neck/provenance/face.json) ghi hàm băm, vùng, số voxel, phép giao và số voxel bị thay thế. Không dùng tọa độ điểm học làm mặt nạ. Trong dữ liệu ứng dụng, `origin.method: dataset` chỉ nói nhãn đã đóng gói; `originalMask: false`, `generatedForPack`, `tool` và `mask` phân biệt nguồn sinh nhãn.

Với s0152, sau khi xử lý chồng lấp, từ lát cao nhất có nhãn răng trở xuống chỉ giữ phần giao giữa nhãn sọ gốc và lớp skull của 115, rồi giữ thành phần liên thông lớn nhất của sọ. Các voxel không đủ bằng chứng được bỏ nhãn chứ không chuyển sang hàm dưới. Trường skullConsensus trong nhật ký ghi chỉ số giới hạn, số voxel bỏ theo lát và hàm băm. Phép lọc có thể làm thiếu chi tiết quanh cung răng.

Với [s0417](docs/head-neck/provenance/neck-mr.json), tách các thành phần liên thông sẵn có của nhãn đốt, sắp theo trục S, giữ phần thân C2–C7, gộp năm đĩa C2–C3 đến C6–C7. Không tự vẽ C1 hay cung sau. 13 tâm lát dọc gốc cách nhau 3,6 mm được giữ tại X = 0, 3, …, 36 (đếm từ 0). Hai vị trí xen giữa mỗi cặp là ảnh nội suy tuyến tính, nhãn lấy láng giềng gần nhất. 37 vị trí không phải 37 lát thu nhận, không tăng độ phân giải thực.

### Công cụ tiền xử lý ngoài trình duyệt

| Phần việc | Phiên bản, giấy phép thành phần chính |
| --- | --- |
| Suy luận riêng | [PyTorch 2.10.0+cpu, BSD-3-Clause và thông báo kèm theo](https://raw.githubusercontent.com/pytorch/pytorch/v2.10.0/LICENSE), [dynamic-network-architectures 0.4.4, Apache-2.0](https://pypi.org/project/dynamic-network-architectures/0.4.4/) |
| Tải, đọc, nội suy, lọc | [Requests 2.34.2, Apache-2.0](https://pypi.org/project/requests/2.34.2/), [NiBabel 5.5.0, MIT](https://raw.githubusercontent.com/nipy/nibabel/5.5.0/COPYING), [NumPy 2.5.5, BSD-3-Clause và giấy phép kèm theo](https://pypi.org/project/numpy/2.5.5/), [SciPy 1.18.1, BSD](https://pypi.org/project/scipy/1.18.1/) |
| Bề mặt và bản đối chiếu | [scikit-image 0.26.0, BSD-3-Clause và ngoại lệ theo tệp](https://scikit-image.org/docs/stable/license.html), [trimesh 5.2.6, MIT](https://pypi.org/project/trimesh/5.2.6/), [fast-simplification 0.2.0, MIT](https://pypi.org/project/fast-simplification/0.2.0/), [Pillow 13.0.0, MIT-CMU](https://pypi.org/project/pillow/13.0.0/) |
| Nén GLB | glTF Transform 4.5.1 ([core](https://registry.npmjs.org/@gltf-transform/core/4.5.1), [extensions](https://registry.npmjs.org/@gltf-transform/extensions/4.5.1), [functions](https://registry.npmjs.org/@gltf-transform/functions/4.5.1), MIT), [meshoptimizer 1.3.0, MIT](https://registry.npmjs.org/meshoptimizer/1.3.0) |

Các công cụ trên không cần để xem phim. Bản dựng tĩnh chỉ tải dữ liệu và mã ứng dụng đã đóng gói. Nhãn tự động chưa được chuyên gia xác nhận; ảnh đối chiếu kỹ thuật không chứng minh độ chính xác giải phẫu hay khả năng chẩn đoán.
