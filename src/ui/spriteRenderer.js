const SPRITE_VERSION = '20261226g';

function loadSprite(src) {
  const img = new Image();
  img.src = src + '?v=' + SPRITE_VERSION;
  return img;
}

const spriteFacingRows = [1, 1, 0, 1, 1, 1, 2, 1];
const walkDirectionRows = [6, 7, 0, 1, 2, 3, 4, 5];
const walkFootOffset = 113 / 128;

const heroSpriteRegistry = {};
const customSpriteImages = [];

for (const hero of HERO_LIST) {
  if (!hero.sprites) continue;
  const base = loadSprite(hero.sprites.base);
  const actions = {};
  customSpriteImages.push(base);
  for (const [actKey, path] of Object.entries(hero.sprites.actions || {})) {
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
  drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, pose, x, feetY, size);
}

function drawCustomHeroAction(ctx, heroClass, act, direction, frame, moving, x, feetY, size, stride = 0, walkBlend = 0) {
  const entry = heroSpriteRegistry[heroClass.id];
  if (!entry) return;
  const sheet = entry.actions[act];
  if (sheet) {
    if (act === 1) {
      const blend = Math.max(0, Math.min(1, walkBlend));
      const col = moving || blend > 0.15 ? Math.floor((stride % 1) * 8) : 0;
      const phase = (stride % 1) * Math.PI * 2;
      const stepBob = Math.abs(Math.sin(phase)) * 3.5 * blend;
      const stepTilt = Math.sin(phase) * 0.045 * blend;
      const stretch = Math.cos(phase * 2) * 0.032 * blend;
      drawWalkSheetFrame(ctx, sheet, direction, col, x, feetY - stepBob, size, 1 - stretch, 1 + stretch, stepTilt);
      return;
    }
    drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size);
    return;
  }
  if (act >= 2 && act <= 4 && frame >= 4 && frame <= 6) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, 2, x, feetY, size);
    return;
  }
  const walkSheet = entry.actions[1];
  if (walkSheet) {
    drawWalkSheetFrame(ctx, walkSheet, direction, act === 5 ? 2 : 0, x, feetY, size);
    return;
  }
  drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, act === 5 ? 1 : 0, x, feetY, size);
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
