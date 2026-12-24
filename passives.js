const passiveSkills = [
  {
    id: 'dodge',
    name: 'Thoắt ẩn',
    tag: 'Cơ động',
    accent: '#f4c65d',
    bg: ['#4f340e', '#1e160a'],
    desc: 'Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây thay vì 1,3 giây.',
  },
  {
    id: 'guard',
    name: 'Da dày',
    tag: 'Phòng thủ',
    accent: '#78b8e6',
    bg: ['#18344c', '#0d1a26'],
    desc: 'Giảm 15% sát thương nhận từ đòn đánh, kỹ năng và giảm sát thương bẫy gai còn 14.',
  },
  {
    id: 'vigor',
    name: 'Sinh lực',
    tag: 'Sinh tồn',
    accent: '#68e29b',
    bg: ['#12422d', '#0a1f16'],
    desc: 'Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm.',
  },
  {
    id: 'combo',
    name: 'Liên hoàn',
    tag: 'Tấn công',
    accent: '#ff944d',
    bg: ['#53210d', '#220e07'],
    desc: 'Cửa sổ nối combo tăng từ 1,1 lên 1,8 giây và đòn thứ 3 gây thêm 20% sát thương.',
  },
  {
    id: 'resolve',
    name: 'Kiên cường',
    tag: 'Phòng thủ',
    accent: '#9bd86b',
    bg: ['#264219', '#111f0c'],
    desc: 'Giảm 30% thời gian choáng đòn thường và giảm 30% lực đẩy lùi.',
  },
  {
    id: 'haste',
    name: 'Tái kích',
    tag: 'Kỹ năng',
    accent: '#6ae3ff',
    bg: ['#103b52', '#0b1829'],
    desc: 'Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động.',
  },
  {
    id: 'keen',
    name: 'Sắc bén',
    tag: 'Tấn công',
    accent: '#ff6678',
    bg: ['#521221', '#210910'],
    desc: 'Tăng 12% sát thương cho mọi đòn thường và kỹ năng chủ động.',
  },
  {
    id: 'ambush',
    name: 'Phục kích',
    tag: 'Chiến thuật',
    accent: '#a7f060',
    bg: ['#1c3d1e', '#0c1c12'],
    desc: 'Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây).',
  },
  {
    id: 'bloodlust',
    name: 'Khát máu',
    tag: 'Giao tranh',
    accent: '#ff4f5e',
    bg: ['#4e0d18', '#1f060b'],
    desc: 'Hạ gục hồi 25% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 10% máu tối đa.',
  },
  {
    id: 'swift',
    name: 'Nhẹ bước',
    tag: 'Cơ động',
    accent: '#7bf2c9',
    bg: ['#11463a', '#09211d'],
    desc: 'Tăng 10% tốc độ chạy cơ bản.',
  },
  {
    id: 'forager',
    name: 'Thợ săn nấm',
    tag: 'Kinh tế',
    accent: '#ffd86b',
    bg: ['#4c3810', '#211808'],
    desc: 'Tăng 25% XP từ nấm và tăng 25% hiệu quả vật phẩm hồi máu, tăng tốc.',
  },
  {
    id: 'cyclone_armor',
    name: 'Giáp Cuồng Phong',
    tag: 'Độc quyền · Frontliner',
    heroClass: 'frontliner',
    minLevel: 9,
    accent: '#ffd26a',
    bg: ['#4b285c', '#1e1029'],
    desc: 'Giảm 25% sát thương nhận vào khi xoay Cuồng Phong và tăng tốc di chuyển lúc xoay lên 145 đv/giây.',
  },
  {
    id: 'phantom_reset',
    name: 'Ám Ảnh',
    tag: 'Độc quyền · Assassin',
    heroClass: 'assassin',
    minLevel: 9,
    accent: '#ff82a9',
    bg: ['#4b1130', '#1c0714'],
    desc: 'Hạ gục đối thủ lập tức đặt lại hồi chiêu Lướt Bóng.',
  },
  {
    id: 'gale_arrow',
    name: 'Tiễn Nhanh',
    tag: 'Độc quyền · Marksman',
    heroClass: 'marksman',
    minLevel: 9,
    accent: '#c7ff73',
    bg: ['#224b18', '#0d210b'],
    desc: 'Tăng tốc độ mũi tên lên 1.150 đv/giây và tăng 15% tầm bay.',
  },
];

