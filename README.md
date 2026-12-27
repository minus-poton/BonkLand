# BonkLand · Đấu tập và 1v1

## Chơi ngay

**Đấu tập.** Mở `index.html` để chơi với bot hoặc tắt bot và tập combo. Không cần máy chủ cho chế độ này.

**Đấu với bạn.** Cài Node.js 20 trở lên. Trong thư mục có `package.json`, chạy hai lệnh sau.

```sh
npm ci
npm start
```

Mở [http://localhost:3000](http://localhost:3000) rồi chọn **Đấu online**. Có thể dùng hai cửa sổ trình duyệt để thử trên cùng một máy. Nếu chơi cùng mạng LAN, người thứ hai mở địa chỉ IP nội bộ của máy chạy game với cổng 3000, chẳng hạn `http://192.168.1.10:3000`.

- **Ghép trận nhanh** ghép hai người đang chờ trên cùng máy chủ.
- **Tạo phòng riêng** tạo mã sáu chữ số. Người kia nhập mã vào ô **Vào phòng** trên cùng máy chủ. Mã hết hiệu lực khi đủ hai người hoặc khi chủ phòng hủy.
- Nhân vật của bạn có thanh máu xanh. Mỗi hiệp mới tự bắt đầu sau 1,2 giây. Nếu hai người cùng bị hạ trong một bước, cả hai đều không ghi điểm.
- **Rời trận** đưa bạn về chế độ tập. Nếu đối thủ rời, bạn có thể ghép lại. Điểm và phòng chỉ tồn tại trong bộ nhớ của tiến trình máy chủ.

### Trên điện thoại

Mở cùng địa chỉ game với người chơi PC trong trình duyệt. Xoay ngang để có thêm chỗ cho hai ngón tay. Nút toàn màn hình chỉ xuất hiện khi trình duyệt hỗ trợ. Chấm xanh bên cạnh tỷ số trùng với màu thanh máu của bạn.

- Giữ và đẩy cần trái để di chuyển. Thả tay để dừng.
- Chạm **Đánh** để vung theo hướng nhân vật đang nhìn. Chạm ba lần để nối combo.
- Để ngắm thủ công 360°, kéo từ nút **Đánh** rồi thả theo hướng mũi tên. Có thể vừa chạy vừa ngắm. Hướng từng đòn được khóa khi bắt đầu vung. Game không tự bắt mục tiêu.
- Chạm **Né** để lướt theo hướng chạy hoặc hướng đang nhìn nếu đứng yên. Vòng trên nút cho biết thời gian hồi.
- Khi đấu tập, dùng nút tạm dừng hoặc chạm vào sân để tiếp tục. Đấu online dùng chung luật và phòng với PC.

### Trên PC

| Thao tác | Điều khiển |
| --- | --- |
| Di chuyển | W, A, S, D |
| Ngắm và đánh | Di chuột và nhấp trái, tối đa ba đòn liên tiếp |
| Né | Space theo hướng chạy hoặc hướng chuột khi đứng yên |
| Tạm dừng hoặc tiếp tục đấu tập | P, hoặc nhấp vào sân khi đang tạm dừng |
| Đặt lại tỷ số đấu tập | R |

Khi đấu online, chuyển tab không dừng trận. Phím P và R chỉ dùng lúc tập.

## Thay art

Sửa `art.json` rồi tải lại trang trên máy chủ. Để cập nhật cả bản mở trực tiếp bằng `file://`, chạy `npm run sync-art`. Lệnh này chép cấu hình vào `index.html` vì trình duyệt thường chặn tải JSON cục bộ.

1. Đặt ảnh WebP, PNG hoặc JPG trong `assets/`. Dùng tên mới chỉ gồm chữ cái ASCII, số, dấu gạch, gạch dưới và dấu chấm.
2. Trong `sprites`, sửa mục tương ứng. Trường không khai báo sẽ kế thừa từ `defaults`. Ví dụ bên dưới là giá trị thay cho mục `swing` nếu ảnh mới có 6 cột và 4 hàng, mỗi ô 128 × 128 pixel.

```json
{
  "src": "assets/swing-new.webp",
  "frames": 6,
  "rows": [0, 1, 2, 3],
  "cellWidth": 128,
  "cellHeight": 128,
  "drawWidth": 112,
  "drawHeight": 112,
  "anchorX": 56,
  "anchorY": 100,
  "barHeight": 114,
  "impactFrame": 3
}
```

3. Kiểm tra hướng và điểm đặt chân trong game. Mảng `rows` liệt kê chỉ số hàng, bắt đầu từ hướng phải và đi theo chiều kim đồng hồ. Với bốn hướng, thứ tự là phải, dưới, trái, trên. Khung và hàng đánh số từ 0.
4. `anchorX` và `anchorY` đo từ góc trên trái ảnh đã vẽ đến chân nhân vật. `barHeight` là độ cao thanh máu so với chân. `impactFrame` đồng bộ khung đánh trúng với thời điểm ra đòn trong mô phỏng. `fps` áp dụng cho trạng thái đứng yên.

Ảnh gốc có các ô không đều. Mục `cuts` dùng đường dẫn tệp để chỉ định ranh giới tuyệt đối của từng cột và hàng. `xByRow` và `yByFrame` ghi đè một hàng hoặc cột riêng. Nếu dùng lưới đều, hãy dùng tên tệp mới hoặc bỏ mục cắt cũ của tệp đó.

Đổi `arena` để thay hình nền. Sân logic có kích thước 1200 × 800. Nếu đổi vị trí vật cản trong ảnh, cập nhật cả danh sách `rocks` tại `shared/combat.js` và khởi động lại máy chủ.

## Thay VFX

Trong `art.json`, chỉnh `effects.dodge` cho bụi né dưới chân, `effects.hit` cho tia lửa phía trước nhân vật và `effects.damage.color` cho số sát thương. Hiệu ứng mặc định được vẽ bằng Canvas. Có thể thay bằng ảnh động riêng bằng cách thêm `src` vào `hit` hoặc `dodge`. Ví dụ dưới đây dùng một hàng sáu khung.

```json
{
  "src": "assets/sparks.webp",
  "frames": 6,
  "cellWidth": 96,
  "cellHeight": 96,
  "drawWidth": 140,
  "drawHeight": 140,
  "anchorX": 70,
  "anchorY": 70,
  "offsetY": -39,
  "duration": 0.2
}
```

Thời lượng tính bằng giây, lớn hơn 0 và tối đa 0,5. `offsetY` tính từ chân, giá trị âm đưa hiệu ứng lên cao. Có thể thêm `rows` để chọn hướng. Người chơi bật chế độ giảm chuyển động của hệ điều hành vẫn thấy số sát thương, còn bụi và tia lửa được ẩn.

Khi viết hiệu ứng mới trong `client/vfx.js`, gọi `mark(left, top, right, bottom)` cho toàn bộ vùng đã vẽ để khung sau xóa sạch hình cũ. Hiệu ứng dùng sự kiện và số bước đã qua, nên nhận lại cùng sự kiện từ mạng không tạo thêm hạt.

## Kiến trúc và triển khai

| Tệp | Trách nhiệm |
| --- | --- |
| `shared/combat.js` | Mô phỏng 60 Hz, va chạm, combo, né, sát thương, tính điểm và sự kiện |
| `client/bot.js` | Quyết định hướng và thao tác cho bot thông qua cùng bộ luật với người chơi |
| `client/art.js`, `client/renderer.js`, `client/vfx.js` | Tải và kiểm tra ảnh, tính khung, khôi phục vùng nền, vẽ từng lớp |
| `client/network.js` | WebSocket, dự đoán nhân vật của bạn, đối chiếu lệnh máy chủ đã nhận và nội suy đối thủ |
| `client/touch.js` | Cần di chuyển, ngắm thủ công, nút né và toàn màn hình |
| `game.js` | Phím, chuột, vòng lặp hiển thị, giao diện và chuyển chế độ |
| `server.cjs` | Phục vụ game, ghép người chơi, quản lý phòng và chạy mô phỏng chính thức |

Để chơi qua Internet, cần triển khai một tiến trình Node.js có địa chỉ chung và hỗ trợ WebSocket. Máy chủ tĩnh chỉ chạy được đấu tập. Cài bằng `npm ci --omit=dev` và chạy `npm start`. Máy chủ lắng nghe trên `0.0.0.0`, dùng biến `PORT` hoặc cổng 3000. Khi dùng HTTPS, chuyển tiếp yêu cầu nâng cấp WebSocket tại `/play`, giữ tiêu đề Host gốc hoặc đặt `PUBLIC_ORIGIN` bằng địa chỉ gốc của trang, chẳng hạn `https://game.example.com` không có dấu gạch cuối.

Máy chủ xử lý lệnh theo 60 bước mỗi giây và gửi trạng thái 20 lần mỗi giây. Nếu không có lệnh mới trong 15 bước, nhân vật ngừng di chuyển theo hướng cũ. Máy chủ bỏ qua tọa độ, máu, tỷ số do trình duyệt tự khai. Đây là bản 1v1 dùng một tiến trình, chưa có tài khoản, lưu trận, kết nối lại hay đồng bộ nhiều máy chủ. Mã phòng dùng để ghép cặp, không xác thực danh tính.

## Kiểm thử

Sau `npm ci`, chạy `npx playwright install chromium` nếu chưa có Chromium. Chạy `npm test`. Có thể đặt biến `CHROMIUM_PATH` để chọn trình duyệt. Bộ kiểm thử tự mở máy chủ cục bộ trên cổng trống, kiểm tra luật đấu, hiển thị và hai phiên chơi độc lập.
