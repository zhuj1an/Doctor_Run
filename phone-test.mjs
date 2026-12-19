import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true,offline:true})
 p.on('pageerror',e=>console.error(e))
 await p.addInitScript(()=>{Date.now=()=>42;window.requestAnimationFrame=f=>{window.tick=f;return 1}})
 await p.goto(pathToFileURL('DoctorRun-v0.9.html').href+'#seed=000042')
 await p.waitForFunction(()=>!!window.tick,null,{polling:100})
 const step=(n)=>p.evaluate(n=>{for(let i=0;i<n;i++){window.tm=(window.tm||0)+50;window.tick(window.tm)}},n)
 const shot=async name=>p.screenshot({path:name+'.jpg',quality:95})

 const dev=await p.context().newCDPSession(p)
 async function swipe(dx,dy){
  for(const [type,x,y] of [['touchStart',180,510],['touchMove',180+dx,510+dy],['touchEnd',0,0]])
   await dev.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
 }
 await step(6)
 await p.touchscreen.tap(180,699)
 assert.equal(await p.getAttribute('main','data-mode'),'play')
 await swipe(-120,0);await step(74)
 assert.equal(await p.textContent('#gemTotal'),'7')
 await step(15);await swipe(120,0);await step(6);await swipe(0,105);await step(9)
 await shot('mobile-test')
 await step(5);assert.equal(await p.getAttribute('main','data-motion'),'Run')
 await swipe(0,-105);await step(6)
 await shot('mobile-jump')
 console.log('PASS mobile tap, lane change, 7 gems and gate')
} finally{await browser.close()}

