function loadSprite(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const hunterSheet = loadSprite('assets/da-kiem.png');
const archerSheet = loadSprite('assets/penetrator.png');

const hunterActionSheets = {
  1: loadSprite('assets/da-kiem-walk.png'),
  2: loadSprite('assets/da-kiem-atk1.png'),
  3: loadSprite('assets/da-kiem-atk2.png'),
  4: loadSprite('assets/da-kiem-atk3.png'),
  6: loadSprite('assets/da-kiem-hit.png'),
  7: loadSprite('assets/da-kiem-knockup.png'),
};

const archerActionSheets = {
  1: loadSprite('assets/penetrator-walk.png'),
  2: loadSprite('assets/penetrator-atk1.png'),
  3: loadSprite('assets/penetrator-atk2.png'),
  4: loadSprite('assets/penetrator-atk3.png'),
};

const customSpriteImages = [
  hunterSheet,
  archerSheet,
  ...Object.values(hunterActionSheets),
  ...Object.values(archerActionSheets),
];

const spriteFacingRows = [1, 1, 0, 1, 1, 1, 2, 1];
const walkDirectionRows = [6, 7, 0, 1, 2, 3, 4, 5];
const walkFootOffset = 113 / 128;

const hunterFootOffsets = [
  [386, 394, 392],
  [371, 375, 368],
  [365, 368, 366],
];
const archerFootOffsets = [
  [391, 393, 391],
  [372, 377, 371],
  [369, 371, 370],
];

function drawHunterAction(ctx, act, direction, frame, moving, x, feetY, size) {
  drawHeroAction(ctx, hunterActionSheets, drawHunterFrame, act, direction, frame, moving, x, feetY, size);
}

function drawArcherAction(ctx, act, direction, frame, moving, x, feetY, size) {
  drawHeroAction(ctx, archerActionSheets, drawArcherFrame, act, direction, frame, moving, x, feetY, size);
}

function drawHeroAction(ctx, actionSheets, fallbackDraw, act, direction, frame, moving, x, feetY, size) {
  const sheet = actionSheets[act];
  if (sheet) {
    const col = act === 1 && !moving ? 0 : frame;
    drawWalkSheetFrame(ctx, sheet, direction, col, x, feetY, size);
    return;
  }
  if (act >= 2 && act <= 4 && frame >= 4 && frame <= 6) {
    fallbackDraw(ctx, direction, 2, x, feetY, size);
    return;
  }
  const walkSheet = actionSheets[1];
  if (walkSheet) {
    drawWalkSheetFrame(ctx, walkSheet, direction, act === 5 ? 2 : 0, x, feetY, size);
    return;
  }
  fallbackDraw(ctx, direction, act === 5 ? 1 : 0, x, feetY, size);
}

function drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size) {
  const cell = sheet.naturalWidth / 8;
  const row = walkDirectionRows[direction];
  const col = ((frame % 8) + 8) % 8;
  ctx.save();
  ctx.translate(x, feetY);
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

function drawHunterFrame(ctx, direction, pose, x, feetY, size) {
  drawDirectionalFrame(ctx, hunterSheet, hunterFootOffsets, direction, pose, x, feetY, size);
}

function drawArcherFrame(ctx, direction, pose, x, feetY, size) {
  drawDirectionalFrame(ctx, archerSheet, archerFootOffsets, direction, pose, x, feetY, size);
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
