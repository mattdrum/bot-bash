'use strict';
const assert=require('node:assert/strict');
const {Game,RACE,STEP,fresh}=require('../rules.js');
const race=(n=2,reverse=false,laps=3,seed=1,course=0)=>new Game(RACE,fresh(n),seed,false,false,0,{reverse,laps,course});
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
for(const reverse of [false,true]){
  const g=race(2,reverse,3,44,1),t=g.track,[a,b]=g.bots;
  put(g,a,t.over);put(g,b,t.under);
  g.step(idle);
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.001&&a.base-b.base>4);
  assert.equal(t.underSpan(a),false);assert.equal(t.underSpan(b),true);
  g.attack(a,5);g.attack(b,5);
  assert.equal(b.stats.hits+a.stats.hits,0,'pulse cannot cross the deck');
  assert.equal(g.shove(a,b,0,1,20),undefined);
  for(const lane of [-3.36,0,3.36]){
    for(const [bot,s] of [[a,t.over],[b,t.under]]){
      put(g,bot,s-13,lane);
      for(let d=-13;d<=13;d+=.2){
        const p=t.at(s+d,lane);
        bot.x=p.x;bot.z=p.z;
        t.drive(g,bot,STEP);
        assert.ok(Math.abs(bot.distance-s-d)<.04,'keep progress on the correct level');
        if(bot===b)assert.equal(bot.base,0);
        else if(Math.abs(d)<5)assert.ok(bot.base>4);
      }
    }
  }
  for(let j=0;j<4;j++){
    const hGame=race(3,reverse,3,1,2),h=hGame.track.hatches[j],[faller,jumper,safe]=hGame.bots;
    hGame.time=4.45-h.phase+8;
    put(hGame,faller,h.s,h.offset);
    put(hGame,jumper,h.s+.12,h.offset);
    put(hGame,safe,h.s,-Math.sign(h.offset)*2.6);
    jumper.y=2.06;
    hGame.step(idle);
    assert.ok(h.warning&&!h.open&&hGame.events.some(e=>e.type==='warning'));
    hGame.time=6.32-h.phase+8;
    hGame.step(idle);
    assert.ok(h.open===1&&faller.fall===h&&faller.stats.falls===1);
    assert.ok(hGame.events.some(e=>e.type==='fall')&&hGame.events.some(e=>e.type==='hatch'));
    assert.equal(jumper.out,0);assert.equal(safe.out,0);
    put(hGame,safe,h.s+8);put(hGame,jumper,h.s+4);
    const distance=faller.distance;
    for(let k=0;k<61;k++)hGame.step(idle);
    assert.ok(!faller.out&&faller.inv&&faller.road.offset*h.offset<0);
    assert.ok(Math.abs(faller.distance-distance)<.02&&faller.score===0);
  }
}
let total=0;
for(const course of [0,1,2])for(const reverse of [false,true])for(const laps of [3,5])for(let n=2;n<=6;n++)for(let j=0;j<3;j++){
  const g=race(n,reverse,laps,1376761*(j*6+n),course);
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
  assert.ok(order.every((b,i)=>b.place===i+1&&b.bestLap>0&&b.score>=laps-1),'Course '+course+' seed '+j+' bots '+n);
  total++;
}
console.log(total+' CPU races passed across all tracks. Also checked overlap at the crossing, attacks, warnings, falls, safe lanes, jumps, lap credit, drafting, photo finishes and timeout.');
