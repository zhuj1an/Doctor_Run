import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(20000)
 await p.goto(pathToFileURL('DoctorRun-v0.9.html').href+'#seed=000042')
 const map=()=>p.textContent('#map'), tap=id=>p.tap('#'+id)
 await tap('map')
 await p.fill('#code','320118');await tap('apply')
 assert.match(await map(),/320118/)
 await tap('start');await tap('pause')
 assert.match(await map(),/320118/)
 await tap('start')
 const end=()=>p.waitForSelector('main[data-mode=end] #shuffle',{timeout:60000})
 await end();await tap('start');await tap('pause');assert.match(await map(),/320118/)
 await tap('start');await end();await tap('shuffle');await tap('pause')
 assert.doesNotMatch(await map(),/320118/)
 console.log('PASS select, resume, same map retry, shuffle',await map())
}finally{await b.close()}
