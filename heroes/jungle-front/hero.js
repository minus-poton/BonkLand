const jungleFrontHero = registerHero({
  id: 'frontliner',
  legacySkillKey: 'jungle',
  name: 'Jungle Front',
  label: 'Frontliner',
  tone: '#edb65e',
  color: '#ffd685',
  hp: 130,
  hpPerLevel: .085,
  dmgPerLevel: .045,
  stamina: 3,
  speed: 140,
  basic: [
    { duration: .52, impact: .22, damage: 16, range: 48, arc: 1.2, kick: 100 },
    { duration: .58, impact: .26, damage: 20, range: 50, arc: 1.4, kick: 125 },
    { duration: .72, impact: .34, damage: 26, range: 46, arc: .9, kick: 210 },
  ],
  skills: [
    {
      name: 'Chấn Địa',
      hint: 'Đập chùy tầm xa gây 150% sát thương đòn thường và hất tung.',
      act: 4, duration: .76, impact: .36, damage: 24, basicDamageMult: 1.5, range: 72, arc: 1.15, kick: 115, cooldown: 8.5,
    },
    {
      name: 'Cuồng Phong',
      hint: 'Tăng 12% tốc độ chạy và xoay 3 vòng tầm rộng, mỗi vòng gây 105% sát thương đòn thường.',
      act: 8, duration: 1.5, cooldown: 13,
    },
  ],
});
