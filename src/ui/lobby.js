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
  const cards = document.getElementById('heroCards');
  const indicators = document.getElementById('heroIndicators');
  const kitBox = document.getElementById('heroKit');
  const status = document.getElementById('heroStatus');
  const confirm = document.getElementById('heroConfirm');
  let modeButton;
  let selected = 0;
  let kitPreview = "base";
  let detailsOpen = false;
  let sprite;
  let artFailed = false;
  let touchStart;
  let previewRaf = null;
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const roleNames = { Frontliner: 'Đấu sĩ', Assassin: 'Sát thủ', Marksman: 'Xạ thủ' };
  const roleLabel = label => roleNames[label] || label;

  const options = heroes.map((hero, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hero-card';
    card.style.setProperty('--hero-tone', hero.tone);
    const portrait = document.createElement('canvas');
    portrait.className = 'hero-portrait';
    portrait.width = portrait.height = 100;
    portrait.setAttribute('aria-hidden', 'true');
    const caption = document.createElement('span');
    const name = document.createElement('strong'), detail = document.createElement('small');
    const heroClass = heroClasses[hero.classId];
    name.textContent = hero.name;
    detail.textContent = (heroClass.id === 'druid' ? 'Biến hóa' : roleLabel(heroClass.label)) + ' · ' + heroClass.hp + ' HP · ' + heroClass.stamina + ' thể lực';
    caption.append(name, detail);
    card.append(portrait, caption);
    card.onclick = () => selectHero(index);
    cards.append(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', hero.name);
    dot.onclick = () => selectHero(index);
    indicators.append(dot);
    return { card, portrait, dot, name, detail, baseDetail: detail.textContent };
  });

  function fmtPct(v) {
    return (v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
  }

  const playstyles = {
    frontliner: ['Áp sát · Khống chế', 'Dùng Địa chấn mở giao tranh rồi áp sát; Công lý rừng xanh mạnh khi giữ đối thủ trong vòng xoay.'],
    swordsman: ['Cơ động · Truy kích', 'Đòn thứ ba phóng kiếm khí xuyên địch. Lướt Q rồi dùng E hai lần để truy kích và hồi Q.'],
    ninja: ["Đổi hướng · Dồn lực", "Quét Hoành Đao để làm chậm, rồi căn nhát bổ thứ ba của Tam Liên Trảm."],
    lancer: ['Giữ tầm · Xung phong', 'Đâm liên tiếp bằng Liên Thương. Dùng Thiết Kỵ đẩy đối thủ ra khỏi vị trí.'],
    'poker-man': ['Đa chất · Sát thủ biến hóa', 'Bấm Q bốc chọn 4 chất: Cơ/Rô phi bài tầm 220 (3 vạch lướt); Bích/Tép đánh gậy tầm 95 (4 vạch lướt) và đổi chiêu E theo chất.'],
    assassin: ['Cơ động · Kết liễu', 'Cuồng sát hồi máu đã mất và thể lực; Sát kiếm vừa đánh xa vừa lùi, gây thêm sát thương lên địch ít máu.'],
    windwalker: ['Tầm xa · Điều khiển gió', 'Phẩy quạt bắn ba lưỡi gió liên tiếp. Dùng lốc để giữ khoảng cách và đổi vị trí để đón quạt bay về.'],
    marksman: ['Giữ khoảng cách · Bắn dồn', 'Tên điện đẩy lùi, tạo khoảng trống; bật Song cuồng tiễn rồi bắn hai đòn thường trong thời hạn.'],
    druid: ['Trói · Độc · Biến hóa', 'Bụi Gai Trói giữ chân trước khi dùng Bụi Gai Độc. Cấp 3 mở lựa chọn một trong ba nhánh cố định.'],
    bear: ['Áp sát · Khống chế vùng', 'Bụi Gai Kéo đưa địch về gần; dùng Dậm Chân để khống chế nhóm địch đang ở gần.'],
    wolf: ['Truy đuổi · Chảy máu', 'Huyết Lang luôn hoạt động; Lao Cắn áp sát và tung đòn thứ ba. Ô kỹ năng đầu là nội tại, không phải chiêu bấm.'],
    poison: ['Tầm xa · Sát thương theo thời gian', 'Giữ dạng Druid, tăng tầm đòn thường và kéo dài độc. Lên cấp tiếp để mở các lõi độc riêng.'],
  };

  function formatRange(basic) {
    const ranged = basic.filter(move => Number.isFinite(move.projectileRange));
    if (ranged.length === basic.length && basic.length) {
      const range = ranged.map(move => move.projectileRange);
      const low = Math.min(...range), high = Math.max(...range);
      return (low === high ? low : low + '–' + high) + ' đv bay';
    }
    const melee = basic.filter(move => Number.isFinite(move.range)).map(move => move.range * 1.78);
    if (!melee.length) return '—';
    return Math.round(Math.min(...melee)) + '–' + Math.round(Math.max(...melee)) + ' đv cận chiến';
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
    kitBox.style.setProperty('--hero-tone', activeBranch?.accent || activeSuit?.accent || heroClass.tone || '#f3ba60');
    const selectedOption = options[selected];
    if (activeBranch) {
      selectedOption.card.dataset.preview = 'Xem trước · ' + activeBranch.name;
      selectedOption.name.textContent = 'Druid · ' + activeBranch.name;
      selectedOption.detail.textContent = roleLabel(form.label) + ' · ' + form.hp + ' HP · ' + form.stamina + ' thể lực';
    } else if (activeSuit) {
      selectedOption.card.dataset.preview = 'Dạng chất · ' + activeSuit.name;
      selectedOption.name.textContent = heroClass.name + ' · ' + activeSuit.name;
      selectedOption.detail.textContent = roleLabel(form.label) + ' · ' + form.hp + ' HP · ' + activeSuit.stamina + ' thể lực';
    } else {
      delete selectedOption.card.dataset.preview;
      selectedOption.name.textContent = heroes[selected].name;
      selectedOption.detail.textContent = selectedOption.baseDetail;
    }
    confirm.firstChild.nodeValue = activeBranch ? 'Vào trận · Druid ' : 'Vào trận ';
    const content = [];
    if (branches.length) {
      const header = document.createElement('div');
      header.className = 'hero-branch-heading';
      const label = document.createElement('strong');
      label.textContent = 'Druid · hướng phát triển ở cấp 3';
      const hint = document.createElement('small');
      hint.textContent = 'Xem trước, không chọn nhánh khi vào trận. Chọn một lần trong trận và giữ cả khi bị hạ.';
      header.append(label, hint);
      const tabs = document.createElement('div');
      tabs.className = 'hero-branch-tabs';
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Xem trước nhánh Druid');
      for (const choice of [{ branch:'base', name:'Khởi đầu' }, ...branches]) {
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
          if (sprite) drawPortrait(selected, performance.now() / 1000);
          kitBox.querySelector('[data-branch="' + choice.branch + '"]')?.focus({preventScroll:true});
        };
        tabs.append(btn);
      }
      content.push(header, tabs);
    } else if (suitForms.length) {
      const header = document.createElement('div');
      header.className = 'hero-branch-heading';
      const label = document.createElement('strong');
      label.textContent = 'Poker-man · 4 dạng chất bài (đổi bằng Q)';
      const hint = document.createElement('small');
      hint.textContent = 'Mặc định vào trận ở chất Cơ. Xem trước đòn thường, số lướt và chiêu E của từng chất.';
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
          if (sprite) drawPortrait(selected, performance.now() / 1000);
          kitBox.querySelector('[data-branch="' + suit.id + '"]')?.focus({preventScroll:true});
        };
        tabs.append(btn);
      }
      content.push(header, tabs);
    }

    const summary = document.createElement('div');
    summary.className = 'hero-playstyle';
    const summaryTitle = document.createElement('strong');
    const style = activeSuit?.playstyle || playstyles[form.id] || playstyles[heroClass.id] || [roleLabel(form.label), ''];
    summaryTitle.textContent = style[0];
    const summaryText = document.createElement('span');
    summaryText.textContent = style[1];
    summary.append(summaryTitle, summaryText);
    content.push(summary);
    const basicList = form.basic || [];
    const stats = document.createElement('div');
    stats.className = 'hero-kit-stats';
    const chips = [
      ['HP gốc', String(form.hp) + ' (+' + fmtPct(form.hpPerLevel || 0) + '/cấp)'],
      ['Combo', basicList.map(move => move.damage).join('/') + ' (+' + fmtPct(form.dmgPerLevel || 0) + '/cấp)'],
      ['Tốc chạy', form.speed + ' đv/s'],
      ['Lướt', activeSuit ? String(activeSuit.stamina) + ' vạch' : form.id === 'poker-man' ? '3 vạch (Cơ/Rô) · 4 vạch (Bích/Tép)' : String(form.stamina) + ' vạch'],
      ['Tầm đòn', formatRange(basicList)],
    ];
    for (const [k, v] of chips) {
      const chip = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = k + ' ';
      chip.append(strong, document.createTextNode(v));
      stats.append(chip);
    }
    if(activeBranch?.branch === 'poison'){
      const branchNote = document.createElement('p');
      branchNote.className = 'hero-branch-note';
      branchNote.textContent = activeBranch.desc;
      content.push(branchNote);
    }
    content.push(stats);

    const skillsGrid = document.createElement('div');
    skillsGrid.className = 'hero-kit-skills';
    form.skills.forEach((sk, idx) => {
      const item = document.createElement('div');
      item.className = 'hero-kit-skill';
      const head = document.createElement('div');
      head.className = 'hero-kit-skill-head';
      const key = document.createElement('kbd');
      key.dataset.index=idx;key.textContent = sk.passiveSlot ? '◆' : skillHotkeys[idx];
      const name = document.createElement('strong');
      name.textContent = sk.name;
      const cd = document.createElement('em');
      cd.textContent = sk.passiveSlot ? 'Nội tại' : 'Hồi ' + sk.cooldown.toLocaleString('vi-VN') + 's';
      head.append(key);
      if (sk.icon) {
        const icon = skillImage(sk.icon);
        icon.width = icon.height = 32;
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
      title.textContent = 'Lõi riêng · ' + exclusives.length + ' nâng cấp có điều kiện trong trận';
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

  function drawPortrait(index, nowSec) {
    if (!sprite) return;
    const { portrait } = options[index];
    const ctx = portrait.getContext('2d');
    const baseHero = heroClasses[heroes[index].classId];
    const isSel = index === selected;
    const preview = isSel && baseHero.forms?.[kitPreview];
    const previewArt = preview && heroSpriteRegistry[preview.id]?.actions[0];
    const heroClass = previewArt?.complete && previewArt.naturalWidth ? preview : baseHero;
    ctx.clearRect(0, 0, portrait.width, portrait.height);
    const bp = nowSec * 2.8 + index * 1.3;
    const sx = isSel && !reducedMotion ? 1 - Math.sin(bp) * 0.032 : 1;
    const sy = isSel && !reducedMotion ? 1 + Math.sin(bp) * 0.042 : 1;
    const tilt = isSel && !reducedMotion ? Math.sin(bp * 0.5) * 0.025 : 0;
    if (hasCustomSprites(heroClass)) {
      if (isSel && !reducedMotion) {
        const frame = Math.floor(nowSec * 6) % 8;
        const hasIdle = Boolean(heroSpriteRegistry[heroClass.id]?.actions[0]);
        drawCustomHeroAction(ctx, heroClass, 1, 2, hasIdle ? frame : 0, false, 50, 84, 82, 0, 0, { sx, sy, tilt, breathPhase: bp });
      } else {
        drawCustomHeroFrame(ctx, heroClass, 2, 0, 50, 82, 82);
      }
    } else {
      ctx.save();
      ctx.translate(50, 86);
      if (tilt) ctx.rotate(tilt);
      ctx.scale(sx, sy);
      ctx.drawImage(sprite, 0, 0, 100, 100, -50, -86, 100, 100);
      ctx.restore();
    }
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
    drawPortrait(selected, ms / 1000);
    previewRaf = requestAnimationFrame(tickPreview);
  }

  function startPreview() {
    if (previewRaf !== null || reducedMotion || root.hidden || heroScreen.hidden || !sprite) return;
    previewRaf = requestAnimationFrame(tickPreview);
  }

  function selectHero(index) {
    const nextSelection = (index + heroes.length) % heroes.length;
    if (nextSelection !== selected) {
      kitPreview = 'base';
      detailsOpen = false;
    }
    selected = nextSelection;
    const activeCard = document.activeElement;
    const previous = (selected + heroes.length - 1) % heroes.length;
    const next = (selected + 1) % heroes.length;
    options.forEach(({ card, dot }, position) => {
      const current = position === selected;
      card.hidden = !current && position !== previous && position !== next;
      if (!current) {
        delete card.dataset.preview;
        options[position].name.textContent = heroes[position].name;
        options[position].detail.textContent = options[position].baseDetail;
      }
      if (heroes.length > 2) card.style.order = current ? 1 : position === previous ? 0 : 2;
      card.setAttribute('aria-pressed', current);
      dot.setAttribute('aria-pressed', current);
      if (sprite && !current) drawPortrait(position, 0);
    });
    if (options.some(({ card }) => card === activeCard && card.hidden)) options[selected].card.focus();
    renderKit(heroClasses[heroes[selected].classId]);
    if (sprite) {
      if (!confirm.disabled) status.textContent = 'Đã chọn ' + heroes[selected].name;
      drawPortrait(selected, performance.now() / 1000);
      startPreview();
    }
  }

  function showModes() {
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
    modes.hidden = true;
    heroScreen.hidden = modeLabel.hidden = back.hidden = false;
    selectHero(selected);
    document.getElementById('heroTitle').focus();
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
  document.getElementById('heroPrev').onclick = () => { sfxUiSelect(); selectHero(selected - 1); };
  document.getElementById('heroNext').onclick = () => { sfxUiSelect(); selectHero(selected + 1); };
  confirm.onclick = () => {
    sfxUiStart();
    stopPreview();
    onStart(modeButton.dataset.mode, heroes[selected]);
  };

  root.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      return;
    }
    if (heroScreen.hidden) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      sfxUiSelect();
      selectHero(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Enter' && !confirm.disabled && !event.target.closest('button')) {
      event.preventDefault();
      confirm.click();
    } else if (event.key === 'Escape') {
      sfxUiClick();
      showModes();
    }
  });

  cards.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  cards.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    if (!touchStart || !end) return;
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 38 || Math.abs(dx) <= Math.abs(dy)) return;
    if (event.cancelable) event.preventDefault();
    selectHero(selected + (dx < 0 ? 1 : -1));
  });
  cards.addEventListener('touchcancel', () => { touchStart = null; });

  selectHero(0);
  return {
    defaultHero: heroes[0],
    showModes,
    showHeroes,
    hide: () => { stopPreview(); root.hidden = true; },
    showArtError: () => { artFailed = true; status.textContent = 'Không tải được hình nhân vật. Hãy tải lại trang.'; },
    progress(n) {
      if (!artFailed) status.textContent = 'Đang chuẩn bị đấu trường · ' + n + '%';
    },
    preview(sheet) {
      sprite = sheet;
      selectHero(selected);
    },
    setArt(sheet) {
      sprite = sheet;
      confirm.disabled = false;
      status.classList.add('visually-hidden');
      selectHero(selected);
    },
  };
}
