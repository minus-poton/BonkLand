# BonkLand

Nhánh phát triển duy nhất là [dev](https://github.com/minus-poton/BonkLand/tree/dev). Giữ nguyên main. Khi lấy mã lần đầu dùng `git clone --branch dev https://github.com/minus-poton/BonkLand.git`. Với bản đã tải qua Git, chạy `git fetch origin` rồi `git switch dev`.

BonkLand là game đấu trường cận chiến góc nhìn từ trên xuống, chơi bằng bàn phím và chuột trên trình duyệt. Mỗi trận kéo dài 6 phút, với 1 người chơi và 15 bot thi đấu tự do (FFA). Khi hết giờ, ai có nhiều mạng hạ gục nhất đứng đầu. Nếu bằng số mạng, game xét KDA và cho phép đồng hạng.

## Chạy game

Mở [`index.html`](index.html) trong trình duyệt. Giữ các tệp JavaScript và CSS cùng thư mục với `index.html` để game tải giao diện và sprite. Dự án dùng HTML, CSS và JavaScript thuần với Canvas 2D, chạy dưới dạng trang tĩnh mà không cần cài gói hay build.

Chọn **Đấu trường FFA** để đấu với bot hoặc **Luyện tập** để thử combo với bot đứng yên. Ở màn **Pick Your Hero**, dùng các nút mũi tên, phím `←`/`→` hoặc vuốt ngang để chọn Jungle Front (Frontliner), Dark Slasher (Assassin), Penetrator (Marksman) hoặc Druid, rồi chọn **Vào trận**. Nút **Menu** trong trận đưa bạn về màn chọn chế độ.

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

- FFA có 16 đấu sĩ. Bot được chia ngẫu nhiên từ bể nhân vật đang hoạt động theo các lượt xáo bài, giữ đủ loại nhân vật trong mỗi trận. Luyện tập giữ 8 bot cùng chế độ cũ.
- Sân 108 × 72 ô (8.640 × 5.760 đơn vị); bo cuối giữ 30 × 20 ô. Cả người và bot hồi sinh ở vị trí hợp lệ ngẫu nhiên, không dồn về phía người chơi.

- Nhặt nấm và gây sát thương để nhận XP. Hạ gục đối thủ cho thêm XP và tăng số mạng xếp hạng.
- Dùng hai kỹ năng chủ động từ cấp 1. Cấp tối đa là **15 mỗi trận**. Chọn nâng cấp bị động tại cấp 3, 6, 9, 12 và 15. Khi bị hạ, bạn mất tối đa 3 cấp rồi hồi sinh trong vùng chơi.
- Dùng bụi để ẩn mình, tận dụng vật phẩm trên sân và theo dõi minimap. Bo bắt đầu thu sau 2 phút và đạt kích thước cuối ở phút thứ 5.

## Cấu trúc dự án

| Tệp / Thư mục | Nội dung |
| --- | --- |
| [`index.html`](index.html), [`styles/`](styles/base.css) | Điểm vào của game, giao diện đấu trường/lobby (`styles/base.css`, `styles/lobby.css`) và thứ tự nạp module (đồng bộ qua `tools/sync_repo.py`). |
| [`heroes/`](heroes/) | Hồ sơ trọn gói theo từng nhân vật (`hero.js`, `spec.md`, `*.png`) gồm [`jungle-front/`](heroes/jungle-front/), [`dark-slasher/`](heroes/dark-slasher/), [`penetrator/`](heroes/penetrator/) và bản nháp [`_drafts/`](heroes/_drafts/). |
| [`src/heroes/registry.js`](src/heroes/registry.js) | Registry `HERO_LIST`, `heroClasses`, `heroSkills` và hàm `registerHero()`. |
| [`src/engine/`](src/engine/) | Vòng lặp mô phỏng tách module: `assets`, `state`, `world`, `hud`, `combat`, `bot`, `vfx`, `render`, `match` (kèm `runHeroHooks` & bot đa tướng). |
| [`src/skills/projectiles.js`](src/skills/projectiles.js) | Đường bay, điểm xuất phát đầu cung, vệt tên phát sáng, Song Tiễn song song và va chạm mũi tên. |
| [`src/passives/`](src/passives/definitions.js) | 14 nâng cấp bị động (`definitions.js`: 11 chung + 3 độc quyền cấp 9+, tự nạp `hero.passives`) và vẽ fallback splash art (`splashArt.js`). |
| [`src/ui/`](src/ui/spriteRenderer.js) | `spriteRenderer.js` (nạp sprite 3×3/8×8, hô hấp thủ tục & biến đổi động) và `lobby.js` (menu, carousel ảnh động & thẻ chỉ số/kỹ năng `#heroKit`). |
| `pose*.js`, `combo4.js`, `combo8.js`, `spin-v1.js` | Bộ sprite Bonk legacy chính thức ở gốc repo dành cho Jungle Front. |
| [`tools/`](tools/) | [`hero-studio.html`](tools/hero-studio.html) (ghép sprite 8×8, xóa nền/dấu sao, xuất `hero.js`) và [`sync_repo.py`](tools/sync_repo.py) (đồng bộ `index.html`, sinh `ROSTER.md`, kiểm chuẩn). |
| [`design_docs/INDEX.md`](design_docs/INDEX.md) | Bản đồ repo, bất biến của `src/engine/` và liên kết toàn bộ tài liệu. |
| [`design_docs/ROSTER.md`](design_docs/ROSTER.md) | Bảng tổng hợp hero, kỹ năng, passive và sprite (tự sinh bởi `tools/sync_repo.py`). |
| [`design_docs/HERO_INTEGRATION.md`](design_docs/HERO_INTEGRATION.md) | Quy chuẩn thêm hero mới, lưới sprite, `registerHero()` và API hooks. |
| [`design_docs/GAME_DESIGN.md`](design_docs/GAME_DESIGN.md) | Thiết kế cốt lõi, luật chi tiết và danh sách tính năng hiện có. |
| [`design_docs/character design.md`](design_docs/character%20design.md) | Tạo hình, chỉ số theo cấp, bộ kỹ năng và nâng cấp bị động của nhân vật. |
