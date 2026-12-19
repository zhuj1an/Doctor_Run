import {safeTransition} from './routes.mjs'
import {Race,course,speedAt,HALF} from './race.mjs'
import assert from 'node:assert/strict'
function until(r,d){while(r.d<d&&!r.over)r.step(1/120)}
let r=new Race(42)
until(r,31); assert(r.danger>7);assert(!r.over)
until(r,60);assert(r.over)
r=new Race(42)
until(r,31);for(const row of r.rows){row.lanes=[0,0,0];row.items=[];row.gap=0;row.dock=null;row.wall=false};until(r,124)
assert(!r.over&&!r.danger)
r=new Race(42)
until(r,26);r.input('up');until(r,r.rows.find(row=>!row.passed&&row.d>32).d-4)
r.input('down');until(r,60);assert(!r.danger)
for(let seed=0;seed<100;seed++){
 const gen=course(seed)
 let last=0,prev=null
 for(let j=0;j<1000;j++){
  const row=gen()
  assert(row.lanes.includes(0))
  // At the speed limit there must be time to cross both lanes and react.
  assert((row.d-last-2)/speedAt(row.d) > 2/5+.5)
  if(j>=3)assert(safeTransition(prev,row,speedAt))
  prev=row
  last=row.d
 }
}
console.log('PASS hits, recovery, jump, slide, seeds 0..99 x 1000 rows')


r=new Race(42);r.input('left');until(r,21)
assert(r.deck>1&&r.deck<1.48)
until(r,31); assert.equal(r.gems,4)
until(r,46); assert.equal(r.deck,0)
r=new Race(42);until(r,23);r.input('up');until(r,25);r.input('left');until(r,32)
assert(r.gems>0); assert.equal(r.deck,1.48)
r=new Race(42);until(r,26);r.input('up');until(r,55)
assert(r.danger>0);until(r,81)
assert.equal(r.danger,0);assert(r.gems>=5);assert(r.flash>0)
r=new Race(42);r.input('down');r.step(.04);assert(r.pose>0&&r.pose<1)
until(r,4);assert.equal(r.pose,1);until(r,11);assert.equal(r.pose,0)
console.log('PASS dock ramps, jump entry, gem escape and slide transitions')
for(const [d,v] of [[0,10],[120,12],[300,14],[600,16],[1200,18],[3000,20]]){
  r=new Race(42);r.d=d;r.time=999
  assert.equal(r.speed,v)
}
for(let d=0;d<=30000;d+=5)assert(speedAt(d)<speedAt(d+5)&&speedAt(d+5)<22)
for(const distance of [0,600,1200,3000,50000]){
  for(const [type,move] of [[1,'up'],[2,'down'],[3,'left']]){
    const trial=new Race(42)
    trial.d=distance
    trial.rows.forEach((row,i)=>{row.d=distance+trial.speed*.38+40*i;row.dock=null;row.gap=0;row.wall=false;row.lanes=[0,type,0]})
    trial.input(move)
    for(let i=0;i<65;i++)trial.step(1/120)
    assert(trial.rows[0].passed&&!trial.danger)
  }
}
for(const fps of [30,60,120]){
  const trial=new Race(1)
  for(let i=0;i<fps*180;i++){
    for(const row of trial.rows){row.lanes=[0,0,0];row.dock=null;row.gap=0;row.wall=false}
    trial.step(1/fps)
  }
  // Integral of 1/speedAt(x) from zero to d.
  const seconds=trial.d/22+7200/484*Math.log1p(22*trial.d/6000)
  assert(Math.abs(seconds-180)<.001)
  console.log(fps,trial.d,trial.speed)
}
console.log('PASS distance curve, controls at five speeds and frame-rate consistency')

