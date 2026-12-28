# AnatoSlice | Thông tin của từng mã nhãn

Nội dung tiếng Việt và danh sách tài liệu dưới đây lấy trực tiếp từ 57 mục mới trong dữ liệu ứng dụng. Mỗi mã chỉ định một mặt nạ trong đúng một bộ ảnh. Mô tả trên phương thức khác không có nghĩa là có mặt nạ hay chuỗi tương ứng.

Tra [ảnh theo số lát](doi-chieu-57.md), [vị trí trong từng tài liệu](nguon.md) và [các bài đọc](bai-doc.md). Những thông tin về bộ ảnh và quá trình đóng gói cần đối chiếu với [ghi công](../../CREDITS.md) cùng biên bản xử lý của từng bộ. Chỉ dùng để học.

## Đầu, mũi và xoang

**sinonasal · s1107**. Wasserthal, J. [Dataset with segmentations of 117 important anatomical structures in 1228 CT images](https://zenodo.org/records/10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CT s1107, một lưới RAS+ 1,5 mm từ đỉnh sọ đến cổ trên. Tạo đầu tệp mới, cắt vùng và lọc thành phần. Giữ nhãn não, C1, C2 từ v2.0.1. Tạo thêm nhãn trên chính CT này bằng mô hình 115, 775 và 776. Nhãn sọ có đối chiếu chéo ở tầng răng. Lưới, ảnh xem trước, mặt cắt và DRR đều từ ca này, không ghép ca. [Chi tiết xử lý](sinonasal-provenance.json).

### Xương sọ

**sinonasal:1** · Ossa cranii · Bones of the skull · CT · lát ngang [**95 / 179**](anh/sinonasal/01.png).

- **Mô tả**: Sọ tạo khung xương bảo vệ não. Vùng thái dương có điểm tiếp giáp giữa xương trán, đỉnh, thái dương và bướm. Cấp máu: Hệ cảnh ngoài là nguồn chính cho xương sọ và màng não. Thần kinh: Cảm giác nông vùng sọ: các nhánh dây V ở phía trước, các dây chẩm ở phía sau.
- **Nhận diện và giới hạn**: Dùng cửa sổ xương. Nền sọ và thành hốc mắt có trong trường chụp nhưng chưa có nhãn riêng. Viền sọ gộp không phân định từng xương. Ở tầng răng, chỉ giữ phần được hai mặt nạ sọ cùng nhận diện. Không dùng viền này để suy ra dây thần kinh sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 115 (v2.5.0-weights) · CPU, fold 0 · Apache-2.0 · skull v2.0.1 ∩ 115 at dental levels. Mã đầu vào: skull, !face:teeth_lower, !face:teeth_upper.
- **Tài liệu của mục**: [hn-skull](https://www.ncbi.nlm.nih.gov/books/NBK499834/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [scipy](https://scipy.org/about/).

### Não

**sinonasal:2** · Encephalon · Brain · CT · lát ngang [**129 / 179**](anh/sinonasal/02.png).

- **Mô tả**: Não gồm đại não, tiểu não và thân não. Khe dọc ngăn hai bán cầu đại não. Thể chai nối hai bán cầu. Cấp máu: Động mạch cảnh trong và động mạch đốt sống là hai đường cấp máu chính. Đường dẫn truyền: Các bó hướng tâm và ly tâm đi qua thân não.
- **Nhận diện và giới hạn**: CT này nhiều nhiễu ở vùng não. Dùng cửa sổ mô mềm để định hướng. Nhãn não gộp có thể chứa cả khoang dịch, không chia thùy hay nhân. Không dùng viền này để suy ra dây thần kinh sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: TotalSegmentator CT v2.0.1 · s1107. Mã đầu vào: brain.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/).

### Xương hàm dưới

**sinonasal:3** · Mandibula · Mandible · CT · lát ngang [**26 / 179**](anh/sinonasal/03.png).

- **Mô tả**: Thân xương hàm dưới có hình chữ U. Góc hàm nằm ở chỗ thân tiếp nối ngành hàm. Cấp máu: Động mạch huyệt răng dưới góp phần cấp máu cho ngành hàm. Thần kinh: Thần kinh huyệt răng dưới đi vào lỗ hàm dưới và chạy trong ống hàm dưới.
- **Nhận diện và giới hạn**: Theo bờ xương từ cằm về hai góc hàm trên CT. Nhiễu ở răng có thể làm bờ khó đọc. Nhãn không chỉ từng răng. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 115 (v2.5.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: face:mandible.
- **Tài liệu của mục**: [hn-mandible](https://www.ncbi.nlm.nih.gov/books/NBK532292/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/).

### Đốt đội C1

**sinonasal:4** · Atlas · Atlas C1 · CT · lát ngang [**66 / 179**](anh/sinonasal/04.png).

- **Mô tả**: C1 là đốt đội, nằm ngay dưới nền sọ. Vòng C1 không có thân đốt. Cung trước liên quan mỏm răng C2. Cấp máu: Vùng khớp đội trục: các nhánh động mạch cổ sâu, chẩm và đốt sống. Đây không phải bản đồ riêng cung C1. Thần kinh: Khớp đội trục chủ yếu nhận các nhánh thần kinh sống C2.
- **Nhận diện và giới hạn**: Trên CT ngang, đối chiếu hai khối bên C1 với mỏm răng C2. Không lấy khoảng trống giữa hai viền làm số đo. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: TotalSegmentator CT v2.0.1 · s1107. Mã đầu vào: vertebrae_C1.
- **Tài liệu của mục**: [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/), [hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/).

### Đốt trục C2

**sinonasal:5** · Axis · Axis C2 · CT · lát ngang [**52 / 179**](anh/sinonasal/05.png).

- **Mô tả**: C2 là đốt trục, nằm ngay dưới C1. Mỏm răng hướng lên trong vòng C1. Cấp máu: Các nhánh rễ cổ của động mạch đốt sống góp phần cấp máu cho thân đốt. Thần kinh: Khớp đội trục chủ yếu nhận các nhánh thần kinh sống C2.
- **Nhận diện và giới hạn**: Lần mỏm răng xuống thân C2 trên các lát CT liên tiếp. Viền thể hiện cả đốt trục, không phải nhãn mỏm răng riêng. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: TotalSegmentator CT v2.0.1 · s1107. Mã đầu vào: vertebrae_C2.
- **Tài liệu của mục**: [hn-cspine](https://www.ncbi.nlm.nih.gov/books/NBK539734/), [hn-joint](https://www.ncbi.nlm.nih.gov/books/NBK563271/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/).

### Nhãn cầu phải

**sinonasal:6** · Bulbus oculi dexter · Right globe · CT · lát ngang [**103 / 179**](anh/sinonasal/06.png).

- **Mô tả**: Nhãn cầu nằm trong hốc mắt. Võng mạc là lớp trong cùng. Các nhánh động mạch mắt cấp máu cho nhãn cầu. Dây thị giác (II) dẫn truyền tín hiệu từ võng mạc về não.
- **Nhận diện và giới hạn**: Xem CT mô mềm. Mặt trước nhãn cầu bị mờ ở ca này. Nhãn chỉ đánh dấu phần nhãn cầu nhận diện được, không phải hốc mắt hay dây II. Thành hốc mắt chưa có nhãn riêng. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 775 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: air775:eye_right.
- **Tài liệu của mục**: [hnx-eye](https://www.ncbi.nlm.nih.gov/books/NBK482428/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [ts2](https://zenodo.org/records/10047292), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/).

### Nhãn cầu trái

**sinonasal:7** · Bulbus oculi sinister · Left globe · CT · lát ngang [**100 / 179**](anh/sinonasal/07.png).

- **Mô tả**: Nhãn cầu nằm trong hốc mắt. Võng mạc là lớp trong cùng. Các nhánh động mạch mắt cấp máu cho nhãn cầu. Dây thị giác (II) dẫn truyền tín hiệu từ võng mạc về não.
- **Nhận diện và giới hạn**: Xem CT mô mềm. Mặt trước nhãn cầu bị mờ ở ca này. Nhãn chỉ đánh dấu phần nhãn cầu nhận diện được, không phải hốc mắt hay dây II. Thành hốc mắt chưa có nhãn riêng. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 775 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: air775:eye_left.
- **Tài liệu của mục**: [hnx-eye](https://www.ncbi.nlm.nih.gov/books/NBK482428/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [ts2](https://zenodo.org/records/10047292), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/).

### Xoang hàm trên

**sinonasal:8** · Sinus maxillaris · Maxillary sinus · CT · lát ngang [**83 / 179**](anh/sinonasal/08.png).

- **Mô tả**: Xoang nằm trong xương hàm trên, ở dưới ổ mắt. Trần xoang là sàn ổ mắt. Thành trong ngăn xoang với hốc mũi. Cấp máu: Các nhánh dưới ổ mắt và huyệt răng trên sau của động mạch hàm tham gia cấp máu. Thần kinh: Các nhánh huyệt răng trên và dưới ổ mắt thuộc V2.
- **Nhận diện và giới hạn**: Trên CT trán, nhìn từ thành trong xoang về ngách giữa, dưới cuốn mũi giữa. Dịch đi từ lỗ thông xoang hàm vào phễu sàng, qua khe bán nguyệt tới ngách giữa. Mỏm móc là lá xương mỏng tạo bờ dưới khe, bóng sàng tạo bờ trên. Cả hai xoang hàm dùng chung một màu. Phức hợp lỗ thông xoang và từng thành phần vừa nêu: chưa có nhãn. Không dùng viền này để suy ra dây thần kinh sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 115 (v2.5.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: face:sinus_maxillary.
- **Tài liệu của mục**: [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-omc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841358/), [hnx-drain](https://pmc.ncbi.nlm.nih.gov/articles/PMC7973969/), [hnx-nose](https://www.ncbi.nlm.nih.gov/books/NBK544232/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-sinus-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/).

### Xoang trán

**sinonasal:9** · Sinus frontalis · Frontal sinus · CT · lát ngang [**111 / 179**](anh/sinonasal/09.png).

- **Mô tả**: Khoang khí nằm trong xương trán, trên ổ mắt. Đường dẫn lưu hướng xuống ngách trán. Cấp máu: Động mạch trên ổ mắt và trên ròng rọc. Thần kinh: Thần kinh trên ổ mắt và trên ròng rọc, thuộc V1.
- **Nhận diện và giới hạn**: Theo sàn xoang trên CT dọc và trán. Xoang trán đổ qua lỗ xoang vào ngách trán rồi tới ngách giữa. Đường này có thể qua phễu sàng, tùy chỗ bám trên của mỏm móc. Chỉ lòng xoang được tô chung hai bên. Lỗ và ngách trán: chưa có nhãn. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 115 (v2.5.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: face:sinus_frontal.
- **Tài liệu của mục**: [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-drain](https://pmc.ncbi.nlm.nih.gov/articles/PMC7973969/), [hnx-omc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841358/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-sinus-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC8374747/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-skullmodel](https://pubmed.ncbi.nlm.nih.gov/41298214/), [scipy](https://scipy.org/about/).

### Hốc mũi phải

**sinonasal:10** · Cavitas nasi dextra · Right nasal cavity · CT · lát ngang [**74 / 179**](anh/sinonasal/10.png).

- **Mô tả**: Vách ngăn chia hai hốc mũi. Phía trước có sụn vách ngăn, phía sau có mảnh thẳng đứng xương sàng ở trên và xương lá mía ở dưới. Ở thành ngoài, cuốn mũi trên và giữa thuộc xương sàng, cuốn dưới là xương riêng. Dưới mỗi cuốn là ngách cùng tên. Động mạch bướm khẩu cái góp phần cấp máu. Cảm giác chung do các nhánh V1 và V2.
- **Nhận diện và giới hạn**: CT xương: đối chiếu lát dọc gần đường giữa với lát lệch sang bên. Viền là vùng hốc mũi, không phải viền của cuốn mũi. Vách ngăn, cuốn mũi trên, giữa, dưới và các ngách: chưa có nhãn. Phức hợp lỗ thông xoang nằm ở thành ngoài hốc mũi. Đây là vùng dẫn lưu, không phải một khối. Xem mục Xoang hàm trên để theo đường đi. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 775 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: air775:nasal_cavity_right.
- **Tài liệu của mục**: [hnx-nose](https://www.ncbi.nlm.nih.gov/books/NBK544232/), [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [hnx-omc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841358/), [hnx-drain](https://pmc.ncbi.nlm.nih.gov/articles/PMC7973969/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [scipy](https://scipy.org/about/).

### Hốc mũi trái

**sinonasal:11** · Cavitas nasi sinistra · Left nasal cavity · CT · lát ngang [**82 / 179**](anh/sinonasal/11.png).

- **Mô tả**: Vách ngăn chia hai hốc mũi. Phía trước có sụn vách ngăn, phía sau có mảnh thẳng đứng xương sàng ở trên và xương lá mía ở dưới. Ở thành ngoài, cuốn mũi trên và giữa thuộc xương sàng, cuốn dưới là xương riêng. Dưới mỗi cuốn là ngách cùng tên. Động mạch bướm khẩu cái góp phần cấp máu. Cảm giác chung do các nhánh V1 và V2.
- **Nhận diện và giới hạn**: Xoang sàng và xoang bướm: chưa có nhãn. Tế bào sàng trước dẫn lưu qua phễu sàng vào ngách giữa, nhóm giữa mở ở vùng bóng sàng, nhóm sau vào ngách trên. Xoang bướm nằm phía sau, đổ vào ngách bướm-sàng ở trên cuốn mũi trên. CT xương: đối chiếu lát dọc gần đường giữa với lát lệch sang bên. Viền là vùng hốc mũi, không phải viền của cuốn mũi. Vách ngăn, cuốn mũi trên, giữa, dưới và các ngách: chưa có nhãn. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 775 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: air775:nasal_cavity_left.
- **Tài liệu của mục**: [hnx-nose](https://www.ncbi.nlm.nih.gov/books/NBK544232/), [hn-sinuses](https://www.ncbi.nlm.nih.gov/books/NBK499826/), [hnx-omc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4841358/), [hnx-drain](https://pmc.ncbi.nlm.nih.gov/articles/PMC7973969/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [scipy](https://scipy.org/about/).

### Họng mũi (tỵ hầu)

**sinonasal:12** · Pars nasalis pharyngis · Nasopharynx · CT · lát ngang [**75 / 179**](anh/sinonasal/12.png).

- **Mô tả**: Họng mũi nằm sau cửa mũi sau, từ nền sọ đến khẩu cái mềm. Các nhánh của động mạch hầu lên góp phần cấp máu. Cảm giác ở phía trước lỗ vòi tai do V2, ở phía sau do IX.
- **Nhận diện và giới hạn**: Trên CT, lần hai hốc mũi về phía sau đến khoang khí chung. Đối chiếu cửa sổ mô mềm với cửa sổ xương. Nhãn chỉ là vùng họng mũi phân đoạn được, không tách riêng thành hay lỗ vòi tai. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 775 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: air775:nasopharynx.
- **Tài liệu của mục**: [hnx-pharynx](https://www.ncbi.nlm.nih.gov/books/NBK557635/), [hnx-nose](https://www.ncbi.nlm.nih.gov/books/NBK544232/), [ts2](https://zenodo.org/records/10047292), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/).

### Động mạch cảnh trong phải · một phần

**sinonasal:13** · Arteria carotis interna dextra · Right internal carotid artery · partial · CT · lát ngang [**27 / 179**](anh/sinonasal/13.png).

- **Mô tả**: Trên chỗ chia đôi động mạch cảnh chung, động mạch cảnh trong tiếp tục đi trong bao cảnh. Động mạch cảnh ngoài rời bao cảnh. Cấp máu: Mạch nuôi thành động mạch cảnh đi vào áo ngoài và phần ngoài áo giữa. Thần kinh: Ở chỗ chia đôi, xoang cảnh nhận chi phối của dây IX và X. Không coi đây là chi phối của toàn thành mạch.
- **Nhận diện và giới hạn**: Mở CT mô mềm và theo đoạn sáng qua nhiều lát. Đây chỉ là đoạn cảnh trong ở cổ mà mô hình nhận diện được. Không ngoại suy đến nền sọ, không đo khẩu kính từ viền tự động. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 776 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: vessels:internal_carotid_artery_right.
- **Tài liệu của mục**: [hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/), [hn-vasa](https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [scipy](https://scipy.org/about/).

### Động mạch cảnh trong trái · một phần

**sinonasal:14** · Arteria carotis interna sinistra · Left internal carotid artery · partial · CT · lát ngang [**25 / 179**](anh/sinonasal/14.png).

- **Mô tả**: Trên chỗ chia đôi động mạch cảnh chung, động mạch cảnh trong tiếp tục đi trong bao cảnh. Động mạch cảnh ngoài rời bao cảnh. Cấp máu: Mạch nuôi thành động mạch cảnh đi vào áo ngoài và phần ngoài áo giữa. Thần kinh: Ở chỗ chia đôi, xoang cảnh nhận chi phối của dây IX và X. Không coi đây là chi phối của toàn thành mạch.
- **Nhận diện và giới hạn**: Mở CT mô mềm và theo đoạn sáng qua nhiều lát. Đây chỉ là đoạn cảnh trong ở cổ mà mô hình nhận diện được. Không ngoại suy đến nền sọ, không đo khẩu kính từ viền tự động. Mặt nạ tạo thêm từ CT này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice sinonasal · TotalSegmentator 776 (v2.3.0-weights) · CPU, fold 0 · Apache-2.0. Mã đầu vào: vessels:internal_carotid_artery_left.
- **Tài liệu của mục**: [hn-carotid](https://www.ncbi.nlm.nih.gov/books/NBK519577/), [hn-vasa](https://pmc.ncbi.nlm.nih.gov/articles/PMC7056117/), [ta2](https://ta2viewer.openanatomy.org/), [ts2](https://zenodo.org/records/10047292), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-flow](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982243/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-vesselmodel](https://pmc.ncbi.nlm.nih.gov/articles/PMC11154560/), [ts-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/), [hn-tasks](https://raw.githubusercontent.com/wasserth/TotalSegmentator/88060518cc3d556fbcf1894d05f1d1e65de52277/README.md), [scipy](https://scipy.org/about/).

## Não, nền sọ và cổ trên

**cranial-mr · s0491**. Wasserthal, J.; Akinci D'Antonoli, T. [TotalSegmentator MRI dataset: 1296 MRI images with segmentations for 50 anatomical regions](https://zenodo.org/records/22688334), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). MRI s0491, v3.0.0, meta.csv: mri head, GR+IR, TR 1800 ms, TE 2,43 ms. Cổ trên nằm một phần trong trường ảnh. Tạo đầu tệp mới, đưa ảnh và nhãn về RAS+ 1 mm. Dùng tủy và đĩa gốc; phân đoạn não bằng SynthSeg 1.0 và mô-đun vỏ S3 2.0 trên chính s0491, giới hạn trong nhãn não gốc. Không có nhãn dây sọ, mạch, xương hay khí. Không ghép với CT. [Chi tiết xử lý](cranial-mr-provenance.json).

### Đồi thị phải

**cranial-mr:1** · Thalamus dexter · Right thalamus · MRI GR+IR · lát ngang [**127 / 217**](anh/cranial-mr/01.png).

- **Mô tả**: Mặt trong của đồi thị góp phần tạo thành bên não thất III.
- **Nhận diện và giới hạn**: Trên lát ngang, tìm khe não thất III rồi so sánh hai khối đồi thị hai bên. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Các nhánh từ động mạch não sau và động mạch thông sau tham gia cấp máu. Đường dẫn truyền: Sợi đồi thị vỏ não chuyển thông tin chọn lọc đến vỏ đại não. Định vị bằng não thất III và bao trong, không chỉ bằng màu trên mô hình. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Vào Đọc phim để học dây I–XII. Các dây, mạch máu và xoang-mũi trên MRI này chưa có nhãn. Không suy vị trí dây sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang từ viền này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:49.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-cn-book](https://www.ncbi.nlm.nih.gov/books/NBK608599/), [hn-mri](https://zenodo.org/records/22688334).

### Đồi thị trái

**cranial-mr:2** · Thalamus sinister · Left thalamus · MRI GR+IR · lát ngang [**126 / 217**](anh/cranial-mr/02.png).

- **Mô tả**: Mặt trong của đồi thị góp phần tạo thành bên não thất III.
- **Nhận diện và giới hạn**: Trên lát ngang, tìm khe não thất III rồi so sánh hai khối đồi thị hai bên. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Các nhánh từ động mạch não sau và động mạch thông sau tham gia cấp máu. Đường dẫn truyền: Sợi đồi thị vỏ não chuyển thông tin chọn lọc đến vỏ đại não. Định vị bằng não thất III và bao trong, không chỉ bằng màu trên mô hình. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Vào Đọc phim để học dây I–XII. Các dây, mạch máu và xoang-mũi trên MRI này chưa có nhãn. Không suy vị trí dây sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang từ viền này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:10.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-thalamus](https://www.ncbi.nlm.nih.gov/books/NBK542184/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-cn-book](https://www.ncbi.nlm.nih.gov/books/NBK608599/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân đuôi phải

**cranial-mr:3** · Nucleus caudatus dexter · Right caudate nucleus · MRI GR+IR · lát ngang [**140 / 217**](anh/cranial-mr/03.png).

- **Mô tả**: Nhân đuôi uốn cong quanh đồi thị, sát não thất bên.
- **Nhận diện và giới hạn**: Tìm đầu nhân đuôi trước, sau đó theo thân nhân trên các lát cao hơn. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Nhân đuôi nhận sợi dopamin từ phần đặc chất đen. Tìm trụ trước bao trong giữa nhân đuôi và nhân bèo sẫm. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:50.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân đuôi trái

**cranial-mr:4** · Nucleus caudatus sinister · Left caudate nucleus · MRI GR+IR · lát ngang [**139 / 217**](anh/cranial-mr/04.png).

- **Mô tả**: Nhân đuôi uốn cong quanh đồi thị, sát não thất bên.
- **Nhận diện và giới hạn**: Tìm đầu nhân đuôi trước, sau đó theo thân nhân trên các lát cao hơn. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Nhân đuôi nhận sợi dopamin từ phần đặc chất đen. Tìm trụ trước bao trong giữa nhân đuôi và nhân bèo sẫm. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:11.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân bèo sẫm phải

**cranial-mr:5** · Putamen dextrum · Right putamen · MRI GR+IR · lát ngang [**132 / 217**](anh/cranial-mr/05.png).

- **Mô tả**: Nhân bèo sẫm nằm ngoài nhân cầu nhạt. Hai nhân hợp thành nhân bèo.
- **Nhận diện và giới hạn**: Quan sát phần trước bao trong giữa nhân đuôi và nhân bèo sẫm trên mặt ngang. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Nhân bèo sẫm nhận sợi dopamin từ phần đặc chất đen. Không gộp cả nhân bèo vào đường viền nhân bèo sẫm. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:51.
- **Tài liệu của mục**: [hue](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân bèo sẫm trái

**cranial-mr:6** · Putamen sinistrum · Left putamen · MRI GR+IR · lát ngang [**131 / 217**](anh/cranial-mr/06.png).

- **Mô tả**: Nhân bèo sẫm nằm ngoài nhân cầu nhạt. Hai nhân hợp thành nhân bèo.
- **Nhận diện và giới hạn**: Quan sát phần trước bao trong giữa nhân đuôi và nhân bèo sẫm trên mặt ngang. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với chất trắng, chất xám thường tối hơn trên T1 và sáng hơn trên T2. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Nhân bèo sẫm nhận sợi dopamin từ phần đặc chất đen. Không gộp cả nhân bèo vào đường viền nhân bèo sẫm. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:12.
- **Tài liệu của mục**: [hue](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân cầu nhạt phải

**cranial-mr:7** · Globus pallidus dexter · Right globus pallidus · MRI GR+IR · lát ngang [**129 / 217**](anh/cranial-mr/07.png).

- **Mô tả**: Nằm giữa nhân bèo sẫm ở ngoài và trụ sau bao trong ở trong.
- **Nhận diện và giới hạn**: Đi từ ngoài vào trong qua nhân bèo sẫm rồi tìm nhân cầu nhạt trên cùng lát. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với nhân bèo sẫm, cầu nhạt thường tối hơn trên T2 và tương đối sáng trên T1. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Phần trong cầu nhạt có đường chiếu ức chế đến đồi thị. Tín hiệu T2 thấp hơn nhân bèo sẫm không tự nó xác định tổn thương. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:52.
- **Tài liệu của mục**: [hue](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Nhân cầu nhạt trái

**cranial-mr:8** · Globus pallidus sinister · Left globus pallidus · MRI GR+IR · lát ngang [**126 / 217**](anh/cranial-mr/08.png).

- **Mô tả**: Nằm giữa nhân bèo sẫm ở ngoài và trụ sau bao trong ở trong.
- **Nhận diện và giới hạn**: Đi từ ngoài vào trong qua nhân bèo sẫm rồi tìm nhân cầu nhạt trên cùng lát. CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. So với nhân bèo sẫm, cầu nhạt thường tối hơn trên T2 và tương đối sáng trên T1. Cấp máu: Nhóm hạch nền nhận máu chủ yếu từ các nhánh đậu vân của động mạch não giữa. Đây không phải bản đồ tưới máu riêng từng nhân. Đường dẫn truyền: Phần trong cầu nhạt có đường chiếu ức chế đến đồi thị. Tín hiệu T2 thấp hơn nhân bèo sẫm không tự nó xác định tổn thương. T1/T2 chỉ để tham khảo, không phải hai chuỗi của ca này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:13.
- **Tài liệu của mục**: [hue](https://bomonnoiydhue.edu.vn/storage/files/ctnao.pdf), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-basal](https://www.ncbi.nlm.nih.gov/books/NBK537141/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Hải mã phải

**cranial-mr:9** · Hippocampus dexter · Right hippocampus · MRI GR+IR · lát ngang [**106 / 217**](anh/cranial-mr/09.png).

- **Mô tả**: Hải mã nằm ở mặt trong thùy thái dương và tạo một phần sàn sừng thái dương não thất bên.
- **Nhận diện và giới hạn**: Trên mặt trán, theo hải mã ra sau từ vị trí ngay dưới và sau thể hạnh nhân. Ranh giới với mô kế cận không rõ trên mọi lát. Không đọc viền như phân khu vi thể. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:53.
- **Tài liệu của mục**: [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [ta2](https://ta2viewer.openanatomy.org/), [hippocampus-vi](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-mri](https://zenodo.org/records/22688334).

### Hải mã trái

**cranial-mr:10** · Hippocampus sinister · Left hippocampus · MRI GR+IR · lát ngang [**107 / 217**](anh/cranial-mr/10.png).

- **Mô tả**: Hải mã nằm ở mặt trong thùy thái dương và tạo một phần sàn sừng thái dương não thất bên.
- **Nhận diện và giới hạn**: Trên mặt trán, theo hải mã ra sau từ vị trí ngay dưới và sau thể hạnh nhân. Ranh giới với mô kế cận không rõ trên mọi lát. Không đọc viền như phân khu vi thể. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:17.
- **Tài liệu của mục**: [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [ta2](https://ta2viewer.openanatomy.org/), [hippocampus-vi](https://vjrnm.edu.vn/index.php/vjrnm/article/view/261), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-mri](https://zenodo.org/records/22688334).

### Thể hạnh nhân phải

**cranial-mr:11** · Corpus amygdaloideum dextrum · Right amygdala · MRI GR+IR · lát ngang [**113 / 217**](anh/cranial-mr/11.png).

- **Mô tả**: Thể hạnh nhân nằm ở phía trước và trên đầu hải mã.
- **Nhận diện và giới hạn**: Cuộn từ trước ra sau trên mặt trán để so vị trí với đầu hải mã. Ranh giới với mô kế cận không rõ trên mọi lát. Không đọc viền như phân khu vi thể. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:54.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-mri](https://zenodo.org/records/22688334).

### Thể hạnh nhân trái

**cranial-mr:12** · Corpus amygdaloideum sinistrum · Left amygdala · MRI GR+IR · lát ngang [**110 / 217**](anh/cranial-mr/12.png).

- **Mô tả**: Thể hạnh nhân nằm ở phía trước và trên đầu hải mã.
- **Nhận diện và giới hạn**: Cuộn từ trước ra sau trên mặt trán để so vị trí với đầu hải mã. Ranh giới với mô kế cận không rõ trên mọi lát. Không đọc viền như phân khu vi thể. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:18.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-mri](https://zenodo.org/records/22688334).

### Não thất bên phải

**cranial-mr:13** · Ventriculus lateralis dexter · Right lateral ventricle · MRI GR+IR · lát ngang [**118 / 217**](anh/cranial-mr/13.png).

- **Mô tả**: Mỗi bán cầu đại não có một não thất bên. Nhãn này gộp cả phần sừng dưới.
- **Nhận diện và giới hạn**: So hai não thất bên qua nhiều lát. Hai mã nguồn cho thân và sừng dưới được gộp theo từng bên. Đối chiếu lý thuyết: dịch não tủy thường tối trên T1 và sáng trên T2. Trên CT não (W/L 80/40 HU), dịch giảm đậm độ so với nhu mô. Cấp máu: Đám rối mạch mạc: động mạch mạch mạc trước và sau. Theo từng sừng qua nhiều lát, không xem chúng là những não thất riêng. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:43, SynthSeg1:44.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Não thất bên trái

**cranial-mr:14** · Ventriculus lateralis sinister · Left lateral ventricle · MRI GR+IR · lát ngang [**122 / 217**](anh/cranial-mr/14.png).

- **Mô tả**: Mỗi bán cầu đại não có một não thất bên. Nhãn này gộp cả phần sừng dưới.
- **Nhận diện và giới hạn**: So hai não thất bên qua nhiều lát. Hai mã nguồn cho thân và sừng dưới được gộp theo từng bên. Đối chiếu lý thuyết: dịch não tủy thường tối trên T1 và sáng trên T2. Trên CT não (W/L 80/40 HU), dịch giảm đậm độ so với nhu mô. Cấp máu: Đám rối mạch mạc: động mạch mạch mạc trước và sau. Theo từng sừng qua nhiều lát, không xem chúng là những não thất riêng. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:4, SynthSeg1:5.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Não thất III

**cranial-mr:15** · Ventriculus tertius · Third ventricle · MRI GR+IR · lát ngang [**119 / 217**](anh/cranial-mr/15.png).

- **Mô tả**: Khoang ở đường giữa, có một phần thành bên do đồi thị tạo nên.
- **Nhận diện và giới hạn**: Tìm khe dịch giữa hai đồi thị. Bề rộng viền nhỏ dễ thay đổi qua từng lát. Đối chiếu lý thuyết: dịch não tủy thường tối trên T1 và sáng trên T2. Trên CT não (W/L 80/40 HU), dịch giảm đậm độ so với nhu mô. Cấp máu: Đám rối mạch mạc: các động mạch mạch mạc sau. Lòng có thể chỉ là một khe mảnh. Kiểm tra lát kế cận trước khi xác định bờ. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:14.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Não thất IV

**cranial-mr:16** · Ventriculus quartus · Fourth ventricle · MRI GR+IR · lát ngang [**87 / 217**](anh/cranial-mr/16.png).

- **Mô tả**: Tiểu não, cầu não và hành não bao quanh não thất IV.
- **Nhận diện và giới hạn**: Tìm khoang dịch sau cầu não và trước tiểu não trên lát dọc giữa. Đừng nhầm viền dịch với đường đi của dây VI–VIII. Đối chiếu lý thuyết: dịch não tủy thường tối trên T1 và sáng trên T2. Trên CT não (W/L 80/40 HU), dịch giảm đậm độ so với nhu mô. Cấp máu: Đám rối mạch mạc: động mạch tiểu não trước dưới và sau dưới. Xem thêm mặt dọc để không lẫn khoang dịch với mô tiểu não phía sau. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:15.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-cn](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420596/), [hn-mri](https://zenodo.org/records/22688334).

### Thân não

**cranial-mr:17** · Truncus encephali · Brainstem · MRI GR+IR · lát ngang [**94 / 217**](anh/cranial-mr/17.png).

- **Mô tả**: Thân não gồm trung não, cầu não và hành não. Hành não liên tiếp với tủy sống.
- **Nhận diện và giới hạn**: CT não (W/L 80/40 HU): đối chiếu hai bên và các khoang dịch ở cùng mức. Ở mặt dọc, so bờ sau cầu não với dịch não thất IV tối trên T1, sáng trên T2. Cấp máu: Cầu não nhận phần lớn máu từ các nhánh động mạch nền. Hành não còn nhận các nhánh đốt sống. Đường dẫn truyền: Bó vỏ tủy là một đường vận động đi qua thân não. Nhãn gộp không xác định riêng nhân hay đường đi của các dây thần kinh sọ. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Vào Đọc phim để học dây I–XII. Các dây, mạch máu và xoang-mũi trên MRI này chưa có nhãn. Không suy vị trí dây sọ, tuyến yên, ống tai trong hoặc phức hợp lỗ thông xoang từ viền này. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:16.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hn-stem](https://www.ncbi.nlm.nih.gov/books/NBK544297/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-ventricles](https://www.ncbi.nlm.nih.gov/books/NBK532932/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-cn](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420596/), [hnx-cn-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/), [hnx-cn-book](https://www.ncbi.nlm.nih.gov/books/NBK608599/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ tiểu não

**cranial-mr:18** · Cortex cerebelli · Cerebellar cortex · MRI GR+IR · lát ngang [**63 / 217**](anh/cranial-mr/18.png).

- **Mô tả**: Dải chất xám gấp nếp bọc ngoài các nhánh chất trắng của tiểu não. Hai bên dùng chung một nhãn.
- **Nhận diện và giới hạn**: So trên lát dọc và ngang. Không suy ranh giới các nhân sâu hoặc từng lá từ mặt nạ vỏ. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Cấp máu: Ba nguồn chính: động mạch tiểu não trên, trước dưới và sau dưới. Đường dẫn truyền: Sợi rêu và sợi leo là hai đường vào chính của vỏ tiểu não. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:8, SynthSeg1:47.
- **Tài liệu của mục**: [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Chất trắng tiểu não

**cranial-mr:19** · Substantia alba cerebelli · Cerebellar white matter · MRI GR+IR · lát ngang [**81 / 217**](anh/cranial-mr/19.png).

- **Mô tả**: Từ phần trung tâm, các lá chất trắng tỏa ra dưới lớp vỏ tiểu não.
- **Nhận diện và giới hạn**: Theo các nhánh chất trắng từ phần trung tâm. Mặt nạ không tách các nhân sâu, có thể dính một phần cuống tiểu não. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Cấp máu: Ba nguồn chính: động mạch tiểu não trên, trước dưới và sau dưới. Đường dẫn truyền: Sợi rêu và sợi leo là hai đường vào chính của vỏ tiểu não. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:7, SynthSeg1:46.
- **Tài liệu của mục**: [yhn](https://yhn.edu.vn/portals/0/tailieu/chung/cautaocothe/files/basic-html/page1.html), [ta2](https://ta2viewer.openanatomy.org/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-mri](https://zenodo.org/records/22688334).

### Tủy cổ trên

**cranial-mr:20** · Medulla spinalis · Upper cervical cord · MRI GR+IR · lát ngang [**38 / 217**](anh/cranial-mr/20.png).

- **Mô tả**: Tủy sống nằm trong ống sống. Các màng tủy bao quanh tủy. Cấp máu: Một động mạch tủy trước và hai động mạch tủy sau chạy dọc tủy. Đường dẫn truyền: Các bó sợi đi lên và đi xuống trong chất trắng tủy sống.
- **Nhận diện và giới hạn**: Ở mặt dọc, lần từ hành não xuống trong ống sống. Chỉ một phần tủy cổ nằm trong ảnh. Đừng suy từng rễ hoặc dây XI từ viền tủy. MRI T2 chuyên biệt giúp đối chiếu tủy với dịch não tủy sáng. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: TotalSegmentator MRI v3.0.0 · s0491. Mã đầu vào: spinal_cord.
- **Tài liệu của mục**: [hn-cord](https://www.ncbi.nlm.nih.gov/books/NBK559056/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-spine-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7960240/), [hn-disc-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7410772/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-cn](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420596/).

### Đĩa đệm cổ trong trường chụp

**cranial-mr:21** · Discus intervertebralis · Cervical disc in field of view · MRI GR+IR · lát ngang [**14 / 217**](anh/cranial-mr/21.png).

- **Mô tả**: Đĩa đệm nằm giữa các thân đốt liền kề. Vòng sợi bao quanh nhân nhầy. Không có đĩa đệm giữa C1 và C2. Cấp máu: Trung tâm vô mạch nhận chất dinh dưỡng bằng khuếch tán. Thần kinh: Thần kinh xoang đốt sống chi phối phần sau đĩa.
- **Nhận diện và giới hạn**: Nhãn nằm gần mép dưới trường chụp, chỉ gồm phần đĩa phân biệt được. So mặt dọc và ngang, không tự gán tầng đốt. Tín hiệu đĩa trên T2 phụ thuộc độ ngậm nước. Ca này có một chuỗi GR+IR (TR 1800 ms, TE 2,43 ms). Không suy tên T1, T2 hay tình trạng dùng thuốc từ tín hiệu. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: TotalSegmentator MRI v3.0.0 · s0491. Mã đầu vào: intervertebral_discs.
- **Tài liệu của mục**: [hn-disc](https://www.ncbi.nlm.nih.gov/books/NBK470583/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [hn-disc-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7410772/), [hn-marrow](https://www.ajronline.org/doi/10.2214/AJR.09.4134), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-spine-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC7960240/).

### Chất trắng đại não

**cranial-mr:22** · Substantia alba telencephali · Cerebral white matter · MRI GR+IR · lát ngang [**146 / 217**](anh/cranial-mr/22.png).

- **Mô tả**: Chất trắng nằm dưới vỏ bán cầu, chứa các sợi trục kết nối nhiều vùng. Nhãn gộp hai bên.
- **Nhận diện và giới hạn**: So dải chất trắng với vỏ và não thất bên. Viền không mô tả riêng từng bó sợi. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 · CPU · Apache-2.0. Mã đầu vào: SynthSeg1:2, SynthSeg1:41.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy trán phải

**cranial-mr:23** · Lobus frontalis dexter (cortex) · Right frontal cortex · MRI GR+IR · lát ngang [**119 / 217**](anh/cranial-mr/23.png).

- **Mô tả**: Phía trước rãnh trung tâm và phía trên rãnh bên. Hồi trước trung tâm chứa vỏ vận động nguyên phát. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: Theo rãnh trung tâm từ phía trên rồi nhìn dải vỏ ở phía trước rãnh. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2003, SynthSeg2:S3:2012, SynthSeg2:S3:2014, SynthSeg2:S3:2017, SynthSeg2:S3:2018, SynthSeg2:S3:2019, SynthSeg2:S3:2020, SynthSeg2:S3:2024, SynthSeg2:S3:2027, SynthSeg2:S3:2028, SynthSeg2:S3:2032.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy trán trái

**cranial-mr:24** · Lobus frontalis sinister (cortex) · Left frontal cortex · MRI GR+IR · lát ngang [**119 / 217**](anh/cranial-mr/24.png).

- **Mô tả**: Phía trước rãnh trung tâm và phía trên rãnh bên. Hồi trước trung tâm chứa vỏ vận động nguyên phát. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: Theo rãnh trung tâm từ phía trên rồi nhìn dải vỏ ở phía trước rãnh. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1003, SynthSeg2:S3:1012, SynthSeg2:S3:1014, SynthSeg2:S3:1017, SynthSeg2:S3:1018, SynthSeg2:S3:1019, SynthSeg2:S3:1020, SynthSeg2:S3:1024, SynthSeg2:S3:1027, SynthSeg2:S3:1028, SynthSeg2:S3:1032.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy đỉnh phải

**cranial-mr:25** · Lobus parietalis dexter (cortex) · Right parietal cortex · MRI GR+IR · lát ngang [**145 / 217**](anh/cranial-mr/25.png).

- **Mô tả**: Nằm sau rãnh trung tâm, trước rãnh đỉnh chẩm. Hồi sau trung tâm chứa vỏ cảm giác thân thể nguyên phát. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: So dải vỏ sau rãnh trung tâm với thùy trán phía trước. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2008, SynthSeg2:S3:2022, SynthSeg2:S3:2025, SynthSeg2:S3:2029, SynthSeg2:S3:2031.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy đỉnh trái

**cranial-mr:26** · Lobus parietalis sinister (cortex) · Left parietal cortex · MRI GR+IR · lát ngang [**125 / 217**](anh/cranial-mr/26.png).

- **Mô tả**: Nằm sau rãnh trung tâm, trước rãnh đỉnh chẩm. Hồi sau trung tâm chứa vỏ cảm giác thân thể nguyên phát. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: So dải vỏ sau rãnh trung tâm với thùy trán phía trước. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1008, SynthSeg2:S3:1022, SynthSeg2:S3:1025, SynthSeg2:S3:1029, SynthSeg2:S3:1031.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy thái dương phải

**cranial-mr:27** · Lobus temporalis dexter (cortex) · Right temporal cortex · MRI GR+IR · lát ngang [**92 / 217**](anh/cranial-mr/27.png).

- **Mô tả**: Dưới rãnh bên, tiếp giáp các thùy trán và đỉnh qua rãnh này. Hồi thái dương trên liên quan thính giác. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: Dùng mặt trán để tách phần vỏ ở ngoài khỏi hải mã ở trong. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2001, SynthSeg2:S3:2006, SynthSeg2:S3:2007, SynthSeg2:S3:2009, SynthSeg2:S3:2015, SynthSeg2:S3:2016, SynthSeg2:S3:2030, SynthSeg2:S3:2033, SynthSeg2:S3:2034.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy thái dương trái

**cranial-mr:28** · Lobus temporalis sinister (cortex) · Left temporal cortex · MRI GR+IR · lát ngang [**95 / 217**](anh/cranial-mr/28.png).

- **Mô tả**: Dưới rãnh bên, tiếp giáp các thùy trán và đỉnh qua rãnh này. Hồi thái dương trên liên quan thính giác. Các động mạch não trước, giữa và sau lần lượt cấp máu chủ yếu cho mặt trước trong, mặt ngoài và mặt sau dưới của bán cầu. Đây không phải bản đồ tưới máu.
- **Nhận diện và giới hạn**: Dùng mặt trán để tách phần vỏ ở ngoài khỏi hải mã ở trong. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1001, SynthSeg2:S3:1006, SynthSeg2:S3:1007, SynthSeg2:S3:1009, SynthSeg2:S3:1015, SynthSeg2:S3:1016, SynthSeg2:S3:1030, SynthSeg2:S3:1033, SynthSeg2:S3:1034.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy chẩm phải

**cranial-mr:29** · Lobus occipitalis dexter (cortex) · Right occipital cortex · MRI GR+IR · lát ngang [**109 / 217**](anh/cranial-mr/29.png).

- **Mô tả**: Nằm sau rãnh đỉnh chẩm ở phía sau bán cầu, tham gia xử lý thị giác. Động mạch não sau cấp máu cho thùy chẩm.
- **Nhận diện và giới hạn**: Dùng mặt dọc để so với phần vỏ đỉnh phía trước và tiểu não ở dưới. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2005, SynthSeg2:S3:2011, SynthSeg2:S3:2013, SynthSeg2:S3:2021.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy chẩm trái

**cranial-mr:30** · Lobus occipitalis sinister (cortex) · Left occipital cortex · MRI GR+IR · lát ngang [**101 / 217**](anh/cranial-mr/30.png).

- **Mô tả**: Nằm sau rãnh đỉnh chẩm ở phía sau bán cầu, tham gia xử lý thị giác. Động mạch não sau cấp máu cho thùy chẩm.
- **Nhận diện và giới hạn**: Dùng mặt dọc để so với phần vỏ đỉnh phía trước và tiểu não ở dưới. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1005, SynthSeg2:S3:1011, SynthSeg2:S3:1013, SynthSeg2:S3:1021.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy đảo phải

**cranial-mr:31** · Insula dextra (cortex) · Right insular cortex · MRI GR+IR · lát ngang [**126 / 217**](anh/cranial-mr/31.png).

- **Mô tả**: Nằm sâu ở đáy rãnh bên dưới các nắp trán, đỉnh và thái dương. Vỏ đảo tham gia xử lý vị giác và cảm giác. Nhiều nhánh cấp máu đến từ đoạn M2 động mạch não giữa.
- **Nhận diện và giới hạn**: Lần vào sâu theo rãnh bên. Không nhầm dải vỏ này với nhân bèo sẫm ở sâu hơn. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2035.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ thùy đảo trái

**cranial-mr:32** · Insula sinistra (cortex) · Left insular cortex · MRI GR+IR · lát ngang [**125 / 217**](anh/cranial-mr/32.png).

- **Mô tả**: Nằm sâu ở đáy rãnh bên dưới các nắp trán, đỉnh và thái dương. Vỏ đảo tham gia xử lý vị giác và cảm giác. Nhiều nhánh cấp máu đến từ đoạn M2 động mạch não giữa.
- **Nhận diện và giới hạn**: Lần vào sâu theo rãnh bên. Không nhầm dải vỏ này với nhân bèo sẫm ở sâu hơn. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1035.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hn-insula](https://www.ncbi.nlm.nih.gov/books/NBK570606/), [deep](https://pmc.ncbi.nlm.nih.gov/articles/PMC4202840/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ hồi đai phải

**cranial-mr:33** · Gyrus cinguli dexter (cortex) · Right cingulate cortex · MRI GR+IR · lát ngang [**128 / 217**](anh/cranial-mr/33.png).

- **Mô tả**: Ở mặt trong bán cầu, hồi đai vòng quanh gối rồi đi trên thân thể chai đến eo hồi đai. Nhánh của động mạch não trước góp phần cấp máu.
- **Nhận diện và giới hạn**: Ở lát dọc cạnh đường giữa, tách dải vỏ khỏi thể chai. Viền gộp vùng đai trước, sau và eo, không đại diện toàn bộ thùy viền. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:2002, SynthSeg2:S3:2010, SynthSeg2:S3:2023, SynthSeg2:S3:2026.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-cingulate](https://www.ncbi.nlm.nih.gov/books/NBK537077/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

### Vỏ hồi đai trái

**cranial-mr:34** · Gyrus cinguli sinister (cortex) · Left cingulate cortex · MRI GR+IR · lát ngang [**140 / 217**](anh/cranial-mr/34.png).

- **Mô tả**: Ở mặt trong bán cầu, hồi đai vòng quanh gối rồi đi trên thân thể chai đến eo hồi đai. Nhánh của động mạch não trước góp phần cấp máu.
- **Nhận diện và giới hạn**: Ở lát dọc cạnh đường giữa, tách dải vỏ khỏi thể chai. Viền gộp vùng đai trước, sau và eo, không đại diện toàn bộ thùy viền. Chỉ tô dải vỏ phân đoạn được, không tô toàn bộ thùy hay chất trắng bên dưới. Đường phân vùng tự động có thể cắt qua rãnh. Đối chiếu lý thuyết: chất xám thường tối hơn chất trắng trên T1, sáng hơn trên T2. CT não: W/L 80/40 HU. Viền do SynthSeg tạo trên chính MRI này, không phải nhãn gốc. Nhãn tự động, chưa được chuyên gia xác nhận. Cấu trúc nhỏ và bờ mảnh dễ sai.
- **Dữ liệu nhãn**: AnatoSlice s0491 · SynthSeg 1.0 + 2.0 S3 (ONNX) · CPU · Apache-2.0. Mã đầu vào: SynthSeg2:S3:1002, SynthSeg2:S3:1010, SynthSeg2:S3:1023, SynthSeg2:S3:1026.
- **Tài liệu của mục**: [hn-cortex](https://www.ncbi.nlm.nih.gov/books/NBK549789/), [hnx-cingulate](https://www.ncbi.nlm.nih.gov/books/NBK537077/), [hnx-synth](https://pmc.ncbi.nlm.nih.gov/articles/PMC10154424/), [hnx-synth-code](https://raw.githubusercontent.com/BBillot/SynthSeg/2a2aa3bbfccb83f8253a51ca8b329b9938a2646d/README.md), [hn-mrpaper](https://pubmed.ncbi.nlm.nih.gov/39964271/), [scipy](https://scipy.org/about/), [hnx-parc](https://pmc.ncbi.nlm.nih.gov/articles/PMC9992854/), [hnx-lobes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907890/), [hn-ct](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808021/), [mr-signal](https://pmc.ncbi.nlm.nih.gov/articles/PMC11308535/table/t1/), [wl-other](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564819/table/diagnostics-16-02776-t001/), [temporal](https://pmc.ncbi.nlm.nih.gov/articles/PMC6122279/), [hn-cerebellum](https://www.ncbi.nlm.nih.gov/books/NBK538167/), [ta2](https://ta2viewer.openanatomy.org/), [hn-mri](https://zenodo.org/records/22688334).

## Ổ mắt phải và dây II · atlas

**orbit-mr · MR-Eye-v3**. Barranco Hernandez, J.; Luyken, A. K.; Stachs, P.; Esteban, O.; Aleman-Gomez, Y.; Streckenbach, F.; Stachs, O.; Langner, S.; Franceschiello, B.; Bach Cuadra, M. [MR-Eye atlas: a large-scale atlas of the eye based on T1-weighted MR imaging](https://zenodo.org/records/20414338), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atlas T1 trung bình của ổ mắt phải, không phải ảnh một người. Không đồng bộ với MRI não hay CT. Chỉ dùng bản v3, ảnh kết hợp và phân đoạn thủ công gốc, không dùng mô hình. Hiệu chỉnh độ nghiêng RAS+ 1 mm, thu gọn vùng, nhân tín hiệu với 1.000 rồi làm tròn, thay đầu tệp, lấy mẫu lại nhãn theo láng giềng gần nhất và dựng lưới. Không chuyển nhãn sang ca khác. [Chi tiết xử lý](orbit-mr-provenance.json).

### Thể thủy tinh phải

**orbit-mr:1** · Lens dextra · Right lens · MRI T1 · lát ngang [**30 / 55**](anh/orbit-mr/01.png).

- **Mô tả**: Ở sau mống mắt và đồng tử, trước khoang dịch kính. Các sợi dây chằng treo nối thể thủy tinh với thể mi và tham gia điều tiết.
- **Nhận diện và giới hạn**: Trên atlas T1, tìm hình nhỏ phía trước trong nhãn cầu. Xem thêm mặt dọc để tránh nhầm với bề mặt ngoài. Không có nhãn riêng cho mống mắt. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:1_lens.
- **Tài liệu của mục**: [hnx-eye](https://www.ncbi.nlm.nih.gov/books/NBK482428/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Nhãn cầu phải · trừ thể thủy tinh

**orbit-mr:2** · Bulbus oculi dexter · Right globe excluding the lens · MRI T1 · lát ngang [**29 / 55**](anh/orbit-mr/02.png).

- **Mô tả**: Trong ổ mắt, phía trước đoạn dây thị giác được tô. Võng mạc ở lớp trong. Các nhánh động mạch mắt cấp máu cho nhãn cầu.
- **Nhận diện và giới hạn**: Xem cả nhãn thể thủy tinh trên mặt cắt ngang T1. Mã nhãn cầu không bao gồm mã thể thủy tinh và không phân tách các lớp thành hay dịch kính. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:2_globe.
- **Tài liệu của mục**: [hnx-eye](https://www.ncbi.nlm.nih.gov/books/NBK482428/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Dây thị giác phải (II) · một đoạn

**orbit-mr:3** · Nervus opticus dexter · Right optic nerve (II), segment · MRI T1 · lát ngang [**31 / 55**](anh/orbit-mr/03.png).

- **Mô tả**: Dẫn tín hiệu thị giác từ võng mạc. Dây II đi ra sau trong ổ mắt, qua ống thị giác về giao thoa thị giác. Viền chỉ phần có nhãn sau nhãn cầu, không phải toàn bộ đường thị giác.
- **Nhận diện và giới hạn**: Atlas T1 trung bình của ổ mắt phải, không phải ảnh một người. Không đồng bộ với MRI não hay CT. Theo dải sau nhãn cầu trên lát ngang và đối chiếu mặt trán. Để khảo sát chi tiết có thể dùng T2 xóa mỡ hoặc STIR chuyên biệt. Các chuỗi đó không nằm trong atlas. Không suy bao thần kinh, ống thị giác hay giao thoa từ viền. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:3_optic_nerve.
- **Tài liệu của mục**: [hnx-cn](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420596/), [hnx-eye](https://www.ncbi.nlm.nih.gov/books/NBK482428/), [hnx-cn-book](https://www.ncbi.nlm.nih.gov/books/NBK608599/), [hnx-globe](https://pmc.ncbi.nlm.nih.gov/articles/PMC5007393/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Mỡ trong nón cơ phải

**orbit-mr:4** · Corpus adiposum orbitae (intra conum) · Right intraconal fat · MRI T1 · lát ngang [**25 / 55**](anh/orbit-mr/04.png).

- **Mô tả**: Nằm trong nón tạo bởi các cơ thẳng, quanh đoạn dây thị giác ở ổ mắt. Mỡ ổ mắt đệm cho các thành phần trong ổ mắt.
- **Nhận diện và giới hạn**: Trên mặt trán T1, tìm mỡ sáng ở phía trong bốn cơ thẳng. Vùng này không phải một khối đặc. Không dùng bờ mỡ để suy vị trí mạch. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:4_intraconal_fat.
- **Tài liệu của mục**: [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Mỡ ngoài nón cơ phải

**orbit-mr:5** · Corpus adiposum orbitae (extra conum) · Right extraconal fat · MRI T1 · lát ngang [**17 / 55**](anh/orbit-mr/05.png).

- **Mô tả**: Phần mỡ ổ mắt ở ngoài nón cơ, tiếp giáp mặt ngoài các cơ vận nhãn. Nhãn không gồm toàn bộ khoang ngoài nón.
- **Nhận diện và giới hạn**: Lần quanh các cơ thẳng ở mặt trán T1, rồi so với mỡ trong nón. Không đồng nhất phần sáng ngoài nón với tuyến lệ. Tuyến lệ chưa có nhãn. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:5_extraconal_fat.
- **Tài liệu của mục**: [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Cơ thẳng ngoài mắt phải

**orbit-mr:6** · Musculus rectus lateralis bulbi oculi dextri · Right lateral rectus · MRI T1 · lát ngang [**27 / 55**](anh/orbit-mr/06.png).

- **Mô tả**: Phía thái dương của nhãn cầu, giúp đưa mắt ra ngoài. Dây VI chi phối. Cơ nhận nhánh từ động mạch lệ.
- **Nhận diện và giới hạn**: Mặt trán T1: so bốn cơ thẳng quanh dây II rồi lần cơ về phía nhãn cầu. Không lấy viền cơ làm nhãn cho dây chi phối, chỗ bám hay gân riêng. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:6_lateral_rectus_muscle.
- **Tài liệu của mục**: [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-eom](https://www.ncbi.nlm.nih.gov/books/NBK519565/), [hnx-cn-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Cơ thẳng trong mắt phải

**orbit-mr:7** · Musculus rectus medialis bulbi oculi dextri · Right medial rectus · MRI T1 · lát ngang [**28 / 55**](anh/orbit-mr/07.png).

- **Mô tả**: Phía mũi của nhãn cầu, giúp đưa mắt vào trong. Nhánh dưới dây III chi phối. Các nhánh cơ của động mạch mắt góp phần cấp máu nhóm cơ vận nhãn.
- **Nhận diện và giới hạn**: Mặt trán T1: so bốn cơ thẳng quanh dây II rồi lần cơ về phía nhãn cầu. Không lấy viền cơ làm nhãn cho dây chi phối, chỗ bám hay gân riêng. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:7_medial_rectus_muscle.
- **Tài liệu của mục**: [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-eom](https://www.ncbi.nlm.nih.gov/books/NBK519565/), [hnx-cn-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Cơ thẳng dưới mắt phải

**orbit-mr:8** · Musculus rectus inferior bulbi oculi dextri · Right inferior rectus · MRI T1 · lát ngang [**22 / 55**](anh/orbit-mr/08.png).

- **Mô tả**: Bên dưới nhãn cầu, giúp đưa mắt xuống. Nhánh dưới dây III chi phối. Các nhánh cơ của động mạch mắt góp phần cấp máu nhóm cơ vận nhãn.
- **Nhận diện và giới hạn**: Mặt trán T1: so bốn cơ thẳng quanh dây II rồi lần cơ về phía nhãn cầu. Không lấy viền cơ làm nhãn cho dây chi phối, chỗ bám hay gân riêng. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:8_inferior_rectus_muscle.
- **Tài liệu của mục**: [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-eom](https://www.ncbi.nlm.nih.gov/books/NBK519565/), [hnx-cn-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).

### Cơ thẳng trên mắt phải

**orbit-mr:9** · Musculus rectus superior bulbi oculi dextri · Right superior rectus · MRI T1 · lát ngang [**40 / 55**](anh/orbit-mr/09.png).

- **Mô tả**: Phía trên nhãn cầu, dưới cơ nâng mi trên. Giúp đưa mắt lên. Nhánh trên dây III chi phối. Các nhánh cơ của động mạch mắt góp phần cấp máu nhóm cơ vận nhãn.
- **Nhận diện và giới hạn**: Mặt trán T1: so bốn cơ thẳng quanh dây II rồi lần cơ về phía nhãn cầu. Không lấy viền cơ làm nhãn cho dây chi phối, chỗ bám hay gân riêng. Mặt nạ thủ công của MR-Eye v3. Bản lấy mẫu lại chưa được chuyên gia xác nhận. Mốc nhỏ có thể lệch ở bờ.
- **Dữ liệu nhãn**: MR-Eye v3 · combined · 3_manual_seg.nii.gz. Mã đầu vào: 3_manual_seg:9_superior_rectus_muscle.
- **Tài liệu của mục**: [hnx-orbit-anat](https://www.ncbi.nlm.nih.gov/books/NBK539843/), [hnx-orbit-eom](https://www.ncbi.nlm.nih.gov/books/NBK519565/), [hnx-cn-mr](https://pmc.ncbi.nlm.nih.gov/articles/PMC9431917/), [hnx-orbit-t1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7342734/), [hnx-orbit-paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC13327317/), [scipy](https://scipy.org/about/), [ta2](https://ta2viewer.openanatomy.org/), [hnx-orbit](https://zenodo.org/records/20414338).
