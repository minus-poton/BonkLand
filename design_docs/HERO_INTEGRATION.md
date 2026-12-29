# BonkLand · Quy chuẩn tích hợp nhân vật mới (HERO_INTEGRATION)

Tài liệu này mô tả đầy đủ cách tạo, kiểm chuẩn và đưa một nhân vật mới vào BonkLand trên nhánh `dev` mà không sửa thủ công nhiều tệp rời rạc.

Tích hợp tướng mới qua danh sách chọn chung, đối thủ luyện tập và bot FFA. Chỉ tạo chế độ thử riêng khi chủ dự án yêu cầu. Khi đưa vào đội hình chính thức, xóa lối vào thử, dữ liệu dựng sẵn, tài nguyên trùng lặp và cập nhật bài kiểm tra qua sảnh.

## 1. Quy ước thư mục theo từng hero

Mỗi nhân vật nằm gọn trong một thư mục riêng dưới `heroes/`:

- **Nhân vật đang làm dở (chưa vào game):** `heroes/_drafts/<slug>/`
- **Nhân vật chính thức (tự động đưa vào `index.html` và `ROSTER.md`):** `heroes/<slug>/`

Trong thư mục `heroes/<slug>/` gồm:

| Tệp | Bắt buộc | Vai trò |
| --- | --- | --- |
| `hero.js` | Có | Gọi `registerHero({ ... })` để đăng ký chỉ số, đòn thường, 2 kỹ năng, passive độc quyền và đường dẫn sprite/icon. |
| `spec.md` | Có | Mô tả ngắn vai trò, chỉ số, kỹ năng, lưu ý tích hợp và trạng thái art của hero. |
| `<slug>.hero-studio.json` | Khuyến nghị | Tệp dự án của `tools/hero-studio.html` để mở lại chỉnh sửa sau này. |
| PNG, WebP, SVG cho icon | Có (trừ hero dùng legacy) | Toàn bộ sprite sheet `base`, `actions`, icon tròn kỹ năng/nội tại và object sheet của hero. |

## 2. Quy chuẩn ảnh & lưới sprite cho AI / Hero Studio

### Xem bộ ảnh đang chạy

Chạy `python3 -B tools/sync_repo.py sync` sau khi sửa đường dẫn hoặc ảnh. Tab **Xem trước 8 hướng** của [Hero Studio](../tools/hero-studio.html) đọc [danh mục tự sinh](../tools/hero-sheets.js). Chọn tướng hoặc dạng ở phần quản lý slot. Danh sách này độc lập với mẫu chỉnh sửa. Chức năng ghép ảnh và xuất mẫu vẫn dùng lưới mặc định.

`valid_sheet` và `studio_catalog` trong [sync_repo.py](../tools/sync_repo.py) xác định lưới, chiều hướng và điểm neo theo động tác. Hải Tặc dùng 24 cột × 8 hàng, Lệnh Hồ Xung dùng 12 × 8, Kawakami có 1 cột đứng và 24 cột chạy. Tiêu Dao dùng cả ô 128 × 128 và 160 × 128. Khi thêm kiểu mới, đối chiếu với hàm vẽ trong `art.js` và kiểm cả cột cuối. Các động tác vẽ bằng mã hoặc ghép nhiều lớp cần xem trong game.

### Mẫu sprite hoạt ảnh `8×8` (`actions[0..7]`)
- **Kích thước:** `1024 × 1024` px (`8 × 8` ô, mỗi ô `128 × 128` px), nền trong suốt hoàn toàn.
- **Thứ tự hàng (`walkDirectionRows = [6, 7, 0, 1, 2, 3, 4, 5]`):**
  - Hàng `0`: Nam (`S`) · Hàng `1`: Tây Nam (`SW`) · Hàng `2`: Tây (`W`) · Hàng `3`: Tây Bắc (`NW`)
  - Hàng `4`: Bắc (`N`) · Hàng `5`: Đông Bắc (`NE`) · Hàng `6`: Đông (`E`) · Hàng `7`: Đông Nam (`SE`)
