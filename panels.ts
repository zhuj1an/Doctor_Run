import * as T from 'three'

// Sun-bleached marine plywood with diagonal joins, recessed fasteners and salt wear.
export function weatheredDeck(){
 let seed=803
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return [0,1,2].map(i=>{
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')!
  const rect=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const line=(col,x,y,u,v,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  rect(['#c99c76','#bd9679','#d4ad85'][i],0,0,512,512)
  if(i===1){g.translate(512,0);g.scale(-1,1)}
  for(let j=0;j<3000;j++){
   const y=rand()*512,x=rand()*512
   line(rand()<.5?'#6b452417':'#fff9d925',x,y,x+rand()*88,y+rand()*2,rand()*1.8)
  }
  for(let j=0;j<160;j++){
   const x=rand()*512,y=rand()*512
   const grad=g.createRadialGradient(x,y,0,x,y,15+rand()*64)
   grad.addColorStop(0,j%3?'#fff9e214':'#592e1b1d');grad.addColorStop(1,'transparent')
   rect(grad,x-80,y-80,160,160)
  }
  line('#88634c',6,506,506,6,8);line('#f7d2a3',9,510,510,9,5)
  for(let k=0;k<4;k++){
   rect('#755d4b',0,0,512,6);rect('#edcc9f',6,6,500,5)
   for(let j=0;j<130;j++)rect(j%2?'#74482d44':'#fff2cf70',rand()*512,rand()**3*26,rand()*20,rand()*5)
   rect('#574a43',0,0,55,13);rect('#574a43',0,0,13,55)
   for(const x of [32,256,480]){
    for(const [r,col,offset] of [[6,'#ffe1b1',2],[5,'#54433b',0],[2,'#9d8e7f',-1]]){
     g.fillStyle=col as string;g.beginPath();g.arc(x,22+Number(offset),Number(r),0,Math.PI*2);g.fill()
    }
   }
   g.translate(512,0);g.rotate(Math.PI/2)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshLambertMaterial({map})
 })
}
