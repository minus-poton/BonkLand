# Nhật ký
Chủ dự án yêu cầu áp dụng VACP. Bản chuyển từ minus-poton/Myriad-paths develop effa470e4548e9fae3728205485cd10236eb00ad, dựa trên AGENTS.md và .vacp. Giữ cơ chế nhận việc, khóa đường dẫn, kiểm theo thay đổi, checkpoint và G0–G6. Thay kiểm Godot bằng đối chiếu Git blob và Node cho Web. Không mang theo người được phân công, kết quả cũ hoặc luật game nguồn.

Điều phối chọn develop từ gh-pages 36fd7ca2cb244fc137e717cc4500b3b7d68e248f vì main 16c9ad8d4b2de6cdd9820d7bd0f1d6510b84d82b là bản đấu tập. Chọn 4 việc QA chưa gán. Không cấp quyền triển khai.

## Hợp nhất dev
Theo yêu cầu chủ dự án, dev là nhánh phát triển duy nhất. Không thay đổi main. Nền e583edc giữ hiệu ứng, tướng và hình hiện hành. Ghép AI, bản đồ, sinh lại và kiểm thử của 294cc8b. Giữ các thay đổi dọn sprite của develop và gh-pages. Lịch sử fix/playtest-polish được giữ qua commit cha 9f323da. Trang đấu tập 1v1 và các tính năng riêng của trang cũ không thay thế game FFA. Không nạp lại bộ art 0.js–7.js.

## 27/12 · Sửa lỗi từ Swarm R3
Chủ dự án xác nhận lúc 01:57 ICT: vụ nổ bom có thể xuyên tường; các đấu sĩ thật sự tiếp xúc đồng thời, kể cả từ ba người trở lên, được tính các đòn hợp lệ. Lúc 02:00 ICT xác nhận phải có đòn sát thương kết liễu đưa máu về 0 để ghi mạng. Không chia nhiều mạng cho một lần chết. Các đòn đến trước/sau được xử lý theo thời điểm; đúng bằng nhau tại mốc mô phỏng vẫn trừ máu lần lượt. Đòn sau bị hụt do khống chế/ra khỏi tầm không được tính. Không thay đổi chỉ số tướng hay chốt luật chưa được hỏi.

## 27/12 · Lõi nâng cấp chủ duyệt
- 05:18 ICT: Bám Vách, gộp Chảy Máu thành một thẻ, Mùi Máu, Độc Thâm và Mầm Phục; những đề xuất khác ở danh sách đầu không được duyệt.
- 05:19: Nam Châm Nhỏ được duyệt.
- 05:24: Lốc Xoáy, Hồi Trảm, Đoạt Bảo, Săn Đuổi được duyệt. Tầm bay Q/E Druid Độc 300 đv, nhỉnh hơn tên thường Penetrator 285.
- 05:25: tầm bay Bụi Gai Kéo của Gấu 260 đv. Đích kéo đối thủ cách Gấu khoảng 62 đv như cũ, được chủ xác nhận 05:25:44.
- 05:32 ICT: bổ sung Phá Thể Lực (khi thực sự trừ thể lực, hiện tên lõi trên đầu địch), Tiếp Tế, Phá Khiên (hiện tên khi thật sự phá), Chấn Động và Phục Săn (tầm Lao Cắn từ bụi 300 đv). Thanh HP dự báo số máu còn sẽ mất do bleed đỏ và độc xanh lá, không đổi HP thực.
- Giữ 5 ô nâng cấp, luật giao tranh, cấp, các chỉ số và lõi khác. Lõi mới ngoài danh sách trên vẫn không được phép áp dụng. Chủ không yêu cầu video VFX.

## 27/12 · Hiển thị và thân Vua Nấm
Chủ yêu cầu 05:53 ICT bỏ đường định vị chiêu Druid và các đường định vị tương tự, sửa thiếu va chạm Vua Nấm. Giữ vòng tròn tầm đánh thường, hiệu ứng đòn thật, vùng chiêu đang hoạt động và quy tắc nhận sát thương boss. Không sửa hình, âm thanh hoặc chỉ số tướng.

