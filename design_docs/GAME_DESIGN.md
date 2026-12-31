# BonkLand · Thiết kế cốt lõi và danh sách tính năng

## Mục tiêu và vòng lặp chơi

BonkLand là đấu trường cận chiến FFA cho 1 người chơi và 9 bot. Mục tiêu là dẫn đầu về số mạng hạ gục khi hết 6 phút. Chọn lúc giao tranh để kiếm XP và mạng, hoặc rút lui để giữ cấp và kỹ năng. Bo thu dần đưa các đấu sĩ về cùng một vùng ở cuối trận.

Menu cho phép chọn **Đấu trường FFA** hoặc **Luyện tập**. Luyện tập dùng cùng sân và luật trận, với AI tắt mặc định để người chơi có thể thử đòn trên bot đứng yên. Màn **Pick Your Hero** lấy danh sách từ `HERO_LIST`. [Bảng tướng](ROSTER.md) liệt kê nhân vật và dạng biến hình. Poker-man bắt đầu ở chất Cơ với 3 vạch thể lực. Sói dùng ô Q cho nội tại.

> [Các điểm chờ chủ dự án xác nhận](AUDIT_REVIEW.md) gồm chỉ số Gấu, Druid và Penetrator, XP rơi và xếp hạng. Bảng tướng phản ánh bản chạy hiện tại. Các con số mâu thuẫn trong tài liệu thiết kế vẫn cần duyệt.

1. Bắt đầu ở cấp 1 tại vị trí ngẫu nhiên trên bản đồ mới.
2. Nhặt nấm XP khi di chuyển. Tận dụng bụi, chướng ngại và vật phẩm để tiếp cận hoặc thoát giao tranh.
3. Ngắm bằng chuột, nối combo ba đòn và dùng thể lực để lướt né. Sát thương và mạng hạ gục giúp lên cấp nhanh hơn.
4. Chọn nâng cấp bị động ở mỗi mốc 3 cấp. Khi bị hạ, hồi sinh và xây dựng lại tiến độ đã mất.
5. Tiếp tục tranh hạng cho đến khi đồng hồ về 0.

## Luật trận và xếp hạng

| Hệ thống | Luật hiện tại |
| --- | --- |
| Sân đấu | Địa hình sinh ngẫu nhiên trên lưới 86 × 58 ô. Đấu sĩ xuất hiện ở các ô hợp lệ, cách nhau đủ để tránh chồng vị trí. |
| Bo | Mở hoàn toàn từ 0:00 đến 2:00, thu dần đến 5:00 và giữ kích thước cuối đến 6:00. Khi bo thu qua vị trí đấu sĩ, game đưa họ vào ô hợp lệ trong vùng chơi. |
| Bảng trong trận FFA | Hiện 5 đấu sĩ đầu tiên theo thứ tự xếp hạng. Giữ `Tab` để xem đủ 10 người, thả để thu gọn. Phím có thể đổi trong Cài đặt. Luyện tập giữ bảng DPS riêng. |
| Thứ hạng | Ưu tiên số mạng hạ gục. Khi bằng mạng, so `(hạ gục + hỗ trợ) / max(1, số lần bị hạ)`. Nếu cả hai tiêu chí bằng nhau, đấu sĩ đồng hạng. |
| Hạ gục và hỗ trợ | Một lần chết chỉ ghi một mạng cho đòn kết liễu đưa máu nạn nhân về 0. Xử lý theo thời điểm chạm; nếu trùng đúng mốc mô phỏng, xử lý sát thương lần lượt. Tính hỗ trợ cho đấu sĩ đã gây sát thương lên nạn nhân trong 10 giây trước khi nạn nhân bị đấu sĩ khác hạ gục. |
| Hồi sinh | Sau khoảng 1,2 giây, đấu sĩ hồi sinh ở ô hợp lệ trong bo, ưu tiên vị trí ngẫu nhiên an toàn xa địch và nguồn hồi phục gần; tránh chồng người, vật thể và nguy hiểm đang hoạt động, với đầy máu và khoảng 1,2 giây miễn sát thương. Mọi đấu sĩ FFA cũng có cùng 1,2 giây bảo hộ lúc vào trận. |
| Kích thước | Kích thước đấu sĩ tăng theo tỷ lệ hạ gục/bị hạ, tối đa 60%. Kích thước ảnh hưởng đến khoảng cách va chạm giữa đấu sĩ và tầm đánh. |

### Hạ gục và tổng kết

- Hạ thêm đối thủ trong vòng 10 giây kể từ mạng trước được tính vào chuỗi nhanh (Double Kill, Triple Kill, từ 4 mạng hiển thị số). Chuỗi sống tính liên tục tới khi tử trận. Hạ người đang có chuỗi từ 3 mạng là Shutdown. Từ 5 mạng liên tục có Rampage. Khi trùng điều kiện, thông báo ưu tiên chuỗi nhanh rồi tới Shutdown. Các danh hiệu chỉ hiển thị, không cộng thưởng.
- Bảng tử trận hiển thị trong 5,5 giây, tổng hợp HP thực mất trong 8 giây trước khi bị hạ của mạng hiện tại. Đòn kết liễu đứng đầu, các đòn cùng người và nguồn được gộp. Sau 3 nhóm chính, phần còn lại được cộng vào Nguồn khác. Hồi sinh vẫn sau 1,2 giây khi có vị trí hợp lệ.
- Bảng cuối FFA trao MVP cho người đứng đầu theo luật hiện tại. Đồng hạng nhất cùng có vương miện. Sát thương tính HP thực trừ của đấu sĩ khác, bỏ phần vượt máu và sát thương lên quái. Hồi máu tính lượng thực phục hồi, gồm hồi tự nhiên, kỹ năng, lõi và vật phẩm, loại trừ hồi sinh và tăng HP tối đa. Các số làm tròn khi hiển thị. Bảng ghi chuỗi sống tốt nhất và các lõi của người chơi trong trận này.

### Hiệu ứng trong trận

