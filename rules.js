'use strict';
// Arena coordinates are in metres. Positive Z points down the shared screen.
const Bash = (() => {
const pilots = [
  ['Pancake','#ff7846',[1,0,0,0],2],
  ['Yo-Yo','#32e1c4',[0,2,2,2],1],
  ['Tanky','#bc90ff',[2,1,1,1],0],
  ['Whisk','#ffce41',[1,0,3,3],3],
  ['Scoops','#63baff',[1,1,4,1],2],
  ['Zippy','#ff81b9',[0,2,1,0],3]
];
const slots = ['Frame','Drive','Tool','Gadget'];
const parts = [
  [
    ['Bean','Quick off the line, easy to launch.','Recharge boost when you land after being launched.'],
    ['Boxer','Balanced speed and weight.','Bounce off walls at full speed.'],
    ['Brick','Hard to shove, slower to accelerate.','Boosted rams hit harder and dislodge extra scrap.']
  ],[
    ['Racing tyres','Fast straights, wide turns.','Sharp turns recharge your boost faster.'],
    ['Tracks','Strong grip and tight turns.','Ignore conveyors and resist knockback.'],
    ['Hover pads','Glide sideways with little friction.','Boost to hop over incoming hits.']
  ],[
    ['Flipper','Launch rivals, the ball or scrap in front of you.','Launch targets higher and farther.'],
    ['Spring fist','Punch straight ahead.','Stun with a jab, then fire a long punch.'],
    ['Magnet','Pull in loot. Repel close balls and Bowl rivals.','Pull rivals in, then fling them back.'],
    ['Spinner','Sweep targets out to the side.','Strike in a full circle.'],
    ['Forklift','Scoop cargo up close. Tap again to throw.','Fire cargo on boost. Shove harder in Bowl and Derby.']
  ],[
    ['Jump jets','Leap over incoming hits.','Tap again in midair to change direction.'],
    ['Bubble','Shield yourself from one hit.','Reflect a blocked attack.'],
    ['Anchor','Stand firm against hits. Tap again to move.','Press again to spring forwards.'],
    ['Pulse','Push everything nearby away.','Pull targets in before blasting them out.']
  ]
];
const modes = [
  {name:'Bash Bowl',arena:'Switchyard',seconds:90,tag:'Free-for-all',hint:'Knock rivals through the open gates. The gates switch every 8 seconds.'},
  {name:'Bot Ball',arena:'Neon Stadium',seconds:120,tag:'2 vs 2',hint:'Blue P1 + P3 shoot right. Pink P2 + P4 shoot left. Ram the ball or use your tool.'},
  {name:'Scrap Heist',arena:'The Foundry',seconds:120,tag:'Free-for-all',hint:'Collect up to 3 cells. Return to your corner to bank them. Hit rivals to steal.'},
  {name:'Treasure Train',arena:'Goldrush Junction',seconds:120,tag:'Free-for-all',hint:'Hitch wagons. Cut through a rival’s train to steal its tail. Drive home to score.'},
  {name:'Demolition Derby',arena:'The Crusher',seconds:90,tag:'KO race',hint:'100 HP per life. Most KOs wins. Damage dealt breaks ties.'},
  {name:'Circuit Rush',arena:'Switchback',seconds:120,tag:'3 laps',hint:'Follow the arrows. Hit teal pads for speed. Dodge the orange barriers or jump over them.'}
];
const fresh=(count=4)=>pilots.slice(0,count).map(p=>({kit:[...p[2]],bolt:p[3]}));
const valid=(b,count=4)=>Array.isArray(b)&&b.length===count&&b.every(v=>v&&Array.isArray(v.kit)&&v.kit.length===4&&v.kit.every((n,i)=>Number.isInteger(n)&&!!parts[i][n])&&Number.isInteger(v.bolt)&&!!slots[v.bolt]);
const X=15,Z=9,GOAL=3.45,STEP=1/60;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const len=Math.hypot;
const dist=(a,b)=>len(a.x-b.x,a.z-b.z);
const vaults=[[-12,-6],[12,-6],[-12,6],[12,6]];
const teamColors=['#38bcff','#ff5888'];
const duelVaults=[[-12,0],[12,0]];
const homes=[null,null,duelVaults,[[-11,-5],[11,-5],[0,6]],vaults,[...vaults,[0,-6]],[...vaults,[0,-6],[0,6]]];
// Keep the trip back to a depot comparable between middle and corner seats.
const depots=[null,null,duelVaults,[[-8,-4.5],[8,-4.5],[0,6.4]],vaults,
  [[-10,-6],[10,-6],[-10,6],[10,6],[0,-6.4]],
  [[-10,-6],[10,-6],[-10,6],[10,6],[-12.4,0],[12.4,0]]];
function goalFor([x,z],i){
  const axis=x?'x':'z',across=x?'z':'x';
  const edge=x?Math.sign(x)*X:Math.sign(z)*Z,mid=x?Math.sign(z)*4.45:0;
  return {i,axis,across,edge,mid,half:x?2.55:2.15,[axis]:edge,[across]:mid};
}
const duelHints=[
  'Knock your rival through an open gate. The gates switch every 8 seconds.',
  'P1 shoots right. P2 shoots left. Defend your goal and score at the other end.',
  'Collect up to 3 cells in midfield. Return to your side to bank them. Hit your rival to steal.',
  'Hitch wagons and cut through your rival’s train. Return to your side to score.'
];
const pace=(v,limit)=>{const l=len(v.vx,v.vz);if(l>limit){v.vx*=limit/l;v.vz*=limit/l;}};
const body=(x,z,r)=>({x,z,r,y:0,vx:0,vz:0,vy:0});
const belt=(x,z)=>Math.abs(Math.abs(x)-5)<1.32&&Math.abs(z)<6.9?Math.sign(x):0;
const gates=t=>Math.floor(t/8)%2; // 0 north/south, 1 east/west
const CPU=Symbol('CPU');
const TRAIN=3,DERBY=4,RACE=5,MAX_HP=100,DEPOT_RADIUS=2.25;
const derbyStarts=[[-10,-5],[10,5],[-10,5],[10,-5],[0,-6],[0,6],[-12,0],[12,0]];
const derbyArenas=['The Crusher','Trapworks','Overpass'];
// The driving surface is separate from jump height. A jet jump or a flipper
// can't switch lanes through the deck. Both routes meet at the ramp mouths.
class Overpass {
  constructor(scale){
    this.span=3.65*scale; // half-width of the clear tunnel
    this.end=9.7*scale;
    this.side=2.48*scale;
    this.height=3.36;
    this.grade=this.height/(this.end-this.span);
    // Shortest paths between the mouths and the corners of the solid ramps.
    // The only elevated link is 0 <-> 1. The remaining links are on the floor.
    const mouth=this.end+1.5,corner=this.side+1.65;
    const nodes=this.nodes=[{x:-mouth,z:0},{x:mouth,z:0}];
    for(const z of [-corner,corner]){
      for(const x of [-mouth,-this.span+1.65,this.span-1.65,mouth])nodes.push({x,z});
    }
    const path=this.path=nodes.map((a,i)=>nodes.map((b,j)=>({
      cost:i<2&&j<2||this.clear(a,b,1.15)?dist(a,b):Infinity,next:j
    })));
    for(const k of nodes.keys())for(const row of path)for(const j of nodes.keys()){
      const cost=row[k].cost+path[k][j].cost;
      if(cost<row[j].cost)row[j]={cost,next:row[k].next};
    }
  }
  elevation(x){return clamp((this.end-Math.abs(x))*this.grade,0,this.height);}
  tilt(x){return Math.abs(x)>this.span?-Math.sign(x)*Math.atan(this.grade):0;}
  // Clip a ground-level sight line against each ramp foundation.
  clear(a,b,pad=0){
    for(const s of [-1,1]){
      let lo=0,hi=1;
      for(const [start,delta,min,max] of [
        [s*a.x,s*(b.x-a.x),this.span-pad,this.end+pad],
        [a.z,b.z-a.z,-this.side-pad,this.side+pad]
      ]){
        if(!delta){if(start<min||start>max)hi=-1;continue;}
        const t=(min-start)/delta,u=(max-start)/delta;
        lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));
      }
      if(lo<=hi)return false;
    }
    return true;
  }
  connected(a,b){
    if(a.onBridge&&b.onBridge)return true;
    if(!a.onBridge&&!b.onBridge)return this.clear(a,b);
    const top=a.onBridge?a:b,ground=a.onBridge?b:a;
    return top.x*ground.x>0&&Math.abs(ground.x)>=this.end&&Math.abs(ground.z)<this.side;
  }
  route(a,b){
    if(a.onBridge&&b.onBridge||!a.onBridge&&!b.onBridge&&this.clear(a,b,Math.min(a.r,b.r)-.04))
      return {point:b,cost:dist(a,b)};
    const links=bot=>this.nodes.map((node,i)=>{
      if(bot.onBridge)return i<2?dist(bot,node):Infinity;
      // Cars can sit flush against a wall, including the open end of a ramp.
      if(i<2&&Math.abs(bot.x)>=this.end&&node.x*bot.x>0)return dist(bot,node);
      return this.clear(bot,node,bot.r-.05)?dist(bot,node):Infinity;
    });
    const from=links(a),to=links(b);
    let point=b,cost=Infinity;
    for(const i of from.keys())for(const j of to.keys()){
      const link=this.path[i][j],length=from[i]+link.cost+to[j];
      if(length>=cost)continue;
      cost=length;
      point=from[i]>.94?this.nodes[i]:i===j?b:this.nodes[link.next];
    }
    return {point,cost};
  }
  // Resolve both driving and collision displacement against the same kerbs.
  resolve(game,b){
    if(b.out)return;
    const x=Math.abs(b.x),z=Math.abs(b.z),before=b.base;
    if(x>=this.end)b.onBridge=false;
    else if(!b.onBridge&&x>this.span-b.r&&z<this.side+b.r){
      if(x>this.end-1.6&&z<this.side-.22*b.r)b.onBridge=true;
      else if(x-this.span+b.r<this.side+b.r-z){
        game.bump(b,'x',Math.sign(b.x)*(this.span-b.r),Math.sign(b.x));
      }else{
        const side=Math.sign(b.z)||1;
        game.bump(b,'z',side*(this.side+b.r),-side);
      }
    }
    if(b.onBridge&&z>this.side-b.r)game.bump(b,'z',Math.sign(b.z)*(this.side-b.r),Math.sign(b.z));
    b.base=b.onBridge?this.elevation(b.x):0;
    b.tilt=b.onBridge?this.tilt(b.x):0;
    if(b.y>0)b.y=Math.max(0,b.y+before-b.base);
    if(!b.onBridge&&x<this.span&&z<this.side+b.r&&b.y>this.height-2.15){
      b.y=this.height-2.15;b.vy=Math.min(b.vy,0);
    }
  }
}
// A six-second cycle alternates sides. The rendered panels and the collision
// aperture both follow this fraction, including the opening and closing travel.
function doorPhase(t,side){
  const phase=(t+(side?6:0))%12;
  return {warning:phase>=2&&phase<4,open:clamp(Math.min(phase-4,5.85-phase)/.25,0,1)};
}
const trainValue=n=>n+Math.floor(n/3);
const toolCooldown=[1.5,1.35,1.6,1.35,1.5];
const gadgetCooldown=[2.8,5.5,3.1,5];
// Each entry lists the standard hit, upgraded hit and optional follow-up.
// Share these values with the workshop so the damage preview stays accurate.
const derbyDamage={
  tools:[[19,22],[17,6,12],[18,11,11],[16,20],[18,22]],
  jets:[9,12],pulse:19,pull:7,ram:[18,25],slam:5,reflect:.45
};
function strikeDamage(kind,enhanced,follow){
  if(kind===5)return follow?derbyDamage.tools[2][2]:derbyDamage.pulse;
  if(kind===6)return derbyDamage.pull;
  if(kind===7)return derbyDamage.jets[+enhanced];
  return derbyDamage.tools[kind][follow?2:+enhanced];
}
const stats=()=>({hits:0,blocks:0,rams:0,kos:0,goals:0,saves:0,deliveries:0,steals:0,bestTrain:0,damageDealt:0,damageTaken:0,deaths:0});
const combatAwards=[
  ['hits','Heavy Hitter','hit'],['blocks','Iron Wall','block']
];
const eventAwards=[
  [['kos','Ring King','knockout'],['rams','Ram Champ','ram']],
  [['goals','Sharpshooter','goal'],['saves','Safe Hands','save']],
  [['deliveries','Scrap Star','cell'],['steals','Master Thief','steal']],
  [['bestTrain','Big Haul','wagon'],['steals','Master Thief','steal']],
  [['damageDealt','Wrecking Crew','HP dealt'],['kos','KO Champ','knockout']],
  [['pads','Turbo Hunter','speed pad']]
];

