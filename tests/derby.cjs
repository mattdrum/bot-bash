'use strict';
const assert=require('node:assert/strict');
const {Game,DERBY,MAX_HP,STEP,fresh,modes}=require('../rules.js');
const idle=Array.from({length:6},()=>({}));
const advance=(g,n)=>{for(let j=0;j<n;j++)g.step(idle);};
function duel(survival=false){
  const g=new Game(DERBY,fresh(2),1,false,survival);
  const [a,b]=g.bots;
  Object.assign(a,{x:-1,z:0,dx:1,dz:0});
  Object.assign(b,{x:1.5,z:0,dx:-1,dz:0});
  return {g,a,b};
}
{
  const {g,a,b}=duel();
  assert.equal(b.hp,MAX_HP);
  g.step([{tool:true},{}]);
  assert.equal(b.hp,78);
  assert.equal(a.stats.damageDealt,22);
  assert.equal(b.stats.damageTaken,22);
  assert.equal(g.standings()[0].i,a.i);
  g.shove(b,a,1,0,18);
  assert.equal(b.hp,78,'contact lock prevents duplicates');
  g.damage(b,a,85);
  assert.equal(a.stats.damageDealt,100,'overkill is capped');
  assert.equal(b.hp,0);assert.equal(b.out,2);
  assert.equal(a.score,1);assert.equal(a.stats.kos,1);assert.equal(b.stats.deaths,1);
  g.damage(b,a,10);
  assert.equal(a.score,1,'one KO per destruction');
  advance(g,122);
  assert.equal(b.hp,100);assert.ok(b.inv>0);
  assert.equal(b.stats.damageTaken,100);
  g.shove(b,a,1,0,23);
  assert.equal(b.hp,100,'respawn safety');
  assert.ok(g.awards().some(x=>x.key==='damageDealt'&&x.value===100));
}
for(const [gadget,bolt] of [[1,0],[1,3],[2,3],[0,0]]){
  const {g,a,b}=duel();
  Object.assign(b,{gadget,bolt});
  g.step([{tool:true},{gadget:true}]);
  assert.equal(b.hp,100);assert.equal(a.stats.damageDealt,0);
  assert.equal(a.hp,gadget===1&&bolt===3?90:100,'reflection credits the blocker');
  assert.equal(b.stats.damageDealt,100-a.hp);
  if(gadget===0){
    advance(g,53);assert.equal(a.hp,91,'a nearby jet landing hits once');
  }
}
{
  const {g,a,b}=duel();
  a.x=10;b.x=13.8;
  g.shove(b,a,1,0,20);advance(g,3);
  assert.equal(b.hp,77,'fast wall slam adds five damage');
  assert.equal(a.stats.hits,1);assert.equal(a.stats.damageDealt,23);
  Object.assign(b,{x:14.9,vx:22});g.wall(b);
  assert.equal(b.hp,77,'one slam bonus per hit');
  Object.assign(a,{x:0,z:8.8,vz:18});g.wall(a);
  assert.equal(a.hp,100,'ordinary driving into a wall never costs health');
}
{
  const {g,a,b}=duel();
  Object.assign(a,{x:0,vx:22,dash:.2,frame:2,bolt:0});
  g.collide(a,b);
  assert.equal(b.hp,75);assert.equal(a.stats.rams,1);
  g.damage(a,b,50);
  g.time=modes[DERBY].seconds-.001;advance(g,1);
  assert.equal(g.standings()[0].i,1,'damage breaks KO ties');
}
{
  const {g,a,b}=duel(true);
  g.damage(a,b,100);advance(g,1);
  assert.ok(g.ended&&g.left>89);assert.equal(g.standings()[0].i,1);
  advance(g,150);assert.equal(a.hp,0);
  assert.equal(g.bots[0].stats.deaths,1);
}
{
  const g=new Game(DERBY,fresh(3),1,false,true),[a,b,c]=g.bots;
  g.damage(b,a,100);advance(g,180);assert.equal(b.hp,0);
  g.damage(a,c,24);g.damage(c,a,20);
  g.time=89.999;advance(g,1);
  assert.equal(g.standings()[0].i,2,'HP decides survival at timeout');
}
for(let n=2;n<=6;n++)for(const survival of [false,true]){
  const g=new Game(DERBY,fresh(n),1,false,survival,true),[a,b]=g.bots;
  const [left,right]=g.doors;
  assert.equal(g.field.scale,[0,0,1,1.1,1.2,1.29,1.36][n]);
  assert.equal(new Game(DERBY,fresh(n)).doors.length,0);
  g.time=2;advance(g,1);
  assert.ok(left.warning&&!left.open&&!right.warning);
  Object.assign(b,{x:left.x,z:0});
  g.time=4.25;advance(g,1);
  assert.equal(left.open,1);
  assert.equal(b.hp,80);assert.ok(b.fall);assert.equal(b.stats.deaths,0);
  assert.equal(a.stats.damageDealt,0);
  assert.equal(g.events.filter(e=>e.type==='warning').length,1);
  assert.equal(g.events.filter(e=>e.type==='fall').length,1);
  advance(g,60);
  assert.ok(!b.out&&!b.fall&&b.inv>0&&Math.abs(b.z)>left.d);
  assert.equal(b.hp,80);
  g.time=10.25;
  Object.assign(b,{hp:12,x:right.x,z:0,y:1,inv:0});
  advance(g,1);assert.equal(b.hp,12,'airborne bots cross open doors');
  b.y=0;advance(g,1);
  assert.equal(b.hp,1,'a solo fall cannot finish a life');
  advance(g,60);
  Object.assign(b,{hp:35,x:right.x,z:0,inv:0});
  g.shove(b,a,1,0,14);
  advance(g,1);
  assert.equal(a.stats.damageDealt,35);
  assert.equal(a.score,1);assert.equal(b.stats.deaths,1);
  const wreck=g.events.find(e=>e.type==='wreck');
  assert.ok(wreck&&wreck.i===b.i&&wreck.vx>0,'wreck remembers the impulse before the bot stops');
  assert.equal(g.events.filter(e=>e.type==='wreck').length,1);
}
for(let mode=0;mode<DERBY;mode++){
  const g=new Game(mode,fresh(2)),[a,b]=g.bots;
  assert.equal(new Game(mode,fresh(2),1,false,false,true).doors.length,0);
  g.shove(a,b,-1,0,20);
  assert.equal(a.hp,undefined);assert.equal(a.stats.damageTaken,0);assert.equal(b.stats.damageDealt,0);
}
let matches=0;
for(let n=2;n<=6;n++)for(const survival of [false,true])for(let seed=0;seed<6;seed++){
  const g=new Game(DERBY,fresh(n),seed,false,survival);
  while(!g.ended){
    g.step([]);g.events.length=0;
    for(const b of g.bots){
      assert.ok(b.hp>=0&&b.hp<=100);
      assert.equal(b.hp===0,b.out>0);
      assert.equal(b.score,b.stats.kos);
      assert.equal(b.stats.damageTaken,b.stats.deaths*100+(b.out?0:100-b.hp));
    }
    assert.ok(g.time<=modes[DERBY].seconds+STEP*1.01);
  }
  const sum=k=>g.bots.reduce((n,b)=>n+b.stats[k],0);
  assert.equal(sum('damageDealt'),sum('damageTaken'));
  assert.equal(sum('kos'),sum('deaths'));
  assert.ok(sum('kos')>0);
  if(survival)assert.ok(g.bots.filter(b=>b.hp).length<=1||g.left===0);
  else assert.equal(g.left,0);
  matches++;
}
console.log(matches+' Derby matches passed. Trapdoor warnings, falls, KO credit, HP, overkill, wall slams, defences, respawns, tie breaks and damage totals verified.');