- Chuyển cảnh vào sảnh và trận trong 0,36 giây. Khi xuất hiện có cột sáng xanh ngọc và khi hồi sinh có cột sáng xanh lam trong 0,9 giây. Lên cấp 15 mở cánh vàng trong 1,45 giây. Các hiệu ứng không thay đổi chỉ số, điều khiển hoặc thời gian miễn thương.
- Tướng thắng thực hiện động tác riêng ở đầu bảng kết quả. Các tướng đồng hạng nhất lần lượt xuất hiện mỗi 2,8 giây. Tùy chọn giảm chuyển động của hệ thống bỏ chuyển cảnh, giữ tư thế chiến thắng tĩnh và giản lược cột sáng.
- Chuỗi mạng dùng âm hiệu ngắn. Nhạc trận tăng dần tốc độ lên 105,5% khi trao đổi sát thương giữa người chơi và đấu sĩ khác, 110% khi còn dưới 35% máu trong giao tranh. Sau 4 giây yên tĩnh, khi chết hoặc hết trận, nhạc dần trở lại nhịp thường. Giữ điều khiển âm lượng, tạm dừng và tắt tiếng.

## Quy ước khoảng cách và tốc độ

Khoảng cách dùng **đơn vị bản đồ**. Một đơn vị tương ứng với một pixel trên Canvas logic ở tỷ lệ 1:1. Khi giao diện co giãn theo cửa sổ, tốc độ và khoảng cách trong mô phỏng vẫn giữ nguyên. Tọa độ `(x, y)` của đấu sĩ là điểm neo gần chân. Trục X tăng sang phải, trục Y tăng xuống dưới. Mọi ngưỡng giữa hai đấu sĩ dưới đây đo theo đường thẳng nối hai điểm neo.

Khi bấm đúng phần hình hiển thị của một đấu sĩ địch còn sống và nhìn thấy được, đòn đánh, chiêu định hướng hoặc kiếm vật phẩm lấy hướng tới điểm neo va chạm tại lần nhập lệnh. Không tự bám theo mục tiêu đang chạy; nếu người chơi đổi hướng chuột thì lấy lệnh mới theo cơ chế chiêu hiện hành. Bấm khoảng trống giữ hướng tự do. Các quy tắc về tầm, góc, va chạm, tường và bo không thay đổi.

### Bản đồ và hitbox

| Hạng mục | Kích thước hoặc quy tắc |
| --- | --- |
| Một ô địa hình | 80 × 80 đơn vị. |
| Bản đồ khi bo mở | 86 × 58 ô, tương đương **6.880 × 4.640 đơn vị** theo thứ tự rộng × cao. |
| Vùng chơi khi bo thu xong | 24 × 16 ô, tương đương **1.920 × 1.280 đơn vị**. Bo cắt 31 cột ở mỗi bên và 21 hàng ở mỗi đầu. |
| Khung nhìn | Canvas logic **1.200 × 800 đơn vị**, tương đương 15 × 10 ô theo kích thước. Camera bám theo người chơi. |
| Kiểm tra tường và biên bo | Game kiểm tra bốn góc của hình vuông **36 × 36 đơn vị** quanh điểm neo, cách tâm 18 đơn vị trên mỗi trục. Kích thước này cố định. |
| Va chạm giữa hai đấu sĩ | Mỗi đấu sĩ có bán kính **29 × hệ số kích thước**. Hai đấu sĩ cỡ cơ bản bắt đầu bị đẩy tách khi khoảng cách giữa hai tâm nhỏ hơn **58 đơn vị**. |

Hệ số kích thước bắt đầu ở **1,00**, tăng theo tỷ lệ hạ gục/bị hạ và tối đa **1,60**. Hệ số này áp dụng cho bán kính va chạm giữa đấu sĩ và các phép tính tầm đánh bên dưới.

### Tầm đánh (attack range)

Đòn thường cận chiến đo khoảng cách tâm–tâm ở thời điểm ra đòn. Ngưỡng tầm đánh thực tế là **tầm trong mã × 1,78 × hệ số kích thước người đánh**. Tâm mục tiêu phải nằm trong góc quét, đường đánh phải thông thoáng và mục tiêu phải đang có thể nhận sát thương.

| Đòn | Tầm trong mã | Ngưỡng tâm–tâm ở kích thước cơ bản | Góc quét toàn phần |
| --- | ---: | ---: | ---: |
| Vung | 48 | **85,44 đơn vị** | ≈ 137,5° |
| Đánh ngược | 50 | **89 đơn vị** | ≈ 160,4° |
| Hất tung | 46 | **81,88 đơn vị** | ≈ 103,1° |

Các kỹ năng cận chiến đánh theo góc quét dùng cùng công thức, với thông số riêng. Marksman bắn tên bay ở **950 đơn vị/giây**. Mũi tên thường bay tối đa **285 đơn vị** tính từ điểm bắn, rồi hết tầm hoặc dừng khi gặp tường, biên bo hay mục tiêu hợp lệ đầu tiên. Va chạm tính từ đường bay đến vòng va chạm của mục tiêu. [Bảng tổng hợp hero & kỹ năng](ROSTER.md) · [Registry](../src/heroes/registry.js) · [Mô phỏng đường bay](../src/skills/projectiles.js)

Chỉ báo tầm của Penetrator là vòng tròn tâm tại chân, bán kính danh nghĩa **285 + 28 × hệ số kích thước người bắn** (313 đơn vị ở cỡ cơ bản). Đây là tầm để ước lượng, không phải vùng sát thương tròn: tầm dọc thực ngắn hơn, tường/bo có thể chặn đường tên; biên ngang tên điện, làn tên song song và bán kính cơ thể mục tiêu ảnh hưởng đến điểm chạm. Vòng không đổi theo hướng hoặc mục tiêu.

**Cuồng Phong** dùng vùng tròn với bán kính **63,375 × hệ số kích thước người đánh** trong trận thường. Đòn chạm khi vùng xoay giao với vòng va chạm của mục tiêu. Ngưỡng tâm–tâm là bán kính xoay cộng **29 × hệ số kích thước mục tiêu**, tương đương **92,375 đơn vị** khi cả hai đấu sĩ ở cỡ cơ bản.

### Tốc độ chạy và tầm lướt

| Hành động | Tốc độ |
| --- | ---: |
| Người chơi chạy thường | Frontliner **140**, Assassin **165**, Marksman **150** đơn vị/giây, kể cả khi chạy chéo. |
| Người chơi chạy khi có vật phẩm tăng tốc | Nhân tốc độ chạy của class với **1,25** trong 4 giây. |
| Người chơi di chuyển trong Công lý rừng xanh | Tăng **12%** tốc độ chạy hiện tại (Frontliner cơ bản: **156,8 đơn vị/giây**); điều khiển hướng bằng WASD ngay từ đầu chiêu, không tự lao theo chuột, thả phím thì đứng yên. |
| Bot đi tìm nấm hoặc đuổi đối thủ | Theo tốc độ cơ bản của nhân vật/dạng biến hình, dùng cùng cơ chế tăng tốc và nâng cấp như người chơi; không tăng chỉ số riêng cho bot. |

