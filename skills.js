const marksmanRange = range => range * 2 / 3;
const heroSkills = {
  jungle: [
    {
      name: 'Quật Chùy', hint: 'Vung chùy theo góc rộng, gây 24 sát thương.',
      act: 2, duration: .48, impact: .19, damage: 24, range: 54, arc: 1.25, kick: 130, cooldown: 3.5,
    },
    {
      name: 'Xông Pha', hint: 'Lao theo hướng chuột rồi đánh, gây 25 sát thương.',
      act: 3, duration: .55, impact: .29, damage: 25, range: 43, arc: .85, kick: 155,
      lungeSpeed: 290, cooldown: 6,
    },
    {
      name: 'Chấn Địa', hint: 'Đập chùy về phía trước, gây 30 sát thương và hất tung.',
      act: 4, duration: .78, impact: .38, damage: 30, range: 56, arc: 1.15, kick: 115, cooldown: 8,
    },
    {
      name: 'Cuồng Phong', hint: 'Tiến theo hướng chuột rồi xoay ba vòng, mỗi vòng gây 12 sát thương.',
      act: 8, duration: 1.5, cooldown: 12,
    },
  ],
  dark: [
    {
      name: 'Nhát Cắt', hint: 'Chém nhanh về phía con trỏ, gây 22 sát thương.',
      act: 2, duration: .38, impact: .13, damage: 22, range: 55, arc: .65, kick: 65, cooldown: 3,
    },
    {
      name: 'Lướt Bóng', hint: 'Lướt theo hướng chuột, miễn sát thương thoáng chốc rồi chém 20 sát thương.',
      act: 3, duration: .47, impact: .27, damage: 20, range: 41, arc: .60, kick: 85,
      lungeSpeed: 440, invulnerability: .18, cooldown: 5.5,
    },
    {
      name: 'Huyết Trảm', hint: 'Chém một đường dài theo hướng chuột, gây 29 sát thương.',
      act: 3, duration: .64, impact: .30, damage: 29, range: 77, arc: .42, kick: 125, cooldown: 7,
    },
    {
      name: 'Kết Liễu', hint: 'Hất tung và gây 36 sát thương, cộng 12 nếu mục tiêu còn tối đa 35% máu.',
      act: 4, duration: .82, impact: .35, damage: 36, range: 61, arc: .78, kick: 135,
      executeBonus: 12, cooldown: 12,
    },
  ],
  archer: [
    {
      name: 'Bắn Chuẩn', hint: 'Mũi tên chính xác, gây 24 sát thương.',
      act: 2, duration: .55, impact: .24, damage: 24, projectileRange: marksmanRange(610), kick: 0, cooldown: 4,
    },
    {
      name: 'Tản Tiễn', hint: 'Bắn ba mũi tên theo hình quạt, mỗi mũi gây 12 sát thương.',
      act: 3, duration: .58, impact: .24, damage: 12, projectileRange: marksmanRange(430), spread: .18, kick: 0, cooldown: 6,
    },
    {
      name: 'Tiễn Đẩy', hint: 'Bắn mũi tên đẩy lùi, gây 15 sát thương.',
      act: 3, duration: .57, impact: .21, damage: 15, projectileRange: marksmanRange(380), kick: 185, cooldown: 8,
    },
    {
      name: 'Xuyên Phong', hint: 'Bắn xuyên các đấu sĩ trên đường bay, gây 32 sát thương.',
      act: 4, duration: .82, impact: .38, damage: 32, projectileRange: marksmanRange(680), pierce: true, kick: 0, cooldown: 12,
    },
  ],
};

const heroClasses = {
  frontliner: { label: 'Frontliner', hp: 140, stamina: 3, speed: 140, skills: heroSkills.jungle, color: '#ffd685' },
  assassin: { label: 'Assassin', hp: 85, stamina: 4, speed: 165, skills: heroSkills.dark, color: '#f996b2' },
  marksman: {
    label: 'Marksman', hp: 75, stamina: 2, speed: 150, skills: heroSkills.archer, color: '#b9dd8f',
    basic: [
      { duration: .52, impact: .22, damage: 10, projectileRange: marksmanRange(500), kick: 0 },
      { duration: .56, impact: .24, damage: 12, projectileRange: marksmanRange(500), kick: 0 },
      { duration: .66, impact: .30, damage: 16, projectileRange: marksmanRange(500), kick: 0 },
    ],
  },
};
