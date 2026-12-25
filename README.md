# BonkLand

BonkLand là bản đấu tập cận chiến 1v1 góc nhìn từ trên xuống chạy trực tiếp trên trình duyệt bằng HTML, CSS, JavaScript thuần và Canvas 2D (không cần cài gói hay build).

## Cách chạy

Mở trực tiếp [index.html](index.html) trong trình duyệt, hoặc khởi chạy máy chủ HTTP tĩnh bằng Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Sau đó mở http://127.0.0.1:8000 trong trình duyệt.

## Điều khiển

| Thao tác / Phím | Chức năng |
| --- | --- |
| `W`, `A`, `S`, `D` | Di chuyển |
| Di chuột | Ngắm hướng đánh và kỹ năng |
| Nhấp trái (`LMB`) | Combo 3 đòn liên tiếp (`swing` → `backhand` → `upper`) |
| Nhấp phải (`RMB`) hoặc `1` | **Đập nặng** — sát thương cao, hất tung, hồi chiêu 2.8s |
| `Q` hoặc `2` | **Xoay chùy** — đánh vòng 360°, có thể chỉnh hướng nhẹ, hồi chiêu 2.5s |
| `E` hoặc `3` | **Lao húc** — lướt nhanh tới trước và tung đòn va chạm, hồi chiêu 2.0s |
| `F` hoặc `4` | **Nhảy đập** — nhảy vòng cung (bất tử ngắn ở đỉnh) và giậm sóng chấn động hất tung, hồi chiêu 3.0s |
| `Space` | **Né** theo hướng di chuyển (hoặc hướng ngắm). Hỗ trợ **né hủy đòn** khi đang tấn công |
| `P` | Tạm dừng / tiếp tục (hoặc nhấp vào sân để tiếp tục) |
| `R` | Đặt lại tỉ số và bắt đầu lại |
| `M` | Bật / tắt âm thanh Web Audio |
| Thanh kỹ năng dưới sân | Nhấp hoặc chạm trực tiếp vào ô kỹ năng để tung chiêu |
| Cảm ứng / Mobile | Tự hiện trên màn hình cảm ứng (hoặc bấm nút **Cảm ứng**). Dùng cần gạt trái để di chuyển và cụm nút phải để đánh, né, dùng chiêu (tự ngắm theo hướng gạt hoặc về phía bot) |

## Chế độ Bot và Tập luyện

- **Chế độ đấu Bot (mặc định)**: Bot tự di chuyển né đá, giữ cự ly, đánh combo và xen kẽ các kỹ năng (`Đập nặng`, `Xoay chùy`, `Lao húc`, `Nhảy đập`). Hạ gục đối thủ hiển thị thông báo K.O. và cộng điểm ngay.
- **Chế độ Tập luyện (`Tắt bot`)**: Bot đứng yên làm hình nộm luyện combo và kỹ năng. Khi hạ gục hình nộm sẽ hiển thị thông báo **HẠ HÌNH NỘM!** và tự hồi sinh, **không cộng điểm** vào bảng `Bạn : Bot`.

## Cấu trúc tệp

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Giao diện, HUD kỹ năng, điều khiển bàn phím/chuột/cảm ứng, âm thanh Web Audio, vòng lặp Canvas 2D và toàn bộ logic trò chơi |
| `0.js` | Dữ liệu ảnh nền sân đấu (WebP base64, `1344×896`) |
| `1.js` – `7.js` | Sprite sheet nhân vật 8 hướng × 8 khung hình (`800×800`, WebP base64) cho đi bộ, combo 3 đòn, né/lao, trúng đòn và hất tung/nhảy |