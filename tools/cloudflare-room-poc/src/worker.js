import { DurableObject } from 'cloudflare:workers';

const MAX = 4;
const STRESS_MAX = 10;
const APP = "bonkland-room-v1";
const AUTH_PROTO = "bonk-v1";
const RATE = 20;
const BURST = 4;
const PAGE = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BonkLand · thử phòng online</title><style>
body{margin:auto;max-width:48rem;padding:24px;background:#13291f;color:#f6f4ec;font:16px system-ui}h1{font-size:1.5rem}button,input,select{font:inherit;padding:9px;border-radius:8px}button{background:#dcb664;border:0;color:#13291f;margin:4px}input,select{max-width:100%;box-sizing:border-box}canvas{width:100%;background:#b1d85b;border-radius:12px;display:block;margin:15px 0}small{color:#cfdacb}output{display:block;margin:12px 0;white-space:pre-wrap}</style>
<h1>BonkLand · kiểm kết nối phòng đấu</h1><p>Phòng alpha 4 người, beta 10 người; chưa tích hợp chiến đấu. Dùng cùng mã mời để vào cùng phòng. WASD để thử đồng bộ vị trí.</p>
<label>Mã mời <input id="token" type="password" autocomplete="off"></label> <label>Phòng <select id="room"><option>alpha</option><option>beta</option></select></label><button id="join">Vào phòng</button><button id="leave">Rời phòng</button><button id="ping">Đo ping</button>
<output id="status">Chưa kết nối</output><canvas id="board" width="720" height="400"></canvas><small>Đây là thử nghiệm mạng độc lập, không phải trận BonkLand thật.</small>
<script>
let s,players=[],me='',seq=0,keys=new Set(),timer,lastPing;const status=document.querySelector('#status'),c=document.querySelector('#board'),g=c.getContext('2d');
function redraw(){g.clearRect(0,0,c.width,c.height);for(const [i,p] of players.entries()){g.fillStyle=p.id===me?'#204bfb':['#f56653','#843dbc','#ffb419'][i%3];g.beginPath();g.arc(p.x/1000*c.width,p.y/1000*c.height,10,0,Math.PI*2);g.fill();g.fillStyle='#13291f';g.fillText(p.id.slice(0,6),p.x/1000*c.width-10,p.y/1000*c.height-14);}}
function send(o){if(s&&s.readyState===1)s.send(JSON.stringify(o))}
function stop(){clearInterval(timer);if(s)s.close();s=null;players=[];redraw();}
document.querySelector('#join').onclick=()=>{stop();seq=0;const token=document.querySelector('#token').value.trim();if(!/^[A-Za-z0-9_-]{8,128}$/.test(token)){status.textContent='Mã mời không đúng';return;} const u=(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/room/'+document.querySelector('#room').value;s=new WebSocket(u,['bonk-v1',token]);let active=s;status.textContent='Đang kết nối…';s.onopen=()=>{if(s!==active)return;timer=setInterval(()=>{const dx=(keys.has('d')?1:0)-(keys.has('a')?1:0),dy=(keys.has('s')?1:0)-(keys.has('w')?1:0);if(dx||dy)send({t:'move',seq:++seq,dx,dy});},55);};s.onmessage=e=>{if(s!==active)return;const o=JSON.parse(e.data);if(o.t==='welcome')me=o.id;if(o.t==='state'||o.t==='welcome'){players=o.players;status.textContent='Đã vào phòng · '+players.length+'/'+(document.querySelector('#room').value==='beta'?10:4)+' người';redraw();}if(o.t==='pong'){status.textContent='Đã vào phòng · '+players.length+'/'+(document.querySelector('#room').value==='beta'?10:4)+' người · ping '+Math.round(performance.now()-lastPing)+'ms';}if(o.t==='error'){status.textContent=o.code;}};s.onerror=()=>{if(s===active)status.textContent='Không kết nối được';};s.onclose=e=>{if(s!==active)return;clearInterval(timer);players=[];redraw();status.textContent='Đã ngắt kết nối ('+e.code+')';};};
document.querySelector('#leave').onclick=()=>{stop();status.textContent='Đã rời phòng';};document.querySelector('#ping').onclick=()=>{lastPing=performance.now();send({t:'ping',seq:++seq});};window.addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT')keys.add(e.key.toLowerCase());});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
</script></html>`;
function json(obj,status=200){return Response.json(obj,{status,headers:{'cache-control':'no-store'}})}
function authorized(request,secret){if(typeof secret!=='string'||secret.length<8)return false;const protocols=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(x=>x.trim());return protocols[0]===AUTH_PROTO&&protocols.length===2&&protocols[1]===secret;}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(!env.PUBLIC_HOST||url.hostname!==env.PUBLIC_HOST)return new Response('Not found',{status:404,headers:{'cache-control':'no-store'}});
    const p=url.pathname;
    if(p==='/')return new Response(PAGE,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
    if(p==='/health')return json({service:APP,mode:'network-only',roomLimit:MAX,stressRoomLimit:STRESS_MAX});
    const match=/^\/room\/(alpha|beta)$/.exec(p);
    if(!match)return json({error:'not_found'},404);
    if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return json({error:'websocket_required'},426);
    if(!authorized(request,env.TEST_TOKEN))return json({error:'forbidden'},403);
    return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(request);
  }
};
export class Room extends DurableObject {
  constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;}
  live(now=Date.now()){return this.ctx.getWebSockets().filter(s=>s.readyState===1&&s.deserializeAttachment()?.end>now)}
  state(sockets=this.live()){return sockets.map(s=>{const {id,x,y}=s.deserializeAttachment();return {id,x,y};})}
  send(s,o){try{s.send(JSON.stringify(o));}catch{}}
  broadcast(sockets=this.live()){const players=this.state(sockets);for(const s of sockets)this.send(s,{t:'state',players});}
  async fetch(request){
    const now=Date.now();
    const existing=this.live(now);
    const cap=new URL(request.url).pathname.endsWith('/beta')?STRESS_MAX:MAX;
    if(existing.length>=cap)return json({error:'room_full'},429);
    const end=existing.length?existing[0].deserializeAttachment().end:now+Math.max(1000,Math.min(360000,Number(this.env.ROOM_MS)||360000));
    const [client,server]=Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({id:crypto.randomUUID(),x:150+(existing.length%5)*175,y:existing.length>=5?650:350,end,seq:0,tokens:BURST,refill:now,strikes:0});
    if(existing.length===0)await this.ctx.storage.setAlarm(end);
    this.send(server,{t:'welcome',id:server.deserializeAttachment().id,players:this.state(),end});
    this.broadcast();
    return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':AUTH_PROTO}});
  }
  async webSocketMessage(ws,msg){
    const now=Date.now(),a=ws.deserializeAttachment();
    if(!a||now>=a.end){ws.close(1000,'match ended');return;}
    if(typeof msg!=='string'||msg.length>256){ws.close(1009,'message too large');return;}
    a.tokens=Math.min(BURST,a.tokens+Math.max(0,now-a.refill)*RATE/1000);
    a.refill=now;
    if(a.tokens<1){a.strikes=(a.strikes||0)+1;ws.serializeAttachment(a);if(a.strikes>=8)ws.close(1008,'rate exceeded');else this.send(ws,{t:'error',code:'rate_limited'});return;}
    a.tokens-=1;a.strikes=0;
    let p;try{p=JSON.parse(msg);}catch{ws.serializeAttachment(a);this.send(ws,{t:'error',code:'bad_json'});return;}
    if(!p||typeof p!=='object'||!Number.isSafeInteger(p.seq)||p.seq<=a.seq||p.seq>a.seq+1000){ws.serializeAttachment(a);this.send(ws,{t:'error',code:'bad_sequence'});return;}
    if(p.t!=='ping'&&(p.t!=='move'||![-1,0,1].includes(p.dx)||![-1,0,1].includes(p.dy))){ws.serializeAttachment(a);this.send(ws,{t:'error',code:'bad_input'});return;}
    a.seq=p.seq;
    if(p.t==='ping'){ws.serializeAttachment(a);this.send(ws,{t:'pong',seq:p.seq});return;}
    let n=Math.max(1,Math.hypot(p.dx,p.dy));const clamp=x=>Math.max(0,Math.min(1000,x));
    a.x=clamp(a.x+8*p.dx/n);a.y=clamp(a.y+8*p.dy/n);ws.serializeAttachment(a);
    this.send(ws,{t:'ack',seq:p.seq});this.broadcast();
  }
  async departed(ws){const sockets=this.live().filter(s=>s!==ws);this.broadcast(sockets);if(!sockets.length)await this.ctx.storage.deleteAlarm();}
  async webSocketClose(ws,code,reason){try{ws.close(code,reason);}catch{}await this.departed(ws);}
  async webSocketError(ws){try{ws.close(1011,'socket error');}catch{}await this.departed(ws);}
  async alarm(){const now=Date.now();for(const s of this.ctx.getWebSockets()){if(s.deserializeAttachment()?.end<=now)try{s.close(1000,'match ended');}catch{}}}
}
