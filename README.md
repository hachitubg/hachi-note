# Hachi Note

[Mở Hachi Note](https://hachitubg.github.io/hachi-note/)

Sổ tay tiếng Hàn dùng ngón tay hoặc bút cảm ứng. Có khung viết phóng đại, 36 bài hội thoại, thẻ từ và 5 trò luyện tập. Giọng đọc tiếng Hàn dùng Web Speech API của thiết bị. Có thể tự thu giọng để đối chiếu trong một lượt học.

## Dùng trên iPhone

1. Mở đường dẫn trên trong Safari. Chọn Chia sẻ → Thêm vào Màn hình chính. Bật “Mở dưới dạng ứng dụng web” nếu có.
2. Mở từ biểu tượng Hachi Note trước khi nhập dữ liệu. Để đổi tên hiển thị, chọn hình đại diện.
3. Nếu chuyển từ bản cũ, trên thiết bị và trình duyệt đã dùng, chọn Cài đặt → Sao lưu sổ và tiến độ học. Trên bản mới, chọn Cài đặt → Phục hồi từ bản sao và chọn tệp JSON. Phục hồi thay thế dữ liệu hiện tại, hãy sao lưu trước khi nhập.
4. Khi học, chọn Lộ trình → Bài 01 → Đóng vai. Bạn có thể luyện nói mà không bật mic.

## Dữ liệu cá nhân

Sổ, danh sách từ và tiến độ lưu trong IndexedDB của trình duyệt. Mỗi địa chỉ gốc hoặc môi trường mở ứng dụng có thể có vùng lưu trữ riêng. Sao lưu định kỳ, đặc biệt trước khi đổi máy hoặc xóa dữ liệu trình duyệt. Đừng đưa tệp sao lưu vào kho mã công khai. Ứng dụng không có máy chủ đồng bộ sổ.

## Chạy và cập nhật

Trang tĩnh HTML, CSS và JavaScript. Tại thư mục dự án, chạy `python3 -m http.server 8080` rồi truy cập `http://localhost:8080/`. Mic cần HTTPS hoặc localhost.

GitHub Pages dùng **Deploy from a branch → main → / (root)**. Khi đẩy thay đổi lên main, GitHub Pages tự xuất bản. Không cần chạy lệnh đóng gói hay khóa dịch vụ. Xem trạng thái trong Actions. Giữ đường dẫn tương đối để ứng dụng chạy trong thư mục con. Khi thay đổi định dạng dữ liệu, kiểm tra khả năng phục hồi bản sao cũ và cập nhật hàm chuyển đổi dữ liệu.

- Bài học nằm trong `lessons.js`, giao diện bài học trong `school.js`, trò chơi trong `arcade.js`.
- Viết tay nằm trong `writer.js` và `pad.js`. Phát âm nằm trong `listen.js`.
- Phông chữ [Nunito](nunito-license.txt) theo SIL Open Font License 1.1.