Một cú lướt đầy đủ kéo dài **0,27 giây**, có tốc độ giảm dần theo công thức `320 × (1 + 0,7 × cos(π × t / 0,27))` đơn vị/giây, với `t` là số giây từ lúc bắt đầu lướt. Quãng đường danh nghĩa theo công thức liên tục là **86,4 đơn vị**, tương đương **1,08 ô**. Với bước mô phỏng cố định 1/60 giây trên đường trống, cú lướt đi khoảng **82,35 đơn vị**. Quãng đường thực tế phụ thuộc vào bước mô phỏng, va chạm với địa hình hoặc bo, và thời điểm người chơi nối sang đòn đánh. Thoắt ẩn chỉ đổi tốc độ hồi thể lực.

Hoạt ảnh chạy dùng quãng đường di chuyển và số khung riêng theo tướng. Xem [quy chuẩn sprite](HERO_INTEGRATION.md) và [bộ vẽ mặc định](../src/ui/spriteRenderer.js).

## Giao tranh

- **Combo cơ bản.** Frontliner dùng ba đòn vung, đánh ngược và hất tung (**16 / 20 / 26** sát thương gốc); Assassin dùng cùng chuỗi ba đòn với **19 / 24 / 32** sát thương gốc. Marksman dùng ba phát bắn riêng, gây lần lượt **13 / 15 / 20** sát thương gốc.
- **Gấu – Bụi Gai Kéo.** Dây gai nối Gấu với mục tiêu khi kéo trong 0,25 giây, chậm dần về khoảng cách 62 đơn vị. Dừng nếu đường kéo bị chắn.
- **Kỹ năng chủ động.** Trỏ chuột rồi nhấn `Q` để dùng kỹ năng chính hoặc `E` để dùng chiêu cuối. Mỗi kỹ năng có hồi chiêu riêng, hiện dải quét hồi chiêu trên thanh kỹ năng. Hai phím này vẫn dùng để ra đòn khi bảng nâng cấp đang mở.
- **Nối đòn và lướt.** Game ghi nhận trước tối đa hai đòn nối khi đang đánh. Có thể bắt đầu lướt sau thời điểm ra đòn của đòn thường, hoặc nhập đòn đánh trong lúc lướt để nối ở nửa sau của cú lướt. Giữ hướng chạy có thể cắt phần hồi đòn thường khi hàng đợi đòn trống.
- **Thể lực.** Frontliner có 3 vạch, Assassin có 4 vạch và Marksman có 2 vạch. Mỗi lần lướt tốn 1 vạch và có khoảng 0,23 giây miễn sát thương. Thể lực bắt đầu hồi sau 1,3 giây kể từ lần lướt cuối, với tốc độ cơ bản 1 vạch mỗi 1,3 giây.
- **Va chạm đòn.** Hai đòn cận chiến có thể cùng gây sát thương nếu chúng trúng lẫn nhau đúng cùng thời điểm, kể cả khi cả hai đấu sĩ cùng bị hạ. Đòn cận chiến có thể đẩy lùi hoặc hất tung. Tên gây sát thương khi chạm mục tiêu trong lúc bay.

## XP và kỹ năng

Nấm cho 2, 10, 20 hoặc 40 XP. FFA nhận XP bằng 50% lượng máu thực tế đã trừ của đối thủ, cộng dồn phần lẻ, và thêm 40 XP khi hạ gục. Nhặt nấm được cộng thêm 25% XP khi thấp hơn cấp trung vị của tất cả đấu sĩ ít nhất 2 cấp, cộng với Thợ săn nấm nếu có; không áp dụng dự phòng cấp 15. Từ cấp hiện tại lên cấp tiếp theo cần `45 + 15 × (cấp hiện tại − 1)` XP. Cấp tối đa là 15. Mỗi cấp tăng thêm máu tối đa (**+6,5% / +7% / +8,5%** với Marksman / Assassin / Frontliner) và sát thương đòn đánh cơ bản (**+4,5% / +5,5% / +6%** với Frontliner / Assassin / Marksman).

Ở cấp 15, người chơi và bot chỉ nhặt nấm tím và vàng để tích tối đa 150 XP dự phòng. Mỗi nấm cho 10 hoặc 20 XP dự phòng, cộng 25% nếu có Thợ săn nấm và cộng dồn phần lẻ cho lần nhặt kế tiếp trong cùng giai đoạn. Khi đầy, đấu sĩ ngừng nhặt nấm. XP giao tranh không vào dự phòng. Khi chết, dự phòng bù vào khoản mất 15% tổng XP, tối đa một cấp rồi về 0. Lượng nấm rơi dựa trên XP thực mất.

Hai kỹ năng chủ động có sẵn từ cấp 1. Các mốc 3, 6, 9, 12 và 15 lần lượt mở 5 ô nâng cấp bị động. Người chơi nhấp vào một trong tối đa 3 lựa chọn ngẫu nhiên trong khi trận tiếp tục. Bot cũng nhận tối đa ba lựa chọn và cân nhắc tướng, các lõi đã có, lối chơi và tình hình giao tranh. Khi bị hạ, đấu sĩ mất **15% tổng XP đã tích lũy, tối đa một cấp** (dự phòng bù vào khoản mất, tự quy đổi lại cấp và XP tương ứng), **vẫn giữ nguyên các nâng cấp đã chọn** và khi lên lại các mốc cấp cũ sẽ không được chọn lại. Một phần tư lượng XP mất đi, làm tròn lên, rơi ra thành nấm.

