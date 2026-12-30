# BONKLAND · Hợp đồng kết nối UI v2
Mốc build client/server: 86d84f1-online-v2, engine dev 86d84f123c710f1c3658283cd206a534479073b5.
Đây là **API đã triển khai và kiểm thử transport local**, không phải schema đề xuất trong tài liệu độc lập afa5349. Tên một số field được giản hóa để phù hợp mã hiện có; bảng mapping dưới đây mô tả actual. Renderer chưa được nghiệm thu. Giữ nguyên source art và giao diện hiện hữu nơi có thể.

## 1. UI mới nên có
Menu Online chỉ: Ghép nhanh, Tạo phòng, Nhập mã 6 ký tự, Chọn tên/tướng, Bắt đầu (chỉ chủ phòng), trạng thái chờ và mất kết nối. Mã phòng riêng uppercase A–Z loại I/O và số 2–9. Tối thiểu 2 người thật, tối đa 10. Slot còn lại bot tên ngẫu nhiên. Trận không pause; đang chơi không thêm người mới. Khi mất mạng, bot điều khiển tạm; reconnect lấy lại nhân vật đang tồn tại. Không có nút restart/đổi tướng giữa trận giống PvE.
Tên 1–24 ký tự NFC, tướng bắt buộc là ID đã đăng ký. Không dùng nội suy từ radar để tấn công đối thủ ngoài pixel thực tế.

## 2. Gắn client transport
Import module client/bonk-online-client.mjs (hoặc bundle static ~12KB). Ví dụ:

    import {BonkOnlineClient} from './online/client/bonk-online-client.mjs';
    const online = new BonkOnlineClient({
      baseUrl: 'https://bonkland-online-qa.bonkland-network.workers.dev', // Worker QA riêng Free, khóa mời bắt buộc
      callbacks: {
        onStatus(status) { updateConnectionLabel(status); },
        onLobby(room) { drawRoom(room); },
        onStart(msg) {
          // msg.kind = 'start'|'resume'; map static; roster public; self actor ID.
          // Reset client render caches and event history; do not run stepMatch().
          bootOnlineRenderer(msg.map, msg.roster, msg.self);
        },
        onState(frame, events, packetKind) {
          // frame đã khôi phục toàn bộ từ delta; events đã loại trùng.
          updateRendererFromServer(frame, events);
        },
        onPing(ms) { updatePingLabel(ms); },
        onAck(ack) { /* received không có nghĩa hit/cast thành công */ },
        onEnd(result) { showMatchResult(result); },
        onError(code) { showError(code); }
      }
    });
    await online.create({name:'Bạn',hero:'frontliner',qaCode:'MÃ QA NHẬP TAY'});
    // hoặc online.quick({name,hero,qaCode}), online.join({name,hero,code,qaCode})
    // Chỉ chủ phòng riêng: online.start()
    // Khi refresh/tab cũ có token: online.resume() -> true nếu đã có session.

QA code chỉ truyền qua POST khi tạo/join, không hardcode vào repo. Server trả room ID và token bí mật; module giữ trong sessionStorage, không URL, không broadcast token. Không hiển thị token. Freemium không dùng tài khoản người chơi phức tạp, token là quyền điều khiển actor trong trận; mất sessionStorage thì không thể giành lại actor.
Các trạng thái onStatus: idle, allocating, connecting, authenticating, waiting, playing, reconnecting, offline, ended, closed. Có retry backoff; reconnect cũ bị thay thế bởi socket mới. Nút rời chủ động: online.close({forget:true}); nếu chỉ đóng tab thì server chuyển bot, token phiên trong tab còn có thể dùng lại khi reload.
Nếu ui mất focus: online.neutralize() để không kẹt di chuyển/tấn công. Không thêm widget PvE vào Cloudflare main cho tới release approval.

## 3. Input (ý định, không kết quả)

    // WASD: x,y -1/0/1. Chuột: point là tọa độ thế giới, không tọa độ màn hình.
    // target chỉ khi pixel sprite hiển thị thực sự bị trỏ đúng (dùng renderer alpha-pick hiện hữu).
    online.input({x:1,y:0,attack:false,point:{x:2630,y:2440}}, {immediate:true});
    // Mỗi lần con trỏ THỰC SỰ di chuyển: newPointer:true.
    // Tọa độ world đổi chỉ vì camera di chuyển: newPointer:false.
    online.input({x:0,y:0,attack:true,point:{x:2570,y:2400},target:'f1'}, {newPointer:true,immediate:true});
    online.input({x:0,y:0,attack:false,point:{x:2570,y:2400}}, {immediate:true});
    online.command('dash', {point:{x:2600,y:2440}});
    online.command('Q', {point:{x:2570,y:2400},target:'f1'});
    online.command('E', {point:{x:2570,y:2400}});
    online.command('item', {point:{x:2600,y:2440}});
    online.pick(0); // chỉ số trong offer riêng đang hiện, module gửi offerSlot + offerId

