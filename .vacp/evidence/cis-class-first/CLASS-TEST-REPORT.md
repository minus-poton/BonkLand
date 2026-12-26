# BonkLand · class-first, full-kit FFA A/B/D

## Phạm vi và tái hiện

- Runtime bản cuối R3 local HEAD ed19d569; đối chiếu đầy đủ 385 file với manifest bản kiểm cuối (digest 20ace99d66260fe5f518baf9187d8213460219750cc02dc9a693aaf993b1d5dc) trước và sau mọi batch: không lệch. Không ghi vào source, không push. Các candidate nằm trong bộ nhớ browser, khôi phục object gốc sau mỗi lần chạy.
- Chromium headless mở lobby FFA thật, chạy đúng stepMatch/updateVfx 60 bước/giây, 360 giây logic/trận; không phải FPS hoặc 6 phút tường. Giữ kỹ năng Q/E, tất cả nội tại/nâng cấp, dạng Druid do bot chọn tự nhiên, boss/vật phẩm, map và luật. Roster 4 tướng mỗi lớp gốc mỗi trận, 15 bot + 1 AFK, AFK xoay đều.
- 8 seed gốc so base/A/B/D; sau đó mở rộng base/A/D thêm 8 seed khác (16 seed matched); phép thử cuối E cũng chạy đủ 16 seed đối chứng. Cả 64 trận mới hoàn thành 360 giây, cộng 8 base đã có đúng runtime. Không ngoại lệ JS/NaN theo mẫu từng giây; các cặp khớp từng hero/tọa độ xuất hiện 16/16 slot. Diễn biến và RNG phân kỳ sau hành động, không quy chênh lệch về duy nhất một thông số. Cỡ mẫu nhỏ, không phải PvP người thật.
- Raw từng trận, applied stats, kỹ năng/branch, K/D/A/level theo phút, trạng thái, summary.json (8 seed) và extended-summary.json (16 seed) cùng thư mục.

## Các bộ số thử

**A:** Frontliner125 HP/8% tăng HP/140 tốc/3 TL/4,5% tăng dame, combo17-21-26; Gấu cùng chỉ số, 18-21-26. Assassin95/7%/165/4/5,5%, combo19-23-31; Sói giữ offset HP90/tốc168/tăng dame5%/combo19-22-30. Marksman85/6,5%/150/2/6%, combo13-15-20, tầm260; Độc/Druid giữ thêm 1 TL và tầm160, HP/growth/dame nền như Marksman.

**B:** giống A, chỉ thử chung Marksman HP90 và combo14-16-22 cho cả Penetrator lẫn Druid/Độc.

**D:** cùng A ở HP, tăng HP, tốc, TL, tăng dame, riêng Frontliner combo16-20-26, Gấu offset17-21-26; Assassin combo19-24-32, Sói giữ offset cũ; Marksman range270, combo13-15-20; Độc giữ range160. Khôi phục dame gốc Jungle để không tăng luôn các chiêu dựa vào dame đòn thường, và Dark để giữ cửa burst; giảm bớt mức cắt tầm Penetrator.

## 8 seed: tỉ lệ thắng, Top4 và K/D

30 lượt bot/tướng mỗi phương án. Thắng là số trận trên 8. Top4 là số lượt trên 30, không phải tỷ lệ trận.

|Tướng|Thắng Base/A/B/D|Top4 Base/A/B/D|K/D Base|K/D A|K/D B|K/D D|
|---|---|---|---|---|---|---|
|Jungle|2/4/3/4|9/13/8/12|7,77/5,30|8,63/5,07|7,93/5,83|7,97/5,03|
|Dark|1/1/2/0|9/6/5/5|7,23/6,67|6,17/6,73|6,70/7,47|6,63/6,67|
|Pen|5/1/3/3|11/10/16/11|8,90/6,23|7,87/6,20|9,53/5,40|7,97/6,33|
|Druid|0/2/0/1|3/3/3/4|5,63/8,40|5,37/7,27|5,67/8,27|6,07/7,77|

B không là phương án tốt: Pen top4 tăng 10→16 so A, K tăng, chết giảm, trong khi Độc vẫn 0/7 top4. Buff HP+dame chung Marksman giúp Pen quá mạnh theo mẫu này.
D không bùng Pen như B; giảm số mạng Jungle so A; khôi phục cơ hội Pen, cải thiện K/D Druid, nhưng Dark vẫn chưa tốt (0 thắng/5 Top4). Không kết luận D đã cân bằng. D là ứng viên tiếp tục kiểm ở mốc 8 seed, không phải bản chốt. Kết quả holdout phía dưới thay thế nhận định chọn ứng viên này.

