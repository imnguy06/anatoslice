# AnatoSlice | Đầu, mặt và cổ: đối chiếu từng trường

Danh mục gồm **35 loại cấu trúc, 62 mặt nạ** thuộc năm bộ ảnh. Mỗi dòng ghi rõ phạm vi nhãn trong gói, không lấy một mặt nạ của ca này để suy vị trí ở ca khác. CT có 24 loại, MRI có 18; 7 loại cùng xuất hiện trên hai phương thức. Hai bên và những lần lặp giữa các ca không tăng số loại.

Chỉ dùng để học, không dùng chẩn đoán. Tất cả 62 mục có trạng thái kiểm tra tự động trong AnatoSlice, **chưa được chuyên gia xác nhận**. Việc hiệu chỉnh atlas gốc, nếu có, không phải bước xác nhận bản đóng gói. Các bờ nhỏ có thể lệch; không suy vị trí dây thần kinh sọ, tuyến yên hoặc ống tai trong.

## Cách tra

- **Mã**: dataset:labelId. Màu là màu hiển thị. Cột chuỗi có nhãn liệt kê phương thức mà gói thực sự cung cấp mặt nạ. Có mô tả CT hoặc MRI không có nghĩa là có mặt nạ cho cả hai.
- **Vị trí**: X/Y/Z cục bộ, đếm từ 0 theo RAS+. Khi giao diện đánh số từ 1, cộng 1. Bảng [lát đối chiếu](review-matrix.md) dẫn đến từng cặp ảnh gốc và đường viền.
- **Bằng chứng**: mỗi mã nguồn trỏ thẳng đến giấy tờ, bài nghiên cứu hoặc bộ dữ liệu. Tra cuối tệp theo mã để xem APA, mục/hình/bảng thực tế và biên nhận kiểm tra định danh. Cửa sổ W/L là cài đặt hiển thị, không phải trị số HU bình thường của một cơ quan.
- **Phạm vi**: phân biệt mạch vùng với mạch từng mô, liên quan với chi phối, bó dẫn truyền với dây ngoại biên. Không suy chi phối của xương từ chi phối của khớp, hoặc của sụn từ cơ kế cận.

## Chưa có hoặc không áp dụng

- **Chưa có nhãn**: tĩnh mạch cảnh trong trái, từng răng, các thùy đại não nguyên khối ngoài thùy đảo, dây thần kinh sọ, tuyến yên, ống tai trong; C1 và cung sau riêng trên MRI cổ. Nhãn khí không phải nhãn toàn bộ thành thanh quản.
- **[CẦN NGUỒN]**: chi phối thần kinh riêng của thành tĩnh mạch cảnh trong người. Không điền trường này bằng đường đi của dây X hay kết quả trên động vật. Chỉ giữ trường liên quan và bằng chứng về vi mạch thành mạch.
- **Không áp dụng**: chi phối ngoại biên của lòng não thất hoặc cột khí. Dữ liệu đi kèm nói về đám rối mạch mạc, vùng hoặc mô xung quanh, không gán mạch hay dây thần kinh cho dịch và khí.
- **Không có cặp đồng đăng ký**: không so CT và MRI như cùng một người. T1 2009c và T2 2009a là hai mẫu trung bình khác nhau. Không dùng T2 làm bằng chứng của một mặt nạ gốc T2.

## Sọ và mặt (7)