for(const d of [150,600,1200,3000,50000]){
  const setup=(kind)=>{
    const sim=new Race(10)
    sim.d=d
    const v=sim.speed
    const gap=kind==='water'?v*.39:0
    const wall=kind==='wall'
    const edge=d+v*.85
    sim.rows=[{d:edge+(wall?8:gap/2),dock:wall?0:null,lanes:[0,kind==='cargo'?3:0,0],wall,gap}]
    return {sim,edge,v}
  }
  for(const kind of ['wall','water','cargo']){
    const {sim,edge}=setup(kind)
    until(sim,edge+1)
    assert.equal(sim.reason,kind)
  }
  for(const kind of ['wall','water']){
    for(const delay of (kind==='wall'?[.55,.40,.29]:[.36,.22,.10])){
      const {sim,edge,v}=setup(kind)
      until(sim,edge-v*delay)
      sim.input('up')
      until(sim,edge+(kind==='wall'?7:v*.41))
      assert(!sim.over,kind+' '+v+' '+delay)
      if(kind==='wall')assert(sim.deck>=1.48)
    }
    const {sim,edge,v}=setup(kind)
    until(sim,edge-v*.7);sim.input('up');until(sim,edge+v*.4)
    assert.equal(sim.reason,kind)
  }
}
console.log('PASS direct failures, jump windows and premature landing')
// Drive the actual controller over long generated courses, including fast sections.
for(let seed=0;seed<20;seed++){
 const sim=new Race(seed)
 const jumped=new Set()
 while(sim.d<6000&&!sim.over){
   const row=sim.rows.find(r=>!r.passed)
   const dist=row.d-sim.d
   const lane=row.route
   const clear=sim.rows.every(r=>!r.passed||sim.d-r.d>(r.dock!==null?15*r.scale:1))
   if(clear&&lane!==sim.lane)sim.input(lane<sim.lane?'left':'right')
   if(!jumped.has(row)&&(row.wall&&dist<8+.41*sim.speed||row.gap&&row.wet===null&&dist<row.gap/2+.22*sim.speed)){
      sim.input('up');jumped.add(row)
   }
   sim.step(1/120)
   assert(!sim.danger&&!sim.over,seed+' '+sim.d+' '+sim.reason)
 }
}
console.log('PASS 20 full routes, 6000 m each')

// Collection, missed pickup and same-frame double counting.
r=new Race(42);r.input('left');until(r,39)
assert.equal(r.gems,7)
until(r,44);assert.equal(r.gems,7)
r=new Race(42);until(r,31);assert.equal(r.gems,0)
r=new Race(42);r.input('left');until(r,21);r.danger=8;until(r,27)
assert.equal(r.chain,3);assert(r.danger>0)
until(r,32.5);assert.equal(r.gems,5);assert.equal(r.danger,0)
r=new Race(42);r.input('left');until(r,21);r.danger=8;until(r,27)
r.input('right');until(r,31);assert.equal(r.chain,0)
r.input('left');until(r,39);assert(r.danger>0);assert(r.gems<7)
for(const d of [160,1200,50000]){
 const trial=new Race(42)
 const findGap=course(42)
 let row=findGap();while(row.type!=='G')row=findGap()
 trial.x=trial.lane=row.route
 const speed=speedAt(d)
 const shift=d-row.d
 row.d=d;row.gap=.38*speed
 for(const item of row.items)item.d=d+(item.d+shift-d)*speed/speedAt(d-shift)
 trial.rows=[row];trial.d=d-speed*.41
 trial.input('up');until(trial,d+speed*.39)
 assert(!trial.over);assert.equal(trial.gems,5)
}
console.log('PASS seven-gem line, five in a row, miss reset, jump arc')
// At takeoff and on the way down the vertical hitbox can still overlap a ground gem.
for(const raised of [false,true]){
 const sim=new Race(42)
 const floor=raised?1.48:0
 sim.floor=sim.deck=floor
 const item={d:.25,x:0,y:floor+.77,taken:0,missed:false}
 sim.rows=[{d:4,dock:raised?0:null,lanes:[0,0,0],items:[item]}]
 sim.input('up')
 sim.step(1/120)
 assert.equal(sim.gems,0)
 until(sim,1)
 assert.equal(sim.gems,0)
 assert(item.missed)
}
r=new Race(42)
r.air=1;r.deck=.2;r.vy=-4
r.rows=[{d:4,dock:null,lanes:[0,0,0],items:[{d:.35,x:0,y:.77}]}]
r.step(1/120);assert.equal(r.gems,0)
until(r,.6);assert.equal(r.gems,1)
r=new Race(42);r.input('left');until(r,21);r.input('down');until(r,24);assert.equal(r.gems,1)
console.log('PASS takeoff, descent, landing and grounded slide')


const signatures=new Set(),seen=new Set()
for(let seed=0;seed<100;seed++){
 const a=course(seed),b=course(seed)
 let signature=''
 for(let i=0;i<100;i++){
   const x=a(),y=b()
   assert.deepEqual(x,y)
   seen.add(x.type);signature+=x.type+x.route
   if(x.type==='S'){
     for(let lane=-1;lane<=1;lane++){
       const sim=new Race(seed)
       sim.x=sim.lane=lane;sim.rows=[{...x,passed:false}];sim.d=x.d-x.gap
       until(sim,x.d)
       assert.equal(sim.over,lane===x.wet)
     }
   }
 }
 signatures.add(signature)
}
assert.equal(signatures.size,100);assert.equal(seen.size,8)
console.log('PASS deterministic replay, unique routes and partial gap collision')
