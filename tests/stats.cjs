'use strict';
const assert=require('node:assert/strict');
const {Game,fresh}=require('../rules.js');
const idle=[{},{},{},{},{},{}];
const wait=(g,n)=>{for(let i=0;i<n;i++)g.step(idle);};
const setup=(mode,n=2,free=false)=>{
  const g=new Game(mode,fresh(n),8,free),[a,b]=g.bots;
  Object.assign(a,{x:-1,z:0,dx:1,dz:0});
  Object.assign(b,{x:1.5,z:0,dx:-1,dz:0});
  return {g,a,b};
};
{
  const {g,a,b}=setup(0);
  assert.deepEqual(g.awards(),[]);
  Object.assign(b,{gadget:1,bolt:3});
  g.step([{tool:true},{gadget:true}]);
  assert.equal(a.stats.hits,0);
  assert.equal(b.stats.hits,1,'a reflection belongs to the defender');
  assert.equal(b.stats.blocks,1);
  g.events.length=0;
  g.shove(a,b,-1,0,18);
  assert.equal(b.stats.hits,1,'hit lock prevents duplicate credit');
  g.reset();
  assert.equal(b.stats.hits,1,'respawns preserve round stats');
  Object.assign(a,{x:0,z:5,dx:0,dz:1});
  Object.assign(b,{x:0,z:7});
  g.step([{tool:true},{}]);wait(g,140);
  assert.equal(a.stats.kos,1);assert.equal(a.score,1);
  assert.deepEqual(g.awards().find(x=>x.key==='hits').winners,[0,1]);
  assert.deepEqual(g.awards().find(x=>x.key==='blocks').winners,[1]);
  assert.equal(new Game(0,fresh(2)).awards().length,0);
}
{
  const {g,a,b}=setup(0);
  Object.assign(a,{x:0,vx:14});b.x=1.5;g.collide(a,b);
  assert.equal(a.stats.hits,0,'a bump is not an attack');
  Object.assign(a,{x:0,vx:22,dash:.2});Object.assign(b,{x:1.5,vx:0});
  g.collide(a,b);assert.equal(a.stats.rams,1);assert.equal(a.stats.hits,1);
}
{
  const {g,a,b}=setup(1,6);
  b.x=10;
  g.shove(a,g.bots[4],1,0,22);
  assert.equal(g.bots[4].stats.hits,0,'no friendly fire');
  Object.assign(g.ball,{x:0,z:0});
  g.attack(a,1);assert.equal(a.stats.hits,0,'ball contact is not a hit');
  assert.equal(g.ball.lastTouch,0);
  Object.assign(g.ball,{x:8,vx:20});
  g.attack(b,1);
  assert.equal(b.stats.saves,1);
  g.attack(b,1);
  assert.equal(b.stats.saves,1,'one save for one shot');
  Object.assign(g.ball,{x:-g.field.x-.1,z:0});g.wall(g.ball);
  assert.equal(b.stats.goals,1);assert.deepEqual(g.teams,[0,1]);
  wait(g,105);assert.equal(g.ball.lastTouch,-1);
  assert.equal(b.stats.saves,1);assert.equal(b.stats.goals,1);
  Object.assign(g.ball,{x:g.field.x+.1,z:0,lastTouch:1});g.wall(g.ball);
  assert.equal(b.stats.goals,1,'own goals only give a team point');
  assert.deepEqual(g.teams,[1,1]);
}
for(const players of [3,4,5,6]){
  for(let i=0;i<players;i++){
    const {g}=setup(1,players,true);
    const goal=g.goals[i],scorer=(i+1)%players;
    const t=g.ball;
    t[goal.axis]=goal.edge*1.01;t[goal.across]=goal.mid;
    t.lastTouch=i;g.wall(t);
    assert.equal(g.freeze,0,'no free-for-all point for an own goal');
    t[goal.axis]=goal.edge*1.01;t.lastTouch=scorer;g.wall(t);
    assert.equal(g.standings()[0].i,scorer);
    assert.equal(g.bots[scorer].stats.goals,1);
    assert.equal(g.standings()[0].points,1);
    assert.equal(g.standings().length,players);
  }
}
{
  const {g,a,b}=setup(1);
  a.x=-3;b.x=-1.6;g.ball.x=-.9;
  g.attack(a,4);assert.equal(a.held,null,'cannot scoop through another bot');
  b.x=1.9;g.attack(a,4);assert.equal(a.held,g.ball);
  g.attack(b,1);assert.equal(a.held,null,'a tool can knock the ball off the forks');
  assert.equal(g.ball.lastTouch,1);
}
{
  const {g,a,b}=setup(2);
  g.cells.length=0;g.refill=100;
  b.cargo=3;a.tool=2;
  g.step([{tool:true},{}]);
  assert.equal(b.cargo,2);assert.equal(a.stats.steals,0,'a spill alone is not a steal');
  Object.assign(g.cells[0],{x:a.x,z:a.z,vx:0,vz:0});
  wait(g,1);assert.equal(a.stats.steals,1);
  wait(g,22);assert.equal(b.cargo,2,'sling cannot spill a second cell');
  [a.x,a.z]=g.vaults[0];a.vx=a.vz=0;wait(g,1);
  assert.equal(a.stats.deliveries,1);assert.equal(a.stats.steals,1);
  assert.equal(g.awards().find(x=>x.name==='Master Thief').value,1);
}
console.log('Combat credit, award ties, goals, saves, 18 individual goals, forklift defence and scrap transfers passed.');
