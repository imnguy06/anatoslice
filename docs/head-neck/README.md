# AnatoSlice | Đầu, mặt và cổ: báo cáo bốn mốc

Bản kiểm tra ngày 28/12/2026 có **35/35 loại cấu trúc đã chốt**, tương ứng 62 mặt nạ trên năm bộ ảnh. Con số này xác nhận có dữ liệu, không có nghĩa mọi ranh giới đã đúng hoặc mỗi phương thức đều thấy đủ 35 loại. **Chưa công bố.** Cần người xem ít nhất một lát cho từng cấu trúc và kiểm tra nguy cơ tái nhận diện khuôn mặt trước khi phát hành. Chỉ dùng để học, không dùng chẩn đoán.

## Mở bản kiểm tra

1. Giải nén trọn gói chạy thử, đọc `DOC-TRUOC.md`, mở `mo-anatoslice.py` bằng Python 3.8 trở lên. Hoặc [chạy từ mã nguồn](REPRODUCE.md). Không mở trực tiếp tệp HTML. Mã tĩnh chỉ được phục vụ trên máy, không tải phim cá nhân đi.
2. Trong **Giải phẫu**, bấm tên vùng ở góc trên trái. Chọn **Đầu và sọ**, **Mặt, xoang và cổ** hoặc **Cổ và cột sống cổ** cho CT. Chọn **Não** hoặc **Cột sống cổ** có ký hiệu MRI cho cộng hưởng từ. Chọn **X-quang** trong từng CT để xem hình chiếu mô phỏng.
3. Tra [số lát trên màn hình](vi-tri-lat.md) để tìm đúng vị trí mà không phải đổi chỉ số. Mở **Nguồn nhãn và sai số** của cấu trúc, bấm **Mẫu đối chiếu kỹ thuật**, rồi so ảnh có và không có viền. [Bảng 62 mặt nạ](review-matrix.md) dùng tọa độ từ 0; [bảng theo trường](fields.md) ghi tên Việt, Latin, Anh, mã, nguồn và giới hạn.

