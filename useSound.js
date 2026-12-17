import {ref,onMounted,onUnmounted} from 'vue'

// Composició original «Sota les arrels». Cada compàs dura sis pulsacions.
const score=[
 [38,45,53,69,72,76,74],[34,41,50,65,69,72,0],
 [41,48,57,67,69,0,65],[36,43,52,64,67,62,0],
 [31,43,50,70,69,65,62],[38,45,53,64,65,69,0],
 [34,41,50,72,69,65,67],[33,40,52,64,61,0,0],
 [38,45,53,74,76,77,81],[41,48,57,79,76,72,0],
 [36,43,52,67,72,76,74],[34,41,50,70,65,0,62],
 [31,43,50,65,69,70,74],[33,40,49,73,69,64,0],
 [38,45,53,65,64,62,57],[38,45,52,69,65,0,0]
]
export function useSound(){
 const music=ref(true), effects=ref(true), ready=ref(false)
 try{[music.value,effects.value]=JSON.parse(localStorage.getItem('hn-audio'))||[true,true]}catch{}
 let ctx,bus,fx,clock,bar=0,next=0,last=-1
 function voice(dest,note,time,length,volume,attack,wave='sine',detune=0){
  const osc=ctx.createOscillator(),amp=ctx.createGain()
  osc.type=wave
  osc.frequency.value=440*2**((note-69)/12)
  osc.detune.value=detune
  amp.gain.setValueAtTime(0,time)
  amp.gain.linearRampToValueAtTime(volume,time+attack)
  amp.gain.exponentialRampToValueAtTime(.00001,time+length)
  osc.connect(amp).connect(dest)
  osc.start(time);osc.stop(time+length)
 }
 function schedule(){
  if(next>ctx.currentTime+.35)return
  next=Math.max(next,ctx.currentTime+.025)
  const chord=score[bar++%score.length]
  chord.slice(0,3).forEach((n,i)=>{
   for(const cents of [-5,5])voice(bus,n,next+i*.15,10,.027,1.9,'triangle',cents)
  })
  chord.slice(3).forEach((n,i)=>{
   if(!n)return
   const t=next+[0,1.38,2.07,3.45][i]
   voice(bus,n,t,4.6,.078,.013)
   voice(bus,n+12,t,2,.017,.007,'sine',3)
   voice(bus,n+19,t,1.2,.009,.006)
  })
  next+=4.14
 }
 function start(){
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ctx=new Audio()
   bus=ctx.createGain();fx=ctx.createGain()
   bus.gain.value=music.value?.65:0
   fx.gain.value=effects.value?.7:0
   bus.connect(ctx.destination);fx.connect(ctx.destination)
   const echo=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*3,ctx.sampleRate)
   for(let c=0;c<2;c++){
    const a=ir.getChannelData(c)
    for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**4
   }
   echo.buffer=ir
   bus.connect(echo).connect(ctx.destination)
   schedule();clock=setInterval(schedule,200)
  }
  ctx.resume().then(()=>ready.value=ctx.state==='running').catch(()=>{})
 }
 function toggle(which){
  start()
  which.value=!which.value
  if(ctx)(which===music?bus:fx).gain.setTargetAtTime(which.value?.65:0,ctx.currentTime,.045)
  try{localStorage.setItem('hn-audio',JSON.stringify([music.value,effects.value]))}catch{}
 }
 function chime(e){
  const b=e.target.closest('button:not(:disabled),summary,.atlas g:not(.locked)')
  if(!b||b.contains(e.relatedTarget)||!effects.value||!ctx||ctx.state!=='running')return
  const t=ctx.currentTime
  if(t-last<.085)return
  last=t
  const n=[74,77,81,84][Array.from(b.parentElement.children).indexOf(b)%4]
  voice(fx,n,t,.36,.065,.008)
  voice(fx,n+12,t+.014,.21,.023,.005)
 }
 function activate(e){
  if(e.target.closest?.('[data-audio],.access,.skip,dialog')||e.type==='keydown'&&!['Enter',' '].includes(e.key))return
  if(ctx?.state!=='running')start()
  if(e.pointerType==='touch'||!ready.value)chime(e)
 }
 const events={pointerdown:activate,keydown:activate,pointerover:chime,focusin:chime}
 onMounted(()=>Object.entries(events).forEach(([k,f])=>document.addEventListener(k,f,true)))
 onUnmounted(()=>{
  Object.entries(events).forEach(([k,f])=>document.removeEventListener(k,f,true))
  clearInterval(clock);ctx?.close()
 })
 function control(setting){
  if(!ready.value&&setting.value){start();return}
  toggle(setting)
 }
 return {music,effects,ready,toggleMusic:()=>control(music),toggleEffects:()=>control(effects)}
}
