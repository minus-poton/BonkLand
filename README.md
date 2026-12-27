# BonkLand

Mở `index.html` trên trình duyệt có hỗ trợ WebP. Khi đưa game lên máy chủ tĩnh, giữ nguyên `index.html`, `game.js` và thư mục `assets/` cùng cấp. Game chạy trực tiếp, không cần cài Node.js hay biên dịch.

| Thao tác | Điều khiển |
| --- | --- |
| Di chuyển | W, A, S, D |
| Ngắm và đánh | Di chuột và nhấp trái, tối đa ba đòn liên tiếp |
| Né | Space theo hướng chạy hoặc hướng chuột khi đứng yên |
| Tạm dừng | P hoặc chuyển sang cửa sổ khác |
| Tiếp tục | P hoặc nhấp vào sân |
| Đặt lại tỷ số | R |

## Hiệu năng

Trình duyệt tải ảnh sân và nhân vật đứng yên trước. Game bắt đầu nhận điều khiển khi giải mã xong toàn bộ hoạt ảnh. Các tệp WebP giữ nguyên dữ liệu ảnh từ phiên bản trước.

Game lưu nền sân ở kích thước 1200 × 800 và chỉ khôi phục vùng từng chứa nhân vật, thanh máu, bóng hoặc số sát thương. Khi thêm hiệu ứng, cần tính cả vùng hiệu ứng có thể vẽ ra ngoài nhân vật. Bài kiểm thử trên Chromium so sánh từng pixel với cách vẽ lại toàn sân.

## Kiểm thử

Dùng Node.js 20 trở lên và chạy các lệnh sau trong thư mục dự án.

```sh
npm ci
npx playwright install chromium
npm test
```

Nếu máy đã cài Chromium, có thể bỏ qua lệnh cài trình duyệt và chạy `CHROMIUM_PATH=/usr/bin/chromium npm test` trên Linux.
