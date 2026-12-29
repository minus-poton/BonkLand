# Poker-man (`poker-man`)

Sát thủ biến hóa 4 chất bài, lai tạo giữa **Twisted Fate** (LoL) và **Gambit** (X-Men), tóc vàng.

## 1. Chỉ số cơ bản
- **Class:** Assassin · **HP gốc:** `100` (`+7%/cấp`) · **Dame cơ bản:** `+5,5%/cấp` · **Thể lực:** `3` vạch lướt (dạng Cơ/Rô) · `4` vạch lướt (dạng Bích/Tép) · **Tốc chạy:** `160 đv/s`.
- **Trạng thái mặc định khi vào trận:** chất **Cơ (`♥`)**, biểu tượng chất hiện liên tục trên đầu nhân vật.

## 2. Đòn đánh thường (2 thế đánh theo chất bài)
- **Dạng Cơ (`♥`) / Rô (`♦`) — Đánh xa (Phi bài):**
  - Tầm `210 đv`, tốc bay `800 đv/s`, sát thương `14 / 16 / 20` (`+5,5%/cấp`).
  - Hiển thị vòng tầm đánh mờ `210 đv` trên mặt đất khi ở dạng Cơ/Rô.
- **Dạng Bích (`♠`) / Tép (`♣`) — Cận chiến (Gậy Bo):**
  - Tầm `95 đv` (`range = 95 / 1,78`), sát thương `18 / 22 / 30` (`+5,5%/cấp`).

## 3. Kỹ năng chủ động
- **`Q` · Bốc Bài (hồi `9s`):**
  - Bấm `Q` lần 1: quay **ngẫu nhiên** 3 chất còn lại trong `9s` (mỗi chất hiện `1s` trên đầu nhân vật kèm vòng đếm ngược, giống `W` của Twisted Fate).
  - Bấm `Q` lần 2: chốt chất đang hiện. Hồi chiêu `9s` bắt đầu đếm sau khi chốt hoặc khi hết `9s`.
- **`E` · Thế Bài (hồi `9s`, hiệu ứng phụ thuộc chất hiện tại):**
  - **Cơ (`♥`) — Liên Hoàn Cơ:** phi **3 lá bài** liên tiếp thẳng hàng trong `0,75s` (`t = 0 / 0,25 / 0,5s`), tầm `225 đv`, tốc bay `800 đv/s`, mỗi lá gây **`90%` sát thương đòn đánh thường thứ nhất** (`12,6` gốc, tăng theo cấp và có nhận `+10%` từ lõi *Thần bài*). Tăng **`+25%` tốc chạy** và có thể **di chuyển, lướt** tự do trong lúc tung chiêu.
  - **Rô (`♦`) — Băng hoại rô:** phi **1 lá bài** tầm `250 đv`, tốc bay `850 đv/s`, hitbox rộng bằng `80%` phần mở rộng kéo của Druid Gấu (`hitboxHalfWidth: 4,6`), gây **100% sát thương đòn đánh thường thứ 3** (`20` gốc, tăng theo cấp và có nhận `+10%` từ lõi *Thần bài*) và gây trạng thái cốt lõi **Tê liệt** trong `2s` *(không thể lướt hoặc dùng kỹ năng `Q`/`E`, vẫn di chuyển và đánh thường được)*. Sau khi dùng, **3 đòn đánh thường kế tiếp** được tăng **`+15%` tốc độ bay** và **`+15%` tốc độ đánh**.
  - **Bích (`♠`) — Bích Ám Sát:** tăng `100%` tốc chạy trong `1s`; trong suốt thời gian còn hiệu lực đòn đánh cường hóa sẽ **miễn mọi khống chế và hiệu ứng bất lợi**. Đòn đánh thường kế tiếp khóa mục tiêu trong **tầm nhảy `×2`** (`190 đv`, hoặc `220 đv` khi có *Chày từ ta*, hiển thị vòng tầm nhảy tím), **nhảy tới áp sát mục tiêu** và mặc định đánh bằng **đòn thứ 3** gây thêm **`+20%` sát thương** (`36` gốc ở tầm gậy bình thường). Hồi chiêu `9s` chỉ bắt đầu đếm sau khi hoàn tất đòn đánh cường hóa (hoặc hết thời gian chờ `3,5s`).
  - **Tép (`♣`) — Tép Sinh Tồn:** giải mọi hiệu ứng bất lợi (có thể bấm kể cả khi đang bị choáng/trói/tê liệt), **tàng hình trong `3s`** *(biến mất khỏi tầm nhìn kẻ địch, hiện mờ ở góc nhìn người chơi; mất tàng hình ngay khi tấn công, dùng kỹ năng hoặc bị đánh trúng)*, tăng `30%` tốc chạy và hồi **`30%` máu tối đa** trong `3s` (`10%` máu tối đa mỗi giây).

## 4. Nâng cấp độc quyền
- **Cấp 6 · Xảo quyệt (`poker_cunning`):** Khi dùng `Q` lập tức tăng `25%` tốc chạy trong `1,5s` và hồi `10%` máu tối đa.
- **Cấp 9 · Chày từ ta (`poker_long_staff`):** Đòn đánh từ gậy khi ở chất Tép/Bích tăng tầm đánh lên **`110 đv`** (`95 → 110 đv`), kèm VFX vệt gậy kéo dài khớp đúng hitbox.
- **Cấp 12 · Thần bài (`poker_card_god`):** Tăng `10%` sát thương của đòn đánh cơ bản khi ở dạng Cơ/Rô.

## 5. Tài sản
- Sprite PNG `1024×1024` (`8×8`): `idle.png`, `run.png`, `atk1.png`, `atk2.png`, `atk3.png`, `dash.png`, `hit.png`, `knockup.png`.
- Sprite WebP chiến đấu (`S, SE, E, NE, N, NW, W, SW`): `idle.webp`, `run.webp`, `atk1.webp`, `atk2.webp`, `atk3.webp`, `dash.webp`, `reaction.webp`.
- Icon `128×128` PNG: `q.png`, `e.png`, `p1.png`, `p2.png`, `p3.png`, `card.png`.
