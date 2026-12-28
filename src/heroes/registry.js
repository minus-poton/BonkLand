const HERO_LIST = [];
const heroClasses = {};
const heroSkills = {};
const HERO_ORDER = ['frontliner', 'assassin', 'marksman'];

const CLASS_MELEE_RANGE = Object.freeze([48, 50, 46]);
const CLASS_BASE_STATS = Object.freeze({
  frontliner: Object.freeze({ hp: 130, hpPerLevel: .085, dmgPerLevel: .045, stamina: 3, speed: 140, combo: Object.freeze([16, 20, 26]), meleeRange: CLASS_MELEE_RANGE }),
  assassin: Object.freeze({ hp: 95, hpPerLevel: .07, dmgPerLevel: .055, stamina: 4, speed: 165, combo: Object.freeze([19, 24, 32]), meleeRange: CLASS_MELEE_RANGE }),
  marksman: Object.freeze({ hp: 80, hpPerLevel: .065, dmgPerLevel: .06, stamina: 2, speed: 150, combo: Object.freeze([13, 15, 20]), projectileRange: 280 }),
});

function classStats(id, moves, overrides = {}) {
  const { combo, meleeRange, projectileRange, ...stats } = { ...CLASS_BASE_STATS[id], ...overrides };
  return {
    ...stats,
    basic: moves.map((move, i) => ({
      ...move,
      damage: combo[i],
      ...(meleeRange == null ? {} : { range: move.range ?? meleeRange[i] }),
      ...(projectileRange == null ? {} : { projectileRange: move.projectileRange ?? projectileRange }),
    })),
  };
}


function registerHero(hero) {
  if (!hero || !hero.id || heroClasses[hero.id]) return hero;
  HERO_LIST.push(hero);
  heroClasses[hero.id] = hero;
  heroSkills[hero.id] = hero.skills;
  if (hero.legacySkillKey) heroSkills[hero.legacySkillKey] = hero.skills;
  HERO_LIST.sort((a, b) => {
    const ia = HERO_ORDER.indexOf(a.id);
    const ib = HERO_ORDER.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return (a.order ?? 999) - (b.order ?? 999);
  });
  return hero;
}

const skillHotkeys = ['Q', 'E'];
