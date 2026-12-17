import {watch,onUnmounted,nextTick} from 'vue'
import {gsap} from 'gsap'

export function useMotion(route,pause){
 let timeline
 const stop=()=>timeline?.progress(1).kill()
 watch(pause,paused=>{if(paused)stop()})
 watch(()=>route.path,async()=>{
  stop()
  await nextTick()
  if(pause.value)return
  const screen=document.querySelector('main section')
  if(!screen)return
  timeline=gsap.timeline({defaults:{ease:'power2.out',clearProps:'transform,opacity'}})
  timeline.from(screen,{y:8,duration:.36})
  const active=screen.querySelector('.awake')
  if(active)timeline.from(active,{opacity:.12,duration:.95},.08)
  const badge=screen.querySelector('.seal')
  if(badge)timeline.from(badge,{scale:.45,opacity:0,rotation:-30,duration:.65},0)
  const lines=screen.querySelectorAll('article p,article strong')
  if(lines.length)timeline.from(lines,{y:8,stagger:.16,duration:.5},.1)
 },{immediate:true})
 onUnmounted(stop)
}
