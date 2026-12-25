const jungleFrontHero = registerHero({
  id: 'frontliner',
  legacySkillKey: 'jungle',
  name: 'Jungle Front',
  label: 'Frontliner',
  tone: '#edb65e',
  color: '#ffd685',
  hp: 140,
  hpPerLevel: .09,
  dmgPerLevel: .04,
  stamina: 3,
  speed: 140,
  skills: [
    {
      name: 'Chấn Địa',
      hint: 'Đập chùy tầm xa (+40% tầm), gây 30 sát thương và hất tung.',
      act: 4, duration: .78, impact: .38, damage: 30, range: 78, arc: 1.15, kick: 115, cooldown: 8,
    },
    {
      name: 'Cuồng Phong',
      hint: 'Tăng 25% tốc độ chạy và xoay 3 vòng tầm rộng (+30%), mỗi vòng gây 120% sát thương đòn thường.',
      act: 8, duration: 1.5, cooldown: 12,
    },
  ],
});
