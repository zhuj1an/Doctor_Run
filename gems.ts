import * as T from 'three'
import icon from './orundum.webp'

export function pickups(scene){
 const tex=new T.TextureLoader().load(icon)
 tex.colorSpace=T.SRGBColorSpace
 const plane=new T.PlaneGeometry(1,1)
 const gems=new T.InstancedMesh(plane,new T.MeshBasicMaterial({
   map:tex,transparent:true,depthWrite:false,alphaTest:.06
 }),48)
 const halo=new T.InstancedMesh(plane,new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 v;
    void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;
    void main(){
      float r=length(v);
      float light=1.-smoothstep(.15,.5,r);
      float ring=1.-smoothstep(.0,.022,abs(r-.294));
      gl_FragColor=vec4(1.,.77,.29,light*.65+ring*.75);
    }`
 }),48)
 halo.renderOrder=3;gems.renderOrder=4
 halo.frustumCulled=gems.frustumCulled=false
 scene.add(halo,gems)
 const pose=new T.Object3D()
 return race=>{
   let count=0
   for(const row of race.rows)for(const item of row.items){
     const z=race.d-item.d
     if(z < -30 || z>2 || item.missed || item.taken)continue
     const fade=T.MathUtils.smoothstep(z,-30,-18)
     pose.position.set(item.x*1.8,item.y+.045*Math.sin(race.time*4+item.d),z)
     pose.rotation.set(-.25,.17*Math.sin(race.time*3+item.d*.3),.07*Math.sin(race.time*2))
     const size=(.48+.018*Math.cos(race.time*5+item.d))*fade*(.72+.28*T.MathUtils.smoothstep(z,-15,-3))
     pose.scale.setScalar(size);pose.updateMatrix();gems.setMatrixAt(count,pose.matrix)
     pose.scale.setScalar(size*1.62);pose.updateMatrix();halo.setMatrixAt(count++,pose.matrix)
   }
   halo.count=gems.count=count
   halo.instanceMatrix.needsUpdate=gems.instanceMatrix.needsUpdate=true
 }
}
