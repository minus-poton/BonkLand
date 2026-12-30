const onlinePresentation=(()=>{
 const el=id=>document.getElementById(id)
 function node(tag,text,cls){
  const n=document.createElement(tag)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 function logo(){
  const ctx=el('wordmark').getContext('2d')
  const glyphs={B:[30,17,17,30,17,17,30],O:[14,17,17,17,17,17,14],N:[17,25,25,21,19,19,17],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],D:[30,17,17,17,17,17,30]}
  for(const dy of [4,2,0])Array.from('BONKLAND').forEach((letter,i)=>{
   glyphs[letter].forEach((bits,y)=>{
    ctx.fillStyle=dy===4?'#031a1e':dy?'#8b4826':i<4?(y<4?'#fffde1':'#f8e3ac'):(y<4?'#ffdf6d':'#ffac3b')
    for(let j=0;j<5;j++)if(bits&(16>>j))ctx.fillRect(i*18+3*j,3*y+dy,3,3)
   })
  })
 }
 function portrait(canvas,id){
  const hero=onlineClass(id),ctx=canvas.getContext('2d'),size=canvas.width
  ctx.imageSmoothingEnabled=false
  ctx.clearRect(0,0,size,size)
  if(hasCustomSprites(hero)){
   if(portraitReady(hero))drawCustomHeroFrame(ctx,hero,2,0,size/2,size*.88,size*.96)
  }else if(pics[1].naturalWidth)ctx.drawImage(pics[1],0,0,100,100,0,0,size,size)
 }
 function scene(id){
  const ctx=el('olScene').getContext('2d')
  ctx.imageSmoothingEnabled=false
  function rect(color,...args){ctx.fillStyle=color;ctx.fillRect(...args)}
  rect('#64bfbd',0,0,320,140)
  rect('#95d6bc',0,34,320,64)
  rect('#ffe3a5',0,58,320,50)
  for(const [x,y] of [[25,28],[200,19],[253,39],[102,13]]){
   rect('#ffefc2',x,y,45,4);rect('#ffefc2',x+8,y-4,30,5);rect('#ffefc2',x+13,y-8,14,5)
  }
  for(let i=0;i<80;i++){
   const y=42+Math.floor(16*Math.sin(i*.24)+10*Math.cos(i*.4))
   rect('#52978d',i*4,y,4,72)
   rect('#34786c',i*4,76+Math.round(11*Math.cos(i*.37)),4,48)
  }
  function pine(x,y,w){
   rect('#312d28',x-3,y-10,6,24)
   for(let k=0;k<3;k++){
    const width=w-4*k
    for(let t=0;t<width;t+=3){
     const h=y-9*k-t
     rect('#133f3b',x-width+t,h,2*(width-t),4)
     rect('#257055',x-width+t,h,width-t,3)
     rect('#55a457',x-width+t,h,4,2)
    }
   }
  }
  for(const [x,w] of [[2,38],[38,29],[78,19],[260,21],[285,31],[319,40]])pine(x,98,w)
  rect('#28553d',0,102,320,38)
  rect('#91be4f',0,104,320,36)
  for(let j=0;j<115;j++)rect(j%2?'#75a245':'#c8d866',(j*61)%320,105+(j*17)%34,3+j%6,2)
  for(let i=0;i<8;i++){
   const d=Math.round(Math.sqrt(1-(i/8)**2)*55)
   rect('#274937',160-d,116-i,d*2,2*i+5)
   rect('#59883d',160-d+2,116-i+1,2*d-4,2*i+1)
  }
  rect('#395a34',140,112,40,4)
  rect('#395a34',133,114,54,2)
  const hero=node('canvas')
  hero.width=hero.height=112
  portrait(hero,id)
  ctx.drawImage(hero,104,16)
 }
 const thumbs=new Map()
 function icon(id){
  const img=node('canvas')
  img.width=img.height=80
  img.setAttribute('aria-hidden','true')
  portrait(img,id)
  return img
 }
 function picker(){
  logo()
  const select=el('onlineHero')
  function show(){
   const hero=onlineClass(select.value)
   el('heroIndex').textContent=String(select.selectedIndex+1).padStart(2,'0')+' / '+HERO_LIST.length
   el('olRole').textContent=({Frontliner:'Đấu sĩ',Marksman:'Xạ thủ',Assassin:'Sát thủ'})[hero.label]||hero.label
   scene(hero.id)
   for(const [id,img] of thumbs)img.parentNode.setAttribute('aria-pressed',String(id===hero.id))
  }
  for(const hero of HERO_LIST){
   const btn=node('button'),img=icon(hero.id)
   btn.type='button'
   btn.title=hero.name
   btn.setAttribute('aria-label',hero.name)
   btn.append(img)
   btn.onclick=()=>{select.value=hero.id;show()}
   thumbs.set(hero.id,img)
   el('olHeroes').append(btn)
  }
  for(const [id,step] of [['olPrev',-1],['olNext',1]])el(id).onclick=()=>{
   select.selectedIndex=(select.selectedIndex+step+select.length)%select.length
   show()
  }
  select.addEventListener('change',show)
  show()
  Promise.allSettled([pics[1].decode(),...Array.from(portraits,requestSprite)]).then(()=>{
   for(const [id,img] of thumbs)portrait(img,id)
   show()
   for(const img of document.querySelectorAll('#onlineSeats canvas'))portrait(img,img.dataset.hero)
  })
 }
 function room(r){
  const privateRoom=r.mode==='private'
  el('onlineRoomLabel').textContent=r.code?'Mã mời · '+r.code:'Ghép nhanh'
  el('onlineCopy').textContent='Sao chép mã'
  el('onlineStart').hidden=!privateRoom||!r.youHost
  const players=r.seats||r.players||[],total=r.slots||10
  el('olCount').textContent=r.humans+' người chơi · '+(total-r.humans)+' chỗ cho bot'
  el('olHint').textContent=r.humans<2?'Cần thêm 1 người chơi để bắt đầu.':!privateRoom?'Đã đủ người. Trận sẽ tự bắt đầu.':r.youHost?'Đã đủ người. Bạn có thể bắt đầu trận.':'Đang chờ chủ phòng bắt đầu.'
  const rows=[]
  for(let i=0;i<total;i++){
   const player=players[i],li=node('li',null,player?'':'ol-bot')
   li.append(node('span',String(i+1).padStart(2,'0'),'ol-index'))
   if(player){
    const img=icon(player.hero)
    img.dataset.hero=player.hero
    const info=node('div')
    info.append(node('strong',player.name||player.id),node('small',onlineClass(player.hero).name))
    li.append(img,info)
    if(player.host&&privateRoom)li.append(node('span','Chủ phòng','ol-host'))
   }else li.append(node('span','BOT'),node('small','Tự điền khi bắt đầu'))
   rows.push(li)
  }
  el('onlineSeats').replaceChildren(...rows)
 }
 function result(box,result,roster,self,back){
  const mine=result.rows.find(row=>row.id===self)
  const title=node('h2',result.won?'Chiến thắng!':'Kết quả trận đấu')
  title.id='olResultTitle'
  box.setAttribute('aria-labelledby',title.id)
  const crown=node('img')
  crown.src='assets/arena/crown.png'
  crown.alt=''
  const head=node('div',null,'ol-heading')
  head.append(crown,title,node('span',mine?'Hạng '+mine.rank+' / '+result.rows.length:'FFA'))
  const scroll=node('div',null,'ol-scroll'),table=node('table'),tr=node('tr')
  for(const k of ['#','Đấu sĩ','K / D / A','Sát thương','Hồi máu'])tr.append(node('th',k))
  table.createTHead().append(tr)
  const body=table.createTBody()
  for(const row of result.rows){
   const who=roster.get(row.id),line=body.insertRow()
   if(row.id===self)line.className='ol-me'
   const name=line.insertCell()
   name.textContent=row.rank
   const player=line.insertCell()
   player.append(node('strong',who?.name||row.id),node('small',(row.id===self?'Bạn · ':who?.kind==='bot'?'Bot · ':'')+onlineClass(row.form||who?.hero).name))
   line.insertCell().textContent=[row.kills,row.deaths,row.assists].join(' / ')
   for(const n of [row.damage,row.healing])line.insertCell().textContent=Number.isFinite(n)?Math.round(n).toLocaleString('vi-VN'):'—'
  }
  scroll.append(table)
  const btn=node('button','Về sảnh','ol-gold')
  btn.onclick=back
  box.append(head,scroll,btn)
 }
 function status(s){
  el('onlineLobby').dataset.phase=s
  el('olSignal').textContent=({preparing:'Đang tải…',playing:'Đã kết nối',offline:'Mất mạng',reconnecting:'Đang nối lại…',ended:'Kết thúc'})[s]||''
 }
 function ping(ms){el('olSignal').textContent=Math.round(ms)+' ms'}
 return {picker,room,result,status,ping}
})()
