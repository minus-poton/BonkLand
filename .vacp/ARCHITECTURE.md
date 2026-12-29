# BonkLand Web
index.html nạp giao diện, tướng trong heroes và logic trong src. Thời gian trận thuộc src/engine/match.js, giao tranh thuộc combat.js và src/skills/projectiles.js. Bản đồ và AI thuộc world.js và bot.js. HUD và hình ảnh thuộc hud.js, render.js, vfx.js và src/ui.

baseline.json lưu Git blob của trang, các script và CSS tải trực tiếp. Kiểm tra art và cấu trúc tướng bằng python tools/sync_repo.py check.

## Vòng đời đấu trường

- Sau khi đặt đấu sĩ, match.js khởi tạo wild trong src/engine/arena.js. Trong mỗi bước mô phỏng, wild.tick chạy trước nhặt nấm, xử lý vật phẩm, đạn và cập nhật đấu sĩ. Boss và cây thuộc FFA.
- Nhấp phải đi từ match.js tới wild.use. Vật phẩm dùng một lần và vật phẩm kích hoạt ngay có luồng riêng. Kiểm tra cả ô chứa và vật phẩm rơi khi chết.
- combat.js và projectiles.js xử lý đòn trúng. Đối chiếu hồi phục cơ bản, thưởng dẫn đầu và Khát máu riêng theo [thiết kế](../design_docs/GAME_DESIGN.md#hồi-phục).
- wild.ground, wild.body, wild.overlay và wild.radarMarks vẽ các lớp sân, nhân vật, hiệu ứng và minimap. Tệp trong assets/arena cung cấp hình và âm thanh. Xem [thứ tự nạp](../design_docs/INDEX.md).

## Quyết định của bot

Trong `bot.js`, `botLook` chọn đối thủ nhìn thấy và `botReadFight` đánh giá giao tranh. `botTrack` giữ các mẫu vị trí có độ trễ và giới hạn góc xoay cho đòn đánh và các chiêu điều hướng ở `combat.js`. Mất dấu thì bỏ bám mục tiêu. `botLostSight` chỉ dùng thông tin đã thấy và ô cỏ gần đó để suy đoán. `botCover` tìm đường qua góc đá và `botWalk` đi theo đường đã chọn; `botScout` giữ hướng/ý định nhặt nấm ngắn để không khựng sau khi nhặt. `botEngage` giới hạn cơ hội áp sát và giữ thể lực để thoát. `botMobileCastWalk` dùng chuyển động hợp lệ trong nhánh mobileCast ở `combat.js`, không bẻ hướng chiêu hoặc thay thế cast dash. `botWarn` ghi dấu hiệu ra đòn nhìn thấy và chỉ dùng sau độ trễ nhận biết; `botAvoidWarning` cân nhắc khả năng đáp trả trước khi chọn vùng đứng; `botPosition` phối hợp tầm đánh thực và lớp tướng, giữ lựa chọn đi/đánh hợp lệ cũ ở các nhóm đối đầu không cần điều chỉnh.

`wild.botGoal` và `wild.ai` trong `arena.js` nối tìm đồ hồi phục, xử lý boss và dùng đồ với quyết định của bot. `passiveOffer` trong `hud.js` tạo tối đa ba lựa chọn hợp lệ. `botChooseCore` chấm điểm theo hoàn cảnh, lõi đang có và xu hướng riêng của từng đấu sĩ. Xu hướng theo hồ sơ được giữ qua hồi sinh. Trí nhớ chiến đấu được tạo lại sau khi bị hạ.

Chạy [bộ kiểm thử](../tools/qa/bot15/README.md) khi thay đổi luồng này. Kiểm tra thủ công âm lượng, đồng bộ hiệu ứng và độ rõ của icon trên trình duyệt.
