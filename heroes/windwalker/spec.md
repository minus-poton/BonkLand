# Tiêu Dao (`windwalker`)

Xạ thủ điều khiển quạt và luồng gió tầm xa, chuyên đẩy lùi, giữ khoảng cách và tạo combo kéo địch bằng quạt hồi về.

## 1. Chỉ số cơ bản
- **Class:** Marksman · **HP gốc:** `86` (`+6,5%/cấp`) · **Dame cơ bản:** `13 / 15 / 20` (`+6%/cấp`, bằng Penetrator) · **Thể lực:** `2` vạch lướt · **Tốc chạy:** `155 đv/s`.

## 2. Đòn đánh thường
- Phẩy quạt bắn 3 lưỡi gió liên tiếp (tầm `260 đv`, tốc bay `0,8×`, `hitboxHalfWidth: 9`), sát thương gốc `13 / 15 / 20` (`+6%/cấp`).

## 3. Kỹ năng chủ động
- **`Q` · Phong kích (hồi `9s`):**
  - Phẩy lốc xoáy xuyên mục tiêu tầm `320 đv` (`hitboxHalfWidth: 21`), gây **90% sát thương đòn đánh cơ bản thứ nhất** (`11,7` gốc ở cấp 1, tăng theo cấp), đẩy lùi và hất tung đối thủ trong 1,01 giây. Lốc tan khi chạm tường. Có thể di chuyển và lướt khi tung chiêu.
- **`E` · Bạch thiết phiến (hồi `12s`):**
  - Ném quạt xuyên tầm `300 đv` (`hitboxHalfWidth: 14`), gây **130% sát thương đòn đánh cơ bản thứ nhất** (`16,9` gốc ở cấp 1, tăng theo cấp), đẩy lùi lượt đi và kéo về lượt về. Quay lại khi hết tầm hoặc chạm tường; mỗi lần trúng tướng, sát thương còn lại giảm `20%` cho các lần trúng sau. Có thể di chuyển và lướt khi tung chiêu.

## 4. Nâng cấp độc quyền (6 lõi)
- **Cấp 6 · Thuận Phong (`wind_thuan`):** Bắt lại quạt E tăng `25%` tốc chạy trong `2s`.
- **Cấp 6 · Xuyên Phong (`wind_xuyen`):** Đòn thường xuyên thêm 1 mục tiêu với `60%` sát thương.
- **Cấp 9 · Ngự Phong (`wind_ngu`):** Lướt qua lốc Q của mình hồi `1` vạch thể lực (tối đa 1 lần mỗi Q).
- **Cấp 9 · Dư Phong (`wind_du`):** Q để lại đường gió trong `1,5s`, làm chậm `20%` địch đi qua.
- **Cấp 12 · Song Phong (`wind_song`):** Đòn thứ ba bắn thêm 2 lưỡi gió chéo, mỗi lưỡi gây `35%` sát thương.
- **Cấp 12 · Nghịch Phong (`wind_nghich`):** Hết tầm, lốc Q bay ngược về gây đủ sát thương, giảm nửa lực đẩy và thời gian hất tung.
