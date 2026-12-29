const ninjaArt=(()=>{
 const imgs={idle:heroSpriteRegistry.ninja.actions[0],run:heroSpriteRegistry.ninja.actions[1]}
 for(const key of ['Q','Q3','E','Dash','Air','Hit','atk1','atk2','atk3']){
  imgs[key]=loadSprite('heroes/ninja/'+key+'.webp')
  customSpriteImages.push(imgs[key])
 }
 const buffers=new Map()
 function sound(q,key){
  if(!sfxReady()||q!==p&&(!inView(q,100)||!visible(q,p)))return
  if(!buffers.has(key))buffers.set(key,fetch('heroes/ninja/'+key+'.wav').then(r=>r.arrayBuffer()).then(b=>sfxCtx.decodeAudioData(b)).catch(()=>null))
  const token=q.contacts
  buffers.get(key).then(buf=>{
   if(!buf||!sfxReady()||token!==q.contacts)return
   const src=sfxCtx.createBufferSource(),gain=sfxCtx.createGain()
   src.buffer=buf
   gain.gain.value=q===p?.56:.19
   src.connect(gain).connect(sfxMaster)
   src.start()
  })
 }
 const pi=Math.PI,{sin,cos}=Math,x=0,y=0,walking=false
 const spec={Q:{half:50,reach:250,width:44,range:100},E:{half:72.5,range:140}}
 let g,reduced,t
const points={"Q":[[{"tip":[111,166],"forward":[109,142]},{"tip":[103,157],"forward":[106,139]},{"tip":[85,136],"forward":[101,132]},{"tip":[60,96],"forward":[92,120]},{"tip":[69,70],"forward":[92,110]},{"tip":[65,74],"forward":[91,112]},{"tip":[68,106],"forward":[100,123]},{"tip":[126,156],"forward":[124,143]},{"tip":[190,164],"forward":[149,147]},{"tip":[202,151],"forward":[159,146]},{"tip":[197,145],"forward":[157,145]},{"tip":[197,145],"forward":[151,143]},{"tip":[177,157],"forward":[137,143]},{"tip":[140,171],"forward":[121,146]},{"tip":[109,172],"forward":[110,144]},{"tip":[111,166],"forward":[109,142]}],[{"tip":[162,164],"forward":[129,144]},{"tip":[157,156],"forward":[127,142]},{"tip":[140,140],"forward":[121,136]},{"tip":[95,108],"forward":[107,127]},{"tip":[81,83],"forward":[101,118]},{"tip":[87,87],"forward":[109,119]},{"tip":[123,114],"forward":[130,126]},{"tip":[192,149],"forward":[158,139]},{"tip":[211,146],"forward":[169,139]},{"tip":[184,135],"forward":[165,138]},{"tip":[174,131],"forward":[161,138]},{"tip":[188,129],"forward":[160,137]},{"tip":[198,143],"forward":[154,139]},{"tip":[185,163],"forward":[144,145]},{"tip":[162,170],"forward":[132,146]},{"tip":[162,164],"forward":[129,144]}],[{"tip":[193,152],"forward":[148,141]},{"tip":[194,145],"forward":[148,139]},{"tip":[188,131],"forward":[146,135]},{"tip":[149,110],"forward":[135,129]},{"tip":[120,90],"forward":[127,121]},{"tip":[133,91],"forward":[137,120]},{"tip":[181,108],"forward":[158,122]},{"tip":[220,130],"forward":[174,130]},{"tip":[184,129],"forward":[165,130]},{"tip":[133,128],"forward":[149,131]},{"tip":[124,126],"forward":[145,131]},{"tip":[144,120],"forward":[149,130]},{"tip":[178,128],"forward":[156,132]},{"tip":[197,147],"forward":[158,139]},{"tip":[195,158],"forward":[151,143]},{"tip":[193,152],"forward":[148,141]}],[{"tip":[186,137],"forward":[156,135]},{"tip":[192,129],"forward":[157,133]},{"tip":[201,115],"forward":[160,129]},{"tip":[191,99],"forward":[158,124]},{"tip":[164,87],"forward":[153,118]},{"tip":[176,85],"forward":[161,115]},{"tip":[208,92],"forward":[169,114]},{"tip":[195,110],"forward":[164,120]},{"tip":[124,123],"forward":[139,124]},{"tip":[80,133],"forward":[120,129]},{"tip":[76,132],"forward":[120,130]},{"tip":[90,122],"forward":[127,127]},{"tip":[128,122],"forward":[142,127]},{"tip":[168,134],"forward":[154,132]},{"tip":[189,143],"forward":[157,136]},{"tip":[186,137],"forward":[156,135]}],[{"tip":[145,127],"forward":[147,130]},{"tip":[153,118],"forward":[150,127]},{"tip":[171,101],"forward":[155,122]},{"tip":[196,83],"forward":[164,116]},{"tip":[187,75],"forward":[164,111]},{"tip":[191,71],"forward":[165,106]},{"tip":[188,75],"forward":[156,105]},{"tip":[130,102],"forward":[133,115]},{"tip":[66,131],"forward":[107,125]},{"tip":[54,148],"forward":[97,134]},{"tip":[59,147],"forward":[99,135]},{"tip":[59,135],"forward":[105,130]},{"tip":[79,128],"forward":[119,126]},{"tip":[116,130],"forward":[135,128]},{"tip":[147,133],"forward":[146,131]},{"tip":[145,127],"forward":[147,130]}],[{"tip":[94,130],"forward":[127,127]},{"tip":[99,118],"forward":[129,124]},{"tip":[116,97],"forward":[135,117]},{"tip":[161,71],"forward":[149,109]},{"tip":[175,62],"forward":[155,103]},{"tip":[169,58],"forward":[147,99]},{"tip":[133,67],"forward":[126,102]},{"tip":[64,109],"forward":[98,118]},{"tip":[45,148],"forward":[87,133]},{"tip":[72,164],"forward":[91,142]},{"tip":[82,161],"forward":[95,143]},{"tip":[68,151],"forward":[96,137]},{"tip":[58,142],"forward":[102,131]},{"tip":[71,139],"forward":[112,129]},{"tip":[94,134],"forward":[124,129]},{"tip":[94,130],"forward":[127,127]}],[{"tip":[63,141],"forward":[108,130]},{"tip":[62,130],"forward":[108,126]},{"tip":[68,105],"forward":[110,119]},{"tip":[107,70],"forward":[121,107]},{"tip":[136,55],"forward":[129,100]},{"tip":[123,54],"forward":[119,98]},{"tip":[75,73],"forward":[98,106]},{"tip":[36,128],"forward":[82,127]},{"tip":[72,165],"forward":[91,142]},{"tip":[123,171],"forward":[107,149]},{"tip":[132,167],"forward":[111,149]},{"tip":[112,160],"forward":[107,144]},{"tip":[78,157],"forward":[100,138]},{"tip":[59,154],"forward":[98,134]},{"tip":[61,147],"forward":[105,132]},{"tip":[63,141],"forward":[108,130]}],[{"tip":[70,156],"forward":[100,136]},{"tip":[64,146],"forward":[99,132]},{"tip":[55,122],"forward":[96,125]},{"tip":[65,80],"forward":[98,112]},{"tip":[92,59],"forward":[103,103]},{"tip":[80,61],"forward":[95,103]},{"tip":[48,89],"forward":[87,115]},{"tip":[61,148],"forward":[92,138]},{"tip":[132,172],"forward":[117,148]},{"tip":[176,166],"forward":[136,151]},{"tip":[180,160],"forward":[136,150]},{"tip":[166,158],"forward":[129,146]},{"tip":[128,163],"forward":[114,143]},{"tip":[88,168],"forward":[102,141]},{"tip":[67,162],"forward":[99,139]},{"tip":[70,156],"forward":[100,136]}]],"E":[[{"tip":[111,166],"forward":[109,142]},{"tip":[91,167],"forward":[104,140]},{"tip":[70,162],"forward":[98,137]},{"tip":[52,150],"forward":[91,130]},{"tip":[44,136],"forward":[88,123]},{"tip":[44,128],"forward":[88,121]},{"tip":[44,126],"forward":[88,121]},{"tip":[43,128],"forward":[89,123]},{"tip":[57,137],"forward":[97,128]},{"tip":[87,149],"forward":[109,136]},{"tip":[128,156],"forward":[124,142]},{"tip":[170,156],"forward":[141,145]},{"tip":[195,151],"forward":[151,145]},{"tip":[205,146],"forward":[159,145]},{"tip":[202,143],"forward":[159,145]},{"tip":[198,143],"forward":[157,145]},{"tip":[196,146],"forward":[151,144]},{"tip":[181,152],"forward":[138,143]},{"tip":[148,162],"forward":[122,144]},{"tip":[120,165],"forward":[112,143]},{"tip":[111,166],"forward":[109,142]}],[{"tip":[162,164],"forward":[129,144]},{"tip":[145,169],"forward":[124,144]},{"tip":[120,170],"forward":[117,142]},{"tip":[90,164],"forward":[107,137]},{"tip":[70,153],"forward":[100,131]},{"tip":[64,146],"forward":[100,129]},{"tip":[66,144],"forward":[104,129]},{"tip":[80,145],"forward":[111,130]},{"tip":[113,148],"forward":[126,132]},{"tip":[156,151],"forward":[144,136]},{"tip":[193,149],"forward":[158,139]},{"tip":[213,140],"forward":[168,138]},{"tip":[212,133],"forward":[170,137]},{"tip":[199,128],"forward":[168,136]},{"tip":[183,127],"forward":[164,136]},{"tip":[175,129],"forward":[161,137]},{"tip":[186,131],"forward":[159,137]},{"tip":[195,138],"forward":[154,138]},{"tip":[190,152],"forward":[145,143]},{"tip":[170,161],"forward":[133,145]},{"tip":[162,164],"forward":[129,144]}],[{"tip":[193,152],"forward":[148,141]},{"tip":[188,160],"forward":[147,142]},{"tip":[175,165],"forward":[143,141]},{"tip":[151,166],"forward":[135,139]},{"tip":[131,160],"forward":[129,134]},{"tip":[121,155],"forward":[129,132]},{"tip":[124,152],"forward":[133,131]},{"tip":[145,148],"forward":[143,130]},{"tip":[178,144],"forward":[156,129]},{"tip":[209,137],"forward":[169,129]},{"tip":[220,129],"forward":[174,130]},{"tip":[207,120],"forward":[171,128]},{"tip":[180,116],"forward":[164,127]},{"tip":[152,117],"forward":[154,128]},{"tip":[132,120],"forward":[148,130]},{"tip":[124,123],"forward":[146,131]},{"tip":[141,122],"forward":[149,130]},{"tip":[170,124],"forward":[155,132]},{"tip":[195,136],"forward":[158,137]},{"tip":[196,148],"forward":[152,141]},{"tip":[193,152],"forward":[148,141]}],[{"tip":[186,137],"forward":[156,135]},{"tip":[197,144],"forward":[158,136]},{"tip":[202,150],"forward":[160,135]},{"tip":[199,154],"forward":[159,134]},{"tip":[189,152],"forward":[157,131]},{"tip":[182,149],"forward":[157,129]},{"tip":[185,145],"forward":[160,126]},{"tip":[200,138],"forward":[166,124]},{"tip":[214,127],"forward":[170,120]},{"tip":[214,117],"forward":[170,119]},{"tip":[194,110],"forward":[164,120]},{"tip":[154,107],"forward":[149,120]},{"tip":[117,111],"forward":[137,122]},{"tip":[90,118],"forward":[124,125]},{"tip":[78,126],"forward":[120,128]},{"tip":[76,130],"forward":[120,130]},{"tip":[89,125],"forward":[127,128]},{"tip":[120,120],"forward":[140,127]},{"tip":[162,124],"forward":[154,130]},{"tip":[182,133],"forward":[156,135]},{"tip":[186,137],"forward":[156,135]}],[{"tip":[145,127],"forward":[147,130]},{"tip":[165,131],"forward":[152,129]},{"tip":[186,134],"forward":[158,128]},{"tip":[204,136],"forward":[165,126]},{"tip":[212,134],"forward":[168,122]},{"tip":[212,132],"forward":[168,120]},{"tip":[212,128],"forward":[168,117]},{"tip":[213,119],"forward":[167,114]},{"tip":[199,108],"forward":[159,111]},{"tip":[169,101],"forward":[147,112]},{"tip":[128,102],"forward":[133,115]},{"tip":[86,109],"forward":[115,119]},{"tip":[61,120],"forward":[105,124]},{"tip":[51,132],"forward":[97,130]},{"tip":[54,141],"forward":[97,133]},{"tip":[58,145],"forward":[99,134]},{"tip":[60,138],"forward":[105,131]},{"tip":[75,128],"forward":[118,126]},{"tip":[108,122],"forward":[134,126]},{"tip":[136,125],"forward":[144,129]},{"tip":[145,127],"forward":[147,130]}],[{"tip":[94,130],"forward":[127,127]},{"tip":[111,129],"forward":[132,126]},{"tip":[136,126],"forward":[139,123]},{"tip":[166,122],"forward":[149,119]},{"tip":[186,117],"forward":[156,114]},{"tip":[192,114],"forward":[156,112]},{"tip":[190,110],"forward":[152,110]},{"tip":[176,102],"forward":[145,107]},{"tip":[143,97],"forward":[130,107]},{"tip":[100,100],"forward":[112,111]},{"tip":[63,110],"forward":[98,118]},{"tip":[43,125],"forward":[88,126]},{"tip":[44,139],"forward":[86,132]},{"tip":[57,150],"forward":[88,138]},{"tip":[73,157],"forward":[92,141]},{"tip":[81,159],"forward":[95,142]},{"tip":[70,154],"forward":[97,138]},{"tip":[61,142],"forward":[102,131]},{"tip":[66,132],"forward":[111,127]},{"tip":[86,129],"forward":[123,128]},{"tip":[94,130],"forward":[127,127]}],[{"tip":[63,141],"forward":[108,130]},{"tip":[68,138],"forward":[109,128]},{"tip":[81,131],"forward":[113,123]},{"tip":[105,121],"forward":[121,117]},{"tip":[125,110],"forward":[127,110]},{"tip":[135,106],"forward":[127,109]},{"tip":[132,102],"forward":[123,107]},{"tip":[111,99],"forward":[113,107]},{"tip":[78,101],"forward":[100,111]},{"tip":[47,113],"forward":[87,118]},{"tip":[36,129],"forward":[82,127]},{"tip":[49,145],"forward":[85,136]},{"tip":[76,155],"forward":[92,141]},{"tip":[104,162],"forward":[102,147]},{"tip":[124,164],"forward":[108,148]},{"tip":[132,165],"forward":[110,148]},{"tip":[115,162],"forward":[107,144]},{"tip":[86,155],"forward":[101,137]},{"tip":[61,148],"forward":[98,133]},{"tip":[60,143],"forward":[104,131]},{"tip":[63,141],"forward":[108,130]}],[{"tip":[70,156],"forward":[100,136]},{"tip":[59,154],"forward":[98,134]},{"tip":[54,146],"forward":[96,129]},{"tip":[57,132],"forward":[97,122]},{"tip":[67,118],"forward":[99,114]},{"tip":[74,111],"forward":[99,112]},{"tip":[71,109],"forward":[96,112]},{"tip":[56,109],"forward":[90,113]},{"tip":[42,118],"forward":[86,119]},{"tip":[42,134],"forward":[86,129]},{"tip":[62,148],"forward":[92,137]},{"tip":[102,158],"forward":[107,144]},{"tip":[139,160],"forward":[119,147]},{"tip":[166,160],"forward":[132,149]},{"tip":[178,158],"forward":[136,150]},{"tip":[180,158],"forward":[136,149]},{"tip":[167,159],"forward":[129,147]},{"tip":[136,160],"forward":[116,142]},{"tip":[94,160],"forward":[102,140]},{"tip":[74,158],"forward":[100,138]},{"tip":[70,156],"forward":[100,136]}]],"Q3":[[{"tip":[69,70],"forward":[92,110]},{"tip":[78,67],"forward":[94,108]},{"tip":[95,62],"forward":[99,105]},{"tip":[103,58],"forward":[103,102]},{"tip":[107,57],"forward":[107,101]},{"tip":[112,76],"forward":[112,110]},{"tip":[120,129],"forward":[119,132]},{"tip":[124,180],"forward":[124,152]},{"tip":[125,191],"forward":[124,158]},{"tip":[124,190],"forward":[123,157]},{"tip":[123,189],"forward":[122,157]},{"tip":[121,184],"forward":[120,154]},{"tip":[119,178],"forward":[117,151]},{"tip":[116,173],"forward":[114,147]},{"tip":[113,168],"forward":[111,143]},{"tip":[111,166],"forward":[109,142]}],[{"tip":[81,83],"forward":[101,118]},{"tip":[99,77],"forward":[109,115]},{"tip":[119,67],"forward":[119,110]},{"tip":[125,62],"forward":[124,106]},{"tip":[130,59],"forward":[130,104]},{"tip":[156,75],"forward":[142,111]},{"tip":[186,123],"forward":[156,130]},{"tip":[188,173],"forward":[157,149]},{"tip":[185,184],"forward":[155,155]},{"tip":[183,184],"forward":[153,155]},{"tip":[181,183],"forward":[152,155]},{"tip":[178,179],"forward":[148,153]},{"tip":[174,174],"forward":[143,150]},{"tip":[169,170],"forward":[137,148]},{"tip":[164,165],"forward":[131,145]},{"tip":[162,164],"forward":[129,144]}],[{"tip":[120,90],"forward":[127,121]},{"tip":[136,80],"forward":[135,116]},{"tip":[148,66],"forward":[144,109]},{"tip":[149,60],"forward":[148,104]},{"tip":[152,56],"forward":[152,100]},{"tip":[184,64],"forward":[165,104]},{"tip":[219,105],"forward":[176,121]},{"tip":[217,155],"forward":[174,140]},{"tip":[211,167],"forward":[171,147]},{"tip":[209,167],"forward":[169,147]},{"tip":[208,166],"forward":[167,147]},{"tip":[206,163],"forward":[164,146]},{"tip":[202,159],"forward":[159,145]},{"tip":[199,156],"forward":[155,143]},{"tip":[195,153],"forward":[150,142]},{"tip":[193,152],"forward":[148,141]}],[{"tip":[164,87],"forward":[153,118]},{"tip":[169,73],"forward":[157,112]},{"tip":[165,59],"forward":[160,103]},{"tip":[161,53],"forward":[160,97]},{"tip":[160,49],"forward":[160,93]},{"tip":[179,51],"forward":[166,95]},{"tip":[198,85],"forward":[168,110]},{"tip":[194,136],"forward":[164,130]},{"tip":[189,149],"forward":[161,137]},{"tip":[188,149],"forward":[160,138]},{"tip":[188,149],"forward":[160,138]},{"tip":[188,147],"forward":[159,138]},{"tip":[187,143],"forward":[157,137]},{"tip":[186,140],"forward":[157,137]},{"tip":[186,138],"forward":[156,136]},{"tip":[186,137],"forward":[156,135]}],[{"tip":[187,75],"forward":[164,111]},{"tip":[178,62],"forward":[162,104]},{"tip":[161,50],"forward":[157,95]},{"tip":[153,46],"forward":[153,90]},{"tip":[149,43],"forward":[149,87]},{"tip":[144,43],"forward":[145,88]},{"tip":[136,75],"forward":[137,104]},{"tip":[132,127],"forward":[133,125]},{"tip":[131,141],"forward":[132,133]},{"tip":[132,142],"forward":[133,133]},{"tip":[133,141],"forward":[134,133]},{"tip":[135,138],"forward":[136,133]},{"tip":[137,135],"forward":[139,132]},{"tip":[140,132],"forward":[142,131]},{"tip":[143,129],"forward":[145,130]},{"tip":[145,127],"forward":[147,130]}],[{"tip":[175,62],"forward":[155,103]},{"tip":[157,53],"forward":[147,97]},{"tip":[137,45],"forward":[137,90]},{"tip":[131,42],"forward":[132,87]},{"tip":[126,41],"forward":[126,84]},{"tip":[100,44],"forward":[114,88]},{"tip":[70,81],"forward":[100,106]},{"tip":[68,134],"forward":[99,128]},{"tip":[71,148],"forward":[101,136]},{"tip":[73,148],"forward":[103,136]},{"tip":[75,147],"forward":[104,136]},{"tip":[78,144],"forward":[108,135]},{"tip":[82,139],"forward":[113,133]},{"tip":[87,135],"forward":[119,131]},{"tip":[92,131],"forward":[125,128]},{"tip":[94,130],"forward":[127,127]}],[{"tip":[136,55],"forward":[129,100]},{"tip":[120,50],"forward":[121,96]},{"tip":[108,46],"forward":[112,91]},{"tip":[107,45],"forward":[108,89]},{"tip":[104,44],"forward":[104,88]},{"tip":[72,55],"forward":[91,95]},{"tip":[37,100],"forward":[80,115]},{"tip":[39,152],"forward":[82,137]},{"tip":[45,165],"forward":[85,144]},{"tip":[47,164],"forward":[87,144]},{"tip":[48,163],"forward":[89,143]},{"tip":[50,159],"forward":[92,141]},{"tip":[54,154],"forward":[97,138]},{"tip":[57,149],"forward":[101,135]},{"tip":[61,144],"forward":[106,132]},{"tip":[63,141],"forward":[108,130]}],[{"tip":[92,59],"forward":[103,103]},{"tip":[87,56],"forward":[99,100]},{"tip":[91,54],"forward":[96,97]},{"tip":[95,51],"forward":[96,95]},{"tip":[96,51],"forward":[96,95]},{"tip":[77,68],"forward":[90,104]},{"tip":[58,119],"forward":[88,126]},{"tip":[62,171],"forward":[92,147]},{"tip":[67,183],"forward":[95,154]},{"tip":[68,182],"forward":[96,153]},{"tip":[68,181],"forward":[96,152]},{"tip":[68,176],"forward":[97,150]},{"tip":[69,170],"forward":[99,146]},{"tip":[70,164],"forward":[99,142]},{"tip":[70,159],"forward":[100,138]},{"tip":[70,156],"forward":[100,136]}]]}
const sat=v=>Math.min(1,Math.max(0,v))
function cutLine(x1,y1,x2,y2,w,color){
 const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1
 const X=x1+.54*dx,Y=y1+.54*dy
 g.beginPath();g.moveTo(x1,y1);g.lineTo(X-w*dy/d,Y+w*dx/d)
 g.lineTo(x2,y2);g.lineTo(X+w*dy/d,Y-w*dx/d)
 g.closePath();g.fillStyle=color;g.fill()
}
function washFX(a,u){
 const e=a.id==='E',slam=a.n===2,h=spec[a.id].half*pi/180,R=2*(slam?spec.Q.reach:spec[a.id].range)
 const age=u-(e?.35:.175),lead=e?.16:slam?.05:.15,life=e?.33:slam?.378:.259,hold=e?.16:slam?.112:.06
 if(age< -lead||age>=life)return
 let f=sat(1+age/lead),q=sat((age-hold)/(life-hold))
 let reach=f*f*(3-2*f),fade=1-q*q
 if(e)reach=bladeProgress((Math.round((pi/2-a.dir)*4/pi)+8)%8,u)
 g.save();g.translate(a.x??x,(a.y??y)-43);g.rotate(a.dir)
 if(e||a.n!==0)g.scale(1,-1)
 g.globalAlpha=fade
 if(slam){
 const L=R*reach
 g.scale(1,spec.Q.width/30)
 let fill=g.createLinearGradient(0,-30,0,30)
 for(let [v,c] of [[0,'#40102c00'],[.18,'#7b0f32bd'],[.43,'#ff6419'],[.5,'#fff5be'],[.57,'#ff6419'],[.82,'#7b0f32bd'],[1,'#40102c00']])fill.addColorStop(v,c)
 g.fillStyle=fill;g.fillRect(0,-30,L,60)
 if(L>12){
 g.save();g.scale(L/310,fade)
 g.shadowColor="#ff3922";g.shadowBlur=13;cutLine(4,0,310,0,21,"#b20035");g.shadowBlur=0;for(const side of [-1,1]){g.beginPath();g.moveTo(12,0);g.quadraticCurveTo(135,side*52,308,0);g.quadraticCurveTo(160,side*40,12,0);g.fillStyle="#ffbf40";g.fill()}
 for(let sign of [-1,1]){
 g.save();g.scale(1,sign)
 for(let [color,path] of [
 ['#310b32','M8 0L112 22L98 12L220 27L197 15L276 20L310 0Z'],
 ['#e80339','M18 0L98 15L84 7L205 21L186 10L269 16L310 0Z'],
 ['#ff9900','M10 0L113 10L99 5L222 12L205 6L282 8L310 0Z'],
 ['#fffbe2','M8 0L120 3L237 5L310 0Z']]){
 g.fillStyle=color;g.fill(new Path2D(path))}
 g.restore()
 }
 g.restore()
 }
 if(age>=0&&!reduced)for(let sign of [-1,1])for(let j of [0,1]){
 let X=L-65-j*103+q*32,Y=sign*(16+q*26)
 cutLine(X,Y,X+26*fade,Y+sign*9,3*fade,'#ffbb40')
 }
 }else{
 let start=-h+2*h*(e?Math.max(0,reach-.48+.48*q):.63*q**3),end=h*(2*reach-1)
 const span=end-start
 if(span>0){
 g.globalAlpha=1-q*q*(3-2*q)
 const back=!e&&a.n===0
 const broad=e?54:back?76:60
 const fill=g.createRadialGradient(0,0,8,0,0,R)
 const stops=e?['#15034511','#360997bc','#5823ffee','#00ceff']:back?['#45001f20','#850020bb','#ed2800ec','#ffad00']:['#34003311','#6f003dbc','#db0049ed','#ff3121']
 ;[0,.4,.78,1].forEach((v,i)=>fill.addColorStop(v,stops[i]))
 g.beginPath();g.moveTo(0,0)
 g.bezierCurveTo(44,0,R*.68*cos(start+.28),R*.68*sin(start+.28),R*cos(start),R*sin(start))
 g.arc(0,0,R,start,end)
 if(e){const X=R*cos(end),Y=R*sin(end),A=R*.14,B=Y*.24,H=Math.max(B,Y)+R*(.25+.13*cos(end))*sat(span/.48);g.bezierCurveTo((2*X+A)/3,H,(X+2*A)/3,H,A,B);g.lineTo(0,0)}else g.quadraticCurveTo(R*.56*cos(end-.26),R*.56*sin(end-.26),0,0)
 const lift=e?sat((reach-.79)/.21):0
 g.save();g.globalAlpha*=1-lift;g.fillStyle=fill;g.fill();g.restore()
 if(!e){g.save();g.clip()}
 function band(lo,hi,depth,tail,width,c){
 g.beginPath()
 for(const d of [1,-1])for(let j=0;j<=56;j++){
 const v=d>0?j/56:1-j/56,p=lo+(hi-lo)*v,z=start+span*p
 const b=sin(pi*v)**.83
 const r=R-depth-tail*(1-v)**2-(d<0?width*b*fade:0)
 g.lineTo(r*cos(z),r*sin(z))
 }
 g.fillStyle=c;g.fill()
 }
 const tint=g.createLinearGradient(0,-R,0,R)
 const cs=e?['#be30ff','#302aff','#00fbff']:back?['#bf003e','#ff4300','#ffcd00']:['#99004b','#ff0039','#ff6500']
 cs.forEach((c,j)=>tint.addColorStop(j*.5,c))
 const ice=e?'#afffff':'#ffe792'
 function plume(from,to,r0,r1,bend,width,color,extend=false){
 g.beginPath()
 if(extend){g.moveTo(R*r0*cos(start),R*r0*sin(start));g.arc(0,0,R,start,start+span*from)}
 for(let side of [1,-1])for(let j=0;j<=48;j++){
 const v=side>0?j/48:1-j/48,p=from+(to-from)*v
 const wave=sin(pi*v),z=start+span*p
 const r=side>0&&extend?R:R*(r0+(r1-r0)*v+bend*wave)+side*width*wave*v*fade
 g.lineTo(r*cos(z),r*sin(z))
 }
 g.fillStyle=color;g.fill()
 }
 if(e){
 g.save();g.clip()
 const azure=g.createRadialGradient(0,0,R*.18,0,0,R)
 ;['#6300ff00','#702aff93','#2854ffdb','#00dfff'].forEach((c,i)=>azure.addColorStop([0,.39,.8,1][i],c))
 g.globalAlpha*=1-lift
 plume(.02,1,.15,1,.065,44,azure,true)
 plume(.18,1,.26,1,.09,19,azure,true)
 g.restore()
 if(lift>0){
 g.save();g.globalAlpha*=lift
 band(0,1,0,10,R*.51,azure)
 band(.1,1,0,7,R*.28,azure)
 g.restore()
 }
 const cursor=reach+.48*q
 const baseAlpha=g.globalAlpha
 for(let j=10;j>=0;j--){
 const phase=j*.1, lag=cursor-phase
 if(lag<0||lag>=.46||(reduced&&lag>.11))continue
 const z=h*(2*phase-1),X=.95*R*cos(z),Y=.95*R*sin(z)
 const A=R*.14,B=Y*.24
 const H=Math.max(B,Y)+R*(.25+.13*cos(z))
 const trim=sat((lag-.085)/.375),power=1-lag/.46
 const extent=sat((lag+.035)/.095)
 g.globalAlpha=baseAlpha*(1-lift)*power*sat((lag+.005)/.065)
 function ribbon(w,color){
 g.beginPath()
 for(const sign of [1,-1])for(let n=0;n<=36;n++){
 const p=sign>0?n/36:1-n/36,v=trim+(extent-trim)*p,b=1-v
 const x=A+(X-A)*v
 const y=b*b*b*B+3*v*b*H+v*v*v*Y
 g.lineTo(x,y+sign*w*power*sin(pi*p))
 }
 g.fillStyle=color;g.fill()
 }
 ribbon(15,'#9745ff')
 ribbon(7,lag<.18?'#14faff':'#b09aff')
 ribbon(2.6,'#efffff')
 }
 if(lift>0){
 for(let j=3;j>=0;j--){
 if(reduced&&j)continue
 const z=end-span*(.16+j*.227),X=R*.97*cos(z),Y=R*.97*sin(z)
 const trim=sat(q**1.4*(.84+j*.22)),A=38,B=16
 const height=Math.min(227,Y*.75+76-j*6)
 g.globalAlpha=baseAlpha*lift*(1-.18*j)*(1-trim*.6)
 function silk(width,color){
 g.beginPath()
 for(const s of [1,-1])for(let n=0;n<=48;n++){
 const p=s===1?n/48:1-n/48,v=trim+(1-trim)*p,b=1-v
 const x=A+(X-A)*v
 const y=B*b**3+3*v*b*(b*height+v*(height+30))+Y*v**3
 const thickness=sin(pi*p)**.82*width*(1-trim)
 g.lineTo(x-s*thickness*.34,y+s*thickness)
 }
 g.fillStyle=color;g.fill()
 }
 silk(25,'#5320df99')
 silk(10,'#703fff')
 silk(5,j<2?'#28eeff':'#959aff')
 silk(1.9,'#edffff')
 }
 }
 g.globalAlpha=baseAlpha
 }else{
 const flow=g.createRadialGradient(0,0,R*.24,0,0,R)
 const hues=back?["#ff390000","#ff480078","#ff7d00cf","#ffcd19"]:["#ec003900","#ff124266","#ff4025cc","#ff8517"]
 hues.forEach((c,j)=>flow.addColorStop([0,.42,.8,1][j],c))
 plume(.02,1,.15,1,.065,39,flow,true)
 plume(.18,1,.26,1,.09,13,flow,true)
 plume(.25,1,.33,1,.065,2.3,back?"#ffe596ad":"#ffb265ab")
 g.restore()
 }
 g.shadowBlur=0
 band(.02,1,0,17,broad*.54,e?'#00dfff':back?'#ffb000':'#ff4720')
 band(.1,1,0,14,broad*.26,e?'#41ffef':back?'#ffed41':'#ffab00')
 band(.3,1,0,7,broad*.117,'#fffef4')
 band(.09,.86,-6,-7,3,e?'#cb70ff':back?'#ffdf33':'#ff2465')
 if(!reduced){
 const z=start+span*(e?.98-.08*q:.68+.23*q)
 g.save();g.rotate(z);g.translate(R-3,0)
 g.shadowColor=ice;g.shadowBlur=10
 const w=fade*reach
 cutLine(-19*w,0,18*w,0,3*w,'#fffde2')
 cutLine(0,-39*w,0,39*w,4*w,'#ffffff')
 g.restore()
 for(let j=0;j<5;j++){
 const p=.08+.14*j+.14*q
 band(p,p+.065,j%2?-12-18*q:68+8*j,6,2.8,ice)
 }
 }
 }
 }
 g.restore()
}
function slashFX(a,i,k,u){
 const e=a.id==='E',slam=a.n===2
 const age=u-(e?.35:.175)
 if(age<-.11||age>(e?.055:.145))return
 let P=points[slam?'Q3':a.id][i][k]
 const project=p=>[(p[0]-128)*1.5,(p[1]-156)*1.5+(walking?4*sin(t*18):0)]
 let [ax,ay]=project(P.forward),[bx,by]=project(P.tip)
 g.save();g.translate(x,y)
 let f=sat((age+.11)/.08)*sat(1-Math.max(age,0)/(e?.055:.145))
 g.globalAlpha=f
 if(sin(a.dir)>-.5&&Math.abs(bx)>36)cutLine(ax,ay,bx,by,e?2:3,e?'#f6ffff':'#fff1d6')
 if(slam&&sin(a.dir)>-.6){
 let X=cos(a.dir)*193,Y=sin(a.dir)*193-43
 const z=sat((age+.085)/.089),l=sat(age/.072)
 let px=cos(a.dir)*96,py=Y-135
 let x0=px+(X-px)*l,y0=py+(Y-py)*l
 let x1=px+(X-px)*z,y1=py+(Y-py)*z
 if(age>=0){x1=bx;y1=by;x0=px+(bx-px)*l;y0=py+(by-py)*l}
 cutLine(x0,y0,x1,y1,14,'#711924');cutLine(x0,y0,x1,y1,9,'#ff851f')
 cutLine(x0,y0,x1,y1,3,'#fff0d9')
 }
 g.restore()
}

function bladeProgress(i,u){
 const row=points.E[i],h=spec.E.half*pi/180
 const angle=k=>{const p=row[k].tip,d=Math.atan2(p[1]-127,p[0]-128)-pi/2+i*pi/4
 return Math.atan2(sin(d),cos(d))}
 const lo=Math.min(h,angle(6)),hi=Math.max(-h,angle(15))
 const frame=Math.min(14.999,Math.max(6,u/.035+.5)),k=Math.floor(frame)
 const at=j=>sat((lo-angle(j))/(lo-hi))
 return u>=.525?1:at(k)+(at(k+1)-at(k))*(frame-k)
}
const shade=document.createElement('canvas')
shade.width=shade.height=256
const ink=shade.getContext('2d')
function echoes(a,i,u){
 if(reduced)return
 const e=a.id==='E',slam=a.n===2,id=slam?'Q3':a.id
 const peak=e?.35:.175
 const strength=sat((u-peak+(e?.14:.115))/.08)*sat(1-(u-peak)/(e?.28:.23))
 if(!strength)return
 for(let j=3;j>=1;j--){
 const v=u-j*(e?.041:.036)
 if(v<0)continue
 const k=e?Math.floor(v/.035):a.n===1?Math.round(10-6*Math.min(1,v/.31)):Math.min(slam?15:10,Math.floor(v/.025))
 const p=points[id][i][k]
 ink.globalCompositeOperation='source-over';ink.clearRect(0,0,256,256)
 ink.drawImage(imgs[id],k*160,i*160,160,160,0,0,256,256)
 ink.globalCompositeOperation='source-in'
 ink.fillStyle=(e?['','#44fff9','#5774ff','#bd54ff']:['','#ffbf41','#ff5421','#ff185c'])[j]
 ink.fillRect(0,0,256,256)
 g.save()
 g.translate(x-j*8*cos(a.dir),y-j*8*sin(a.dir)-(slam?j*4:0))
 g.globalAlpha=strength*(.39-.077*j)
 g.drawImage(shade,-192,-234,384,384)
 g.globalAlpha*=1.7
 cutLine((p.forward[0]-128)*1.5,(p.forward[1]-156)*1.5,(p.tip[0]-128)*1.5,(p.tip[1]-156)*1.5,3,e?'#a4ffff':'#ffdd8b')
 g.restore()
 }
}
function charge(i,k,wind){
 if(wind<.075||wind>.405)return
 const p=points.Q3[i][k],w=sat((wind-.075)/.29),a=sat((.405-wind)/.035)
 const X=x+1.5*(p.tip[0]-128),Y=y+1.5*(p.tip[1]-156)+(walking?4*sin(t*18):0)
 g.save();g.translate(X,Y);g.globalAlpha=w*a
 g.shadowBlur=15;g.shadowColor='#ff5b0e'
 cutLine(0,0,0,34,4,'#ff9826');cutLine(0,-3,0,34,1.6,'#ffface')
 if(!reduced)for(let j=0;j<7;j++){
 let z=j*2.4+w*.55,r=(1-w)*(33+7*j)+3
 cutLine(r*cos(z),r*sin(z),(r+10)*cos(z),(r+10)*sin(z),1.65,'#ffbb4d')
 }
 let s=22*w**3
 cutLine(-s,0,s,0,2.5,'#fffac4');cutLine(0,-s*.63,0,s*.63,2,'#fff')
 g.restore()
}
 function frame(ctx,key,row,k,X,Y,size=176){
  const img=imgs[key]
  if(!img.naturalWidth)return
  const anchor=key==='run'?126.5:key==='idle'?136:97.5
  ctx.drawImage(img,k*160,row*160,160,160,X-size/2,Y-anchor*size/160,size,size)
 }
 function portrait(ctx,i,X,Y,size){
  frame(ctx,'idle',(10-i)%8,0,X,Y,size*1.02)
 }
 const ticks=[[0,2,4,6,8,9,10,11,12,15,17,19,21,23,25,27],[0,2,5,7,9,10,11,12,13,16,18,20,22,25,28,30],[0,2,4,6,8,10,12,14,16,18,19,20,21,22,23,24,27,30,33,36,38,40,42,44]]
 function draw(ctx,q,i,lift,pick){
  g=ctx;t=time;reduced=vfxReducedMotion
  const row=(10-i)%8,m=q.activeMove,ratio=Math.min(.999,q.t/(q.dur||1))
  g.save()
  g.translate(q.x,q.y-lift)
  if(m?.ninja){
   const e=m.ninja==='E',n=m.beat||0,wind=q.t-n*ninjaBeat,u=e?q.t:(wind-(n===2?.31:0))*1.4
   const a={id:m.ninja,n,dir:q.a}
   const k=e?Math.min(20,Math.floor(u/.035)):n===0?Math.min(10,Math.floor(u/.025)):n===1?Math.round(10-6*Math.min(1,u/.31)):wind<.381?Math.min(4,Math.floor(wind/.035)):Math.min(15,Math.max(4,Math.floor(u/.025)))
   g.scale(.5,.5)
   if(!pick){washFX(a,u);echoes(a,row,u)}
   frame(g,n===2?'Q3':m.ninja,row,k,0,0,384)
   if(!pick){slashFX(a,row,k,u);if(n===2)charge(row,k,wind)}
  }else if(q.act===1){
   if(q.moving)frame(g,'run',row,Math.floor(q.stride*10)%24,0,0,128)
   else frame(g,'Q',row,0,0,0,176+(reduced?0:sin(time*4)*2))
  }else if(q.act>=2&&q.act<=4){
   const j=q.act-2
   frame(g,'atk'+(j+1),row,ticks[j].filter(v=>v<=ratio*[29,33,46][j]).length-1,0,0)
  }else{
   const key=q.act===5?'Dash':q.act===7?'Air':'Hit'
   if(!pick&&!reduced&&key==='Dash'){
    g.save()
    const alpha=g.globalAlpha
    for(let j=3;j>0;j--){
     const d=j*16*sin(pi*ratio)
     g.globalAlpha=alpha*(.45-j*.1)
     frame(g,key,row,Math.max(0,Math.floor(ratio*16)-j),-cos(q.a)*d,-sin(q.a)*d)
    }
    g.restore()
   }
   frame(g,key,row,Math.floor(ratio*16),0,0)
  }
  g.restore()
 }
 return {sound,draw,portrait}
})()