// Pull each wagon from its front hitch. When a link runs into the arena edge,
// pivot it around its leader so it can follow along the wall.
function alignTrain(bot,{x:X,z:Z}){
  let lead=bot,heading=bot.towAngle;
  for(const w of bot.train){
    const gap=lead===bot?bot.r+.86:1.43;
    const delta=w.fresh?0:Math.atan2(lead.x-w.x,lead.z-w.z)-heading;
    const turn=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-1.3,1.3);
    let angle=heading+turn;
    const fits=a=>Math.abs(lead.x-Math.sin(a)*gap)<=X-.68&&Math.abs(lead.z-Math.cos(a)*gap)<=Z-.68;
    if(!fits(angle)){
      for(let k=1;k<=32;k++){
        const step=Math.PI*k/32;
        if(fits(angle+step)){angle+=step;break;}
        if(fits(angle-step)){angle-=step;break;}
      }
    }
    w.angle=angle;w.fresh=false;
    w.x=lead.x-Math.sin(angle)*gap;w.z=lead.z-Math.cos(angle)*gap;
    lead=w;heading=angle;
  }
}

const courses=['Switchback','Sky Eight','Drop Zone'];
// Fillet a closed polygon with tangent arcs. A constant corner radius leaves
// room for three side-by-side bots, even on the two tight upper corners.
function dropRoute(add){
  const corners=[[0,7.08],[8.5,7.08],[15.8,.8],[15.8,-7.08],[9.6,-7.08],
    [4.25,-4.07],[-1.4,-4.07],[-8.4,-7.08],[-15.8,-7.08],[-15.8,1.3],[-9.9,7.08],[0,7.08]];
  let x=0,z=7.08;
  add(x,z);
  function line(a,b){
    const n=Math.ceil(len(a-x,b-z)*3);
    for(let j=1;j<=n;j++)add(x+(a-x)*j/n,z+(b-z)*j/n);
  }
  for(let k=1;k<corners.length-1;k++){
    const [a,b]=corners[k],[u,v]=corners[k-1],[q,r]=corners[k+1];
    const heading=Math.atan2(b-v,a-u),exit=Math.atan2(r-b,q-a);
    const turn=Math.atan2(Math.sin(exit-heading),Math.cos(exit-heading));
    const radius=3.87,cut=radius*Math.tan(Math.abs(turn)/2);
    const startX=a-cut*Math.cos(heading),startZ=b-cut*Math.sin(heading);
    line(startX,startZ);
    const steps=Math.ceil(radius*Math.abs(turn)*3);
    for(let j=1;j<=steps;j++){
      const angle=heading+turn*j/steps;
      x=startX+Math.sign(turn)*radius*(Math.sin(angle)-Math.sin(heading));
      z=startZ-Math.sign(turn)*radius*(Math.cos(angle)-Math.cos(heading));
      add(x,z);
    }
  }
  line(0,7.08);
}
// The two inner tangents cross at the origin. Starting on the lower left
// keeps the grid and finish stripe clear of both bridge approaches.
function eightRoute(add,a,r){
  const angle=Math.asin(r/a),join=a-r*Math.sin(angle),z=r*Math.cos(angle);
  for(let j=0;j<24;j++){
    const t=angle*j/24;
    add(-a+r*Math.sin(t),r*Math.cos(t));
  }
  for(let j=0;j<40;j++)add(join*(j/20-1),z*(1-j/20));
  for(let j=0;j<104;j++){
    const t=Math.PI+angle-(Math.PI+2*angle)*j/104;
    add(a+r*Math.sin(t),r*Math.cos(t));
  }
  for(let j=0;j<40;j++)add(join*(1-j/20),z*(1-j/20));
  for(let j=0;j<=80;j++){
    const t=Math.PI-angle+(Math.PI+angle)*j/80;
    add(-a+r*Math.sin(t),r*Math.cos(t));
  }
}

