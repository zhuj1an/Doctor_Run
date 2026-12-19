import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const fallback of [false,true]){
 const p=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true,offline:true})
 p.setDefaultTimeout(18000)
 p.on('pageerror',console.error)
 await p.addInitScript(fallback=>{
   window.playbacks=[]
   const orig=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.loop)window.playbacks.push([this.buffer.duration,args[1]])
     return orig.call(this,...args)
   }
   const create=AudioContext.prototype.createGain
   AudioContext.prototype.createGain=function(){
     const node=create.call(this)
     if(!window.meter){
       window.meter=this.createAnalyser()
       window.level=node.gain
       node.connect(window.meter)
       window.rms=()=>{
         const arr=new Float32Array(window.meter.fftSize)
         window.meter.getFloatTimeDomainData(arr)
         return Math.sqrt(arr.reduce((sum,x)=>sum+x*x,0)/arr.length)
       }
     }
     return node
   }
   const decode=AudioContext.prototype.decodeAudioData
   AudioContext.prototype.decodeAudioData=function(bytes){
     if(fallback&&bytes.byteLength>1e6)return Promise.reject(new Error('MP3 decode unavailable'))
     return decode.call(this,bytes)
   }
 },fallback)
 await p.goto(pathToFileURL('DoctorRun-v0.9.html').href)
 await p.waitForSelector('main[data-motion=Idle]')
 if(fallback){
   await p.tap('#sound')
   await p.waitForFunction(()=>document.querySelector('audio').currentTime>.3)
   assert.equal(await p.getAttribute('#sound','data-audio'),'native')
   console.log('PASS native Blob fallback')
 }else{
   await p.tap('#start')
   await p.waitForFunction(()=>window.rms?.()>.005&&window.level.value>.64)
   console.log('game audio after voice',await p.evaluate(()=>[window.rms(),window.level.value,window.playbacks]))
   await p.tap('#pause')
   await p.waitForFunction(()=>window.rms()<.0001)
   await p.tap('#start')
   await p.waitForFunction(()=>window.rms()>.005)
   assert(await p.evaluate(()=>window.playbacks.length===2&&window.playbacks[1][1]>0))
   await p.tap('#sound')
   await p.waitForFunction(()=>window.rms()<.0001)
   await p.tap('#sound')
   await p.waitForFunction(()=>window.rms()>.005)
   console.log('PASS pause, resume, mute, restart music')
 }
 await p.close()
 }
}finally{await browser.close()}
