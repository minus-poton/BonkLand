const passiveSkills = [
  {
    id: 'dodge',
    icon: 'assets/passives/dodge.png',
    name: 'Thoắt ẩn',
    tag: 'Cơ động',
    accent: '#f4c65d',
    bg: ['#4f340e', '#1e160a'],
    desc: 'Hồi 1 vạch thể lực mỗi 1,0 giây sau thời gian chờ 1,1 giây thay vì 1,3 giây.',
  },
  {
    id: 'guard',
    icon: 'assets/passives/guard.png',
    name: 'Da dày',
    tag: 'Phòng thủ',
    accent: '#78b8e6',
    bg: ['#18344c', '#0d1a26'],
    desc: 'Giảm 15% sát thương nhận từ đòn đánh, kỹ năng và giảm sát thương bẫy gai còn 14.',
  },
  {
    id: 'vigor',
    icon: 'assets/passives/vigor.png',
    name: 'Sinh lực',
    tag: 'Sinh tồn',
    accent: '#68e29b',
    bg: ['#12422d', '#0a1f16'],
    desc: 'Tăng 15% + 10 máu tối đa theo class và hồi ngay lượng máu tăng thêm.',
  },
  {
    id: 'combo',
    icon: 'assets/passives/combo.png',
    name: 'Liên hoàn',
    tag: 'Tấn công',
    accent: '#ff944d',
    bg: ['#53210d', '#220e07'],
    desc: 'Cửa sổ nối combo tăng từ 1,1 lên 1,8 giây và đòn thứ 3 gây thêm 20% sát thương.',
  },
  {
    id: 'resolve',
    icon: 'assets/passives/resolve.png',
    name: 'Kiên cường',
    tag: 'Phòng thủ',
    accent: '#9bd86b',
    bg: ['#264219', '#111f0c'],
    desc: 'Giảm 30% thời gian choáng đòn thường và giảm 30% lực đẩy lùi.',
  },
  {
    id: 'haste',
    icon: 'assets/passives/haste.png',
    name: 'Tái kích',
    tag: 'Kỹ năng',
    accent: '#6ae3ff',
    bg: ['#103b52', '#0b1829'],
    desc: 'Giảm 18% thời gian hồi chiêu cho toàn bộ kỹ năng chủ động.',
  },
  {
    id: 'keen',
    icon: 'assets/passives/keen.png',
    name: 'Sắc bén',
    tag: 'Tấn công',
    accent: '#ff6678',
    bg: ['#521221', '#210910'],
    desc: 'Tăng 12% sát thương cho mọi đòn thường và kỹ năng chủ động.',
  },
  {
    id: 'ambush',
    icon: 'assets/passives/ambush.png',
    name: 'Phục kích',
    tag: 'Chiến thuật',
    accent: '#a7f060',
    bg: ['#1c3d1e', '#0c1c12'],
    desc: 'Đòn đầu tiên trong 1,5 giây sau khi rời bụi hoặc kết thúc lướt gây thêm 25% sát thương (hồi 4 giây).',
  },
  {
    id: 'bloodlust',
    icon: 'assets/passives/bloodlust.png',
    name: 'Khát máu',
    tag: 'Giao tranh',
    accent: '#ff4f5e',
    bg: ['#4e0d18', '#1f060b'],
    desc: 'Hạ gục hồi 8% máu tối đa và 1 vạch thể lực; hỗ trợ hồi 3% máu tối đa.',
  },
  {
    id: 'swift',
    icon: 'assets/passives/swift.png',
    name: 'Nhẹ bước',
    tag: 'Cơ động',
    accent: '#7bf2c9',
    bg: ['#11463a', '#09211d'],
    desc: 'Tăng 10% tốc độ chạy cơ bản.',
  },
  {
    id: 'forager',
    icon: 'assets/passives/forager.png',
    name: 'Thợ săn nấm',
    tag: 'Kinh tế',
    accent: '#ffd86b',
    bg: ['#4c3810', '#211808'],
    desc: 'Tăng 25% XP từ nấm và tăng 25% hiệu quả vật phẩm hồi máu, tăng tốc.',
  },
  {
    id: 'small_magnet',
    name: 'Nam Châm Nhỏ',
    tag: 'Kinh tế',
    minLevel: 3,
    accent: '#78d8ff',
    bg: ['#234b60', '#132333'],
    desc: 'Tăng 20 đv tầm nhặt trực tiếp nấm và vật phẩm hỗ trợ. Không áp dụng bom hoặc bẫy đã đặt, không cộng thêm khi Nam châm đang hút.',
    icon: 'assets/passives/small-magnet.png',
  },
  {
    id: 'plunder',
    name: 'Đoạt Bảo',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#f2bf69',
    bg: ['#4d371a', '#1d160e'],
    icon: 'assets/passives/plunder.png',
    desc: 'Đòn thường thứ 3 gây sát thương lên đối thủ còn sống làm rơi một vật phẩm chưa dùng (Khiên, Vỏ chuối, Kiếm hoặc Bùa biến hình). Ai cũng có thể nhặt. Hồi 10 giây, tối đa một món mỗi đòn.',
  },
  {
    id: 'stamina_break',
    name: 'Phá Thể Lực',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#ffc36b',
    bg: ['#4d371a', '#1d160e'],
    desc: 'Đòn thường thứ 3 gây sát thương làm đối thủ còn sống mất tối đa 1 vạch thể lực. Chỉ kích hoạt một lần mỗi đòn khi thực sự trừ được thể lực; hồi 6 giây.',
    icon: 'assets/passives/stamina-break.png',
  },
  {
    id: 'shield_break',
    name: 'Phá Khiên',
    tag: 'Chiến thuật',
    minLevel: 6,
    accent: '#ffe3a0',
    bg: ['#493b20', '#18150d'],
    icon: 'assets/passives/shield-break.png',
    desc: 'Khi đòn thường thứ 3 bị Khiên đang giơ chặn, phá Khiên mà không gây sát thương lên người được Khiên chặn trong đòn đó. Hồi 8 giây; tối đa một Khiên mỗi đòn.',
  },
  {
    id: 'resupply',
    name: 'Tiếp Tế',
    tag: 'Kinh tế',
    minLevel: 3,
    accent: '#f2ce85',
    bg: ['#4a4024', '#172f25'],
    cardDesc: 'Giữ 2 vật phẩm, dùng theo thứ tự nhặt.',
    desc: 'Giữ tối đa 2 vật phẩm chưa dùng. Dùng từng món theo thứ tự nhặt. Nam châm và Nấm khổng lồ vẫn tự kích hoạt, không chiếm ô.',
    icon: 'assets/passives/resupply.png',
  },
  {
    id: 'cyclone_armor',
    name: 'Giáp Cuồng Phong',
    tag: 'Độc quyền · Frontliner',
    heroClass: 'frontliner',
    minLevel: 9,
    accent: '#ffd26a',
    bg: ['#4b285c', '#1e1029'],
    desc: 'Giảm 25% sát thương nhận vào khi xoay Công lý rừng xanh.',
    icon: 'heroes/jungle-front/icon-cyclone-armor.png',
  },
  {
    id: 'phantom_reset',
    name: 'Ám Ảnh',
    tag: 'Độc quyền · Assassin',
    heroClass: 'assassin',
    minLevel: 9,
    accent: '#ff82a9',
    bg: ['#4b1130', '#1c0714'],
    desc: 'Hạ gục đối thủ lập tức đặt lại hồi chiêu Cuồng sát.',
    icon: 'heroes/dark-slasher/icon-phantom-reset.png',
  },
  {
    id: 'gale_arrow',
    name: 'Tiễn Nhanh',
    tag: 'Độc quyền · Marksman',
    heroClass: 'marksman',
    minLevel: 9,
    accent: '#c7ff73',
    bg: ['#224b18', '#0d210b'],
    desc: 'Tăng tốc độ mũi tên lên 1.150 đv/giây.',
    icon: 'heroes/penetrator/icon-gale-arrow.png',
  },
];

for (const hero of HERO_LIST) {
  for (const extra of hero.passives || []) {
    if (!passiveSkills.some(s => s.id === extra.id)) {
      passiveSkills.push({ heroClass: hero.id, minLevel: 9, ...extra });
    }
  }
}

const passiveMap = Object.fromEntries(passiveSkills.map(s => [s.id, s]));

function vigorBonus(heroClass) {
  return Math.round(heroClass.hp * 0.15) + 10;
}

function availablePassives(q) {
  const pf=q.profile
  if(pf.heroClass===druidHero&&!pf.lockedBranch&&pf.level>=3)return passiveSkills.filter(s=>s.heroClass==='druid'&&s.branch)
  return passiveSkills.filter(s =>
    !s.excludesBranches?.includes(pf.lockedBranch) &&
    !has(q, s.id) && (!s.requires || has(q,s.requires)) &&
    (!s.minLevel || q.profile.level >= s.minLevel) &&
    (!s.heroClass || heroClasses[s.heroClass] === (pf.activeForm?druidHero:pf.heroClass))
  );
}