- Basic giữ chuột trái qua input.attack (ấn/thả). Hoặc tap online.command('basic',...); không gửi cả hai cho cùng cú click.
- Tấn công từ dash vẫn do server tính. Không gửi damage, HP, vị trí, cooldown, hit target, cheat stats. Server kiểm JSON hữu hạn, bounds, target còn thấy, giới hạn hình học, seq, pointerRev, hành vi và hồi chiêu.
- Xem hình địch -> client chọn pixel hiện hữu -> target hint -> máy chủ kiểm visible và draw envelope, quy hướng về tâm va chạm tại thời điểm input mới. Không tracking tự động khi giữ cùng revision. Khi click bóng núp bụi hoặc hint sai, chỉ dùng điểm ngắm raw, không lộ thông tin.
- Module gửi tối đa khoảng 10Hz khi chỉ pointer update (edge lệnh gửi ngay), server token bucket 20 msg/s burst 30. Rate limit có thể từ chối yêu cầu. Dữ liệu state 15Hz danh nghĩa, server simulation 60Hz. Không phụ thuộc FPS client. Lệnh hợp lệ được áp dụng khi server nhận; chưa có rollback/lag compensation nâng cao.
- onAck: {kind:'ack',seq,received,status}; status input/processed/blocked/rejected/rate_limited. processed = server đã xem ý định, **không phải** xác nhận kỹ năng đã gây damage. Chỉ nhìn state thật.

## 4. Frame đã giải mã

    version = 2
    time, wall (s), phase = match|ended
    aliveCount, zone:{left,topRow}
    self, actors[], props[], radar[], kingRadar[], scoreboard[]
    neutral[], items[], mushrooms[], projectiles[], seeds[], zones[], winds[], ropes[]
    drops[], traps[], blades[], effects[], events[], result|null

Map boot (onStart.map): version,build,mode,duration,w=86,h=58,tile=80,terrain mảng 4988 tile theo hàng (5 bụi, 6 tường). Không gửi RNG seed. Roster [{id:'f0',name,kind:'human'|'bot',hero}]. Public IDs không phải session token.
Delta transport: server gửi keyframe khoảng 1s một lần và delta giữa chúng. Module applyDelta tự tái tạo frame. Khi thiếu base, gửi resync; don't replay old frame. Dùng dữ liệu từng viewer, không chia sẻ state giữa hai client.

### Actor và self
actors chỉ là địch/đồng đội nhìn thấy trong vùng render; bản thân là self. Không được dựng địch khi ID biến mất. Radar có vị trí các actor đủ quyền thấy (và nấm vua) theo luật minimap, không bao gồm actor ẩn. Không lấy scoreboard làm nguồn tọa độ.
id, hero, baseHero, form, level, scale, hp,maxHp,stamina,maxStamina,lead, life, actionId,x,y,a,act,t,dur,since,moving,stride,walkBlend,dir, inv,invUntil,hitFlash, ...
- hero là class hiện tại, baseHero là tướng gốc (Druid khi hóa gấu/sói), form có thể null.
- life tăng sau hồi sinh, actionId per-view đổi khi bắt đầu đòn/lượt nhìn lại; reset cache/nội suy khi life/action thay đổi đặc biệt, sau reconnect/teleport hoặc khi actor mất/hiện.
- move: key Q/E/A1..A3/active, hit, impact/duration/range/arc, biến thể blade/ninja/lance/wind/firearm/chip/pokerCard, beat/unstoppable/mobileCast/etc nếu hữu hạn/có.
- status: stunUntil/rootUntil/paralyzeUntil, speed/rush/slow, shield+guardAngle, large/magnet, morph, ambush, bleedHp/venomHp dự báo từ đúng engine, cờ bleedMark/toxicMark/cycloneArmor/spinPull. Không chứa source dot/profile.
- visual: tướng đặc thù Jackpot guardAt/Kind/buffAt/Kind/Angle; Lancer unstoppable/carriedVisible (chỉ ID nhìn thấy); Ninja mark visual khi đủ quyền; Poker suit/chọn/nhảy/nhịp bắn, blink history chỉ khi đã nhìn thấy; Druid activeForm.
- Self mở rộng: xp,xpLimit,reserveXp,skills[],offer [{id,name,minLevel}],offerId,offerSlot,slots[],ready[],held,heldNext,lastSeq,pointerRev,combo,pending,respawnAt,combatAt,banner,recap,best,special,rolling777,reward777. Đối thủ không có offer/cooldown/inventory/lõi riêng.
- slots: key Q/E, name/icon (path asset gốc), readyAt,cooldown,state,available,range,count,until,hintKey,queued. Countdown theo time. E recast Sword vẫn hợp lệ khi mark bị khuất nhưng không có tọa độ/mã mục tiêu khuất. Jackpot roll không gửi kết quả trước lúc reveal. Mất mạng, giữ current stats.
- scoreboard: [{id,hero,name,level,kills,deaths,assists,rank,alive}]. Xếp theo kills rồi KDA khi cùng kills; không sort dựa vị trí. result sau phase ended: won,winners[],rows[{id,form,level,kills,deaths,assists,damage,healing,rank}].

