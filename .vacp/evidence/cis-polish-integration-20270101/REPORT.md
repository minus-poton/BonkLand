# Gói hoàn thiện 01 — QA, tài nguyên, sảnh

Nền `2ba3d0fd83b066f7951fbf90d7773311a8a0ce38`, tree `ba7f45f943e10a487acbd89cfa542d05fdc5f3ee`. Phạm vi chủ duyệt 18:15 ICT: hoàn thiện game hiện có; không triển khai tính năng mới, đổi luật hoặc phát hành main. Bản này là checkpoint thử riêng.

- Thêm `tools/qa/regression-gate/{run.py,selftest.py,README.md}` dùng HTML thật/51 script có SHA-256 và một inline, kiểm cú pháp, boss, 120 lượt sinh map, 3000 lượt refill, hồi sinh, loader, 360s logic hai map, native với cổng lỗi thực. Legacy hai harness thiếu module hiện hành đã nối lại từ source thật, không đổi assertions hay game: `tools/qa/bot15/{decisions.cjs,ffa-bots.cjs}`.
- Thêm thông tin đúng ở sảnh: kiếm khí đòn 3 Lệnh Hồ Xung 240 đv, Gấu di chuyển nhảy 80 đv (không khẳng định thêm tầm sát thương), sửa diễn giải dự phòng Poker Q quay ba chất còn lại. Không đổi cơ chế, stats hay giao diện tổng thể.
- Khi thoát thật về sảnh/đổi tướng, Crater bỏ tham chiếu 35 image và cache terrain; Replay tại sân, pause và R giữ nguyên. Có đánh đổi vào lại map từ sảnh; mẫu đối chứng xấp xỉ +1,943s, không ghi nhận tải ảnh qua mạng. Pixel tương đương 382,73MiB không phải RAM thực. Không xóa/đổi bất kỳ tài nguyên hình/âm nào.
- Cập nhật đúng hai URL script theo SHA-256. Thêm `design_docs/OWNER-POLISH-PLAN.md` ghi giới hạn và báo cáo gói; không ghi đè các luật/baseline lịch sử. Không bớt tính năng hay chỉnh luật.

## Nghiệm thu
- `python3 -B tools/qa/regression-gate/selftest.py`: 4/4.
- `CHROMIUM=<native executable> python3 -B tools/qa/regression-gate/run.py --native --out <new_dir>`: 11/11 nhóm, 0 fail. `NATIVE-GATE.json`, `LIFECYCLE.log`, `RELEASE.jsonl`. Native full lifecycle thực vào menu, FFA Classic/Crater, 360s logic, pause/replay; không lỗi JS hoặc HTTP>=400; một request OGG abort khi về menu được báo rõ.
- Hai mô phỏng 360s ghép đúng seed10991, 10 đấu sĩ một AFK, toàn bộ kết quả ngoài sourceHash khớp chính xác trước/sau (`SIM-PARITY.json`). Không phải chứng nhận cân bằng người thật.
- Legacy context-only cả hai PASS; `LEGACY.log`, 288 check guard/disguise cùng các ca hành vi. Lịch sử baseline lỗi thiếu `crater`/`encounterSfx` được giữ trong README, đã tái hiện trên bản gốc. Các fixture không thay thế browser thật.
- Chưa đo GPU/RAM máy Windows, không claim cải thiện FPS. Không phát hành hoặc ghép online; cần kiểm thật trên nhánh QA tiếp theo.
