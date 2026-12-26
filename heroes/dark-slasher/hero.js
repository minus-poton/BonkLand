const darkSlasherHero = registerHero({
  id: 'assassin',
  legacySkillKey: 'dark',
  name: 'Dark Slasher',
  label: 'Assassin',
  tone: '#df8193',
  color: '#f996b2',
  hp: 95,
  hpPerLevel: .07,
  dmgPerLevel: .055,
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
      hint: 'Hồi ngay 22% máu đã mất, +1 thể lực và tăng 15% tốc chạy trong 1,5 giây.',
      missingHealPct: .22, staminaGain: 1, speedBoost: 1.15, speedBoostDur: 1.5, cooldown: 9,
    },
    {
      name: 'Kết Liễu',
      hint: 'Lao chém hất tung gây 200% sát thương đòn thường, cộng 16 nếu mục tiêu còn tối đa 35% máu.',
      act: 4, duration: .78, impact: .32, damage: 38, basicDamageMult: 2, range: 98, arc: .82, kick: 135,
      lungeSpeed: 280, executeBonus: 16, cooldown: 11,
    },
  ],
  sprites: {
    base: 'heroes/dark-slasher/da-kiem.png',
    footOffsets: [
      [386, 394, 392],
      [371, 375, 368],
      [365, 368, 366],
    ],
    actions: {
      1: 'heroes/dark-slasher/da-kiem-walk.png',
      2: 'heroes/dark-slasher/da-kiem-atk1.png',
      3: 'heroes/dark-slasher/da-kiem-atk2.png',
      4: 'heroes/dark-slasher/da-kiem-atk3.png',
      6: 'heroes/dark-slasher/da-kiem-hit.png',
      7: 'heroes/dark-slasher/da-kiem-knockup.png',
    },
  },
});
