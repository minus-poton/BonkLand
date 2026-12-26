# BonkLand Web
index.html nạp giao diện, tướng trong heroes và logic trong src. Thời gian trận thuộc src/engine/match.js, giao tranh thuộc combat.js và src/skills/projectiles.js. Bản đồ và AI thuộc world.js và bot.js. HUD và hình ảnh thuộc hud.js, render.js, vfx.js và src/ui.

baseline.json lưu Git blob của trang, các script và CSS tải trực tiếp. Kiểm tra art và cấu trúc tướng bằng python tools/sync_repo.py check.

## Vòng đời đấu trường

- Sau khi đặt đấu sĩ, match.js khởi tạo wild trong src/engine/arena.js. Trong mỗi bước mô phỏng, wild.tick chạy trước nhặt nấm, xử lý vật phẩm, đạn và cập nhật đấu sĩ. Boss và cây thuộc FFA.
- Nhấp phải đi từ match.js tới wild.use. Vật phẩm dùng một lần và vật phẩm kích hoạt ngay có luồng riêng. Kiểm tra cả ô chứa và vật phẩm rơi khi chết.
- combat.js và projectiles.js xử lý đòn trúng. Đối chiếu hồi phục cơ bản, thưởng dẫn đầu và Khát máu riêng theo [thiết kế](../design_docs/GAME_DESIGN.md#hồi-phục).
- wild.ground, wild.body, wild.overlay và wild.radarMarks vẽ các lớp sân, nhân vật, hiệu ứng và minimap. Tệp trong assets/arena cung cấp hình và âm thanh. Xem [thứ tự nạp](../design_docs/INDEX.md).

## Quyết định của bot

bot.js chỉ ghi nhận mỗi hành động nhìn thấy một lần trên mục tiêu hiện tại. Bot có thể chờ ngắn bên ngoài một cuộc giao tranh rồi nhập cuộc dù hai bên vẫn đánh. Động tác nhử làm mất thời gian di chuyển và tạo cơ hội phản công. wild.botGoal và wild.ai nối việc chọn mục tiêu và dùng đồ với đấu trường.

Chạy [bộ kiểm thử](../tools/qa/bot15/README.md) khi thay đổi luồng này. Kiểm tra thủ công âm lượng, đồng bộ hiệu ứng và độ rõ của icon trên trình duyệt.
