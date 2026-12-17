<script setup>
import Ficha from './Ficha.vue'
const players={'✕':'Hornet','○':'Cavaller'}
import personajes from './personajes.png'
import {ref,onUnmounted} from 'vue'
import banco from './banco.png'
const props=defineProps(['id','calm'])
function move(event,cols){
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[event.key]
 if(!step)return
 event.preventDefault()
 const buttons=[...event.currentTarget.querySelectorAll('button')]
 buttons[buttons.indexOf(event.target)+step]?.focus()
}
const emit=defineEmits(['finish'])
const deck=[0,1,2,3,4,5,0,1,2,3,4,5]
for(let i=11;i;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[deck[i],deck[j]]=[deck[j],deck[i]]
}
const faces=['Cavaller','Cristal','Miner','Larva','Xaman','Medusa']
const open=ref([]),found=ref([]),errors=ref(0),msg=ref('')
let timer
onUnmounted(()=>clearTimeout(timer))
function flip(i){
 const a=open.value
 if(found.value.includes(i)||a.includes(i))return
 if(a.length===2){clearTimeout(timer);a.length=0}
 a.push(i)
 msg.value=faces[deck[i]]
 if(a.length<2)return
 if(deck[a[0]]===deck[i]){
  found.value.push(...a)
  open.value=[]
  msg.value=faces[deck[i]]+' · Parella trobada · '+found.value.length/2+' de 6'
  if(found.value.length===12)emit('finish',true,errors.value)
 }else{
  errors.value++
  msg.value=faces[deck[a[0]]]+' i '+faces[deck[i]]+' · Són diferents'
  if(!props.calm)timer=setTimeout(()=>open.value=[],1500)
 }
}
const cells=ref(Array(9).fill(''))
const lines=['012','345','678','036','147','258','048','246']
function win(s){return lines.some(l=>[...l].every(i=>cells.value[i]===s))}
function play(i){
 const b=cells.value
 if(b[i])return
 b[i]='✕'
 if(win('✕'))return emit('finish',true,0)
 const free=b.map((v,k)=>v?-1:k).filter(k=>k>=0)
 if(!free.length)return emit('finish',false,0,'Empat')
 const best=free.find(k=>{b[k]='○';const ok=win('○');b[k]='';return ok})
 const j=best??(free.includes(4)?4:free[0])
 b[j]='○'
 msg.value='El Cavaller ocupa la casella '+(j+1)
 if(win('○'))emit('finish',false,0,'Guanya el Cavaller')
}
const spots=[
 [380,347,71,'Llum del fanal','verd','ambre'],
 [740,580,59,'Pilar del fons','buit','amb un brot'],
 [622,797,56,'Ulls','negres','un amb reflex'],
 [222,726,60,'Tija esquerra','sense flor','amb flor'],
 [504,157,53,'Espurna superior','una','dos']
]
function locate(e){
 const r=e.currentTarget.getBoundingClientRect()
 const x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.height
 check(spots.findIndex(([a,b,r])=>Math.hypot(a-x,b-y)<=r))
}
function check(i){
 if(found.value.includes(i))return
 if(i>=0){
  found.value.push(i)
  msg.value=spots[i][3]+' · '+found.value.length+' de 5'
  if(found.value.length===5)emit('finish',true,errors.value)
 }else{errors.value++;msg.value='Aquí no hi ha canvis'}
}
const areas=['Fulles penjants','Espurna superior','Cel de la dreta','Llum del fanal','Peu del fanal','Pilar del fons','Tija esquerra','Ulls','Potes del banc','Arbust de la dreta']
function description(area){
 const spot=spots.find(a=>a[3]===area)
 if(spot)return spot[4]+' / '+spot[5]
 const item=['fulles fosques','cel blau','peu verd','dues potes','arbust verd'][['Fulles penjants','Cel de la dreta','Peu del fanal','Potes del banc','Arbust de la dreta'].indexOf(area)]
 return item+' / '+item
}
</script>
<template>
<div v-if="id===0" class="board" role="group" aria-label="Cartes, quatre per fila" @keydown="move($event,4)">
 <button v-for="(f,i) in deck" :class="{done:found.includes(i)}" :aria-disabled="found.includes(i)||open.includes(i)" @click="flip(i)" :aria-label="'Carta '+(i+1)+' '+(found.includes(i)||open.includes(i)?faces[f]:'oculta')+(found.includes(i)?', parella trobada':'')">
 <span v-if="found.includes(i)||open.includes(i)" class="personaje" :style="{backgroundImage:'url('+personajes+')',backgroundPosition:(f%3)*50+'% '+(f>2?100:0)+'%'}"></span>
 <span v-else>✧</span></button>
</div>
<template v-else-if="id===1">
 <div class="leyenda">
  <span><Ficha marca="✕"/>Tu · Hornet</span>
  <span><Ficha marca="○"/>IA · Cavaller</span>
 </div>
 <div class="board tic" role="group" aria-label="Tres en ratlla" @keydown="move($event,3)">
  <button v-for="(c,i) in cells" :key="i" :data-marca="c" @click="play(i)" :aria-disabled="!!c" :aria-label="'Casella '+(i+1)+', fila '+(Math.floor(i/3)+1)+', columna '+(i%3+1)+' '+(players[c]||'lliure')"><Ficha v-if="c" :marca="c"/></button>
 </div>
</template>
<template v-else>
<div class="twins">
 <svg class="bosque" v-for="s in [1,2]" viewBox="0 0 1000 1000" @click="locate" role="img" :aria-label="'Escena '+s+'. El Cavaller descansa al costat d’un fanal. '+spots.map(a=>a[3]+' '+a[s+3]).join('. ')">
  <image :href="banco" width="1000" height="1000"/>
  <g v-if="s===2">
   <circle cx="380" cy="347" r="56" fill="#ffad39" opacity=".8" style="mix-blend-mode:color"/>
   <path d="M740 600 Q691 586 709 557 Q741 559 740 600 Q739 549 775 549 Q783 580 740 600" fill="#5abc87" stroke="#0a4955" stroke-width="5"/>
   <circle cx="640" cy="794" r="6" fill="white"/>
   <g transform="translate(220 723)" fill="#ecacc2" stroke="#44263e" stroke-width="3">
    <ellipse v-for="n in 5" cy="-15" rx="10" ry="16" :transform="'rotate('+n*72+')'"/>
    <circle r="8" fill="#ffe090"/>
   </g>
   <path d="M533 160L539 178L556 183L539 188L533 205L528 188L510 183L528 178Z" fill="#dcff9e"/>
  </g>
  <circle v-for="k in found" :cx="spots[k][0]" :cy="spots[k][1]" :r="spots[k][2]" fill="none" stroke="#ffe59e" stroke-width="6"/>
 </svg>
</div>
<details><summary>Compara les escenes amb text</summary>
<p>El primer text descriu la primera escena i el segon, l’altra. Selecciona els detalls que canvien.</p>
<button v-for="a in areas" :key="a" :aria-disabled="found.some(k=>spots[k][3]===a)" @click="check(spots.findIndex(t=>t[3]===a))"><strong>{{a}}</strong> · {{description(a)}} {{found.some(k=>spots[k][3]===a)?'✓ Trobat':''}}</button>
</details>
</template>
<p role="status">{{msg}}<span v-if="id!==1"> · Errors {{errors}}</span><span v-else> {{msg?"· ":""}}Et toca</span></p>
</template>