### Xương sọ / Bones of the skull

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| head:1 | Xương sọ / Ossa cranii / Bones of the skull | CT | #d6c7ad | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Sọ tạo khung xương bảo vệ não ([hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/)).
- **Liên quan**: Vùng thái dương có điểm tiếp giáp giữa xương trán, đỉnh, thái dương và bướm ([hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Hệ cảnh ngoài là nguồn chính cho xương sọ và màng não ([hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/)).
- **Thần kinh, theo phạm vi nêu**: Cảm giác nông vùng sọ: các nhánh dây V ở phía trước, các dây chẩm ở phía sau ([hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/)).
- **Bẫy khi đọc**: Nhãn gộp có cả xương mặt. Không suy ra đường khớp hoặc ranh giới của từng xương từ màu nhãn ([ts2](https://zenodo.org/records/10047292), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/)).
- **Phương pháp**: Gói HN v1 chỉ giữ vùng hai mặt nạ sọ cùng nhận diện từ mức trên cùng của nhãn răng trở xuống. Có thể thiếu xương sát cung răng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

### Xương hàm dưới / Mandible

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| head:3 | Xương hàm dưới / Mandibula / Mandible | CT | #e6bd8f | tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |
| face:1 | Xương hàm dưới / Mandibula / Mandible | CT | #e6bd8f | tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Thân xương hàm dưới có hình chữ U ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/)).
- **Liên quan**: Góc hàm nằm ở chỗ thân tiếp nối ngành hàm ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Động mạch huyệt răng dưới góp phần cấp máu cho ngành hàm ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/)).
- **Thần kinh, theo phạm vi nêu**: Thần kinh huyệt răng dưới đi vào lỗ hàm dưới và chạy trong ống hàm dưới ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/)).
- **Bẫy khi đọc**: Xương chồng hình trên phim chiếu. Kiểm tra lại góc và ngành hàm trên CT, nhất là gần vùng nhiễu răng ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/), [ts2](https://zenodo.org/records/10047292)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

### Xương hàm trên / Maxilla

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:2 | Xương hàm trên · một phần / Maxilla / Maxilla · partial | CT | #dbb6a6 | Một phần · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Hai xương hàm trên hợp ở đường giữa của tầng mặt giữa ([hn-maxilla](https://www.ncbi.nlm.nih.gov/books/NBK538527/)).
- **Liên quan**: Phía trên tiếp khớp xương trán, phía ngoài tiếp khớp xương gò má ([hn-maxilla](https://www.ncbi.nlm.nih.gov/books/NBK538527/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Nguồn chính là các nhánh của động mạch hàm ([hn-maxilla](https://www.ncbi.nlm.nih.gov/books/NBK538527/)).
- **Thần kinh, theo phạm vi nêu**: Các nhánh dưới ổ mắt và huyệt răng trên dẫn truyền cảm giác ([hn-maxilla](https://www.ncbi.nlm.nih.gov/books/NBK538527/)).
- **Bẫy khi đọc**: Chỉ giữ phần ba mặt nạ cùng nhận diện, chủ yếu vùng mang răng. Mô hình CBCT áp dụng trên CT này không xác định toàn bộ xương ([ts2](https://zenodo.org/records/10047292), [hn-cbct](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/), [hn-cbct](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html)).

### Xoang trán / Frontal sinus

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| head:5 | Xoang trán / Sinus frontalis / Frontal sinus | CT | #6bb9b4 | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |
| face:6 | Xoang trán / Sinus frontalis / Frontal sinus | CT | #6bb9b4 | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Khoang khí nằm trong xương trán, trên ổ mắt ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Liên quan**: Đường dẫn lưu hướng xuống ngách trán ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): tìm lòng chứa khí tối và theo thành xương sáng trên các lát liên tiếp ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **MRI, tín hiệu**: Khí trong xoang mất tín hiệu trên cả T1 và T2 ([hn-sinus-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/)).
- **Cấp máu hoặc dinh dưỡng**: Động mạch trên ổ mắt và trên ròng rọc ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Thần kinh, theo phạm vi nêu**: Thần kinh trên ổ mắt và trên ròng rọc, thuộc V1 ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Bẫy khi đọc**: Hình dạng và kích thước có thể khác nhau. Mặt nạ gộp hai bên, không phải toàn bộ xương trán ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [ts2](https://zenodo.org/records/10047292)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

### Xoang hàm trên / Maxillary sinus

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| head:4 | Xoang hàm trên / Sinus maxillaris / Maxillary sinus | CT | #78aeca | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |
| face:5 | Xoang hàm trên / Sinus maxillaris / Maxillary sinus | CT | #78aeca | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Xoang nằm trong xương hàm trên, ở dưới ổ mắt ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Liên quan**: Trần xoang là sàn ổ mắt. Thành trong ngăn xoang với hốc mũi ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): tìm lòng chứa khí tối và theo thành xương sáng trên các lát liên tiếp ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **MRI, tín hiệu**: Khí trong xoang mất tín hiệu trên cả T1 và T2 ([hn-sinus-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh dưới ổ mắt và huyệt răng trên sau của động mạch hàm tham gia cấp máu ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Thần kinh, theo phạm vi nêu**: Các nhánh huyệt răng trên và dưới ổ mắt thuộc V2 ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/)).
- **Bẫy khi đọc**: Phân biệt thành xương với khí trong xoang: cả hai có thể tối trên MRI. Nhãn gộp hai bên ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [hn-sinus-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

### Cung răng trên / Maxillary dental arch

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:4 | Cung răng trên / Arcus dentalis maxillaris / Maxillary dental arch | CT | #f8ecd2 | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Hàng răng nằm trong xương hàm trên ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Liên quan**: Thân răng nhô vào khoang miệng, chân răng nằm trong ổ răng ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): theo các cấu trúc khoáng hóa sáng dọc cung răng ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-cbct](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html)).
- **MRI, tín hiệu**: T1/T2 thông thường khó tách men và ngà vì tín hiệu rất ngắn. Không dùng độ tối để chia từng răng ([hn-dental](https://pmc.ncbi.nlm.nih.gov/articles/PMC3146019/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh của động mạch hàm cấp máu cho răng ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Thần kinh, theo phạm vi nêu**: Các thần kinh huyệt răng trên thuộc nhánh hàm trên V2 ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Bẫy khi đọc**: Mặt nạ gộp theo cung. Không đếm răng hoặc định danh từng chân răng từ đường viền này ([hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

### Cung răng dưới / Mandibular dental arch

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:3 | Cung răng dưới / Arcus dentalis mandibularis / Mandibular dental arch | CT | #ecddbc | Gộp · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Hàng răng nằm trong xương hàm dưới ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Liên quan**: Thân răng nhô vào khoang miệng, chân răng nằm trong ổ răng ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): theo các cấu trúc khoáng hóa sáng dọc cung răng ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-cbct](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html)).
- **MRI, tín hiệu**: T1/T2 thông thường khó tách men và ngà vì tín hiệu rất ngắn. Không dùng độ tối để chia từng răng ([hn-dental](https://pmc.ncbi.nlm.nih.gov/articles/PMC3146019/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh của động mạch hàm cấp máu cho răng ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Thần kinh, theo phạm vi nêu**: Thần kinh huyệt răng dưới thuộc nhánh hàm dưới V3 ([hn-teeth](https://www.ncbi.nlm.nih.gov/books/NBK557543/)).
- **Bẫy khi đọc**: Mặt nạ gộp theo cung. Không đếm răng hoặc định danh từng chân răng từ đường viền này ([hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/)).

## Não và hệ não thất (11)

### Não / Brain

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| head:2 | Não / Encephalon / Brain | CT | #cb9e98 | Gộp · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Não gồm đại não, tiểu não và thân não ([hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/)).
- **Liên quan**: Khe dọc ngăn hai bán cầu đại não. Thể chai nối hai bán cầu ([hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Động mạch cảnh trong và động mạch đốt sống là hai đường cấp máu chính ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).
- **Bẫy khi đọc**: CT này chỉ có nhãn não gộp, có thể gồm cả khoang dịch bên trong. Không suy ra từng nhân, dây thần kinh sọ, tuyến yên hay ống tai trong ([ts2](https://zenodo.org/records/10047292), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **Đường dẫn truyền**: Các bó hướng tâm và ly tâm đi qua thân não ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).

### Thùy đảo / Insula

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:27 | Thùy đảo phải / Insula dextra / Right insula | MRI T1 | #a7797e | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:28 | Thùy đảo trái / Insula sinistra / Left insula | MRI T1 | #a7797e | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Thùy đảo nằm sâu trong rãnh bên ([hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/)).
- **Liên quan**: Phần nắp của vỏ não che thùy đảo ([hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Chủ yếu các nhánh xuyên ngắn của động mạch não giữa, thường từ M2 ([hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/)).
- **Bẫy khi đọc**: Không gộp phần vỏ não phủ phía ngoài vào nhãn thùy đảo ([hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/), [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/)).
- **Đường dẫn truyền**: Thùy đảo có liên hệ với vỏ não, hệ viền và hạch nền ([hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/)).

### Não thất bên / Lateral ventricle

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:13 | Não thất bên phải / Ventriculus lateralis dexter / Right lateral ventricle | MRI T1 | #8da9be | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:14 | Não thất bên trái / Ventriculus lateralis sinister / Left lateral ventricle | MRI T1 | #8da9be | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Mỗi bán cầu có một não thất bên ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Liên quan**: Thông với não thất III qua lỗ gian não thất ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): theo khoang dịch giảm đậm độ so với nhu mô ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Dịch não tủy thường tối trên T1, sáng trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Đám rối mạch mạc: động mạch mạch mạc trước và sau ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Bẫy khi đọc**: Theo từng sừng qua nhiều lát, không xem chúng là những não thất riêng ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).

### Não thất III / Third ventricle

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:15 | Não thất III / Ventriculus tertius / Third ventricle | MRI T1 | #8da9be | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Khoang dịch ở đường giữa ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Liên quan**: Nằm giữa hai đồi thị và một phần vùng dưới đồi ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): theo khoang dịch giảm đậm độ so với nhu mô ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Dịch não tủy thường tối trên T1, sáng trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Đám rối mạch mạc: các động mạch mạch mạc sau ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Bẫy khi đọc**: Lòng có thể chỉ là một khe mảnh. Kiểm tra lát kế cận trước khi xác định bờ ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).

### Não thất IV / Fourth ventricle

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:16 | Não thất IV / Ventriculus quartus / Fourth ventricle | MRI T1 | #8da9be | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Khoang dịch ở hố sọ sau ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Liên quan**: Nằm giữa thân não ở trước và tiểu não ở sau ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): theo khoang dịch giảm đậm độ so với nhu mô ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Dịch não tủy thường tối trên T1, sáng trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Đám rối mạch mạc: động mạch tiểu não trước dưới và sau dưới ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Bẫy khi đọc**: Xem thêm mặt dọc để không lẫn khoang dịch với mô tiểu não phía sau ([hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).

### Nhân đuôi / Caudate nucleus

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:3 | Nhân đuôi phải / Nucleus caudatus dexter / Right caudate nucleus | MRI T1 | #c28679 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:4 | Nhân đuôi trái / Nucleus caudatus sinister / Left caudate nucleus | MRI T1 | #c28679 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Nhân có dạng chữ C ở sâu trong bán cầu ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Liên quan**: Nằm phía ngoài não thất bên ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).
- **Bẫy khi đọc**: Tìm trụ trước bao trong giữa nhân đuôi và nhân bèo sẫm ([deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Đường dẫn truyền**: Nhân đuôi nhận sợi dopamin từ phần đặc chất đen ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).

### Nhân bèo sẫm / Putamen

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:5 | Nhân bèo sẫm phải / Putamen dextrum / Right putamen | MRI T1 | #bf7774 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:6 | Nhân bèo sẫm trái / Putamen sinistrum / Left putamen | MRI T1 | #bf7774 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Phần ngoài của nhân bèo ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Liên quan**: Nhân cầu nhạt nằm phía trong ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).
- **Bẫy khi đọc**: Không gộp cả nhân bèo vào đường viền nhân bèo sẫm ([deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Đường dẫn truyền**: Nhân bèo sẫm nhận sợi dopamin từ phần đặc chất đen ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).

### Nhân cầu nhạt / Globus pallidus

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:7 | Nhân cầu nhạt phải / Globus pallidus dexter / Right globus pallidus | MRI T1 | #ddaf8f | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:8 | Nhân cầu nhạt trái / Globus pallidus sinister / Left globus pallidus | MRI T1 | #ddaf8f | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Phần trong của nhân bèo ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Liên quan**: Nằm giữa nhân bèo sẫm và trụ sau bao trong ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với nhân bèo sẫm, cầu nhạt thường tối hơn trên T2 và tương đối sáng trên T1 ([deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Cấp máu hoặc dinh dưỡng**: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).
- **Bẫy khi đọc**: Tín hiệu T2 thấp hơn nhân bèo sẫm không tự nó xác định tổn thương ([deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/)).
- **Đường dẫn truyền**: Phần trong cầu nhạt có đường chiếu ức chế đến đồi thị ([hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/)).

### Đồi thị / Thalamus

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:1 | Đồi thị phải / Thalamus dexter / Right thalamus | MRI T1 | #cca581 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:2 | Đồi thị trái / Thalamus sinister / Left thalamus | MRI T1 | #cca581 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Hai khối chất xám nằm ở gian não ([hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/)).
- **Liên quan**: Mặt trong tạo phần bên của não thất III ([hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh từ động mạch não sau và động mạch thông sau tham gia cấp máu ([hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/)).
- **Bẫy khi đọc**: Định vị bằng não thất III và bao trong, không chỉ bằng màu trên mô hình ([deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/)).
- **Đường dẫn truyền**: Sợi đồi thị vỏ não chuyển thông tin chọn lọc đến vỏ đại não ([hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/)).

### Thân não / Brainstem

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:17 | Thân não / Truncus encephali / Brainstem | MRI T1 | #d1a689 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Từ trên xuống: trung não, cầu não, hành não ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).
- **Liên quan**: Hành não tiếp nối với tủy sống ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Ở mặt dọc, so bờ sau cầu não với dịch não thất IV tối trên T1, sáng trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/)).
- **Cấp máu hoặc dinh dưỡng**: Cầu não nhận phần lớn máu từ các nhánh động mạch nền. Hành não còn nhận các nhánh đốt sống ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).
- **Bẫy khi đọc**: Nhãn gộp không xác định riêng nhân hay đường đi của các dây thần kinh sọ ([cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).
- **Đường dẫn truyền**: Bó vỏ tủy là một đường vận động đi qua thân não ([hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/)).

### Tiểu não / Cerebellum

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| brain:18 | Chất xám tiểu não / Substantia grisea cerebelli / Cerebellar gray matter | MRI T1 | #bd8e81 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:19 | Chất trắng tiểu não / Substantia alba cerebelli / Cerebellar white matter | MRI T1 | #e1c6ab | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |
| brain:20 | Thùy giun tiểu não / Vermis cerebelli / Cerebellar vermis | MRI T1 | #c89d86 | [cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/) |

- **Vị trí**: Nằm trong hố sọ sau ([hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/)).
- **Liên quan**: Phía sau não thất IV, cầu não và hành não ([hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/)).
- **CT, cửa sổ W/L (HU)**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức ([hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2 ([mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Ba nguồn chính: động mạch tiểu não trên, trước dưới và sau dưới ([hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/)).
- **Bẫy khi đọc**: Chất xám, chất trắng và thùy giun là các nhãn riêng ở đây. Không suy ra từng nhân sâu ([cerebra](https://doi.gin.g-node.org/10.12751/g-node.be5e62/), [cerebra-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/)).
- **Đường dẫn truyền**: Sợi rêu và sợi leo là hai đường vào chính của vỏ tiểu não ([hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/)).

## Cột sống, tủy và đĩa đệm cổ (9)

### Đốt đội C1 / Atlas C1

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:13 | Đốt đội C1 / Atlas / Atlas C1 | CT | #e7d4b5 | [ts2](https://zenodo.org/records/10047292) |
| cervical:1 | Đốt sống C1 / Vertebra cervicalis C1 / Cervical vertebra C1 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: C1 là đốt đội, nằm ngay dưới nền sọ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Vòng C1 không có thân đốt. Cung trước liên quan mỏm răng C2 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Vùng khớp đội trục: các nhánh động mạch cổ sâu, chẩm và đốt sống. Đây không phải bản đồ riêng cung C1 ([hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/)).
- **Thần kinh, theo phạm vi nêu**: Khớp đội trục chủ yếu nhận các nhánh thần kinh sống C2 ([hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/)).
- **Bẫy khi đọc**: Không tìm thân đốt tại C1. Đối chiếu vòng C1 với mỏm răng C2 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt trục C2 / Axis C2

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:14 | Đốt trục C2 / Axis / Axis C2 | CT | #cfb28e | [ts2](https://zenodo.org/records/10047292) |
| cervical:2 | Đốt sống C2 / Vertebra cervicalis C2 / Cervical vertebra C2 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:1 | Thân C2 · một phần / Axis / C2 body · partial | MRI SE 3500-106 | #cfb28e | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C2 là đốt trục, nằm ngay dưới C1 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Mỏm răng hướng lên trong vòng C1 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Khớp đội trục chủ yếu nhận các nhánh thần kinh sống C2 ([hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/)).
- **Bẫy khi đọc**: Không gán mỏm răng cho C1 chỉ vì hai cấu trúc cùng xuất hiện trên lát ngang ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:1)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:1)**: Mặt nạ thân C2 gồm cả một phần mỏm răng, không gồm đủ cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt sống C3 / Cervical vertebra C3

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:15 | Đốt sống C3 / Vertebra cervicalis C3 / Cervical vertebra C3 | CT | #ddccaf | [ts2](https://zenodo.org/records/10047292) |
| cervical:3 | Đốt sống C3 / Vertebra cervicalis C3 / Cervical vertebra C3 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:2 | Thân C3 · một phần / Vertebra cervicalis C3 / C3 body · partial | MRI SE 3500-106 | #ddccaf | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C3 thuộc đoạn cột sống cổ dưới, ngay dưới C2 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Thân đốt ở trước, cung ở sau. Đốt kế dưới là C4 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Phần sau cột sống cổ nhận các nhánh trong của nhánh sau thần kinh sống ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Bẫy khi đọc**: Đếm từ C2 trên mặt dọc trước khi đối chiếu ngang. Không định tầng từ một đốt đơn lẻ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:2)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:2)**: Mặt nạ chỉ đánh dấu vùng thân, không gồm cả cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt sống C4 / Cervical vertebra C4

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:16 | Đốt sống C4 / Vertebra cervicalis C4 / Cervical vertebra C4 | CT | #cdb99e | [ts2](https://zenodo.org/records/10047292) |
| cervical:4 | Đốt sống C4 / Vertebra cervicalis C4 / Cervical vertebra C4 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:3 | Thân C4 · một phần / Vertebra cervicalis C4 / C4 body · partial | MRI SE 3500-106 | #cdb99e | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C4 thuộc đoạn cột sống cổ dưới, ngay dưới C3 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Thân đốt ở trước, cung ở sau. Đốt kế dưới là C5 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Phần sau cột sống cổ nhận các nhánh trong của nhánh sau thần kinh sống ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Bẫy khi đọc**: Đếm từ C2 trên mặt dọc trước khi đối chiếu ngang. Không định tầng từ một đốt đơn lẻ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:3)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:3)**: Mặt nạ chỉ đánh dấu vùng thân, không gồm cả cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt sống C5 / Cervical vertebra C5

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:17 | Đốt sống C5 / Vertebra cervicalis C5 / Cervical vertebra C5 | CT | #e1cba8 | [ts2](https://zenodo.org/records/10047292) |
| cervical:5 | Đốt sống C5 / Vertebra cervicalis C5 / Cervical vertebra C5 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:4 | Thân C5 · một phần / Vertebra cervicalis C5 / C5 body · partial | MRI SE 3500-106 | #e1cba8 | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C5 thuộc đoạn cột sống cổ dưới, ngay dưới C4 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Thân đốt ở trước, cung ở sau. Đốt kế dưới là C6 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Phần sau cột sống cổ nhận các nhánh trong của nhánh sau thần kinh sống ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Bẫy khi đọc**: Đếm từ C2 trên mặt dọc trước khi đối chiếu ngang. Không định tầng từ một đốt đơn lẻ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:4)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:4)**: Mặt nạ chỉ đánh dấu vùng thân, không gồm cả cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt sống C6 / Cervical vertebra C6

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:18 | Đốt sống C6 / Vertebra cervicalis C6 / Cervical vertebra C6 | CT | #cebc9f | [ts2](https://zenodo.org/records/10047292) |
| cervical:6 | Đốt sống C6 / Vertebra cervicalis C6 / Cervical vertebra C6 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:5 | Thân C6 · một phần / Vertebra cervicalis C6 / C6 body · partial | MRI SE 3500-106 | #cebc9f | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C6 thuộc đoạn cột sống cổ dưới, ngay dưới C5 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Thân đốt ở trước, cung ở sau. Đốt kế dưới là C7 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Phần sau cột sống cổ nhận các nhánh trong của nhánh sau thần kinh sống ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Bẫy khi đọc**: Đếm từ C2 trên mặt dọc trước khi đối chiếu ngang. Không định tầng từ một đốt đơn lẻ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:5)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:5)**: Mặt nạ chỉ đánh dấu vùng thân, không gồm cả cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Đốt sống C7 / Cervical vertebra C7

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:19 | Đốt sống C7 / Vertebra cervicalis C7 / Cervical vertebra C7 | CT | #ddc7a7 | [ts2](https://zenodo.org/records/10047292) |
| cervical:7 | Đốt sống C7 / Vertebra cervicalis C7 / Cervical vertebra C7 | CT | #d5c7ae | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:6 | Thân C7 · một phần / Vertebra cervicalis C7 / C7 body · partial | MRI SE 3500-106 | #ddc7a7 | Một phần · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: C7 thuộc đoạn cột sống cổ dưới, ngay dưới C6 ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Liên quan**: Mỏm gai thường dài và không chẻ đôi ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Thần kinh, theo phạm vi nêu**: Phần sau cột sống cổ nhận các nhánh trong của nhánh sau thần kinh sống ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Bẫy khi đọc**: Đếm từ C2 trên mặt dọc trước khi đối chiếu ngang. Không định tầng từ một đốt đơn lẻ ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).
- **Lấy mẫu MRI (neck-mr:6)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).
- **Phạm vi mặt nạ (neck-mr:6)**: Mặt nạ chỉ đánh dấu vùng thân, không gồm cả cung sau ([hn-mri](https://zenodo.org/records/22688334), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/)).

### Tủy sống cổ / Cervical spinal cord

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| cervical:8 | Tủy sống / Medulla spinalis / Spinal cord | CT | #dcbd76 | [ts2](https://zenodo.org/records/10047292) |
| neck-mr:7 | Tủy sống cổ / Medulla spinalis / Cervical spinal cord | MRI SE 3500-106 | #e4b96f | [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: Tủy sống nằm trong ống sống ([hn-cord](https://www.ncbi.nlm.nih.gov/books/NBK559056/)).
- **Liên quan**: Các màng tủy bao quanh tủy ([hn-cord](https://www.ncbi.nlm.nih.gov/books/NBK559056/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): dùng ống sống để định hướng. Nhãn CT không chứng minh ranh giới mô tủy ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Dịch não tủy thường tối trên T1, sáng trên T2. Trên lát dọc của mẫu MRI cổ s0417, dịch sáng hơn tủy sống ([hn-spine-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7960240/), [hn-disc-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7410772/), [hn-mri](https://zenodo.org/records/22688334), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Một động mạch tủy trước và hai động mạch tủy sau chạy dọc tủy ([hn-cord](https://www.ncbi.nlm.nih.gov/books/NBK559056/)).
- **Bẫy khi đọc**: Dòng dịch não tủy có thể gây nhiễu. Ưu tiên kiểm tra lát dọc gốc hơn hình tái tạo qua bề dày lát ([hn-spine-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7960240/), [hn-mri](https://zenodo.org/records/22688334)).
- **Đường dẫn truyền**: Các bó sợi đi lên và đi xuống trong chất trắng tủy sống ([hn-cord](https://www.ncbi.nlm.nih.gov/books/NBK559056/)).
- **Lấy mẫu MRI (neck-mr:7)**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).

### Đĩa đệm cổ / Cervical intervertebral discs

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| neck-mr:8 | Đĩa đệm C2–C3 đến C6–C7 / Discus intervertebralis / Discs C2–C3 through C6–C7 | MRI SE 3500-106 | #8cb8c2 | Gộp · [hn-mri](https://zenodo.org/records/22688334) |

- **Vị trí**: Đĩa đệm nằm giữa các thân đốt liền kề ([hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **Liên quan**: Vòng sợi bao quanh nhân nhầy. Không có đĩa đệm giữa C1 và C2 ([hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): định vị khe giữa hai thân đốt. Không có nhãn đĩa riêng trên CT này ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **MRI, tín hiệu**: Trên T1 không xóa mỡ, đĩa thường tối hơn tủy mỡ bình thường của thân đốt. Trên chuỗi nhạy dịch, đĩa đủ nước sáng hơn tủy mỡ. Tín hiệu T2 thay đổi theo độ ngậm nước ([hn-disc-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7410772/), [hn-mri](https://zenodo.org/records/22688334), [hn-marrow](https://www.ajronline.org/doi/10.2214/AJR.09.4134)).
- **Cấp máu hoặc dinh dưỡng**: Trung tâm vô mạch nhận chất dinh dưỡng bằng khuếch tán ([hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **Thần kinh, theo phạm vi nêu**: Thần kinh xoang đốt sống chi phối phần sau đĩa ([hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **Bẫy khi đọc**: Một nhãn gộp năm khoang C2–C3 đến C6–C7. Không tách riêng nhân nhầy ([hn-mri](https://zenodo.org/records/22688334), [hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/)).
- **Lấy mẫu MRI**: Chỉ 13 lát dọc gốc. Hai vị trí xen giữa mỗi cặp là nội suy ([hn-mri](https://zenodo.org/records/22688334), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/)).

## Đường thở, vùng móng, tuyến và mạch cổ (8)

### Xương móng / Hyoid bone

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:8 | Xương móng / Os hyoideum / Hyoid bone | CT | #e5d7ad | tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Xương móng nằm ở phần trước cổ, phía trên sụn giáp ([hn-hyoid](https://www.ncbi.nlm.nih.gov/books/NBK539726/)).
- **Liên quan**: Không tiếp khớp trực tiếp với xương kế cận ([hn-hyoid](https://www.ncbi.nlm.nih.gov/books/NBK539726/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): lần theo đường vỏ tăng đậm độ ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/)).
- **MRI, tín hiệu**: Vỏ xương ít tín hiệu, thường tối trên T1 và T2 thông thường ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Nhánh trên móng của động mạch lưỡi tham gia cấp máu ([hn-hyoid](https://www.ncbi.nlm.nih.gov/books/NBK539726/)).
- **Thần kinh, theo phạm vi nêu**: Đối với cơ bám: cơ hàm móng nhận nhánh của V3, cơ trâm móng nhận nhánh dây VII ([hn-hyoid](https://www.ncbi.nlm.nih.gov/books/NBK539726/)).
- **Bẫy khi đọc**: Xem thêm mặt dọc để tách xương móng khỏi sụn giáp có thể cốt hóa ở dưới ([hn-hyoid](https://www.ncbi.nlm.nih.gov/books/NBK539726/), [hn-glottis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [scipy](https://scipy.org/about/)).

### Sụn giáp / Thyroid cartilage

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:9 | Sụn giáp / Cartilago thyreoidea / Thyroid cartilage | CT | #9bc7ac | tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Sụn giáp tạo tấm chắn ở trước thanh quản ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Liên quan**: Phía dưới tiếp khớp với sụn nhẫn ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **CT, cửa sổ W/L (HU)**: CT xương (W/L 2800/600 HU): phần vỏ đã cốt hóa có đậm độ xương. So thêm cửa sổ mô mềm ([hn-glottis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Tín hiệu T1/T2 thay đổi theo mức độ cốt hóa, không có một mức sáng cố định ([hn-glottis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/)).
- **Cấp máu hoặc dinh dưỡng**: Mô thanh quản được cấp máu bởi động mạch thanh quản trên và dưới ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Thần kinh, theo phạm vi nêu**: Đối với cơ nội tại thanh quản: thần kinh quặt ngược chi phối tất cả trừ cơ nhẫn giáp ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Bẫy khi đọc**: Không nhầm sụn với tuyến giáp hoặc coi mọi vùng sáng là xương móng ([hn-glottis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/), [hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [scipy](https://scipy.org/about/)).

### Khoang thanh quản (khí) / Laryngeal air space

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:7 | Khoang thanh quản (khí) / Cavitas laryngis / Laryngeal air space | CT | #6bafb8 | tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Đây là phần chứa khí trong thanh quản ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Liên quan**: Sụn giáp che phía trước thanh quản ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): theo cột khí phía trong khung sụn ([hn-glottis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts2](https://zenodo.org/records/10047292)).
- **MRI, tín hiệu**: Không khí trong lòng ống thường tối trên T1 và T2 ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Mô thanh quản được cấp máu bởi động mạch thanh quản trên và dưới ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Thần kinh, theo phạm vi nêu**: Thần kinh thanh quản trên và quặt ngược chi phối thanh quản, không phải cột khí ([hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).
- **Bẫy khi đọc**: Lớp larynx_air chỉ biểu diễn khí, không phải dây thanh hay toàn bộ thanh quản ([hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [scipy](https://scipy.org/about/)).

### Khí quản / Trachea

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| cervical:10 | Khí quản / Trachea / Trachea | CT | #acbfc2 | [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Khí quản tiếp nối ngay dưới thanh quản ([hn-trachea](https://www.ncbi.nlm.nih.gov/books/NBK448070/)).
- **Liên quan**: Nằm trước thực quản ([hn-trachea](https://www.ncbi.nlm.nih.gov/books/NBK448070/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): theo cột khí tối xuống dưới sụn nhẫn, đổi cửa sổ để kiểm tra thành ([hn-airway](https://pmc.ncbi.nlm.nih.gov/articles/PMC5900079/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts2](https://zenodo.org/records/10047292)).
- **MRI, tín hiệu**: Không khí trong lòng ống thường tối trên T1 và T2 ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/)).
- **Cấp máu hoặc dinh dưỡng**: Động mạch giáp dưới và các động mạch phế quản là các nguồn chính ([hn-trachea](https://www.ncbi.nlm.nih.gov/books/NBK448070/)).
- **Thần kinh, theo phạm vi nêu**: Các dây thanh quản quặt ngược mang sợi cảm giác và đối giao cảm ([hn-trachea](https://www.ncbi.nlm.nih.gov/books/NBK448070/)).
- **Bẫy khi đọc**: Phân biệt lòng ống với thành. So vị trí cột khí với thực quản phía sau ([hn-airway](https://pmc.ncbi.nlm.nih.gov/articles/PMC5900079/), [hn-trachea](https://www.ncbi.nlm.nih.gov/books/NBK448070/)).

### Tuyến giáp / Thyroid gland

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| cervical:9 | Tuyến giáp / Glandula thyreoidea / Thyroid gland | CT | #d99c79 | [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Tuyến nằm ở phần trước cổ ([hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/)).
- **Liên quan**: Eo nối hai thùy và bắt ngang phía trước khí quản trên ([hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): tuyến bình thường giàu iod và có thể tăng đậm độ. Thuốc cản quang làm thay đổi độ sáng ([hn-iodine](https://pmc.ncbi.nlm.nih.gov/articles/PMC8148949/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Trong một nghiên cứu nhỏ, mô giáp bình thường có tín hiệu tương đương hoặc hơi cao hơn cơ trên T1/T2 ([hn-thyroid-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC6291476/)).
- **Cấp máu hoặc dinh dưỡng**: Động mạch giáp trên và dưới ([hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/)).
- **Thần kinh, theo phạm vi nêu**: Nhánh dây X mang sợi đối giao cảm, các hạch cổ cung cấp sợi giao cảm ([hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/)).
- **Bẫy khi đọc**: Phân biệt tuyến giáp với sụn giáp bằng liên quan với khí quản và thanh quản ([hn-thyroid](https://www.ncbi.nlm.nih.gov/books/NBK470452/), [hn-larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/)).

### Động mạch cảnh chung / Common carotid artery

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| cervical:11 | Động mạch cảnh chung phải / Arteria carotis communis dextra / Right common carotid artery | CT | #cf615b | [ts2](https://zenodo.org/records/10047292) |
| cervical:12 | Động mạch cảnh chung trái / Arteria carotis communis sinistra / Left common carotid artery | CT | #cf615b | [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Đi trong bao cảnh trước chỗ chia đôi ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **Liên quan**: Tĩnh mạch cảnh trong thường ở phía ngoài ([hn-jugular](https://www.ncbi.nlm.nih.gov/books/NBK513258/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): so với các cấu trúc lân cận trên nhiều lát ([wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts2](https://zenodo.org/records/10047292)).
- **MRI, tín hiệu**: Dòng máu có thể mất tín hiệu trên T2. T1 sau tiêm và T1 không tiêm không tương đương. Không dùng độ tối để phân biệt động mạch và tĩnh mạch ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Mạch nuôi thành động mạch cảnh đi vào áo ngoài và phần ngoài áo giữa ([hn-vasa](https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/)).
- **Thần kinh, theo phạm vi nêu**: Ở chỗ chia đôi, xoang cảnh nhận chi phối của dây IX và X. Không coi đây là chi phối của toàn thành mạch ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **Bẫy khi đọc**: Theo mạch đến chỗ chia đôi. Không xác định nhánh cảnh trong chỉ bằng vị trí trên một lát đơn độc ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).

### Động mạch cảnh trong / Internal carotid artery

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:10 | Động mạch cảnh trong phải · một phần / Arteria carotis interna dextra / Right internal carotid artery · partial | CT | #db6962 | Một phần · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |
| face:11 | Động mạch cảnh trong trái · một phần / Arteria carotis interna sinistra / Left internal carotid artery · partial | CT | #db6962 | Một phần · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Trên chỗ chia đôi động mạch cảnh chung, động mạch cảnh trong tiếp tục đi trong bao cảnh ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **Liên quan**: Động mạch cảnh ngoài rời bao cảnh ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): ở mẫu này lòng mạch sáng, cần theo liên tục trên nhiều lát ([ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **MRI, tín hiệu**: Dòng máu có thể mất tín hiệu trên T2. T1 sau tiêm và T1 không tiêm không tương đương. Không dùng độ tối để phân biệt động mạch và tĩnh mạch ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Cấp máu hoặc dinh dưỡng**: Mạch nuôi thành động mạch cảnh đi vào áo ngoài và phần ngoài áo giữa ([hn-vasa](https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/)).
- **Thần kinh, theo phạm vi nêu**: Ở chỗ chia đôi, xoang cảnh nhận chi phối của dây IX và X. Không coi đây là chi phối của toàn thành mạch ([hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/)).
- **Bẫy khi đọc**: Chỉ đoạn cổ có mặt nạ. Không tiếp tục đường viền đến nền sọ nếu không còn voxel nhãn ([ts2](https://zenodo.org/records/10047292), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [scipy](https://scipy.org/about/)).

### Tĩnh mạch cảnh trong / Internal jugular vein

| Mã | Việt / Latin / Anh | Chuỗi có nhãn | Màu | Phạm vi và gốc |
| --- | --- | --- | --- | --- |
| face:12 | Tĩnh mạch cảnh trong phải · một phần / Vena jugularis interna dextra / Right internal jugular vein · partial | CT | #749ed3 | Một phần · tạo thêm từ cùng CT · [ts2](https://zenodo.org/records/10047292) |

- **Vị trí**: Đi xuống trong bao cảnh ở bên cổ ([hn-jugular](https://www.ncbi.nlm.nih.gov/books/NBK513258/)).
- **Liên quan**: Hợp với tĩnh mạch dưới đòn tạo tĩnh mạch cánh tay đầu ([hn-jugular](https://www.ncbi.nlm.nih.gov/books/NBK513258/)).
- **CT, cửa sổ W/L (HU)**: CT mô mềm (W/L 350/50 HU): tìm đoạn tĩnh mạch ngoài động mạch cảnh, đối chiếu lát trên và dưới ([hn-jugular](https://www.ncbi.nlm.nih.gov/books/NBK513258/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/)).
- **MRI, tín hiệu**: Dòng máu có thể mất tín hiệu trên T2. T1 sau tiêm và T1 không tiêm không tương đương. Không dùng độ tối để phân biệt động mạch và tĩnh mạch ([hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/)).
- **Bẫy khi đọc**: Chỉ giữ một đoạn bên phải. Không có nhãn bên trái và không suy ra sự thông thương từ kết quả phân đoạn ([ts2](https://zenodo.org/records/10047292), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/)).
- **Cấp máu hoặc dinh dưỡng**: Hai mẫu mô đối chứng ở người cho thấy vi mạch nuôi thành tĩnh mạch (vasa vasorum). Nhãn CT này không phân giải được các vi mạch đó ([hn-ijv-wall](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187013/), [ts2](https://zenodo.org/records/10047292), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md)).
- **Liên quan thần kinh**: Dây X đi giữa tĩnh mạch và động mạch trong bao cảnh, hơi lệch sau. Đây là liên quan, không phải mô tả chi phối thành mạch ([hn-jugular](https://www.ncbi.nlm.nih.gov/books/NBK513258/)).
- **Phương pháp**: Nhãn trong gói HN v1 được tạo từ CT này, không phải nhãn gốc nguyên trạng ([ts2](https://zenodo.org/records/10047292), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [scipy](https://scipy.org/about/)).
- **Chi phối thành mạch**: [CẦN NGUỒN].

## X-quang mô phỏng theo góc

Chỉ những mốc có trong danh sách sau mới hiện trên DRR. Chấm theo tia chiếu giao nhãn đích, không giả định duy nhất một cấu trúc trên tia. 11 loại có thể hiện, 10 loại dùng để hỏi. Xoang trán chỉ dùng minh họa ([drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/), [ts2](https://zenodo.org/records/10047292)).

### Đầu và sọ · 0°

- **Mốc chiếu mô phỏng**: Xương sọ; Xương hàm dưới; Xoang hàm trên; Xoang trán.
- **Dùng để hỏi**: Xương sọ; Xương hàm dưới.
- **Sọ thẳng**: Lần theo vòm sọ và xem đường viền hai bên. Đây là mốc chiếu mô phỏng, không phải mặt cắt qua xương ([hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).
- **Bóng xoang trán**: So bóng hai xoang trên ổ mắt rồi xem lại CT. Tia qua xoang có thể đồng thời qua xương sọ ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

### Đầu và sọ · 90°

- **Mốc chiếu mô phỏng**: Xương sọ; Xương hàm dưới; Xoang hàm trên; Xoang trán.
- **Dùng để hỏi**: Xương sọ; Xương hàm dưới.
- **Sọ nghiêng**: Tìm bờ dưới hàm và nhánh lên. Hai bên chồng nhau, không phân biệt phải trái bằng đường viền này ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

### Mặt, xoang và cổ · 0°

- **Mốc chiếu mô phỏng**: Xương hàm dưới; Xoang hàm trên.
- **Dùng để hỏi**: Xương hàm dưới; Xoang hàm trên.
- **Mặt thẳng**: Tìm bóng xoang hai bên hốc mũi và so với lát CT qua xoang hàm trên ([hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

### Mặt, xoang và cổ · 90°

- **Mốc chiếu mô phỏng**: Xương hàm dưới; Xoang hàm trên; Xương móng; Đốt đội C1; Đốt trục C2; Đốt sống C3; Đốt sống C4; Đốt sống C5; Đốt sống C6.
- **Dùng để hỏi**: Xương hàm dưới; Xoang hàm trên; Xương móng; Đốt đội C1; Đốt trục C2; Đốt sống C3; Đốt sống C4; Đốt sống C5; Đốt sống C6.
- **Hàm dưới nghiêng**: Theo bờ dưới của hàm đến góc hàm. So với mốc 3D và mặt cắt ngang ([hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).
- **C1 và C2 nghiêng**: Đối chiếu bờ C1 và C2 trên phim nghiêng. Không coi đây là tư thế há miệng ([hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

### Cổ và cột sống cổ · 0°

- **Mốc chiếu mô phỏng**: Đốt sống C3; Đốt sống C4; Đốt sống C5.
- **Dùng để hỏi**: Đốt sống C3; Đốt sống C4; Đốt sống C5.
- **Cột sống cổ thẳng**: So hai bên các đốt cổ giữa. Vùng chuyển tiếp do trường cắt ở dưới không phải đường giải phẫu ([hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

### Cổ và cột sống cổ · 90°

- **Mốc chiếu mô phỏng**: Đốt sống C2; Đốt sống C3; Đốt sống C4; Đốt sống C5; Đốt sống C6.
- **Dùng để hỏi**: Đốt sống C2; Đốt sống C3; Đốt sống C4; Đốt sống C5; Đốt sống C6.
- **Cột sống cổ nghiêng**: Theo bờ trước và sau của thân đốt qua nhiều tầng. Dừng ở vùng vai chồng hình, không suy ra số đo từ DRR ([hn-xr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7596402/), [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [ts2](https://zenodo.org/records/10047292), [drr](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/)).

## Tra cứu mã nguồn và vị trí trong tài liệu

Mã bắt đầu bằng hn- là tài liệu bổ sung (42 mục). Mã khác đã dùng ở bản gốc. Vị trí của mẫu CT bổ sung được ghi theo s0152 và s1107 trong bộ v2.0.1 bên cạnh vị trí tham chiếu cũ. Chỉ cung cấp số trang khi có trong dữ liệu đã kiểm tra.

### blind

Zhang, L., Wen, X., Ma, J.-W., Wang, J.-W., Huang, Y., Wu, N., & Li, M. (2024). The blind spots on chest computed tomography: What do we miss. Journal of Thoracic Disease, 16(12), 8782–8795. https://doi.org/10.21037/jtd-24-1125

- **Đối chiếu**: [The blind spots on chest CT · Lung / Airway / Pleura / Heart / Vascular structure / Osseous structures](https://pmc.ncbi.nlm.nih.gov/articles/PMC11740042/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.21037/jtd-24-1125) · [PMID 39831206, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=39831206&retmode=json).

### cerebra

Manera, A., Dadar, M., Fonov, V., & Collins, D. L. (2020). CerebrA: Accurate registration and manual label correction of the Mindboggle-101 atlas for the MNI-ICBM152 template [Data set]. G-Node. https://doi.org/10.12751/g-node.be5e62

- **Đối chiếu**: [CerebrA_LabelDetails.csv · RH Label / LH Labels · MNI-ICBM 2009c sym.](https://doi.gin.g-node.org/10.12751/g-node.be5e62/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 404](https://api.crossref.org/works/10.12751/g-node.be5e62) · [DataCite 200](https://api.datacite.org/dois/10.12751/g-node.be5e62).

### cerebra-paper

Manera, A. L., Dadar, M., Fonov, V., & Collins, D. L. (2020). CerebrA, registration and manual label correction of Mindboggle-101 atlas for MNI-ICBM152 template. Scientific Data, 7(1), 237. https://doi.org/10.1038/s41597-020-0557-9

- **Đối chiếu**: [Methods · Atlas registration and manual label editing, Table 1 · Technical Validation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7363886/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1038/s41597-020-0557-9) · [PMID 32669554, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=32669554&retmode=json).

### deep

Telford, R. & Vattoth, S. (2014). MR Anatomy of Deep Brain Nuclei with Special Reference to Specific Diseases and Deep Brain Stimulation Localization. The Neuroradiology Journal, 27(1), 29–43. https://doi.org/10.15274/NRJ-2014-10004

- **Đối chiếu**: [Deep Brain Anatomy · Striatum, Globus Pallidus, Thalamus · Figs. 1–2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.15274/NRJ-2014-10004) · [PMID 24571832, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=24571832&retmode=json).

### drr

Staub, D. & Murphy, M. J. (2013). A digitally reconstructed radiograph algorithm calculated from first principles. Medical Physics, 40(1), 011902. https://doi.org/10.1118/1.4769413

- **Đối chiếu**: [Method and Materials · Projection definition · CT number to LAC conversion function](https://pmc.ncbi.nlm.nih.gov/articles/PMC3532107/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1118/1.4769413) · [PMID 23298093, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=23298093&retmode=json).

### hippocampus-vi

Vũ, H. T., & Vũ, L. (2022). Kén hồi hải mã bẩm sinh trên chụp cộng hưởng từ. Tạp chí Điện quang & Y học hạt nhân Việt Nam, (7), 198–200. https://doi.org/10.55046/vjrnm.7.261.2012

- **Đối chiếu**: [Chỉ đối chiếu thuật ngữ Việt: tên bài, Summary và mục 3, tr. 198–199. Bản in số 7 (03/2012); năm xuất bản trực tuyến theo tạp chí và Crossref: 2022.](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.55046/vjrnm.7.261.2012).

### hn-airway

Shepard, J.-A. O., Flores, E. J., & Abbott, G. F. (2018). Imaging of the trachea. Annals of Cardiothoracic Surgery, 7(2), 197–209. https://doi.org/10.21037/acs.2018.03.09

- **Đối chiếu**: [Imaging technique · CT, MRI; normal anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC5900079/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.21037/acs.2018.03.09) · [PMID 29707497, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29707497&retmode=json).

### hn-basal

Young, C. B., Reddy, V., & Sonne, J. (2023). Neuroanatomy, Basal Ganglia. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK537141/

- **Đối chiếu**: [NBK537141 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK537141/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30725826, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30725826&retmode=json).

### hn-carotid

Garner, D. H., Kortz, M. W., & Baker, S. (2023). Anatomy, Head and Neck: Carotid Sheath. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK519577/

- **Đối chiếu**: [NBK519577 · March 11, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK519577/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30137861, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30137861&retmode=json).

### hn-cbct

Bolelli, F., Marchesini, K., van Nistelrooij, N., Lumetti, L., Pipoli, V., Ficarra, E., Vinayahalingam, S., & Grana, C. (2025). Segmenting maxillofacial structures in CBCT volumes. In 2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR) (pp. 5238–5248). IEEE. https://doi.org/10.1109/CVPR52734.2025.00494

- **Đối chiếu**: [Abstract, pp. 5238–5248 · CBCT, not a validation on clinical head CT](https://openaccess.thecvf.com/content/CVPR2025/html/Bolelli_Segmenting_Maxillofacial_Structures_in_CBCT_Volumes_CVPR_2025_paper.html).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1109/CVPR52734.2025.00494).

### hn-cerebellum

Jimsheleishvili, S., & Dididze, M. (2023). Neuroanatomy, Cerebellum. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK538167/

- **Đối chiếu**: [NBK538167 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK538167/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30844194, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30844194&retmode=json).

### hn-cord

Khan, Y. S., & Lui, F. (2023). Neuroanatomy, Spinal Cord. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK559056/

- **Đối chiếu**: [NBK559056 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK559056/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 32644482, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=32644482&retmode=json).

### hn-cortex

Bui, T., & Das, J. M. (2023). Neuroanatomy, Cerebral Hemisphere. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK549789/

- **Đối chiếu**: [NBK549789 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK549789/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 31747196, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=31747196&retmode=json).

### hn-cspine

Kaiser, J. T., Reddy, V., Launico, M. V., & Lugo-Pico, J. G. (2023). Anatomy, Head and Neck: Cervical Vertebrae. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK539734/

- **Đối chiếu**: [NBK539734 · October 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK539734/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30969556, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30969556&retmode=json).

### hn-ct

Skipper, N. T., Igra, M. S., & Davidson, A. J. (2018). Brain imaging for anaesthetists and intensivists: Part 1, computed tomography. BJA Education, 18(10), 300–309. https://doi.org/10.1016/j.bjae.2018.06.005

- **Đối chiếu**: [Basic principles; Normal anatomy and review methodology, Figs. 1–3, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1016/j.bjae.2018.06.005) · [PMID 33456794, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=33456794&retmode=json).

### hn-dental

Idiyatullin, D., Corum, C., Moeller, S., Prasad, H. S., Garwood, M., & Nixdorf, D. R. (2011). Dental magnetic resonance imaging: Making the invisible visible. Journal of Endodontics, 37(6), 745–752. https://doi.org/10.1016/j.joen.2011.02.022

- **Đối chiếu**: [Introduction · mineralized dentin and enamel, limitations of conventional MRI](https://pmc.ncbi.nlm.nih.gov/articles/PMC3146019/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1016/j.joen.2011.02.022) · [PMID 21787482, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=21787482&retmode=json).

### hn-disc

Waxenbaum, J. A., Reddy, V., & Futterman, B. (2026). Anatomy, Back, Intervertebral Discs. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK470583/

- **Đối chiếu**: [NBK470583 · January 31, 2026 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK470583/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 29262063, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29262063&retmode=json).

### hn-disc-mr

Drake-Pérez, M., Delattre, B. M. A., Boto, J., Fitsiori, A., Lovblad, K. O., Boudabbous, S., & Vargas, M. I. (2018). Normal values of magnetic relaxation parameters of spine components with the synthetic MRI sequence. American Journal of Neuroradiology, 39(4), 788–795. https://doi.org/10.3174/ajnr.A5566

- **Đối chiếu**: [Image analysis, Fig. 1 · cervical CSF / cord / disc / vertebral body; Tables 1, 4 · Comparison of Disc Hydration Statuses](https://pmc.ncbi.nlm.nih.gov/articles/PMC7410772/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.3174/ajnr.A5566) · [PMID 29496723, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29496723&retmode=json).

### hn-flow

Vassallo, E., Tabone, E., Grech, R., Ravanelli, M., Zorza, I., Mazza, V., Petrilli, G., Ugga, L., Farina, D., Maroldi, R., & Becker, M. (2026). T2 hypointense lesions in the parapharyngeal space: a diagnostic challenge. La Radiologia Medica, 131(3), 482–499. https://doi.org/10.1007/s11547-025-02149-x

- **Đối chiếu**: [Mechanisms of low T2 signal · flow voids, air, cortical bone](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1007/s11547-025-02149-x) · [PMID 41231333, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=41231333&retmode=json).

### hn-glottis

Agnello, F., Cupido, F., Sparacia, G., Midiri, F., Miroddi, M., Grassedonio, E., & Galia, M. (2017). Computerised tomography and magnetic resonance imaging of laryngeal squamous cell carcinoma: A practical approach. The Neuroradiology Journal, 30(3), 197–204. https://doi.org/10.1177/1971400916689373

- **Đối chiếu**: [Anatomy of the larynx, Fig. 1; Local tumour spread · normal cartilage, ossification and signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC5480796/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1177/1971400916689373) · [PMID 28627987, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=28627987&retmode=json).

### hn-hyoid

Garg, R., Fakoya, A. O., & Menezes, R. G. (2025). Anatomy, Head and Neck: Hyoid Bone. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK539726/

- **Đối chiếu**: [NBK539726 · May 3, 2025 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK539726/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30969548, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30969548&retmode=json).

### hn-ijv-wall

Pascolo, L., Gianoncelli, A., Rizzardi, C., Tisato, V., Salomé, M., Calligaro, C., Salvi, F., Paterson, D., & Zamboni, P. (2014). Calcium micro-depositions in jugular truncular venous malformations revealed by synchrotron-based XRF imaging. Scientific Reports, 4, Article 6540. https://doi.org/10.1038/srep06540

- **Đối chiếu**: [Methods · Patients and tissues (controls V1, V2); Results · Synchrotron XRF analysis of the jugular samples, Fig. 5 · vasa vasorum in two human control specimens](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187013/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1038/srep06540) · [PMID 25286775, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=25286775&retmode=json).

### hn-insula

Kortz, M. W., & Lillehei, K. O. (2023). Insular Cortex. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK570606/

- **Đối chiếu**: [NBK570606 · May 1, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK570606/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 34033368, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=34033368&retmode=json).

### hn-iodine

Jhaveri, K., Shroff, M. M., Fatterpekar, G. M., & Som, P. M. (2003). CT and MR imaging findings associated with subacute thyroiditis. American Journal of Neuroradiology, 24(1), 143–146. https://pmc.ncbi.nlm.nih.gov/articles/PMC8148949/

- **Đối chiếu**: [Discussion · attenuation of normal thyroid on CT](https://pmc.ncbi.nlm.nih.gov/articles/PMC8148949/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 12533344, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=12533344&retmode=json).

### hn-joint

Forbes Kaprive, J., & Das, J. M. (2023). Anatomy, head and neck: Atlantoaxial joint. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK563271/

- **Đối chiếu**: [NBK563271 · August 28, 2023 · Blood Supply and Lymphatics; Nerves · joint, not the isolated C1 arch](https://www.ncbi.nlm.nih.gov/books/NBK563271/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 33085418, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=33085418&retmode=json).

### hn-jugular

Rivard, A. B., Kortz, M. W., & Burns, B. (2023). Anatomy, Head and Neck: Internal Jugular Vein. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK513258/

- **Đối chiếu**: [NBK513258 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK513258/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30020630, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30020630&retmode=json).

### hn-larynx

Suárez-Quintanilla, J., Fernández Cabrera, A., & Sharma, S. (2023). Anatomy, Head and Neck: Larynx. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK538202/

- **Đối chiếu**: [NBK538202 · September 4, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK538202/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30855790, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30855790&retmode=json).

### hn-mandible

Breeland, G., Aktar, A., & Patel, B. C. (2023). Anatomy, Head and Neck, Mandible. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK532292/

- **Đối chiếu**: [NBK532292 · April 1, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK532292/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30335325, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30335325&retmode=json).

### hn-marrow

Long, S. S., Yablon, C. M., & Eisenberg, R. L. (2010). Bone marrow signal alteration in the spine and sacrum. American Journal of Roentgenology, 195(3), W178–W200. https://doi.org/10.2214/AJR.09.4134

- **Đối chiếu**: [Technique of Bone Marrow Imaging; MRI Appearance of Normal Bone Marrow · normal fatty marrow compared with intervertebral discs on T1 and fluid-sensitive sequences](https://www.ajronline.org/doi/10.2214/AJR.09.4134).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.2214/AJR.09.4134) · [PMID 20729415, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=20729415&retmode=json).

### hn-maxilla

Soriano, R. M., & Brizuela, M. (2025). Anatomy, Head and Neck, Maxilla. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK538527/

- **Đối chiếu**: [NBK538527 · June 23, 2025 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK538527/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30860762, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30860762&retmode=json).

### hn-mri

Wasserthal, J., & Akinci D'Antonoli, T. (2026). TotalSegmentator MRI dataset: 1296 MRI images with segmentations for 50 anatomical regions (Version 3.0.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.22688334

- **Đối chiếu**: [v3.0.0 · s0417 · meta.csv: mri cervical spine, SE, TR 3500 / TE 106; mri.nii.gz; vertebrae, intervertebral_discs, spinal_cord](https://zenodo.org/records/22688334).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 404](https://api.crossref.org/works/10.5281/zenodo.22688334) · [DataCite 200](https://api.datacite.org/dois/10.5281/zenodo.22688334).

### hn-mrpaper

Akinci D'Antonoli, T., Berger, L. K., Indrakanti, A. K., Vishwanathan, N., Weiss, J., Jung, M., Berkarda, Z., Rau, A., Reisert, M., Küstner, T., Walter, A., Merkle, E. M., Boll, D. T., Breit, H.-C., Nicoli, A. P., Segeroth, M., Cyriac, J., Yang, S., & Wasserthal, J. (2025). TotalSegmentator MRI: Robust sequence-independent segmentation of multiple anatomic structures in MRI. Radiology, 314(2), Article e241613. https://doi.org/10.1148/radiol.241613

- **Đối chiếu**: [Abstract · method and first cohort; for release 3.0.0 see Zenodo](https://pubmed.ncbi.nlm.nih.gov/39964271/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1148/radiol.241613) · [PMID 39964271, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=39964271&retmode=json).

### hn-sinus-mr

Sreshta, K., Dave, T. V., Varma, D. R., Nair, A. G., Bothra, N., Naik, M. N., & Sistla, S. K. (2021). Magnetic resonance imaging in rhino-orbital-cerebral mucormycosis. Indian Journal of Ophthalmology, 69(7), 1915–1927. https://doi.org/10.4103/ijo.IJO_1439_21

- **Đối chiếu**: [Sinonasal involvement, Fig. 2 and Table 2 · air within sinuses](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.4103/ijo.IJO_1439_21) · [PMID 34146057, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=34146057&retmode=json).

### hn-sinuses

Cappello, Z. J., Minutello, K., & Dublin, A. B. (2023). Anatomy, Head and Neck, Nose Paranasal Sinuses. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK499826/

- **Đối chiếu**: [NBK499826 · February 11, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK499826/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 29763001, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29763001&retmode=json).

### hn-skull

Anderson, B. W., Kortz, M. W., Black, A. C., & Al Kharazi, K. A. (2023). Anatomy, Head and Neck, Skull. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK499834/

- **Đối chiếu**: [NBK499834 · November 9, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK499834/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 29763009, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29763009&retmode=json).

### hn-skullmodel

Beyer, M., Brasse, A., Abazi, S., Beyer, M., Vinayahalingam, S., Seifert, L., Wasserthal, J., Segeroth, M., Sharma, N., & Thieringer, F. M. (2026). An innovative AI-based dual segmentation application for head surgery. International Journal of Oral and Maxillofacial Surgery, 55(4), 489–495. https://doi.org/10.1016/j.ijom.2025.11.005

- **Đối chiếu**: [Abstract · dual segmentation; model citation specified by TotalSegmentator](https://pubmed.ncbi.nlm.nih.gov/41298214/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1016/j.ijom.2025.11.005) · [PMID 41298214, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=41298214&retmode=json).

### hn-spine-mr

Chokshi, F. H., Sadigh, G., Carpenter, W., & Allen, J. W. (2017). Diagnostic quality of 3D T2-SPACE compared with T2-FSE in the evaluation of cervical spine MRI anatomy. American Journal of Neuroradiology, 38(4), 846–850. https://doi.org/10.3174/ajnr.A5080

- **Đối chiếu**: [Materials and Methods, Results · sagittal and axial views, CSF artifact](https://pmc.ncbi.nlm.nih.gov/articles/PMC7960240/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.3174/ajnr.A5080) · [PMID 28154126, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=28154126&retmode=json).

### hn-stem

Basinger, H., & Hogg, J. P. (2023). Neuroanatomy, Brainstem. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK544297/

- **Đối chiếu**: [NBK544297 · July 4, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK544297/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 31335017, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=31335017&retmode=json).

### hn-tasks

TotalSegmentator contributors. (n.d.). TotalSegmentator [Computer software; revision 8806051]. GitHub. https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md

- **Đối chiếu**: [Openly available for any usage (Apache-2.0 license) · craniofacial_structures, headneck_bones_vessels, teeth](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md).
- **Kiểm tra**: 2026-12-27 UTC · kiểm tra tài liệu trực tuyến.

### hn-teeth

Morris, A. L., & Tadi, P. (2023). Anatomy, Head and Neck, Teeth. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK557543/

- **Đối chiếu**: [NBK557543 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK557543/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 32491475, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=32491475&retmode=json).

### hn-thalamus

Torrico, T. J., & Munakomi, S. (2023). Neuroanatomy, Thalamus. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK542184/

- **Đối chiếu**: [NBK542184 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK542184/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 31194341, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=31194341&retmode=json).

### hn-thyroid

Allen, E., & Fingeret, A. (2025). Anatomy, Head and Neck, Thyroid. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK470452/

- **Đối chiếu**: [NBK470452 · June 23, 2025 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK470452/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 29262169, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29262169&retmode=json).

### hn-thyroid-mr

Kang, T., Kim, D. W., Lee, Y. J., Cho, Y. J., Jung, S. J., Park, H. K., Ha, T. K., Kim, D. H., Park, J. S., Moon, S. H., Ahn, K. J., & Baek, H. J. (2018). Magnetic resonance imaging features of normal thyroid parenchyma and incidental diffuse thyroid disease: A single-center study. Frontiers in Endocrinology, 9, Article 746. https://doi.org/10.3389/fendo.2018.00746

- **Đối chiếu**: [Results · normal thyroid parenchyma, comparison to adjacent muscle](https://pmc.ncbi.nlm.nih.gov/articles/PMC6291476/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.3389/fendo.2018.00746) · [PMID 30574121, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30574121&retmode=json).

### hn-trachea

Derricott, H., Jimenez, J., & La Rose, J. (2026). Anatomy, Head and Neck, Trachea. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK448070/

- **Đối chiếu**: [NBK448070 · June 8, 2026 · Introduction; Structure and Function; Blood Supply and Lymphatics; Nerves; Physiologic Variants; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK448070/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 28846296, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=28846296&retmode=json).

### hn-vasa

Martin, M. A., & Marotta, T. R. (1999). Vasa vasorum: Another cause of the carotid string sign. American Journal of Neuroradiology, 20(2), 259–262. https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/

- **Đối chiếu**: [Discussion · vasa vasorum in nonatherosclerotic specimens](https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 10094348, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=10094348&retmode=json).

### hn-ventricles

Shenoy, S. S., & Lui, F. (2023). Neuroanatomy, Ventricular System. In StatPearls. StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK532932/

- **Đối chiếu**: [NBK532932 · July 24, 2023 · Introduction; Structure and Function; Blood Supply and Lymphatics; Clinical Significance](https://www.ncbi.nlm.nih.gov/books/NBK532932/).
- **Kiểm tra**: 2026-12-27 UTC · [PMID 30422527, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30422527&retmode=json).

### hn-vesselmodel

Walter, A., Hoegen-Saßmannshausen, P., Stanic, G., Rodrigues, J. P., Adeberg, S., Jäkel, O., Frank, M., & Giske, K. (2024). Segmentation of 71 anatomical structures necessary for the evaluation of guideline-conforming clinical target volumes in head and neck cancers. Cancers, 16(2), Article 415. https://doi.org/10.3390/cancers16020415

- **Đối chiếu**: [Methods; Results · internal carotid, jugular, hyoid and larynx classes](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.3390/cancers16020415) · [PMID 38254904, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=38254904&retmode=json).

### hn-xr

Ruiz Santiago, F., Láinez Ramos-Bossini, A. J., Wáng, Y. X.-J., & López Zúñiga, D. (2020). The role of radiography in the study of spinal disorders. Quantitative Imaging in Medicine and Surgery, 10(12), 2322–2355. https://doi.org/10.21037/qims-20-1014

- **Đối chiếu**: [Traumatic pathology, Fig. 3 · lateral cervical lines](https://pmc.ncbi.nlm.nih.gov/articles/PMC7596402/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.21037/qims-20-1014) · [PMID 33269230, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=33269230&retmode=json).

### hue

Marcus, A., Marcus, H., & Kirollos, R. (2013). Interpreting head computed tomography scans [Diễn giải hình ảnh CT scan đầu, H. H. Năm, dịch]. Student BMJ, 21, f871. https://doi.org/10.1136/sbmj.f871

- **Đối chiếu**: [Bản dịch của Huỳnh Hữu Năm, Bộ môn Nội, ĐH Y Dược Huế · 2. Giải phẫu não · hạch nền](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1136/sbmj.f871).

### icbm

McConnell Brain Imaging Centre. (n.d.). ICBM 152 nonlinear atlases version 2009 (2009c, nonlinear symmetric, 1 mm) [Data set]. McGill University. https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009

- **Đối chiếu**: [Download · ICBM 2009c Nonlinear Symmetric · T1w, T2w, 1 mm · COPYING](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009).
- **Kiểm tra**: 2026-12-27 UTC · kiểm tra tài liệu trực tuyến.

### mni-t2

Koutsouvelis, P. (2025). Skull-Stripped ICBM MNI152 Brain Templates (2006 & 2009a, T1w & T2w) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.15470657

- **Đối chiếu**: [Version 1 · icbm_mni152_t2_09a_sym_bet.nii.gz · Rights](https://zenodo.org/records/15470657).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 404](https://api.crossref.org/works/10.5281/zenodo.15470657) · [DataCite 200](https://api.datacite.org/dois/10.5281/zenodo.15470657).

### mr-signal

Joseph, C. (2024). Guess What Is in My Brain. Journal of the Advanced Practitioner in Oncology, 15(1), 60–64. https://doi.org/10.6004/jadpro.2024.15.1.7

- **Đối chiếu**: [Table 1 · T1-weighted / T2-weighted](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.6004/jadpro.2024.15.1.7) · [PMID 39119082, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=39119082&retmode=json).

### scipy

SciPy. (n.d.). About us [Software license]. https://scipy.org/about/

- **Đối chiếu**: [Modified BSD · scipy.ndimage 1.18.1](https://scipy.org/about/).
- **Kiểm tra**: 2026-12-27 UTC · kiểm tra tài liệu trực tuyến.

### ta2

Federative International Programme for Anatomical Terminology. (2019). Terminologia anatomica: International anatomical terminology (2nd ed., version 2.07, parts II–V). https://ta2viewer.openanatomy.org/

- **Đối chiếu**: [TA2 2.07 · Phần II–V · Tra cứu theo mã số thuật ngữ](https://ta2viewer.openanatomy.org/).
- **Kiểm tra**: 2026-12-27 UTC · kiểm tra tài liệu trực tuyến.

### temporal

Tubbs, R. S., Loukas, M., Barbaro, N. M., Shah, K. J., & Cohen-Gadol, A. A. (2018). External cortical landmarks for localization of the hippocampus: Application for temporal lobectomy and amygdalohippocampectomy. Surgical Neurology International, 9, 171. https://doi.org/10.4103/sni.sni_446_17

- **Đối chiếu**: [Introduction · hippocampus, temporal horn and amygdala · byline: PMC / PubMed](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.4103/sni.sni_446_17) · [PMID 30210904, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=30210904&retmode=json).

### ts-paper

Wasserthal, J., Breit, H.-C., Meyer, M. T., Pradella, M., Hinck, D., Sauter, A. W., Heye, T., Boll, D. T., Cyriac, J., Yang, S., Bach, M., & Segeroth, M. (2023). TotalSegmentator: Robust segmentation of 104 anatomic structures in CT images. Radiology: Artificial Intelligence, 5(5), Article e230024. https://doi.org/10.1148/ryai.230024

- **Đối chiếu**: [Materials and Methods · v1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.1148/ryai.230024) · [PMID 37795137, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=37795137&retmode=json).

### ts2

Wasserthal, J. (2023). Dataset with segmentations of 117 important anatomical structures in 1228 CT images (Version 2.0.1) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.10047292

- **Đối chiếu**: [HN: s0152, s1107, s0021 · ct.nii.gz và segmentations/; v2.0.1 · s0372 (ngực), s0021 (cổ), s0193 (bụng, chậu), s0150 (kidney_cyst_left) · ct.nii.gz, segmentations/, meta.csv](https://zenodo.org/records/10047292).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 404](https://api.crossref.org/works/10.5281/zenodo.10047292) · [DataCite 200](https://api.datacite.org/dois/10.5281/zenodo.10047292).

### wl-other

Peña Gutiérrez, J. R., & Bustacara Medina, C. J. (2026). A resource-efficient hybrid deep learning framework with external validation for intracranial hemorrhage detection in CT scans. Diagnostics, 16(17), Article 2776. https://doi.org/10.3390/diagnostics16172776

- **Đối chiếu**: [Table 1 · WW/WC: brain 80/40; bone 2800/600; soft tissue 350–400/20–60](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/).
- **Kiểm tra**: 2026-12-27 UTC · [Crossref 200](https://api.crossref.org/works/10.3390/diagnostics16172776) · [PMID 42739206, E-utilities](https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=42739206&retmode=json).

### yhn

Phạm, V. T. (Chủ biên). (2020). Giáo trình môn học: Cấu tạo và chức năng của cơ thể (bài 11–17, 18, tr. 141–143, 144, 149, 166, 168–169, 174–178, 180–182, 187, 189–192, 195–199, 201–206, 208, 210–211, 215–216, 227, 232–241, 243). Trường Cao đẳng Y tế Hà Nội. https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html

- **Đối chiếu**: [Bài 11–18 · trang in = trang trình xem − 4](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html).
- **Kiểm tra**: 2026-12-27 UTC · kiểm tra tài liệu trực tuyến.
