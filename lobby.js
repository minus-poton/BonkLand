function setupLobby(onStart) {
  const heroes = [
    { name: 'Jungle Front', tone: '#edb65e', classId: 'frontliner' },
    { name: 'Dark Slasher', tone: '#df8193', classId: 'assassin' },
    { name: 'Penetrator', tone: '#a8cf83', classId: 'marksman' },
  ];
  const root = document.getElementById('lobby');
  const modes = document.getElementById('modeScreen');
  const heroScreen = document.getElementById('heroScreen');
  const modeLabel = document.getElementById('selectedMode');
  const back = document.getElementById('heroBack');
  const cards = document.getElementById('heroCards');
  const indicators = document.getElementById('heroIndicators');
  const status = document.getElementById('heroStatus');
  const confirm = document.getElementById('heroConfirm');
  let modeButton;
  let selected = 0;
  let sprite;
  let touchStart;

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
    detail.textContent = heroClass.label + ' · ' + heroClass.hp + ' HP · ' + heroClass.stamina + ' thể lực';
    caption.append(name,detail);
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
    });
    if (options.some(({ card }) => card === activeCard && card.hidden)) options[selected].card.focus();
    if (sprite) status.textContent = 'Đã chọn ' + heroes[selected].name;
  }

  function showModes() {
    root.hidden = false;
    modes.hidden = false;
    heroScreen.hidden = modeLabel.hidden = back.hidden = true;
    (modeButton ?? document.getElementById('modeTitle')).focus();
  }

  for (const button of modes.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      modeButton = button;
      modeLabel.textContent = button.querySelector('strong').textContent;
      modes.hidden = true;
      heroScreen.hidden = modeLabel.hidden = back.hidden = false;
      document.getElementById('heroTitle').focus();
    };
  }

  back.onclick = showModes;
  document.getElementById('heroPrev').onclick = () => selectHero(selected - 1);
  document.getElementById('heroNext').onclick = () => selectHero(selected + 1);
  confirm.onclick = () => onStart(modeButton.dataset.mode, heroes[selected]);

  root.addEventListener('keydown', event => {
    if (heroScreen.hidden) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectHero(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Escape') {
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
    hide: () => { root.hidden = true; },
    showArtError: () => { status.textContent = 'Không tải được hình nhân vật. Hãy tải lại trang.'; },
    setArt(sheet) {
      options.forEach(({ portrait }, index) => {
        const ctx = portrait.getContext('2d');
        const hero = heroes[index];
        if (hero.classId === 'assassin') {
          drawHunterFrame(ctx, 2, 0, 50, 82, 82);
        } else if (hero.classId === 'marksman') {
          drawArcherFrame(ctx, 2, 0, 50, 82, 82);
        } else {
          ctx.drawImage(sheet, 0, 0, 100, 100, 0, 0, 100, 100);
        }
      });
      sprite = sheet;
      status.classList.add('visually-hidden');
      selectHero(selected);
      confirm.disabled = false;
    },
  };
}