## 27/12 · Chảy Máu cộng dồn
Chủ xác nhận 07:07 ICT “sửa lại cho cộng dồn đi” trước lựa chọn hai lần Chảy Máu độc lập thay vì làm mới thời gian. Mỗi lần trúng thực của đòn 3 và Lao Cắn tạo lớp riêng 3 tick × 3 sát thương (lõi Chảy Máu: 5 tick × 3), giữ chủ, thời điểm và lượng tick riêng. Không thêm sát thương đòn trực tiếp, không đổi hồi chiêu, miễn đòn, Độc hoặc luật ghi mạng. Thanh HP đỏ dự báo tổng lớp còn lại, không vượt HP; Mùi Máu xét còn bất kỳ lớp của chính Sói. Không thay đổi AI, các chỉ số hoặc lỗi khác trong bản riêng này.

## 27/12 · Độc cộng dồn và tăng nhẹ sát thương
Chủ yêu cầu 07:11 ICT “cộng dồn cả độc nữa và tăng sát thương độc lên 1 xíu”. Phương án +1 sát thương gốc mỗi tick (2 → 3, giữ 2% HP tối đa và cách làm tròn); mỗi lần gây Độc hợp lệ từ bình đòn 3, E hoặc hạt Mầm Phục tạo lớp độc lập, giữ 3/4/6 tick và nguồn ghi công. Không tăng dame trực tiếp, số lần bắn, hồi chiêu, kích thước vùng, tầm hoặc tỉ lệ HP. Có thể cùng tồn tại các lớp Chảy Máu và Độc; xử lý theo mốc tick thật, đúng mốc bằng nhau giữ ưu tiên độc trước rồi thứ tự thêm lớp; một KO duy nhất.

## 27/12 · Huyết Lang và sửa lỗi tái kiểm
Chủ yêu cầu 13:18 ICT sửa lỗi và tăng hút máu Sói; 13:22 ICT xác nhận “Nội tại là hút máu từ MỌI nguồn sát thương đấy”. Huyết Lang hồi 20% lượng HP thực bị trừ do Sói gây (đòn thường/chiêu, từng tick trạng thái, vật phẩm sát thương có chủ, HP thực của mục tiêu trung lập). Không hồi khi Sói chết, không hồi từ đòn hụt/bị chặn/HP vượt mức còn lại/sát thương vô chủ hoặc tự hại. Không đổi Chảy Máu, Độc, điểm hạ gục, Khát máu, hồi chiêu hay chỉ số class. Ô Q hiện số HP thực hồi, không thêm VFX. Sửa hỗ trợ theo đúng thời điểm gây sát thương trong cửa sổ 10 giây, lựa chọn lõi gắn đúng thẻ đã hiển thị, loot không kẹt trong Vua Nấm và đường đạn đối xứng qua góc ô tường; không thay luật tường/bom.

Chủ chọn lúc 13:25 ICT “Tường chặn cả Q và Chấn Động”: dùng chung phạm vi thật và kiểm tường liên tục riêng cho Q, giữ thông số và các đòn khác.

## 27/12 · Huyết Lang: Chảy Máu 70%
13:46–13:47 ICT chủ hỏi mức 80% và 70% riêng sát thương Chảy Máu, sau đó xác nhận “để 70% đi”. Áp dụng 70% HP thực bị trừ trên từng tick Chảy Máu do Sói gây, giữ 20% tất cả nguồn khác. Không cộng thêm dame, không đổi lớp/thời lượng, hồi chiêu, trị số khác hay hồi khi chết.

## 27/12 · Bỏ tự lao E Jungle theo chuột
13:53 ICT chủ báo đang di chuyển dùng E Jungle bị lệch lên phải; 13:54 ICT xác nhận “Bỏ tự lao, đi theo WASD”. Jungle do người chơi điều khiển dùng E: bỏ đoạn .30s tự lao theo hướng ngắm; từ khung đầu chỉ di chuyển theo phím hướng đang giữ, nhả phím không còn trôi. Giữ tăng tốc +12%, xoay 3 vòng/1,5s, sát thương, hồi chiêu, miễn khống chế, hành vi bot hiện có, và art/VFX/audio.

## 27/12 · Thiết Kỵ
22:43 ICT chủ giới hạn đổi tên riêng Thương thủ, không đổi các tướng khác; 22:46 duyệt Thiết Kỵ. Giữ tên chiêu, ID, chỉ số, hình/âm thanh. Chủ báo không đánh được bom, yêu cầu swarm kiểm tướng mới. Sửa va chạm và ghi nhận thật theo luật đang có, không tự thay cân bằng.


