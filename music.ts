// Decode the embedded song once, then mix it on the same clock as the voices.
export function soundtrack(element:HTMLAudioElement,button:HTMLButtonElement){
 const embedded=element.getAttribute('src')!
 let ctx:AudioContext, gain:GainNode, buffer:Promise<AudioBuffer>
 let source:AudioBufferSourceNode|null=null, offset=0, started=0, revision=0
 let fallback=false, volume=.68, wanted=false, failed=false
 let blob:string
 const label=(status:string,text:string)=>{
   button.dataset.audio=status
   button.textContent=text
 }
 function bytes(){return Uint8Array.from(atob(embedded.slice(embedded.indexOf(',')+1)),s=>s.charCodeAt(0))}
 function unlock(){
   if(!ctx){
     const Context=window.AudioContext||(window as any).webkitAudioContext
     if(!Context){fallback=true;return}
     ctx=new Context()
     gain=ctx.createGain()
     gain.gain.value=volume
     gain.connect(ctx.destination)
     ctx.onstatechange=()=>{
       if(!wanted||fallback||!source)return
       if(ctx.state==='running')label('web','♫ 播放中')
       else retry()
     }
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   return ctx
 }
 function retry(){
   failed=true
   label('retry','点按重试')
 }
 function pause(reset=false){
   wanted=false;failed=false;revision++
   if(source){
     offset=(ctx.currentTime-started+offset)%source.buffer!.duration
     source.stop();source.disconnect();source=null
   }
   if(fallback&&!element.paused){offset=element.currentTime;element.pause()}
   if(reset)offset=0
 }
 async function native(id:number){
   fallback=true
   try{
     if(!blob){
       blob=URL.createObjectURL(new Blob([bytes()],{type:'audio/mpeg'}))
       element.src=blob
     }
     element.volume=volume
     element.currentTime=offset
     await element.play()
     if(id===revision)label('native','♫ 兼容播放')
   }catch{if(id===revision)retry()}
 }
 async function play(){
   if(wanted&&!failed)return
   const id=++revision
   wanted=true;failed=false
   label('loading','音乐加载中')
   setTimeout(()=>{if(id===revision&&button.dataset.audio==='loading')retry()},4500)
   if(fallback)return native(id)
   try{
     unlock()
     if(!ctx)return native(id)
     if(!buffer)buffer=ctx.decodeAudioData(bytes().buffer)
     const song=await buffer
     if(id!==revision)return
     if(ctx.state!=='running')await ctx.resume()
     if(id!==revision)return
     if(source){label('web','♫ 播放中');return}
     source=ctx.createBufferSource()
     source.buffer=song;source.loop=true
     source.connect(gain)
     started=ctx.currentTime
     source.start(0,offset)
     label('web','♫ 播放中')
   }catch{
     if(id!==revision)return
     source?.disconnect();source=null
     await native(id)
   }
 }
 function level(value:number){
   volume=value
   if(gain)gain.gain.setTargetAtTime(value,ctx.currentTime,value<.5?.025:.08)
   if(fallback)element.volume=value
 }
 return {unlock,play,pause,level,get active(){return wanted&&!failed}}
}
