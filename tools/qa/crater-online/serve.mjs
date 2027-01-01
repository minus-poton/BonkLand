import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'

function engine(name,hash){
  const source=readFileSync(new URL('../../../src/engine/'+name+'.js',import.meta.url),'utf8').replaceAll('\r\n','\n')
  if(!createHash('sha256').update(source).digest('hex').startsWith(hash))throw Error('Review render boundaries for '+name)
  return (start,end)=>{
    const a=source.indexOf(start),b=source.indexOf(end,a+1)
    if(a<0||b<0)throw Error(start)
    return source.slice(a,b)
  }
}

const crater=engine('crater','8aacf372fd75')
const arena=engine('arena','c2fdb7f42104')
const effects=engine('vfx','b3469e55bd99')
const render=[
  'export async function makePainter(g){',
  'const headless=false, W=86,H=58,T=80,p=null,cell=()=>-1',
  'let time,tiles,left,topRow,camX,camY,list,storms',
  'const worldScreenOffset=()=>({x:-camX,y:-camY})',
  arena('function healthSegments','function radarMarks'),
  'const wild={healthSegments}',
  'const chiefTrail=(()=>{',
  effects('function chiefTrail','function chiefRock'),
  'return (_, ...args)=>chiefTrail(...args)})()',
  crater('let D=','const tracks='),
  crater('const sizes=','const selector='),
  crater('const artKeys=','if(!headless&&location'),
  crater('const types=','function add('),
  crater('const dir=o','function rex('),
  crater('const meteorRadius=','\n'),
  crater('function img(',' if(o.victim){'),
  ' }',
  crater(' g.restore()\n if(o.hp){\n  const rex=', 'let prepared='),
  'await loadArt(images)',
  'return function paint(frame){',
  'if(tiles!==frame.tiles)terrain=null',
  ';({time,tiles,left,topRow,camX,camY,list,storms}=frame)',
  'g.save()',
  'try{',
  'g.translate(-camX,-camY)',
  'floor()',
  'const col=Math.floor(camX/T), row=Math.floor(camY/T)',
  'for(let y=Math.max(topRow,row-1);y<Math.min(H-topRow,row+12);y++)',
  'for(let x=Math.max(left,col-1);x<Math.min(W-left,col+17);x++){',
  'const k=y*W+x',
  'if(tiles[k]>=5)tile(tiles[k],k,x*T,y*T)',
  '}',
  'for(const actor of list)draw(actor)',
  'for(const actor of list)if(actor.ownEscape){',
  'const {clicks,pulse}=actor.ownEscape',
  'rexFX(g,"escape",actor.x,actor.y-200,clicks/18,0,time-pulse<.07)',
  '}',
  '}finally{g.restore();list=storms=null}',
  '}}'
].join('\n')
if(/drawCaptured|\.target\b|\.land\b|Math.random|\brnd\(/.test(render))throw Error('Unexpected dependency')
const files=new Map([
  ['/painter.mjs',['text/javascript',render]],
  ['/', ['text/html',readFileSync(new URL('fixture.html',import.meta.url))]],
  ['/renderer.mjs',['text/javascript',readFileSync(new URL('renderer.mjs',import.meta.url),'utf8')]]
])
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  if(files.has(path)){
    const [type,data]=files.get(path)
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(data)
  }else if(/^\/assets\/crater\/[\w-]+\.(png|webp)$/.test(path)){
    try{
      const bytes=readFileSync(new URL('../../..'+path,import.meta.url))
      res.writeHead(200,{'Content-Type':'image/'+path.split('.').pop()}).end(bytes)
    }catch{res.writeHead(404).end()}
  }else res.writeHead(404).end()
})
server.listen(Number(process.argv[2]??8176),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
