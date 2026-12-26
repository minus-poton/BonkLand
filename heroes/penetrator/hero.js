const marksmanRange = range => range * 2 / 3;

const penetratorHero = registerHero({
  id: 'marksman',
  legacySkillKey: 'archer',
  name: 'Penetrator',
  label: 'Marksman',
  tone: '#a8cf83',
  color: '#b9dd8f',
  hp: 82,
  hpPerLevel: .065,
  dmgPerLevel: .065,
  stamina: 2,
  speed: 154,
  basic: [
    { duration: .52, impact: .22, damage: 13, projectileRange: marksmanRange(500), kick: 0 },
    { duration: .56, impact: .24, damage: 15, projectileRange: marksmanRange(500), kick: 0 },
    { duration: .66, impact: .30, damage: 20, projectileRange: marksmanRange(500), kick: 0 },
  ],
  skills: [
    {
      name: 'Tiễn Đẩy',
      hint: 'Bắn mũi tên đẩy lùi mạnh (+50% lực đẩy), gây 125% sát thương đòn thường.',
      act: 3, duration: .54, impact: .20, damage: 16, basicDamageMult: 1.25, projectileRange: marksmanRange(420), kick: 290, cooldown: 7.5,
    },
    {
      name: 'Song Tiễn',
      hint: '3 đòn đánh thường kế tiếp bắn ra 2 mũi tên song song sát nhau, tăng 25% tốc độ bay. Hồi chiêu đếm sau khi bắn xong 3 đòn.',
      buffShots: 3, parallelOffset: 7, speedMult: 1.25, cooldown: 11,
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
