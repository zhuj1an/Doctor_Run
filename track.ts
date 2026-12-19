import {pickups} from './gems'
import {walkway} from './pier'
import {shore} from './island'
import {lagoon} from './lagoon'
import {weatheredDeck} from './panels'
import {TOP,HALF,FLAT} from './race.mjs'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const sand=0xffeab8,white=0xf6ffff,blue=0x0963ac,cyan=0x17ced5,lemon=0xffce35,ink=0x163753
function mesh(build){
  const parts=[]
  function shape(geo,c,x,y,z,rz=0,ry=0){
    geo.rotateZ(rz);geo.rotateY(ry);geo.translate(x,y,z)
    const col=new T.Color(c),count=geo.attributes.position.count
    const colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)col.toArray(colors,i*3)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(geo)
  }
  build((c,x,y,z,w,h,l,rz=0,ry=0)=>shape(new T.BoxGeometry(w,h,l),c,x,y,z,rz,ry),shape)
  const m=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
  parts.forEach(p=>p.dispose())
  return m
}
export function track(scene){
 const tide=lagoon(scene)
 const road=mesh((box,shape)=>{

  box(0x275070,0,-.19,0,5.55,.26,18)
  for(let j=0;j<9;j++){
    const z=j*2-8
    for(const side of [-1,1]){
      box(0xfdf4d4,side*2.72,.015,z,.11,.065,2)
      box(j%3?0x117585:0xff7040,side*2.84,-.15,z,.2,.37,1.94)
    }
  }
  for(const s of [-1,1]){
    box(sand,s*9.2,-.32,0,6,.34,18)
    shore(box,shape,s)
  }
  for(let j=0;j<6;j++)box(j%2?0x70b0d0:white,-7-j*.62,j*.35,0,.65,.5,17.9)
  for(let z of [-7,7])box(ink,-10,2.3,z,.18,5,.18)
  box(white,-8.6,4.65,0,4.5,.22,17.95,-.14)
  box(blue,-6.4,4.37,0,.18,.3,17.95)
  for(let j=0;j<4;j++){
   const h=[9,13,7,16][j]
   box(white,-19,h/2,j*4-6,6,h,3.8)
   for(let y=2;y<h;y+=1.15)box(0x4a9ed3,-15.95,y,j*4-6,.14,.62,3.3)
  }
 })
 road.add(walkway())
 // Clip the physical walkway and curb at the same limits as the collision test.
 const holes=Array.from({length:8},()=>new T.Vector4(-200,-200,0,0))
 for(const part of [road,...road.children]){
   part.material.onBeforeCompile=shader=>{
     shader.uniforms.holes={value:holes}
     shader.vertexShader='varying vec2 deckXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       deckXZ=(modelMatrix*vec4(position,1.)).xz;`)
     shader.fragmentShader='uniform vec4 holes[8]; varying vec2 deckXZ;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       for(int i=0;i<8;i++)if(deckXZ.y>holes[i].x&&deckXZ.y<holes[i].y&&abs(deckXZ.x-holes[i].z)<holes[i].w) discard;`)
   }
 }
 const lip=mesh(box=>{
   box(ink,0,-.185,0,5.72,.44,.29)
   for(let j=-11;j<=11;j++)box(lemon,j*.245,.047,0,.135,.018,.315,0,-.3)
   for(const k of [-1,1]){
     box(0xf83d25,k*2.81,.26,0,.16,.65,.18)
     box(white,k*2.81,.34,0,.18,.14,.2)
   }
 })
 const jumpMarks=mesh(box=>{
   for(const x of [-1.8,0,1.8])for(const z of [0,.53])for(const sign of [-1,1])
     box(lemon,x+sign*.28,.024,z,.7,.028,.18,0,-sign*.53)
 })
 const breaks=holes.map(()=>{
   const start=lip.clone(),end=lip.clone(),mark=jumpMarks.clone()
   scene.add(start,end,mark)
   return {start,end,mark}
 })
 const tiles=Array.from({length:7},()=>{let t=road.clone();scene.add(t);return t})
 const obstacles=[null,mesh(box=>{
   for(let s of [-1,1])box(ink,s*.6,.38,0,.12,.76,.36)
   box(0xf74321,0,.68,0,1.55,.54,.32)
   box(ink,0,.37,0,1.56,.085,.32)
   for(let s of [-1,1]){
    box(ink,s*.61,1,0,.21,.09,.19)
    box(lemon,s*.61,1.1,0,.145,.13,.15)
   }

   for(let x=-.54;x<.6;x+=.36)box(white,x,.68,.17,.16,.55,.02,-.4)
 }),mesh(box=>{
   for(let s of [-1,1])box(ink,s*.79,1.13,0,.1,2.26,.2)
   box(0x085280,0,1.76,0,1.65,1.27,.28)
   box(0x08ebce,0,1.14,0,1.65,.12,.3)
   for(let s of [-1,1]){
     box(0x009cba,s*.72,1.79,.15,.065,1.17,.035)
     for(let y of [.22,.42,.62])box(0xffcb4c,s*.79,y,0,.115,.11,.21)
   }
   for(let y of [1.61,2.02])for(let s of [-1,1])box(white,s*.21,y,.16,.56,.13,.04,s*.53)
 }),mesh(box=>{
   box(0xbc381e,0,1.35,0,1.64,2.7,1.2)
   for(let s of [-1,1]){
    box(ink,s*.75,1.35,.62,.11,2.7,.08)
    box(lemon,0,1.35,.63,1.6,.18,.07,s*.85)
   }
 })]
 const panels=weatheredDeck()
 function buildDeck(wall){
 const deck=mesh((box,shape)=>{
   box(0x574c48,0,TOP/2-.08,0,1.67,TOP-.16,FLAT*2)
   for(let i=-4;i<4;i++){
     const z=i*2+1
     box(0x766459,0,TOP-.09,z,1.76,.16,1.99)
     for(const side of [-1,1]){
       box(0x4a403b,side*.845,TOP-.36,z,.06,.06,2)
       for(const k of [-1,1])box(0x877361,side*.829,TOP-.68,z+.46*k,.08,.09,1.38,0)
     }
   }
   for(let sign of [-1,1]){
     if(wall&&sign===1){
       box(0x52443d,0,TOP/2,FLAT,1.74,TOP,.04)
       for(const sx of [-1,1]){
         box(0x454950,sx*.826,TOP/2,FLAT+.032,.088,TOP,.06)
         for(const y of [.14,TOP-.14])box(0xa9957f,sx*.826,y,FLAT+.066,.04,.04,.012)
       }
     }else{
     const L=HALF-FLAT,tilt=sign*Math.atan2(TOP,L)
     for(let j=0;j<14;j++){
       const t=(j+.5)/14,h=TOP*(1-t),z=sign*(FLAT+t*L)
       box(0x726054,0,h/2-.13,z,1.66,h+.08,.5)
       const plank=new T.BoxGeometry(1.76,.1,Math.hypot(L,TOP)/14-.014).rotateX(tilt)
       shape(plank,j%2?0xa58a73:0xab9278,0,h-.045,z)
     }
     for(let side of [-1,1]){
       shape(new T.BoxGeometry(.1,.07,Math.hypot(L,TOP)).rotateX(tilt),0x837360,side*.83,TOP/2,sign*(FLAT+L/2))
       if(!wall)for(let j=1;j<=2;j++){
         const z=12.9-j*1.25
         shape(new T.BoxGeometry(.78,.035,.15).rotateY(-side*.42).rotateX(tilt),0xfff4c6,side*.325,TOP*(HALF-z)/L+.025,sign*z)
       }
     }
     }
     box(0x635953,sign*.83,TOP-.16,0,.12,.36,16)
     for(let j=-7;j<8;j+=2){
       box(0x454950,sign*.84,.64,j,.105,1.32,.19)
       box(lemon,sign*.85,1.19,j,.115,.23,.2)
     }
   }
 })
 if(wall){
   const front=new T.Mesh(new T.PlaneGeometry(1.57,TOP-.055),panels[1])
   front.position.set(0,TOP/2,FLAT+.025)
   deck.add(front)
 }
 for(let i=-4;i<4;i++){
   const panel=new T.Mesh(new T.PlaneGeometry(1.74,1.98),panels[(i+4)%3])
   panel.rotation.x=-Math.PI/2
   panel.position.set(0,TOP,i*2+1)
   deck.add(panel)
 }
 for(const sign of [-1,1]){
   if(wall&&sign===1)continue
   const length=Math.hypot(HALF-FLAT,TOP)
   for(let j=0;j<4;j++){
     const t=(j+.5)/4
     const panel=new T.Mesh(new T.PlaneGeometry(1.61,length/4-.012),panels[j%3])
     panel.rotation.x=-Math.PI/2+sign*Math.atan2(TOP,HALF-FLAT)
     panel.position.set(0,TOP*(1-t)+.012,sign*(FLAT+t*(HALF-FLAT)))
     deck.add(panel)
   }
 }
 // Batch the repeated panels by finish before cloning the pier.
 for(const material of panels){
   const pieces=deck.children.filter(o=>o.material===material)
   const merged=mergeGeometries(pieces.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}))
   deck.remove(...pieces)
   deck.add(new T.Mesh(merged,material))
 }
 return deck
 }
 const deck=buildDeck(false),raised=buildDeck(true)
 const drawGems=pickups(scene)
 const piers=Array.from({length:8},()=>{
   const body=deck.clone(),high=raised.clone();scene.add(body,high)
   return {body,high}
 })
 const pool=obstacles.map(()=>[])
 return (r,dt)=>{
   tide(r.d,dt)
   drawGems(r)
   tiles.forEach((t,i)=>t.position.z=r.d%18+9-i*18)
   let g=0
   for(const [i,b] of breaks.entries()){
     holes[i].set(-200,-200,0,0)
     b.start.visible=b.end.visible=b.mark.visible=false
   }
   for(const row of r.rows)if(row.gap&&row.d-r.d<96&&row.d-r.d>-12){
     const {start,end,mark}=breaks[g]
     const z=r.d-row.d
     const center=(row.wet??0)*1.8,partial=row.wet!=null
     holes[g++].set(z-row.gap/2,z+row.gap/2,center,partial?.9:3.1)
     for(const obj of [start,end,mark]){
       obj.position.x=center
       obj.scale.x=partial?.31:1
     }
     start.visible=end.visible=mark.visible=true
     start.position.z=z+row.gap/2+.14
     end.position.z=z-row.gap/2-.14
     mark.position.z=start.position.z+.62
   }
   let n=0
   for(const pier of piers)pier.high.visible=pier.body.visible=false
   for(const row of r.rows)if(row.dock!==null&&row.d-r.d<100){
      const pier=piers[n++],body=row.wall?pier.high:pier.body
      body.scale.z=row.scale;body.visible=true;body.position.set(row.dock*1.8,0,r.d-row.d)
   }
   pool.flat().forEach(m=>m.visible=false)
   const counts=[0,0,0,0]
   for(const row of r.rows)if(row.d-r.d<92)row.lanes.forEach((k,i)=>{
     if(!k)return
     const j=counts[k]++
     if(!pool[k][j]){
       const obj=obstacles[k].clone()
       obj.material=obj.material.clone()
       obj.material.transparent=true
       scene.add(pool[k][j]=obj)
     }
     const m=pool[k][j]
     m.material.opacity=T.MathUtils.clamp(1-(r.d-row.d)*1.5,0,1)
     m.visible=m.material.opacity>0;m.position.set(1.8*(i-1),0,r.d-row.d)
   })
 }
}
