function setupLobby(onStart) {
  const heroes = HERO_LIST.map(hero => ({
    name: hero.name,
    tone: hero.tone,
    classId: hero.id,
  }));
  const root = document.getElementById('lobby');
  const modes = document.getElementById('modeScreen');
  const heroScreen = document.getElementById('heroScreen');
  const modeLabel = document.getElementById('selectedMode');
  const back = document.getElementById('heroBack');
  const filtersBox = document.getElementById('heroFilters');
  const cards = document.getElementById('heroCards');
  const showcase = document.getElementById('heroShowcase');
  const stageCanvas = document.getElementById('heroStageCanvas');
  const stageTitle = document.getElementById('heroTitle');
  const stageRole = document.getElementById('heroStageRole');
  const stagePreview = document.getElementById('heroStagePreview');
  const stageSub = document.getElementById('heroStageSub');
  const stageStats = document.getElementById('heroStageStats');
  const kitBox = document.getElementById('heroKit');
  const status = document.getElementById('heroStatus');
  const confirm = document.getElementById('heroConfirm');
  let modeButton;
  let selected = 0;
  let activeFilter = 'all';
  let kitPreview = 'base';
  let detailsOpen = false;
  let sprite;
  let request = 0;
  let previewRaf = null;
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const roleNames = { Frontliner: 'Đấu sĩ', Assassin: 'Sát thủ', Marksman: 'Xạ thủ', 'Đấu sĩ': 'Đấu sĩ' };
  const groupNames = { fighter: 'Đấu sĩ', marksman: 'Xạ thủ', assassin: 'Sát thủ', flexible: 'Linh hoạt' };
  const heroRoleGroup = {
    frontliner: 'fighter',
    pirate: 'fighter',
    lancer: 'fighter',
    marksman: 'marksman',
    windwalker: 'marksman',
    assassin: 'assassin',
    swordsman: 'assassin',
    ninja: 'fighter',
    'poker-man': 'flexible',
    druid: 'flexible',
  };
  const getRoleGroup = heroClass => heroRoleGroup[heroClass.id] || (
    heroClass.label === 'Frontliner' || heroClass.label === 'Đấu sĩ' ? 'fighter'
      : heroClass.label === 'Marksman' ? 'marksman' : 'assassin'
  );
  const roleLabel = (label, id) => (id && groupNames[heroRoleGroup[id]]) || roleNames[label] || label;

  const filterDefs = [
    { id: 'all', label: 'Tất cả' },
    { id: 'fighter', label: 'Đấu sĩ' },
    { id: 'marksman', label: 'Xạ thủ' },
    { id: 'assassin', label: 'Sát thủ' },
    { id: 'flexible', label: 'Linh hoạt' },
  ];
  const filterButtons = filterDefs.map(def => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hero-filter-btn';
    btn.dataset.filter = def.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(def.id === activeFilter));
    btn.textContent = def.label;
    btn.onclick = () => {
      if (activeFilter === def.id) return;
      activeFilter = def.id;
      sfxUiSelect();
      applyFilter();
    };
    filtersBox?.append(btn);
    return btn;
  });

  const options = heroes.map((hero, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hero-card';
    card.style.setProperty('--hero-tone', hero.tone);
    card.setAttribute('role', 'option');
    const portrait = document.createElement('canvas');
    portrait.className = 'hero-portrait';
    portrait.width = portrait.height = 96;
    portrait.setAttribute('aria-hidden', 'true');
    const caption = document.createElement('span');
    const name = document.createElement('strong'), detail = document.createElement('small');
    const heroClass = heroClasses[hero.classId];
    const group = getRoleGroup(heroClass);
    name.textContent = hero.name;
    detail.textContent = groupNames[group] || roleLabel(heroClass.label);
    caption.append(name, detail);
    card.append(portrait, caption);
    card.onclick = () => {
      if (selected !== index) sfxUiSelect();
      selectHero(index);
    };
    cards.append(card);
    return { card, portrait, name, detail, group };
  });

  function fmtPct(v) {
    return (v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
  }

  const playstyles = {
    frontliner: ['Áp sát · Khống chế', 'Dùng Địa chấn mở giao tranh rồi áp sát; Công lý rừng xanh mạnh khi giữ đối thủ trong vòng xoay.'],
    swordsman: ['Cơ động · Truy kích', 'Đòn thứ ba phóng kiếm khí xuyên địch. Lướt Q rồi dùng E hai lần để truy kích và hồi Q.'],
    ninja: ['Đổi hướng · Dồn lực', 'Quét Hoành Đao để làm chậm, rồi căn nhát bổ thứ ba của Tam Liên Trảm.'],
    jackpot: ["Xạ thủ · Vận may", "Quay 777 theo tình huống. Dễ nhận Bom và Kiếm khi giao tranh, đồ phòng thủ khi bị vây và Đùi gà khi ít máu."],
    pirate: ['Cận chiến · Pháo kích', 'Vung móc ba đòn, bắn súng hỏa mai và đại bác. Nhặt bom để bắn thêm một phát khi đại bác đang hồi.'],
    lancer: ['Giữ tầm · Xung phong', 'Đâm liên tiếp bằng Liên Thương. Dùng Thiết Kỵ đẩy đối thủ ra khỏi vị trí.'],
    'poker-man': ['Đa chất · Linh hoạt', 'Bấm Q quay 3 chất còn lại, bấm lần nữa để chốt. Cơ/Rô phi bài tầm 210 (3 vạch lướt); Bích/Tép đánh gậy tầm 95 (4 vạch lướt) và đổi chiêu E theo chất.'],
    assassin: ['Cơ động · Kết liễu', 'Cuồng sát hồi máu đã mất và thể lực; Sát kiếm vừa đánh xa vừa lùi, gây thêm sát thương lên địch ít máu.'],
    windwalker: ['Tầm xa · Điều khiển gió', 'Phẩy quạt bắn ba lưỡi gió liên tiếp. Dùng lốc để giữ khoảng cách và đổi vị trí để đón quạt bay về.'],
    marksman: ['Giữ khoảng cách · Bắn dồn', 'Tên điện đẩy lùi, tạo khoảng trống; bật Song cuồng tiễn rồi bắn hai đòn thường trong thời hạn.'],
    druid: ['Trói · Độc · Linh hoạt', 'Bụi Gai Trói giữ chân trước khi dùng Bụi Gai Độc. Cấp 3 mở lựa chọn một trong ba nhánh cố định.'],
    bear: ['Áp sát · Khống chế vùng', 'Bụi Gai Kéo đưa địch về gần; dùng Dậm Chân để khống chế nhóm địch đang ở gần.'],
    wolf: ['Truy đuổi · Chảy máu', 'Huyết Lang luôn hoạt động; Vồ mồi áp sát và tung đòn thứ ba. Ô kỹ năng đầu là nội tại, không phải chiêu bấm.'],
    poison: ['Tầm xa · Sát thương theo thời gian', 'Giữ dạng Druid, tăng tầm đòn thường và kéo dài độc. Lên cấp tiếp để mở các lõi độc riêng.'],
  };

  function formatRange(basic) {
    const bands = [];
    const span = values => {
      const lo = Math.round(Math.min(...values)), hi = Math.round(Math.max(...values));
      return lo === hi ? String(lo) : lo + '–' + hi;
    };
    const ranged = basic.filter(move => Number.isFinite(move.projectileRange) && move.projectileRange > 0);
    const melee = basic.filter(move => !ranged.includes(move) && Number.isFinite(move.range));
    if (melee.length) bands.push(span(melee.map(move => move.range * 1.78)) + ' đv cận chiến');
    if (ranged.length) bands.push(span(ranged.map(move => move.projectileRange)) + ' đv bay');
    const leaps = basic.filter(move => Number.isFinite(move.basicLeapRange) && move.basicLeapRange > 0);
    for (const move of leaps) bands.push('Đòn ' + (basic.indexOf(move) + 1) + ' nhảy ' + move.basicLeapRange + ' đv');
    return bands.join(' · ') || '—';
  }

  function visibleIndices() {
    const list = [];
    options.forEach((opt, idx) => {
      if (activeFilter === 'all' || opt.group === activeFilter) list.push(idx);
    });
    return list;
  }

  function applyFilter() {
    filterButtons.forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.filter === activeFilter));
    });
    const visible = visibleIndices();
    options.forEach((opt, idx) => {
      opt.card.hidden = !visible.includes(idx);
    });
    if (visible.length && !visible.includes(selected)) {
      selectHero(visible[0]);
    }
  }

  function renderKit(heroClass) {
    if (!kitBox) return;
    let form = heroClass, activeBranch = null, activeSuit = null;
    const branches = (heroClass.passives || []).filter(passive => passive.branch);
    const suitForms = heroClass.suitForms || [];
    if (branches.length) {
      activeBranch = branches.find(passive => passive.branch === kitPreview) || null;
      if (activeBranch) {
        form = heroClass.forms?.[activeBranch.branch] || {
          ...heroClass,
          basic: heroClass.basic.map(move => ({ ...move, projectileRange: activeBranch.basicRange ?? move.projectileRange })),
          id: activeBranch.branch,
        };
      }
    } else if (suitForms.length) {
      activeSuit = suitForms.find(s => s.id === kitPreview) || suitForms[0];
      kitPreview = activeSuit.id;
      form = {
        ...heroClass,
        basic: activeSuit.basic,
        stamina: activeSuit.stamina,
        skills: [heroClass.skills[0], activeSuit.eSkill],
      };
    }

    const tone = activeBranch?.accent || activeSuit?.accent || heroClass.tone || '#f3ba60';
    showcase?.style.setProperty('--hero-tone', tone);
    kitBox.style.setProperty('--hero-tone', tone);

    if (stageTitle) {
      stageTitle.textContent = activeBranch
        ? 'Druid · ' + activeBranch.name
        : activeSuit
          ? heroClass.name + ' · ' + activeSuit.name
          : heroClass.name;
    }
    if (stageRole) {
      stageRole.textContent = activeBranch ? roleLabel(form.label) : groupNames[getRoleGroup(heroClass)] || roleLabel(heroClass.label);
    }
    if (stagePreview) {
      const previewText = activeBranch ? 'Xem trước cấp 3' : activeSuit ? 'Dạng ' + activeSuit.name : '';
      stagePreview.hidden = !previewText;
      stagePreview.textContent = previewText;
    }
    const style = activeSuit?.playstyle || playstyles[form.id] || playstyles[heroClass.id] || [roleLabel(form.label), ''];
    if (stageSub) {
      stageSub.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = style[0] + ' · ';
      stageSub.append(strong, document.createTextNode(style[1]));
    }

    const basicList = form.basic || [];
    if (stageStats) {
      const chips = [
        ['HP', String(form.hp) + ' (+' + fmtPct(form.hpPerLevel || 0) + ')'],
        ['Đòn', basicList.map(move => move.damage).join('/') + ' (+' + fmtPct(form.dmgPerLevel || 0) + ')'],
        ['Tốc', form.speed + ' đv/s'],
        ['Lướt', activeSuit ? String(activeSuit.stamina) + ' vạch' : String(form.stamina) + ' vạch'],
        ['Tầm', formatRange(basicList)],
      ];
      stageStats.replaceChildren(...chips.map(([k, v]) => {
        const chip = document.createElement('span');
        const strong = document.createElement('strong');
        strong.textContent = k + ' ';
        chip.append(strong, document.createTextNode(v));
        return chip;
      }));
    }

    confirm.firstChild.nodeValue = activeBranch ? 'Vào trận · Druid ' : 'Vào trận · ' + heroClass.name + ' ';

    const content = [];
    if (branches.length) {
      const header = document.createElement('div');
      header.className = 'hero-branch-heading';
      const label = document.createElement('strong');
      label.textContent = 'Nhánh cấp 3 (Xem trước)';
      const hint = document.createElement('small');
      hint.textContent = 'Chọn trong trận, giữ nguyên khi bị hạ.';
      header.append(label, hint);
      const tabs = document.createElement('div');
      tabs.className = 'hero-branch-tabs';
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Xem trước nhánh Druid');
      for (const choice of [{ branch: 'base', name: 'Khởi đầu' }, ...branches]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.branch = choice.branch;
        btn.setAttribute('aria-pressed', String(choice.branch === kitPreview));
        if (choice.icon) {
          const icon = skillImage(choice.icon);
          icon.className = 'hero-branch-icon';
          btn.append(icon);
        }
        const title = document.createElement('span');
        title.textContent = choice.name;
        btn.append(title);
        btn.onclick = () => {
          kitPreview = choice.branch;
          sfxUiSelect();
          renderKit(heroClass);
          if (sprite) drawStage(performance.now() / 1000);
          kitBox.querySelector('[data-branch="' + choice.branch + '"]')?.focus({ preventScroll: true });
        };
        tabs.append(btn);
      }
      content.push(header, tabs);
    } else if (suitForms.length) {
      const header = document.createElement('div');
      header.className = 'hero-branch-heading';
      const label = document.createElement('strong');
      label.textContent = '4 dạng chất bài (đổi bằng Q)';
      const hint = document.createElement('small');
      hint.textContent = 'Mặc định chất Cơ. Xem trước chỉ số & chiêu E từng chất.';
      header.append(label, hint);
      const tabs = document.createElement('div');
      tabs.className = 'hero-branch-tabs';
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Xem trước 4 chất Poker-man');
      for (const suit of suitForms) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.branch = suit.id;
        btn.setAttribute('aria-pressed', String(suit.id === kitPreview));
        const title = document.createElement('span');
        title.textContent = suit.name;
        btn.append(title);
        btn.onclick = () => {
          kitPreview = suit.id;
          sfxUiSelect();
          renderKit(heroClass);
          if (sprite) drawStage(performance.now() / 1000);
          kitBox.querySelector('[data-branch="' + suit.id + '"]')?.focus({ preventScroll: true });
        };
        tabs.append(btn);
      }
      content.push(header, tabs);
    }

    if (activeBranch?.branch === 'poison') {
      const branchNote = document.createElement('p');
      branchNote.className = 'hero-branch-note';
      branchNote.textContent = activeBranch.desc;
      content.push(branchNote);
    }

    const skillsGrid = document.createElement('div');
    skillsGrid.className = 'hero-kit-skills';
    form.skills.forEach((sk, idx) => {
      const item = document.createElement('div');
      item.className = 'hero-kit-skill';
      const head = document.createElement('div');
      head.className = 'hero-kit-skill-head';
      const key = document.createElement('kbd');
      key.dataset.index = idx;
      key.textContent = sk.passiveSlot ? '◆' : skillHotkeys[idx];
      const name = document.createElement('strong');
      name.textContent = sk.name;
      const cd = document.createElement('em');
      cd.textContent = sk.passiveSlot ? 'Nội tại' : 'Hồi ' + sk.cooldown.toLocaleString('vi-VN') + 's';
      head.append(key);
      if (sk.icon) {
        const icon = skillImage(sk.icon);
        icon.width = icon.height = 30;
        head.append(icon);
      }
      head.append(name, cd);
      const desc = document.createElement('p');
      desc.textContent = sk.hint;
      if (activeBranch?.branch === 'poison' && sk.status?.type === 'poison') {
        desc.textContent = sk.hint + ' Độc I kéo dài thêm ' + activeBranch.poisonTicksExtra + ' giây.';
      }
      item.append(head, desc);
      skillsGrid.append(item);
    });
    content.push(skillsGrid);

    const exclusives = (heroClass.passives || []).filter(passive => !passive.branch && (branches.length ? Boolean(activeBranch && passive.requires === activeBranch.id) : true));
    if (exclusives.length) {
      const details = document.createElement('details');
      details.className = 'hero-exclusives';
      details.open = detailsOpen;
      details.ontoggle = () => { if (details.isConnected) detailsOpen = details.open; };
      const title = document.createElement('summary');
      title.textContent = 'Lõi riêng · ' + exclusives.length + ' nâng cấp độc quyền';
      const list = document.createElement('div');
      list.className = 'hero-exclusive-list';
      for (const passive of exclusives) {
        const row = document.createElement('article');
        const name = document.createElement('strong');
        name.textContent = 'Cấp ' + passive.minLevel + ' · ' + passive.name;
        const desc = document.createElement('p');
        desc.textContent = passive.desc;
        if (passive.icon) {
          const img = skillImage(passive.icon);
          img.className = 'hero-exclusive-icon';
          row.append(img);
        }
        const body = document.createElement('div');
        body.append(name, desc);
        row.append(body);
        list.append(row);
      }
      details.append(title, list);
      content.push(details);
    }
    kitBox.replaceChildren(...content);
  }

  const portraitBounds = new Map();
  const portraitScan = document.createElement('canvas');
  portraitScan.width = portraitScan.height = 192;
  const portraitInk = portraitScan.getContext('2d', {willReadFrequently:true});

  function paintHero(ctx, heroClass, cx, cy, size, nowSec, animated) {
    const bp = nowSec * 2.8;
    const sx = animated && !reducedMotion ? 1 - Math.sin(bp) * 0.03 : 1;
    const sy = animated && !reducedMotion ? 1 + Math.sin(bp) * 0.04 : 1;
    const tilt = animated && !reducedMotion ? Math.sin(bp * 0.5) * 0.022 : 0;
    if (heroClass === pokerManHero) {
      pokerManArt.portrait(ctx, 2, cx, cy, size, animated && !reducedMotion ? Math.floor(nowSec * 12) % 24 : 0);
    } else if (hasCustomSprites(heroClass)) {
      if (animated && !reducedMotion) {
        const frame = Math.floor(nowSec * 6) % 8;
        const hasIdle = Boolean(heroSpriteRegistry[heroClass.id]?.actions[0]);
        drawCustomHeroAction(ctx, heroClass, 1, 2, hasIdle ? frame : 0, false, cx, cy, size, 0, 0, { sx, sy, tilt, breathPhase: bp });
      } else {
        drawCustomHeroFrame(ctx, heroClass, 2, 0, cx, cy, size);
      }
    } else if (sprite) {
      ctx.save();
      ctx.translate(cx, cy);
      if (tilt) ctx.rotate(tilt);
      ctx.scale(sx, sy);
      ctx.drawImage(sprite, animated && !reducedMotion ? Math.floor(nowSec * 24) % 24 * 160 : 0, 0, 160, 160, -size * 0.5, -size * 0.86, size, size);
      ctx.restore();
    }
  }

  function drawHeroOnCanvas(ctx, heroClass, w, h, nowSec, animated) {
    ctx.clearRect(0, 0, w, h);
    if (!portraitReady(heroClass)) return;
    let bounds = portraitBounds.get(heroClass.id);
    if (!bounds) {
      portraitInk.clearRect(0, 0, 192, 192);
      paintHero(portraitInk, heroClass, 96, 144, 100, 0, false);
      const px = portraitInk.getImageData(0, 0, 192, 192).data;
      let l=192,t=192,r=-1,b=-1;
      for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(px[(y*192+x)*4+3]>=24){
        l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
      }
      if(r<l||b<t)return;
      bounds={w:r-l+1,h:b-t+1,cx:(l+r+1)/2-96,foot:b+1-144};
      portraitBounds.set(heroClass.id,bounds);
    }
    const k=Math.min(w*.80/bounds.w,h*.76/bounds.h);
    paintHero(ctx,heroClass,w*.5-bounds.cx*k,h*.87-bounds.foot*k,100*k,nowSec,animated);
  }

  function drawThumb(index) {
    if (!sprite) return;
    const { portrait } = options[index];
    const heroClass = heroClasses[heroes[index].classId];
    drawHeroOnCanvas(portrait.getContext('2d'), heroClass, portrait.width, portrait.height, 0, false);
  }

  function drawStage(nowSec) {
    if (!sprite || !stageCanvas) return;
    const baseHero = heroClasses[heroes[selected].classId];
    const preview = baseHero.forms?.[kitPreview];
    const previewArt = preview && heroSpriteRegistry[preview.id]?.actions[0];
    const heroClass = previewArt?.complete && previewArt.naturalWidth ? preview : baseHero;
    drawHeroOnCanvas(stageCanvas.getContext('2d'), heroClass, stageCanvas.width, stageCanvas.height, nowSec, true);
  }

  function stopPreview() {
    if (previewRaf !== null) {
      cancelAnimationFrame(previewRaf);
      previewRaf = null;
    }
  }

  function tickPreview(ms) {
    if (root.hidden || heroScreen.hidden || !sprite) {
      previewRaf = null;
      return;
    }
    drawStage(ms / 1000);
    previewRaf = requestAnimationFrame(tickPreview);
  }

  function startPreview() {
    if (previewRaf !== null || reducedMotion || root.hidden || heroScreen.hidden || !sprite) return;
    previewRaf = requestAnimationFrame(tickPreview);
  }

  function selectHero(index) {
    const nextSelection = (index + heroes.length) % heroes.length;
    if (nextSelection !== selected) {
      cancelStart();
      kitPreview = 'base';
      detailsOpen = false;
    }
    selected = nextSelection;
    options.forEach(({ card }, position) => {
      const current = position === selected;
      card.setAttribute('aria-pressed', String(current));
      card.setAttribute('aria-selected', String(current));
    });
    renderKit(heroClasses[heroes[selected].classId]);
    if (sprite) {
      if (!confirm.disabled) status.textContent = 'Đã chọn ' + heroes[selected].name;

      drawStage(performance.now() / 1000);
      startPreview();
    }
  }

  const mapSelect = document.getElementById('mapChoices');
  const loading = document.getElementById('mapLoading');
  const bar = loading.querySelector('progress');
  const message = loading.querySelector('[role=status]');
  loading.querySelector('button').onclick = cancelStart;
  loading.oncancel = cancelStart;

  function showMapLoading() {
    const choices = [...mapSelect.querySelectorAll('input:not([value="random"])')];
    const choice = mapSelect.querySelector('input:checked');
    const pick = choice.value === 'random' ? choices[Math.floor(Math.random() * choices.length)] : choice;
    const volcanic = pick.value === 'crater';
    loading.dataset.map = pick.value;
    loading.querySelector('img').src = pick.nextElementSibling.src;
    loading.querySelector('h2').textContent = pick.parentElement.textContent.trim();
    loading.querySelector('p').textContent = volcanic
      ? 'Thấy vùng quạt vàng, hãy lướt sang bên trong 1,5 giây. Bị ngoạm? Bấm hoặc chạm sân 18 lần để thoát. Khi đáp đất, bạn được bảo hộ 2 giây.'
      : 'Để ý vệt cảnh báo và lướt sang bên khi đàn lợn rừng lao qua.';
    bar.removeAttribute('value');
    message.textContent = 'Đang tải bản đồ…';
    loading.showModal();
    return pick.value;
  }

  function cancelStart(keepPrepared = false) {
    if (loading.open && loading.dataset.map === "crater" && keepPrepared !== true) crater.cancelPrepare();
    if (loading.open) loading.close();
    mapSelect.disabled = false;
    request++;
    confirm.disabled = !sprite;
    status.classList.toggle('visually-hidden', Boolean(sprite));
  }

  function showModes() {
    cancelStart();
    stopPreview();
    root.hidden = false;
    modes.hidden = false;
    heroScreen.hidden = modeLabel.hidden = back.hidden = true;
    (modeButton ?? document.getElementById('modeTitle')).focus();
  }

  function showHeroes(mode) {
    const targetBtn = mode ? modes.querySelector('[data-mode="' + mode + '"]') : modeButton;
    if (targetBtn) modeButton = targetBtn;
    modeLabel.textContent = modeButton ? modeButton.querySelector('strong').textContent : '';
    kitPreview = 'base';
    detailsOpen = false;
    root.hidden = false;
    mapSelect.hidden = false;
    mapSelect.querySelector('input[value="' + (modeButton.dataset.mode === 'ffa' ? 'random' : 'classic') + '"]').checked = true;
    modes.hidden = true;
    heroScreen.hidden = modeLabel.hidden = back.hidden = false;
    applyFilter();
    selectHero(selected);
    options.forEach((_, pos) => drawThumb(pos));
    stageTitle?.focus();
    startPreview();
  }

  for (const button of modes.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      sfxUiSelect();
      modeButton = button;
      showHeroes(button.dataset.mode);
    };
  }

  back.onclick = () => { sfxUiClick(); showModes(); };
  async function enter(mode, hero, spin = 0) {
    const id = ++request;
    mapSelect.disabled = true;
    confirm.disabled = true;
    status.classList.remove('visually-hidden');
    status.textContent = 'Đang chuẩn bị đấu trường…';
    try {
      const roster = mode === 'ffa' ? HERO_LIST : [heroClasses[hero.classId], heroClasses.frontliner];
      const map = showMapLoading();
      await crater.prepare(mode, map);
      if(id!==request)return;
      await prepareArena(mode, roster, pct => {
        if (id !== request) return;
        status.textContent = 'Đang chuẩn bị đấu trường · ' + pct + '%';
        if (loading.open) {
          bar.value = pct;
          message.textContent = pct < 100 ? 'Đang tải tướng · ' + pct + '%' : 'Đang hoàn tất…';
        }
      }, () => id !== request);
    } catch (error) {
      if (id === request) {
        if (loading.open) loading.close();
        mapSelect.disabled = false;
        status.textContent = error.message + ' Nhấn Vào trận để thử lại.';
        confirm.disabled = false;
      }
      return;
    }
    if (id !== request) return;
    cancelStart(true);
    stopPreview();
    onStart(mode, hero, spin);
  }
  confirm.onclick = () => {
    sfxUiStart();
    enter(modeButton.dataset.mode, heroes[selected]);
  };

  root.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      return;
    }
    if (heroScreen.hidden || mapSelect.contains(event.target) && event.key !== "Escape") return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const vis = visibleIndices();
      if (!vis.length) return;
      event.preventDefault();
      sfxUiSelect();
      const curPos = Math.max(0, vis.indexOf(selected));
      const delta = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
      selectHero(vis[(curPos + delta + vis.length) % vis.length]);
    } else if (event.key === 'Enter' && !confirm.disabled && !event.target.closest('button')) {
      event.preventDefault();
      confirm.click();
    } else if (event.key === 'Escape') {
      sfxUiClick();
      showModes();
    }
  });

  applyFilter();
  selectHero(0);
  return {
    defaultHero: heroes[0],
    showModes,
    showHeroes,
    hide: () => { stopPreview(); root.hidden = true; },
    showArtError(error) {
      status.classList.remove('visually-hidden');
      status.textContent = error.message + ' Hãy tải lại trang.';
    },
    refreshPortraits() {
      if (root.hidden || heroScreen.hidden) return;
      options.forEach((_, pos) => drawThumb(pos));
      drawStage(performance.now() / 1000);
    },
    startPreviewMatch: spin => enter('ffa', heroes[0], spin),
    setArt(sheet) {
      sprite = sheet;
      cancelStart();
      selectHero(selected);
    },
  };
}
