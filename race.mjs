import {planner} from './routes.mjs'
// Pace is a function of metres only. Half the gain is reached at 600 m.
export const BASE_SPEED=10, MAX_SPEED=22
export function speedAt(distance){
  const d=Math.max(0,distance)
  return BASE_SPEED+(MAX_SPEED-BASE_SPEED)*(d/(600+d))
}

export function course(seed){
  const next=planner(seed,speedAt)
  return ()=>{
    const row=next()
    return {...row,items:trail(row)}
  }
}
export function overWater(row,x){
  return !!row.gap&&(row.wet==null||Math.abs(row.wet-x)<.5)
}
export const TOP=1.48, HALF=15, FLAT=8
export function surface(row,x,d){
  if(row.dock===null||Math.abs(row.dock-x)>.5)return 0
  if(row.wall&&d<row.d)return d>=row.d-FLAT?TOP:0
  return TOP*Math.max(0,Math.min(1,(HALF-Math.abs(row.d-d)/(row.scale??1))/(HALF-FLAT)))
}
export const ESCAPE=5
function trail(row){
  const x=row.route
  const arc=overWater(row,x)
  const n=arc?5:row.type==='B'?11:7
  const v=speedAt(row.d)
  return Array.from({length:n},(_,i)=>{
    // Leave the landing zone empty on vertical piers.
    const offset=row.wall ? -3.9+1.9*i : (i-(n-1)/2)*(arc?v*.15:row.type==='B'?1.5:2.5)
    const d=row.d+offset
    // The arc follows a jump launched just before the break.
    const t=.41+offset/v
    const y=.77+(arc?9.06*t-11*t*t:surface(row,x,d))
    return {x,d,y,taken:0,missed:false}
  })
}
export class Race {
  constructor(seed=Date.now()){
    this.seed=seed>>>0
    this.next=course(this.seed)
    this.rows=Array.from({length:8},this.next)
    this.x=this.lane=this.air=this.slide=this.d=this.danger=this.time=0
    this.over=false;this.deck=this.floor=this.fall=this.vy=this.flash=this.gems=this.chain=this.pose=0
  }
  get speed(){return speedAt(this.d)}
  fail(reason){
    this.over=true
    this.reason=reason
  }
  input(k){
    if(k==='left'||k==='right') this.lane=Math.min(1,Math.max(-1,this.lane+(k==='left'?-1:1)))
    if(k==='up'&&!this.air&&!this.fall){this.slide=0;this.air=1;this.vy=9.06}
    if(k==='down'){this.slide=.92;if(this.air)this.vy=Math.min(this.vy,-8)}
  }
  step(dt){
    if(this.over)return
    this.time+=dt
    const oldX=this.x
    this.x+=Math.max(-dt*5,Math.min(dt*5,this.lane-this.x))
    for(const k of ['flash','slide','danger']) this[k]=Math.max(0,this[k]-dt)
    const target=this.slide>.19&&!this.air?1:0
    this.pose=Math.max(0,Math.min(1,this.pose+dt*(target?6.25:-5.4)))
    const previous=this.d
    this.d+=dt*speedAt(this.d+.5*dt*this.speed)
    for(const row of this.rows){
      const edge=row.d-FLAT
      if(row.wall&&previous<edge&&this.d>=edge&&Math.abs(this.x-row.dock)<=.5&&this.deck<TOP){
        this.fail('wall');return
      }
    }
    const floorAt=x=>this.rows.reduce((h,r)=>Math.max(h,surface(r,x,this.d)),0)
    let floor=floorAt(this.x)
    if(floor>this.deck+.12){
      // Solid sides. Enter via the ramp or jump across from the next pontoon.
      this.lane=Math.round(oldX)
      this.x=oldX
      floor=floorAt(this.x)
    }
    this.floor=floor
    if(this.air||floor<this.deck-.05||this.fall){
      this.vy-=22*dt
      this.deck+=this.vy*dt
      this.fall=this.vy<0
      if(this.deck<=floor){
        this.deck=floor
        this.air=this.fall=this.vy=0
      }
    }else this.deck=floor
    for(const r of this.rows){
      if(r.gap){
        // Check every substep across the opening, including early landings.
        if(overWater(r,this.x)&&Math.abs(this.d-r.d)<r.gap/2&&this.deck<=0){
          this.fail('water');return
        }
        if(this.d>=r.d+r.gap/2)r.passed=true
        continue
      }
      if(Math.abs(r.d-this.d)<=.6&&r.lanes.some((v,i)=>v===3&&Math.abs(i-1-this.x)<.51)){
        this.fail('cargo');return
      }
      if(r.passed||r.d-this.d>.5)continue
      r.passed=true

      const hit=r.lanes.some((v,i)=>Math.abs(i-1-this.x)<.51&&
        (v===1&&this.deck<.85||v===2&&(this.pose<.68||this.deck>.2)))
      if(hit){
        if(this.danger)this.fail('caught')
        else this.danger=8
      }
    }
    if(this.over)return
    if(!this.danger)this.chain=0
    for(const row of this.rows){
      if(row.d>this.d+10)break
      for(const item of row.items??[]){
        if(item.taken||item.missed)continue
        const dz=item.d-this.d
        if(dz>.57)break
        if(dz<-.57){item.missed=true;this.chain=0;continue}
        // A ground gem requires actual foot contact, even on the first frame of a jump.
        if(!overWater(row,item.x)&&(this.air||this.fall||this.deck>this.floor+.001))continue
        if(Math.abs(item.x-this.x)>.42||Math.abs(item.y-(this.deck+.8))>.88)continue
        item.taken=this.time
        this.gems++
        if(this.danger&&++this.chain>=ESCAPE){
          this.danger=0;this.chain=0;this.flash=1.2
        }
      }
    }
    if(this.rows[0].d<this.d-24){this.rows.shift();this.rows.push(this.next())}
  }
}