## 28/12 · Thiết Kỵ tăng Q/E và đòn thường
16:24 ICT chủ yêu cầu tăng Q/E, khi đang cưỡi húc địch hất tung tối đa 3 lần; 16:27 chốt đòn thường 18/19/26. Q 7×5 + 14 (57 với Phá trận, giữ +8 nhát cuối); E 28 mỗi mục tiêu một lần, tối đa 3 lần hất tung hợp lệ mỗi lượt cưỡi, mục tiêu kế tiếp vẫn bị dame/đẩy thường. Không đổi tầm, hồi chiêu, thời gian miễn khống chế, địa hình, tướng khác, tài sản hoặc luật nào khác.


## 28/12 · Chủ làm rõ E hất tung liên tiếp
16:30–16:31 ICT chủ làm rõ mỗi đối thủ bị húc tiếp sẽ bị hất tung tiếp, tối đa 3 lần liên tiếp (không phải tổng 3 đối thủ), và tăng tốc khi cưỡi. Sát thương 28 vẫn một lần/mục tiêu, các lần húc tiếp chỉ hất tung khi hợp lệ. Bộ đếm riêng từng đối thủ, reset lượt E mới. Giữ thời gian cưỡi, tốc độ +18,75% / quãng phi 380. 16:31 chủ chốt Phá trận nhát cuối 28 (Q đủ 63). Thay quyết định triển khai 3 mục tiêu trước đó.


## 28/12 · Q năm nhát, E nhanh và xa hơn
16:37–16:40 ICT chủ yêu cầu Q đâm liền 5 nhát 14 dame, tăng tầm nhẹ, giảm chờ E lên ngựa, thêm tiếng hí mỗi húc trúng từ âm thanh có sẵn; E 420 đơn vị, hồi 16s. Q tổng 70, Phá trận thay nhát thứ năm 28 =84, tầm120,15; E chờ0,35s, giữ 1,5s trên yên, 420, cooldown16 (Kỵ binh13); giữ dame28 một lần/mục tiêu, 3 hất tung nối tiếp mỗi mục tiêu. Không đổi tướng khác, không tạo asset mới. Thay các thông số trung gian cũ riêng Thiết Kỵ.


## 28/12 · Chủ duyệt 5 lõi Gấu/Sói
16:44 ICT Dậm Choáng thêm 1s thay 0,5 (tổng 1,5); Phục Săn 350 thay300; Săn Đuổi Lao Cắn trực tiếp hạ địch hồi E lập tức, không dùng cửa sổ 3s; Mùi Máu +15% hướng về địch đang chảy máu do chính Sói trong360; Bám Vách kéo đến sát vật thể hợp lệ (giữ loại tường đá cũ, kiểm an toàn, dừng trước vật cản/thân). Không đổi các hiệu lực khác.


## 28/12 · Liên Hoàn
16:48 ICT chủ duyệt thay Liên Hoàn thành +12% tốc đánh thường và đòn thường3 kéo nhẹ địch về bản thân. Bỏ +20% sát thương và cửa sổ combo kéo dài cũ, giữ cửa sổ1,1s. Kéo tối đa 36 đv trong0,18s, không chồng nhiều mũi/không thêm dame hoặc CC, giữ Kiên Cường/miễn CC/khiên/tường/boss/thân, không đổi Q/E hoặc phần khác.


## 28/12 · Phục Săn dễ căn
17:02 ICT chủ yêu cầu hiện vòng tầm E khi vào bụi với lõi Phục Săn, kỹ năng nhanh hơn một chút, lõi ra cấp6. Vòng tầm350 chỉ khi có lõi và ô bụi thật; Lao Cắn tăng tốc lao720 từ640 và cắn0,27s/impact0,085; giữ dame/CD, tầm160/350 và điều kiện còn lại.


## 28/12 · E Thiết Kỵ 10 dame mỗi húc và lái bằng WASD
17:05 chủ yêu cầu mỗi húc gây10 thay lần đầu, đẩy nhẹ đối thủ sang bên ngựa và điều khiển bằng phím. 17:07 chủ chốt nhả phím vẫn lao hướng đó tới hết chiêu. Tối đa3 húc hợp lệ mỗi địch, tiếp tục hất tung khi không miễn CC, không kéo dọc; đổi hướng theo WASD, quay tối đa240°/s, nhả giữ hướng di chuyển cuối, không dùng chuột. Giữ420, hồi16/13, chờ0,35 và tiếng húc, Q/đòn thường, bot giữ hướng AI.

17:12 chủ yêu cầu quay đầu ngựa từ từ chứ không bẻ góc 180° tức thì. Giới hạn quay 240°/s (180° mất0,75s), nhả phím trong khi quay giữ hướng thực cuối.