| Nâng cấp bị động | Nhóm | Hiệu ứng |
| --- | --- | --- |
| Thoắt ẩn | Cơ động | Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây (thay vì 1,3 giây); không kết hợp Hồi Đà. |
| Hồi Đà | Chiến thuật | Khi sát thương trực tiếp trúng tướng địch còn sống và thiếu ≥0,75 vạch thể lực, hồi 0,75 vạch; hồi 5 giây, không thưởng khi hạ gục, không tính vật phẩm hay sát thương theo thời gian. |
| Da dày | Phòng thủ | Giảm 15% sát thương từ đòn đánh & kỹ năng; giảm sát thương bẫy gai từ 20 xuống 14. Không kết hợp Giáp Tiễn/Giáp Đao. |
| Giáp Tiễn | Phòng thủ | Giảm 28% sát thương trực tiếp từ đạn bay, không áp dụng cận chiến, vật phẩm hoặc sát thương theo thời gian. |
| Giáp Đao | Phòng thủ | Giảm 28% sát thương trực tiếp từ cận chiến, không áp dụng đạn bay, vật phẩm hoặc sát thương theo thời gian. |
| Sinh lực | Sinh tồn | Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm. |
| Liên hoàn | Tấn công | Tăng 12% tốc đánh thường; đòn thứ 3 kéo nhẹ địch về phía mình, tối đa 36 đv. |
| Kiên cường | Phòng thủ | Giảm 30% choáng từ đòn thường (0,21 → 0,15 giây) và giảm 30% lực đẩy lùi. |
| Tái kích | Kỹ năng | Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động. |
| Sắc bén | Tấn công | Tăng 12% sát thương đòn thường và kỹ năng chủ động. Không kết hợp Vũ Lực/Bạo Pháp. |
| Vũ Lực | Tấn công | +22% sát thương trực tiếp đánh thường, không tăng Q/E, độc, chảy máu hoặc vật phẩm. |
| Bạo Pháp | Kỹ năng | +18% sát thương trực tiếp Q/E, không tăng đánh thường, độc, chảy máu hoặc vật phẩm. Không xuất hiện cho Jackpot. |
| Phục kích | Chiến thuật | Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây). |
| Khát máu | Giao tranh | Hạ gục hồi 8% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 3% máu tối đa. |
| Nhẹ bước | Cơ động | Tăng 10% tốc độ chạy cơ bản. |
| Hồi sức nhanh | Sinh tồn | Hồi 4,5% máu tối đa/giây thay 3%; giữ mốc ngoài giao tranh 5 giây và giới hạn 70% máu. |
| Thợ săn nấm | Kinh tế | Tăng 25% XP từ nấm, giữ phần lẻ đến khi đủ 1 XP. Xóa phần lẻ khi lên cấp 15, bị hạ hoặc sang trận mới. Tăng 25% lượng hồi của đùi gà và thời gian tăng tốc (4 → 5 giây). |
| Nam Châm Nhỏ | Kinh tế (Cấp 3+) | Tăng 20 đv tầm nhặt trực tiếp nấm và vật phẩm hỗ trợ; không áp dụng cho bom, bẫy đã đặt hay xuyên tường. Không cộng khi Nam châm đang hoạt động. |
| Tiếp Tế | Kinh tế (Cấp 3+) | Giữ tối đa hai vật phẩm chưa dùng; dùng lần lượt theo thứ tự nhặt. Đồ tự kích hoạt vẫn không chiếm ô. Khi chết rơi cả hai; Đoạt Bảo chỉ làm rơi một món đầu. |
| Đoạt Bảo | Chiến thuật (Cấp 6+) | Đòn thường thứ 3 gây sát thương lên đấu sĩ còn sống làm rơi tối đa một món đang cầm chưa dùng (Khiên, Vỏ chuối, Kiếm, Bùa biến hình); sau 0,4 giây ai cũng có thể nhặt. Hồi 10 giây từ lần làm rơi thành công, không làm mới khi chết; không tác động hiệu ứng đồ đang chạy. Không áp dụng cho kỹ năng, sát thương theo thời gian hay NPC. |
| Phá Thể Lực | Chiến thuật (Cấp 6+) | Đòn thường thứ 3 gây sát thương lên đấu sĩ còn sống, trừ tối đa 1 vạch thể lực (không âm), tối đa một lần mỗi đòn. Hồi 6 giây từ lần thực sự trừ thể lực. Chữ Phá Thể Lực hiện trên mục tiêu khi kích hoạt. |
| Phá Khiên | Chiến thuật (Cấp 6+) | Đòn thường thứ 3 thực sự bị Khiên đang giơ chặn phá Khiên mà không gây sát thương lên người được chặn từ cả đòn đó. Hồi 8 giây, tối đa một Khiên mỗi đòn. Chữ Phá Khiên hiện trên mục tiêu khi phá thành công. |
| Giáp Cuồng Phong | Độc quyền · Frontliner (Cấp 9+) | Giảm 25% sát thương nhận vào khi xoay Công lý rừng xanh. |
| Ám Ảnh | Độc quyền · Assassin (Cấp 9+) | Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát. |
| Tiễn Nhanh | Độc quyền · Marksman (Cấp 9+) | Tăng tốc độ mũi tên lên 1.150 đv/giây. |

**30/12 — 6 lõi chung được chủ dự án duyệt thử dev:** giữ rút đều ba thẻ, tối đa năm lõi, nhánh Druid cấp 3. Chỉ chọn một lõi trong từng nhóm: Sắc bén/Vũ Lực/Bạo Pháp; Da dày/Giáp Tiễn/Giáp Đao; Thoắt ẩn/Hồi Đà. Không đổi chỉ số tướng hay lõi cũ. Bản Online chưa đổi.

## Địa hình và vật phẩm

Chướng ngại rắn chặn di chuyển và đòn đánh. Đấu sĩ trong bụi được ẩn khỏi góc nhìn và minimap của đối thủ đứng ngoài ô bụi đó. Nấm và vật phẩm xuất hiện lại trong vùng chơi trong suốt trận.

| Vật phẩm | Tác dụng khi tiếp xúc |
| --- | --- |
| Hồi máu | Hồi 30% máu tối đa, giới hạn ở lượng máu tối đa. Đấu sĩ đang đầy máu để lại vật phẩm trên sân. |
| Tăng tốc | Tăng 25% tốc độ chạy trong 4 giây (Thợ săn nấm kéo dài thành 5 giây). |
| Bẫy gai | Gây 20 sát thương nếu đấu sĩ đang có thể nhận sát thương, rồi biến mất. |
| Bom | Khi đấu sĩ thường chạm bom trên đất, bom bật lên rồi rơi thẳng xuống đúng vị trí ban đầu theo ngòi 0,85 giây; phạm vi nhận đòn ban đầu bán kính 48 đv để dễ điều hướng. Khi được đánh trúng, bom bay theo hướng đòn đánh ở 330 đv/giây trong 0,65 giây; phạm vi nhận đòn đang bay trở về 15 đv. Có thể dùng đòn đánh để chuyển hướng bom đang bay và nhận quyền ghi công. Nếu đứng trong vùng chân bom, bom đổi sang đúng hướng đòn đánh; nếu đứng lệch, góc quét phải chạm vùng nhận đòn trên mặt đất của bom. Bom đứng yên nổ khi hết ngòi; bom đã bay nổ khi hết thời gian bay hoặc khi chạm đấu sĩ khác sau khoảng chờ ban đầu, gây 40 sát thương gốc trong bán kính 80 đơn vị. Vụ nổ có thể gây sát thương đấu sĩ phía sau tường; đòn đánh đổi hướng bom vẫn bị tường chặn. |

