const SPRITE_VERSION = '20261229-balance-8';

function resolveAssetUrl(src) {
  if (!src) return '';
  if (/^(data:|blob:|https?:)/i.test(src)) return src;
  return src + (src.includes('?') ? '&' : '?') + 'v=' + (src.startsWith('assets/passives/') ? 'passives-7884c67' : SPRITE_VERSION);
}

const sourceArt = new URLSearchParams(location.search).has('sourceArt');
const spriteSources = new Map();
const optionalSpriteIcons = new WeakMap();

function fallbackSkillIcon(key) {
  const data = {'icon-root':['#','#9edb64'],'icon-stun':['!','#ffdb87'],'icon-poison':['P','#b5ff63'],'icon-bleed':['B','#ff5f78'],'icon-leaf':['L','#9edb64'],'icon-flask':['H','#7effb0']}[key] || ['◆','#f3ba60'];
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http:'+'/'+'/www.w3.org/2000/svg" width="64" height="64"><rect x="2" y="2" width="60" height="60" rx="12" fill="#183326" stroke="'+data[1]+'" stroke-width="4"/><text x="32" y="47" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="42" fill="'+data[1]+'">'+data[0]+'</text></svg>');
}

function loadSprite(src, owner = src.split('/')[1]) {
  const img = new Image();
  const original = resolveAssetUrl(src) + (/^heroes[/]druid[/](bear-|wolf-|transform-)[a-z0-9-]+[.](png|webp)$/.test(src) ? '&forms=4' : '') + (owner === 'druid' && /^heroes\/druid\/(idle|walk|atk[123]|skill[QE]|dodge|hit|airbone)\.png$/.test(src) ? '&jade=1' : '');
  const packed = !sourceArt && src.match(/^heroes\/(?:dark-slasher|penetrator)\/((?:da-kiem|penetrator)(?:-atk[123]|-walk|-hit|-knockup)?)\.png$/);
  const url = packed ? 'assets/ready/' + packed[1] + '.webp?v=1' : original;
  img.decoding = 'async';
  spriteSources.set(img, { owner, url, original });
  return img;
}

function skillImage(src) {
  const img = new Image();
  img.alt = '';
  img.fetchPriority = 'high';
  img.onerror = () => {
    img.onerror = () => {
      img.onerror = null;
      img.src = fallbackSkillIcon(src.split('/').pop().split('.')[0]);
    };
    img.src = src;
  };
  img.src = resolveAssetUrl(src);
  return img;
}

const spriteFacingRows = [1, 1, 0, 1, 1, 1, 2, 1];
const walkDirectionRows = [6, 7, 0, 1, 2, 3, 4, 5];
const walkFootOffset = 113 / 128;

const decodedSheets=new WeakMap()
let bitmapPixels=(navigator.deviceMemory<=4?8:20)*1024*1024
async function keepCombatSheet(img){
  if(!globalThis.createImageBitmap||decodedSheets.has(img))return
  const pixels=img.naturalWidth*img.naturalHeight
  if(!pixels||pixels>bitmapPixels)return
  bitmapPixels-=pixels
  try{
    decodedSheets.set(img,await createImageBitmap(img))
  }catch{
    bitmapPixels+=pixels
  }
}
const frameSources=new WeakMap()
const framePool=[]
let frameCursor=0,spriteTone="none"
function spriteFrame(sheet,x,y,w,h){
  let frames=frameSources.get(sheet)
  if(!frames){frames=new Map();frameSources.set(sheet,frames)}
  const key=[x,y,w,h,spriteTone].join(":")
  let slot=frames.get(key)
  if(slot)return slot.canvas
  if(framePool.length<256){
    const canvas=document.createElement('canvas')
    slot={canvas,ctx:canvas.getContext('2d',{willReadFrequently:true})}
    canvas.addEventListener("contextrestored",()=>slot.frames?.delete(slot.key))
    framePool.push(slot)
  }else{
    slot=framePool[frameCursor++%framePool.length]
    slot.frames.delete(slot.key)
  }
  const {ctx,canvas}=slot
  if(canvas.width!==Math.ceil(w))canvas.width=Math.ceil(w)
  if(canvas.height!==Math.ceil(h))canvas.height=Math.ceil(h)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.filter=spriteTone
  ctx.drawImage(decodedSheets.get(sheet)||sheet,x,y,w,h,0,0,canvas.width,canvas.height)
  ctx.filter="none"
  slot.frames=frames;slot.key=key;frames.set(key,slot)
  return canvas
}
const heroSpriteRegistry = {};
const customSpriteImages = [];

const druidArt = {};
for (const key of ['transform-bear', 'transform-wolf', 'icon-root', 'icon-stun', 'icon-poison', 'icon-bleed', 'icon-leaf', 'icon-flask', 'icon-skill1', 'icon-skill2', 'icon-bear-skill1']) {
  const image = loadSprite('heroes/druid/' + key + (key.startsWith('transform') ? '.webp' : '.png'));
  druidArt[key] = image;
  if(key.startsWith('icon-'))optionalSpriteIcons.set(image,key);
  customSpriteImages.push(image);
}

