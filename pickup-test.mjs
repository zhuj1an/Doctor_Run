import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))});p.on('pageerror',e=>console.error(e))
 await p.addInitScript(()=>{Date.now=()=>42;window.requestAnimationFrame=f=>{window.tick=f;return 1}})
 await p.goto(pathToFileURL('dist/index.html').href+'#seed=320118')
 await p.waitForFunction(()=>!!window.tick,null,{polling:100})
 const step=(n)=>p.evaluate(n=>{for(let i=0;i<n;i++){window.tm=(window.tm||0)+50;window.tick(window.tm)}},n)
 const shot=async name=>p.screenshot({path:name+'.jpg',quality:95})
 const key=k=>p.keyboard.press('Arrow'+k)
 await step(6);await p.evaluate(()=>document.querySelector('#start').click())

 const reach=async d=>{
    await p.evaluate(d=>{
      for(let i=0;i<500;i++){
        if(parseInt(document.querySelector('#score').textContent)>=d)return
        window.tm+=50;window.tick(window.tm)
        if(document.querySelector('main').dataset.mode==='end')throw Error('ended at '+document.querySelector('#score').textContent)
      }
      throw Error('timeout')
    },d)
 }
 await key('Left');await reach(17);await shot('line');await reach(39);assert.equal(await p.textContent('#gemTotal'),'7');await reach(46);await key('Right');await reach(49);await key('Down')
 await reach(94);await key("Right");await reach(99);assert(await p.isHidden('#note'));await shot('wall')
 await reach(104);assert(await p.isHidden('#note'));await key('Up');await reach(124);await shot('landing')
 await reach(141);await shot('gap')
 await reach(148);const before=Number(await p.textContent("#gemTotal"));await shot('arc');await key('Up');await reach(153);await shot('leap')
 await reach(162);assert.equal(Number(await p.textContent('#gemTotal')),before+5)
 assert.equal(await p.getAttribute('main','data-motion'),'Run')
 console.log('PASS both jumps and landing')
}finally{await browser.close()}
