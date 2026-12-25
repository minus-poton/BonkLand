const darkSlasherHero = {
  id: 'assassin',
  name: 'Dark Slasher',
  label: 'Assassin',
  tone: '#df8193',
  color: '#f996b2',
  hp: 85,
  hpPerLevel: .07,
  dmgPerLevel: .05,
  stamina: 4,
  speed: 165,
  basic: [
    { duration: .52, impact: .22, damage: 19, range: 48, arc: 1.2, kick: 100 },
    { duration: .58, impact: .26, damage: 24, range: 50, arc: 1.4, kick: 125 },
    { duration: .72, impact: .34, damage: 32, range: 46, arc: .9, kick: 210 },
  ],
  skills: [
    {
      name: 'Huyết Hồi',
      hint: 'Hồi ngay 5% lượng máu đã mất và 1 vạch thể lực.',
      missingHealPct: .05, staminaGain: 1, cooldown: 9,
    },
    {
      name: 'Kết Liễu',
      hint: 'Chém hất tung gây 200% sát thương đòn thường, cộng 12 nếu mục tiêu còn tối đa 35% máu.',
      act: 4, duration: .82, impact: .35, damage: 38, basicDamageMult: 2, range: 105, arc: .78, kick: 135,
      executeBonus: 12, cooldown: 12,
    },
  ],
  sprites: {
    base: 'assets/heroes/dark-slasher/da-kiem.png',
    footOffsets: [
      [386, 394, 392],
      [371, 375, 368],
      [365, 368, 366],
    ],
    actions: {
      1: 'assets/heroes/dark-slasher/da-kiem-walk.png',
      2: 'assets/heroes/dark-slasher/da-kiem-atk1.png',
      3: 'assets/heroes/dark-slasher/da-kiem-atk2.png',
      4: 'assets/heroes/dark-slasher/da-kiem-atk3.png',
      6: 'assets/heroes/dark-slasher/da-kiem-hit.png',
      7: 'assets/heroes/dark-slasher/da-kiem-knockup.png',
    },
  },
};