for (const hero of [...HERO_LIST, ...Object.values(druidHero.forms)]) {
  if (!hero.sprites) continue;
  const base = hero.sprites.base ? loadSprite(hero.sprites.base, hero.id) : null;
  const actions = {};
  if (base) customSpriteImages.push(base);
  for (const [actKey, path] of Object.entries(hero.sprites.actions || {})) {
    if (!path) continue;
    const img = loadSprite(path, hero.id);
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

function drawCustomHeroFrame(ctx, heroClass, direction, pose, x, feetY, size, scaleX = 1, scaleY = 1, tilt = 0) {
  if(heroClass===windHero)return windArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===jackpotHero)return jackpot.portrait(ctx,direction,x,feetY,size)
  if(heroClass===pirateHero)return pirateArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===swordHero)return swordArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===ninjaHero)return ninjaArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===lancerHero)return lancerArt.portrait(ctx,direction,x,feetY,size)
  const entry = heroSpriteRegistry[heroClass.id];
  if (!entry) return;
  if (entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, pose, x, feetY, size, scaleX, scaleY, tilt);
    return;
  }
  const fallback = entry.actions[0] || entry.actions[1];
  if (fallback) drawWalkSheetFrame(ctx, fallback, direction, 0, x, feetY, size, scaleX, scaleY, tilt);
}

function drawCustomHeroAction(ctx, heroClass, act, direction, frame, moving, x, feetY, size, stride = 0, walkBlend = 0, anim = null) {
  if(heroClass===windHero)return windArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===jackpotHero)return jackpot.portrait(ctx,direction,x,feetY,size)
  if(heroClass===pirateHero)return pirateArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===swordHero)return swordArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===ninjaHero)return ninjaArt.portrait(ctx,direction,x,feetY,size)
  if(heroClass===lancerHero)return lancerArt.portrait(ctx,direction,x,feetY,size)
  const entry = heroSpriteRegistry[heroClass.id];
  if (!entry) return;
  const asx = anim?.sx ?? 1;
  const asy = anim?.sy ?? 1;
  const atilt = anim?.tilt ?? 0;
  const sheet = entry.actions[act];
  if (act === 1) {
    const blend = Math.max(0, Math.min(1, walkBlend));
    const idleSheet = entry.actions[0];
    if (!moving && blend <= 0.15 && idleSheet) {
      drawWalkSheetFrame(ctx, idleSheet, direction, frame, x, feetY, size, asx, asy, atilt);
      return;
    }
    if (sheet) {
      const col = moving || blend > 0.15 ? Math.floor((stride % 1) * 8) : 0;
      const phase = (stride % 1) * Math.PI * 2;
      const stepBob = Math.abs(Math.sin(phase)) * 4.2 * blend;
      const stepTilt = Math.sin(phase) * 0.052 * blend;
      const stretch = Math.cos(phase * 2) * 0.036 * blend;
      let bsx = 1 - stretch;
      let bsy = 1 + stretch;
      let btilt = stepTilt;
      if (!moving && blend <= 0.15 && !idleSheet) {
        const bp = anim?.breathPhase ?? 0;
        bsx *= 1 - Math.sin(bp) * 0.024;
        bsy *= 1 + Math.sin(bp) * 0.030;
        btilt += Math.sin(bp * 0.5) * 0.016;
      }
      drawWalkSheetFrame(ctx, sheet, direction, col, x, feetY - stepBob, size, bsx * asx, bsy * asy, btilt + atilt);
      return;
    }
  }
  if (sheet) {
    drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size, asx, asy, atilt);
    return;
  }
  if (act >= 2 && act <= 4 && frame >= 4 && frame <= 6 && entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, 2, x, feetY, size, asx, asy, atilt);
    return;
  }
  const walkSheet = entry.actions[1];
  if (walkSheet) {
    drawWalkSheetFrame(ctx, walkSheet, direction, act === 5 ? 2 : 0, x, feetY, size, asx, asy, atilt);
    return;
  }
  if (entry.actions[0]) {
    drawWalkSheetFrame(ctx, entry.actions[0], direction, 0, x, feetY, size, asx, asy, atilt);
    return;
  }
  if (entry.base) {
    drawDirectionalFrame(ctx, entry.base, entry.footOffsets, direction, act === 5 ? 1 : 0, x, feetY, size, asx, asy, atilt);
  }
}

function drawWalkSheetFrame(ctx, sheet, direction, frame, x, feetY, size, scaleX = 1, scaleY = 1, tilt = 0) {
  if (!sheet.naturalWidth) return;
  const cell = sheet.naturalWidth / 8;
  const row = walkDirectionRows[direction];
  const col = ((frame % 8) + 8) % 8;
  ctx.save();
  ctx.translate(x, feetY);
  if (tilt) ctx.rotate(tilt);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    spriteFrame(sheet,col*cell,row*cell,cell,cell),
    -size / 2,
    -size * walkFootOffset,
    size,
    size
  );
  ctx.restore();
}

function drawDirectionalFrame(ctx, sheet, offsets, direction, pose, x, feetY, size, scaleX = 1, scaleY = 1, tilt = 0) {
  const cell = sheet.naturalWidth / 3;
  const row = spriteFacingRows[direction];
  const footOffset = offsets[row][pose] / cell;
  ctx.save();
  ctx.translate(x, feetY);
  if (tilt) ctx.rotate(tilt);
  ctx.scale((direction >= 3 && direction <= 5 ? -1 : 1) * scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(spriteFrame(sheet,pose*cell,row*cell,cell,cell),
    -size / 2, -size * footOffset, size, size);
  ctx.restore();
}
