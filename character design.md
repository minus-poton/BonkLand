# BonkLand · Thiết kế nhân vật và kỹ năng

## Nhân vật

Sau khi chọn chế độ, người chơi chọn nhân vật ở màn **Pick Your Hero**. Mỗi nhân vật có class, hoạt ảnh và bộ bốn kỹ năng chủ động riêng. Các class dùng chung hệ thống cấp độ, nâng cấp bị động và quy tắc lướt.

| Nhân vật | Class | Tạo hình và hoạt ảnh |
| --- | --- | --- |
| **Jungle Front** | Frontliner | Đấu sĩ chibi đội mũ sừng, dùng chùy gỗ. Sử dụng bộ sprite gốc của BonkLand. |
| **Dark Slasher** | Assassin | Thợ săn ma cà rồng với kính đỏ, áo khoác đen viền đỏ và kiếm bạc. Có sprite sheet đi bộ 8 hướng × 8 khung hình cùng tư thế chém riêng. [Sprite chiến đấu](assets/da-kiem.png) · [Sprite đi bộ 8×8](assets/da-kiem-walk.png) |
| **Penetrator** | Marksman | Cung thủ lấy cảm hứng từ Green Arrow, mặc áo choàng xanh rêu, đeo mặt nạ và dùng cung gỗ. Có sprite sheet đi bộ 8 hướng × 8 khung hình cùng tư thế giương cung riêng. [Sprite chiến đấu](assets/penetrator.png) · [Sprite đi bộ 8×8](assets/penetrator-walk.png) |

