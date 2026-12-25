# BonkLand

BonkLand là game đấu trường cận chiến góc nhìn từ trên xuống, chơi bằng bàn phím và chuột trên trình duyệt. Mỗi trận kéo dài 6 phút, với 1 người chơi và 8 bot thi đấu tự do (FFA). Khi hết giờ, ai có nhiều mạng hạ gục nhất đứng đầu. Nếu bằng số mạng, game xét KDA và cho phép đồng hạng.

## Chạy game

Mở [`index.html`](index.html) trong trình duyệt. Giữ các tệp JavaScript và CSS cùng thư mục với `index.html` để game tải giao diện và sprite. Dự án dùng HTML, CSS và JavaScript thuần với Canvas 2D, chạy dưới dạng trang tĩnh mà không cần cài gói hay build.

Chọn **Đấu trường FFA** để đấu với bot hoặc **Luyện tập** để thử combo với bot đứng yên. Ở màn **Pick Your Hero**, dùng các nút mũi tên, phím `←`/`→` hoặc vuốt ngang để chọn Jungle Front (Frontliner), Dark Slasher (Assassin) hoặc Penetrator (Marksman), rồi chọn **Vào trận**. Nút **Menu** trong trận đưa bạn về màn chọn chế độ.

Để chạy qua HTTP với Python 3, thực thi lệnh sau tại thư mục dự án.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Sau đó mở [http://127.0.0.1:8000](http://127.0.0.1:8000).

## Điều khiển

| Phím hoặc thao tác | Tác dụng |
| --- | --- |
| `W`, `A`, `S`, `D` | Di chuyển. |
| Di chuột | Ngắm hướng tấn công. |
| Nhấp trái | Đánh theo hướng con trỏ. Nhấp tiếp đúng nhịp để nối combo ba đòn. |
| `Space` | Lướt né theo hướng di chuyển. Khi đứng yên, lướt về phía con trỏ. Mỗi lần lướt tốn 1 vạch thể lực. |
| `1`, `2` | Thi triển kỹ năng chính hoặc chiêu cuối ngay theo hướng con trỏ nếu đã sẵn sàng. |
| Nhấp thẻ nâng cấp | Chọn nâng cấp bị động khi lên mốc cấp. |
| `P` | Tạm dừng hoặc tiếp tục. Có thể nhấp vào sân để tiếp tục. |
| `R` hoặc nút **Trận mới** | Tạo bản đồ và bắt đầu lại từ cấp 1. |
| Nút **Tắt bot / Bật bot** | Tắt hoặc bật hành vi AI của bot đang có trên sân. |

## Cách chơi

- Nhặt nấm và gây sát thương để nhận XP. Hạ gục đối thủ cho thêm XP và tăng số mạng xếp hạng.
- Dùng hai kỹ năng chủ động từ cấp 1. Cấp tối đa là **15 mỗi trận**. Chọn nâng cấp bị động tại cấp 3, 6, 9, 12 và 15. Khi bị hạ, bạn mất tối đa 3 cấp rồi hồi sinh trong vùng chơi.
- Dùng bụi để ẩn mình, tận dụng vật phẩm trên sân và theo dõi minimap. Bo bắt đầu thu sau 2 phút và đạt kích thước cuối ở phút thứ 5.

## Cấu trúc dự án

| Tệp / Thư mục | Nội dung |
| --- | --- |
| [`index.html`](index.html), [`styles/`](styles/base.css) | Điểm vào của game, giao diện đấu trường/lobby (`styles/base.css`, `styles/lobby.css`), vòng lặp Canvas, bản đồ, chiến đấu và AI. |
| [`src/heroes/`](src/heroes/index.js) | Định nghĩa tách riêng cho từng hero (`jungleFront.js`, `darkSlasher.js`, `penetrator.js`) và registry `HERO_LIST`. |
| [`src/skills/projectiles.js`](src/skills/projectiles.js) | Đường bay, điểm xuất phát đầu cung, Song Tiễn song song và va chạm mũi tên. |
| [`src/passives/`](src/passives/definitions.js) | 14 nâng cấp bị động (`definitions.js`: 11 chung + 3 độc quyền cấp 9+) và vẽ splash art (`splashArt.js`). |
| [`src/ui/`](src/ui/spriteRenderer.js) | `spriteRenderer.js` (nạp sprite 8×8 theo registry & nội suy 60 FPS) và `lobby.js` (menu & carousel chọn hero). |
| [`assets/heroes/`](assets/heroes/) | Sprite sheet chiến đấu và đi bộ/tấn công 8×8 phân thư mục theo từng hero (`dark-slasher/`, `penetrator/`). |
| `pose*.js`, `combo4.js`, `combo8.js`, `spin-v1.js` | Các sprite sheet được `index.html` nạp cho Jungle Front và hoạt ảnh chiến đấu. |
| `0.js` đến `7.js` | Các sprite sheet lưu sẵn trong repo. |
| [`design_docs/GAME_DESIGN.md`](design_docs/GAME_DESIGN.md) | Thiết kế cốt lõi, cấu trúc mã nguồn, luật chi tiết và danh sách tính năng hiện có. |
| [`design_docs/character design.md`](design_docs/character%20design.md) | Tạo hình, chỉ số theo cấp, bộ kỹ năng và nâng cấp bị động của nhân vật. |
