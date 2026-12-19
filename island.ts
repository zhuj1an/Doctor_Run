import * as T from 'three'

export function shore(box,shape,s){
 const x=s*6.75,z=s*4
 const h=s===1?4.3:4.8
 for(let j=0;j<12;j++){
   const u=(j+.5)/12
   shape(new T.CylinderGeometry(.198-.095*u,.23-.095*u,h/12+.024,7),j%3?0xa17a55:0x805e47,x-s*.97*u*u,h*u-.22,z,s*u*.47)
 }
 const crown=x-s*.97
 for(let j=0;j<13;j++){
   const a=j*2.4
   const L=2.45+.36*Math.sin(3*j),lift=.77+.35*Math.cos(j*5)
   const vertices=[],indices=[]
   const point=(u,w)=>{
     const v=.48*Math.sin(u*Math.PI)**.68*w
     vertices.push(u*L,lift*Math.sin(u*Math.PI)-u*(.75+.34*Math.sin(j))-.45*Math.abs(v),v)
   }
   for(let k=0;k<9;k++){
     const u=k/10,idx=vertices.length/3
     point(u,0);point(u+.1,0)
     for(const side of [1,-1]){
       point(u+.1,side);point(u+.195,side*.92)
     }
     const tri=[0,2,1,2,3,1,0,1,4,4,1,5]
     for(let k=0;k<tri.length;k+=3){
       const [a,b,c]=tri.slice(k,k+3)
       indices.push(idx+a,idx+b,idx+c,idx+c,idx+b,idx+a)
     }
   }
   const leaf=new T.BufferGeometry()
   leaf.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   leaf.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2))
   leaf.setIndex(indices);leaf.computeVertexNormals()
   const normals=leaf.attributes.normal
   for(let v=0;v<normals.count;v++)normals.setXYZ(v,0,.75,v%2?.66:-.66)
   shape(leaf,[0x167461,0x529c3a,0x188566,0x91bd41][j%4],crown,h-.21,z,0,a)
 }
 for(let k=-1;k<=1;k++)shape(new T.SphereGeometry(.155,6,5),0x95612b,crown+k*.18,h-.47,z+.12)
 // Mooring rings and rescue floats
 for(let j=-1;j<=1;j++){
   const d=6*j
   shape(new T.CylinderGeometry(.118,.118,.63,8),0x1d4157,s*2.86,.105,d)
   shape(new T.CylinderGeometry(.127,.13,.085,8),0xffba38,s*2.86,.35,d)
   shape(new T.CylinderGeometry(.146,.14,.04,8),0xfff4de,s*2.86,.443,d)
 }
 const by=s*5.33,bz=s*1.5
 shape(new T.SphereGeometry(.275,10,8),0xf8582e,by,-.32,bz)
 shape(new T.CylinderGeometry(.155,.237,.13,10),0xfff7ce,by,-.14,bz)
 shape(new T.CylinderGeometry(.082,.11,.17,10),0xf94524,by,.007,bz)
 const flagX=s*5.93
 box(0x365162,flagX,1.45,-s*3,.055,3.62,.055)
 for(let j=0;j<3;j++)
   box([s>0?0xff6341:0x087f99,0xfff4d4,0xfabd3b][j],flagX-s*.24,2.93-.37*j,-s*3,.52,.37,.05)
 // Striped umbrella and timber loungers
 const ux=s*7.15,uz=-s*5
 for(let i=0;i<12;i++)shape(new T.ConeGeometry(1.75,.77,1,1,true,i*Math.PI/6,Math.PI/6),i%2?0xfff7de:s>0?0xff6543:0x009aaa,ux,1.97,uz)
 box(0xe7cf9a,ux,.97,uz,.08,2.7,.08)
 for(const delta of [-1,1]){
   box(0xaa7750,ux,.06,uz+delta,1.84,.16,.67)
   box(0xfff0cd,ux,.17,uz+delta,1.82,.1,.65)
   box(0xffb632,ux+s*.82,.49,uz+delta,.78,.09,.65,s*.93)
 }
}