### Cân bằng nâng cấp

- Độc I tăng tầm cả ba đòn thường từ 160 lên 180. Giữ bán kính nổ bình độc 80; Q/E Druid Độc có tầm bay 300 đv (Penetrator đánh thường 285 đv). Khi bị hạ, Druid giữ nhánh đã chọn.
- Chảy Máu của đòn thứ ba và Lao Cắn cộng dồn từng lần trúng: mỗi lớp gây 3 sát thương/giây trong 3 giây (9 tổng); lõi Chảy Máu cấp 6 kéo dài mỗi lớp lên 5 giây (15 tổng). Hai lớp đủ thời lượng gây 18 hoặc 30 sát thương, không làm mới hay xóa lớp cũ. Mỗi lớp ghi công đúng nguồn gây, dừng khi nạn nhân chết. Mùi Máu cấp 6 tăng 15% tốc chạy hướng tới đối thủ nhìn thấy trong 360 đv còn ít nhất một lớp Chảy Máu của chính Sói.
- Huyết Lang (Sói): tự hồi 70% HP thực tế đã trừ từ từng nhịp Chảy Máu do Sói gây ra và 20% từ mọi nguồn sát thương khác do Sói gây (đòn thường/Lao Cắn, Độc còn hiệu lực, vật phẩm có chủ và mục tiêu trung lập có HP hữu hạn). Không tự hồi khi chết, khi đánh hụt/bị chặn hay từ sát thương không do Sói gây. Hồi tối đa tới đủ HP; phần hồi thực tế hiện ở ô nội tại Q. Khát máu và thưởng hạ/hỗ trợ giữ riêng như cũ.
- Độc cộng dồn từng lần trúng của bình độc đòn 3, Bụi Gai Độc hoặc hạt Mầm Phục. Mỗi lớp gây 3 + 2% máu tối đa của mục tiêu mỗi giây, làm tròn như cũ; 3 tick gốc, 4 với Độc I, 6 với Độc Thâm. Giữ sát thương trực tiếp và hồi chiêu. Mầm Phục cấp 6 đặt hạt độc khi E bay hết tầm không va chạm (2,5 giây, chờ 0,35 giây, bán kính 32, tối đa một).
- Bám Vách cấp 6: Q Gấu chạm tường đá trước đối thủ kéo Gấu tới sát bề mặt tường đá hợp lệ trong 0,25 giây, không xuyên chướng ngại/thân, không thêm miễn đòn.
- Bụi Gai Kéo tầm bay 390 đv; đánh thường của Gấu có tầm 90,78–97,9 đv; vẫn kéo nạn nhân về cách Gấu khoảng 62 đv.
- Lốc Xoáy cấp 9 đổi lực đẩy lần chạm đầu của vòng một Công lý rừng xanh thành lực hút, vòng sau giữ cơ chế gốc.
- Hồi Trảm cấp 9: Sát Kiếm bay hết tầm không va tường thì quay về, có tầm bay đường về tối đa 246 đv và gây 50% sát thương gốc, không kết liễu cộng thêm hoặc hất tung.
- Săn Đuổi cấp 9: Lao Cắn trực tiếp hạ địch lập tức hồi hoàn toàn Lao Cắn; không tính DOT, hỗ trợ hoặc đòn thường.
- Chấn Động cấp 9: Địa Chấn để lại vùng đất nứt trong 2 giây theo footprint chiêu, chậm 30% tốc đi của đối thủ trong vùng, không cộng dồn, không tác động lướt hoặc lực đẩy.
- Phục Săn cấp 6: Lao Cắn của Sói thi triển từ bụi có tầm 350 thay vì 200 đv, hiện vòng tầm khi E sẵn sàng; Lao Cắn tăng tốc lao 720 đv/s, cắn 0,27s (impact 0,085s), giữ giới hạn tường, bo, địch và dame.
- Khi dính chảy máu hoặc độc, phần HP sắp mất theo số tick còn lại được tô trên thanh hiện có: đỏ là chảy máu, xanh lá là độc, tổng không vượt HP hiện tại và không gây thêm sát thương.
- Thịnh Nộ Rừng Xanh hồi 4% máu tối đa một lần cho mỗi vòng gây sát thương lên đấu sĩ. Đánh trúng nhiều người trong cùng vòng vẫn chỉ hồi một lần. Vòng trượt không hồi.

### Đấu trường FFA

Boss và cây chỉ xuất hiện trong FFA. Phím `M` bật hoặc tắt âm thanh.

Mỗi người có một ô chứa, hoặc hai ô nếu có Tiếp Tế. Nhấn chuột phải, `K` hoặc `Num 2` trên sân khi nhân vật tự do để dùng theo hướng chuột. Đồ đang giữ rơi xuống đất khi bị hạ. Chỉ nam châm kích hoạt ngay cả khi ô đã đầy. Nấm khổng lồ nằm trong ô chứa và dùng như các vật phẩm khác.

| Vật phẩm | Tác dụng |
| --- | --- |
| Nam châm | Trong 10 giây, tăng tầm hút thêm 2 ô (160 đơn vị). Nấm, quả và vật phẩm hợp lệ di chuyển về phía người dùng, chỉ ghi nhận khi tới gần. Bỏ qua đồ cần ô chứa khi ô đã đầy và đồ hồi máu khi đầy máu. Không hút bom, cọc, bẫy hoặc đồ xuyên tường. Tiếng hút chỉ phát khi người chơi nhặt thành công, các lần hút liên tiếp cách nhau dưới 0,4 giây dùng chung một tiếng. |
| Khiên | Xoay theo chuột trong 5 giây, chặn góc 120°, đẩy người đánh cận chiến. Chặn lợn rừng nhưng không đẩy lợn. Dùng lại phím vật phẩm để hạ khiên sớm. Khóa di chuyển, lướt và tấn công khi giữ khiên. |
| Vỏ chuối | Đặt dưới chân, bán kính kích hoạt 110 đv nhân kích thước đối thủ, tồn tại 25 giây. Hất tung đối thủ tại chỗ trong 0,8 giây hoặc làm lợn đang húc bị choáng. |
| Kiếm | Bay tối đa 6 ô (480 đv), dừng khi chạm tường hoặc mục tiêu đầu. Gây 15% máu tối đa của đối thủ. |
| Nấm khổng lồ | Dùng từ ô chứa: tăng 60% kích thước và 15% sát thương đòn đánh/kỹ năng trực tiếp trong 3 giây, giảm 15% tốc độ chạy, hất tung mỗi địch trong bán kính 110 tối đa một lần. |
| Bùa biến hình | Đi lại dưới dạng bụi cỏ. Tấn công, dùng chiêu, lướt, dùng vật phẩm khác hoặc chịu sát thương thì hiện hình. |

