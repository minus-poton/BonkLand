const HERO_LIST = [];
const heroClasses = {};
const heroSkills = {};
const HERO_ORDER = ['frontliner', 'assassin', 'marksman'];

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
