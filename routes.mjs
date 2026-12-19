// Each letter describes one encounter. Geometry and pickups use the same row.
const sections=[
 ['集装箱巷',75,['CCC','CCHC','CPC']],
 ['沿岸栈道',0,['RPR','RCR','PRC']],
 ['检修通道',70,['HCP','CHH','HPC']],
 ['潮汐断桥',75,['WG','CWG','WRC']],
 ['浮台接力',140,['RR','RWR','WRR']],
 ['浅滩绕行',75,['SCS','SRP','CSH']],
 ['补给码头',160,['BBP','BRB']],
 ['离岸跳岛',350,['GSG','GGH','WGW']],
 ['封锁区',600,['CCWC','HCGC','WCHS']]
]
// R ramp, W wall, C containers, H hurdles, P promenade,
// G full gap, S partial gap, B bonus.
export function randomStream(seed){
 let x=seed>>>0
 return ()=>{
   x=(x+0x6d2b79f5)>>>0
   let y=Math.imul(x^(x>>>15),1|x)
   y^=y+Math.imul(y^(y>>>7),y|61)
   return ((y^(y>>>14))>>>0)/4294967296
 }
}

export function safeTransition(prev,row,speed){
 const v=speed(row.d)
 if(row.wall&&row.dock===null)return false
 if(!row.lanes.includes(0)||row.lanes[row.route+1]!==0)return false
 if(row.gap&&row.gap/v>.39)return false
 const exit=prev.dock!==null?15*prev.scale:prev.gap?.43*v:1
 const entry=row.dock!==null?15*row.scale:row.gap?.41*v:1
 const change=.2*Math.abs(prev.route-row.route)
 const margin=.24+change
 return row.d-prev.d>=exit+entry+margin*v
}

export function planner(seed,speed){
 const rand=randomStream(seed),pick=list=>list[Math.floor(rand()*list.length)]
 let last=null,segment=0,pattern='',title='',previousTitle='',restAt=0
 const mirror=rand()>.5?1:-1,openingStyle=rand()
 function nextSection(){
   let choices=sections.filter(([name,min])=>name!==title&&name!==previousTitle&&last.d>=min&&(name!=='补给码头'||last.d>restAt))
   if(last.d>=restAt+410)choices=[sections[6]]
   const [name,,patterns]=pick(choices)
   if(name==='补给码头')restAt=last.d+230
   previousTitle=title;title=name;segment++
   pattern=pick(patterns)
 }
 function candidate(type){
   const level=Math.min(1,last.d/950)
   const alt=[-1,0,1].filter(x=>x!==last.route)
   let route=pick(alt)
   if(type==='B'||type==='G')route=last.route
   const wall=type==='W',isPier=type==='R'||wall
   const dock=isPier?route:null
   const scale=type==='R'?.86+.28*rand():1
   const lanes=[0,0,0]
   const gapType=type==='G'||type==='S'
   const wet=type==='S'?pick([-1,0,1].filter(x=>x!==route)):null
   if(!gapType&&type!=='B'){
     for(let j=0;j<3;j++){
       if(j===route+1)continue
       if(type==='C')lanes[j]=rand()<.45+level*.5?3:pick([1,2])
       else if(type==='H')lanes[j]=j%2?1:2
       else if(rand()<.52+level*.46)lanes[j]=pick([1,2,3])
     }
     if(!lanes.some(Boolean))lanes[pick([-1,0,1].filter(x=>x!==route))+1]=pick([1,2])
   }
   const pitch=speed(last.d+45)
   const exit=last.dock!==null?15*last.scale:last.gap?.43*pitch:1
   const entry=isPier?15*scale:gapType?.41*pitch:1
   const min=Math.max(22,exit+entry+.32*pitch, 7.6+exit+.49*pitch,entry+7.6+.49*pitch)
   const d=last.d+min+rand()*5+(1-level)*4
   const gap=gapType?speed(d)*(.27+.065*rand()+.05*level):0
   return {type,d,lanes,dock,scale,wall,gap,wet,route,segment,title,passed:false}
 }
 let count=0
 return ()=>{
   if(count++<3){
     // The first few seconds teach all three gestures without a lethal obstacle.
     const lowFirst=openingStyle<.65
     const opening=count===1?[openingStyle<.18?null:-mirror,lowFirst?1:2]:count===2?[null,lowFirst?2:1]:[openingStyle>.8?null:0,0]
     const dock=opening[0],route=dock??-mirror
     const lanes=[0,opening[1],0]
     if(count===3)lanes[1+mirror]=pick([1,2])
     return last={type:dock===null?'P':'R',d:count===1?30:count===2?53+rand():76+rand(),lanes,dock,scale:1,wall:false,gap:0,wet:null,route,segment:0,title:'启航码头',passed:false}
   }
   if(!pattern)nextSection()
   const type=pattern[0];pattern=pattern.slice(1)
   for(let i=0;i<12;i++){
     const row=candidate(type)
     if(safeTransition(last,row,speed))return last=row
   }
   // Guaranteed cooldown after incompatible transitions, without unbounded retries.
   const row=candidate('B')
   row.d=Math.max(row.d,last.d+48)
   return last=row
 }
}