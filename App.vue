<script setup>
import {useSound} from "./useSound"
const {music,effects,ready,toggleMusic,toggleEffects}=useSound()
import {useMotion} from './useMotion'
import '@fontsource/cinzel/500.css'
import {ref,computed,watch,nextTick,onUnmounted} from 'vue'
import {useRoute,onBeforeRouteLeave} from 'vue-router'
import {router,progress as p,key,save,fresh,warning} from './main'
import zones from './zonas.json'
import mapa from './mapa.png'
import Juego from './Juego.vue'
const route=useRoute(), go=path=>router.push(path)
const page=computed(()=>route.path.split('/')[1]),id=computed(()=>Number(route.params.id)||0)
const z=computed(()=>zones[id.value]),count=computed(()=>p.value.scores.length)
const total=computed(()=>p.value.scores.reduce((a,b)=>a+b,0))
const last=computed(()=>p.value.results[id.value])
const zoom=ref(false),pan=ref()
const pause=ref(matchMedia('(prefers-reduced-motion: reduce)').matches),help=ref(),notice=ref('')
const settings=ref(),large=ref(false),contrast=ref(false),calm=ref(false)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
try{
 const prefs=JSON.parse(localStorage.getItem('hn-access')||'{}')
 large.value=!!prefs.large
 contrast.value=!!prefs.contrast
 calm.value=!!prefs.calm
 pause.value=reduced.matches||!!prefs.pause
}catch{}
function reduce(e){if(e.matches)pause.value=true}
reduced.addEventListener('change',reduce)
onUnmounted(()=>reduced.removeEventListener('change',reduce))
watch([large,contrast,calm,pause],([large,contrast,calm,pause])=>{
 try{localStorage.setItem('hn-access',JSON.stringify({large,contrast,calm,pause}))}catch{}
})
function skip(){document.querySelector('main')?.focus()}
async function toggleZoom(){zoom.value=!zoom.value;await nextTick();if(zoom.value)pan.value.focus()}
useMotion(route,pause)
let started,finished=false
watch(()=>route.path,async(path,prev)=>{
 notice.value=''
 if(page.value==='juego'){started=Date.now();finished=false}
 if(page.value==='zona'&&!p.value.visited.includes(id.value)){p.value.visited.push(id.value);save()}
 await nextTick()
 const heading=document.querySelector('h1')
 document.title=(page.value==='juego'?'Juga · ':'')+(heading?.textContent||'Mapa')+' | HollowNet'
 if(prev!==undefined)heading?.focus()
 window.scrollTo(0,0)
},{immediate:true})
onBeforeRouteLeave(()=>page.value!=='juego'||finished||confirm('Vols sortir del repte? Perdràs aquest intent.'))
const resetDialog=ref(),startAfter=ref(false),cleared=ref(false)
function reset(start){
 startAfter.value=start
 if(p.value.created || count.value || p.value.visited.length)resetDialog.value.showModal()
 else applyReset()
}
function applyReset(){
 resetDialog.value?.close()
 try {localStorage.removeItem(key);warning.value=''}
 catch {warning.value='No s’ha pogut esborrar la partida del navegador.'}
 p.value=fresh()
 cleared.value=!startAfter.value
 if(startAfter.value){p.value.created=Date.now();save()}
 router.replace(startAfter.value?'/mapa':'/')
}
function choose(i){
 if(i>count.value)notice.value='Per accedir a '+zones[i].nombre+' supera '+zones[i-1].reto+'.'
 else {if(!p.value.created){p.value.created=Date.now();save()} go('/zona/'+i)}
}
function finish(ok,errors,title){
 if(finished)return
 finished=true
 const t=Math.round((Date.now()-started)/1000),i=id.value
 const points=ok?Math.max(10,100-errors*5-(calm.value?0:t)):0
 const data=p.value
 data.seconds+=t
 data.results[i]={title:title||'Repte superat',points,t,date:Date.now(),unlock:ok&&i===count.value}
 if(ok)data.scores[i]=Math.max(points,data.scores[i]||0)
 save();router.replace('/resultado/'+i)
}
const climate=ref('Cuques'),weatherInfo=ref('Consultant…')
async function weather(){
 try{
  const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.6176&longitude=0.62&current=weather_code,is_day,temperature_2m',{signal:AbortSignal.timeout(9000),cache:'no-store'})
  const {current:w}=await res.json(),v=w.weather_code
  if(!res.ok||!Number.isFinite(v)||!Number.isFinite(w.temperature_2m))throw Error()
  climate.value=[71,73,75,77,85,86].includes(v)?'Neu':v>=51?'Pluja':v>=2?'Boira':w.is_day?'Sol':'Cuques'
  const sky=v>=95?'Tempesta':v===45||v===48?'Boira':v>=2&&v<=3?'Ennuvolat':v<2?(w.is_day?'Assolellat':'Nit serena'):climate.value
  weatherInfo.value=w.temperature_2m+' °C · '+sky
 }catch{weatherInfo.value='Temps no disponible';climate.value='Cuques'}
}
weather()
const refresh=setInterval(weather,900000)
onUnmounted(()=>clearInterval(refresh))
</script>
<template>
<div :class="{pause,large,contrast}">
<button class="skip" @click="skip">Salta al contingut</button>
<div class="sky" :class="climate" aria-hidden="true"><i v-for="i in 44" :style="{left:i*37%100+'%',top:i*23%100+'%',animationDelay:-i*.71+'s'}"></i></div>
<header class="d-flex flex-wrap justify-content-between align-items-center">
<button @click="go('/')"><svg viewBox="0 0 48 48" width="38" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M24 4L32 23L24 44L16 23Z M18 36Q2 28 4 9Q13 11 14 24M30 36Q46 28 44 9Q35 11 34 24"/><path d="M24 17L27 23L24 30L21 23Z" fill="currentColor"/></g></svg>HollowNet</button>
<span class="weather">Lleida · {{weatherInfo}}</span><div class="tools"><button class="access" @click="settings.showModal()" aria-haspopup="dialog">Accessibilitat</button><button data-audio :aria-pressed="ready&&music" @click="toggleMusic">♫ Música · {{music?(ready?"sí":"▶"):"no"}}</button><button data-audio :aria-pressed="ready&&effects" @click="toggleEffects">Sons · {{effects?(ready?"sí":"▶"):"no"}}</button><button @click="pause=!pause">{{pause?'Activa els':'Atura els'}} efectes</button><button @click="help.showModal()">Ajuda i temps</button></div>
</header>
<main tabindex="-1" :key="route.path" class="container-fluid" :class="{wide:!page||page==='mapa'}">
<p v-if="warning">{{warning}}</p>
<section v-if="!page || page==='mapa'" class="mapview">
<h1 tabindex="-1" class="sr">HollowNet · Mapa del regne</h1>
<div class="pan" ref="pan" :tabindex="zoom?0:null" role="region" aria-label="Mapa del regne. Quan estigui ampliat, desplaça’l amb les fletxes."><div :class="{zoom}">
<svg role="img" class="atlas" viewBox="0 60 1536 918" aria-label="Galeries de HollowNet">
<image :href="mapa" width="1536" height="1024" opacity=".52"/>
<g :key="i" v-for="(a,i) in zones" @click="choose(i)" :class="{locked:i>count,awake:i===count}">
<clipPath :id="'r'+i"><path :d="a.d"/></clipPath>
<image :href="mapa" width="1536" height="1024" :clip-path="'url(#r'+i+')'"/>
<text :x="a.x" :y="a.y">{{i===count?'✧ ':i &lt; count?'✓ ':''}}{{a.nombre}}</text>
</g></svg></div></div>
<div class="stats">
<span>{{count}} / 3 · {{Math.round(count*100/3)}} % · {{total}} punts</span>
<button :aria-expanded="zoom" @click="toggleZoom">{{zoom?'Redueix':'Amplia'}} el mapa</button>
</div>
<nav aria-label="Tria una galeria" class="row g-2"><div class="col-12 col-sm-4" v-for="(a,i) in zones"><button :class="{gold:i===count}" @click="choose(i)">{{a.nombre}}<br><small>{{i>count?'Bloquejada':i===count?'Explora':'✓ Completada'}}</small></button></div></nav>
<div class="actions">
<span role="status">{{notice || (cleared?'Progrés reiniciat · 0 %':'')}}</span>
<button class="gold" v-if="count===3" @click="go('/final')">Veure el final</button>
<button v-else class="gold" @click="choose(count)">{{p.created?'Continua':'Nova partida'}}</button>
<button v-if="p.created" @click="reset(false)">Reinicia el progrés</button>
</div>
</section>
<section v-else-if="page==='final'" class="hero"><img :src="mapa" alt="">
<small>✧ 100 % · {{total}} punts · {{p.seconds}} s ✧</small>
<h1 tabindex="-1">Ja està?</h1>
<article>
<p>Has dedicat {{p.seconds}} segons als reptes de HollowNet. Quant has trigat a buscar el botó següent?</p>
<p>A <em>Hollow Knight</em> pots passar tota una tarda intentant superar un sol enemic. Hi tornes, falles i, de sobte, veus el gest que anuncia l’atac. El gest ja hi era. El que ha canviat és la teva manera de mirar.</p>
<p>Repetir, equivocar-nos i tornar-ho a provar ens pot ajudar a entrenar l’atenció i la paciència. Aquí t’ho hem posat fàcil. En el mode habitual, fins i tot premiem la pressa amb més punts.</p>
<p>Quan fem lliscar el dit per la pantalla, una imatge en substitueix una altra abans que l’hàgim acabat de mirar. També has recorregut el mapa així?</p>
<strong>Si ja no hi ha res a guanyar, t’hi quedaries una estona més?</strong>
</article>
<button @click="go('/mapa')">Torna al mapa</button><button @click="reset(false)">Reinicia el progrés</button>
</section>
<section v-else :class="page" :style="{'--accent':['#abd8ff','#b6e4ad','#e3beff'][id]}">
<div class="seal" v-if="page==='resultado'" aria-hidden="true">{{last.points?'✧':'↻'}}</div><small>{{z.nombre}}</small>
<h1 tabindex="-1">{{page==='resultado'?last.title:z.reto}}</h1>
<template v-if="page==='resultado'">
<p>{{last.points}} punts · {{last.t}} s · Millor marca {{p.scores[id]||0}}</p>
<p v-if="last.unlock">{{id===2?'Les tres galeries s’han despertat':'Zona nova · '+zones[id+1].nombre}}</p>
<button v-if="count===3" class="gold" @click="go('/final')">Veure el final</button>
<button @click="go('/juego/'+id)">Torna-hi</button>
</template>
<template v-else>
<template v-if="page==='zona'">
<svg role="img" class="vignette" :viewBox="['740 130 720 380','25 110 640 370','30 540 880 320'][id]" :aria-label="z.nombre"><image :href="mapa" width="1536" height="1024"/></svg>
<p>{{z.texto}}</p></template>
<p>{{z.regla}} <strong v-if="calm">Sense penalització per temps.</strong></p>
<button v-if="page==='zona'" class="gold" @click="go('/juego/'+id)">Juga</button>
<Juego :calm="calm" v-else :key="id" :id="id" @finish="finish"/>
</template>
<button @click="go('/mapa')">Torna al mapa</button>
</section>
</main>
<dialog ref="settings" aria-labelledby="accessTitle">
<h2 id="accessTitle">Accessibilitat</h2>
<label><input type="checkbox" v-model="large"> Text gran i senzill</label>
<label><input type="checkbox" v-model="contrast"> Contrast alt</label>
<label><input type="checkbox" v-model="pause"> Atura les animacions</label>
<label><input type="checkbox" v-model="calm"> Juga al teu ritme</label>
<p>Amb aquest mode, el temps no resta punts i les cartes diferents es mantenen visibles fins que triïs una altra carta.</p>
<p>Fes servir el tabulador per navegar, les fletxes per recórrer els taulers i Retorn o espai per triar. A les diferències pots comparar descripcions.</p>
<form method="dialog"><button>Tanca</button></form>
</dialog>
<dialog ref="resetDialog" aria-labelledby="confirmTitle">
<h2 id="confirmTitle">Vols esborrar la partida?</h2>
<p>Perdràs les zones desbloquejades, els punts i el temps acumulat.</p>
<button autofocus @click="resetDialog.close()">Cancel·la</button>
<button class="gold" @click="applyReset">Esborra i reinicia</button>
</dialog>
<dialog ref="help" aria-label="Guia de HollowNet">
<h2>Guia de HollowNet</h2>
<p>La música i els sons comencen amb el primer toc, clic o pulsació de tecla. Pots desactivar-los per separat a la capçalera.</p>
<p>Comença a les Cruïlles Oblidades. Cada victòria il·lumina una galeria. Toca el mapa o tria una zona amb el tabulador i Retorn. Pots ampliar el mapa i desplaçar-lo. Prem Esc per sortir de la guia.</p>
<p>Cada victòria val 100 punts. En el mode habitual perds un punt per segon i cinc per error, amb un mínim de 10 punts. Se suma la millor marca de cada zona. El temps inclou tots els intents acabats.</p>
<p>El temps de Lleida s’actualitza cada 15 minuts. Si falla la connexió, apareixen cuques de llum.</p>
<a href="https://open-meteo.com/" target="_blank" rel="noopener">Dades de Open-Meteo</a>
<form method="dialog"><button>Tanca</button></form>
</dialog>
</div>
</template>