Đếm theo lớp cuối trận (gộp Gấu=Frontliner, Sói=Assassin, Độc=Marksman; nhóm thay đổi tự nhiên theo nhánh bot chọn):
|Bộ|Frontliner thắng/Top4/lượt|Assassin thắng/Top4/lượt|Marksman thắng/Top4/lượt|
|---|---|---|---|
|Base|2/9/40|1/12/41|5/11/39|
|A|4/13/39|3/9/45|1/10/36|
|B|3/8/42|2/8/41|3/16/37|
|D|4/12/36|1/8/40|3/12/44|

## 16 seed: đối chiếu mở rộng A (không dùng dữ liệu base trước sửa lỗi)

60 lượt bot/tướng mỗi bộ:
|Tướng|Thắng Base→A (trên16)|Top4 Base→A (trên60)|K/D Base→A|
|---|---|---|---|
|Jungle|5→9|18→28|7,77/5,25→8,58/4,87|
|Dark|2→2|19→13|7,50/6,65→6,63/6,43|
|Pen|8→3|20→19|8,22/6,25→7,85/6,18|
|Druid|1→2|7→4|5,97/8,15→5,17/7,68|

A chuyển ưu thế từ Pen sang Jungle, không được chốt chỉ vì 8 seed có 2 thắng Druid. Gấu cùng n20/ván nhánh: 0 top4 ở cả hai, K/D 4,55/7,80→4,15/7,80. Độc n17: 1→0 top4, 5,29/10,82→4,18/9,88. Sói n23: 1→2 thắng nhưng 6→4 top4. Các mẫu này cho thấy tăng HP Gấu hay đồng nhất class không tự xử lý được hiệu quả combo/kỹ năng riêng.

D 8 seed, nhánh cuối:
- Gấu 6 lượt, K/D 5,83/5,83, 0 Top4 (mẫu nhỏ).
- Độc 14 lượt, 5,07/9,71, 1 Top4.
- Sói 10 lượt, 7,60/6,20, 3 Top4, 1 thắng.
Không quy khác biệt cho buff/nerf duy nhất vì các nhánh được chọn khác số lượng, trận có diễn biến khác.

## Đề xuất ở mốc 8 seed (trước holdout, đã thay thế)

1. Chọn D kiểm thêm holdout, không gọi D là cân bằng hoàn hảo. Kết quả cuối bên dưới.
2. Không nerf cả Frontliner vì Jungle top nhiều khi Gấu còn yếu; class template thử trước và nhân vật/skill offset sau vẫn là cách đúng.
3. Không buff HP/dame chung Marksman B vì Pen được lợi quá nhiều. Độc cần thử AI trói–độc–lùi hoặc bù tầm riêng có chi phí; Gấu cần rà kéo→dậm; Dark cần kiểm cửa burst/thoát thực chiến. Sói không cần chung buff.
4. Chỉ duyệt stats khi so cả FFA và duel/bộ kỹ năng. Không dùng số thắng 8 trận làm quyết định toàn bộ. Không có thay đổi mã/số sản phẩm bởi nhóm kiểm.

## Holdout D: đủ 16 cặp, kết luận cuối (thay thế đề xuất 8 seed)

Chạy tiếp đúng 8 seed còn lại đã có base/A, không đổi D. 8/8 hoàn thành 360s, 0 pageerror/NaN; toàn bộ 16/16 cặp D khớp seed, hero/slot và tọa độ ban đầu với base, mỗi tướng 60 lượt bot, AFK 4 lượt/tướng. Runtime 385/385 file vẫn khớp.

|Tướng|Thắng Base/A/D (16)|Top4 Base/A/D (60)|K/D Base|K/D A|K/D D|
|---|---|---|---|---|---|
|Jungle|5/9/6|18/28/24|7,77/5,25|8,58/4,87|7,90/5,40|
|Dark|2/2/1|19/13/10|7,50/6,65|6,63/6,43|6,98/6,82|
|Pen|8/3/7|20/19/23|8,22/6,25|7,85/6,18|8,22/5,87|
|Druid|1/2/2|7/4/7|5,97/8,15|5,17/7,68|6,10/8,02|

Lớp cuối trận (tính cả Druid biến dạng, không ngang số lượt; đây là thống kê quan sát, không điều khiển nhánh):

|Class|Base n/thắng/Top4%/K/D|D n/thắng/Top4%/K/D|
|---|---|---|
|Frontliner|80 / 5 / 22,5% / 6,96 / 5,89|74 / 6 / 32,4% / 7,41 / 5,72|
|Assassin|83 / 3 / 30,1% / 7,55 / 6,60|83 / 3 / 19,3% / 7,24 / 6,84|
|Marksman|77 / 8 / 27,3% / 7,57 / 7,26|83 / 7 / 28,9% / 7,27 / 6,93|