### Objects / world (15 nhóm theo QA)
Các id đối tượng không mã hóa actor chủ. Field vắng mặt = bỏ cache cũ.
- props: disguise prop anonymous, id riêng theo người xem; x/y/kind/tree-disguise|bush-disguise/since; không có danh tính/HP actor.
- mushrooms: id,x,y,v (XP 1/5/10/20),t.
- items: id,x,y,kind (0 gà,1 rượu,2 gai,3 bom); air,angle,speed,age,flight,primed,boost khi bom bay.
- drops: id,key item asset,x,y,t; traps: id,x,y,t; blades: id,x,y,a,t,travel,boost.
- neutral: id,kind (mushroom-king/wild-boar/fruit-tree),x/y/a/r/hp (omit if infinite),invulnerable,state,t,until,flash,last; fruit nested [{id,x,y,sx,sy,start,duration,landed}]; no fruit.owner/AI target.
- zones: id,x,y,angle,arc,radius,at,expiresAt; seeds: id,x,y,armedAt,expiresAt; winds: id,x,y,angle,phase,until.
- ropes: id,x,y,sx,sy,visualY only when visible both endpoints (wall anchor allowed if holder visible), no owner/target links.
- projectiles: id,x,y,angle,visualY,speed,remaining,comboStep,bowBasic,empowered,lateral,returning,windStart,move (public style). No private owner or hidden-origin sx/sy trail. Dựng trail cục bộ từ điểm công khai đầu tiên, xóa khi mất.
- effects: id,key,event,x,y,t,angle, scoped world cues; may be derived client.
Do not synthesize hidden projectiles/pull/mark from roster. World object positions are public cues only when needed; visibility applies on server.

### Events / VFX/SFX
events callback already de-duplicated by per-view seq. Each event {seq,kind,at,x?,y?,actor?,actionId?,life?,...fields}; private event may omit position; only replay if current life/view valid. On resume clear old VFX/loop and reconstruct current actor/object states, no duplicate historical sound.
Group mapping to the QA 25 categories:
- act = slash/slam/dash/lungeTrail/spinSpark/wolfRush/heroSound; amount absent, never infer damage.
- impact = hit (actual amount, permitted flags), swordFlash, windImpact; hidden source generic cue/amount only, omit angle/source flags. hitConfirm private only without hidden coords. block/guard via actor status/Jackpot guard and world item effect.
- heal/status/proc/morph = heal/lifesteal/statusTick/venom/buff/core/morph.
- pickup/level/death/land/respawn = pickup/levelUp/kill/land/respawn, killConfirm private. own banner/recap in self.
- burst/shotEnd/explode = arrowImpact/arrowWall/bowBurst/electricPulse/twinFlash/thornCast/windPush/pull/poisonSplash/muzzle/spentArrow/cardImpact/firearm/firearmStop/jackpotExplosion/explosion. firearmStop has projectile oid.
- bossFx/itemFx = bossSound/fruitSound/itemCue and effects list.
- offer/chosen/roll/notice/feedback = self.offer/skills/special/rolling state, private notice and hitConfirm. Don't make client RNG roll.
- banner/recap/end = self.banner/recap and result, end sound once when phase ended.
Client derives local particles, step dust, shake, interpolation, camera, sprite frame, UI bar and music. Actual full art visual parity and detailed SFX mapping remain for the renderer integration and independent QA. Do not treat this semantic mapping as pixel/audio verification.

## 5. QA
- Do not run actual PvE stepMatch on client in Online mode. Only one authoritative server per room.
- 2/4/10 multiple browser or lightweight test sessions; user only needs normal game view, heavy testing cloud.
- Verify malformed input, reconnect with token same actor (not respawn), bot fills, lane privacy when different bushes/cell, no hidden marks/pull/IDs, cooldown, KDA simultaneous, resurrection, no false kills from invalid data, actual six-minute result. Verify actual WebSocket live and server free CPU/duration/quota before release.
