from pathlib import Path
from PIL import Image
import base64, hashlib, io, json, re, math
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'online/tools'
rows=[
 ('frontliner','heroes/jungle-front/combo/Idle.webp',160,24),
 ('assassin','assets/ready/da-kiem.webp',418,1),
 ('marksman','assets/ready/penetrator.webp',418,1),
 ('druid','heroes/druid/idle.png',128,8),
 ('jackpot','heroes/jackpot/idle.webp',128,24),
 ('lancer','heroes/lancer/idle.png',128,8),
 ('ninja','heroes/ninja/idle.webp',160,1),
 ('pirate','heroes/pirate/idle.webp',128,24),
 ('poker-man','heroes/poker-man/motion/Idle.webp',83,24),
 ('swordsman','heroes/swordsman/idle.webp',192,12),
 ('windwalker','heroes/windwalker/0.webp',128,1),
]
sha=lambda b:hashlib.sha256(b).hexdigest()
def source(path):
 raw=path.read_bytes()
 if path.suffix=='.js':
  raw=re.search(rb'base64,([^"]+)"',raw).group(1)
  raw=base64.b64decode(raw)
 return Image.open(io.BytesIO(raw)).convert('RGBA')
atlas=Image.new('RGBA',(512,384));manifest={'version':1,'cell':128,'heroes':{},'sources':{}}
for j,(hero,rel,c,count) in enumerate(rows):
 p=ROOT/rel;im=source(p);ch=86 if hero=='poker-man' else c;assert im.width>=c*count and im.height>=ch,(hero,im.size)
 bounds=[]
 for fr in range(count):
  a=im.crop((fr*c,0,(fr+1)*c,ch)).getchannel('A').point(lambda n:255 if n>=24 else 0).getbbox()
  assert a,hero;bounds.append(a)
 l=max(0,min(x[0] for x in bounds)-2);t=max(0,min(x[1] for x in bounds)-2)
 r=min(c,max(x[2] for x in bounds)+2);b=min(ch,max(x[3] for x in bounds)+2)
 w,h=r-l,b-t;k=min(128*.82/w,128*.82/h)
 rw=math.floor(w*k+.5);rh=math.floor(h*k+.5)
 frame=im.crop((l,t,r,b)).resize((rw,rh),Image.Resampling.NEAREST)
 ax=(j%4)*128;ay=(j//4)*128
 atlas.paste(frame,(ax+64-math.floor(rw/2+.5),ay+math.floor(128*.91+.5)-rh))
 manifest['heroes'][hero]={'x':ax,'y':ay,'size':128}
 manifest['sources'][rel]=sha(p.read_bytes())
atlas.save(OUT/'portrait-atlas.png',optimize=True)
manifest['atlasSha256']=sha((OUT/'portrait-atlas.png').read_bytes())
(OUT/'portrait-atlas-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'heroes':len(rows),'bytes':(OUT/'portrait-atlas.png').stat().st_size,'atlasSha256':manifest['atlasSha256']}))