|Druid nhánh|Base n/thắng/Top4/K-D|D n/thắng/Top4/K-D|
|---|---|---|
|Gấu|20/0/0/4,55–7,80|14/0/0/5,29–7,07|
|Độc|17/0/1/5,29–10,82|23/0/1/4,78–9,70|
|Sói|23/1/6/7,70–6,48|23/2/6/7,91–6,91|

D làm mạng trung bình các lớp gần nhau hơn và phân bố đứng nhất giữa 4 tướng bớt tập trung rất nhẹ (tổng bình phương tỷ phần thắng 0,367→0,352; càng thấp càng đều). Nhưng phân bố Top4 **tập trung hơn** (0,277→0,306), Dark xuống từ 19/60 còn 10/60 Top4, Druid vẫn 7/60 và Gấu/Độc chưa cải thiện đáng tin cậy. A cũng tập trung hơn Base (thắng 0,383, Top4 0,325). Bộ D không chứng minh cải thiện toàn diện; chưa có lý do thay chỉ số sản phẩm bằng A/B/D.

**Kết luận cuối**: giữ nguyên giá trị đang chạy, chuẩn hóa cấu trúc Class/hero offsets trước. Sau khi đối chiếu refactor đúng toàn bộ số cũ, dùng dữ liệu trận đầy đủ để thử từng bù trừ của tướng/chiêu, không chuyển bất lợi của Pen sang Jungle/Dark hoặc buff nhầm cả Sói. Coi template class là mục đích thiết kế và mô hình kiểm, không ép tướng cùng mọi số nếu vai trò/thực chiến khác nhau. Không dùng kết quả này làm bằng chứng mọi Class cân bằng; không chỉnh source hoặc phát hành bởi nhóm thử.

## E: thử thêm duy nhất HP nền Assassin (16 seed, không chấp nhận)

E = D, chỉ tăng Assassin HP95→100 và Sói HP90→95 (giữ cùng offset −5 so class), không đổi tốc/đam/growth/kỹ năng. 8 seed đầu Dark đạt 1 thắng/9 Top4 và K/D 7,23/6,07 so D 0 thắng/5 Top4 và 6,63/6,67. Sói 1 thắng như D, 4/10 Top4 so 3/10; vì vậy chạy 8 seed holdout. Cả 16/16 cặp E khớp base từng slot, hoàn thành 360s logic, không lỗi JS/NaN; source vẫn khớp 385/385.

|Tướng|Thắng Base/D/E (trên16)|Top4 Base/D/E (trên60)|K/D Base|K/D E|
|---|---|---|---|---|
|Jungle|5/6/3|18/24/15|7,77/5,25|7,23/5,87|
|Dark|2/1/2|19/10/17|7,50/6,65|7,72/6,13|
|Pen|8/7/10|20/23/24|8,22/6,25|8,70/5,90|
|Druid|1/2/1|7/7/8|5,97/8,15|5,95/8,22|

E lớp cuối: Frontliner 73 lượt, 3 thắng, 20,5% Top4, K/D 6,96/6,16; Assassin 82 lượt, 3 thắng, 29,3% Top4, K/D 7,88/6,24; Marksman 85 lượt, 10 thắng, 29,4% Top4, K/D 7,32/7,12. Druid Gấu 13 lượt, 0 Top4, K/D 5,69/7,54; Độc 25 lượt, 1 Top4, K/D 4,00/10,04; Sói 22 lượt, 7 Top4, 1 thắng, K/D8,32/6,55.

HP lớp Assassin tăng giúp Dark phục hồi so D, nhưng Pen lại chiếm 10/16 trận (62,5%), hơn cả base 8/16 và Top4 cao hơn 20→24. Winner HHI 0,367→0,445, Top4 HHI 0,277→0,282. Sói không áp đảo số trận nhưng Độc/Gấu vẫn chưa hiệu quả. E không cải thiện cân bằng chung dù sửa đúng một chỗ yếu. Không gia tăng stats tùy hứng.

**Kết luận sau A/B/D/E:** giữ giá trị đã chạy; triển khai cấu trúc Class và offset mà không đổi gameplay trước, sau đó dùng fixture class-only + toàn bộ kit để kiểm từng bù trừ. Không chấp nhận bất kỳ candidate A/B/D/E nào là bản cân bằng chốt. Tổng 64 trận mới trên runtime (23.040 giây logic), cộng 8 trận base exact-runtime đã có. Dừng trình duyệt.
