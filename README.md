# Lạc Long Quân: truyện giấy diệt ba yêu tinh

Game web 2D phong cách sách giấy pop-up, vẽ hoàn toàn bằng code trên nền [papercraft](https://github.com/xikhar/papercraft) (MIT, xem `vendor/papercraft/LICENSE`).
Mở đầu, ba chương (mỗi chương hai trang đi cảnh và một trận trùm), trang kết.

- `npm install`, `npm run build` tạo `dist/index.html`: một tệp duy nhất, chạy được khi không có mạng.
- `node scripts/walk.mjs <mã trang> <thư mục ảnh> [lose]`: chơi tự động một trang bằng phím thật (cần Playwright). Mã trang nằm trong `src/chapters/index.js`.
- `node scripts/play.mjs win|lose|ui|phone <thư mục ảnh>`: trận Ngư tinh, bìa, tạm dừng, lưu tiến trình, điện thoại.
- `node scripts/look.mjs <thư mục ảnh> <mã trang> <giây,giây>`: chụp nhanh một trang.
- Lời kể: `src/text/vi.js`. Hình: `src/art/`. Trang và trùm: `src/chapters/`. Khung chung của trang: `src/game/page.js`. Sân khấu giấy: `src/engine/stage.js`.
