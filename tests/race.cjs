'use strict';
const assert=require('node:assert/strict');
const {Game,RACE,STEP,fresh}=require('../rules.js');
const race=(n=2,reverse=false,laps=3,seed=1)=>new Game(RACE,fresh(n),seed,false,false,0,{reverse,laps});
const idle=Array(6).fill({});
function put(g,b,s,lane=0,speed=0){
  const road=g.track.at(s,lane);
  Object.assign(b,{x:road.x,z:road.z,road:{...road,offset:lane},distance:s,
    vx:road.tx*speed,vz:road.tz*speed,dx:road.tx,dz:road.tz});
}
for(const reverse of [false,true]){
  const g=race(2,reverse),[b,o]=g.bots,L=g.track.length;
  assert.ok(g.field.scale>new Game(0,fresh(6)).field.scale);
  assert.equal(b.dx,reverse?-1:1);
  put(g,o,L*.4,2);
  put(g,b,-.04,0,10);g.step(idle);
  assert.equal(b.score,0);
  assert.ok(b.lapStart>0&&b.lapStart<STEP);
  for(let k=0;k<6;k++){
    const sign=k%2?1:-1;
    b.vx=sign*g.track.dir*15;g.step(idle);
  }
  assert.equal(b.score,0,'wiggling over the line cannot earn laps');
  for(let k=0;k<40;k++)g.step([{x:-g.track.dir},{}]);
  assert.ok(b.wrong>.35&&b.distance<0);
  put(g,b,L-.05,0,8);g.step(idle);
  assert.equal(b.score,1);
  assert.ok(b.bestLap>0);
  const pad=g.track.pads[0];put(g,b,pad.s,pad.offset,8);
  g.step(idle);assert.equal(b.stats.pads,1);assert.ok(b.turbo>1);
  g.step(idle);assert.equal(b.stats.pads,1);
  const strip=g.track.strips[0];put(g,b,strip.s,strip.offset,10);g.step(idle);
  assert.ok(b.slow>0&&b.turbo===0&&Math.hypot(b.vx,b.vz)<6);
  b.slow=0;b.y=1.8;g.step(idle);assert.equal(b.slow,0);
  const tyre=g.track.obstacles[0];
  put(g,b,tyre.s,tyre.offset-1);b.y=0;g.step(idle);
  assert.ok(Math.hypot(b.x-tyre.x,b.z-tyre.z)>=tyre.r+b.r-.001);
  put(g,b,tyre.s,tyre.offset-1);b.y=1.7;g.step(idle);
  assert.ok(Math.hypot(b.x-tyre.x,b.z-tyre.z)<1.1);
  put(g,b,7,0,9);put(g,o,10,0,9);
  g.step(idle);assert.ok(b.draft>0&&o.draft===0);
  const slider=g.track.slider,old=slider.offset;g.step(idle);
  assert.notEqual(slider.offset,old);
  for(let j=0;j<120;j++){
    g.track.update(j/30);
    assert.ok(g.track.width+Math.abs(slider.offset)-slider.r>2.02,'room for a Brick');
  }
}
{
  const g=race(),L=g.track.length;
  g.time=40;
  for(const b of g.bots){
    // The second bot crosses earlier within the same 60 Hz tick.
    put(g,b,3*L-(b.i?.024:.094),b.i?2:-2,10);
    b.score=2;b.lapStart=28;
  }
  g.step(idle);
  assert.ok(g.ended&&g.left===0);
  assert.equal(g.standings()[0].i,1);
  assert.equal(g.track.leader.i,1);
  assert.deepEqual(g.awards().find(a=>a.key==='lap').winners,[1]);
}
{
  const g=race(),[a,b]=g.bots;
  g.time=36;put(g,a,g.track.length*3-.08,0,10);a.lapStart=24;a.score=2;
  g.step(idle);assert.ok(a.finish&&g.left<=8&&!g.ended);
  const finish=a.finish;
  for(let j=0;j<490;j++)g.step(idle);
  assert.ok(g.ended&&g.time>=finish+8&&g.time<finish+8+STEP);
  assert.equal(b.finish,null);assert.equal(g.standings()[0].i,0);
  assert.ok(Math.abs(a.z-2.98)<.001);
}
{
  const g=race(3),[a,b,c]=g.bots;
  put(g,a,1);put(g,b,3);put(g,c,6);
  g.shove(b,a,-1,0,22);
  assert.ok(b.vx>=-2.001);
  assert.equal(g.shove(b,c,1,0,21),undefined,'a third bot cannot immediately hit the same target');
  assert.ok(g.shove(b,a,1,0,25,0,'second'),'a golden tool can finish its own combo');
  assert.ok(b.vx<=4.001);
}
let total=0;
for(const reverse of [false,true])for(const laps of [3,5])for(let n=2;n<=6;n++)for(let j=0;j<3;j++){
  const g=race(n,reverse,laps,1376761*(j*6+n));
  assert.equal(g.track.laps,laps);
  for(const a of g.bots)for(const b of g.bots)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r);
  while(!g.ended){
    g.step([]);g.events.length=0;
    assert.ok(g.time<121);
    for(const b of g.bots)if(!b.finish){
      assert.ok(Math.abs(b.road.offset)<=g.track.width-b.r+.001);
      assert.ok(Number.isFinite(b.distance));
    }
  }
  const order=g.standings().map(({i})=>g.bots[i]);
  assert.ok(order[0].finish>0&&order[0].finish<laps*23);
  assert.ok(order.every((b,i)=>b.place===i+1&&b.bestLap>0&&b.score>=laps-1));
  total++;
}
console.log(total+' CPU races passed, plus grid spacing, wrong way, lap credit, boosts, jumps, moving obstacles, drafting, photo finish and timeout.');
