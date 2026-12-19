import {soundtrack} from './music'
import gemIcon from './orundum.webp'
import {dialogue} from './voice'
import {softContact} from './pier'
import {makeChaser,slider} from './chase'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import doctor from './Doctor.glb'
import {Race,overWater,ESCAPE,BASE_SPEED,MAX_SPEED} from './race.mjs'
import {track} from './track'
const $=(s)=>document.querySelector(s)
const root=$('main'),canvas=$('canvas'),audio=$('audio')
$('#gems img').src=gemIcon
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const camera=new T.PerspectiveCamera(60,1,.1,110),scene=new T.Scene()
scene.fog=new T.Fog(0x9ad8e8,19,83)
scene.add(new T.HemisphereLight(0xffffff,0xb6c4ef,2))
const sun=new T.DirectionalLight(0xfff1d2,1.5)
sun.position.set(6,10,4);scene.add(sun)
function resize(){
 camera.aspect=root.clientWidth/root.clientHeight
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 renderer.setSize(root.clientWidth,root.clientHeight,false)
}
resize();window.addEventListener('resize',resize)
scene.add(camera)
const chase=makeChaser(camera)
let camSlide=0,camFloor=0,slideRig
const drawTrack=track(scene)
const actor=new T.Group(),shadow=new T.Mesh(new T.CircleGeometry(.85,32),new T.MeshBasicMaterial({map:softContact(),depthWrite:false,color:0x092846,transparent:true,opacity:.4}))
shadow.rotation.x=-Math.PI/2;shadow.scale.y=.64
scene.add(actor,shadow)
function roll(){
 const n=crypto.getRandomValues(new Uint32Array(1))[0]
 return 100000+n%900000
}
const seedText=(n:number)=>String(n).padStart(6,'0')
const linked=location.hash.match(/^#seed=(\d{6})$/)
let race=new Race(linked?Number(linked[1]):roll()),mode='menu',current,mixer,actions={},best=0
try{best=Number(localStorage.doctorBest)||0}catch{}
function motion(name){
 const next=actions[name]
 if(!next||next===current)return
 next.reset()
 if(current){
   if(name!=='Idle'&&current.getClip().name!=='Idle')next.time=current.time/current.getClip().duration*next.getClip().duration
   current.fadeOut(.12); next.fadeIn(.12)
 }
 next.play();current=next
 root.dataset.motion=name
}
const sound=$('#sound')
const bgm=soundtrack(audio,sound)
const voice=dialogue(audio,bgm)
let close=0
let preview=false,enabled=true
function music(){
 if(enabled&&(preview||mode==='play')){bgm.play();return}
 bgm.pause()
 sound.dataset.audio='off'
 sound.textContent=!enabled?'音乐 关':mode==='menu'?'♫ 试听音乐':'音乐 开'
}
sound.onclick=()=>{
 if(mode==='play'){enabled=!bgm.active;if(!enabled)voice.stop();else voice.unlock()}
 else {preview=!bgm.active;enabled=preview||mode==='menu';voice.stop()}
 music()
}
function state(s){
 preview=false;mode=s;root.dataset.mode=s
 const playing=s==='play',end=s==='end'
 $('footer').hidden=$('#title').hidden=playing
 $('#score').hidden=s==='menu'
 $('#pause').hidden=!playing
 if(s==='pause')voice.stop()
 if(end){
   if(enabled)voice.say('caught')
   best=Math.max(best,Math.floor(race.d))
   try{localStorage.doctorBest=best}catch{}
 }
 $('small').textContent=end?'DOSSOLES   /   CAUGHT':'DOSSOLES　 ⚓　 PIER 02'
 $('#help').textContent=end?'合成玉  × '+race.gems+'　 / 　多索雷斯港务处':'左右换道　↑ 起跳　↓ 仰卧滑行'
 $('h1').textContent=end?({wall:'撞上高台',water:'扑通落水',cargo:'撞上货箱'}[race.reason]||'当场逮捕'):s==='pause'?'暂停追逐':'博士快跑'
 $('#sub').textContent=end?Math.floor(race.d)+' m　最佳 '+best+' m':s==='pause'?'休息一下，博士':'多索雷斯  /  潮汐浮港'
 $('#start').textContent=end?'再跑一次  ↻':s==='pause'?'继续跑酷  ▶':'开始跑酷  ▶'
 $('#gems').hidden=s==='menu'
 $('#map').hidden=playing
 $('#map').textContent='地图 '+seedText(race.seed)+' ▾'
 $('#shuffle').hidden=!end
 if(end)$('#start').textContent='同图再跑'
 music()
}
function start(){
 voice.unlock()
 if(mode!=='pause'){
   race=new Race(race.seed);close=0;bgm.pause(true)
   if(enabled)voice.say('start')
 }
 state('play')
}
const settings=$('#settings'),code=$('#code')
$('#map').onclick=()=>{
 code.value=seedText(race.seed)
 $('#error').textContent=''
 settings.showModal()
}
$('#roll').onclick=()=>{code.value=seedText(roll());$('#error').textContent=''}
$('#cancel').onclick=()=>settings.close()
$('#choose').onsubmit=e=>{
 e.preventDefault()
 if(!/^\d{6}$/.test(code.value)){ $('#error').textContent='请输入 6 位数字';return }
 const value=Number(code.value)
 settings.close()
 if(value===race.seed)return
 voice.stop();bgm.pause(true)
 race=new Race(value);close=0;state('menu')
}
$('#shuffle').onclick=()=>{race=new Race(roll());start()}
$('#start').onclick=start
$('#pause').onclick=()=>state('pause')
document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.stop();if(mode==='play')state('pause');else{preview=false;music()}}})
window.addEventListener('keydown',e=>{
 if(settings.open)return
 const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'up'}[e.code]
 if(k||e.code==='KeyP')e.preventDefault()
 if(e.repeat)return
 if(e.code==='KeyP'){if(mode==='play')state('pause');else if(mode==='pause')start()}
 else if(mode==='play'&&k)race.input(k)
})
let touch
root.onpointerdown=e=>{
 if(mode==='play'&&!e.target.closest('button')){touch=e;root.setPointerCapture(e.pointerId)}
}
root.onpointerup=e=>{
 if(mode!=='play'||!touch||touch.pointerId!==e.pointerId)return
 const x=e.clientX-touch.clientX,y=e.clientY-touch.clientY;touch=null
 if(Math.max(Math.abs(x),Math.abs(y))>20)race.input(Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up')
}
function render(dt){
 const menu=mode==='menu',running=mode==='play'
 if(running){
   const before=race.gems
   const wasClose=race.danger>0
   for(let t=dt;t>0;t-=1/120)race.step(Math.min(t,1/120))
   if(before!==race.gems){
     if(enabled)voice.collect(race.gems)
     $('#gems').animate([{transform:'scale(1.14)',backgroundColor:'#ffab77'},{transform:'scale(1)'}],{duration:135})
   }
   if(race.over)state('end')
   else if(!wasClose&&race.danger>0&&enabled)voice.say('near')
   close=T.MathUtils.damp(close,race.danger?1:0,8,dt)
 }
 motion(menu?'Idle':race.danger?'Sprint':'Run')
 slideRig.restore()
 const pace=(race.speed-BASE_SPEED)/(MAX_SPEED-BASE_SPEED)
 if(menu||running)mixer.update(dt*(menu?1:1+pace*.32))
 const f=race.pose**2*(3-2*race.pose)
 slideRig.apply(f)
 actor.rotation.order="YXZ"
 actor.rotation.y=menu?.44:Math.PI
 actor.rotation.z=(race.lane-race.x)*.18*(1-f)
 // World +X rotation turns the -Z visor upward, heels leading.
 actor.rotation.x=-f*1.525
 actor.position.set(race.x*1.8,race.deck+.405*f,menu?.95:-.65*f)
 shadow.position.set(race.x*1.8,race.floor+.026,menu?.95:0)
 shadow.scale.y=.64+.72*f;shadow.rotation.z=0
 shadow.visible=!race.rows.some(r=>overWater(r,race.x)&&Math.abs(r.d-race.d)<r.gap/2)
 shadow.material.opacity=.62/(1+race.deck-race.floor)
 const smooth=running?1-Math.exp(-dt*10):0
 if(!race.d)camSlide=camFloor=0
 camSlide+=(f-camSlide)*smooth
 camFloor+=(race.floor-camFloor)*smooth
 camera.position.set(race.x*(1.1+.47*camSlide+.54*close-.4*camSlide*close),menu?2.32:3.04+camFloor*.85+1.65*camSlide+.5*close,menu?4.9:5.05-.96*camSlide+1.12*close)
 camera.rotation.x=menu?-.215:-.234-.329*camSlide-.153*close+.035*camSlide*close
 chase(race,mode,dt,close)
 if($('#gemTotal').textContent!==String(race.gems))$('#gemTotal').textContent=String(race.gems)
 drawTrack(race,menu||running?dt:0)
 const distance=Math.floor(race.d)+' m'
 if($('#score').textContent!==distance)$('#score').textContent=distance
 const speed=race.speed.toFixed(1)+' m/s'
 if($('#score').dataset.speed!==speed){
   $('#score').dataset.speed=speed
   $('#score').style.setProperty('--pace',Math.round(100*pace)+'%')
 }
 const warning=race.danger>0&&mode==='play'
 $('#alert').hidden=!warning&&!(race.flash&&running)
 if(race.flash&&!warning)$('#alert b').textContent='连拾成功 · 甩掉水陈！'

 if(warning)$('#alert b').textContent='水陈逼近　'+race.danger.toFixed(1)+' s　连拾 '+race.chain+'/'+ESCAPE
 const row=race.rows.find(r=>!r.passed)
 const obstacle=row?.lanes[race.lane+1]
 const gap=overWater(row,race.lane)
 const sector=$('#sector')
 sector.hidden=mode!=='play'||warning||race.flash>0
 if(sector.textContent!==row.title)sector.textContent=row.title
 const eta=(row.d-race.d-(gap?row.gap/2:0))/race.speed
 const special=gap||obstacle===3
 if(special){
   const now=eta<=.36
   $('#note').hidden=mode!=='play'||eta>1.36||eta<0||!!race.air&&obstacle!==3
   $('#note b').textContent=obstacle===3?'↔  货箱 · 换道':(now?'↑  现在跳！':'前方断桥 · 准备跳')
   $('#note').dataset.danger=now||obstacle===3?'yes':'no'
 }else{
 $('#note').dataset.danger='no'
 const dock=!row.wall&&row?.dock!==null&&row.d-race.d>15&&row.d-race.d<29
 const k=dock?4:row?.lanes[race.lane+1]
 $('#note').hidden=mode!=='play'||race.pose>.2||!k||row.d-race.d>(k===4?30:k===3?15:6.1)||race.d>96
 if(!$('#note').hidden)$('#note b').textContent=['','↑  上滑跳过路栏','↓  下滑穿过闸门','←  左右换道  →','沿木坡登台 · 连拾合成玉'][k]
 }
 renderer.render(scene,camera)
}
let last=0
function loop(t){render(Math.min(.10,(t-last)/1000));last=t;requestAnimationFrame(loop)}
new GLTFLoader().loadAsync(doctor).then(g=>{
 slideRig=slider(g.scene);actor.add(g.scene);mixer=new T.AnimationMixer(g.scene)
 for(const clip of g.animations)actions[clip.name]=mixer.clipAction(clip)
 state('menu');$('#start').disabled=false
 requestAnimationFrame(loop)
}).catch(e=>{console.error(e);$('#start').textContent='模型载入失败'})

