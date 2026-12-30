const ALPHABET="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const SLOTS=10, MIN_HUMANS=2;
const BOT_NAMES=["Mây Trôi","Gió Nồm","Hổ Con","Bánh Bao","Mầm Xanh","Sấm Nhỏ","Mèo Mun","Cá Bống","Mía Ngọt","Đá Cuội","Sao Mai","Mộc Miên","Nâu Đất","Trăng Non","Mưa Rào","Gấu Trúc","Bình Minh","Bạc Hà","Tre Non","Ong Nhỏ","Sương Lam","Hạt Dẻ","Gạo Nếp","Đom Đóm"];
function naturalIndex(size,rng){const v=rng();if(!(v>=0&&v<1))throw new Error("invalid random value");return Math.floor(v*size);}
function secureRandom(){return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;}
function sampleUnique(pool,n,rng){const candidates=pool.slice(),arr=[];while(arr.length<n&&candidates.length){const i=naturalIndex(candidates.length,rng);arr.push(candidates[i]);candidates.splice(i,1);}return arr;}
export function makeRoomCode(occupied,rng=secureRandom){for(let k=0;k<32;k++){let code="";for(let i=0;i<6;i++)code+=ALPHABET[naturalIndex(ALPHABET.length,rng)];if(!occupied(code))return code;}throw new Error("room code unavailable");}
function normName(v){return String(v??"").trim().normalize("NFC");}
export class Lobby {
  constructor({mode,host=null,quickCountdownMs=5000,rng=secureRandom,heroIds}){
    if(!['quick','private'].includes(mode))throw new Error("unknown mode");
    if(!Array.isArray(heroIds)||heroIds.length<1||new Set(heroIds).size!==heroIds.length)throw new Error("invalid hero catalog");
    Object.assign(this,{mode,host,quickCountdownMs,rng,heroIds:heroIds.slice(),members:new Map(),phase:"waiting",startAt:null,roster:null});
  }
  join({id,name,hero},now){
    if(this.phase!=="waiting")return "started";
    if(typeof id!=="string"||!id||id.length>128||this.members.has(id))return "invalid_or_duplicate";
    if(this.members.size>=SLOTS)return "full";
    name=normName(name);
    if(!name||name.length>24||/[\u0000-\u001f\u007f]/.test(name)||!this.heroIds.includes(hero))return "invalid_profile";
    if([...this.members.values()].some(m=>m.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi')))return "name_used";
    this.members.set(id,{id,name,hero,kind:"human"});
    if(this.mode==="private"&&(!this.host||!this.members.has(this.host)))this.host=id;
    if(this.mode==="quick"&&this.members.size>=MIN_HUMANS)this.startAt=this.members.size===SLOTS?now:(this.startAt??now+this.quickCountdownMs);
    return "joined";
  }
  leave(id){
    if(this.phase!=="waiting")return "started";
    if(!this.members.delete(id))return "not_found";
    if(this.mode==="private"&&id===this.host)this.host=this.members.keys().next().value??null;
    if(this.members.size<MIN_HUMANS)this.startAt=null;
    return "left";
  }
  eligible(now,actor=null){if(this.phase!=="waiting"||this.members.size<MIN_HUMANS)return false;return this.mode==="private"?actor===this.host:this.startAt!==null&&now>=this.startAt;}
  start(now,actor=null){
    if(!this.eligible(now,actor))return null;
    const humans=[...this.members.values()].map(p=>({...p})),count=SLOTS-humans.length;
    const used=new Set(humans.map(p=>p.name.toLocaleLowerCase("vi")));
    const names=sampleUnique(BOT_NAMES.filter(n=>!used.has(n.toLocaleLowerCase("vi"))),count,this.rng);
    const heroes=[];while(heroes.length<count)heroes.push(...sampleUnique(this.heroIds,Math.min(count-heroes.length,this.heroIds.length),this.rng));
    const bots=names.map((name,i)=>({id:"bot:"+i,name,hero:heroes[i],kind:"bot"}));
    this.roster=Object.freeze([...humans,...bots].map(Object.freeze));
    this.phase="started";this.startAt=null;return this.roster;
  }
}
