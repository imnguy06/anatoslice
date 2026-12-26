# AnatoSlice | Nguồn gốc và quyền sử dụng

Mã nguồn riêng của AnatoSlice phát hành theo [MIT](https://opensource.org/license/mit), xem LICENSE. Giấy phép này không thay thế giấy phép ảnh y khoa, nhãn, hình dẫn xuất, phông chữ, thư viện hoặc tài liệu được dẫn.

## Ảnh, nhãn và mô hình

- **Atlas lồng ngực**: Wasserthal, J. (2023). Dataset with segmentations of 117 important anatomical structures in 1228 CT images (Version 2.0.1) [Data set]. Zenodo. [DOI 10.5281/zenodo.10047292](https://doi.org/10.5281/zenodo.10047292) · [Bản phát hành](https://zenodo.org/records/10047292) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Dùng CT, các mask và mục meta.csv của s0372. Thư mục public/volumes/thorax và public/models/thorax.
- **Hai ca tìm tổn thương**: Wasserthal, J. (2026). Training dataset for TotalSegmentator task "pleural_pericard_effusion" (Version 1) [Data set]. Zenodo. [DOI 10.5281/zenodo.20272295](https://doi.org/10.5281/zenodo.20272295) · [Bản phát hành](https://zenodo.org/records/20272295) · [DataCite](https://api.datacite.org/dois/10.5281/zenodo.20272295). Dùng imagesTr và labelsTr của 2zHKMjiC9JcwK4Fc (pleural) và 4aNzm3bJxzZGwh1O (pericardial). Hai cặp thư mục tương ứng trong public/volumes và public/models.
- **Khác biệt giấy phép ca**: Zenodo và DataCite ghi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); trường licence trong dataset.json của Dataset315 ghi [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0.txt). Bản này giữ ghi công CC BY 4.0 của hồ sơ phát hành, ghi rõ biến đổi và kèm văn bản Apache 2.0. Đây không phải tuyên bố người dùng có thể tùy chọn một trong hai. Cần xác nhận lại với tác giả nếu tái phân phối ngoài phạm vi này.
- **Biến đổi của AnatoSlice**: chuẩn hóa tọa độ RAS+, cắt vùng ảnh, thay header và gốc tọa độ bằng thông số lưới cục bộ, tạo bản xem nhanh, gộp nhãn, đánh lại chỉ số và nén NIfTI. Tạo mặt từ chính mask cùng nghiên cứu, làm mượt, giảm tam giác, nén GLB bằng meshopt. Ảnh chụp ứng dụng, ảnh QA và PNG xuất có chứa các kết quả dẫn xuất này. Không dùng mesh giải phẫu của bên thứ ba.

## Tài liệu và phần mềm

Các bài báo, giáo trình, thuật ngữ và tiêu chuẩn vẫn thuộc tác giả hoặc tổ chức tương ứng. Phần trình bày là diễn giải cho học tập, không sao chép các hình minh họa của bài báo. Thông tin trích dẫn đầy đủ kèm liên kết gốc ở [danh mục nguồn](https://github.com/imnguy06/anatoslice/blob/main/src/data/references.json). Không có quan hệ bảo trợ hay xác nhận lâm sàng của tác giả dữ liệu.

- **Phông chữ**: [Inter](https://github.com/rsms/inter) của The Inter Project Authors và [IBM Plex Mono](https://github.com/IBM/plex) của IBM. SIL Open Font License 1.1, lưu văn bản trong licenses/Inter.txt và licenses/IBM-Plex-Mono.txt.
- **Thư viện**: báo cáo giấy phép các gói thực tế trong bản build được tạo tại third-party.txt. Kèm bản bổ sung từ [NiiVue](https://github.com/niivue/niivue/blob/main/LICENSE), [React Three Fiber](https://github.com/pmndrs/react-three-fiber/blob/master/LICENSE) và [maath](https://github.com/pmndrs/math/blob/main/LICENSE).
- **Thiết kế giao diện**: quy trình rà soát giao diện được điều chỉnh từ [unslop](https://github.com/heydamir/unslop) của Damir Sokolovsky (@heydamir), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Áp dụng cho bố cục workstation, màu, khoảng cách, biểu tượng và trạng thái tương tác. Không dùng ảnh tạo sinh để thay thế ảnh CT.
