const http=require('node:http'),os=require('node:os'),path=require('node:path'),fs=require('node:fs')
const {randomBytes}=require('node:crypto')
const check=process.argv.includes('--check')
const data=fs.readFileSync(path.join(__dirname,'index.html'))
const addr=Object.entries(os.networkInterfaces()).filter(([name])=>/wlan|wi-fi|无线|wireless/i.test(name))
  .flatMap(([,entries])=>entries).find(e=>e.family==='IPv4'&&!e.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(e.address))
if(!addr){console.error('请先连接 Wi-Fi，再重新打开。');process.exit(1)}
const host=check?'127.0.0.1':addr.address
const code='/'+randomBytes(12).toString('hex')
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 if(req.url!==code||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':data.length})
 res.end(data)
})
server.on('error',e=>{console.error('无法开启，请检查是否已经运行。',e.message);process.exitCode=1})
server.listen(0,host,async()=>{
const url='http://'+host+':'+server.address().port+code
const qrPath=path.join(path.dirname(process.execPath),'node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode')
let svg=''
try{
 const QR=require(qrPath),q=new QR(-1,require(qrPath+'/QRErrorCorrectLevel').M)
 q.addData(url);q.make()
 const n=q.getModuleCount()
 let d=''
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+='M'+c+' '+r+'h1v1h-1z'
 svg='<svg width="320" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path d="'+d+'"/></svg>'
}catch(e){console.warn('二维码不可用，请在手机上输入下方地址。')}

 if(check){
   try{
     const r=await fetch(url),other=await fetch(new URL('/',url))
     if(!svg||!(Buffer.from(await r.arrayBuffer())).equals(data)||other.status!==404)throw Error('test failed')
     console.log('QR generated, correct HTML served, root denied')
   }finally{server.close()}
   return
 }
 console.log('博士快跑 · 手机试玩\n同一 Wi-Fi 下用手机浏览器打开：\n'+url+'\n仅分享游戏网页，30 分钟后自动停止。关闭窗口可提前停止。')
 const local=http.createServer((req,res)=>{
   res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
   res.end('<!doctype html><meta charset=utf-8><title>博士快跑 · 手机试玩</title><body style="background:#083450;color:white;text-align:center;font:18px Microsoft YaHei;padding:5vh"><h1>博士快跑 · 手机试玩</h1><p>手机连上电脑所在的 Wi-Fi，扫码后用浏览器打开</p>'+svg+'<p>'+url+'</p><p>本次地址 30 分钟有效，关闭命令窗口即可停止提供下载。</p>')
 })
 local.listen(0,'127.0.0.1',()=>require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:'+local.address().port+'/'],{windowsHide:true}))
 setTimeout(()=>process.exit(0),1800000)
})
