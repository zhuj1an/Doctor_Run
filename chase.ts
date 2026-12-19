import * as T from 'three'
import art from './chen-full.webp'

// Coordinates in a 2x view of the original art starting at pixel (740,620).
const contour=[
 [117,132],[142,153],[161,168],[178,191],[203,217],[221,224],[201,245],
 [207,262],[228,259],[247,275],[278,246],[312,233],[349,226],[393,234],
 [421,224],[435,206],[426,194],[409,199],[423,180],[440,174],[456,142],
 [485,75],[467,158],[455,185],[464,193],[452,220],[439,239],[460,254],
 [463,273],[512,325],[550,362],[501,339],[513,386],[506,478],[488,596],
 [481,504],[469,452],[452,466],[441,493],[423,516],[385,549],[365,545],
 [326,531],[299,510],[272,503],[244,483],[228,470],[210,568],[211,450],
 [183,516],[151,562],[180,471],[195,393],[207,345],[226,307],[221,285],
 [188,288],[184,264],[168,227],[144,189]
]
export function makeChaser(camera){
 const shape=new T.Shape(contour.map(([x,y])=>new T.Vector2((x-329)/500,(337-y)/500)))
 const geom=new T.ShapeGeometry(shape),pos=geom.attributes.position
 for(let i=0;i<pos.count;i++)geom.attributes.uv.setXY(i,(1809+pos.getX(i)*500)/4096,1-(1577-pos.getY(i)*500)/4096)
 const tex=new T.TextureLoader().load(art);tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 const stand=new T.Group()
 const board=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.042,bevelSize:.009,bevelThickness:.006,bevelSegments:2}),new T.MeshStandardMaterial({color:0xe6fbff,roughness:.32}))
 const face=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex}))
 face.position.z=.049
 stand.add(board,face)
 camera.add(stand)
 const wash=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,uniforms:{strength:{value:0},aspect:{value:1}},
   vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=vec4(v*2.,0.,1.);}`,
   fragmentShader:`varying vec2 v;uniform float strength,aspect;void main(){
     vec2 p=vec2(v.x*aspect,v.y);
     float r=length(p);
     float ray=step(.68,fract(atan(p.y,p.x)*3.82+r*.21));
     vec3 c=mix(vec3(.025,.68,.72),vec3(.018,.112,.231),smoothstep(.065,.55,r));
     c+=ray*.072;
     gl_FragColor=vec4(c,strength*.965);
   }`
 }))
 wash.frustumCulled=false;wash.renderOrder=40;camera.add(wash)
 for(const [i,m] of [board,face].entries()){
   m.material.transparent=true;m.material.depthTest=false;m.material.depthWrite=false;m.renderOrder=41+i
 }
 const feet=new T.Vector3()
 let elapsed=0
 return (race,mode,dt,amount)=>{
   const end=mode==='end'
   wash.visible=end; if(!end)elapsed=0
   stand.visible=end||amount>.01
   if(!stand.visible)return
   if(end)elapsed+=dt
   const t=Math.min(1,elapsed/.58)
   wash.material.uniforms.strength.value=T.MathUtils.smoothstep(t,0,.7)
   wash.material.uniforms.aspect.value=camera.aspect
   const grab=1-(1-t)**3
   const hit=Math.sin(Math.PI*t)**4
   const bob=Math.sin(9*race.time)
   // Preserve the runner's world X, with the cutout closer to the camera on +Z.
   camera.updateMatrixWorld()
   feet.set(race.x*1.8,race.floor,0).applyMatrix4(camera.matrixWorldInverse)
   const z=T.MathUtils.lerp(-feet.z*.65,1.33,grab)
   const h=z*1.1547,w=h*camera.aspect
   const size=T.MathUtils.lerp(Math.min(w*.64,h*.302),Math.min(w*1.04,h*.455),grab)
   const footY=feet.y/(-feet.z*1.1547)
   const startY=Math.max(-.337,Math.min(-.255,footY-.162))
   stand.position.set((1-grab)*feet.x,h*T.MathUtils.lerp(startY+.005*bob-.32*(1-amount),-.012,grab),-z)
   stand.scale.setScalar(size*(1+.21*hit))
   stand.rotation.set(-.042,.12*Math.sin(race.time*4+elapsed*3),.035*bob*(1-grab)-.08*hit)
 }
}

// Store a clean rest pose, blend it over running without editing the GLB.
export function slider(model){
 const bones=[]
 model.traverse(b=>{
   if(!b.isBone)return
   const q=b.quaternion.clone(),p=b.position.clone()
   if(b.name==='Hood')q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.55))
   if(b.name.startsWith('Arm'))q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),b.name.endsWith('L')?.28:-.28))
   bones.push({b,q,p,prevQ:q.clone(),prevP:p.clone()})
 })
 return {restore(){for(const {b,prevQ,prevP} of bones){b.quaternion.copy(prevQ);b.position.copy(prevP)}},
 apply(f){for(const {b,q,p,prevQ,prevP} of bones){
    prevQ.copy(b.quaternion);prevP.copy(b.position)
    b.quaternion.slerp(q,f);b.position.lerp(p,f)
 }}}
}
