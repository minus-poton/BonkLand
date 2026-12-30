(() => {
 const nativeDrawFloor=drawFloor;
 let cachedSource=null,ground=null;
 function makeGround(){
  const canvas=document.createElement('canvas');
  canvas.width=64*4;canvas.height=64*6;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingEnabled=false;
  for(let tile=0;tile<6;tile++){
   ctx.drawImage(atlas,(tile===5?7:tile)*64,0,64,64,0,tile*64,64,64);
   const image=ctx.getImageData(0,tile*64,64,64),d=image.data;
   for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2];
    if(tile===5){
     d[i]=r*.54+12;d[i+1]=g*.47+6;d[i+2]=b*.61+26;
    }else if(g>r*1.035&&g>b*1.12){
     d[i]=r*.73+7;d[i+1]=g*.72+8;d[i+2]=b*.56+42;
    }else{
     d[i]=r*.82+13;d[i+1]=g*.78+10;d[i+2]=b*.73+12;
    }
   }
   ctx.putImageData(image,0,tile*64);
   for(let v=1;v<4;v++){
    const x=v*64,y=tile*64;
    if(tile===5){
     ctx.save();ctx.translate(x+(v&1?64:0),y+(v&2?64:0));
     ctx.scale(v&1?-1:1,v&2?-1:1);
     ctx.drawImage(canvas,0,y,64,64,0,0,64,64);ctx.restore();
    }else{
     ctx.drawImage(canvas,0,y,64,64,x,y,64,64);
     if(tile!==0)continue;
     if(v===1){
      const light=ctx.createRadialGradient(x+30,y+30,1,x+30,y+30,27);
      light.addColorStop(0,'#d1c27a29');light.addColorStop(1,'#d1c27a00');
      ctx.fillStyle=light;ctx.fillRect(x,y,64,64);
      ctx.fillStyle='#b4ac6e58';ctx.fillRect(x+24,y+30,7,2);ctx.fillRect(x+27,y+28,7,2);
      ctx.fillRect(x+35,y+42,3,2);ctx.fillRect(x+39,y+45,2,1);
      ctx.fillStyle='#745d4052';ctx.fillRect(x+27,y+32,4,1);ctx.fillRect(x+19,y+19,2,2);
     }else if(v===2){
      const moss=ctx.createRadialGradient(x+35,y+33,1,x+35,y+33,25);
      moss.addColorStop(0,'#35584024');moss.addColorStop(1,'#35584000');
      ctx.fillStyle=moss;ctx.fillRect(x,y,64,64);
      ctx.fillStyle='#44694962';ctx.fillRect(x+40,y+19,4,2);ctx.fillRect(x+42,y+17,2,3);
      ctx.fillRect(x+19,y+39,4,2);ctx.fillRect(x+21,y+37,2,2);
      ctx.fillStyle='#c0b97632';ctx.fillRect(x+33,y+23,2,1);
     }else{
      ctx.fillStyle='#baa87555';ctx.fillRect(x+24,y+40,13,3);ctx.fillRect(x+27,y+37,12,3);
      ctx.fillRect(x+30,y+35,7,2);ctx.fillRect(x+24,y+43,8,2);
      ctx.fillStyle='#88724755';ctx.fillRect(x+25,y+44,7,1);ctx.fillRect(x+39,y+39,2,2);
      ctx.fillStyle='#d1bf8656';ctx.fillRect(x+29,y+38,5,1);ctx.fillRect(x+16,y+33,2,2);
     }
    }
   }
  }

  return Array.from({length:24},(_,i)=>{
   const tile=document.createElement('canvas');
   tile.width=tile.height=64;
   tile.getContext('2d').drawImage(canvas,(i%4)*64,Math.floor(i/4)*64,64,64,0,0,64,64);
   tile.addEventListener('contextrestored',()=>{ground=null;cachedSource=null;floorLeft=-1;});
   return tile;
  });
 }
 function variation(x,y,id){
  if(id!==0)return 0;
  let h=Math.imul(x+1,73856093)^Math.imul(y+1,19349663);
  h=Math.imul(h^(h>>>16),0x45d9f3b);h=(h^(h>>>16))>>>0;
  let region=Math.imul(Math.floor(x/5)+1,0x165667b1)^Math.imul(Math.floor(y/5)+1,0x27d4eb2d);
  region=(region^(region>>>16))>>>0;
  if((h&15)>((region&3)===0?8:4))return 0;
  return (region%3)+1;
 }
 function edge(ctx,x,y,side){
  const horiz=side<2;
  const dx=horiz?x:x+(side===3?T-5:0),dy=horiz?y+(side===1?T-5:0):y;
  ctx.fillStyle='#4a243b';ctx.fillRect(dx,dy,horiz?T:5,horiz?5:T);
  ctx.fillStyle='#dfaa63';ctx.fillRect(dx+(horiz?0:2),dy+(horiz?2:0),horiz?T:1,horiz?1:T);
 }
 drawFloor=function(){
  if(!atlas||!atlas.width)return nativeDrawFloor();
  if(cachedSource!==atlas||!ground){
   try{ground=makeGround();cachedSource=atlas;floorLeft=-1;}
   catch{return nativeDrawFloor();}
  }
  if(floorLeft!==left||floorTop!==topRow||camX<floorX+T||camY<floorY+T||
     camX+1200>floorX+floorLayer.width-T||camY+800>floorY+floorLayer.height-T){
   floorLeft=left;floorTop=topRow;
   const col=Math.floor(camX/T)-3,row=Math.floor(camY/T)-3;
   floorX=col*T;floorY=row*T;
   const ctx=floorCtx;
   ctx.imageSmoothingEnabled=false;
   ctx.clearRect(0,0,floorLayer.width,floorLayer.height);
   for(let j=0;j<16;j++)for(let i=0;i<21;i++){
    const x=col+i,y=row+j,px=i*T,py=j*T;
    if(x<left||x>=W-left||y<topRow||y>=H-topRow){
     ctx.drawImage(ground[20+((x&1)|((y&1)<<1))],px,py,T,T);
    }else{
     const id=tiles[y*W+x],variant=variation(x,y,id);
     ctx.drawImage(ground[(id>=5?0:id)*4+variant],px,py,T,T);
     if(left||topRow){
      if(y===topRow)edge(ctx,px,py,0);
      if(y===H-topRow-1)edge(ctx,px,py,1);
      if(x===left)edge(ctx,px,py,2);
      if(x===W-left-1)edge(ctx,px,py,3);
     }
    }
   }
  }
  g.drawImage(floorLayer,floorX,floorY);
 }
})();
