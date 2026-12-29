# BonkLand: kiểm FFA chỉ còn sức mạnh nền của Class

## Phạm vi

Bản chạy cục bộ từ bản sao dev, HEAD ed19d569c9ee0d8dc61a89d407527b802f942db2. Runtime **385/385 file khớp manifest** của bản ghép cuối R3 (digest 20ace99d66260fe5f518baf9187d8213460219750cc02dc9a693aaf993b1d5dc), trước/sau các phép thử. Object tên SHA22c8435 không hiện diện ở checkout local nên không xác nhận SHA remote bằng Git; báo khớp runtime theo bằng chứng file.

Chromium mở FFA qua lobby thật, sau đó chỉ thay đối tượng lớp trong bộ nhớ fixture, không ghi file game. Gameplay gốc stepMatch + updateVfx 60 bước/giây trong 360 giây logic (không phải FPS, không phải thực chiến 6 phút tường).

- 15 bot mỗi trận: 5 Frontliner, 5 Assassin, 5 Marksman; 1 AFK thuộc một lớp, luân phiên đều mỗi lớp 2 trận.
- Chỉ có combo thường, lướt và di chuyển; Q/E, nội tại độc quyền, Druid/forms, nâng cấp riêng đều bị loại. Giữ nguyên nhịp/độ trễ và lực đẩy combo đại diện theo lớp. Giữ vật phẩm/boss, luật tiến triển cấp, hồi phục và 10 nâng cấp chung (bỏ Haste vì không còn Q/E). Vẫn có tác dụng vật phẩm nên mạng không hoàn toàn do đòn thường.
- Mọi bot dùng AI gốc, vốn khác cách tiếp cận cận chiến và thả diều, không đảm bảo tối ưu cho từng lớp. Đây là một tầng kiểm class, không thay đấu điều khiển tương đương, đấu đủ Q/E hoặc người thật.

## Bộ nền đã thử

|Class|HP / tăng mỗi cấp|Tốc / thể lực|Tăng dame/cấp|Combo thường|Tầm dữ liệu|
|---|---|---|---|---|---|
|Frontliner|125 / 8%|140 / 3|4,5%|17–21–26|48–50–46 cận chiến|
|Assassin|95 / 7%|165 / 4|5,5%|19–23–31|48–50–46 cận chiến|
|Marksman|85 / 6,5%|150 / 2|6%|13–15–20|260 xa|

Giữ luật tính tăng HP/dame tuyến tính theo cấp của game. Cận chiến vẫn dùng hệ số tầm và kích thước đang có.

## Kết quả 6 seed baseline

|Class|Lượt bot|Thắng|Top4|K/D/A TB|Hạng TB|Lv cuối TB|Đạt lv15|
|---|---:|---:|---:|---|---:|---:|---:|
|Frontliner|30|2|6|6,43 / 6,43 / 4,83|9,03|11,70|8|
|Assassin|30|4|10|8,27 / 7,10 / 4,77|6,93|11,60|12|
|Marksman|30|0|8|6,80 / 5,77 / 5,00|7,97|12,63|14|

Marksman có 8/30 Top4, ít chết nhất và cấp cuối cao nhất dù không thắng. Assassin nhiều mạng nhất nhưng cũng chết nhiều hơn; đây phù hợp phần nào vai trò cơ động/áp sát chọn mục tiêu. Frontliner có ít mạng hơn và hạng thấp hơn; không đồng nghĩa thua đấu 1v1. Đối chiếu chỉ số duel của điều phối (không phải phép thử này): Frontliner thắng 17/24 khi gặp Assassin, trong khi Assassin thắng 4/6 FFA.

## A/B thử giảm riêng combo Assassin

Thay đúng một nhóm thông số lớp: combo 19–23–31 → 18–22–30 (tổng 73→70 mỗi vòng, -4,1%). Không tăng HP/tốc và không thay các lớp khác.

|Class|Thắng trước→sau|Top4 trước→sau|K/D/A trước→sau|Hạng trước→sau|Lv cuối trước→sau|
|---|---:|---:|---|---:|---:|
|Frontliner|2→0|6→3|6,43/6,43/4,83 → 5,90/5,93/4,27|9,03→8,70|11,70→11,70|
|Assassin|4→4|10→10|8,27/7,10/4,77 → 7,67/6,43/4,10|6,93→7,50|11,60→12,03|
|Marksman|0→2|8→11|6,80/5,77/5,00 → 6,90/6,03/4,80|7,97→7,73|12,63→12,17|

6/6 cặp cùng seed và tọa độ/roster từng slot. Hành động khác làm phân kỳ chuỗi ngẫu nhiên kể từ khi diễn biến khác nhau. Cả 12 trận xong 360 giây logic (4320 giây), không pageerror hay vi phạm fixture trên mẫu 1 giây (non-finite, dùng kỹ năng chủ động hoặc nâng cấp ngoài danh sách chung). Seed 10991,85108,159225,233342,381576,529810.

**Không chọn bản giảm combo Assassin** vì số thắng không giảm và Frontliner rơi từ 2 thắng/6 Top4 còn 0 thắng/3 Top4. Cỡ mẫu 6 không đủ kết luận chắc chắn nerf làm Frontliner yếu; cũng không có dấu hiệu cân bằng tốt hơn. Giữ template nền ban đầu làm mốc cho vòng thử đủ bộ kỹ năng, chưa coi là chỉ số cuối cùng.

## Bước tiếp trước khi chỉnh số từng tướng

- Khóa template class như giả thuyết để test cả duel lẫn FFA. Tách thắng duel và khả năng kiếm mạng trong vùng đông vì các vai trò khác nhau; không đồng nhất DPS. Frontliner cần kiểm sống sau khi nhập combat, Assassin kiểm burst/thoát, Marksman tỷ lệ gây damage và bị ép ở tầm gần.
- Thử đủ bộ kỹ năng theo cùng class nền, rồi nhận diện hero offset: Jungle/Gấu, Dark/Sói, Pen/Độc. Tách Druid ba dạng theo vai trò, cấp hợp lệ, không ép dạng trước cấp3. Đặc biệt Gấu/Độc có dữ liệu yếu riêng, nhưng chưa xác định yếu do bộ kỹ năng/AI hay chênh chỉ số.
- Một biến/lượt. Nếu thấy Frontliner ít mạng nhưng giữ tuyến tốt, không buff sát thương chỉ để san kill. Nếu Assassin mạnh trong FFA nhưng yếu hơn Frontliner ở duel, xem tốc độ bắt/khoảng trống thoát và điều kiện kết thúc mạng trước khi giảm combo. Marksman giàu XP, chết ít, cần test khả năng thực sự kết liễu khi điều khiển tốt thay vì buff tầm ngay.
- Tối thiểu 24 seed mỗi phương án và đối chiếu sân mở/góc tường theo cấp. Chỉ sửa stats khi chủ dự án duyệt.

Raw JSON và script cùng thư mục. Không thay mã nguồn, stats sản phẩm hoặc luật. Không phát hành.