- **Điểm neo chân:** `y = 113 / 128` (tương ứng pixel `113` trong mỗi ô `128 × 128`).
- **Quy tắc Hand Lock (không lật ngang làm đổi tay vũ khí):**
  - Khóa tay cầm vũ khí cố định theo đúng nhân vật (ví dụ Druid luôn cầm trượng tay trái).
  - Nếu sinh gói 5 hướng để rút gọn, **không** mirror trực tiếp `NW/W/SW` thành `NE/E/SE` khi vũ khí bất đối xứng; dùng dải ghi đè riêng `NE`, `E`, `SE` trong [`tools/hero-studio.html`](../tools/hero-studio.html).
  - Khi sinh bằng Gemini, bật chế độ xóa dấu sao góc dưới phải ở cột cuối và flood-fill 4 cạnh để giữ chi tiết trắng bên trong nhân vật.

### Mã hành động (`actions`)
| Mã | Ý nghĩa | Ghi chú |
| ---: | --- | --- |
| `0` | `idle` | Hoạt ảnh thở đứng yên (`idleFps`, mặc định `6` FPS). Nếu thiếu, engine fallback sang cột `0` của `actions[1]`. |
| `1` | `walk` | Chu kỳ đi bộ tiến theo quãng đường thực tế (`54` đơn vị / chu kỳ). |
| `2` | `atk1` | Đòn đánh thường 1 (4 khung đầu lấy đà, 4 khung sau sau thời điểm `impact`). |
| `3` | `atk2` | Đòn đánh thường 2 (hoặc kỹ năng gán `act: 3`). |
| `4` | `atk3` | Đòn đánh thường 3 (hoặc kỹ năng gán `act: 4`). |
| `5` | `dodge` | Lướt né (có thể fallback từ `walk` cột `2` nếu chưa có sheet riêng). |
| `6` | `hit` | Trúng đòn. |
| `7` | `knockup` | Bị hất tung. |
| `8` | `spin` | Xoay Cuồng Phong (hiện đọc `spinMove` cố định cho Jungle Front). |

### Sprite cơ bản `3×3` (`base`)
- **Kích thước:** `1254 × 1254` px (`3 × 3` ô, mỗi ô `418 × 418` px).
- **Hàng (`spriteFacingRows`):** hàng `0` (`W` / `E` lật), hàng `1` (`S`), hàng `2` (`N`); các hướng `3, 4, 5` được lật ngang.
- Khai báo `footOffsets` theo ma trận `3×3` (giá trị `y` điểm chân tính bằng pixel trên ô `418 × 418`).

### Icon kỹ năng & vật thể phụ
- **Icon chủ động / nội tại:** PNG vuông `128 × 128` px (hoặc bội số vuông), hiển thị bo tròn trong HUD. Nếu `icon` chưa khai báo, nội tại tự fallback về `renderPassiveSplash(id)` trong [`src/passives/splashArt.js`](../src/passives/splashArt.js).
- **Vật thể triệu hồi / nhặt phụ:** chuẩn khuyến nghị dải `1×8` ô vuông `128 × 128` px đặt cùng thư mục `heroes/<slug>/`.

## 3. Lược đồ `registerHero(...)`

Mẫu tối giản không có comment (bắt buộc **0 comment** trong mã):

```js
const myHero = registerHero({
  id: 'my-hero',
  name: 'My Hero',
  label: 'Marksman',
  tone: '#5fa866',
  color: '#9be37d',
  hp: 85,
  hpPerLevel: .07,
  dmgPerLevel: .06,
  stamina: 3,
  speed: 150,
  basic: [
    { duration: .52, impact: .22, damage: 13, projectileRange: 160, kick: 0 },
    { duration: .56, impact: .24, damage: 13, projectileRange: 160, kick: 0 },
    { duration: .66, impact: .30, damage: 20, projectileRange: 160, kick: 0 },
  ],
  skills: [
    {
      name: 'Chiêu 1',
      hint: 'Mô tả ngắn cho tooltip HUD.',
      icon: 'heroes/my-hero/icon-skill1.png',
      act: 3, duration: .58, impact: .24, damage: 15, projectileRange: 186.67, kick: 0, cooldown: 10,
      hooks: {},
    },
    {
      name: 'Chiêu 2',
      hint: 'Mô tả ngắn cho tooltip HUD.',
      icon: 'heroes/my-hero/icon-skill2.png',
      act: 4, duration: .62, impact: .26, damage: 20, projectileRange: 186.67, kick: 0, cooldown: 9,
      hooks: {},
    },
  ],
  passives: [
    {
      id: 'my_hero_passive',
      name: 'Nội tại riêng',
      tag: 'Độc quyền · My Hero',
      minLevel: 9,
      accent: '#9be37d',
      bg: ['#1c3d1e', '#0c1c12'],
      desc: 'Mô tả hiệu ứng hiển thị trên thẻ nâng cấp.',
    },
  ],
  sprites: {
    base: 'heroes/my-hero/my-hero.png',
    idleFps: 6,
    footOffsets: [
      [388, 388, 388],
      [372, 372, 372],
      [368, 368, 368],
    ],
    actions: {
      0: 'heroes/my-hero/my-hero-idle.png',
      1: 'heroes/my-hero/my-hero-walk.png',
      2: 'heroes/my-hero/my-hero-atk1.png',
      3: 'heroes/my-hero/my-hero-atk2.png',
      4: 'heroes/my-hero/my-hero-atk3.png',
    },
  },
  hooks: {},
});
```

