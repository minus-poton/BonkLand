()=>{
 const rows=[],oldLeft=left,oldTop=topRow,cells=tiles.slice(),ix=32,iy=32,X=ix*T,Y=iy*T
 const check=(id,ok,actual)=>rows.push({id,ok,actual})
 const cast=(x,y,dx,dy,n)=>arrowWallDistance({x,y,dx,dy},n)
 try{
  left=topRow=0
  for(const sx of [-1,1])for(const sy of [-1,1])for(const slope of [.5,1,2])for(const offset of [-.000001,0,.000001])for(const mask of [0,1,2,3]){
   tiles.fill(0)
   const dx=sx/Math.hypot(1,slope),dy=sy*slope/Math.hypot(1,slope),c=ix-(sx>0?1:0),r=iy-(sy>0?1:0),lead=41
   if(mask&1)tiles[r*W+c+sx]=6
   if(mask&2)tiles[(r+sy)*W+c]=6
   const x=X-dx*lead,y=Y-dy*lead+sy*offset,stop=offset===0?mask===3:Boolean(mask&(offset>0?2:1))
   const a=cast(x,y,dx,dy,2*lead)
   const key=[sx,sy,slope,offset,mask].join('/')
   check('ray '+key,stop===Number.isFinite(a)&&(!stop||Math.abs(a-lead)<.000004),Number.isFinite(a)?a:null)
   for(const n of [2,3,12]){
    let px=x,py=y,caught=false
    for(let j=0;j<n;j++){
     const step=2*lead/n
     if(cast(px,py,dx,dy,step)<=step){caught=true;break}
     px+=dx*step;py+=dy*step
    }
    check('split '+n+' '+key,caught===stop,caught)
   }
   if(!offset){
    const d=cast(X,Y,dx,dy,lead)
    check('vertex '+key,(mask===3?d===0:d===Infinity),Number.isFinite(d)?d:null)
   }
  }
  tiles.fill(0);tiles[iy*W+ix]=6
  for(const [x,y,dx,dy,want] of [[X-10,Y+4,1,0,10],[X+T+10,Y+4,-1,0,10],[X+4,Y-10,0,1,10],[X+4,Y+T+10,0,-1,10],[X+4,Y+4,1,0,0],[X-10,Y-4,1,0,Infinity]]){
   const d=cast(x,y,dx,dy,25);check('axial '+[x,y,dx,dy],d===want,Number.isFinite(d)?d:null)
  }
 }finally{for(let i=0;i<cells.length;i++)tiles[i]=cells[i];left=oldLeft;topRow=oldTop}
 return {rows,fail:rows.filter(r=>!r.ok)}
}