Dark Slasher và Penetrator dùng sprite sheet đi bộ 8 hướng × 8 khung hình đồng bộ với bố cục của Jungle Front, tiến theo quãng đường đã di chuyển để tránh nháy khung hình khi di chuyển hoặc đổi hướng. [Mã hoạt ảnh chạy](hunter.js#L28)

## Chỉ số khởi điểm theo class

| Class | Máu gốc | Thể lực | Tốc độ chạy | Tầm đánh thường | Sát thương ba đòn hoặc ba phát |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Frontliner** | 140 HP | 3 vạch | 140 đv/giây | 81,88–89 đv | 18 / 22 / 30 |
| **Assassin** | 85 HP | 4 vạch | 165 đv/giây | 81,88–89 đv | 18 / 22 / 30 |
| **Marksman** | 75 HP | 2 vạch | 150 đv/giây | ≈ 333,33 đv | 10 / 12 / 16 |

- **Frontliner** có nhiều máu nhất và dựa vào Xông Pha để thu hẹp khoảng cách.
- **Assassin** có tốc độ chạy cao nhất và nhiều lượt lướt nhất, phù hợp để áp sát rồi rút ra.
- **Marksman** đánh xa khoảng **3,7–4,1 lần** tầm đánh thường của hai class cận chiến. Tên bay **950 đv/giây**, bị tường và biên bo chặn. Phát bắn thường trúng mục tiêu hợp lệ đầu tiên trên đường bay và không hất tung.

Mỗi cú lướt tốn 1 vạch. Các class dùng chung quãng lướt và hồi 1 vạch mỗi 1,3 giây sau thời gian chờ 1,3 giây kể từ lần lướt cuối. Cửa sổ nối combo cơ bản là 1,1 giây sau khi hoạt ảnh đòn đánh kết thúc. [Khai báo chỉ số](skills.js#L62) · [Quy ước khoảng cách](GAME_DESIGN.md#quy-ước-khoảng-cách-và-tốc-độ)

## Kỹ năng chủ động

Bốn kỹ năng sẵn sàng từ cấp 1. Trỏ chuột theo hướng muốn ra đòn rồi nhấn `1`–`4` để thi triển ngay. Kỹ năng có hồi chiêu riêng tính từ lúc bấm. Có thể thi triển khi đang tự do di chuyển hoặc sau thời điểm ra đòn thường. Bộ kỹ năng hiện dùng các thông số sau. [Thông số trong mã](skills.js)

| Phím | Jungle Front | Hồi chiêu | Dark Slasher | Hồi chiêu |
| --- | --- | ---: | --- | ---: |
| `1` | **Quật Chùy** · Vung chùy theo góc rộng, 24 sát thương. | 3,5 giây | **Nhát Cắt** · Chém nhanh theo góc hẹp, 22 sát thương. | 3 giây |
| `2` | **Xông Pha** · Lao theo hướng chuột rồi đánh, 25 sát thương. | 6 giây | **Lướt Bóng** · Lướt nhanh, miễn sát thương trong 0,18 giây đầu rồi chém 20 sát thương. | 5,5 giây |
| `3` | **Chấn Địa** · Đập chùy về phía trước, 30 sát thương và hất tung. | 8 giây | **Huyết Trảm** · Chém với tầm xa và góc hẹp, 29 sát thương. | 7 giây |
| `4` | **Cuồng Phong** · Tiến theo hướng chuột trong 0,3 giây đầu, xoay 3 vòng trong 1,5 giây. Mỗi vòng gây 12 sát thương, lần trúng đầu tiên có thể đẩy lùi. | 12 giây | **Kết Liễu** · Hất tung và gây 36 sát thương. Cộng 12 sát thương gốc nếu mục tiêu còn tối đa 35% máu. | 12 giây |

### Penetrator

| Phím | Kỹ năng | Sát thương | Tầm bay | Hồi chiêu |
| --- | --- | ---: | ---: | ---: |
| `1` | **Bắn Chuẩn** · Bắn một mũi tên theo hướng con trỏ. | 24 | ≈ 406,67 đv | 4 giây |
| `2` | **Tản Tiễn** · Bắn ba mũi tên theo hình quạt. | 12 mỗi mũi | ≈ 286,67 đv | 6 giây |
| `3` | **Tiễn Đẩy** · Bắn một mũi tên có hiệu ứng đẩy lùi. | 15 | ≈ 253,33 đv | 8 giây |
| `4` | **Xuyên Phong** · Bắn xuyên nhiều đấu sĩ trên đường bay. Tường vẫn chặn tên. | 32 mỗi mục tiêu | ≈ 453,33 đv | 12 giây |

## Cấp độ và nâng cấp bị động

Nhân vật bắt đầu ở cấp 1 và đạt tối đa **cấp 15 mỗi trận**. Các mốc **3, 6, 9, 12 và 15** mở một ô nâng cấp bị động. Người chơi nhấp vào một trong tối đa ba lựa chọn. Bot tự chọn. Mỗi nâng cấp chỉ chọn được một lần. Khi bị hạ và mất cấp, đấu sĩ mất các nâng cấp vượt quá số ô còn mở.

| Kỹ năng | Hiệu ứng |
| --- | --- |
| **Thoắt ẩn** | Tăng tốc hồi thể lực lên 1 vạch mỗi 1 giây sau thời gian chờ 1,3 giây. |
| **Da dày** | Giảm 15% sát thương đi qua hệ thống đòn đánh. Bẫy gai gây 20 sát thương trực tiếp. |
| **Thể lực** | Tăng 20 HP tối đa theo máu gốc của class và hồi ngay 20 HP khi học. |
| **Liên hoàn** | Tăng cửa sổ nối combo sau hoạt ảnh từ 1,1 lên 1,8 giây. |
| **Kiên cường** | Rút thời gian choáng từ đòn thường từ 0,21 xuống 0,15 giây. |

## Tham chiếu

- [Danh sách nhân vật trong carousel](lobby.js#L2)
- [Mã vẽ hoạt ảnh Dark Slasher và Penetrator](hunter.js#L58)
- [Đường bay và va chạm của mũi tên](arrows.js)
- [Khai báo nâng cấp bị động](index.html#L180)
- [Thiết kế trận đấu và hệ thống XP](GAME_DESIGN.md)
