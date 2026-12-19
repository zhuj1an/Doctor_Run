import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'

const js=await build({entryPoints:['src/main.ts'],bundle:true,minify:true,write:false,loader:{'.glb':'dataurl','.webp':'dataurl','.wav':'dataurl'}})
let page=read('src/page.html','utf8').replace(/@(scenes|characters)\/([\w-]+)@/g,(_,a,b)=>'data:image/webp;base64,'+read('assets/'+a+'/'+b+'.webp').toString('base64'))
page=page.replace('@BGM@','data:audio/mpeg;base64,'+read('assets/harbor.mp3').toString('base64'))
write('index.html',page.replace('/*ENTRY*/',()=>js.outputFiles[0].text))