// One centreline defines the road mesh, collision rails, obstacles and racing
// line. Keep curvilinear progress (s) independent of world position and height.
class Circuit {
  constructor(scale,reverse,laps,course=0){
    this.course=Number.isInteger(course)&&courses[course]?course:0;
    this.eight=this.course===1;this.drop=this.course===2;
    this.laps=laps;this.reverse=reverse;
    this.width=2.76*scale;
    this.dir=reverse?-1:1;
    const pts=this.pts=[],a=8.8,r=7.02;
    let length=0;
    const add=(x,z)=>{
      x*=scale*this.dir;z*=scale;
      if(pts.length)length+=dist(pts.at(-1),{x,z});
      pts.push({x,z,s:length});
    };
    if(this.eight){
      this.island=8.98*scale*this.dir;
      eightRoute(add,8.98,6.9);
      const [deck,tunnel]=pts.filter(p=>p.x===0&&p.z===0);
      this.over=deck.s;this.under=tunnel.s;
    }else if(this.drop)dropRoute(add);
    else{
      for(let i=0;i<32;i++)add(a*i/32,r);
      for(let i=0;i<56;i++){
        const t=Math.PI*i/56;
        add(a+r*Math.sin(t),r*Math.cos(t));
      }
      for(let i=0;i<72;i++){
        const f=i/72;
        // Flow around the timing tower, then sweep back out before the hairpin.
        add(a-2*a*f,-r+1.76*Math.sin(Math.PI*f)**2*(1+.34*Math.sin(2*Math.PI*f)));
      }
      for(let i=0;i<56;i++){
        const t=Math.PI*i/56;
        add(-a-r*Math.sin(t),-r*Math.cos(t));
      }
      for(let i=0;i<=32;i++)add(-a+a*i/32,r);
    }
    this.length=length;
    for(let i=0;i<pts.length;i++){
      const p=pts[i],prev=pts[i?i-1:pts.length-2],next=pts[i===pts.length-1?1:i+1];
      const l=dist(prev,next);
      p.tx=(next.x-prev.x)/l;p.tz=(next.z-prev.z)/l;
      if(i<pts.length-1){
        p.vx=next.x-p.x;p.vz=next.z-p.z;p.size=next.s-p.s;
      }
    }
    const pads=this.eight?[.061,.305,.559,.798]:this.drop?[.154,.553,.841]:[.105,.397,.795];
    this.pads=pads.map(f=>({s:f*length,offset:-1.48*this.inside(f*length),w:3.15,d:3.42}));
    this.strips=(this.eight?[.419,.899]:this.drop?[]:[.313,.895]).map(f=>({
      s:f*length,offset:1.89*this.inside(f*length),w:4.9,d:2.25}));
    this.obstacles=(this.eight?[.345,.843]:this.drop?[.37,.646]:[.21,.713]).map(f=>({
      s:f*length,offset:2.88*this.inside(f*length),r:1.39}));
    if(!this.eight&&!this.drop){
      this.slider={s:length*.56,r:1.37,moving:true};
      this.obstacles.push(this.slider);
    }
    this.hatches=[];
    if(this.drop){
      // Put each opening on a straight, with more than a full bot width of
      // permanent asphalt beside it. Offsets alternate between racing lines.
      [[5.45,7.08],[15.8,-2.09],[1.7,-4.07],[-15.8,-1.78]].forEach(([x,z],index)=>{
        const {s}=this.locate({x:x*scale*this.dir,z:z*scale});
        const offset=index%2?-1.76:1.76;
        this.hatches.push({...this.at(s,offset),offset,w:4.88,d:4.35,phase:index*2,open:0,warning:false});
      });
    }
    this.board=this.eight?{x:this.island,z:0,size:.66}:{x:0,z:this.drop?-.03:.21,size:1};
    this.update(0);
  }
  inside(s){return this.eight&&s>this.over&&s<this.under?-1:1;}
  bay(i,n){
    if(!this.eight)return {x:(i-(n-1)/2)*3.06,z:2.98};
    const cols=Math.ceil(n/2);
    return {x:-this.island+(i%cols-(cols-1)/2)*3.27,z:i<cols?-1.65:1.65};
  }
  // Road height is independent of a driver's jump. Both ends of every ramp
  // blend into the flat road with a horizontal tangent.
  height(s){
    if(this.eight){
      const d=Math.abs(this.delta(s-this.over));
      const u=clamp((16.55-d)/10.4,0,1);
      return 4.65*u*u*(3-2*u);
    }
    const f=s/this.length;
    if(this.drop){
      const u=clamp((Math.abs(f-.5)-.09)/.14,0,1);
      return 1.46*(1-u*u*(3-2*u));
    }
    return 1.48*Math.sin(2*Math.PI*f)**2;
  }
  connected(a,b){
    return !this.eight||Math.abs(this.delta(a.road.s-b.road.s))<this.length*.22;
  }
  underSpan(b){return this.eight&&!b.out&&Math.abs(this.delta(b.road.s-this.under))<11.6;}
  phase(h,time){return (time+h.phase)%8;}
  update(time,game){
    if(this.slider)this.slider.offset=2.75*Math.sin(time*1.52);
    for(const o of this.obstacles)Object.assign(o,this.at(o.s,o.offset));
    for(const h of this.hatches){
      const t=this.phase(h,time),warning=t>=4.45&&t<6;
      const open=clamp(Math.min(t-6,7.77-t)/.24,0,1);
      if(game&&game.bots.some(b=>!b.out&&Math.abs(this.delta(h.s-b.road.s))<23)){
        if(warning&&!h.warning)game.emit('warning',h);
        if(open&&!h.open)game.emit('hatch',h);
      }
      h.warning=warning;h.open=open;
    }
  }
  // Nearest point on a segment, with a smooth normal even at its ends.
  sample(i,t,offset=0){
    const p=this.pts[i],q=this.pts[i+1];
    const x=p.tx+(q.tx-p.tx)*t,z=p.tz+(q.tz-p.tz)*t,l=len(x,z);
    const tx=x/l,tz=z/l,nx=tz*this.dir,nz=-tx*this.dir;
    const s=p.s+t*p.size;
    return {x:p.x+t*p.vx+offset*nx,z:p.z+t*p.vz+offset*nz,tx,tz,nx,nz,s,i,
      base:this.height(s),grade:(this.height(s+.03)-this.height(s-.03))/.06};
  }
  at(s,offset=0){
    s=(s%this.length+this.length)%this.length;
    let lo=0,hi=this.pts.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(this.pts[mid].s>s)hi=mid;else lo=mid;
    }
    const p=this.pts[lo];
    return this.sample(lo,(s-p.s)/p.size,offset);
  }
  locate(b){
    let best=Infinity,segment=0,u=0;
    const n=this.pts.length-1;
    // A bot advances less than one metre per tick. Only consider the current
    // stretch of road when the nearest point could belong to the other deck.
    const local=this.eight&&b.road,first=local?b.road.i-24:0,end=local?first+49:n;
    for(let k=first;k<end;k++){
      const i=(k+n)%n,p=this.pts[i],x=b.x-p.x,z=b.z-p.z;
      const t=clamp((x*p.vx+z*p.vz)/(p.size*p.size),0,1);
      const d=(x-t*p.vx)**2+(z-t*p.vz)**2;
      if(d<best){best=d;segment=i;u=t;}
    }
    // Solve for the cross-section with the same interpolated normal used by
    // at(). Projecting onto the polygon alone causes little jumps in lap
    // distance as an outside tyre moves from one short segment to the next.
    for(let step=-1;step<=1;step++){
      const i=(segment+step+n)%n,a=this.pts[i],c=this.pts[i+1];
      const start=(b.x-a.x)*a.tx+(b.z-a.z)*a.tz;
      const end=(b.x-c.x)*c.tx+(b.z-c.z)*c.tz;
      if(start>=0&&end<=0&&start>end){
        segment=i;u=start/(start-end);break;
      }
    }
    const p=this.sample(segment,u);
    p.offset=(b.x-p.x)*p.nx+(b.z-p.z)*p.nz;
    return p;
  }
  delta(d){
    return d>this.length/2?d-this.length:d< -this.length/2?d+this.length:d;
  }
  grid(b,n,slot){
    const rows=n<=3?1:2,across=Math.ceil(n/rows);
    const row=Math.floor(slot/across),cols=row?n-across:across;
    const start=-2.05-row*3.42,offset=(slot%across-(cols-1)/2)*2.95;
    const p=this.at(start,offset);
    Object.assign(b,{x:p.x,z:p.z,base:p.base,dx:p.tx,dz:p.tz,angle:Math.atan2(p.tx,p.tz),
      road:{...p,offset},distance:start,lapStart:null,finish:null,bestLap:null,place:1,
      turbo:0,draft:0,slow:0,wrong:0,bumper:0,padLock:0,launch:null});
    b.stats.pads=0;
    if(this.drop)b.stats.falls=0;
  }
  rail(b){
    const p=this.locate(b),edge=this.width-b.r;
    const spill=p.offset-clamp(p.offset,-edge,edge);
    if(spill){
      b.x-=p.nx*spill;b.z-=p.nz*spill;p.offset-=spill;
      // Slide round a bend instead of bouncing to a standstill.
      const v=b.vx*p.nx+b.vz*p.nz;
      if(v*spill>0){
        const bounce=b.frame===1&&b.bolt===0?.52:.12;
        const slide=clamp((b.vx*p.tx+b.vz*p.tz)/3,-1,1)*Math.abs(v)*.29;
        b.vx+=p.tx*slide-p.nx*v*(1+bounce);b.vz+=p.tz*slide-p.nz*v*(1+bounce);
        if(Math.abs(v)>8)b.dash=0;
      }
    }
    return p;
  }
  drive(game,b,dt){
    for(const k of ['turbo','slow','padLock','bumper'])b[k]=Math.max(0,b[k]-dt);
    for(const o of this.obstacles){
      const d=dist(o,b),over=o.r+b.r-d;
      if(b.y>1||over<=0||Math.abs(this.delta(b.road.s-o.s))>9)continue;
      const nx=d?(b.x-o.x)/d:o.nx,nz=d?(b.z-o.z)/d:o.nz;
      b.x+=over*nx;b.z+=over*nz;
      const impact=-b.vx*nx-b.vz*nz;
      if(impact<=0)continue;
      // Glancing contacts preserve speed. A square hit nudges a driver toward
      // the wider opening so holding forward won't pin them against a tyre.
      const kick=impact>5?Math.sign(-o.offset||1)*4:0;
      b.vx+=nx*impact*1.34+kick*o.nx;
      b.vz+=nz*impact*1.34+kick*o.nz;
      b.dash=0;
      if(impact>4&&!b.bumper){b.bumper=.42;game.emit('wall',b);}
    }
    const p=this.rail(b),ds=this.delta(p.s-b.road.s);
    const prev=b.distance;
    b.distance+=ds;b.road=p;b.base=p.base;
    if(this.eight&&Math.abs(this.delta(p.s-this.under))<6.7&&b.y>2.18){
      b.y=2.18;b.vy=Math.min(0,b.vy);
    }
    for(const h of this.hatches){
      if(b.inv||b.y>.34||h.open<.47||Math.abs(p.s-h.s)>=h.d*h.open/2||Math.abs(p.offset-h.offset)>=h.w/2)continue;
      game.exit('fall',b,'DROP!');
      b.stats.falls++;b.out=.95;b.fall=h;
      b.vx=b.vz=b.vy=b.dash=b.turbo=b.draft=b.anchor=b.shield=b.secondPulse=b.toss=b.second=b.stun=b.swing=0;
      b.landBonus=b.airJump=b.jumping=false;
      return;
    }
    b.wrong=clamp(b.wrong+(ds<-.025?dt:-dt*2),0,1);
    const on=tile=>Math.abs(p.s-tile.s)<tile.d/2&&Math.abs(p.offset-tile.offset)<tile.w/2;
    if(b.y<.33&&this.strips.some(on)){
      if(!b.slow){
        b.vx*=.55;b.vz*=.55;b.dash=b.turbo=0;
        game.emit('rumble',b);
      }
      b.slow=.32;
    }
    if(!b.padLock&&ds>0&&this.pads.some(on)){
      b.turbo=1.13;b.padLock=1.8;b.slow=0;b.stats.pads++;
      game.emit('boost',b);
    }
    // Signed, unwrapped distance means reversing and re-crossing the stripe
    // cannot mint another lap. Interpolate the crossing within this tick.
    const next=b.lapStart===null?0:(b.score+1)*this.length;
    if(prev>=next||b.distance<next)return;
    const when=game.time-dt*(b.distance-next)/ds;
    if(b.lapStart!==null){
      b.score++;
      b.bestLap=Math.min(b.bestLap??Infinity,when-b.lapStart);
      if(b.score===this.laps){
        b.finish=when;b.launch={x:b.x,z:b.z,y:b.base+b.y};b.out=Infinity;
        b.vx=b.vz=b.dash=b.shield=b.anchor=b.turbo=0;
        game.emit('score',b,'FINISH!');
      }else game.emit('score',b,b.score===this.laps-1?'FINAL LAP':'LAP '+(b.score+1));
    }
    b.lapStart=when;
  }
  recover(b){
    // Restore the same progress in the safe half of this lane, never ahead
    // of the point where the robot fell.
    const offset=-Math.sign(b.fall.offset)*2.03;
    const p=this.at(b.road.s,offset);
    Object.assign(b,{x:p.x,z:p.z,base:p.base,road:{...p,offset},dx:p.tx,dz:p.tz,
      angle:Math.atan2(p.tx,p.tz),out:0,fall:null,inv:1.05,y:.51,mind:0,ai:{}});
  }
  updateRace(game,dt){
    for(const b of game.bots)if(!b.out)this.drive(game,b,dt);
    const order=game.bots.slice().sort((a,b)=>a.finish||b.finish?
      (a.finish??Infinity)-(b.finish??Infinity):b.distance-a.distance);
    for(const [i,b] of order.entries()){
      b.place=i&&b.finish&&b.finish===order[i-1].finish?order[i-1].place:i+1;
      if(b.finish){
        // Retire finishers into their own infield bays, out of live traffic.
        const u=clamp((game.time-b.finish)/.68,0,1),t=u*u*(3-2*u);
        const bay=this.bay(i,order.length);
        b.x=b.launch.x*(1-t)+bay.x*t;b.z=b.launch.z*(1-t)+bay.z*t;
        b.base=0;b.y=b.launch.y*(1-t)+2.8*Math.sin(Math.PI*u);b.angle=(1-t)*this.dir*Math.PI/2;
        b.dx=Math.sin(b.angle);b.dz=Math.cos(b.angle);
        continue;
      }
      const towing=order.some(a=>a!==b&&!a.out&&a.distance-b.distance>1.5&&a.distance-b.distance<7.5&&
        Math.abs(b.road.offset-a.road.offset)<1.62&&a.vx*a.road.tx+a.vz*a.road.tz>5);
      b.draft=clamp(b.draft+dt*(towing?3.6:-1.7),0,1);
    }
    this.leader=order[0];
    if(this.leader.finish){
      game.left=Math.max(0,Math.min(game.left,this.leader.finish+8-game.time));
      if(order.at(-1).finish)game.left=0;
    }
  }
  driver(game,b){
    const p=b.road;
    const near=o=>this.delta(o.s-p.s);
    let lane=1.35*this.inside(p.s);
    for(const pad of this.pads)if(near(pad)>-1&&near(pad)<11)lane=pad.offset;
    for(const strip of this.strips)if(near(strip)>-1.7&&near(strip)<9)lane=-1.45*Math.sign(strip.offset);
    for(const h of this.hatches)if(near(h)>-3&&near(h)<11&&(h.warning||h.open||this.phase(h,game.time)>4.3))lane=-Math.sign(h.offset)*2.34;
    for(const o of this.obstacles){
      const gap=near(o);
      if(gap< -1.4||gap>10)continue;
      const off=o.moving?2.75*Math.sin(1.52*(game.time+Math.max(0,gap)/11)):o.offset;
      lane=off>0?-2.42:2.42;
    }
    const aim=this.at(p.s+4.6,lane+b.bias);
    const x=aim.x-b.x,z=aim.z-b.z,d=len(x,z)||1;
    const opponent=game.bots.find(o=>o!==b&&!o.out&&this.connected(b,o)&&dist(b,o)<(b.tool===2?5.9:3.74));
    const danger=this.obstacles.some(o=>near(o)>0&&near(o)<4&&Math.abs(o.offset-p.offset)<2.3)||
      this.hatches.some(h=>h.open&&near(h)>0&&near(h)<3.9&&Math.abs(h.offset-p.offset)<2.6);
    const straight=p.tx*aim.tx+p.tz*aim.tz>.94;
    return {x:x/d*.83,z:z/d*.83,tool:!!opponent&&game.random()<.31,
      boost:straight&&!danger&&game.random()<.52,
      gadget:b.gadget===0?danger:b.gadget===2?!!b.anchor||!!opponent&&opponent.toolCD<.13&&game.random()<.09:!!opponent&&game.random()<.37};
  }
}

