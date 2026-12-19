import * as T from 'three'

// Bake periodic cellular caustics once. Two drifting samples share the texture.
function ripples(){
 const n=256, buf=new Uint8Array(n*n*4)
 const rand=(x,y)=>.5+.43*Math.sin(Math.sin((x+8)%8*17+(y+8)%8*29)*173)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i/32,y=j/32
   let a=5,b=5
   for(let k=Math.floor(x)-1;k<=Math.floor(x)+1;k++)
   for(let l=Math.floor(y)-1;l<=Math.floor(y)+1;l++){
     const d=(x-k-rand(k,l))**2+(y-l-rand(l+2,k))**2
     if(d<a){b=a;a=d}else b=Math.min(b,d)
   }
   const p=4*(j*n+i)
   buf[p]=255*Math.exp(-9*(b-a))
   buf[p+1]=255*Math.min(1,Math.sqrt(a))
   buf[p+2]=128+46*Math.sin((i+j)*Math.PI/32)+64*Math.sin(j*Math.PI/16+Math.cos(i*Math.PI/32)*3)
   buf[p+3]=255
 }
 const map=new T.DataTexture(buf,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true
 return map
}

export function lagoon(scene){
 const uniforms={clock:{value:0},distanceRun:{value:0},foam:{value:ripples()}}
 const water=new T.Mesh(new T.PlaneGeometry(90,112,52,120),new T.ShaderMaterial({
  uniforms,vertexShader:`
    uniform float clock,distanceRun;
    varying vec2 p;
    varying float z;
    void main(){
      vec3 v=position;
      p=vec2(v.x,v.y+distanceRun);
      z=v.y+44.;
      v.z=.042*sin(p.y*2.6+clock*1.9+p.x)+.024*cos(p.x*3.1-clock*2.1);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
  fragmentShader:`
    varying vec2 p;
    varying float z;
    uniform sampler2D foam;
    uniform float clock;
    void main(){
      float t=clock;
      float x=abs(p.x);
      vec2 uv=p*vec2(.16,.21);
      uv+=.024*vec2(sin(uv.y*18.+t)+cos(uv.x*17.-t),sin(uv.x*23.+t*.7));
      vec3 a=texture2D(foam,uv+vec2(t*.017,-t*.025)).rgb;
      vec3 b=texture2D(foam,uv.yx*1.22+vec2(t*.031,t*.009)).rgb;
      float w=a.b*.6+b.b*.4;
      float shallow=smoothstep(3.2,6.5,x+w*.8);
      vec3 c=mix(vec3(.005,.28,.39),vec3(.07,.78,.65),shallow);
      c+=vec3(.01,.14,.12)*(w+.6*a.g);
      c+=vec3(.14,.36,.28)*a.r*(.33+b.r);
      float edge=min(abs(x-2.85),abs(x-6.18));
      c*=.49+.51*smoothstep(0.,.85,edge+w*.21);
      float wash=1.-smoothstep(.01,.27,edge-.21*w+.09*sin(6.*p.y+t));
      c=mix(c,vec3(.84,1.,.99),wash*(.3+.7*a.r));
      c+=smoothstep(.72,.86,w)*vec3(1.,1.,.85);
      c=mix(c,vec3(.55,.82,.94),smoothstep(10.,57.,z));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 }))
 water.rotation.x=-Math.PI/2;water.position.set(0,-.43,-44);scene.add(water)
 return (distance,dt)=>{uniforms.clock.value+=dt; uniforms.distanceRun.value=distance}
}
