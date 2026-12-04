U&I SMART C/O – BẢN DEMO HỌC TẬP
=================================
Cách chạy trên Windows bằng Visual Studio Code
1. Giải nén ZIP thành thư mục smart-co.
2. Mở VS Code > File > Open Folder > chọn smart-co.
3. Mở Extensions (Ctrl+Shift+X), tìm Live Server, cài extension của Ritwick Dey.
4. Mở index.html, nhấp chuột phải > Open with Live Server (hoặc bấm Go Live).
   Trình duyệt sẽ mở dashboard. Không cần Node.js, không cần API key hoặc hosting.
   Nếu không cài Live Server, có thể mở index.html trực tiếp bằng trình duyệt;
   tùy trình duyệt, khả năng lưu localStorage trên file:// có thể khác nhau.

Mã nguồn
- index.html: cấu trúc giao diện, menu, hộp thoại.
- style.css: bố cục, màu sắc, giao diện responsive.
- app.js: 13 chức năng, dữ liệu mô phỏng, tính toán và lưu localStorage.

Thử nghiệm
- Mục 02: tạo/sửa hồ sơ. Mục 03: quản lý khách hàng.
- Mục 04: đánh dấu checklist; mục 01 và 11 tự cập nhật.
- Mục 05: chọn hồ sơ, Nạp mẫu > Trích xuất theo mẫu > kiểm tra > lưu.
  Chọn ảnh JPG/PNG dưới 1 MB rồi bấm OCR ảnh (tùy chọn) nếu có Internet.
  OCR dùng Tesseract.js 5.1.1, tải thư viện từ CDN, nhận diện trong trình duyệt;
  chỉ thử ảnh mô phỏng. Có thể không chạy nếu mạng/CDN bị chặn.
  TXT/CSV dạng nhãn:giá trị và JSON có khóa phù hợp đọc trực tiếp.
  PDF/DOCX/XLSX chỉ đính kèm, dán nội dung đã sao chép để trích xuất.
- Mục 06: chọn hồ sơ DEMO-001 để xem khác biệt trọng lượng 500/510.
- Mục 08: chọn DEMO-003, FOB=100 và VNM=45; RVC=55%.
- Mục 10: ghi nhận thời điểm và nguồn. Mục 12: xác nhận bản nháp.
- Mục 13: xuất CSV mở bằng Excel; In / lưu PDF bằng hộp thoại trình duyệt.
  Sao lưu JSON chỉ xuất dữ liệu, chưa có chức năng nhập lại.
  Khôi phục dữ liệu mẫu sẽ xóa dữ liệu đã nhập; cần xác nhận.

GIỚI HẠN
Mẫu gồm ba hồ sơ giả lập theo nhóm hàng gỗ, may mặc, hạt nhựa tái sinh.
Không dùng số liệu giả lập như số liệu thực tế của U&I Logistics.
Không kết nối eCoSys, không ký số, không thực hiện cấp C/O thật.
Danh mục HS/PSR minh họa, không phải dữ liệu pháp luật đã xác minh.
KPI chỉ tính trên mốc có dữ liệu; hạn nội bộ do người dùng đặt.
Không có máy chủ, tài khoản đăng nhập hoặc phân quyền bảo mật thật.
Dữ liệu cục bộ trên từng trình duyệt; có thể mất nếu xóa dữ liệu trang.
Dung lượng localStorage giới hạn; mỗi tệp đính kèm tối đa 1 MB.
Không tải chứng từ mật hay dữ liệu cá nhân thực vào bản demo.
OCR qua CDN chưa kiểm tra được trong môi trường tạo bản demo.

Thư viện OCR tham khảo: https://github.com/naptha/tesseract.js
