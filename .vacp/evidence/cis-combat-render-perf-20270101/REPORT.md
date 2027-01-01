# BONKLAND — profile render đông người, 01/01/2027

Đúng tree dev `72b22bcae3d8580e23d4d380f32f9f21befffbfe`, commit `ec556af0d4a6da4b73fc897cd617a2ddab88080e`. Chromium Cloud 152, Canvas2D, 1200×800 nội bộ ở viewport 1280×800, hiệu ứng đầy đủ. Đi từ trang thật → FFA → chọn tướng/map → vào trận; dừng vòng animation mặc định, reset seed 10991. Chọn một vùng hợp lệ dày loot/boss và bố trí 10 người trong vòng bán kính 146. Engine gốc chạy 3 step 30Hz trên mỗi mẫu và cập nhật VFX thật. Gọi đầy đủ các tầng vẽ thực, GPU/Canvas flush `getImageData(0,0,1,1)` để đo; không phải benchmark FPS người dùng. Không đổi luật, hình, âm thanh, VFX hay nguồn gameplay. Không có lỗi JS/HTTP; tọa độ/HP/stamina hữu hạn.

## Profile ban đầu, 30 lần vẽ / 3s simulation

| Đo | Rừng | Núi Lửa |
|---|---:|---:|
| Nhân vật sống nhìn thấy mỗi mẫu | 10 | 10 |
| Đang hành động, tối đa | 9 | 9 |
| VFX (slash/ring/particle), đỉnh | 86 | 88 |
| Tổng thời gian JS trong draw (bao gồm call con, không cộng các mục) | 1008.3ms | 1446.4ms |
| Tổng thời gian JS trong world | 1035.5ms | 1493.7ms |
| Tổng drawGroundVfx | 9.0ms | 9.7ms |
| Tổng drawAirVfx | 7.6ms | 10.2ms |
| Tổng clock/HUD | 5.5ms | 4.7ms |
| Median render + flush | 28.35ms | 12.25ms |
| Median simulation 3 step | 2.70ms | 2.75ms |

Số render/flush dao động mạnh, không dùng để quy đổi FPS Windows hoặc tuyên bố Crater nhanh hơn Forest. Đây là stress synthetic hợp lệ của engine, 10 người đặt gần nhau, không là tỷ lệ người thường gặp 10 người.

## Hai ứng viên kỹ thuật đều **không chấp nhận**

Pair cùng một browser và cùng tick/state, hai cache độc lập, xen thứ tự A/B và B/A; so SHA256 full RGBA của cùng khung, 12 khung/map LRU và 20 khung/map Ninja. Các số timing có noise do hai cache/context cùng tồn tại. Cả hai loại candidate chỉ được inject tại QA, không thay file sản xuất.

| Ứng viên / map | Pixel hash | Median render+flush trước → sau | Mean trước → sau | Cache canvas trước → sau |
|---|---|---:|---:|---:|
| LRU 120 mẫu / Rừng | 12/12 exact | 10.2→10.6ms | 17.95→22.40ms | 194→194 |
| LRU 120 mẫu / Núi Lửa | 12/12 exact | 12.1→10.3ms | 28.09→38.11ms | 97→97 |
| Ninja crop 60 mẫu / Rừng | 20/20 exact | 9.05→10.3ms | 23.69→31.05ms | 114→189 |
| Ninja crop 60 mẫu / Núi Lửa | 20/20 exact | 10.1→10.0ms | 25.74→32.06ms | 84→141 |

FIFO hiện giới hạn 256 slots, chưa chạm cap ở 12 giây logic hai scene; LRU không có lợi ích eviction trong mẫu. Crop ninja thử đưa drawImage source rect của sprite ninja về cache 256 slot hiện hữu, không đổi tọa độ/ảnh, 87/69 call được chuyển. Tuy pixel đúng và một p95 cải thiện, mean tệ hơn; chưa đủ bằng chứng giữ thay đổi. Cần test isolated-process nếu muốn theo tiếp để tránh contention.

## Chỉ ra hướng nhỏ đáng thử, không thay art

45 mẫu mỗi map có đo từng canvas drawImage 9 tham số. `heroes/ninja/Dash.webp` 2560×1280 có tổng thời gian submit 128.2ms/24 call ở Rừng, 122.9ms/12 call ở Núi Lửa; đa số atlas khác <1ms tổng. Có thể cold-decode atlas gây burst; chưa chứng minh bottleneck toàn game. Tối ưu nên ưu tiên giữ decode đúng sheet Dash, đo baseline/trial riêng, không tăng budget bộ nhớ và kiểm pixel, telemetry. Không giảm số frame, không cắt hiệu ứng; không nên ép LRU/crop rộng ở thời điểm này.

## Lệnh QA

`CHROMIUM=/path/to/chrome python3 -B tools/qa/combat-render-perf/profile.py .`

`CHROMIUM=/path/to/chrome python3 -B tools/qa/combat-render-perf/sheet-profile.py .`

`CHROMIUM=/path/to/chrome python3 -B tools/qa/combat-render-perf/lru-paired.py .`

`CHROMIUM=/path/to/chrome python3 -B tools/qa/combat-render-perf/ninja-crop-paired.py .`

Raw log JSONL trong thư mục này. Tất cả output là QA cục bộ. No remote/main/deploy.
