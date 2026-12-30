const onlinePresentation=(()=>{
 const el=id=>document.getElementById(id)
 function node(tag,text,cls){
  const n=document.createElement(tag)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 function portrait(canvas,id){
  const hero=onlineClass(id),ctx=canvas.getContext('2d'),size=canvas.width
  ctx.imageSmoothingEnabled=false
  ctx.clearRect(0,0,size,size)
  if(hasCustomSprites(hero)){
   if(portraitReady(hero))drawCustomHeroFrame(ctx,hero,2,0,size/2,size*.88,size*.96)
  }else if(pics[1].naturalWidth)ctx.drawImage(pics[1],0,0,100,100,0,0,size,size)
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
  const select=el('onlineHero')
  function show(){
   const hero=onlineClass(select.value)
   el('heroIndex').textContent=String(select.selectedIndex+1).padStart(2,'0')+' / '+HERO_LIST.length
   el('olRole').textContent=({Frontliner:'Đấu sĩ',Marksman:'Xạ thủ',Assassin:'Sát thủ'})[hero.label]||hero.label
   portrait(el('olScene'),hero.id)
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
