# Lạc Long Quân: truyện giấy diệt ba yêu tinh

Game web 2D phong cách sách giấy pop-up, vẽ hoàn toàn bằng code trên nền [papercraft](https://github.com/xikhar/papercraft) (MIT, xem `vendor/papercraft/LICENSE`).
Mở đầu, ba chương (mỗi chương hai trang đi cảnh và một trận trùm), trang kết.

![Trang bìa: Lạc Long Quân trên thuyền giữa Biển Đông](docs/bia.jpg)

## Ba yêu tinh

### Chương một: Ngư tinh ở Biển Đông

Đóng thuyền, rèn sắt theo nhịp, rồi ném ba khối sắt nung đỏ vào miệng con cá nuốt thuyền.

| Bãi rèn | Trận Ngư tinh |
| --- | --- |
| ![Rèn sắt: gõ khi vòng mực chạm vành vàng](docs/ren-sat.jpg) | ![Ngư tinh há miệng trước mũi thuyền](docs/ngu-tinh.jpg) |

### Chương hai: Hồ tinh ở Long Biên

Người có thể giả, nhưng cái bóng thì không. Tìm kẻ có bóng mọc đuôi, rồi phá ba cửa nước để nhấn chìm hang cáo.

| Cáo giả dạng dân làng | Hồ tinh phân thân |
| --- | --- |
| ![Đồng thu Long Biên, ba người có bóng mọc đuôi](docs/ho-tinh-gia-dang.jpg) | ![Ba con cáo, chỉ một con có bóng xòe chín đuôi](docs/ho-tinh.jpg) |

### Chương ba: Mộc tinh ở Phong Châu

Một mình đánh trăm ngày không thắng. Kinh Dương Vương giữ rễ, Lạc Long Quân đánh trống đồng cho yêu tinh khiếp sợ.

| Đêm giữ lửa | Trận Mộc tinh |
| --- | --- |
| ![Thắp các cột đuốc trong rừng đêm](docs/giu-lua.jpg) | ![Kinh Dương Vương giữ rễ, Lạc Long Quân đánh trống đồng](docs/moc-tinh.jpg) |

### Kết truyện: hợp lực trừ họa

![Trang bản đồ kết truyện với hai cha con và dân làng](docs/ket.jpg)

## Cách chơi

Tải `dist/index.html` về và mở bằng trình duyệt.

| Phím | Việc |
| --- | --- |
| `W A S D` hoặc phím mũi tên | đi |
| `Space` hoặc `J` | đánh, nhặt, ném |
| `K` hoặc `Shift` | lướt né |
| `Esc` | tạm dừng |

Điện thoại có cần ảo và hai nút bấm. Game tự lưu chỗ đang chơi.

## Phát triển

- `npm install`, `npm run build` tạo `dist/index.html`: một tệp duy nhất, chạy được khi không có mạng.
- `node scripts/walk.mjs <mã trang> <thư mục ảnh> [lose]`: chơi tự động một trang bằng phím thật (cần Playwright). Mã trang nằm trong `src/chapters/index.js`.
- `node scripts/play.mjs win|lose|ui|phone <thư mục ảnh>`: trận Ngư tinh, bìa, tạm dừng, lưu tiến trình, điện thoại.
- `node scripts/look.mjs <thư mục ảnh> <mã trang> <giây,giây>`: chụp nhanh một trang.
- Lời kể: `src/text/vi.js`. Hình: `src/art/`. Trang và trùm: `src/chapters/`. Khung chung của trang: `src/game/page.js`. Sân khấu giấy: `src/engine/stage.js`.
- `node scripts/readme-shots.mjs`: chụp lại các ảnh trong `docs/`.

## Nguồn truyện

Phóng tác từ *Lĩnh Nam chích quái* và truyện dân gian. Các bản kể khác nhau: bản Hán văn chép Kinh Dương Vương đánh Mộc tinh, truyện dân gian thường kể là Lạc Long Quân; ở đây hai cha con cùng ra trận.
