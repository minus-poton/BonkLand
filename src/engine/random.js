function randomStream(seed){
 let state=seed>>>0
 return ()=>{
  state=(state+0x6D2B79F5)>>>0
  let t=Math.imul(state^(state>>>15),state|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
const visualRandom=randomStream(Math.random()*4294967296)
const audioRandom=randomStream(Math.random()*4294967296)
const defaultRandom=()=>Math.random()
let simulationRandom=defaultRandom
