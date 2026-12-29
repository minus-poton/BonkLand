async function loadArenaItemSounds(ctx,output,base='assets/arena/items/sfx/'){
  const cues={
    chip:['active'],
    magnet:['active','pull'],
    shield:['active','hit','end'],
    'banana-peel':['active','hit','land'],
    'giant-mushroom':['active','end'],
    sword:['active','hit'],
    'morph-charm':['active','end']
  }
  const names=['pickup',...Object.entries(cues).flatMap(([id,events])=>events.map(event=>id+'-'+event))]
  const buffers=new Map()
  await Promise.allSettled(names.map(async name=>{
    const response=await fetch(base+name+'.wav')
    if(!response.ok)throw new Error(response.url)
    buffers.set(name,await ctx.decodeAudioData(await response.arrayBuffer()))
  }))
  let nextPull=0,nextShield=0
  return (id,event,volume=1,pan=0)=>{
    const buffer=buffers.get(event==='pickup'?'pickup':id+'-'+event)
    if(!buffer||volume<=0)return
    if(id==='shield'&&event==='hit'){
      if(ctx.currentTime<nextShield)return
      nextShield=ctx.currentTime+Math.max(.45,buffer.duration)
      volume*=.48
    }
    if(event==='pull'){
      const grouped=ctx.currentTime<nextPull
      nextPull=ctx.currentTime+Math.max(.4,buffer.duration)
      if(grouped)return
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    source.buffer=buffer
    gain.gain.value=Math.min(1,volume)
    source.connect(gain)
    if(ctx.createStereoPanner&&pan){
      const stereo=ctx.createStereoPanner()
      stereo.pan.value=Math.max(-1,Math.min(1,pan))
      gain.connect(stereo).connect(output)
    }else gain.connect(output)
    source.start()
    return source
  }
}
