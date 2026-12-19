import a from './作战中3.wav'
import b from './部署2 (1).wav'
import c from './部署2.wav'
import d from './作战中1.wav'

// Start the audio context on the player's tap. Pause/resume never draw another line.
export function dialogue(music:HTMLAudioElement,track){
 const urls=[a,b,c,d]
 let ctx:AudioContext, clips:Promise<AudioBuffer>[], source:AudioBufferSourceNode|null=null
 let bag:number[]=[],previous=-1,revision=0
 track.level(.68)
 function unlock(){
   if(!ctx){
     ctx=track.unlock()
     if(!ctx)return
     clips=urls.map(async url=>{
       const bytes=Uint8Array.from(atob(url.split(',')[1]),s=>s.charCodeAt(0))
       return ctx.decodeAudioData(bytes.buffer)
     })
   }
   if(ctx.state==='suspended')ctx.resume().catch(console.warn)
 }
 function stop(){
   revision++
   if(source){source.onended=null;source.stop();source.disconnect();source=null}
   track.level(.68)
 }
 async function say(event:string){
   if(!ctx)return
   stop()
   const token=revision
   if(!bag.length)bag=[0,1,2,3]
   const options=bag.filter(i=>i!==previous)
   const index=options[Math.floor(Math.random()*options.length)]
   bag.splice(bag.indexOf(index),1);previous=index
   try{
     const buffer=await clips[index]
     if(token!==revision)return
     const node=ctx.createBufferSource()
     node.buffer=buffer
     const gain=ctx.createGain()
     const samples=buffer.getChannelData(0)
     let peak=.01
     for(const s of samples)peak=Math.max(peak,Math.abs(s))
     gain.gain.value=Math.min(4,.96/peak)
     node.connect(gain).connect(ctx.destination)
     source=node
     track.level(.23)
     node.onended=()=>{node.disconnect();gain.disconnect();if(source===node){source=null;track.level(.68)}}
     node.start()
     music.dispatchEvent(new CustomEvent('line',{detail:{event,index}}))
   }catch(err){console.warn('voice',err);stop()}
 }
 function collect(n:number){
   if(!ctx||ctx.state!=='running')return
   const now=ctx.currentTime,osc=ctx.createOscillator(),amp=ctx.createGain()
   osc.frequency.value=[659,784,880,988,1175,1319,1568][(n-1)%7]
   amp.gain.setValueAtTime(0,now)
   amp.gain.linearRampToValueAtTime(source?.024:.07,now+.009)
   amp.gain.exponentialRampToValueAtTime(.0001,now+.135)
   osc.connect(amp).connect(ctx.destination);osc.start();osc.stop(now+.14)
   osc.onended=()=>{osc.disconnect();amp.disconnect()}
 }
 return {unlock,say,stop,collect}
}
