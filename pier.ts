import * as T from 'three'

export function walkway(){
 const c=document.createElement('canvas');c.width=768;c.height=2304
 const g=c.getContext('2d',{willReadFrequently:true})!
 let seed=59
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function box(x,y,w,h,paint){g.fillStyle=paint;g.fillRect(x,y,w,h)}
 function path(points,col){
   g.fillStyle=col;g.beginPath()
   for(const [x,y] of points)g.lineTo(x,y)
   g.closePath();g.fill()
 }
 function bolt(x,y){
   for(const [r,col,d] of [[4,'#f6ffff',2],[3.4,'#506675',0],[1.7,'#a8b7bc',-.8]]){
    g.beginPath();g.arc(x,y+Number(d),Number(r),0,7);g.fillStyle=String(col);g.fill()
   }
 }
 box(0,0,768,2304,'#344f62')
 for(let row=0;row<9;row++)for(let lane=0;lane<3;lane++){
   g.save();g.translate(256*lane,256*row)
   const gradient=g.createLinearGradient(10,0,213,235)
   gradient.addColorStop(0,'#e3eff2')
   gradient.addColorStop(1,(lane+row)%3?'#adcbd9':'#b7ced4')
   g.fillStyle=gradient;g.beginPath();g.roundRect(1,1,254,254,6);g.fill()
   box(3,3,250,2,'#ffffffa8');box(3,250,250,4,'#617e8d70')
   for(let y=15;y<246;y+=6)box(12,y,232,1,'#769bba24')
   for(let k=0;k<950;k++){
     const x=random()*253,y=random()*253
     box(x,y,random()*3,1+random()*3,random()>.5?'#50667414':'#ffffff4a')
   }
   for(const x of [12,244])for(const y of [12,244])bolt(x,y)
   for(const x of [0,251])box(x,93,5,70,'#7895a3')
   if(lane===1&&row%3===1){
     for(let j=0;j<2;j++){
       const y=85+j*35
       path([[78,y+24],[128,y],[178,y+24],[178,y+39],[128,y+15],[78,y+39]],'#ffffffab')
     }
   }
   if(lane===0||lane===2){
     if(lane===2){g.translate(256,0);g.scale(-1,1)}
     box(0,0,20,256,'#346079');box(22,0,4,256,'#fff9de')
     for(let j=0;j<256;j+=32)path([[0,j],[20,j+10],[20,j+26],[0,j+16]],row%3===0?'#ffca53':'#7fcbd9')
     box(31,20,2,216,'#86a8b4')
     if(row%3===0){box(38,32,5,50,'#678a99');box(38,86,5,13,'#eb793d')}
     bolt(11,14);bolt(11,242)
   }
   g.restore()
 }
 for(let j=0;j<2;j++){
   g.save();g.translate(j?800:-46,470+j*1170);g.scale(j?-1:1,1)
   g.globalAlpha=.135
   for(let i=-4;i<=4;i++){
     g.save();g.rotate(i*.32-.3)
     for(let k=0;k<13;k++){
       const x=k*23,y=.0008*x*x
       const w=42*Math.sin(k*.22)
       path([[x,y],[x+25,y+4],[x+80,y+w+17],[x+9,y+8]],'#143f62')
       path([[x,y+4],[x+25,y],[x+76,y-w],[x+6,y]],'#143f62')
     }
     g.restore()
   }
   g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(5.4,18),new T.MeshLambertMaterial({map}))
 m.rotation.x=-Math.PI/2;m.position.y=.003
 return m
}

export function softContact(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const g=canvas.getContext('2d')!,grad=g.createRadialGradient(64,64,4,64,64,64)
 grad.addColorStop(0,'#ffffffff');grad.addColorStop(.63,'#ffffffbb');grad.addColorStop(1,'#ffffff00')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(canvas)
}
