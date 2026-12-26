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
    detail.textContent = roleLabel(heroClass.label) + ' · ' + heroClass.hp + ' HP · ' + heroClass.stamina + ' thể lực';
    caption.append(name, detail);
    card.append(portrait, caption);
    card.onclick = () => selectHero(index);
    cards.append(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', hero.name);
    dot.onclick = () => selectHero(index);
    indicators.append(dot);
    return { card, portrait, dot };
  });

  function fmtPct(v) {
    return (v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
  }

  function renderKit(heroClass) {
    if (!kitBox) return;
    kitBox.style.setProperty('--hero-tone', heroClass.tone || '#f3ba60');
    const basicList = heroClass.basic || [];
    const ranged = basicList.some(m => m.projectileRange);
    const dmgTxt = basicList.length
      ? basicList.map(m => m.damage).join('/')
      : '16/20/26';
    const rngVal = ranged ? basicList[0].projectileRange : 0;
    const rngTxt = ranged
      ? Math.round(rngVal) + ' đv (' + (rngVal / 80).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' ô)'
      : '82–89 đv (1,1 ô)';

    const stats = document.createElement('div');
    stats.className = 'hero-kit-stats';
    const chips = [
      ['HP', String(heroClass.hp) + ' (+' + fmtPct(heroClass.hpPerLevel || 0) + '/cấp)'],
      ['Sát thương', dmgTxt + ' (+' + fmtPct(heroClass.dmgPerLevel || 0) + '/cấp)'],
      ['Tốc chạy', heroClass.speed + ' đv/s'],
      ['Thể lực', String(heroClass.stamina)],
      ['Tầm đánh', rngTxt],
    ];
    for (const [k, v] of chips) {
      const chip = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = k + ' ';
      chip.append(strong, document.createTextNode(v));
      stats.append(chip);
    }

    const skillsGrid = document.createElement('div');
    skillsGrid.className = 'hero-kit-skills';
    heroClass.skills.forEach((sk, idx) => {
      const item = document.createElement('div');
      item.className = 'hero-kit-skill';
      const head = document.createElement('div');
      head.className = 'hero-kit-skill-head';
      const key = document.createElement('kbd');
      key.dataset.index=idx;key.textContent = sk.passiveSlot ? '◆' : skillHotkeys[idx];
      const name = document.createElement('strong');
      name.textContent = sk.name;
      const cd = document.createElement('em');
      cd.textContent = 'Hồi ' + sk.cooldown.toLocaleString('vi-VN') + 's';
      head.append(key);
      if (sk.icon) {
        const icon = skillImage(sk.icon);
        icon.width = icon.height = 32;
        head.append(icon);
      }
      head.append(name, cd);
      const desc = document.createElement('p');
      desc.textContent = sk.hint;
      item.append(head, desc);
      skillsGrid.append(item);
    });

    kitBox.replaceChildren(stats, skillsGrid);
  }

  function drawPortrait(index, nowSec) {
    if (!sprite) return;
    const { portrait } = options[index];
    const ctx = portrait.getContext('2d');
    const heroClass = heroClasses[heroes[index].classId];
    const isSel = index === selected;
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
    selected = (index + heroes.length) % heroes.length;
    const activeCard = document.activeElement;
    const previous = (selected + heroes.length - 1) % heroes.length;
    const next = (selected + 1) % heroes.length;
    options.forEach(({ card, dot }, position) => {
      const current = position === selected;
      card.hidden = !current && position !== previous && position !== next;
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
