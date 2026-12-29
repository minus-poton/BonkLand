# BonkLand · Chọn tướng và hướng phát triển

Base dev: `d928546c144af89e601f33e0ae8020e594029286`. Phạm vi độc lập: lobby/HTML/CSS; không đổi định nghĩa tướng, sprite, nhạc, VFX, combat, AI, XP, vật phẩm hay test cũ.

## Thay đổi quan sát được

- Màn chế độ nói mục tiêu FFA, XP, nâng cấp, mất XP khi bị hạ, bo 2–5 phút.
- Chọn tướng có lối chơi gợi ý và chỉ số lấy từ data thật, ghi rõ tầm bay/cận chiến và sức lướt.
- Druid xem trước Hóa Gấu, Hóa Sói và Độc I bằng art chính thức và kỹ năng thật. Nút Vào trận vẫn vào Druid cấp 1. Nhánh chỉ chọn sau khi lên cấp 3; không thay đổi luật.
- Xem lõi riêng và cấp yêu cầu trong sảnh. Không tạo hệ thống nâng cấp hay tình trạng lưu mới.

## Kiểm thử

Linux cloud, Python Playwright + Chromium 158.0.8127.0, sandbox không dùng máy chủ dự án. Chạy:
`BONK_CHROMIUM=/path/to/chromium python3 .vacp/evidence/minus-hero-guide/check.py`.
38/38 ca, không lỗi console/page. Kiểm DOM và ảnh thực tại 1280×800, 960×540, 390×780; kích thước nhỏ có cuộn dọc, không tràn ngang hoặc chồng header/CTA. Nhập Luyện tập bằng nút thật sau khi xem Sói, xác nhận bắt đầu Druid Lv1 với Q/E gốc; bấm +3 Cấp thấy đúng 3 nhánh; chọn Hóa Sói thật cho Huyết Lang và Lao Cắn. Quay sảnh reset preview. Log JSON chi tiết cùng thư mục. Ảnh chụp thật lưu trong gói bàn giao, không phải hình minh họa.

`python3 -B tools/sync_repo.py check`; `python3 -B .vacp/check.py test`; `git diff --check`.

Không khẳng định cân bằng người thật, chất lượng art, Windows hay điều khiển mobile. Không mở CI, không thay main hoặc tạo nhánh từ xa.