class Game {
  constructor(mode,builds=fresh(),seed=1,freeBall=false,survival=false,arena=0,race={}){
    if(!homes[builds.length])throw new RangeError('Choose two to six robots.');
    this.mode=mode;
    this.toolCooldown=mode===RACE?[2.65,2.5,2.4,3.48,2.55]:toolCooldown;
    this.survival=mode===DERBY&&survival;
    this.duel=builds.length===2;
    this.vaults=(mode>=2?depots:homes)[builds.length];
    this.freeBall=mode===1&&!this.duel&&(freeBall||builds.length%2===1);
    this.teamPlay=mode===1&&!this.duel&&!this.freeBall;
    this.goals=this.freeBall?this.vaults.map(goalFor):duelVaults.map(([x],i)=>({...goalFor([x,0],i),half:GOAL}));
    this.colors=this.duel?pilots.slice(0,2).map(p=>p[1]):teamColors;
    // Keep the artwork in a common coordinate system. Scale the world once,
    // at launch, so joining or unplugging a controller never moves the walls.
    const scale=mode===RACE?1.68:[0,0,1,1.1,1.2,1.29,1.36][builds.length];
    this.track=mode===RACE?new Circuit(scale,!!race.reverse,race.laps===5?5:3,race.course):null;
    this.field={scale,x:(this.track?19.07:X)*scale,z:(this.track?10.26:Z)*scale};
    this.arena=mode===DERBY?Number(arena):0;
    this.bridge=this.arena===2?new Overpass(scale):null;
    this.doors=this.arena===1?[-1,1].map(s=>({
      x:s*5.5*scale,z:0,w:1.85*scale,d:2.15*scale,warning:false,open:0
    })):[];
    this.plan={mode,duel:this.duel,freeBall:this.freeBall,colors:this.colors,vaults:this.vaults,goals:this.goals,bridge:this.bridge};
    this.vaults=this.plan.vaults.map(p=>p.map(v=>v*scale));
    this.goals=this.plan.goals.map(g=>({...g,x:g.x*scale,z:g.z*scale,edge:g.edge*scale,mid:g.mid*scale,half:g.half*scale}));
    this.seed=seed>>>0;
    this.time=0;
    this.left=modes[mode].seconds;
    this.limit=this.left;
    this.teams=[0,0];
    this.ended=false;
    this.events=[];
    this.freeze=0;
    this.bots=builds.map(({kit,bolt},i)=>{
      const [frame,drive,tool,gadget]=kit;
      return {i,frame,drive,tool,gadget,bolt,score:0,stats:stats(),mass:[.78,1,1.32][frame]*(drive===1?1.09:1),cargo:0};
    });
    this.ball=mode===1?body(0,0,.77):null;
    this.cells=[];
    this.reset();
    if(this.track){
      const grid=this.bots.slice();
      for(let i=grid.length-1;i>0;i--){
        const j=Math.floor(this.random()*(i+1));
        [grid[i],grid[j]]=[grid[j],grid[i]];
      }
      grid.forEach((b,i)=>{
        this.track.grid(b,grid.length,i);
        b.bias=(this.random()-.5)*.96;
        b.place=i+1;
      });
    }
    if(mode===2){
      const start=[[0,0],[-5,-4],[5,4],[-5,4],[5,-4]];
      if(!this.duel)start.push([-8,0],[8,0]);
      if(builds.length===4)start.push([-1,-6],[1,6]);
      if(builds.length>=5)for(const x of [-7,7])for(const z of [-5.5,5.5])start.push([x,z]);
      for(const [x,z] of start)this.addCell(x*scale,z*scale);
      this.refill=1.6;
    }
    if(mode===TRAIN){
      this.refill=.8;
      for(const b of this.bots){
        b.train=[];b.towAngle=b.angle;b.nextCut=0;
      }
      for(const s of [-1,1]){
        for(const t of [-1,1]){
          if(!this.duel&&builds.length!==3)this.addCell(s*7.8*scale,t*4.4*scale);
          this.addCell(s*4.6*scale,t*2.4*scale);
          this.addCell(s*(this.vaults.some(([x,z])=>!x&&z*t>0)?3.6:2.2)*scale,t*6.6*scale);
        }
        this.addCell(s*1.15*scale,0);
        if(builds.length>=5||builds.length===3)this.addCell(s*7.8*scale,0);
      }
    }
  }
  random(){
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  emit(type,b,label,color,detail){
    this.events.push({type,x:b?.x||0,z:b?.z||0,y:b?.y||0,base:b?.base||0,i:b?.i,label,color:color||pilots[b?.i]?.[1]||'#ffffff',...detail});
  }
  exit(type,b,label,color){
    this.emit(type,b,label,color,{angle:b.angle,vx:b.vx,vz:b.vz,vy:b.vy,tilt:b.tilt});
  }
  spawn(b,respawning){
    const side=b.i%2?1:-1;
    const {scale}=this.field;
    let start=this.plan.vaults[b.i];
    if(this.mode===1)start=this.duel?[side*7,side*this.kickoff]:[side*9,b.i>=2?3:-3];
    if(this.teamPlay&&this.bots.length===6)start=b.i>=4?[side*11,0]:[side*8,b.i>=2?4.5:-4.5];
    if(this.freeBall){
      const [x,z]=this.plan.vaults[b.i],r=6.8/len(x,z);
      start=[x*r,z*r];
    }
    if(this.mode===0)start=this.duel?[side*4,side*3]:start.map(v=>v*.64);
    if(this.mode===DERBY){
      b.hp=MAX_HP;b.fellAt=null;b.slam=false;b.fall=null;b.struckAt=-Infinity;
      const n=this.bots.length;
      const angle=(b.i%2?Math.PI:0)+Math.floor(b.i/2)*2*Math.PI/n;
      // On odd-sized rosters, walk the whole ring in order.
      const theta=n%2?b.i*2*Math.PI/n-Math.PI/2:angle;
      start=[-8*Math.cos(theta),5.75*Math.sin(theta)];
      if(this.bridge){
        start=[-11.8*Math.cos(theta),6.6*Math.sin(theta)];
        if(n%2&&(b.i===1||b.i===n-1))start=[b.i===1?-11.8:11.8,n===3?1:0];
      }
      if(respawning){
        let best=-1;
        for(const [x,z] of derbyStarts){
          const clearance=Math.min(...this.bots.filter(o=>o!==b&&!o.out).map(o=>len(o.x-x*scale,o.z-z*scale)));
          if(clearance>best){best=clearance;start=[x,z];}
        }
      }
    }
    const [x,z]=start.map(v=>v*scale);
    const d=len(x,z);
    Object.assign(b,body(x,z,[.82,.92,1.01][b.frame]),{
      base:0,tilt:0,onBridge:false,
      dx:-x/d,dz:-z/d,angle:Math.atan2(-x,-z),stun:0,out:0,inv:respawning?1.2:0,
      boost:0,toolCD:0,gadgetCD:0,dash:0,swing:0,shield:0,anchor:0,hit:-1,hitTime:0,slide:0,
      jumping:false,airJump:false,second:0,toss:0,pulled:null,secondPulse:0,held:null,hold:0,mind:0,ai:{},landBonus:false,hitLock:0
    });
  }
  reset(){
    if(this.duel&&this.ball)this.kickoff=(this.random()<.5?-1:1)*(2.6+this.random()*1.8);
    for(const b of this.bots)this.spawn(b,false);
    if(this.ball)Object.assign(this.ball,body(0,0,.77),{owner:null,lastTouch:-1});
  }
  addCell(x,z,vx=0,vz=0,lock=-1){
    this.cells.push({...body(x,z,.46),vx,vz,vy:lock<0?0:5,lock,wait:.67,owner:null,previous:lock});
  }
  drop(b,count=1,pull=null){
    for(let i=0;i<count&&b.cargo;i++){
      const a=pull?Math.atan2(pull.z-b.z,pull.x-b.x):this.random()*Math.PI*2;
      this.addCell(b.x,b.z,Math.cos(a)*8,Math.sin(a)*8,b.i);
      b.cargo--;
    }
  }
  claim(b,c){
    if(c.previous>=0&&c.previous!==b.i){
      b.stats.steals++;
      this.emit('steal',b,'STEAL');
    }
    c.previous=b.i;
  }
  // A save requires an incoming shot on course for the mouth of the goal.
  // Check the path on both sides of a touch, including catches and deflections.
  side(i){return this.teamPlay?i%2:i;}
  onTarget(b){
    const t=this.ball,{axis,across,edge,mid,half}=this.goals[this.side(b.i)];
    if(t.owner||t['v'+axis]*edge<=0)return false;
    const eta=(edge-t[axis])/t['v'+axis];
    return eta>=0&&eta<1.25&&Math.abs(t[across]+eta*t['v'+across]-mid)<half;
  }
  incoming(b){
    const last=this.ball.lastTouch;
    return last>=0&&this.side(last)!==this.side(b.i)&&this.onTarget(b);
  }
  touch(b,threat=false){
    if(threat&&!this.onTarget(b)){
      b.stats.saves++;
      this.emit('save',b,'SAVE!');
    }
    this.ball.lastTouch=b.i;
  }
  damage(b,a,amount,slam=false){
    if(this.mode!==DERBY||b.out>0||b.hp<=0||a===b||this.ended)return;
    const lost=Math.min(amount,b.hp-(a?0:1));
    if(lost<=0)return;
    b.hp-=lost;b.stats.damageTaken+=lost;
    if(a)a.stats.damageDealt+=lost;
    this.emit('damage',b,(slam?'SLAM ':'')+'−'+lost,slam?'#ffda67':'#fff1df',
      {amount:lost,slam,critical:b.hp>0&&b.hp<=30&&b.hp+lost>30,hp:b.hp});
    if(b.hp>0)return;
    b.stats.deaths++;a.stats.kos++;a.score++;
    b.fellAt=this.time;b.out=this.survival?Infinity:2;
    this.exit('wreck',b,'P'+(a.i+1)+' +1 KO',pilots[a.i][1]);
    b.vx=b.vz=b.vy=b.dash=b.second=b.toss=b.secondPulse=0;
  }
  updateDoors(){
    this.doors.forEach((door,i)=>{
      const {warning,open}=doorPhase(this.time,i);
      if(warning&&!door.warning)this.emit('warning',door);
      if(open>0&&!door.open)this.emit('hatch',door);
      door.warning=warning;door.open=open;
      if(open<.5)return;
      for(const b of this.bots){
        if(b.out||b.inv||b.y>.22||Math.abs(b.x-door.x)>=door.w*open||Math.abs(b.z)>=door.d)continue;
        // Only a recent, successful strike can earn trap damage or finish a life.
        const attacker=this.time-b.struckAt<=1.5?this.bots[b.striker]:null;
        this.damage(b,attacker,20);
        if(!b.hp)continue;
        this.exit('fall',b,'DROP!');
        b.out=.86;b.fall=door;
        b.vx=b.vz=b.vy=b.dash=b.swing=b.stun=b.hitLock=b.anchor=b.shield=b.second=b.toss=b.secondPulse=0;
        b.jumping=b.airJump=b.slam=b.landBonus=false;
        b.struckAt=-Infinity;
      }
    });
  }
  shove(b,a,dx,dz,power,up=0,source='tool',damage=18){
    const followUp=this.track&&a.i===b.hit&&(source==='sling'||source==='second'||source==='echo');
    if(b.inv>0||b.out>0||a.out>0||b.hitLock>0&&!followUp)return;
    if(this.bridge&&!this.bridge.connected(a,b)||this.track&&!this.track.connected(a,b))return;
    if(this.side(b.i)===this.side(a.i))return;
    if(b.anchor>0||b.shield>0){
      b.stats.blocks++;
      b.shield=0;
      this.emit('block',b,'BLOCK',null,{kind:b.anchor?2:1});
      if(!b.anchor&&b.bolt===3&&source!=='reflection')this.shove(a,b,-dx,-dz,power*.9,up,'reflection',Math.round(damage*derbyDamage.reflect));
      return;
    }
    a.stats.hits++;
    if(source==='ram')a.stats.rams++;
    const factor=power/b.mass*(b.drive===1&&b.bolt===1?.77:1);
    b.vx=b.vx*.25+dx*factor;
    b.vz=b.vz*.25+dz*factor;
    b.vy=Math.max(b.vy,up);
    b.stun=power>=10?.27:.18;
    b.hit=a.i;b.hitTime=4.5;b.hitLock=.12;
    if(this.track){
      // A nose-to-tail attack should never speed up the rival in front.
      const {tx,tz,nx,nz,offset}=b.road;
      const forward=b.vx*tx+b.vz*tz;
      const side=forward>4?(Math.sign(offset-a.road.offset)||1)*Math.min(9,forward*.61):0;
      // Keep the sideways shove, but limit how far an impact can send a
      // racer backwards. They should still be able to fight for the turn.
      const correction=forward-clamp(forward,-2,4);
      b.vx+=nx*side-tx*correction;
      b.vz+=nz*side-tz*correction;
      b.stun*=.57;b.hitLock=1.06;b.vy*=.68;b.dash=0;
    }
    if(b.bolt===0&&b.frame===0&&up>0)b.landBonus=true;
    if(source!=='sling'&&(power>=10||source==='magnet')){
      this.drop(b,source==='ram'&&a.frame===2&&a.bolt===0?2:1,source==='magnet'?a:null);
      if(b.held)this.release(b,4);
    }
    if(this.mode!==DERBY)this.emit('hit',b,null,null,{power});
    if(this.mode===DERBY){
      b.slam=power>=10;
      b.struckAt=this.time;b.striker=a.i;
      this.damage(b,a,damage);
    }
    return true;
  }
  release(b,speed){
    const obj=b.held;
    if(!obj)return;
    obj.owner=null;b.held=null;
    obj.vx=b.dx*speed;obj.vz=b.dz*speed;obj.vy=2;
    if(obj===this.ball)this.touch(b);
    else{obj.lock=b.i;obj.wait=.4;}
  }
  canScoop(b,t,d,ux,uz,dot){
    if(t===this.ball&&(d>2.18||dot<.8))return false;
    return !this.bots.some(o=>{
      if(o===b||o.out>0||Math.abs(o.y-b.y)>1.4)return false;
      const x=o.x-b.x,z=o.z-b.z,along=x*ux+z*uz;
      return along>0&&along<d&&Math.abs(x*uz-z*ux)<o.r;
    });
  }
  attack(b,kind,enhanced=false,follow=false){
    const radius=follow&&kind===1?5.25:[3.35,4,6.8,3.65,3.4,4.1,5.25,3.05][kind];
    const power=[15,22,-13,21,17,15,-10,8][kind];
    const radial=kind>=5||kind===3&&enhanced;
    if(kind===2&&enhanced)b.pulled=new Set();
    const targets=this.bots.concat(this.ball?[this.ball]:this.cells);
    for(const t of targets){
      if(b.out>0)break;
      // Aiming follows the road grade. Compare jump heights on that road,
      // and reject every target separated by the deck or a ramp foundation.
      if(t===b||t.out>0||Math.abs(b.y-t.y)>1.65)continue;
      if(this.bridge&&!this.bridge.connected(b,t))continue;
      if(this.track&&!this.track.connected(b,t))continue;
      if(t.owner&&(t!==this.ball||this.side(t.owner.i)===this.side(b.i)||kind===4))continue;
      if(follow&&kind===5&&!b.pulled.has(t))continue;
      const d=dist(t,b)||.001,ux=(t.x-b.x)/d,uz=(t.z-b.z)/d;
      const dot=ux*b.dx+uz*b.dz;
      if(d>radius||(!radial&&dot<(kind===3?-.1:kind===2?.27:.36)))continue;
      const solid=t.i!==undefined;
      const threat=t===this.ball&&this.incoming(b);
      if(kind===4&&!solid&&!b.held){
        if(!this.canScoop(b,t,d,ux,uz,dot))continue;
        t.owner=b;b.held=t;b.hold=t===this.ball?.65:1;
        if(t===this.ball)this.touch(b,threat);
        if(this.mode===2)this.claim(b,t);
        continue;
      }
      if(t.owner)this.release(t.owner,0);
      let dx=ux,dz=uz;
      const repel=kind===2&&(t===this.ball||this.mode===0&&!enhanced)&&d<=3.25;
      if(kind===1||kind===4||kind===0||repel){
        dx=b.dx;dz=b.dz;
      }else if(kind===3){
        dx=.7*ux-.71*uz;dz=.7*uz+.71*ux;
        if(enhanced&&solid){dx=.93*ux-.368*uz;dz=.93*uz+.368*ux;}
      }
      const lift=kind===4&&enhanced&&(this.mode===0||this.mode===DERBY||this.track);
      const up=kind===0?(enhanced?10.7:8):kind===4?(lift?8:5):kind===3&&enhanced&&solid?7:0;
      let p=kind===0&&enhanced?17.5:lift?21:power;
      if(kind===1&&solid)p=follow?25:enhanced?5:power;
      if(repel)p=enhanced?21:18;
      if(kind===3&&enhanced&&solid)p=23;
      if(kind===5&&follow)p=this.mode===2?12:20;
      if(solid){
        // Keep multi-hit moves comparable to a single punch. Only connected strikes count.
        const damage=strikeDamage(kind,enhanced,follow);
        const source=kind===2?'magnet':kind===5&&follow?'sling':kind===1&&follow?'second':
          kind===5&&b.gadget===3&&b.bolt===3?'echo':'tool';
        const hit=this.shove(t,b,dx,dz,p,up,source,damage);
        if(hit&&kind===2&&this.track)b.turbo=Math.max(b.turbo,.62);
        if(hit&&kind===2&&enhanced)b.pulled.add(t);
      }
      else{
        t.vx=dx*p*1.2;t.vz=dz*p*1.2;t.vy=up*.72;
        if(t===this.ball){
          this.touch(b,threat);
          if(kind===2&&enhanced&&!repel)b.pulled.add(t);
        }
        if(t!==this.ball&&p>0){t.lock=b.i;t.wait=.28;}
        this.emit('hit',t);
      }
    }
    this.emit(kind===5||kind===7?'pulse':kind===6||kind===2?'pull':'tool',b,null,null,{kind});
  }
  prepare(b,input,dt){
    if(b.out>0){
      if(this.survival&&!b.fall)return;
      b.out-=dt;
      if(b.out<=0){
        if(b.fall&&this.track)this.track.recover(b);
        else if(b.fall){
          b.z=(b.z<0?-1:1)*(b.fall.d+b.r+.4);
          b.out=0;b.fall=null;b.y=0;b.inv=.75;
        }else this.spawn(b,true);
        this.emit('return',b);
      }
      return;
    }
    for(const key of ['stun','inv','boost','toolCD','gadgetCD','dash','swing','shield','anchor','hitTime','hitLock']){
      b[key]=Math.max(0,b[key]-dt);
    }
    if(b.held){
      b.hold-=dt;
      if(b.hold<=0&&this.mode!==TRAIN)this.release(b,11);
    }
    if(input===CPU)input=this.think(b,dt);
    const mag=len(input.x||0,input.z||0);
    if(b.stun<=0&&b.dash<=0){
      if(mag>.05){
        const nx=(input.x||0)/mag,nz=(input.z||0)/mag;
        if(b.drive===0&&b.bolt===1&&b.dx*nx+b.dz*nz<.5)b.slide=.35;
        b.dx=nx;b.dz=nz;
      }
      if(b.slide>0){b.slide-=dt;b.boost=Math.max(0,b.boost-dt*1.7);}
      const load=b.train?Math.min(.36,b.train.length*.032):0;
      let speed=[10.4,9.3,8.05][b.frame]*[1.08,.9,1.01][b.drive]*(1-b.cargo*.045-load);
      let traction=[6.6,13.5,4.3][b.drive]*(b.frame===0?1.25:b.frame===2?.82:1)*(b.y>.1?(b.jumping?.68:.16):1)*(1-load*1.65);
      if(this.track){
        speed=(10.9+(speed-9)*.18)*(b.slow?.56:b.turbo?1.57:1+.23*b.draft);
        traction=5+traction*.6;
      }
      const f=Math.min(dt*traction,1),v=speed*Math.min(1,mag);
      b.vx+=(b.dx*v-b.vx)*f;
      b.vz+=(b.dz*v-b.vz)*f;
      if(input.boost&&b.boost<=0&&b.anchor<=0){
        b.dash=.235;b.boost=2.25;
        b.vx=b.dx*22;b.vz=b.dz*22;
        if(b.drive===2&&b.bolt===1&&b.y===0)b.vy=9;
        if(b.held&&b.tool===4&&b.bolt===2)this.release(b,b.held===this.ball?26:32);
        this.emit('boost',b);
      }
    }
    if(b.stun<=0&&input.gadget&&b.gadget!==3){
      if(b.gadget===2&&b.anchor>0){
        b.anchor=0;
        if(b.bolt===3){b.dash=.25;b.vx=b.dx*22;b.vz=b.dz*22;}
        else if(this.track){b.vx=b.dx*13;b.vz=b.dz*13;}
      }else if(b.gadget===0&&b.airJump&&b.y>.2){
        b.airJump=false;b.vy=8;b.vx=11*b.dx;b.vz=11*b.dz;
        this.emit('gadget',b,null,null,{kind:0});
      }else if(b.gadgetCD<=0){
        b.gadgetCD=gadgetCooldown[b.gadget];
        if(b.gadget===0){b.vy=12;b.jumping=true;b.airJump=b.bolt===3;b.inv=Math.max(b.inv,.17);}
        if(b.gadget===1)b.shield=this.mode===DERBY?1.2:1.55;
        if(b.gadget===2){b.anchor=.55;b.dash=0;}
        this.emit('gadget',b,null,null,{kind:b.gadget});
      }
    }
    return input;
  }
  control(b,input,dt){
    if(b.second>0&&(b.second-=dt)<=0){
      b.swing=.31;this.attack(b,1,false,true);
    }
    if(b.toss>0&&(b.toss-=dt)<=0){
      this.attack(b,5,false,true);b.pulled=null;
    }
    if(b.out>0)return;
    if(b.stun<=0){
      if(input.tool&&b.held)this.release(b,b.held===this.ball?14:16);
      else if(input.tool&&b.toolCD<=0){
        b.toolCD=this.toolCooldown[b.tool];b.swing=.31;
        this.attack(b,b.tool,b.bolt===2);
        if(b.out>0)return;
        if(b.bolt===2){
          if(b.tool===1)b.second=.15;
          if(b.tool===2&&b.pulled.size)b.toss=.31;
        }
      }
      if(input.gadget&&b.gadget===3&&b.gadgetCD<=0){
        b.gadgetCD=gadgetCooldown[3];
        if(b.bolt===3){this.attack(b,6);b.secondPulse=.28;}
        else this.attack(b,5);
      }
    }
    if(b.secondPulse>0&&(b.secondPulse-=dt)<=0){
      this.attack(b,5);b.secondPulse=0;
    }
    if(b.out>0)return;
    if(b.anchor>0)b.vx=b.vz=0;
    const diff=Math.atan2(b.dx,b.dz)-b.angle;
    b.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*.42;
    pace(b,32);
    const landing=this.mode===DERBY&&b.jumping;
    this.move(b,dt);
    if(landing&&!b.jumping)this.attack(b,7,b.bolt===3);
  }
  move(t,dt){
    t.x+=t.vx*dt;t.z+=t.vz*dt;
    if(this.mode===2&&t.y<.1&&!(t.drive===1&&t.bolt===1)&&!(t.anchor>0))t.z+=belt(t.x/this.field.scale,t.z/this.field.scale)*dt*4;
    t.vy-=29*dt;t.y+=t.vy*dt;
    if(this.bridge)this.bridge.resolve(this,t);
    if(t.y<=0){
      t.y=0;t.vy=t===this.ball&&t.vy<-3?-t.vy*.47:0;
      if(t.landBonus){t.boost=0;t.landBonus=false;}
      t.airJump=false;t.jumping=false;
    }
  }
  wall(t){
    if(t.out>0)return;
    const {x:X,z:Z,scale}=this.field;
    const side=gates(this.time);
    const xGap=this.mode===0&&side===1&&Math.abs(t.z)<4.35*scale;
    const zGap=this.mode===0&&side===0&&Math.abs(t.x)<6*scale;
    const goal=t===this.ball&&!t.owner&&this.goals.find(g=>
      t[g.axis]*g.edge>0&&Math.abs(t[g.across]-g.mid)<g.half&&
      (!this.freeBall||t.lastTouch>=0&&t.lastTouch!==g.i));
    if(goal&&Math.abs(t[goal.axis])>Math.abs(goal.edge)){
      const side=this.freeBall?t.lastTouch:1-goal.i;
      const bot=this.bots[t.lastTouch];
      if(bot&&this.side(bot.i)===side)bot.stats.goals++;
      if(this.freeBall)bot.score++;
      else this.teams[side]++;
      this.freeze=1.65;
      const scorer=this.teamPlay?(side?'PINK':'BLUE'):'P'+(side+1);
      this.emit('goal',t,scorer+' SCORES!',this.teamPlay?this.colors[side]:pilots[side][1]);
      return;
    }
    if((xGap&&Math.abs(t.x)>X+.17)||(zGap&&Math.abs(t.z)>Z+.17)){
      if(t.hitTime>0&&t.hit!==-1){
        const winner=this.bots[t.hit];winner.score++;winner.stats.kos++;this.emit('score',winner,'+1 KO');
      }
      t.out=1.85;this.exit('out',t,'OUT');
      return;
    }
    for(const [coord,edge,open] of [['x',X,xGap||goal?.axis==='x'],['z',Z,zGap||goal?.axis==='z']]){
      if(open||Math.abs(t[coord])<=edge-t.r)continue;
      const sign=Math.sign(t[coord]);
      this.bump(t,coord,sign*(edge-t.r),sign);
      if(t.out>0)return;
    }
  }
  bump(t,coord,limit,sign){
    t[coord]=limit;
    const vel='v'+coord;
    if(t[vel]*sign<=0)return;
    if(this.mode===DERBY&&t.slam&&t.stun>0&&Math.abs(t[vel])>=11){
      t.slam=false;
      this.damage(t,this.bots[t.hit],derbyDamage.slam,true);
      if(t.out>0)return;
    }
    const rebound=t===this.ball?.86:t.frame===1&&t.bolt===0?1:.46;
    t[vel]*=-rebound;
    if(Math.abs(t[vel])>5)this.emit('wall',t);
    if(t.dash>0)t.dash=0;
  }
  collide(a,b){
    if(a.out>0||b.out>0||b.owner||Math.abs(a.y-b.y)>1.4)return;
    const d=dist(a,b),over=a.r+b.r-d;
    if(over<=0)return;
    if(this.bridge&&!this.bridge.connected(a,b)||this.track&&!this.track.connected(a,b))return;
    const dx=d?(b.x-a.x)/d:1,dz=d?(b.z-a.z)/d:0;
    const hit=(a.vx-b.vx)*dx+(a.vz-b.vz)*dz;
    const ball=b===this.ball;
    const threat=ball&&this.incoming(a);
    const im1=a.anchor>0?0:1/a.mass,im2=ball?3:b.anchor>0?0:1/b.mass;
    const sum=im1+im2||1;
    a.x-=dx*over*im1/sum;a.z-=dz*over*im1/sum;
    b.x+=dx*over*im2/sum;b.z+=dz*over*im2/sum;
    if(hit<=0)return;
    const impulse=hit*(ball?1.76:1.28)/sum;
    const attacker=a.dash>0&&b.dash<=0?a:b.dash>0&&a.dash<=0?b:null;
    if(!ball&&attacker&&hit>6){
      const sign=attacker===a?1:-1;
      const heavy=attacker.frame===2&&attacker.bolt===0;
      this.shove(attacker===a?b:a,attacker,dx*sign,dz*sign,heavy?29:21,2,'ram',derbyDamage.ram[+heavy]);
      attacker.dash=0;attacker.vx*=.32;attacker.vz*=.32;
      return;
    }
    a.vx-=dx*impulse*im1;a.vz-=dz*impulse*im1;
    b.vx+=dx*impulse*im2;b.vz+=dz*impulse*im2;
    if(ball)this.touch(a,threat);
    if(hit>4){
      if(!ball){
        const pushed=a.vx*dx+a.vz*dz>-(b.vx*dx+b.vz*dz)?b:a;
        const source=pushed===a?b:a;
        if(pushed.hitTime<2){pushed.hit=source.i;pushed.hitTime=2;}
      }
      this.emit('hit',b);
    }
  }
  haul(){
    const {x:X,z:Z}=this.field;
    for(const b of this.bots){
      if(!b.held)continue;
      const c=b.held;
      c.x=clamp(b.x+b.dx*1.42,-X+c.r,X-c.r);
      c.z=clamp(b.z+b.dz*1.42,-Z+c.r,Z-c.r);c.y=b.y+1;
      c.vx=c.vz=c.vy=0;
    }
  }
  scrap(dt){
    const {scale}=this.field;
    this.refill-=dt;
    if(this.refill<=0&&this.cells.length<Math.ceil(this.bots.length*2.5)){
      this.refill=Math.min(1.45,4.6/this.bots.length);
      const x=(this.random()-.5)*(this.duel?10:15)*scale,z=(this.random()-.5)*13*scale;
      this.addCell(x,this.vaults.some(([a,b])=>len(x-a,z-b)<2.6*scale)?z*.48:z);
    }
    for(let i=this.cells.length-1;i>=0;i--){
      const c=this.cells[i];
      c.wait-=dt;
      if(!c.owner){
        this.move(c,dt);this.wall(c);
        c.vx*=c.y?.996:.945;c.vz*=c.y?.996:.945;
      }
      for(const b of this.bots){
        const [x,z]=this.vaults[b.i];
        if(len(c.x-x,c.z-z)<2.02*scale&&c.y<1.75){
          if(c.owner)c.owner.held=null;
          this.claim(b,c);b.stats.deliveries++;b.score++;this.emit('score',b,'+1');this.cells.splice(i,1);break;
        }
        if(!c.owner&&b.cargo<3&&Math.abs(c.y-b.y)<1.1&&dist(b,c)<b.r+.65&&!(c.wait>0&&c.lock===b.i)){
          this.claim(b,c);b.cargo++;this.emit('collect',b);this.cells.splice(i,1);break;
        }
      }
    }
    for(const b of this.bots){
      const [x,z]=this.vaults[b.i];
      if(b.cargo&&len(b.x-x,b.z-z)<2.32*scale){
        b.stats.deliveries+=b.cargo;b.score+=b.cargo;this.emit('score',b,'+'+b.cargo);b.cargo=0;
      }
    }
  }
  hitch(b,wagons,protection=.65){
    for(const w of wagons){
      w.owner=null;w.y=w.vx=w.vz=w.vy=0;
      w.fresh=true;w.safeUntil=this.time+protection;
      b.train.push(w);
    }
    alignTrain(b,this.field);
  }
  trains(dt,first){
    const {scale}=this.field;
    const drivers=this.bots;
    this.refill-=dt;
    const total=drivers.reduce((n,b)=>n+b.train.length,this.cells.length);
    if(this.refill<=0&&this.cells.length<6+2*drivers.length&&total<Math.max(32,7*drivers.length)){
      for(let k=0;k<12;k++){
        const x=(this.random()-.5)*(this.duel?12:20)*scale,z=(this.random()-.5)*14*scale;
        const spot={x,z};
        if(this.vaults.some(([a,b])=>len(x-a,z-b)<2.6*scale))continue;
        if(drivers.some(b=>dist(spot,b)<2.5||b.train.some(w=>dist(spot,w)<1.65))||
           this.cells.some(w=>dist(spot,w)<1.9))continue;
        this.addCell(x,z);this.refill=Math.min(.72,1.84/drivers.length);break;
      }
    }
    for(const b of drivers){
      // The tow bar follows travel, even while the robot aims in another direction.
      if(len(b.vx,b.vz)>.6){
        const diff=Math.atan2(b.vx,b.vz)-b.towAngle;
        b.towAngle+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-dt*10,dt*10);
      }
      alignTrain(b,this.field);
    }
    for(let i=this.cells.length-1;i>=0;i--){
      const w=this.cells[i];
      w.wait-=dt;
      if(w.owner){
        const b=w.owner,[x,z]=this.vaults[b.i];
        if(b.hold<=0||len(b.x-x,b.z-z)<DEPOT_RADIUS*scale){
          b.held=null;this.cells.splice(i,1);
          this.hitch(b,[w]);this.emit('hitch',b);
        }
        continue;
      }
      this.move(w,dt);this.wall(w);
      w.vx*=w.y?.996:.94;w.vz*=w.y?.996:.94;
      if(w.y>.94)continue;
      let near=null,best=Infinity;
      for(let k=0;k<drivers.length;k++){
        const b=drivers[(k+first)%drivers.length],d=dist(b,w);
        if(b.y>.84||d>b.r+.58||d>=best||w.lock===b.i&&w.wait>0)continue;
        near=b;best=d;
      }
      if(near){
        this.cells.splice(i,1);this.hitch(near,[w]);this.emit('hitch',near);
      }
    }
    // Cut from the point of contact to the end. A short grace period prevents
    // the same wagons changing hands repeatedly during one collision.
    for(let k=0;k<drivers.length;k++){
      const b=drivers[(k+first)%drivers.length];
      if(b.y>.84||b.stun>0||b.nextCut>this.time||len(b.vx,b.vz)<.8)continue;
      for(const rival of drivers){
        if(rival===b)continue;
        const j=rival.train.findIndex(w=>this.time>=w.safeUntil&&dist(w,b)<b.r+.4);
        if(j<0)continue;
        const tail=rival.train.splice(j);
        this.hitch(b,tail,1.25);
        b.nextCut=this.time+.42;b.stats.steals+=tail.length;
        this.emit('steal',b,'STOLE '+tail.length);
        this.emit('lost',rival,'−'+tail.length);
        break;
      }
    }
    for(const b of drivers){
      const [x,z]=this.vaults[b.i],count=b.train.length;
      if(count&&b.y<.85&&len(b.x-x,b.z-z)<DEPOT_RADIUS*scale){
        const points=trainValue(count);
        b.score+=points;b.stats.deliveries+=count;b.stats.bestTrain=Math.max(b.stats.bestTrain,count);
        b.train.length=0;
        this.emit('score',b,'+'+points+(count>=3?' BONUS':''));
      }
    }
  }
  trainTarget(b){
    const [x,z]=this.vaults[b.i],home={x,z};
    const count=b.train.length,homeDist=dist(b,home);
    if(count&&(count>=5||this.left<homeDist/5+2||homeDist<3.8))return home;
    let target=null,best=Infinity;
    for(const w of this.cells){
      if(w.owner||w.y>1.3)continue;
      const cost=dist(w,b)+dist(w,home)*.12;
      if(cost<best){target=w;best=cost;}
    }
    for(const opponent of this.bots){
      if(opponent===b)continue;
      opponent.train.forEach((w,i)=>{
        if(w.safeUntil>this.time+.15)return;
        const size=opponent.train.length-i;
        const cost=dist(w,b)+2.4-Math.min(5,size*.93);
        if(cost<best){target=w;best=cost;}
      });
    }
    if(count&&(!target||best>homeDist*.84+2.5))return home;
    return target||{x:0,z:0};
  }
  think(b,dt){
    const {x:X,z:Z,scale:fieldScale}=this.field;
    b.mind-=dt;
    if(b.mind>0)return {x:b.ai.x,z:b.ai.z};
    b.mind=.13+this.random()*.12;
    if(this.track){
      b.mind*=.61;
      return b.ai=this.track.driver(this,b);
    }
    const enemies=this.bots.filter(o=>this.side(o.i)!==this.side(b.i)&&!o.out).sort((a,c)=>dist(b,a)-dist(b,c));
    let target=enemies[0]||{x:0,z:0},attack=true;
    if(this.freeBall){
      const ball=this.ball;
      // Prefer a rival goal that continues the current run through the ball.
      const d=dist(b,ball)||.01;
      let best=Infinity,goal;
      for(const g of this.goals){
        if(g.i===b.i)continue;
        const range=dist(g,ball)||.01;
        const alignment=((ball.x-b.x)*(g.x-ball.x)+(ball.z-b.z)*(g.z-ball.z))/(d*range);
        const cost=range-10*alignment;
        if(cost<best){goal=g;best=cost;}
      }
      const range=dist(goal,ball)||.01,ux=(goal.x-ball.x)/range,uz=(goal.z-ball.z)/range;
      const linedUp=(ball.x-b.x)*ux+(ball.z-b.z)*uz>d*.58;
      const offset=linedUp?-.65:1.85;
      target=b.held?goal:{x:ball.x-ux*offset,z:ball.z-uz*offset};
      attack=!!b.held||d<3.1&&linedUp;
    }else if(this.mode===1){
      const s=b.i%2?-1:1;
      const ball=this.ball,d=dist(b,ball);
      const guard=this.teamPlay&&ball.x*s>-7*fieldScale&&this.bots.some(o=>o.i%2===b.i%2&&dist(o,ball)+.75<d);
      if(guard){
        target=b.i>=4?{x:-s*11*fieldScale,z:ball.z*.42}:{x:-s*6*fieldScale+ball.x*.47,z:ball.z*.65+(b.i>1?2:-2)};
        attack=false;
      }else if(b.held===ball){
        target={x:X*s,z:0};
      }else{
        const behind=(ball.x-b.x)*s;
        const offset=behind<.55&&Math.abs(ball.x)<X-2?2.1:0;
        const aim=clamp(ball.z/Math.max(3,X-s*ball.x),-.7,.7);
        target={x:ball.x-s*offset,z:ball.z+aim*(offset||.55)};
        if(behind<-.5&&Math.abs(b.z-ball.z)<1.6)target.z+=b.z<ball.z?-2:2;
        attack=!offset&&d<(b.tool===4?2.1:3.1);
      }
    }else if(this.mode===2){
      const [x,z]=this.vaults[b.i],home={x,z};
      const nearest=this.cells.filter(c=>!c.owner).sort((a,c)=>dist(b,a)-dist(b,c))[0];
      if(b.cargo>=2||b.held||b.cargo&&(!nearest||dist(b,home)<dist(b,nearest)+2))target=home;
      else if(nearest)target=nearest;
      attack=b.tool===2&&target===nearest&&dist(b,target)>2&&dist(b,target)<6;
      if(enemies[0]?.cargo&&dist(b,enemies[0])<3.2&&b.toolCD<=0){
        target=enemies[0];attack=true;
      }
    }else if(this.mode===DERBY){
      target=enemies.find(o=>!o.inv)||target;
      const reach=[3.25,3.9,5.5,3.55,3.3][b.tool];
      attack=!!enemies.length&&!target.inv&&dist(b,target)<reach;
      if(this.bridge&&enemies.length){
        // The two drivers facing the ramps open down their lane. Give the
        // next pair a run through the tunnel before choosing the closest rival.
        const pair=this.bots.length===5?[null,4,3,2,1][b.i]:this.bots.length%2===0&&b.i<4?b.i^1:null;
        const opening=this.time<2&&pair!=null;
        let best=Infinity;
        for(const rival of enemies){
          if(opening&&rival.i!==pair)continue;
          const {point,cost}=this.bridge.route(b,rival);
          const weight=cost+(rival.inv?6:0);
          if(weight>=best)continue;
          best=weight;target=point;
          attack=!rival.inv&&dist(b,rival)<reach&&this.bridge.connected(b,rival);
          if(attack)target=rival;
        }
      }
      for(const door of this.doors){
        if(!(door.warning||door.open)||Math.abs(b.x-door.x)>door.w+1.3||Math.abs(b.z)>door.d+.5)continue;
        target={x:b.x,z:(b.z<0?-1:1)*(door.d+1.4)};attack=false;
      }
    }else if(this.mode===TRAIN){
      target=this.trainTarget(b);
      const opponent=enemies[0];
      const blocked=opponent&&dist(b,opponent)<3.2&&dist(target,opponent)<dist(b,target);
      attack=blocked||b.tool===2&&this.cells.includes(target)&&dist(b,target)>2&&dist(b,target)<6;
    }else{
      const vert=gates(this.time)===1;
      const key=vert?'x':'z',cross=vert?'z':'x';
      const d=dist(b,target),s=Math.sign(target[key])||1;
      if(d>3.5&&Math.abs(target[key])<5){
        target={...target,[key]:target[key]-s*1.65,[cross]:target[cross]*1.1};
      }
      if(Math.abs(b[key])>(vert?X-2.4:Z-2.2)&&Math.abs(b[cross])<(vert?5:7)*fieldScale){
        target={x:0,z:0};attack=false;
      }
      if(d>(b.tool===2?6:3.25))attack=false;
    }
    const d=dist(b,target)||.001,nx=(target.x-b.x)/d,nz=(target.z-b.z)/d;
    const scale=d<.65?.1:this.mode===1?.89:.83;
    const hazard=enemies.length&&dist(b,enemies[0])<3&&(!this.bridge||this.bridge.connected(b,enemies[0]));
    const combo=this.mode===0&&b.tool===2&&b.toolCD>0&&b.toolCD<1.46&&d<4.8;
    const defend=b.gadget===3&&this.mode===DERBY?enemies.length&&dist(b,enemies[0])<4&&(!this.bridge||this.bridge.connected(b,enemies[0]))&&(!attack||b.toolCD>0):
      b.gadget===2?hazard&&(!b.anchor||b.bolt===3)&&enemies[0].toolCD<.35&&(this.mode===0||enemies[0].dash>0||enemies[0].dx*nx+enemies[0].dz*nz<-.45):
      b.gadget===0?hazard&&enemies[0].toolCD<.25:hazard;
    const redirect=b.airJump&&b.y>.2&&b.vx*nx+b.vz*nz<0;
    b.ai={x:nx*scale,z:nz*scale,
      tool:(attack&&this.random()<.68)||!!(b.held&&this.mode===1),
      boost:combo||(this.mode===DERBY?!!enemies.length&&d>3&&d<8&&!target.inv:
        this.mode===0?attack&&d>2&&(b.tool!==2||d<3):!attack&&d>6||this.mode===1&&attack)&&this.random()<.28,
      gadget:redirect||!!defend&&!combo&&this.random()<(b.gadget===2?.46:.26)};
    return b.ai;
  }
  step(inputs,dt=STEP){
    if(this.ended)return;
    if(this.freeze>0){
      this.freeze-=dt;
      if(this.freeze<=0)this.reset();
      return;
    }
    this.time+=dt;
    this.left=Math.max(0,this.limit-this.time);
    if(this.track)this.track.update(this.time,this);
    const count=this.bots.length,first=Math.floor(this.time*60)%count;
    // Give every driver the chance to defend before any attacks on this tick.
    for(let j=0;j<count;j++){
      const b=this.bots[(j+first)%count];
      b.input=b.finish?null:this.prepare(b,inputs[b.i]??CPU,dt);
    }
    for(let j=0;j<count;j++){
      const b=this.bots[(j+first)%count];
      if(b.input&&!b.out)this.control(b,b.input,dt);
    }
    this.haul();
    if(this.ball&&!this.ball.owner){
      this.move(this.ball,dt);
      const f=this.ball.y?.998:.991;
      this.ball.vx*=f;this.ball.vz*=f;
    }
    for(const a of this.bots){
      for(const b of this.bots)if(b.i>a.i)this.collide(a,b);
      if(this.ball)this.collide(a,this.ball);
    }
    for(const b of this.bots){
      if(this.bridge)this.bridge.resolve(this,b);
      if(!this.track)this.wall(b);
    }
    if(this.track)this.track.updateRace(this,dt);
    if(this.doors.length)this.updateDoors();
    if(this.ball){pace(this.ball,32);this.wall(this.ball);}
    if(this.mode===2)this.scrap(dt);
    if(this.mode===TRAIN)this.trains(dt,first);
    if(this.left<=0||this.survival&&this.bots.filter(b=>b.hp>0).length<=1)this.ended=true;
  }
  standings(){
    if(this.track)return this.bots.map(b=>({
      i:b.i,points:b.finish?this.track.length*this.track.laps+this.limit-b.finish:b.distance,
      name:pilots[b.i][0],color:pilots[b.i][1]
    })).sort((a,b)=>b.points-a.points);
    if(this.mode===DERBY){
      return this.bots.map(b=>({i:b.i,points:this.survival?b.hp:b.score,name:pilots[b.i][0],color:pilots[b.i][1],
        damage:b.stats.damageDealt,fellAt:b.fellAt})).sort((a,b)=>b.points-a.points||
          (this.survival?b.fellAt-a.fellAt:0)||b.damage-a.damage);
    }
    const score=this.mode===1&&!this.freeBall?this.teams:this.bots.map(b=>b.score);
    const teams=this.teamPlay;
    return score.map((points,i)=>({points,i,name:teams?['Blue team','Pink team'][i]:pilots[i][0],color:teams?teamColors[i]:pilots[i][1]})).sort((a,b)=>b.points-a.points);
  }
  awards(){
    const awards=[];
    if(this.track){
      const best=Math.min(...this.bots.map(b=>b.bestLap??Infinity));
      if(Number.isFinite(best))awards.push({key:'lap',name:'Fastest Lap',winners:this.bots.filter(b=>b.bestLap===best).map(b=>b.i),value:best,label:best.toFixed(2)+' s'});
    }
    for(const [key,name,unit] of [...eventAwards[this.mode],...combatAwards]){
      const value=Math.max(...this.bots.map(b=>b.stats[key]));
      if(!value)continue;
      const winners=this.bots.filter(b=>b.stats[key]===value).map(b=>b.i);
      const label=value+' '+unit+(value===1||key==='damageDealt'?'':'s')+(key==='bestTrain'?' in one run':'');
      awards.push({key,name,winners,value,label});
    }
    return awards;
  }
}
return {Game,CPU,STEP,X,Z,GOAL,TRAIN,DERBY,RACE,courses,MAX_HP,derbyDamage,derbyArenas,DEPOT_RADIUS,trainValue,pilots,slots,parts,modes,duelHints,fresh,valid,vaults,teamColors,gates,clamp,toolCooldown,gadgetCooldown};
})();
if(typeof module!=='undefined')module.exports=Bash;
