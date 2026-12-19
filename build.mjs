import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
const js=await build({entryPoints:['main.ts'],bundle:true,minify:true,write:false,loader:{'.glb':'dataurl','.webp':'dataurl','.wav':'dataurl'}})
let page=read('page.html','utf8').replace(/@(scenes|characters)\/([\w-]+)@/g,(_,a,b)=>'data:image/webp;base64,'+read('./'+b+'.webp').toString('base64'))
page=page.replace('@BGM@','data:audio/mpeg;base64,'+read('harbor.mp3').toString('base64'))
write('dist/index.html',page.replace('/*ENTRY*/',()=>js.outputFiles[0].text))

copyFileSync('THREE-LICENSE.txt','dist/THREE-LICENSE.txt')

copyFileSync('dist/index.html','DoctorRun-v0.9.html')

