# BonkLand · Bản đồ kho mã & Trung tâm tài liệu (INDEX)

Tài liệu này là điểm tra cứu trung tâm cho toàn bộ cấu trúc repo, các module mô phỏng, bất biến kỹ thuật và quy trình tích hợp nhân vật mới trên nhánh `dev`.

## 1. Tài liệu nên đọc theo nhu cầu

| Mục tiêu | Tài liệu |
| --- | --- |
| Quy tắc kho mã & nguồn art Bonk chính thức | [AGENTS.md](../AGENTS.md) · [.vacp/START.md](../.vacp/START.md) |
| Tổng hợp chỉ số hero, kỹ năng, nâng cấp bị động & sprite hiện có (tự sinh) | [ROSTER.md](ROSTER.md) |
| Quy chuẩn thêm hero mới, prompt/lưới sprite, hooks & kiểm tra | [HERO_INTEGRATION.md](HERO_INTEGRATION.md) |
| Thiết kế cốt lõi, luật trận, quy ước đơn vị & danh sách tính năng | [GAME_DESIGN.md](GAME_DESIGN.md) |
| Tạo hình, chỉ số theo class và nâng cấp bị động | [character design.md](character%20design.md) |
| Hướng dẫn chạy nhanh & điều khiển | [README.md](../README.md) |

## 2. Cấu trúc thư mục repo

```text
BonkLand/
├── index.html                      # Khung DOM tĩnh + nạp module theo thứ tự chuẩn
├── README.md                       # Hướng dẫn chạy game, điều khiển & tổng quan
├── AGENTS.md                       # Quy tắc repo (không thêm comment, nguồn art chính thức)
├── .vacp/                          # Hồ sơ kiểm tra VACP (không sửa trong luồng thêm hero)
├── pose1.js, pose2.js, combo4.js,  # Bộ sprite Bonk legacy chính thức cho Jungle Front
│   combo8.js, pose5.js, pose6.js,  # (giữ nguyên ở gốc repo; không khôi phục 0.js–7.js)
│   pose7.js, spin-v1.js
├── styles/
│   ├── base.css                    # HUD đấu trường, thanh XP, icon tròn chủ động/bị động
│   └── lobby.css                   # Menu chọn chế độ và carousel Pick Your Hero
├── heroes/                         # Nguồn sự thật duy nhất cho từng nhân vật (code + doc + art)
│   ├── jungle-front/               # hero.js, spec.md (dùng sprite Bonk legacy ở gốc repo)
│   ├── dark-slasher/               # hero.js, spec.md, da-kiem*.png
│   ├── penetrator/                 # hero.js, spec.md, penetrator*.png
│   ├── pirate/                     # Hải Tặc, bộ móc, súng hỏa mai và đại bác
│   └── druid/                      # Druid, Hóa Gấu và Hóa Sói
├── assets/arena/                   # bosses, fruit-tree, items
├── src/
│   ├── heroes/
│   │   └── registry.js             # HERO_LIST, heroClasses, heroSkills, registerHero()
│   ├── passives/
│   │   ├── definitions.js          # 16 nâng cấp chung + 3 độc quyền + tự nạp hero.passives
│   │   └── splashArt.js            # Vẽ fallback splash art cho nâng cấp không có ảnh icon
│   ├── skills/
│   │   └── projectiles.js          # Mô phỏng mũi tên, Song Tiễn song song, va chạm mục tiêu
│   ├── ui/
│   │   ├── spriteRenderer.js       # SPRITE_VERSION, resolveAssetUrl, nạp/vẽ 3×3 & 8×8, actions[0]
│   │   └── lobby.js                # Luồng chọn chế độ & carousel đọc tự động từ HERO_LIST
│   └── engine/                     # Mô phỏng tách module từ index.html (không cần build)
│       ├── assets.js               # Tài nguyên base64 (bản đồ, vật phẩm, hiệu ứng gió)
│       ├── state.js                # Hằng số, profile, chỉ số dẫn xuất, runHeroHooks()
│       ├── world.js                # Sinh bản đồ, bo thu, nấm XP, vật phẩm, bom, hồi sinh
│       ├── hud.js                  # HUD cấp/XP, skill icon, nâng cấp bị động, minimap, bảng hạng
│       ├── combat.js               # Tấn công, castHeroSkill, hit, Cuồng Phong, đòn đồng thời, stepUnits
│       ├── bot.js                  # AI theo archetype (cận chiến/sát thủ/xạ thủ), né đòn, tìm nấm
│       ├── vfx.js                  # Pool hạt/sóng/vệt chém/số nổi, rung camera, vignette máu thấp & bo
│       ├── render.js               # Atlas, vẽ sàn/bụi/nhân vật, aura trạng thái, drawSkillCue, cleanArt
│       ├── sfx.js                  # Âm thanh
│       ├── arena.js                # Luật đấu trường và vật phẩm
│       └── match.js                # Đồng hồ thực/mô phỏng, hàng đợi input, bot đa tướng, loop
├── tools/
│   ├── hero-studio.html            # Công cụ ghép sprite 8×8, xóa nền, xóa dấu sao, xuất hero.js & .json
│   └── sync_repo.py                # Tự đồng bộ index.html, sinh ROSTER.md & kiểm chuẩn repo
└── design_docs/
    ├── INDEX.md                    # Bản đồ kho mã & bất biến mô phỏng (tệp này)
    ├── ROSTER.md                   # Bảng nhân vật/skill/passive/sprite tự sinh bởi sync_repo.py
    ├── HERO_INTEGRATION.md         # Quy chuẩn tích hợp nhân vật mới & API hooks
    ├── GAME_DESIGN.md              # Thiết kế gameplay cốt lõi
    └── character design.md         # Thiết kế nhân vật chi tiết
```