Bắt đầu FFA với 4 Vua Nấm, 4 Lợn Rừng, 6 Cây Hoa Quả. Mật độ được điều chỉnh theo vùng an toàn. Các con số về số lượng, tốc độ, thời lượng chưa chốt là tham số thử nghiệm trong `src/engine/arena.js`.

- Vua Nấm có 12 vạch. Khi sống, thân dưới tại chân có vùng va chạm vật lý bán kính 87 đv (cộng bán kính thân đấu sĩ); không thể chạy/lướt/bị đẩy xuyên thân. Mũ nấm vẫn là vùng trúng đòn riêng, không phải vật cản di chuyển. Khi chết hoặc bị loại khỏi vùng bo, thân hết chặn. Đòn cận chiến và tên có thể trúng cả thân lẫn mũ, chạm cả hai vùng vẫn chỉ tính một lần. Bot chọn khoảng cách đánh theo tầm đòn của từng tướng. Một đòn trực tiếp, một viên đạn hoặc một vòng xoay trúng trừ một vạch. Còn 9, 6, 3 vạch rơi 3–5 nấm. Khi chết rơi 12–18 nấm, ai nhặt được thì hưởng. Hồi sau 60 giây nếu vùng chơi còn chỗ.
- Lợn Rừng có 6 vạch máu, mỗi lần nhận sát thương mất 1 vạch. Khi bị hạ, rơi 5 nấm (1 + 5 + 10 + 5 + 1 EXP) và 2 đùi thịt. Sau 45 giây có thể xuất hiện lại nếu chưa đến phút thứ 4. Khi đi bộ, nhân vật trượt dọc thân lợn, chạm bình thường không bị đẩy lùi. Lợn giữ hướng húc đã khóa dù mục tiêu né khỏi vùng cảnh báo. Lợn phát hiện trong 3 ô, lấy đà 0,8 giây rồi húc thẳng tối đa 9 ô (720 đơn vị) với tốc độ 875 đơn vị/giây. Mỗi người trúng một lần mỗi lượt, mất 15% máu tối đa và bị hất tung. Đâm tường, kể cả thân chạm góc đá khi húc chéo, dừng sát vật cản và choáng 2 giây. Sau khi húc xong hoặc hết choáng, lợn chờ 0,6 giây trước khi có thể lấy đà tiếp. Lợn biến mất khi còn 2 phút. Ô vàng trên bản đồ nhỏ đánh dấu lợn còn sống.
- Đàn lợn FFA tách khỏi boss. Từ giây 35, mỗi 35 giây trước phút thứ 4, 6 con chạy ngang theo 3 hàng, đổi hướng giữa các đợt. Mỗi đợt đổi vị trí đường chạy, khoảng cách hàng và nhịp xuất phát. Mỗi đợt khóa đường chạy theo khung nhìn lúc báo trước 1,3 giây, không đuổi theo người chơi. Vùng cảnh báo và chỉ báo hướng còn đến khi con cuối chạy qua (vùng đỏ mờ dần theo phần đường chưa chạy). Nếu người chơi chết lúc đến lịch, bỏ lượt đó, không dồn lượt sau khi hồi sinh. Mỗi con húc một lần mỗi mục tiêu, gây 10% máu tối đa và hất sang bên 0,7 giây. Đang bị hất tung không trúng thêm, khi đáp đất có thể bị con khác húc.
- Cây Hoa Quả có 3 vạch. Khi vỡ rơi 3 quả, mỗi quả hồi 12% máu tối đa. Quả tồn tại 15 giây. Cây mọc lại sau 35 giây.

### Hồi phục

Sau 5 giây không gây hoặc nhận sát thương, hồi 3% máu tối đa mỗi giây đến 70%. Hạ đối thủ hồi 12%, tăng thành 18% nếu đối thủ cao hơn trên 3 cấp, giảm còn 10% nếu thấp hơn trên 3 cấp. Hỗ trợ hồi 5%. Người đang dẫn đầu duy nhất trước khi hạ đối thủ hồi thêm 5% và 1 vạch thể lực. Vương miện trên minimap tuân theo tầm nhìn. Khát máu cộng riêng 8% khi hạ và 3% khi hỗ trợ.

## Danh sách tính năng hiện có

