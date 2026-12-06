U&I SMART C/O – BẢN XỬ LÝ CHỨNG TỪ TỔNG QUÁT V4
================================================
Cài đặt / cập nhật GitHub Pages:
1. Giải nén ZIP. Sao lưu dữ liệu hiện tại ở mục 13 (JSON xuất dữ liệu; chưa có nút nhập lại).
2. Tải app.js, universal.js, index.html, style.css và README.txt trực tiếp vào thư mục gốc của repository hiện tại (không tải ZIP).
3. Commit changes, kiểm tra Actions, mở lại link cũ, Ctrl+F5. Dòng BẢN XỬ LÝ CHỨNG TỪ TỔNG QUÁT V4 ở mục 05 xác nhận giao diện mới.
Có thể mở thư mục bằng VS Code và Live Server.

Sử dụng: tạo khách hàng, hồ sơ, chọn hồ sơ ở mục 05. Chọn nhiều tệp một lần bằng Ctrl/Shift. Web đọc tệp đầu, gợi ý loại chứng từ; kiểm tra loại, dữ liệu và các dòng hàng, xác nhận lưu. Tệp kế tiếp tự mở. Có nút thêm/xóa dòng và mở tệp kế tiếp (bỏ qua tệp chưa lưu nếu xác nhận). Mục 06 xem đối chiếu và so sánh tổng số lượng các bảng có cùng đơn vị. Không tự ghép các SKU với dòng C/O đã gộp.

Hỗ trợ: PDF có chữ (PDF.js), ảnh và PDF scan (Tesseract.js; bấm OCR PDF scan nếu cần), DOCX (Mammoth), XLS/XLSX (SheetJS), TXT/CSV/JSON. Cần Internet để tải các thư viện. DOCX/Excel đọc văn bản; CSV/tab có hàng tiêu đề phù hợp có thể nhận diện bảng. Bảng Invoice PDF dựa trên vị trí cột và kiểm tra số lượng x đơn giá, Form E dùng bố cục ô. Các loại chứng từ khác chủ yếu nhận diện nhãn, chưa đọc được mọi bảng PDF. Không có AI tạo sinh, không API key, không backend, không kết nối eCoSys. Không bảo đảm mọi bố cục đọc đầy đủ; không suy ra mã HS hoặc tiêu chí xuất xứ khi không có nguồn. Kiểm tra dữ liệu với chứng từ gốc trước khi lưu.

Giữ 13 chức năng, mã HS 8 số trên hồ sơ, 6 hoặc 8 số trên chứng từ. Danh mục nhóm hàng mở rộng. Giữ khóa LocalStorage smart-co-v1. Dữ liệu mỗi trình duyệt lưu riêng, chưa đồng bộ; tệp đính kèm tối đa 1 MB, tệp đọc tối đa 20 MB, PDF 50 trang, OCR PDF 10 trang/lần. Nếu bộ nhớ đầy thì sao lưu và giải phóng dung lượng trước khi lưu tiếp; không xóa dữ liệu nếu chưa sao lưu. Chỉ dùng dữ liệu giả lập hoặc đã ẩn thông tin mật. Không tải hồ sơ công ty lên repository công khai.

KIỂM THỬ: node --check app.js và universal.js; chạy bộ nhận diện bằng tọa độ văn bản trích từ 3 PDF do người dùng cung cấp, nhận diện 1/25/5 dòng tương ứng; tổng Invoice 4.056 USD và 939,43 USD, Form E 25 chiếc. Kiểm thử bảng CSV giả lập 2 dòng. Chưa chạy thử tải thư viện CDN, OCR hoặc Office trực tiếp trên GitHub Pages; kiểm thử UI trình duyệt bị chặn bởi môi trường. Không đưa PDF thực tế hay dữ liệu trích từ chúng vào bộ mã nguồn.
