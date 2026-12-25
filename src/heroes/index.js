const HERO_LIST = [jungleFrontHero, darkSlasherHero, penetratorHero];
const heroClasses = Object.fromEntries(HERO_LIST.map(h => [h.id, h]));
const heroSkills = {
  jungle: jungleFrontHero.skills,
  dark: darkSlasherHero.skills,
  archer: penetratorHero.skills,
};
