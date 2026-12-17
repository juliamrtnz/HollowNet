import {createApp,ref} from 'vue'
import {createRouter,createWebHashHistory} from 'vue-router'
import App from './App.vue'
import 'bootstrap/dist/css/bootstrap-grid.min.css'
import './style.css'

export const key='reino-v1'
export const fresh=()=>({scores:[],seconds:0,visited:[],results:[]})
export const progress=ref(fresh()), warning=ref('')
try { progress.value=JSON.parse(localStorage.getItem(key)) || fresh() } catch {warning.value='Sense emmagatzematge local'}
export function save(){
 try{localStorage.setItem(key,JSON.stringify(progress.value))}
 catch{warning.value='Partida temporal. No s’ha pogut desar.'}
}
const routes=['/','/mapa','/zona/:id','/juego/:id','/resultado/:id','/final'].map(path=>({path,component:App}))
export const router=createRouter({history:createWebHashHistory(),routes})
router.beforeEach(to=>{
 const p=progress.value, i=to.params.id
 if(!p.created && !p.scores.length && to.path!=='/')return '/'
 if(!to.matched.length || (to.path==='/final' && p.scores.length!==3) ||
 (i!==undefined && (!/^[012]$/.test(i)|| +i>p.scores.length)) ||
 (to.path.startsWith('/resultado') && !p.results[i])) return '/mapa'
})
createApp({template:undefined,render:()=>h(RouterView)}).use(router).mount('#app')
import {h} from 'vue'
import {RouterView} from 'vue-router'