## 3. Thứ tự nạp script trong `index.html`

1. `src/heroes/registry.js` — khởi tạo `HERO_LIST`, `heroClasses`, `heroSkills`, `HERO_ORDER`.
2. `<script data-hero-entry="<slug>" src="heroes/<slug>/hero.js?v=...">` — khối này được `python3 tools/sync_repo.py` cập nhật tự động theo thư mục `heroes/<slug>/` (bỏ qua `_drafts/`).
3. `src/passives/definitions.js` → `src/passives/splashArt.js` — tự đăng ký thêm `hero.passives` vào `passiveSkills` và `passiveMap`.
4. `src/skills/projectiles.js` → `src/ui/spriteRenderer.js` → `src/ui/lobby.js`.
5. `src/engine/sfx.js` → `src/engine/assets.js` → bộ sprite legacy (`pose1.js`, `pose2.js`, `combo4.js`, `combo8.js`, `pose5.js`, `pose6.js`, `pose7.js`, `spin-v1.js`).
6. `src/engine/state.js` → `world.js` → `hud.js` → `combat.js` → `bot.js` → `vfx.js` → `render.js`.
7. Trong `assets/arena/`, nạp lần lượt [boss](../assets/arena/bosses/) (`art.js`, `effects.js`, `sizing.js`), [cây](../assets/arena/fruit-tree/fruit.js), [vật phẩm](../assets/arena/items/) (`effects.js`, `sound.js`).
8. [arena.js](../src/engine/arena.js) → [match.js](../src/engine/match.js). Xem [luật FFA](GAME_DESIGN.md#đấu-trường-ffa) và [kiểm thử](QA-CIS-BOT15.md).

## 4. Hồ sơ nhân vật hiện có

- **Đang hoạt động:**
  - [Jungle Front](../heroes/jungle-front/spec.md) (`frontliner`) — [`hero.js`](../heroes/jungle-front/hero.js)
  - [Dark Slasher](../heroes/dark-slasher/spec.md) (`assassin`) — [`hero.js`](../heroes/dark-slasher/hero.js)
  - [Penetrator](../heroes/penetrator/spec.md) (`marksman`) — [`hero.js`](../heroes/penetrator/hero.js)
  - [Druid](../heroes/druid/spec.md) (`druid`) — [`hero.js`](../heroes/druid/hero.js), gồm dạng Gấu/Sói và nhánh Độc.
- **Đang làm nháp:** không có trong bản này.

## 5. Bất biến kỹ thuật của `src/engine/`

Repo không để comment giải thích trong mã JS/CSS/HTML/Python; toàn bộ bất biến quan trọng được lưu tập trung tại đây để dễ đối chiếu khi chỉnh sửa:

- **Tách đồng hồ thực và đồng hồ mô phỏng (`match.js`):** `matchWall` chạy theo `performance.now()` (dừng khi `pause === true`, chặn ở `360` giây), còn `time` tiến theo từng bước mô phỏng `STEP_DT = 1/60` khi cần bắt kịp (`drainMatch`). Input được gắn mốc `matchWall` qua `timedInput` và phát lại đúng thời điểm trong `deliverInputs` để không lệch thứ tự khi tụt FPS.
- **Lấy mẫu vị trí xuất hiện hợp lệ (`world.js`):** `placeEntrants()` lấy ngẫu nhiên các ô đi được (`tiles[i] < 5` và `valid`), kiểm tra `safe(pos)` (4 góc hình vuông 36×36 quanh tâm) và đảm bảo khoảng cách tối thiểu `29 * (bodyScale(o) + bodyScale(q))` giữa mọi đấu sĩ.
- **Cửa sổ chuyển lướt sang đánh (`match.js`, `combat.js`):** Khi đang lướt (`act === 5`), nhấn đánh sau `55%` thời lượng sẽ gọi ngay `attackFromDodge()`; nếu nhấn sớm hơn thì bật cờ `dashAttack` để tự nối đòn ở mốc `55%`, giữ hướng lướt trong `0,10` giây (`dashCarry`). Nhấn thêm khi đã có `dashAttack` sẽ đưa vào hàng đợi `queue` (tối đa 2 đòn).
- **Xử lý hai đòn cận chiến trúng đồng thời (`combat.js`):** `stepUnits()` phát hiện hai đòn sắp chạm trong cùng bước `dt` (`|a.at - b.at| < 1e-7`), gom sát thương vào mảng `tradeRewards` trước khi chốt `finishTradeRewards()`: cộng XP sát thương & mạng, đặt `o.hp = 0`, rồi mới gọi `onKillRewards()`, `spill()`, `loseLevel()` và `showChoices()`. Nhờ đó cả hai đấu sĩ vẫn có thể hạ nhau cùng lúc và hồi máu từ `bloodlust` hoặc `vigor` không hủy mất cái chết đồng thời.
- **Cô lập sát thương vật phẩm (`world.js`, `combat.js`):** `itemDamage()` truyền cờ `isItem: true` vào `hit()` để bom/bẫy gai không hưởng hoặc tiêu thụ `ambushArmed`, không nhân theo `levelDmgMult`, `keen` hay `combo`.
- **Sổ ghi chạm theo từng vòng xoay Cuồng Phong (`combat.js`):** `q.contacts` là `Set` lưu khóa `lap + ':' + units.indexOf(o)` để mỗi vòng xoay (3 vòng × `0,5` giây) chỉ gây sát thương 1 lần lên mỗi mục tiêu, còn khóa đối tượng `o` đánh dấu lần chạm đầu tiên (đẩy lùi) và các lần sau chỉ gây sát thương (`damageOnly`). `clashRedirectedLaps` ngăn chuyển hướng bom lặp lại trong cùng vòng xoay khi xảy ra đụng độ đồng thời.
- **Cửa sổ hỗ trợ hạ gục (`state.js`, `combat.js`):** `ASSIST_WINDOW = 10` giây. Mọi đấu sĩ khác gây sát thương trực tiếp lên nạn nhân (`o.hp < old`) được ghi vào `o.assistHits`; khi nạn nhân bị hạ bởi người khác, `settleAssists()` cộng `assists` và hồi 5% máu tối đa cho người hỗ trợ còn sống, cộng thêm 3% nếu có `bloodlust`.
- **Bảo vệ viền mực trong `cleanArt()` (`render.js`):** Chỉ xử lý theo từng ô `100×100` của bộ Bonk legacy (`matchHelmets()` và `pics[8]`). Các điểm mực tối (`ink`) được giữ lại khi cắt rìa halo và khử đốm lẻ nhỏ hơn ngưỡng diện tích (`100` cho icon, `16` cho frame), đồng thời tô lại viền ngoài mềm bằng `weight`. Không dùng `cleanArt()` lên sprite tùy chỉnh trong `heroes/<slug>/`.
- **Pool VFX có giới hạn & chỉ ảnh hưởng hiển thị (`vfx.js`):** `vfxParticles` (`320`), `vfxRings` (`80`), `vfxSlashes` (`40`), `vfxFloats` (`80`) chỉ dùng cho hình ảnh/rung camera (tắt rung khi bật `prefers-reduced-motion: reduce`), không tác động logic mô phỏng hay đồng hồ trận.
- **Tie-break xếp hạng FFA (`state.js`, `hud.js`):** `compareFighters` ưu tiên `kills` giảm dần, sau đó so `kdaPoints = (kills + assists) / max(1, deaths)`. `rankPlace()` và `ffaResult()` trả về đồng hạng khi hai tiêu chí bằng nhau.
- **Vòng đời `runHeroHooks()` (`state.js`, `combat.js`, `world.js`):** Gọi theo thứ tự `heroClass.hooks[event]` → `(payload.skill || payload.move || unit.activeMove).hooks[event]` → từng nâng cấp trong `unit.profile.skills` (`passiveMap[pid].hooks[event]`). Các sự kiện đang phát:
  - `onCast` (`combat.js`): sau khi thi triển chiêu hồi/buff hoặc kích hoạt chiêu đánh (`{ skill, index, angle }`).
  - `onHit` (`combat.js`): sau khi trừ máu & đẩy Fx/XP (`{ target, move, damage, dealt, launch, sourceAct }`).
  - `onKill` (`combat.js`): trong `onKillRewards(q, victim)` sau khi người hạ gục còn sống (`{ victim }`).
  - `onTick` (`combat.js`): mỗi bước `step()` sau khi cập nhật `q.inBush` (`{ dt }`).
  - `onPickup` (`world.js`): khi nhặt nấm (`{ kind: 'mushroom', xpGain, mushroom }`) hoặc vật phẩm sân (`{ kind: m.kind, item: m }`, trừ bom khi bắt đầu bay).

- `projectiles.js` cập nhật chuyển động kéo của Gấu, `render.js` vẽ dây gai theo hai đầu đang di chuyển. `arena.js` và `world.js` dùng chung `wild.collectable` để hút vật phẩm trước khi nhặt.

## 6. Giới hạn engine hiện tại cần biết trước khi làm hero mới

- Phím kỹ năng chủ động trong `src/engine/match.js` mặc định là `Q` và `E`. Cài đặt lưu các phím tùy chỉnh trong `bonkland.keys`. Cấu hình cũ tự nhận thêm `standings` (giữ `Tab` để mở rộng Top 5 trong FFA).
- Chiêu xoay `act: 8` trong `src/engine/combat.js` và `src/engine/state.js` đang đọc hằng số `spinMove` / `spinContactMove` (`105%` sát thương đòn thường, `+12%` tốc chạy) thay vì trường dữ liệu riêng trong `hero.skills`.
- `levelDmgMult(q)` trong `hit()` chỉ nhân với chiêu có `cooldown` khi chiêu đó khai báo `basicDamageMult`; chiêu sát thương cố định không tự nhân theo cấp.
- `phantom_reset` trong `onKillRewards()` đang hardcode `q.profile.skillReady[0] = 0`, vì vậy không được đổi thứ tự `skills[0]` / `skills[1]` của `Dark Slasher`.
- `restart()` tạo 15 bot FFA bằng lượt xáo ngẫu nhiên bể `HERO_LIST`; mỗi đấu sĩ có profile riêng. Luyện tập giữ 8 Frontliner, AI tắt mặc định.
- `advanceStride()` trong `src/engine/combat.js` chỉ nội suy `walkBlend` khi `q.profile.heroClass !== heroClasses.frontliner`.
- Druid hiện dùng hệ thống biến hình (`forms`), độc, chảy máu, trói, choáng, kéo địch và đạn nổ lan; xem [hồ sơ Druid](../heroes/druid/spec.md).

## 7. Công cụ & kiểm tra nhanh

- **Chỉnh/ghép art & xuất mẫu hero:** mở [`tools/hero-studio.html`](../tools/hero-studio.html) qua HTTP server cục bộ.
- **Đồng bộ `index.html` và sinh lại `ROSTER.md`:**
  ```sh
  python3 tools/sync_repo.py
  ```
- **Kiểm tra toàn diện (khớp script `index.html`, `ROSTER.md` mới nhất, cú pháp JS/HTML, kích thước PNG, 0 comment):**
  ```sh
  python3 tools/sync_repo.py check
  ```