const passiveMap = Object.fromEntries(passiveSkills.map(s => [s.id, s]));
const passiveArtCache = {};

function vigorBonus(heroClass) {
  return Math.round(heroClass.hp * 0.15) + 10;
}

function availablePassives(q) {
  return passiveSkills.filter(s =>
    !has(q, s.id) &&
    (!s.minLevel || q.profile.level >= s.minLevel) &&
    (!s.heroClass || heroClasses[s.heroClass] === q.profile.heroClass)
  );
}

function drawSplashEmblem(ctx, id, accent) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const ink = '#14191b';

  if (id === 'dodge') {
    ctx.strokeStyle = 'rgba(255,232,140,.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 88); ctx.quadraticCurveTo(46, 76, 62, 56);
    ctx.moveTo(26, 102); ctx.quadraticCurveTo(58, 92, 84, 72);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(78, 18); ctx.lineTo(38, 64); ctx.lineTo(58, 64);
    ctx.lineTo(44, 108); ctx.lineTo(94, 54); ctx.lineTo(70, 54);
    ctx.closePath();
    const g = ctx.createLinearGradient(36, 18, 92, 108);
    g.addColorStop(0, '#fff9cc'); g.addColorStop(0.5, '#ffd452'); g.addColorStop(1, '#d97b16');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'guard') {
    ctx.beginPath();
    ctx.moveTo(64, 20); ctx.lineTo(100, 34); ctx.quadraticCurveTo(98, 80, 64, 108);
    ctx.quadraticCurveTo(30, 80, 28, 34); ctx.closePath();
    const g = ctx.createLinearGradient(28, 20, 100, 108);
    g.addColorStop(0, '#d8f1ff'); g.addColorStop(0.5, '#5ca2d6'); g.addColorStop(1, '#264b70');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(64, 32); ctx.lineTo(88, 42); ctx.quadraticCurveTo(86, 74, 64, 94);
    ctx.quadraticCurveTo(42, 74, 40, 42); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(64, 30); ctx.lineTo(64, 96);
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#e7f7ff'; ctx.stroke();
  } else if (id === 'vigor') {
    ctx.beginPath();
    ctx.moveTo(64, 102);
    ctx.bezierCurveTo(22, 76, 18, 38, 42, 30);
    ctx.bezierCurveTo(54, 26, 61, 36, 64, 43);
    ctx.bezierCurveTo(67, 36, 74, 26, 86, 30);
    ctx.bezierCurveTo(110, 38, 106, 76, 64, 102);
    ctx.closePath();
    const g = ctx.createLinearGradient(30, 28, 96, 102);
    g.addColorStop(0, '#b5ffd1'); g.addColorStop(0.45, '#3fd17d'); g.addColorStop(1, '#147043');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.fillStyle = '#fffef0';
    ctx.fillRect(58, 48, 12, 32);
    ctx.fillRect(48, 58, 32, 12);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
    ctx.strokeRect(58, 48, 12, 32);
  } else if (id === 'combo') {
    const arcs = [
      [24, 90, 56, 22, 92, 32, '#fff0b8', '#ff9f43'],
      [32, 102, 70, 36, 106, 48, '#ffd480', '#ff642e'],
      [18, 72, 42, 16, 76, 22, '#ffe8a8', '#e6501c'],
    ];
    for (const [x1, y1, cx, cy, x2, y2, c1, c2] of arcs) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.quadraticCurveTo(cx + 10, cy + 16, x1 + 12, y1 + 8);
      ctx.closePath();
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, c2); g.addColorStop(1, c1);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
    }
  } else if (id === 'resolve') {
    ctx.beginPath();
    ctx.moveTo(64, 18); ctx.lineTo(98, 44); ctx.lineTo(86, 98); ctx.lineTo(64, 108); ctx.lineTo(42, 98); ctx.lineTo(30, 44);
    ctx.closePath();
    const g = ctx.createLinearGradient(32, 20, 96, 106);
    g.addColorStop(0, '#e5ffad'); g.addColorStop(0.5, '#7cc947'); g.addColorStop(1, '#2b5e22');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(46, 62); ctx.lineTo(59, 76); ctx.lineTo(84, 46);
    ctx.lineWidth = 9; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff9d6'; ctx.stroke();
  } else if (id === 'haste') {
    ctx.strokeStyle = 'rgba(130,235,255,.5)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(64, 64, 42, -0.4, Math.PI * 1.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(96, 26); ctx.lineTo(106, 44); ctx.lineTo(86, 44); ctx.closePath();
    ctx.fillStyle = '#9ef4ff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(42, 30); ctx.lineTo(86, 30); ctx.lineTo(68, 64); ctx.lineTo(86, 98);
    ctx.lineTo(42, 98); ctx.lineTo(60, 64); ctx.closePath();
    const g = ctx.createLinearGradient(42, 30, 86, 98);
    g.addColorStop(0, '#e0fbff'); g.addColorStop(0.5, '#4bc8f0'); g.addColorStop(1, '#235e9c');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'keen') {
    ctx.beginPath();
    ctx.moveTo(98, 22); ctx.lineTo(48, 82); ctx.lineTo(34, 96); ctx.lineTo(26, 88); ctx.lineTo(40, 74); ctx.lineTo(74, 34);
    ctx.closePath();
    const g = ctx.createLinearGradient(98, 22, 26, 96);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#ff9aa8'); g.addColorStop(1, '#b8253d');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath(); ctx.moveTo(32, 66); ctx.lineTo(58, 92);
    ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd56b'; ctx.stroke();

    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.moveTo(86, 22); ctx.lineTo(90, 34); ctx.lineTo(102, 38); ctx.lineTo(90, 42);
    ctx.lineTo(86, 54); ctx.lineTo(82, 42); ctx.lineTo(70, 38); ctx.lineTo(82, 34); ctx.closePath();
    ctx.fill();
  } else if (id === 'ambush') {
    const leaves = [[40, 74, 24], [64, 62, 28], [88, 74, 24], [52, 86, 20], [76, 86, 20]];
    ctx.fillStyle = '#2d6e36';
    for (const [x, y, r] of leaves) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
    }
    ctx.fillStyle = '#142919';
    ctx.beginPath(); ctx.ellipse(64, 68, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
    for (const ex of [52, 76]) {
      ctx.beginPath();
      ctx.moveTo(ex - 9, 66); ctx.quadraticCurveTo(ex, 60, ex + 9, 68);
      ctx.quadraticCurveTo(ex, 73, ex - 9, 66);
      ctx.fillStyle = '#d4ff5c'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = ink; ctx.stroke();
    }
  } else if (id === 'bloodlust') {
    ctx.beginPath();
    ctx.moveTo(64, 18);
    ctx.bezierCurveTo(96, 54, 102, 84, 64, 106);
    ctx.bezierCurveTo(26, 84, 32, 54, 64, 18);
    ctx.closePath();
    const g = ctx.createLinearGradient(40, 22, 88, 104);
    g.addColorStop(0, '#ff9aa8'); g.addColorStop(0.45, '#e8253c'); g.addColorStop(1, '#6e0918');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath(); ctx.arc(54, 64, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,235,235,.7)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(78, 78); ctx.lineTo(94, 52); ctx.lineTo(86, 84); ctx.closePath();
    ctx.fillStyle = '#fff5e6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'swift') {
    ctx.beginPath();
    ctx.moveTo(30, 52); ctx.quadraticCurveTo(56, 26, 98, 26);
    ctx.quadraticCurveTo(84, 44, 66, 50);
    ctx.quadraticCurveTo(86, 48, 94, 58);
    ctx.quadraticCurveTo(72, 68, 52, 68);
    ctx.closePath();
    const wg = ctx.createLinearGradient(30, 26, 98, 68);
    wg.addColorStop(0, '#ffffff'); wg.addColorStop(1, '#68e8bf');
    ctx.fillStyle = wg; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(36, 50); ctx.lineTo(62, 50); ctx.lineTo(64, 78); ctx.lineTo(94, 82);
    ctx.quadraticCurveTo(100, 96, 88, 98); ctx.lineTo(34, 98); ctx.closePath();
    const bg = ctx.createLinearGradient(34, 50, 96, 98);
    bg.addColorStop(0, '#96ffd9'); bg.addColorStop(1, '#1d8a68');
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'forager') {
    ctx.beginPath();
    ctx.roundRect(50, 62, 28, 38, 9);
    ctx.fillStyle = '#fff1cf'; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(22, 68); ctx.quadraticCurveTo(22, 24, 64, 24);
    ctx.quadraticCurveTo(106, 24, 106, 68); ctx.closePath();
    const cg = ctx.createLinearGradient(22, 24, 106, 68);
    cg.addColorStop(0, '#ffe985'); cg.addColorStop(0.55, '#f0a629'); cg.addColorStop(1, '#b85b14');
    ctx.fillStyle = cg; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();

    ctx.fillStyle = '#fff9db';
    for (const [sx, sy, sr] of [[44, 46, 7], [66, 36, 8], [84, 52, 6]]) {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'cyclone_armor') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(64, 82 - i * 16, 44 - i * 6, 14, -0.15, 0.2, Math.PI * 1.65);
      ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.stroke();
      ctx.lineWidth = 3.5; ctx.strokeStyle = i === 1 ? '#ffe48f' : '#d2a2ff'; ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(64, 24); ctx.lineTo(90, 36); ctx.quadraticCurveTo(88, 72, 64, 92);
    ctx.quadraticCurveTo(40, 72, 38, 36); ctx.closePath();
    const g = ctx.createLinearGradient(38, 24, 90, 92);
    g.addColorStop(0, '#fff2b0'); g.addColorStop(0.5, '#e8a838'); g.addColorStop(1, '#783c1c');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'phantom_reset') {
    ctx.beginPath(); ctx.arc(64, 64, 40, 0.3, Math.PI * 1.85);
    ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff85b3'; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(30, 82); ctx.lineTo(66, 30); ctx.lineTo(74, 56); ctx.lineTo(100, 44);
    ctx.lineTo(62, 96); ctx.lineTo(54, 70); ctx.closePath();
    const g = ctx.createLinearGradient(30, 30, 100, 96);
    g.addColorStop(0, '#ffd4e5'); g.addColorStop(0.5, '#ff4d88'); g.addColorStop(1, '#631032');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();
  } else if (id === 'gale_arrow') {
    ctx.strokeStyle = 'rgba(205,255,120,.6)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(54, 74, 14, 26, -0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(74, 54, 10, 20, -0.78, 0, Math.PI * 2); ctx.stroke();

    ctx.beginPath(); ctx.moveTo(26, 102); ctx.lineTo(94, 34);
    ctx.lineWidth = 10; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#e7ff9e'; ctx.stroke();

    ctx.beginPath(); ctx.moveTo(104, 24); ctx.lineTo(76, 32); ctx.lineTo(96, 52); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
  } else {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(64, 64, 28, 0, Math.PI * 2); ctx.fill();
  }
}

function renderPassiveSplash(id) {
  if (passiveArtCache[id]) return passiveArtCache[id];
  const skill = passiveMap[id];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const [c1, c2] = skill ? skill.bg : ['#3a4f3f', '#17251e'];
  const accent = skill ? skill.accent : '#ffd36b';

  const bg = ctx.createRadialGradient(64, 54, 8, 64, 64, 64);
  bg.addColorStop(0, c1);
  bg.addColorStop(1, c2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);

  const glow = ctx.createRadialGradient(64, 64, 4, 64, 64, 54);
  glow.addColorStop(0, accent + '66');
  glow.addColorStop(1, accent + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  ctx.save();
  ctx.strokeStyle = accent + '44';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.save();
  drawSplashEmblem(ctx, id, accent);
  ctx.restore();

  if (skill && skill.heroClass) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.stroke();
  }

  passiveArtCache[id] = cv.toDataURL('image/png');
  return passiveArtCache[id];
}