Nhánh Git cục bộ là `feature/head-face-neck`, tách từ [62ae09c](https://github.com/imnguy06/anatoslice/commit/62ae09ce840ad93955c9a6e32b9db79933c8624d). [GitHub Pages](https://imnguy06.github.io/anatoslice/) và [lượt Actions thành công](https://github.com/imnguy06/anatoslice/actions/runs/52151880567) thuộc bản gốc, không phải bản đang rà soát. Do giữ nguyên lõi, chân trang vẫn hiển thị ngày 27/12/2026. Ngày bổ sung đầu, mặt và cổ là 28/12/2026, giờ Việt Nam.

## Kết quả theo mốc

Các kiểm tra theo mốc chạy trên cùng một bản dựng tĩnh cuối. Bảng ghi số kịch bản đạt trên **từng** chế độ CPU và WebGL 2, không cộng hai lần. Cột `check:refs` dùng một lần kiểm toàn bộ danh mục tích hợp, không phải bốn lần kiểm bốn bản phát hành khác nhau. Xem [kết quả chi tiết](qa/acceptance.json), [166 phép thử](qa/tests.json) và [nguồn mới theo mốc](sources-by-stage.md).

| Mốc | Số loại trên 35 | CPU | WebGL 2 | Tệp PNG mỗi chế độ | check:refs | Giấy phép chính |
| --- | --- | ---: | ---: | ---: | --- | --- |
| CT đầu, mặt và cổ | 24/35, 36 mặt nạ | 3/3 | 3/3 | 12 | Đạt | [CT CC BY 4.0](https://zenodo.org/records/10047292), [trọng số Apache-2.0](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md) |
| MRI não và cổ | 18/35, 26 mặt nạ | 2/2 | 2/2 | 7 | Đạt | [T1 CC0](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [T2 CC BY 4.0](https://zenodo.org/records/15470657), [MNI](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009), [cổ CC BY 4.0](https://zenodo.org/records/22688334) |
| X-quang mô phỏng | 11/35 hiển thị, 10/35 dùng làm đích hỏi | 6/6 | 6/6 | 8 | Đạt | Dẫn xuất [CT CC BY 4.0](https://zenodo.org/records/10047292), không có phim thu nhận mới |
| Học và tự kiểm tra | 35/35 có câu CT hoặc MRI, DRR giới hạn như trên | 4/4 | 4/4 | 19 | Đạt | Mã dự án [MIT](https://opensource.org/license/mit), hình và nhãn giữ quyền của đầu vào |

Mỗi chế độ có 43 ảnh chụp giao diện và 3 PNG xuất thực tế. Gói hồ sơ giữ 92 tệp từ hai lần chạy thành công, gồm cả ảnh điện thoại. Các liên kết sau là phần chọn lọc từ WebGL 2. Xem [điều kiện dùng ảnh và phần mềm](../../CREDITS.md), [thông báo bản quyền](../../NOTICE.md) và [MNI COPYING](../../public/MNI-COPYING.txt).

### CT đầu, mặt và cổ

- **Thao tác**: đối chiếu [cửa sổ não](screens/m1-01-head-brain.png) W/L 80/40 HU với [cửa sổ xương](screens/m1-02-head-bone.png) 2800/600 HU theo [bảng thông số cửa sổ CT](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/). Đây là cài đặt hiển thị, không phải HU bình thường của cấu trúc ([nguyên lý đọc CT đầu](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)). Rê, chọn trên phim, lọc danh sách theo lát và đổi mặt cắt theo mốc trên mô hình.
- **Mốc học**: [xoang hàm trên và ba mốc bề mặt](screens/m1-06-landmarks.png), [vòng C1 và mỏm răng C2](screens/m1-07-c1-c2.png), [khoang thanh quản](screens/m1-07-laryngeal-air.png), [tuyến giáp](screens/m1-09-thyroid.png). Ba điểm bề mặt là góc hàm dưới trái, xương móng và sụn giáp. Đây là điểm trên nhãn, không phải tọa độ khám ngoài da được đo ở bệnh nhân.
- **Dữ liệu**: CT đầu s0152 và CT mặt s1107 từ [TotalSegmentator v2.0.1](https://zenodo.org/records/10047292); CT cổ s0021 giữ nguyên. Mô hình tạo nhãn dùng trọng số [115 và 113](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.5.0-weights) cùng [776](https://github.com/wasserth/TotalSegmentator/releases/tag/v2.3.0-weights), bộ chạy AnatoSlice HN v1, CPU, fold 0, không phải CLI mặc định. Xem [nghiên cứu CT](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [sọ mặt](https://pubmed.ncbi.nlm.nih.gov/41298214/), [hàm răng](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html) và [đầu cổ](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/).
- **Sửa sau đối chiếu**: đường viền sọ của bản thử bị lẫn mảnh quanh cằm. Từ lát cao nhất của nhãn răng trở xuống (Z ≤ 57) chỉ giữ vùng hai mặt nạ sọ cùng nhận diện, sau đó lọc thành phần rời. Bỏ 15.556 voxel thiếu đồng thuận và 37 voxel rời; còn 196.339 voxel sọ. Không chuyển voxel sang hàm dưới. Ảnh CT và ảnh xem trước giữ nguyên từng byte. Xem [biên bản s0152](provenance/head.json); danh sách 15.593 thay đổi ở `evidence/audit/head-removed-voxels.csv` trong gói hồ sơ.
- **Còn thiếu**: cửa sổ não s0152 có nhiễu; phép lọc có thể bỏ sót xương gần cung răng. Hàm trên và cảnh trong chỉ có một phần; tĩnh mạch cảnh trong chỉ giữ một đoạn phải. Tĩnh mạch cảnh trong trái và từng răng riêng lẻ: **chưa có nhãn**. Không dùng mặt nạ cột khí thay cho toàn bộ thành thanh quản. Kiểm tra kỹ [các nhãn mạch 10–12 của s1107](samples/face-ax-2.png), chỉ có 11, 15 và 13 pixel ở lát neo. Xem [nhật ký s1107](provenance/face.json).

### MRI não và cổ

- **Não**: [hạch nền và đồi thị](screens/m2-01-ganglia-thalamus.png), [hai não thất bên](screens/m2-02-ventricles.png) và [so T1/T2](screens/m2-03-t1-t2.png). T1 và nhãn thuộc [CerebrA 2009c](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), T2 là [mẫu trung bình 2009a](https://zenodo.org/records/15470657). Đây không phải hai chuỗi thu trên một người. Mặc định không chuyển nhãn T1 sang T2; đối chiếu chủ động có thể lệch bờ.
- **Cổ**: [thân C2 trên mặt dọc](screens/m2-04-body-c2.png) và [ba bình diện](screens/m2-05-neck-mpr.png) dùng s0417 của [TotalSegmentator MRI v3.0.0](https://zenodo.org/records/22688334), tham khảo [bài báo MRI](https://pubmed.ncbi.nlm.nih.gov/39964271/). Giữ tên **SE 3500-106** theo dữ liệu, không tự nhận là chuỗi T2 hay FLAIR. Nhãn lấy từ chính MRI, phân tách thành phần liên thông, không chép nhãn CT.
- **Độ phân giải**: 13 tâm lát dọc gốc cách nhau 3,6 mm. Dữ liệu hiển thị có 37 vị trí, gồm 24 vị trí nội suy. Ảnh nội suy tuyến tính, nhãn láng giềng gần nhất. So [lát dọc gốc](samples/neck-mr-sag-1.png) với [lát ngang tái tạo](samples/neck-mr-ax-1.png) và [nhật ký s0417](provenance/neck-mr.json). Chỉ sáu thân C2–C7 một phần, tủy và một nhãn gộp năm đĩa.
- **Còn thiếu**: không có cặp CT và MRI đồng đăng ký để so cùng vị trí. Chưa có FLAIR não trong atlas này, nhãn T2 độc lập, toàn bộ thùy trán, đỉnh, thái dương và chẩm thành từng khối, hoặc C1 và cung sau riêng trên MRI cổ. Không tạo thêm từ hình dáng hoặc đối xứng.

### X-quang mô phỏng

- **Hình chiếu**: [sọ thẳng](screens/m3-head-0.png), [sọ nghiêng](screens/m3-head-90.png), [mặt và cổ thẳng](screens/m3-face-0.png), [mặt và cổ nghiêng](screens/m3-face-90.png), [cổ thẳng](screens/m3-cervical-0.png) và [cổ nghiêng](screens/m3-cervical-90.png). Cả sáu hình chiếu được tính từ voxel CT theo hướng tia, không ghép ảnh tĩnh. Tham khảo [nguyên lý DRR](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/) và [phim cột sống](https://pmc.ncbi.nlm.nih.gov/articles/PMC7596402/).
- **Nhãn**: dòng “Mốc chiếu mô phỏng” phân biệt DRR với phim thật. Chỉ bật mốc đã chọn từng góc 0° hoặc 90°; góc tự do không hiện nhãn và không chấm mốc cho góc đó. Chỉ phản hồi đúng khi tia qua mặt nạ đích. Nhiều mặt nạ có thể cùng thuộc một tia. Không suy ra độ sâu hay bên từ một đường viền chồng hình.
- **Giới hạn trường ảnh**: bộ s0021 có ranh giới cắt thẳng ở cổ cao trên hình nghiêng và một dải chuyển độ sáng ở chỗ nối với vai trên hình thẳng. Không dùng các bờ này làm mốc giải phẫu. Đối chiếu thêm C1–C2 ở s1107, không ghép hai ca thành một trường ảnh.
- **Còn thiếu**: không có CT chụp tư thế há miệng thích hợp để tạo hình mỏm răng. Không thêm đo độ ưỡn cổ hoặc khoảng mô mềm trước đốt khi chưa đủ tư thế chuẩn, hiệu chuẩn và giá trị tham chiếu phù hợp. Không đưa dây thần kinh, mạch hay tuyến lên hình chiếu.

| Bộ ảnh | Mốc thẳng 0° | Mốc nghiêng 90° |
| --- | --- | --- |
| Đầu và sọ | Sọ, hàm dưới, hai nhóm xoang | Như thẳng. Ở hai góc của bộ này chỉ hỏi sọ và hàm dưới. |
| Mặt, xoang và cổ | Hàm dưới, xoang hàm trên | Hàm dưới, xoang hàm trên, xương móng, C1–C6 |
| Cổ và cột sống cổ | C3–C5 | C2–C6 |

### Học và tự kiểm tra

- **Dấu hiệu**: mở [đối chiếu CT](screens/m4-01-ct-guide.png), [đối chiếu MRI](screens/m4-02-mri-guide.png) hoặc bảng theo tư thế trên DRR. Năm bộ ảnh có tổng cộng 34 bước, gồm 15 cho lát CT, 11 cho MRI và 8 cho DRR. Trong đó 25 bước là bổ sung, không phải 34 bước mới.
- **Thực hành**: [Hỏi tôi trên CT](screens/m4-head-ask.png), [Tự đọc trên MRI cổ](screens/m4-neck-mr-self.png), [ghi chú DRR](screens/m4-drr-note.png), [kết quả thi DRR](screens/m4-drr-results.png) và [điện thoại 390 px](screens/m4-phone.png). Ghi chú, mũi tên, ẩn đáp án, xuất PNG và tách tiến độ theo tư thế được kiểm thử. Điểm 5/5 CT, 8/8 MRI cổ và 5/5 DRR là kết quả của kịch bản bấm đúng điểm cho trước, không phải độ chính xác y khoa.
- **Giới hạn**: mỗi mã của 62 mặt nạ có câu nhận diện trên lát cắt. DRR có 10 loại làm đích, không hỏi xoang trán. Không có bài chấm nhãn gốc T2 riêng. Chế độ học và chấm CT/MRI dùng mã hiện có; phần thực hành DRR có kho lưu riêng theo bộ ảnh, băm nhãn và góc chụp.

## Danh mục đã chốt

Đếm theo loại, không cộng thêm bên trái, bên phải, ảnh lặp hoặc lớp nội suy. CT và MRI có chung 7 loại là C2–C7 và tủy cổ, nên 24 cộng 18 trừ 7 bằng 35. DRR không làm tăng số loại hay số mặt nạ.

| Nhóm | Số loại | Danh sách |
| --- | ---: | --- |
| Sọ và mặt | 7 | Sọ, hàm dưới, phần hàm trên, xoang trán, xoang hàm trên, cung răng trên, cung răng dưới |
| Não và hệ não thất | 11 | Não gộp, thùy đảo, não thất bên, III, IV, nhân đuôi, nhân bèo sẫm, nhân cầu nhạt, đồi thị, thân não, tiểu não |
| Cột sống, tủy và đĩa đệm | 9 | C1, C2, C3, C4, C5, C6, C7, tủy cổ, đĩa đệm cổ gộp |
| Đường thở, vùng móng, tuyến và mạch | 8 | Xương móng, sụn giáp, cột khí thanh quản, khí quản, tuyến giáp, cảnh chung, cảnh trong, tĩnh mạch cảnh trong phải một phần |

[Danh mục máy đọc](coverage.json) và [bảng đối chiếu 62 mã](review-matrix.md) ghi phạm vi cụ thể của từng trường hợp. Nhãn tự động, **chưa được chuyên gia xác nhận**. Cần đề phòng sai số ở bờ và cấu trúc nhỏ. Dây thần kinh sọ, tuyến yên và ống tai trong: chưa có nhãn, không suy vị trí từ mô lân cận.

## Nguồn, quyền sử dụng và bảo mật

- **Nguồn theo trường**: 460 trường thông tin có dẫn nguồn cho 62 mặt nạ, không phải 460 nghiên cứu. [Bảng bằng chứng](fields.md) có 59 nguồn sử dụng, gồm [42 nguồn mới](sources-by-stage.md), vị trí tra cứu và APA 7. Giữ nguyên toàn bộ 83 bản ghi nguồn cũ. Bản đồ nguồn tách bằng chứng giải phẫu, thông số hiển thị và cách tạo dữ liệu.
- **Định danh**: trong 42 nguồn thêm có 39 PMID khớp PubMed E-utilities, 17 DOI đã tra Crossref. 16 DOI có phản hồi 200. DOI dữ liệu MRI [không có ở Crossref](https://api.crossref.org/works/10.5281/zenodo.22688334) (404), sau đó được [DataCite xác nhận](https://api.datacite.org/dois/10.5281/zenodo.22688334) (200). Không tính trường hợp này là Crossref 200. Lưu [biên nhận](../../src/data/verification.json), [chỉ mục](../qa/online-identifiers.json), [BibTeX](../qa/anatoslice.bib) và [RIS](../qa/anatoslice.ris).
- **[CẦN NGUỒN]**: chi phối thần kinh riêng của thành tĩnh mạch cảnh trong người. [Bài mô học](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187013/) dùng cho vi mạch; [tài liệu giải phẫu](https://www.ncbi.nlm.nih.gov/books/NBK513258/) dùng cho liên quan trong bao cảnh. Không dùng vị trí của dây X để suy ra dây chi phối thành tĩnh mạch. Để trống nhận định này trong app; cờ thiếu nguồn nằm trong bảng bằng chứng.
- **Quyền dùng**: dẫn xuất ảnh không thuộc giấy phép MIT của mã. Xem [CREDITS](../../CREDITS.md) cho tên, phiên bản, cách tải, giấy phép, yêu cầu trích dẫn của từng bộ và trọng số. Trong cấu hình, `origin.method: dataset` là mặt nạ có sẵn trong gói học. Với nhãn sinh thêm, trường `originalMask: false`, tên công cụ, phiên bản, mặt nạ và nhật ký mới phân biệt được với nhãn nguyên bản. Không phát hành trọng số hoặc hồ sơ lâm sàng.
- **Quyền riêng tư**: [quét OCR](../qa/pixels.json) trên 2.726 mặt ảnh và ảnh tĩnh của toàn ứng dụng, 15 cờ, gồm 4 cờ mới: s0152 lát 93, 145, 149 và s1107 lát 69, đếm từ 1. Không thấy chữ nhận dạng ở những khung đã xem kỹ thuật. OCR có thể bỏ sót; bước này không chứng nhận ẩn danh, đặc biệt không loại trừ tái nhận diện qua bề mặt khuôn mặt. Không đưa dữ liệu ra ngoài phạm vi rà soát trước khi kiểm tra thêm.

## So sánh kỹ thuật với bản đã phát hành

| Hạng mục | Mốc gốc | Bản kiểm tra |
| --- | ---: | ---: |
| Atlas / ca bệnh học | 5 / 8 | 8 / 8 |
| Nhãn theo bộ ảnh / câu nhận diện | 168 / 168 | 200 / 200 |
| Bước đọc giải phẫu / mặt cắt / mốc bề mặt | 35 / 20 / 3 | 60 / 36 / 6 |
| Test đạt / tổng | 132/132 | 166/166, 14 tệp |
| check:refs: nguồn / mục | 83 / 412 | 125 / 504, không trùng hoặc mồ côi |
| Dung lượng bản tĩnh | 137.105.556 byte | 151.414.736 byte, tăng 14.309.180 byte |
| Tệp cốt lõi / tải theo nhu cầu | 44 / 67 | 44 / 82 |

- **Giữ nguyên**: thuật toán dựng ảnh, cắt lát, chiếu tia, học và chấm CT/MRI, `check:refs`, 69 mục ngực, dữ liệu ảnh và mặt nạ cũ. So [39 cặp ảnh, lớp phủ và PNG](qa/baseline-pixels.json) ở 15 điểm kiểm CPU: 0 pixel khác nhau trong các cặp đã xét. Không khẳng định mọi màn hình đều giống hệt.
- **Thay đổi**: 32 bản ghi nhãn mới. Bổ sung mô tả và nguồn vào 18 mục não, 12 mục cổ, giữ nguyên văn cũ trong cả hai ngôn ngữ. Với 30 câu cũ chỉ nối thêm ID nguồn, không thay lựa chọn hoặc đáp án. Thêm bộ lọc theo góc, ghi chú và bài tập DRR trong phạm vi đã cho phép. Không có phần nhận xét giảng viên.
- **Đã chạy**: lint, test, `npm run check:refs`, kiểm đồng bộ tài liệu, build, so `404.html` với `index.html`, kiểm PWA và giấy phép. Bản dựng còn cảnh báo tệp JavaScript dựng ảnh lớn. [Trang gốc và 128 tệp](qa/http.json) đều HTTP 200, nội dung trùng bản dựng tại máy. Không dùng kết quả này để xác nhận Pages của nhánh chưa công bố.
- **Hồi quy**: 200/200 điểm chọn khớp voxel và tên trong trình duyệt. Bộ kiểm tra atlas đạt 14/14, bệnh học đạt 13/13 trên 8 ca, kiểm tra tự động khả năng tiếp cận qua 34 trạng thái và 9 thao tác bàn phím. Không thấy lỗi HTTP, tải lên hoặc yêu cầu ngoài ứng dụng trong bài thử khói. Không thay thế kiểm thử với thiết bị trợ năng thật.

### Lưới 3D và mặt nạ

Đo trên đỉnh và tâm tam giác sau khi giải nén GLB, theo khoảng cách đến biên nội suy của mặt nạ cùng lưới RAS+. Chỉ số này kiểm tra khớp hình học, **không phải sai số giải phẫu so với người bệnh**. Các mô hình bổ sung đều dưới 5 MB.

| Gói | Lưới hiển thị X × Y × Z | GLB, byte | Điểm kiểm | P95 / lớn nhất, mm |
| --- | --- | ---: | ---: | ---: |
| [Đầu](../qa/head.json) | 125 × 157 × 165 | 724.476 | 168.387 | 0,3048 / 0,6854 |
| [Mặt và xoang](../qa/face.json) | 129 × 143 × 155 | 373.572 | 77.875 | 0,3273 / 0,7228 |
| [MRI cổ](../qa/neck-mr.json) | 37 × 217 × 241 | 198.816 | 42.969 | 0,2697 / 0,3684 |

### Độ trễ kéo và cuộn

[Lượt đo cuối](qa/bench.json) dùng Chromium 159.0.8154.6, CPU và Canvas 2D, 1366 × 768. Mỗi cấu hình có 80 lần cuộn và 80 lần kéo sau khởi động. Đo từ sự kiện đến khi ảnh, thanh trượt và mô hình đồng bộ, rồi đợi nhịp vẽ tiếp theo. Mỗi ô p95 lần lượt là **cuộn / kéo**, đơn vị ms. T2 không có nhãn gốc nên không thử bật đường dẫn nhãn.

| Bộ ảnh | P95 thông thường | P95 có đường dẫn nhãn | Lớn nhất hai cấu hình | Số lần từ 50 ms |
| --- | ---: | ---: | ---: | ---: |
| CT đầu | 17,9 / 21,5 | 22,7 / 32,7 | 38,8 | 0 |
| CT mặt và xoang | 18,2 / 26,4 | 21,4 / 17,1 | 33,3 | 0 |
| CT cổ | 21,5 / 16,9 | 17,7 / 32,5 | 56,9 | 1 |
| MRI não T1 | 19,5 / 23,2 | 17,7 / 27,5 | 49,3 | 0 |
| MRI não T2 | 19,0 / 24,2 | Không áp dụng | 33,1 | 0 |
| MRI cổ SE | 19,1 / 23,1 | 24,9 / 22,1 | 43,5 | 0 |

Cả 1.760 thao tác thay đúng một vị trí. Thời gian đến khi ảnh và mô hình đồng bộ (`commitMs`) cao nhất 41,9 ms. Tính cả nhịp vẽ tiếp theo, 1.759 lần dưới 50 ms và p95 cao nhất 32,7 ms. **Không đạt nếu yêu cầu mọi lần đều dưới 50 ms:** một lần cuộn CT cổ mất 56,9 ms. SwiftShader chỉ dùng kiểm tra chức năng WebGL 2; chưa đo GPU vật lý, thời gian quét màn hình hay độ trễ xoay DRR.

## Điều kiện trước khi đưa lên Pages

1. Có người đối chiếu ít nhất một lát cho mỗi cấu trúc. Nên rà toàn bộ 62 mã trong [bảng tra số lát](vi-tri-lat.md), ưu tiên hàm trên, ranh giới sọ, mạch cổ nhỏ, C1–C2 và phần thân đốt trên MRI. Trong 98 cặp ảnh của 14 tấm có 62 cặp ngang của danh mục này, 8 cặp dọc gốc MRI cổ và 28 cặp của các nhãn cũ nằm ngoài danh mục. [Nhật ký hiện tại](review.json) chỉ là rà soát kỹ thuật bằng AI.
2. Xác nhận phạm vi sử dụng lại, nguy cơ nhận diện khuôn mặt và cách trình bày các nhãn từng phần. Nếu không đủ căn cứ, loại gói bị ảnh hưởng thay vì tự vẽ hoặc suy thêm.
3. Nếu có thay đổi, chạy lại [quy trình kiểm tra](REPRODUCE.md). Chỉ khi đã được duyệt mới đưa nhánh lên kho công khai và thực hiện phát hành qua GitHub Pages. Khi đó phải kiểm tra lại workflow và các URL công khai của đúng phiên bản.
