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
   el('olRole').textContent=({frontliner:'Đấu sĩ',pirate:'Đấu sĩ',lancer:'Đấu sĩ',ninja:'Đấu sĩ',marksman:'Xạ thủ',windwalker:'Xạ thủ',jackpot:'Xạ thủ',assassin:'Sát thủ',swordsman:'Sát thủ','poker-man':'Linh hoạt',druid:'Linh hoạt'})[hero.id]||hero.label
   el('olPlaystyle').textContent=({frontliner:'Áp sát bằng Địa chấn và khống chế đối thủ.',swordsman:'Ném kiếm đánh dấu rồi lướt tới truy kích.',ninja:'Quét chậm đối thủ, căn nhát bổ Tam Liên Trảm.',jackpot:'Quay 777 và chọn thời điểm dùng thưởng.',pirate:'Đánh móc cận chiến, chuyển sang pháo kích.',lancer:'Giữ tầm bằng Liên Thương và Thiết Kỵ.', 'poker-man':'Đổi chất bài để chuyển giữa phi bài và đánh gậy.',assassin:'Cơ động, hồi phục và kết liễu.',windwalker:'Dùng lốc giữ khoảng cách, đón quạt bay về.',marksman:'Đẩy lùi bằng tên điện, rồi bắn dồn.',druid:'Giữ chân, dùng độc và chọn nhánh nâng cấp.'})[hero.id]||''
   el('olLearning').textContent='Làm quen: '+(({frontliner:'canh tầm áp sát',swordsman:'đánh dấu và kích hoạt E lần hai',ninja:'canh nhịp ba đòn',jackpot:'chọn lúc quay và dùng thưởng',pirate:'đan xen cận chiến và bắn pháo',lancer:'canh tầm đâm và điều hướng ngựa','poker-man':'đổi chất bài và nhớ E từng chất',assassin:'canh nhịp hồi phục và kết liễu',windwalker:'điều hướng và đón quạt về',marksman:'giữ khoảng cách và nhịp bắn',druid:'chọn nhánh và giữ chân đối thủ'})[hero.id]||'kỹ năng Q/E')
   const skills=[]
   for(const [index,key] of ['Q','E'].entries()){
    const skill=hero.skills?.[index]
    if(!skill)continue
    const card=node('div',null,'ol-skill'),img=node('img'),info=node('div')
    img.src=skill.icon
    img.alt=''
    info.append(node('small',skill.passiveSlot?'Nội tại':key.toUpperCase()),node('strong',skill.name))
    card.append(img,info)
    skills.push(card)
   }
   el('olSkills').replaceChildren(...skills)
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
   }else li.append(node('span','Ghế trống'),node('small','Bot sẽ điền khi bắt đầu'))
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
  if(result.won)head.append(crown)
  head.append(title,node('span',mine?'Hạng '+mine.rank+' / '+result.rows.length:'FFA'))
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
  const summary=node('div',null,'ol-result-summary')
  if(mine){
   const hero=onlineClass(roster.get(self)?.hero||mine.form),info=node('div')
   info.append(node('small','TƯỚNG CỦA BẠN'),node('strong',hero.name),node('span',[mine.kills,mine.deaths,mine.assists].join(' / ')+' K / D / A'))
   summary.append(icon(hero.id),info)
  }
  const btn=node('button','Về sảnh','ol-gold')
  btn.onclick=back
  box.append(head,summary,scroll,btn)
 }
 function status(s){
  el('onlineLobby').dataset.phase=s
  el('olSignal').textContent=({preparing:'Đang tải…',playing:'Đã kết nối',offline:'Mất mạng',reconnecting:'Đang nối lại…',ended:'Kết thúc'})[s]||''
 }
 function ping(ms){el('olSignal').textContent=Math.round(ms)+' ms'}
 return {picker,room,result,status,ping}
})()
