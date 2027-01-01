const onlinePresentation=(()=>{
 const el=id=>document.getElementById(id)
 function node(tag,text,cls){
  const n=document.createElement(tag)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 let qaPortraits;
 function makeQAPortraits(){
  const defs={
   frontliner:{cell:160,count:24,fps:24,legacy:true},
   assassin:{cell:418,count:1,base:true},marksman:{cell:418,count:1,base:true},
   druid:{cell:128,count:8,fps:6},bear:{cell:128,count:8,fps:6},wolf:{cell:128,count:8,fps:6},
   'poker-man':{cell:83,height:86,count:24,fps:12},
   jackpot:{cell:128,count:24,fps:12},pirate:{cell:128,count:24,fps:12},
   lancer:{cell:128,count:8,fps:5},swordsman:{cell:192,count:12,fps:8},
   ninja:{cell:160,count:1},windwalker:{cell:128,count:1}
  };
  const cache=new Map(),statics=new WeakMap(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const scratch=document.createElement('canvas'),scan=scratch.getContext('2d',{willReadFrequently:true});
  let stage=null,timer=0,resizeFrame=0,stageObserver=null;
  function sourceImage(id){
   if(id==='poker-man')return pokerManArt.idleSource();
   const d=defs[id],e=heroSpriteRegistry[id];
   return !d?null:d.legacy?pics[1]:d.base?e?.base:e?.actions[0]
  }
  function requestHero(id){
   const image=sourceImage(id);return !image?Promise.resolve():defs[id].legacy?image.decode():requestSprite(image)
  }
  function layout(id){
   const d=defs[id],image=sourceImage(id),h=d?.height??d?.cell;
   if(!d||!image?.naturalWidth||image.naturalWidth<d.cell*d.count||image.naturalHeight<h)return null;
   const old=cache.get(id);if(old?.image===image)return old;
   const w=d.cell*d.count;scratch.width=w;scratch.height=h;
   scan.imageSmoothingEnabled=false;scan.clearRect(0,0,w,h);scan.drawImage(image,0,0,w,h,0,0,w,h);
   const pixels=scan.getImageData(0,0,w,h).data;let x0=d.cell,y0=h,x1=-1,y1=-1;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>=24){
    const cellX=x%d.cell;x0=Math.min(x0,cellX);x1=Math.max(x1,cellX);y0=Math.min(y0,y);y1=Math.max(y1,y);
   }
   scratch.width=scratch.height=1;if(x1<x0||y1<y0)return null;
   const l=Math.max(0,x0-2),top=Math.max(0,y0-2),right=Math.min(d.cell,x1+3),bottom=Math.min(h,y1+3);
   const v={...d,image,x:l,y:top,w:right-l,h:bottom-top};cache.set(id,v);return v;
  }
  function fit(canvas){
   const css=canvas.getBoundingClientRect().width,n=css>0?Math.max(1,Math.round(css*Math.min(2,devicePixelRatio||1))):canvas.width;
   if(n&&canvas.width!==n)canvas.width=canvas.height=n;
   canvas.style.imageRendering='pixelated';
  }
  function paint(canvas,id,elapsed=0,animated=false,fitNow=false){
   if(fitNow)fit(canvas);
   const ctx=canvas.getContext('2d'),n=canvas.width,v=layout(id);
   ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,n,n);if(!v)return false;
   const motion=animated&&!reduced.matches,frame=motion&&v.count>1?Math.floor(elapsed*v.fps)%v.count:0;
   const k=Math.min(n*.82/v.w,n*.82/v.h),w=Math.max(1,Math.round(v.w*k)),h=Math.max(1,Math.round(v.h*k));
   ctx.save();ctx.translate(Math.round(n*.5),Math.round(n*.91));
   if(motion&&v.count===1){
    const bp=elapsed*2.8;ctx.rotate(Math.sin(bp*.5)*.022);ctx.scale(1-Math.sin(bp)*.03,1+Math.sin(bp)*.04);
   }
   ctx.drawImage(v.image,frame*v.cell+v.x,v.y,v.w,v.h,-Math.round(w/2),-h,w,h);
   ctx.restore();return true;
  }
  function visible(){return stage&&stage.canvas.isConnected&&!document.hidden&&!stage.canvas.closest('[hidden]')&&stage.canvas.getBoundingClientRect().width>0}
  function stop(){clearTimeout(timer);timer=0}
  function tick(){
   timer=0;if(!visible()||reduced.matches)return;
   const elapsed=(performance.now()-stage.since)/1000,v=layout(stage.id);
   if(v){const key=v.count>1?Math.floor(elapsed*v.fps):Math.floor(elapsed*15);if(key!==stage.last){stage.last=key;paint(stage.canvas,stage.id,elapsed,true)}}
   timer=setTimeout(tick,48);
  }
  function sync(){
   stop();if(!visible())return;
   stage.last=-1;paint(stage.canvas,stage.id,(performance.now()-stage.since)/1000,!reduced.matches,true);
   if(!reduced.matches)timer=setTimeout(tick,48);
  }
  function select(canvas,id){
   if(!stage||stage.canvas!==canvas||stage.id!==id){
    stage={canvas,id,since:performance.now(),last:-1};
    if(stageObserver)stageObserver.disconnect();
    if(typeof ResizeObserver==='function'){stageObserver=new ResizeObserver(sync);stageObserver.observe(canvas)}
    requestHero(id).then(()=>{if(stage?.canvas===canvas&&stage.id===id)sync()},()=>{});
   }
   sync();
  }
  function drawStatic(canvas,id){
   statics.set(canvas,id);
   if(!paint(canvas,id,0,false,true))requestHero(id).then(()=>{if(statics.get(canvas)===id)paint(canvas,id,0,false,true)},()=>{});
   requestAnimationFrame(()=>{if(canvas.isConnected&&statics.get(canvas)===id)paint(canvas,id,0,false,true)});
  }
  function resize(){
   if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{
    resizeFrame=0;sync();
    for(const c of document.querySelectorAll('#olHeroes canvas,#onlineSeats canvas,.ol-result-summary canvas')){const id=statics.get(c);if(id&&c.getBoundingClientRect().width)paint(c,id,0,false,true)}
   });
  }
  document.addEventListener('visibilitychange',resize);
  reduced.addEventListener?.('change',sync);window.addEventListener('resize',resize);
  const visibility=new MutationObserver(resize);
  for(const id of ['onlineLobby','onlineProfile']){const e=el(id);if(e)visibility.observe(e,{attributes:true,attributeFilter:['hidden','data-pane']})}
  return {select,drawStatic};
 }
 function portrait(canvas,id){
  qaPortraits??=makeQAPortraits();
  if(canvas.id==='olScene')qaPortraits.select(canvas,canvas.dataset.previewArt||id);else qaPortraits.drawStatic(canvas,id)
 }
 const thumbs=new Map()
 function icon(id){
  const img=node('canvas')
  img.width=img.height=80
  img.setAttribute('aria-hidden','true')
  portrait(img,id)
  return img
 }
 const roleNames={Frontliner:'Đấu sĩ',Marksman:'Xạ thủ',Assassin:'Sát thủ'}
 const roleOf=h=>roleNames[h.label]||h.label
 const flexible=h=>Boolean(h.suitForms?.length||h.passives?.some(p=>p.branch))
 const playstyles={
   frontliner: ['Áp sát · Khống chế', 'Dùng Địa chấn mở giao tranh rồi áp sát; Công lý rừng xanh mạnh khi giữ đối thủ trong vòng xoay.'],
   swordsman: ['Cơ động · Truy kích', 'Đòn thứ ba phóng kiếm khí xuyên địch. Lướt Q rồi dùng E hai lần để truy kích và hồi Q.'],
   ninja: ['Đổi hướng · Dồn lực', 'Quét Hoành Đao để làm chậm, rồi căn nhát bổ thứ ba của Tam Liên Trảm.'],
   jackpot: ["Xạ thủ · Vận may", "Quay 777 theo tình huống. Dễ nhận Bom và Kiếm khi giao tranh, đồ phòng thủ khi bị vây và Đùi gà khi ít máu."],
   pirate: ['Cận chiến · Pháo kích', 'Vung móc ba đòn, bắn súng hỏa mai và đại bác. Nhặt bom để bắn thêm một phát khi đại bác đang hồi.'],
   lancer: ['Giữ tầm · Xung phong', 'Đâm liên tiếp bằng Liên Thương. Dùng Thiết Kỵ đẩy đối thủ ra khỏi vị trí.'],
   'poker-man': ['Đa chất · Linh hoạt', 'Bấm Q bốc ngẫu nhiên 4 chất: Cơ/Rô phi bài tầm 210 (3 vạch lướt); Bích/Tép đánh gậy tầm 95 (4 vạch lướt) và đổi chiêu E theo chất.'],
   assassin: ['Cơ động · Kết liễu', 'Cuồng sát hồi máu đã mất và thể lực; Sát kiếm vừa đánh xa vừa lùi, gây thêm sát thương lên địch ít máu.'],
   windwalker: ['Tầm xa · Điều khiển gió', 'Phẩy quạt bắn ba lưỡi gió liên tiếp. Dùng lốc để giữ khoảng cách và đổi vị trí để đón quạt bay về.'],
   marksman: ['Giữ khoảng cách · Bắn dồn', 'Tên điện đẩy lùi, tạo khoảng trống; bật Song cuồng tiễn rồi bắn hai đòn thường trong thời hạn.'],
   druid: ['Trói · Độc · Linh hoạt', 'Bụi Gai Trói giữ chân trước khi dùng Bụi Gai Độc. Cấp 3 mở lựa chọn một trong ba nhánh cố định.'],
   bear: ['Áp sát · Khống chế vùng', 'Bụi Gai Kéo đưa địch về gần; dùng Dậm Chân để khống chế nhóm địch đang ở gần.'],
   wolf: ['Truy đuổi · Chảy máu', 'Huyết Lang luôn hoạt động; Vồ mồi áp sát và tung đòn thứ ba. Ô kỹ năng đầu là nội tại, không phải chiêu bấm.'],
   poison: ['Tầm xa · Sát thương theo thời gian', 'Giữ dạng Druid, tăng tầm đòn thường và kéo dài độc. Lên cấp tiếp để mở các lõi độc riêng.'],
 };
 function rangeText(basic){
  const ranged=basic.filter(m=>Number.isFinite(m.projectileRange))
  const values=ranged.length===basic.length?ranged.map(m=>m.projectileRange):basic.filter(m=>Number.isFinite(m.range)).map(m=>Math.round(m.range*1.78))
  if(!values.length)return '—'
  const lo=Math.min(...values),hi=Math.max(...values)
  return (lo===hi?lo:lo+'–'+hi)+(ranged.length===basic.length?' đv bay':' đv cận chiến')
 }
 const pct=v=>(100*(v||0)).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%'
 function picker(){
  const select=el('onlineHero'),filter=el('olHeroFilters'),profile=el('onlineProfile'),rosterTab=el('olRosterTab'),profileTab=el('olProfileTab'),roomToggle=el('olRoomToggle')
  let activeFilter='all',activeHero='',preview='base',exclusivesOpen=false
  const filters=['all','Đấu sĩ','Xạ thủ','Sát thủ','Linh hoạt']
  const matches=h=>activeFilter==='all'||activeFilter===roleOf(h)||activeFilter==='Linh hoạt'&&flexible(h)
  const visible=()=>HERO_LIST.filter(matches)
  function show(){
   const hero=onlineClass(select.value)
   if(activeHero!==hero.id){activeHero=hero.id;preview='base';exclusivesOpen=false}
   const branches=(hero.passives||[]).filter(p=>p.branch),suits=hero.suitForms||[]
   const branch=branches.find(p=>p.branch===preview)
   const suit=suits.find(p=>p.id===preview)||suits[0]
   let form=hero
   if(branch)form=hero.forms?.[branch.branch]?{...hero,...hero.forms[branch.branch]}:{...hero,basic:hero.basic.map(m=>({...m,projectileRange:branch.basicRange??m.projectileRange}))}
   else if(suit)form={...hero,basic:suit.basic,stamina:suit.stamina,skills:[hero.skills[0],suit.eSkill]}
   el('heroIndex').textContent=String(select.selectedIndex+1).padStart(2,'0')+' / '+HERO_LIST.length
   el('olRole').textContent=roleOf(hero)+(flexible(hero)?' · Linh hoạt':'')
   el('olSelectedName').textContent=hero.name
   el('olSelectedRole').textContent=el('olRole').textContent
   el('olSelectedSkills').replaceChildren(...hero.skills.map((sk,i)=>{const item=node('span');if(sk.icon){const img=node('img');img.src=sk.icon;img.alt='';item.append(img)}item.append(node('small',(sk.passiveSlot?'Nội tại':i?'E':'Q')+' · '+sk.name));return item}))
   const style=suit?.playstyle||playstyles[branch?.branch]||playstyles[hero.id]
   el('olPlaystyle').textContent=style?style.join(' · '):roleOf(hero)
   const options=branches.length?[{branch:'base',name:'Khởi đầu'},...branches]:suits
   const controls=el('olForms')
   controls.replaceChildren()
   controls.hidden=!options.length
   if(options.length){
    const label=node('small',branches.length?'Xem trước nhánh cấp 3 · chọn trong trận':'Xem trước chất bài · đổi bằng Q')
    const buttons=node('div',null,'ol-preview-tabs')
    for(const choice of options){
     const key=choice.branch||choice.id,btn=node('button',choice.name)
     btn.type='button'
     btn.dataset.preview=key
     btn.setAttribute('aria-pressed',String(key===(suit?.id||preview)))
     btn.onclick=()=>{preview=key;show();controls.querySelector('[data-preview="'+key+'"]')?.focus({preventScroll:true})}
     buttons.append(btn)
    }
    controls.append(label,buttons)
    if(branch)controls.append(node('p',roleOf(form)+' · '+branch.desc,'ol-branch-note'))
   }
   const basic=form.basic||[]
   const stats=[['HP',form.hp+' (+'+pct(form.hpPerLevel)+')'],['Đòn',basic.map(m=>m.damage).join('/')+' (+'+pct(form.dmgPerLevel)+')'],['Tốc',form.speed+' đv/s'],['Lướt',form.stamina+' vạch'],['Tầm',rangeText(basic)]]
   el('olStats').replaceChildren(...stats.map(([key,value])=>{const n=node('span');n.append(node('strong',key+' '),document.createTextNode(value));return n}))
   const skills=[]
   for(const [index,key] of ['Q','E'].entries()){
    const skill=form.skills?.[index]
    if(!skill)continue
    const card=node('div',null,'ol-skill'),info=node('div'),head=node('div',null,'ol-skill-head')
    if(skill.icon){const img=node('img');img.src=skill.icon;img.alt='';head.append(img)}
    info.append(node('small',skill.passiveSlot?'Nội tại':key+' · Hồi '+skill.cooldown.toLocaleString('vi-VN')+'s'),node('strong',skill.name))
    head.append(info);card.append(head)
    const hint=skill.hint||''
    card.append(node('p',hint+(branch?.branch==='poison'&&skill.status?.type==='poison'?' Độc I kéo dài thêm '+branch.poisonTicksExtra+' giây.':''),'ol-skill-desc'))
    skills.push(card)
   }
   el('olSkills').replaceChildren(...skills)
   const list=(hero.passives||[]).filter(p=>!p.branch&&(!branches.length||branch&&p.requires===branch.id))
   const upgrades=el('olExclusives');upgrades.replaceChildren()
   upgrades.hidden=!list.length
   upgrades.open=exclusivesOpen
   if(list.length){
    upgrades.append(node('summary','Lõi riêng · '+list.length+' nâng cấp độc quyền'))
    for(const passive of list){
     const row=node('article',null,'ol-exclusive'),content=node('div')
     if(passive.icon){const img=node('img');img.src=passive.icon;img.alt='';row.append(img)}
     content.append(node('strong','Cấp '+passive.minLevel+' · '+passive.name),node('p',passive.desc))
     row.append(content);upgrades.append(row)
    }
   }
   el('olScene').dataset.previewArt=hero.forms?.[branch?.branch]?.id||hero.id
   portrait(el('olScene'),hero.id)
   for(const [id,img] of thumbs)img.parentNode.setAttribute('aria-pressed',String(id===hero.id))
  }
  function choose(id){
   select.value=id
   show()
  }
  function applyFilter(){
   for(const btn of filter.children)btn.setAttribute('aria-pressed',String(btn.dataset.filter===activeFilter))
   for(const [id,img] of thumbs)img.parentNode.hidden=!matches(onlineClass(id))
   const list=visible()
   el('olVisibleCount').textContent=list.length+' tướng'
   if(list.length&&!list.some(h=>h.id===select.value))choose(list[0].id)
  }
  for(const name of filters){
   const btn=node('button',name==='all'?'Tất cả':name)
   btn.type='button';btn.dataset.filter=name
   btn.onclick=()=>{activeFilter=name;applyFilter()}
   filter.append(btn)
  }
  for(const hero of HERO_LIST){
   const btn=node('button'),img=icon(hero.id)
   btn.type='button';btn.title=hero.name+' · '+roleOf(hero)
   btn.setAttribute('aria-label',btn.title)
   btn.append(img,node('strong',hero.name),node('small',roleOf(hero)+(flexible(hero)?' · Linh hoạt':'')))
   btn.onclick=()=>choose(hero.id)
   thumbs.set(hero.id,img);el('olHeroes').append(btn)
  }
  for(const [id,step] of [['olPrev',-1],['olNext',1]])el(id).onclick=()=>{
   const list=visible(),index=list.findIndex(h=>h.id===select.value)
   if(list.length)choose(list[(index+step+list.length)%list.length].id)
  }
  select.addEventListener('change',()=>{activeFilter='all';applyFilter();show()})
  el('olExclusives').addEventListener('toggle',()=>{exclusivesOpen=el('olExclusives').open})
  function pane(name){
   profile.dataset.pane=name
   rosterTab.setAttribute('aria-pressed',String(name==='roster'))
   profileTab.setAttribute('aria-pressed',String(name==='profile'))
   el(name==='roster'?'olRosterPane':'olPickerPane').scrollTop=0
  }
  rosterTab.onclick=()=>pane('roster')
  profileTab.onclick=()=>pane('profile')
  const roomFind=profile.querySelector('.ol-find')
  roomFind.open=true
  roomToggle.onclick=()=>{const expanded=profile.dataset.roomOpen!=='true';profile.dataset.roomOpen=String(expanded);roomToggle.setAttribute('aria-expanded',String(expanded));roomToggle.textContent=expanded?'Phòng ▾':'Phòng ▴';roomFind.open=true}
  applyFilter()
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
  const mapLabel=el('onlineRoomMap');if(mapLabel)mapLabel.textContent='Bản đồ: '+({random:'Ngẫu nhiên',classic:'Rừng',crater:'Miệng Núi Lửa'}[r.mapPreference]||'Ngẫu nhiên');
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
 let peerSeq=0
 const peerTimers=new Map()
 function peerReset(){
  peerSeq=0
  for(const timer of peerTimers.values())clearTimeout(timer)
  peerTimers.clear()
  for(const id of ['olPeerLobby','olPeerMatch','olPeerLoading'])el(id)?.replaceChildren()
 }
 function peerStatus(m){
  const labels={disconnected:'mất kết nối',reconnected:'đã kết nối lại',left:'đã rời phòng'}
  if(!Number.isSafeInteger(m?.seq)||m.seq<=peerSeq||typeof m.name!=='string'||m.name.length<1||m.name.length>24||!Object.hasOwn(labels,m.status))return
  const loading=el('onlineLoading'),loadingVisible=loading&&!loading.hidden,playing=!el('matchScreen').hidden,id=loadingVisible?'olPeerLoading':playing?'olPeerMatch':'olPeerLobby'
  let box=el(id)
  if(!box){
   box=node('div',null,'ol-peer-notices');box.id=id;box.setAttribute('aria-live','polite');box.setAttribute('aria-relevant','additions')
   if(loadingVisible)loading.querySelector('.ol-load-card').append(box)
   else if(playing)el('matchScreen').querySelector('.arena').append(box)
   else el('olHint').after(box)
  }
  peerSeq=m.seq
  const row=node('div',null,'ol-peer-notice'),name=node('b',m.name)
  row.dataset.status=m.status;name.dir='auto'
  row.append(name,document.createTextNode(' '+labels[m.status]))
  box.append(row)
  while(box.children.length>3){const first=box.firstElementChild;clearTimeout(peerTimers.get(first));peerTimers.delete(first);first.remove()}
  peerTimers.set(row,setTimeout(()=>{row.remove();peerTimers.delete(row)},4500))
 }
 function status(s){
  if(['idle','allocating','closed','ended'].includes(s))peerReset()
  el('onlineLobby').dataset.phase=s
  el('olSignal').textContent=({preparing:'Đang tải…',playing:'Đã kết nối',offline:'Mất mạng',reconnecting:'Đang nối lại…',ended:'Kết thúc'})[s]||''
 }
 function ping(ms){el('olSignal').textContent=Math.round(ms)+' ms'}
 return {picker,room,result,status,ping,peerStatus}
})()