| Nhóm | Tính năng |
| --- | --- |
| Menu | Chọn FFA hoặc Luyện tập, carousel chọn ngoại hình bằng nút, bàn phím hoặc thao tác vuốt, quay về menu từ trận. |
| Trận đấu | FFA 10 đấu sĩ, bản đồ và vị trí xuất phát ngẫu nhiên, bo thu, hồi sinh, tính mạng và hỗ trợ, xếp hạng chung cuộc có đồng hạng. |
| Điều khiển và chiến đấu | Di chuyển bằng WASD, ngắm bằng chuột, combo ba đòn, ghi nhận trước đòn nối, lướt né, chuyển từ lướt sang đánh, hất tung và xử lý đòn trúng đồng thời. Khi nhiều đấu sĩ tiếp xúc đúng cùng thời điểm và các đòn hợp lệ, tất cả các đòn được tính; nếu đòn trước làm mục tiêu ra khỏi tầm thì đòn sau không trúng. |
| Tiến trình trong trận | Nấm XP, XP giao tranh, cấp 1–15, 5 nâng cấp bị động và rơi nấm khi bị hạ. |
| Class và kỹ năng | Frontliner, Assassin và Marksman có chỉ số riêng. Mỗi nhân vật có một kỹ năng chính và một chiêu cuối từ cấp 1, thi triển theo hướng chuột và hiển thị hồi chiêu trên HUD. |
| Đấu trường FFA | Vua Nấm, Lợn Rừng, Cây Hoa Quả, hai vật phẩm kích hoạt ngay và bốn vật phẩm dùng bằng chuột phải. |
| Môi trường | Bụi ẩn nấp, chướng ngại rắn, hồi máu, tăng tốc, bẫy gai và bom có thể đổi hướng khi đang bay. |
| Bot khi giao tranh | Ước lượng số đòn còn cần để kết liễu, sát thương có thể nhận, cấp, thể lực, tầm đánh, kỹ năng sẵn sàng, khống chế và số địch ở gần. Giữ ý định trong thời gian ngắn để tránh đổi ý liên tục. Khi khỏe và gặp đối thủ đơn lẻ tương đương, bot có thể bỏ tạm lộ trình nhặt nấm để giao tranh, tùy phong cách. Cận chiến có thể lướt áp sát khi có đường an toàn và cơ hội nối đòn, kể cả lúc đối thủ cận chiến đang sơ hở; giữ thể lực thoát, hạn chế lướt đuổi vô ích theo phong cách của từng bot. Khi nhận biết đòn báo trước từ đối thủ đang lộ diện, bot cân nhắc khoảng cách, thời điểm va chạm, đòn đáp trả khả thi và xu hướng mạo hiểm; có thể bước lệch hoặc lùi chờ đòn qua, không biết trước cooldown hay né hoàn hảo. Tướng có tầm bắn dài hơn có thể giữ khoảng cách lớn hơn khi đòn đang hồi, cận chiến tìm góc áp sát theo tầm đánh thực. Có thể bỏ truy đuổi khi rủi ro tăng. Ghi nhớ tối đa 5 hành động thấy được trong 4 giây của đối thủ đang theo dõi. |
| Giữ mạng | Lúc nguy hiểm, ưu tiên đường thoát có thể lướt, dùng kỹ năng phòng thủ, vòng qua góc đá để khuất tầm hoặc tìm đùi gà, quả và cây trong 8 ô. Nhu cầu hồi phục phụ thuộc cả thể lực, sát thương còn kéo dài và mức chấp nhận rủi ro của từng bot. Khi ít máu, đang rút lui và đối thủ nhìn thấy vẫn dí sát, bot có thể dùng thêm lướt sau thời gian phản ứng ngắn hơn; vẫn cần đủ thể lực, đường thoát hợp lệ và không bị khống chế. |
| Đọc hướng và truy đuổi | Ước lượng quãng chạy từ hai mẫu nhìn thấy đã qua độ trễ. Bỏ dự đoán nếu tốc độ bất thường hoặc đường bị chắn. Khi quan sát được nhiều lần lướt cùng phía, bot có thể chỉnh hướng nhẹ theo thói quen trong 7 giây. Bot cận chiến có thể dùng lượt lướt cuối để áp sát địch yếu khi còn khỏe, đường thông và không thấy đối thủ khác ở gần. |
| Nhử đòn | Bot cận chiến ghi nhớ các đòn hướng vào mình ở gần. Tùy tính cách và tình hình, bot có thể lùi chéo rồi quay lại khi đối thủ ra đòn. Bỏ nhử khi cần kết liễu, hồi phục hoặc thoát hiểm. |
| Chú ý khi bị vây | Với mỗi đối thủ gần sau người đầu, thêm 30–65 ms vào độ trễ mẫu ngắm và tăng sai số, tối đa hai lần. Khi đánh giá giao tranh giữa các đối thủ, chỉ xét 3–4 người gần nhất trong 245 đơn vị có đường nhìn. Cơ hội tranh mạng có độ trễ và hết hạn. |
| Lõi và cách đánh | Jungle Front cân nhắc xoay có giáp hoặc Địa chấn mở rộng khi nhiều địch áp sát. Cung thủ ưu tiên đẩy lùi có choáng khi bị áp sát và cường hóa loạt bắn ở xa. Sói bị thương ưu tiên đánh thường vào địch chảy máu. Lancer giảm ưu tiên lao vào khi có nguy cơ bị đánh bên sườn. |
| Bot xạ thủ | Giữ tầm dựa trên tầm đánh hiện tại, xét sức ép của đòn thường và kỹ năng. Khi rút, có thể bắn trả nếu đủ thời gian trước khi địch áp sát. Sau mốc nhả đạn thường 0,15 giây, bot có thể vừa hồi đòn vừa di chuyển. Không rút ngắn hồi đòn. Penetrator chỉnh góc có giới hạn khi nhả đạn theo mẫu quan sát trễ. Tiêu Dao chủ động dùng Phong kích ở khoảng cách xa hơn khi bị đuổi. |
| Bot Jackpot | Cân nhắc phần thưởng E theo máu, cự ly và nguy cơ. Ước lượng điểm nổ từ hướng ném, tường và vật cản là đấu sĩ nhìn thấy. Bỏ qua cú ném nếu điểm nổ dự kiến cách bản thân không quá 145 đơn vị hoặc cách vị trí địch ước lượng từ 105 đơn vị. Đạn có thể bị đánh đổi hướng sau khi ném. |
| Giao tranh FFA | Cân nhắc đối thủ vừa ra đòn về phía khác. Trong phút cuối, vị trí trên bảng hạng tăng dần ảnh hưởng tới lựa chọn. Bot dẫn đầu thận trọng hơn, bot phía sau ưu tiên cơ hội tranh hạng khi nhìn thấy đối thủ dẫn đầu. |
| Ngắm và né | Chỉ bám đối thủ lộ diện, trong 390 đơn vị và có đường nhìn. Lấy mẫu mỗi 90–140 ms. Mẫu ngắm và tín hiệu né cần 205–355 ms trước khi được dùng, cộng thời gian đến lượt cập nhật. Có sai số và giới hạn tốc độ xoay. Bot có thể né hụt, bỏ qua tín hiệu hoặc không kịp né. |
| Bụi cỏ và bùa biến hình | Khi thấy địch biến mất cạnh cỏ, suy đoán ô đáng ngờ từ vị trí và hướng di chuyển cuối cùng đã thấy. Có thể đánh dò một lần, tránh ô đó hoặc rút lui. Khi tự hóa bụi, bot có thể chờ ở gần đồ nhặt, chờ địch áp sát, ẩn để hồi phục hay rời chỗ khi gặp nguy hiểm. |
| Đồ và combo | Cân nhắc giữ thể lực để thoát, dùng khiên theo hướng nguy hiểm, thả chuối khi bị đuổi, dùng nấm khổng lồ ở cự ly gần hoặc ném kiếm kết liễu. Hải Tặc có thể ưu tiên nhặt bom khi chưa mang bom. Với chiêu cho phép di chuyển (như Q/E Tiêu Dao), bot có thể đi hoặc lùi giữ nguyên hướng thi triển hợp lệ. So sánh đòn thứ ba với kỹ năng sẵn sàng, tận dụng khống chế, hiệu ứng cường hóa và các lõi phối hợp. |
| Nhặt nấm | Bot ưu tiên lộ trình có nấm ở hướng đang đi, tiếp tục chạy qua vị trí nhặt và tìm nấm tiếp theo trong lúc di chuyển; đổi hướng có giới hạn khi đường cho phép. Giữ nguyên tầm nhặt và XP, tránh dừng ở từng nấm. |
| Boss | Khi có đường ngang để thoát, bot có thể vào tầm heo sao cho hướng húc đi qua địch rồi tránh sang bên sau khi heo lấy đà. Cân nhắc số vạch còn lại đến đợt rơi nấm, tạm dừng đánh Vua Nấm để tranh nhặt và ưu tiên hồi máu nếu đang nguy hiểm. |
| Giao diện | Đồng hồ và trạng thái bo, minimap, bảng xếp hạng trực tiếp, K/D/A, máu, thể lực, thanh XP, ô kỹ năng, bảng chọn kỹ năng và màn hình kết quả. |
| Điều khiển phiên chơi | Tạm dừng, tiếp tục và bắt đầu trận mới. Chạy cục bộ trong trình duyệt với bàn phím và chuột. |

