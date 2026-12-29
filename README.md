# BonkLand

[Hải Tặc](heroes/pirate/spec.md) thuộc nhóm Đấu sĩ. Chọn trực tiếp ở Đấu trường FFA hoặc Luyện tập.

Nhánh phát triển duy nhất là [dev](https://github.com/minus-poton/BonkLand/tree/dev). Giữ nguyên main. Khi lấy mã lần đầu dùng `git clone --branch dev https://github.com/minus-poton/BonkLand.git`. Với bản đã tải qua Git, chạy `git fetch origin` rồi `git switch dev`.

BonkLand là game đấu trường cận chiến góc nhìn từ trên xuống, chơi bằng bàn phím và chuột hoặc cảm ứng trên trình duyệt. Mỗi trận kéo dài 6 phút, với 1 người chơi và 15 bot thi đấu tự do (FFA). Khi hết giờ, ai có nhiều mạng hạ gục nhất đứng đầu. Nếu bằng số mạng, game xét KDA và cho phép đồng hạng.

## Chạy game

Chạy từ thư mục gốc qua HTTP để trình duyệt tải được âm thanh WAV. Game dùng Canvas 2D và JavaScript thuần, không cần build.

Chọn **Đấu trường FFA** để đấu với bot hoặc **Luyện tập** để thử combo với bot đứng yên. Ở màn **Pick Your Hero**, dùng các nút mũi tên, phím `←`/`→` hoặc vuốt ngang để chọn Jungle Front (Frontliner), Dark Slasher (Assassin), Penetrator (Marksman), Druid, Kiếm khách hoặc Lancerlong, rồi chọn **Vào trận**. Nút **Menu** trong trận đưa bạn về màn chọn chế độ.

Để chạy qua HTTP với Python 3, thực thi lệnh sau tại thư mục dự án.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Sau đó mở [http://127.0.0.1:8000](http://127.0.0.1:8000).

Nhấn **P** trong trận để xem FPS gần nhất và bấm **Hiệu ứng** để đổi mức. **Tự động** là mặc định khi chưa có lựa chọn đã lưu. Chế độ này giảm một mức hạt trang trí sau mỗi giây đo dưới 43 FPS và tăng lại khi FPS trên 55 trong 5 giây. **Tiết kiệm** giữ khoảng một phần ba số hạt. Lựa chọn được lưu trên trình duyệt. Các chế độ dùng chung mô phỏng, cảnh báo chiêu và số sát thương.

Sảnh chỉ tải ảnh xem trước. Khi bạn chọn **Vào trận**, game tải các động tác cần cho trận đó. FFA cần đủ đội hình. Luyện tập tải thêm ảnh khi bạn đổi đối thủ. Nếu thiếu ảnh chính, bạn có thể thử lại ngay trong màn chọn tướng.

## Điều khiển

Mở **Cài đặt** ở sảnh hoặc khi tạm dừng bằng P. Chọn ô phím rồi nhấn phím mới, dùng + để thêm phím phụ, Delete để bỏ phím nếu còn lựa chọn khác, Esc để hủy. Shift trái và Space là hai phím lướt chính. Backspace không còn là phím lướt mặc định để tránh bộ gõ tiếng Việt sinh lệnh lướt ngoài ý muốn; có thể thay đổi phím trong Cài đặt. Chuột trái và phải luôn hoạt động. Num chỉ cụm số bên phải.

| Phím hoặc thao tác | Tác dụng |
| --- | --- |
| `W`, `A`, `S`, `D` hoặc các phím mũi tên | Di chuyển. |
| Di chuột | Ngắm hướng tấn công. |
| Nhấp trái, J, Num 1 | Đánh theo hướng con trỏ. Với Penetrator, chỉ chuột vào hình tướng hiện rõ sẽ ngắm chân tướng; tên vẫn có thể bị chắn. Giữ chuột trái để tự nối combo đúng nhịp; giữ thêm phím di chuyển để đánh rồi chạy trong phần hồi đòn. Di chuyển không rút ngắn thời lượng đòn đánh. Nhấp riêng từng lần vẫn hoạt động. |
| Shift trái, Space, L, Num 3 | Lướt né theo hướng di chuyển. Khi đứng yên, lướt về phía con trỏ. Mỗi lần lướt tốn 1 vạch thể lực. |
| Nhấp phải, K, Num 2 | Dùng vật phẩm đang giữ khi nhân vật rảnh. |
| Giữ `Tab` | Trong FFA, xem toàn bộ đấu sĩ. Thả phím để trở về 5 người đứng đầu. Có thể đổi phím trong Cài đặt. |
| `M` | Bật hoặc tắt âm thanh. |
| `Q`, `E` | Thi triển kỹ năng chính hoặc chiêu cuối ngay theo hướng con trỏ nếu đã sẵn sàng. |
| Nhấp thẻ hoặc 1, 2, 3 ở hàng số trên | Chọn nâng cấp bị động khi lên mốc cấp. |
| `P` | Tạm dừng hoặc tiếp tục. Có thể nhấp vào sân để tiếp tục. |
| `R` hoặc nút **Trận mới** | Tạo bản đồ và bắt đầu lại từ cấp 1. |
| Nút **Tắt bot / Bật bot** | Chỉ trong Luyện tập: tắt hoặc bật AI đối thủ. Đấu trường FFA luôn có đủ 15 bot hoạt động, không thể tắt giữa trận. |

## Điều khiển cảm ứng

Trên thiết bị cảm ứng, joystick trái di chuyển 360°; kéo nút Đánh, Q, E hoặc Đồ theo hướng mong muốn rồi thả để thực hiện. Chạm nhanh đánh theo hướng hiện tại; Lướt đi theo hướng đang chạy hoặc hướng nhìn. Giữ BXH trong FFA. Hỗ trợ hai ngón đồng thời; thả ngón, mất tiêu điểm, xoay màn hình hoặc tạm dừng sẽ xóa điều khiển đang giữ. Nên xoay ngang, có nút toàn màn hình khi trình duyệt cho phép. Không thay luật hoặc tầm chiêu; chế độ PC giữ chuột và phím cũ.

## Cách chơi

- FFA có 16 đấu sĩ. Bot được chia ngẫu nhiên từ bể nhân vật đang hoạt động theo các lượt xáo bài, giữ đủ loại nhân vật trong mỗi trận. Luyện tập có thể tùy chọn bài tập, AI và cấp của hai bên; không có xếp hạng FFA.
- Sân 108 × 72 ô (8.640 × 5.760 đơn vị); bo cuối giữ 30 × 20 ô. Cả người và bot hồi sinh ở vị trí hợp lệ ngẫu nhiên, không dồn về phía người chơi.

- Nhặt nấm và gây sát thương để nhận XP. Hạ gục đối thủ cho thêm XP và tăng số mạng xếp hạng.
- Dùng hai kỹ năng chủ động từ cấp 1. Cấp tối đa là **15 mỗi trận**. Chọn nâng cấp bị động tại cấp 3, 6, 9, 12 và 15. Khi bị hạ, bạn mất 20% tổng XP trừ phần dự phòng rồi hồi sinh trong vùng chơi.
- Dùng bụi để ẩn mình, tận dụng vật phẩm trên sân và theo dõi minimap. Bo bắt đầu thu sau 2 phút và đạt kích thước cuối ở phút thứ 5.

Ở cấp 15, nấm tím và vàng cho 10 và 20 XP dự phòng, tối đa 150. Khi bị hạ, dự phòng được dùng một lần rồi về 0. Nấm rơi theo số XP thực mất.

Trong FFA, tranh nấm từ Vua Nấm, né cú húc của Lợn Rừng và phá Cây Hoa Quả để hồi máu. Nam châm có tác dụng ngay. Nấm khổng lồ nằm trong ô chứa, dùng bằng chuột phải, tăng 15% sát thương trực tiếp trong 3 giây. Trong 10 giây, nam châm kéo nấm, quả và đồ nhặt được từ xa thêm 2 ô về phía bạn. Chỉ nhận thưởng khi đồ tới gần. Bụi Gai Kéo của Gấu có tầm bay 390 đơn vị, kéo đối thủ dọc dây gai trong 0,25 giây. Khiên, vỏ chuối (bán kính 80 đơn vị), kiếm, nấm khổng lồ và bùa biến hình dùng chung một ô chứa. Xem [luật đấu trường](design_docs/GAME_DESIGN.md#đấu-trường-ffa) và [cách chạy kiểm thử](tools/qa/bot15/README.md).

## Cấu trúc dự án

| Tệp / Thư mục | Nội dung |
| --- | --- |
| [`index.html`](index.html), [`styles/`](styles/base.css) | Điểm vào của game, giao diện đấu trường/lobby (`styles/base.css`, `styles/lobby.css`) và thứ tự nạp module (đồng bộ qua `tools/sync_repo.py`). |
| [`heroes/`](heroes/) | Mỗi thư mục chứa mã tướng, đặc tả và tài nguyên. [Danh sách và thông số hiện tại](design_docs/ROSTER.md) được sinh từ mã nguồn. |
| [`src/heroes/registry.js`](src/heroes/registry.js) | Registry `HERO_LIST`, `heroClasses`, `heroSkills` và hàm `registerHero()`. |
| [`src/engine/`](src/engine/) | Các mô-đun chính gồm `random`, `loading`, `assets`, `state`, `world`, `hud`, `combat`, `bot`, `vfx`, `render`, `sfx`, `arena`, `match` (kèm `runHeroHooks` & bot đa tướng). |
| [`src/skills/projectiles.js`](src/skills/projectiles.js) | Đường bay, điểm xuất phát đầu cung, vệt tên phát sáng, Song Tiễn song song và va chạm mũi tên. |
| [Bị động](src/passives/definitions.js) | Nâng cấp chung và nâng cấp riêng theo tướng. |
| [Tài sản đấu trường](assets/arena/) | Boss, cây, hiệu ứng và âm thanh vật phẩm. |
| [`src/ui/`](src/ui/spriteRenderer.js) | `spriteRenderer.js` (nạp sprite 3×3/8×8, hô hấp thủ tục & biến đổi động) và `lobby.js` (menu, carousel ảnh động & thẻ chỉ số/kỹ năng `#heroKit`). |
| `pose*.js`, `combo4.js`, `combo8.js`, `spin-v1.js` | Bộ sprite Bonk legacy chính thức ở gốc repo dành cho Jungle Front. |
| [`tools/`](tools/) | [`hero-studio.html`](tools/hero-studio.html) (ghép sprite 8×8, xóa nền/dấu sao, xuất `hero.js`) và [`sync_repo.py`](tools/sync_repo.py) (đồng bộ `index.html`, sinh `ROSTER.md`, kiểm chuẩn). |
| [`design_docs/INDEX.md`](design_docs/INDEX.md) | Bản đồ repo, bất biến của `src/engine/` và liên kết toàn bộ tài liệu. |
| [`design_docs/ROSTER.md`](design_docs/ROSTER.md) | Bảng tổng hợp hero, kỹ năng, passive và sprite (tự sinh bởi `tools/sync_repo.py`). |
| [`design_docs/HERO_INTEGRATION.md`](design_docs/HERO_INTEGRATION.md) | Quy chuẩn thêm hero mới, lưới sprite, `registerHero()` và API hooks. |
| [`design_docs/GAME_DESIGN.md`](design_docs/GAME_DESIGN.md) | Thiết kế cốt lõi, luật chi tiết và danh sách tính năng hiện có. |
| [`design_docs/character design.md`](design_docs/character%20design.md) | Tạo hình, chỉ số theo cấp, bộ kỹ năng và nâng cấp bị động của nhân vật. |


## Chuẩn bị sprite và đo hiệu năng

Bản chạy dùng [các bảng ảnh WebP đã xử lý](assets/ready/) và bộ nhớ đệm HTTP của trình duyệt. Truy cập [bản dùng ảnh nguồn](http://127.0.0.1:8000/?sourceArt) để đối chiếu khi sửa hình. Nếu ảnh đã xử lý bị thiếu, game tự chuyển về nguồn tương ứng.

Sau khi thay bộ Bonk, Dark Slasher, Penetrator hoặc thuật toán xử lý ngoại hình Top 1, chạy `python3 tools/prepare_sprites.py` với Playwright, Chromium và FFmpeg có libwebp. Công cụ tạo lại 26 bảng ảnh. Tăng phiên bản URL của các tệp WebP vừa đổi trong `src/engine/match.js` và `src/ui/spriteRenderer.js`, đồng thời cập nhật phiên bản script trong `index.html` khi phát hành. Kiểm tra cả hai cách tải trước khi cập nhật hash.

Chạy `python3 -B tools/qa/bot15/frames.py` riêng khi máy rảnh để đo ba lượt FFA 60 giây. Lượt đầu dùng hồ sơ trình duyệt mới, hai lượt sau tải lại. Công cụ ghi thời gian chờ nút Vào trận, thời gian từ lúc bấm đến khi vẽ sân lần đầu, lượng dữ liệu truyền, FPS trung bình và khoảng cách giữa các khung hình (trung vị, p95 và tối đa, theo ms). Có thể đặt `BONK_CHROMIUM` trỏ đến Chromium cài sẵn cho cả hai công cụ.

## Kiểm tra sau khi sửa mã hoặc tài nguyên

Chạy từ thư mục gốc với Python 3.12 và Node.js. Lệnh `sync` cập nhật phiên bản script trong HTML, bảng tướng và danh mục ảnh của Hero Studio. Lệnh `check` chỉ kiểm tra.

```sh
python3 -B tools/sync_repo.py sync
python3 -B tools/sync_repo.py check
```

Để kiểm tra trình duyệt, cài Playwright cho Python và Chromium. Có thể đặt biến `BONK_CHROMIUM` trỏ tới tệp thực thi Chromium đã cài.

```sh
python3 -m pip install playwright Pillow
python3 -m playwright install chromium
python3 -B tools/qa/audit.py
```

Lệnh trên tự mở máy chủ cục bộ tại đường dẫn `/BonkLand/`, kiểm tra Hero Studio, lỗi tải ảnh và âm thanh, thay đối thủ, tạm dừng, nhặt đồ, Hải Tặc và ba cặp trận FFA 360 giây mô phỏng. Kết quả có mã commit, trạng thái sửa cục bộ, trình duyệt, seed và hash dữ liệu lấy mẫu.

Dùng `python3 -B tools/qa/audit.py --full` để chạy thêm VACP, kiểm tra media, bộ bot15 và cảm ứng. Cần FFmpeg trong PATH. Lệnh trả mã khác 0 nếu còn ca lỗi hoặc baseline chưa duyệt. [Danh sách cần duyệt](design_docs/AUDIT_REVIEW.md) phân biệt các mâu thuẫn luật chơi và vấn đề kỹ thuật.
