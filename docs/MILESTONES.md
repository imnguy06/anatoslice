# AnatoSlice | Biên bản nghiệm thu

Mỗi ảnh được chụp từ bản chạy tại mốc tương ứng, không dùng để vẽ lát CT trong trình xem. Thời gian và sai số kiểm thử kỹ thuật không phải kết quả thẩm định lâm sàng.

## A. Dữ liệu và hệ tọa độ

Chạy `npm ci && npm run dev`, mở đường dẫn `anatoslice/docs/qa/` ở máy cục bộ. Đối chiếu các giao tuyến của GLB đã giải nén với CT qua [ảnh mốc A](milestones/a.png) và [bảng sai số](qa/thorax.json).

- Nguồn mới: [Wasserthal, 2023, dữ liệu phiên bản 2.0.1](https://zenodo.org/records/10047292), [Wasserthal và cộng sự, 2023, bài báo mô tả phiên bản 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC10546353/). Giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- 17/17 Vitest; lint đạt; `npm run check:refs` đạt 2 nguồn ở mức dữ liệu, chưa nạp nội dung học. Crossref và PubMed E-utilities đã đối chiếu bài báo. DOI Zenodo do DataCite cấp, Crossref trả 404, đối chiếu bằng DataCite.
- 30 cấu trúc trên 237 × 191 × 211 voxel. RAS+, 1,5 mm đẳng hướng. GLB 1.198.524 byte. Bỏ lần làm mượt sau giảm tam giác vì làm xê dịch các đỉnh nối với cạnh dài. Kiểm lại 267.633 mẫu sau giải nén: P95 0,3617 mm; lớn nhất 0,8429 mm tới trường khoảng cách nội suy của nhãn. Không phải khoảng cách Hausdorff hay sai số so với giải phẫu thật.