### Xem trước Cuồng Phong

Mở `index.html?spin=1`, `index.html?spin=2` hoặc `index.html?spin=3` để xem thử các mức tầm và sát thương Cuồng Phong. Trong chế độ xem này, lần nhấp trái đầu tiên kích hoạt đòn xoay ngay. Trong trận thường, Công lý rừng xanh dùng phím `E` của Jungle Front.

## Cấu trúc mã nguồn theo Hero & Skill

Dự án chạy trực tiếp dưới dạng HTML/CSS/JS tĩnh (không cần bước build), gom trọn gói từng hero dưới `heroes/<slug>/` và tách engine mô phỏng vào `src/engine/`. Xem bản đồ đầy đủ và bất biến kỹ thuật tại [INDEX.md](INDEX.md) và quy chuẩn thêm hero tại [HERO_INTEGRATION.md](HERO_INTEGRATION.md).

```text
BonkLand/
├── index.html                          # Khung DOM tĩnh + nạp module (đồng bộ qua tools/sync_repo.py)
├── design_docs/
│   ├── INDEX.md                        # Bản đồ kho mã & bất biến mô phỏng của src/engine/
│   ├── ROSTER.md                       # Bảng tổng hợp hero/skill/passive/sprite (tự sinh)
│   ├── HERO_INTEGRATION.md             # Quy chuẩn tích hợp nhân vật mới & API hooks
│   ├── GAME_DESIGN.md                  # Thiết kế cốt lõi, luật chơi và tính năng
│   └── character design.md             # Tạo hình, chỉ số theo cấp, kỹ năng và nâng cấp bị động
├── styles/
│   ├── base.css                        # Giao diện đấu trường, HUD, thanh XP, icon tròn
│   └── lobby.css                       # Menu chọn chế độ và carousel Pick Your Hero
├── heroes/                             # Mỗi hero một thư mục (hero.js, spec.md, *.png)
│   ├── jungle-front/                   # hero.js, spec.md (dùng sprite Bonk legacy ở gốc repo)
│   ├── dark-slasher/                   # hero.js, spec.md, da-kiem*.png
│   ├── penetrator/                     # hero.js, spec.md, penetrator*.png
│   └── druid/                          # Druid, Gấu và Sói, hoạt ảnh 8 hướng
├── tools/
│   ├── hero-studio.html                # Ghép sprite 8×8, xóa nền/dấu sao, xuất hero.js & .json
│   └── sync_repo.py                    # Đồng bộ index.html, sinh ROSTER.md & kiểm chuẩn
└── src/
    ├── heroes/
    │   └── registry.js                 # Registry HERO_LIST, heroClasses, heroSkills, registerHero()
    ├── skills/
    │   └── projectiles.js              # Đường bay mũi tên, bowMuzzle, Song Tiễn song song ×2 sát thương
    ├── passives/
    │   ├── definitions.js              # 16 nâng cấp chung + 3 độc quyền cấp 9+ + tự nạp hero.passives
    │   └── splashArt.js                # Fallback splash art khi nâng cấp không có icon PNG
    ├── ui/
    │   ├── spriteRenderer.js           # Nạp sprite 3×3/8×8, hỗ trợ actions[0] & resolveAssetUrl
    │   └── lobby.js                    # Luồng chọn chế độ và carousel đọc tự động từ HERO_LIST
    └── engine/                         # Vòng lặp mô phỏng, bản đồ, HUD, chiến đấu, AI, render
        ├── assets.js
        ├── state.js                    # Hằng số, chỉ số dẫn xuất & runHeroHooks()
        ├── world.js
        ├── hud.js
        ├── combat.js
        ├── bot.js
        ├── vfx.js
        ├── render.js
        └── match.js
```

## Nguồn trong mã

- [Registry hero](../src/heroes/registry.js): [Jungle Front](../heroes/jungle-front/hero.js) · [Dark Slasher](../heroes/dark-slasher/hero.js) · [Penetrator](../heroes/penetrator/hero.js)
- [Bảng tổng hợp tự sinh](ROSTER.md) · [Bản đồ repo & bất biến](INDEX.md) · [Quy chuẩn tích hợp hero](HERO_INTEGRATION.md)
- [Nâng cấp bị động](../src/passives/definitions.js) · [Fallback splash art](../src/passives/splashArt.js)
- [Mô phỏng mũi tên và kỹ năng tầm xa](../src/skills/projectiles.js)
- [Vẽ sprite 3×3/8×8 và nội suy di chuyển](../src/ui/spriteRenderer.js) · [Menu & chọn hero](../src/ui/lobby.js)
- [Các module engine](../src/engine/match.js) (`state`, `world`, `hud`, `combat`, `bot`, `vfx`, `render`, `match`, `assets`)
- [Hero Studio](../tools/hero-studio.html) · [Script đồng bộ & kiểm chuẩn](../tools/sync_repo.py)

## Hiệu năng hiển thị

Khi chưa lưu cài đặt, game dùng chế độ Tự động. Mỗi giây đo dưới 43 FPS giảm một mức hạt trang trí, từ toàn bộ xuống một nửa rồi một phần ba. Sau 5 giây liên tục trên 55 FPS, game tăng lại một mức. Đầy đủ và Tiết kiệm giữ mức cố định. Cả ba giữ nguyên cảnh báo đòn đánh, vùng trúng chiêu và nhịp mô phỏng.

## Thiết Kỵ

[Thông số thử nghiệm, đòn đánh, Liên Thương và Thiết Kỵ](../heroes/lancer/spec.md).
