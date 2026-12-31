'use strict';
const assert=require('node:assert/strict');
const {Game,fresh,valid,STEP,modes,X,TRAIN,trainValue}=require('../rules.js');
const idle=[{},{},{},{}];
const advance=(g,n)=>{for(let k=0;k<n;k++)g.step(idle);};
assert.equal(valid(fresh()),true);
assert.equal(valid([{kit:[],bolt:0}]),false);
{
  const g=new Game(0),[a,b]=g.bots;
  const {x:X,z:Z}=g.field;
  Object.assign(a,{x:0,z:Z-5,dx:0,dz:1});
  Object.assign(b,{x:0,z:Z-3});
  g.step([{tool:true},{},{},{}]);
  assert.ok(b.vy>10&&b.vz>20);
  advance(g,14);assert.equal(a.score,1);assert.ok(b.out>0);
  advance(g,125);assert.equal(b.out,0);assert.ok(b.inv>0);
  Object.assign(b,{x:0,z:Z,vz:12});
  g.time=9;
  advance(g,3);
  assert.ok(b.z<Z&&b.out===0);
  Object.assign(b,{x:X,z:0,vx:12});
  advance(g,3);assert.ok(b.out>0);
  assert.equal(a.score,1,'an unassisted fall is not a knockout');
}
{
  const g=new Game(1);
  const {x:X}=g.field;
  for(let i=0;i<2;i++){
    const s=i?-1:1;
    Object.assign(g.ball,{x:(X-.1)*s,vx:15*s,z:0});
    advance(g,1);assert.equal(g.teams[i],1);assert.ok(g.freeze>0);
    const time=g.time;
    advance(g,10);assert.equal(g.time,time);
    advance(g,91);assert.equal(g.ball.x,0);assert.equal(g.ball.vx,0);
  }
  Object.assign(g.ball,{x:X-.15,vx:15,z:6});
  advance(g,1);assert.equal(g.ball.vx<0,true);assert.deepEqual(g.teams,[1,1]);
}
{
  const kit=fresh();kit[0]={kit:[0,0,4,1],bolt:2};
  const g=new Game(1,kit),b=g.bots[0];
  Object.assign(b,{x:-2,z:0,dx:1,dz:0});
  g.step([{tool:true},{},{},{}]);assert.equal(g.ball.owner,b);
  g.step([{boost:true},{},{},{}]);assert.equal(g.ball.owner,null);
  assert.ok(g.ball.vx>22);
}
{
  const g=new Game(2),b=g.bots[0];
  const {vaults}=g;
  g.cells.length=0;
  b.x=0;b.z=0;
  for(let k=0;k<4;k++)g.addCell(0,0);
  advance(g,1);assert.equal(b.cargo,3);
  g.shove(b,g.bots[1],1,0,14);assert.equal(b.cargo,2);
  assert.equal(g.cells.length,2);
  [b.x,b.z]=vaults[0];b.vx=0;
  advance(g,1);assert.equal(b.score,2);assert.equal(b.cargo,0);
  g.addCell(...vaults[1]);advance(g,1);
  assert.equal(g.bots[1].score,1);
}
{
  const g=new Game(0),[a,b,c]=g.bots;
  Object.assign(a,{x:-2,z:0,dx:1,dz:0});Object.assign(c,{x:0,z:0});
  c.bolt=3;
  g.step([{},{},{gadget:true},{}]);g.step([{tool:true},{},{},{}]);
  assert.equal(c.shield,0);assert.ok(a.vx<0&&a.vy>0,'gold bubble reflects a flipper');
  b.anchor=1;
  g.shove(b,a,1,0,15);assert.equal(b.vx,0);
}
{
  const g=new Game(TRAIN),[a,b]=g.bots;
  const {vaults}=g;
  g.cells.length=0;g.refill=999;
  Object.assign(a,{x:4,z:0,towAngle:Math.PI/2});
  Object.assign(b,{x:-.64,z:3,towAngle:Math.PI});
  for(let i=0;i<6;i++)g.addCell(a.x,a.z);
  const wagons=[...g.cells].reverse();
  advance(g,50);
  assert.equal(a.train.length,6);
  assert.equal(g.cells.length,0);
  assert.equal(a.score,0);
  assert.equal(trainValue(a.train.length),8);
  // Crossing wagon three steals 3, 4, 5 and 6 in that order.
  for(let k=0;k<30&&b.train.length===0;k++)g.step([{}, {x:0,z:-1},{},{}]);
  assert.deepEqual(a.train,wagons.slice(0,2));
  assert.deepEqual(b.train,wagons.slice(2));
  assert.equal(b.stats.steals,4);
  assert.ok(b.train.every(w=>w.safeUntil>g.time));
  assert.equal(b.score,0);
  [b.x,b.z]=vaults[2];b.vx=b.vz=0;
  advance(g,1);
  assert.equal(b.score,0,'an opponent’s depot cannot bank your train');
  [b.x,b.z]=vaults[1];
  advance(g,5);
  assert.equal(b.score,5);
  assert.equal(b.stats.bestTrain,4);assert.equal(b.train.length,0);
  assert.equal(b.stats.deliveries,4);
  assert.equal(a.train.length,2);
  g.time=modes[TRAIN].seconds-.001;advance(g,1);
  assert.equal(a.score,0,'undelivered wagons cannot score at the buzzer');
}
{
  const g=new Game(TRAIN),[a,b]=g.bots;
  g.cells.length=0;g.refill=999;
  Object.assign(a,{x:3,z:0,towAngle:Math.PI/2});
  for(let k=0;k<5;k++)g.addCell(3,0);
  advance(g,48);
  const first=a.train[0];
  Object.assign(b,{x:first.x,z:1.04,y:1.3,vx:0,vz:-4});
  advance(g,1);
  assert.equal(b.train.length,0,'airborne drivers pass over trains');
  b.y=0;b.vy=0;advance(g,1);
  assert.equal(b.train.length,5,'cutting the first wagon takes the whole train');
  assert.equal(a.train.length,0);
  assert.equal(b.train[0],first);
}
{
  const builds=fresh();builds[0].kit[2]=4;
  const g=new Game(TRAIN,builds),a=g.bots[0];
  g.cells.length=0;g.refill=999;
  Object.assign(a,{x:0,z:0,dx:1,dz:0});
  g.addCell(2.5,0);
  g.step([{tool:true},{},{},{}]);assert.ok(a.held);
  advance(g,62);
  assert.equal(g.cells.length,0);assert.equal(a.held,null);assert.equal(a.train.length,1);
  for(let i=0;i<19;i++)g.addCell(0,0);
  advance(g,1);assert.equal(a.train.length,20);
  for(const [x,z] of [[1,0],[0,1],[-1,0],[1,0],[0,-1]]){
    for(let k=0;k<260;k++){
      g.step([{x,z},{},{},{}]);
      for(const w of a.train){
        assert.ok(Math.abs(w.x)<=g.field.x-.67&&Math.abs(w.z)<=g.field.z-.67);
      }
    }
  }
  assert.equal(a.train.length,20);
}
{
  const pair=[fresh()[0],fresh()[0]];
  const g=new Game(1,pair);
  assert.ok(g.duel);
  assert.deepEqual(g.bots.map(b=>b.x),[-7,7]);
  assert.equal(g.bots[0].z,-g.bots[1].z);
  Object.assign(g.ball,{x:X-.05,vx:18,z:0});
  advance(g,1);
  assert.deepEqual(g.teams,[1,0]);
  assert.equal(g.standings()[0].name,'Pancake');
  assert.equal(g.events.at(-1).label,'P1 SCORES!');
  advance(g,110);assert.equal(g.bots.length,2);
  const bowl=new Game(0,pair);
  Object.assign(bowl.bots[0],{x:0,z:4,dx:0,dz:1});
  Object.assign(bowl.bots[1],{x:0,z:6});
  bowl.step([{tool:true},{}]);advance(bowl,135);
  assert.equal(bowl.bots[0].score,1);
  assert.equal(bowl.bots[1].out,0);
  assert.equal(bowl.bots[1].x,4);
  for(const m of [2,TRAIN]){
    const game=new Game(m,pair);
    assert.deepEqual(game.vaults,[[-12,0],[12,0]]);
    assert.ok(game.cells.every(c=>Math.abs(c.x)<=5));
    for(const b of game.bots){
      assert.deepEqual([b.x,b.z],game.vaults[b.i]);
      b.x=b.i?9:-9;
      game.addCell(b.x,b.z);
    }
    advance(game,1);
    for(const b of game.bots){
      assert.equal(m===TRAIN?b.train.length:b.cargo,1);
      assert.equal(b.score,0);
      [b.x,b.z]=game.vaults[b.i];
    }
    advance(game,1);
    assert.deepEqual(game.bots.map(b=>b.score),[1,1]);
  }
}
let count=0;
for(let f=0;f<3;f++)for(let d=0;d<3;d++)for(let t=0;t<5;t++)for(let a=0;a<4;a++){
  const builds=Array.from({length:4},(_,i)=>({kit:[f,d,t,a],bolt:i}));
  const g=new Game(0,builds);
  g.step(g.bots.map((b,i)=>({x:-Math.sign(b.x),z:-Math.sign(b.z),tool:true,gadget:true,boost:true})));
  for(const b of g.bots)assert.ok(b.toolCD>0&&b.gadgetCD>0&&b.boost>0);
  advance(g,95);
  for(const b of g.bots)assert.ok(Number.isFinite(b.x+b.z+b.y));
  count+=4;
}
console.log(count+' configurations passed movement and ability checks.');
let rounds=0;
for(const players of [2,3,4,5,6])for(let m=0;m<modes.length;m++)for(let seed=0;seed<5;seed++){
  const builds=players===2?[fresh()[0],fresh()[0]]:fresh(players);
  if(seed>1)for(let i=0;i<players;i++)builds[i]={kit:[(seed+i)%3,(seed-i+6)%3,(seed+i)%5,(seed+i)%4],bolt:i};
  const g=new Game(m,builds,seed,seed%2!==0);
  const {x:X,z:Z}=g.field;
  assert.equal(g.bots.length,players);
  for(let steps=0;!g.ended;steps++){
    assert.ok(steps<16000);
    g.step([]);g.events.length=0;
    if(m===TRAIN){
      const wagons=[...g.cells];
      for(const b of g.bots){
        let lead=b;
        for(const w of b.train){
          const distance=Math.hypot(w.x-lead.x,w.z-lead.z);
          assert.ok(Math.abs(distance-(lead===b?b.r+.86:1.43))<1e-5,'broken train link');
          assert.ok(Math.abs(w.x)<=X-.67&&Math.abs(w.z)<=Z-.67);
          lead=w;wagons.push(w);
        }
      }
      assert.ok(wagons.length<=Math.max(32,7*players));
      assert.equal(wagons.length,new Set(wagons).size,'no cart can belong to two players');
    }
    for(const a of [...g.bots,...g.cells,g.ball].filter(Boolean)){
      assert.ok(Number.isFinite(a.x+a.z+a.y+a.vx+a.vz+a.vy));
      if(!a.out)assert.ok(Math.abs(a.x)<X+1&&Math.abs(a.z)<Z+1);
    }
  }
  if(g.track)assert.ok(g.track.leader.finish>0&&g.time<=g.track.leader.finish+8+STEP);
  else assert.ok(Math.abs(g.time-modes[m].seconds)<STEP*1.01);
  assert.equal(g.left,0);
  const standings=g.standings();
  assert.equal(standings.length,g.teamPlay?2:players);
  if(seed===0)assert.ok(standings[0].points>0);
  if(m===TRAIN)assert.ok(g.bots.every(b=>b.stats.steals>0&&b.stats.bestTrain>=3));
  for(const b of g.bots){
    assert.ok(Object.values(b.stats).every(v=>Number.isInteger(v)&&v>=0));
    assert.ok(b.stats.rams<=b.stats.hits);
    if(m===0)assert.equal(b.stats.kos,b.score);
    if(g.freeBall)assert.equal(b.stats.goals,b.score);
    if(m===2)assert.equal(b.stats.deliveries,b.score);
    if(m===3)assert.ok(b.stats.deliveries<=b.score);
  }
  g.step([]);assert.deepEqual(g.standings(),standings);
  rounds++;
}
console.log(rounds+' full CPU matches passed. Knockouts, goals, vaults, train cuts, deliveries, shield, anchor and forklift verified.');
