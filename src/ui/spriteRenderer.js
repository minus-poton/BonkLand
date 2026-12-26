const SPRITE_VERSION = '20261226p';

function resolveAssetUrl(src) {
  if (!src) return '';
  if (/^(data:|blob:|https?:)/i.test(src)) return src;
  return src + (src.includes('?') ? '&' : '?') + 'v=' + SPRITE_VERSION;
}

function loadSprite(src) {
  const img = new Image();
  img.src = resolveAssetUrl(src);
  return img;
}

const spriteFacingRows = [1, 1, 0, 1, 1, 1, 2, 1];
const walkDirectionRows = [6, 7, 0, 1, 2, 3, 4, 5];
const walkFootOffset = 113 / 128;

const heroSpriteRegistry = {};
const customSpriteImages = [];

const druidArt = {}
for(const key of ['transform-bear','transform-wolf','icon-root','icon-stun','icon-poison','icon-bleed','icon-leaf','icon-flask','icon-skill1','icon-skill2','icon-bear-skill1']){
 const image=loadSprite('heroes/druid/'+key+(key.startsWith('transform')?'.webp':'.png'))
 druidArt[key]=image
 customSpriteImages.push(image)
}
for (const hero of [...HERO_LIST,...Object.values(druidHero.forms)]) {
  if (!hero.sprites) continue;
  const base = hero.sprites.base ? loadSprite(hero.sprites.base) : null;
  const actions = {};
  if (base) customSpriteImages.push(base);
  for (const [actKey, path] of Object.entries(hero.sprites.actions || {})) {
    if (!path) continue;
    const img = loadSprite(path);
    actions[actKey] = img;
    customSpriteImages.push(img);
  }
  heroSpriteRegistry[hero.id] = {
    base,
    footOffsets: hero.sprites.footOffsets,
    actions,
  };
}

function hasCustomSprites(heroClass) {
  return Boolean(heroClass && heroSpriteRegistry[heroClass.id]);
}

function drawCustomHeroFrame(ctx, heroClass, direction, pose, x, feetY, size) {
  const entry = heroSpriteRegistry[heroClass.id];
  if (!entry) return;
  if (entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, pose, x, feetY, size);
    return;
  }
  const fallback = entry.actions[0] || entry.actions[1];
  if (fallback) drawWalkSheetFrame(ctx, fallback, direction, 0, x, feetY, size);
}

function drawCustomHeroAction(ctx, heroClass, act, direction, frame, moving, x, feetY, size, stride = 0, walkBlend = 0) {
  const entry = heroSpriteRegistry[heroClass.id];
  if (!entry) return;
  const sheet = entry.actions[act];
  if (act === 1) {
    const blend = Math.max(0, Math.min(1, walkBlend));
    const idleSheet = entry.actions[0];
    if (!moving && blend <= 0.15 && idleSheet) {
      drawWalkSheetFrame(ctx, idleSheet, direction, frame, x, feetY, size);
      return;
    }
    if (sheet) {
      const col = moving || blend > 0.15 ? Math.floor((stride % 1) * 8) : 0;
      const phase = (stride % 1) * Math.PI * 2;
      const stepBob = Math.abs(Math.sin(phase)) * 3.5 * blend;
      const stepTilt = Math.sin(phase) * 0.045 * blend;
      const stretch = Math.cos(phase * 2) * 0.032 * blend;
      drawWalkSheetFrame(ctx, sheet, direction, col, x, feetY - stepBob, size, 1 - stretch, 1 + stretch, stepTilt);
      return;
    }
  }
  if (sheet) {
    drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size);
    return;
  }
  if (act >= 2 && act <= 4 && frame >= 4 && frame <= 6 && entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, 2, x, feetY, size);
    return;
  }
  const walkSheet = entry.actions[1];
  if (walkSheet) {
    drawWalkSheetFrame(ctx, walkSheet, direction, act === 5 ? 2 : 0, x, feetY, size);
    return;
  }
  if (entry.actions[0]) {
    drawWalkSheetFrame(ctx, entry.actions[0], direction, 0, x, feetY, size);
    return;
  }
  if (entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, act === 5 ? 1 : 0, x, feetY, size);
  }
}

function drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size, scaleX = 1, scaleY = 1, tilt = 0) {
  const cell = sheet.naturalWidth / 8;
  const row = walkDirectionRows[direction];
  const col = ((frame % 8) + 8) % 8;
  ctx.save();
  ctx.translate(x, feetY);
  if (tilt) ctx.rotate(tilt);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    sheet,
    col * cell,
    row * cell,
    cell,
    cell,
    -size / 2,
    -size * walkFootOffset,
    size,
    size
  );
  ctx.restore();
}

function drawDirectionalFrame(ctx, sheet, offsets, direction, pose, x, feetY, size) {
  const cell = sheet.naturalWidth / 3;
  const row = spriteFacingRows[direction];
  const footOffset = offsets[row][pose] / cell;
  ctx.save();
  ctx.translate(x, feetY);
  if (direction >= 3 && direction <= 5) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, pose * cell, row * cell, cell, cell,
    -size / 2, -size * footOffset, size, size);
  ctx.restore();
}
