const marksmanRange = range => range * 2 / 3;

const penetratorHero = registerHero({
  id: 'marksman',
  legacySkillKey: 'archer',
  name: 'Penetrator',
  label: 'Marksman',
  tone: '#a8cf83',
  color: '#b9dd8f',
  ...classStats('marksman', [
    { duration: .72, impact: .22, kick: 0 },
    { duration: .76, impact: .24, kick: 0 },
    { duration: .86, impact: .30, kick: 0 },
  ], { hp: 88, speed: 155 }),
  skills: [
    {
      name: 'Tên điện',
      hint: 'Bắn mũi tên điện rộng hơn 50% chiều ngang, đẩy lùi mạnh (+50% lực đẩy) và gây 125% sát thương đòn thường.',
      icon: 'heroes/penetrator/icon-skill1.png',
      electricArrow: true,
      hitboxHalfWidth: 14.5,
      act: 3, duration: .54, impact: .20, damage: 16, basicDamageMult: 1.25, projectileRange: 285, kick: 290, cooldown: 9,
    },
    {
      name: 'Song cuồng tiễn',
      hint: 'Trong 5 giây, 2 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau (+25% tốc bay); trúng cả 2 mũi lên cùng mục tiêu thì mũi thứ 2 gây 50% sát thương. Hồi chiêu đếm sau khi bắn xong hoặc hết 5 giây.',
      icon: 'heroes/penetrator/icon-skill2.png',
      buffShots: 2, buffDuration: 5, parallelOffset: 7, speedMult: 1.25, cooldown: 12,
    },
  ],
  passives: [
    {
      id: 'penetrator_shock_arrow',
      name: 'Giật Điện',
      tag: 'Độc quyền · Marksman',
      minLevel: 6,
      accent: '#78f2ff',
      bg: ['#0e3e4f', '#071b24'],
      desc: 'Tên điện bổ sung hiệu ứng choáng 0,5 giây và giảm 2 giây hồi chiêu.',
      icon: 'heroes/penetrator/icon-shock-arrow.png',
    },
    {
      id: 'penetrator_storm_volley',
      name: 'Liên Hoàn Tiễn',
      tag: 'Độc quyền · Marksman',
      minLevel: 12,
      accent: '#b8ff66',
      bg: ['#214a12', '#0d2108'],
      desc: 'Song cuồng tiễn bắn ra 3 mũi tên song song mỗi đòn và mũi tên cường hóa xuyên qua nhiều mục tiêu.',
      icon: 'heroes/penetrator/icon-storm-volley.png',
    },
  ],
  sprites: {
    base: 'heroes/penetrator/penetrator.png',
    footOffsets: [
      [391, 393, 391],
      [372, 377, 371],
      [369, 371, 370],
    ],
    actions: {
      1: 'heroes/penetrator/penetrator-walk.png',
      2: 'heroes/penetrator/penetrator-atk1.png',
      3: 'heroes/penetrator/penetrator-atk2.png',
      4: 'heroes/penetrator/penetrator-atk3.png',
    },
  },
});