Ghi chú quy đổi đơn vị: `1` ô bản đồ = `80` đơn vị (`2` ô = `160`, `2,333` ô ≈ `186,67`). Tầm cận chiến thực tế = `range * 1.78 * bodyScale(q)`.

## 4. API Hooks mở rộng (`runHeroHooks`)

Có thể gắn object `hooks` ở 3 nơi: cấp hero (`hero.hooks`), cấp kỹ năng/đòn đánh (`skill.hooks` / `move.hooks` — ưu tiên `(payload.skill || payload.move || unit.activeMove).hooks[event]`), hoặc cấp nâng cấp bị động (`passive.hooks` — chạy khi unit đã sở hữu passive đó).

| Sự kiện | Điểm gọi | `payload` |
| --- | --- | --- |
| `onCast(unit, payload)` | `castHeroSkill()` ([`src/engine/combat.js`](../src/engine/combat.js)) | `{ skill, index, angle }` |
| `onHit(unit, payload)` | `hit()` ([`src/engine/combat.js`](../src/engine/combat.js)) | `{ target, move, damage, dealt, launch, sourceAct }` |
| `onKill(unit, payload)` | `onKillRewards()` ([`src/engine/combat.js`](../src/engine/combat.js)) | `{ victim }` |
| `onTick(unit, payload)` | `step()` ([`src/engine/combat.js`](../src/engine/combat.js)) | `{ dt }` |
| `onPickup(unit, payload)` | `forage()` & `updateItems()` ([`src/engine/world.js`](../src/engine/world.js)) | Nấm: `{ kind: 'mushroom', xpGain, mushroom }` · Vật phẩm: `{ kind, item }` |

Không dùng comment trong `hero.js`; giải thích cơ chế phức tạp và cân bằng trong `heroes/<slug>/spec.md`.

## 5. Quy trình đưa hero từ nháp lên chính thức

1. Thiết kế & ghép sprite bằng [`tools/hero-studio.html`](../tools/hero-studio.html) → xuất `hero.js`, `spec.md`, `*.hero-studio.json` và các PNG vào `heroes/_drafts/<slug>/`.
2. Khi đã đủ PNG cơ bản (và hoàn thiện hooks/cơ chế engine nếu hero dùng hiệu ứng mới), di chuyển thư mục từ `heroes/_drafts/<slug>/` sang `heroes/<slug>/`.
3. Chạy lệnh đồng bộ để cập nhật `<script data-hero-entry="...">` trong `index.html` và sinh lại `design_docs/ROSTER.md`:
   ```sh
   python3 tools/sync_repo.py
   ```
4. Nếu có thêm/thay ảnh cùng tên trên nhánh đã chạy trước đó, tăng `SPRITE_VERSION` trong [`src/ui/spriteRenderer.js`](../src/ui/spriteRenderer.js) rồi chạy lại `python3 tools/sync_repo.py`. Công cụ tự tạo query phiên bản từ hash nội dung của từng script và ảnh xem trong Hero Studio.
5. Chạy kiểm tra tự động:
   ```sh
   python3 tools/sync_repo.py check
   ```
6. Mở `index.html` qua HTTP server cục bộ để kiểm trực quan lobby, hoạt ảnh 8 hướng, chiêu `1`/`2` và icon trước khi commit.

## 6. Lưu ý bắt buộc

- Không thêm bất kỳ comment nào (`//`, `/* */`, `<!-- -->`, `# ...`) vào mã JS, CSS, HTML hay Python.
- Không sửa `.vacp/` hay bộ sprite Bonk legacy (`pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`).
- Không khôi phục `0.js`–`7.js`.
- Đọc thêm các giới hạn engine hiện tại ở mục 6 của [INDEX.md](INDEX.md) trước khi đưa hero có `forms`, trạng thái bất lợi hoặc chiêu đặc biệt vào trận.
