'use strict';
// Isolate individual actions from AI choices. Print balance observations
// separately from assertions so later tuning is easy to compare.
const assert=require('node:assert/strict');
const {Game,STEP,parts}=require('../rules.js');
function setup(tool=0,gadget=0,bolt=2,distance=2.5,mode=0){
  const g=new Game(mode,[{kit:[1,0,tool,gadget],bolt},{kit:[1,0,1,1],bolt:0}]);
  const [a,b]=g.bots;
  Object.assign(a,{x:-6,z:0,dx:1,dz:0,angle:Math.PI/2});
  Object.assign(b,{x:-6+distance,z:0,dx:-1,dz:0,angle:-Math.PI/2});
  return {g,a,b};
}
function tick(g,n){for(let i=0;i<n;i++)g.step([{},{}]);}
const hits=(g,i)=>g.events.filter(e=>e.type==='hit'&&e.i===i).length;
const round=n=>Math.round(n*100)/100;
for(let tool=0;tool<5;tool++){
  for(const bolt of [0,2]){
    const {g,b}=setup(tool,0,bolt);
    const start=b.x;
    g.step([{tool:true},{}]);
    assert.ok(hits(g,1)>0);
    let top=0;
    for(let i=0;i<90;i++){tick(g,1);top=Math.max(top,b.y);}
    console.log(parts[2][tool][0],bolt===2?'gold':'base','forward, sideways, peak height',round(b.x-start),round(b.z),round(top));
  }
}
{
  let total=0,repeat=0,attempts=0;
  for(const distance of [2,2.5,3,3.5,4])for(let frame=0;frame<3;frame++)for(let drive=0;drive<3;drive++){
    const target={kit:[frame,drive,0,1],bolt:2};
    const g=new Game(0,[{kit:[1,0,1,0],bolt:2},target]);
    Object.assign(g.bots[0],{x:-6,z:0,dx:1,dz:0});
    Object.assign(g.bots[1],{x:-6+distance,z:0});
    g.step([{tool:true},{}]);tick(g,19);
    total++;attempts+=g.events.filter(e=>e.type==='tool').length;
    repeat+=Number(hits(g,1)>1);
  }
  console.log('Spring fist',attempts,'jabs fired.',repeat,'of',total,'stationary open-floor targets hit twice.');
  assert.equal(repeat,total);
}
for(const bolt of [0,2]){
  const {g}=setup(3,0,bolt,-2.5);
  g.step([{tool:true},{}]);
  assert.equal(hits(g,1),bolt===2?1:0,'spinner coverage behind the robot');
}
{
  const {g}=setup(2,0,2,-2.5);
  g.step([{tool:true},{}]);
  assert.equal(hits(g,1),0);
  tick(g,25);
  assert.equal(hits(g,1),0,'a missed magnet cannot fling a rival behind you');
}
{
  const {g,a,b}=setup(4,0,2,17,1);
  g.ball.x=-3;
  g.step([{tool:true},{}]);
  assert.equal(g.ball.owner,null,'out of reach');
  a.toolCD=0;g.ball.x=-4;
  g.step([{tool:true},{}]);
  assert.equal(g.ball.owner,a);
  Object.assign(b,{x:-2.3,z:0,dx:-1,dz:0});
  g.step([{}, {tool:true}]);
  assert.equal(g.ball.owner,null,'hitting a carrier forces a release');
  const run=setup(4,0,2,17,1);
  run.g.ball.x=-4;
  run.g.step([{tool:true},{}]);run.g.step([{boost:true},{}]);
  assert.ok(run.g.ball.vx>24&&run.g.ball.vx<27);
}
{
  const {g,a}=setup(0,0,0);
  g.step([{gadget:true},{}]);
  let dodge=0;
  for(let i=0;i<60;i++){if(a.y>1.65)dodge++;tick(g,1);}
  console.log('Jump jets above a ground tool’s hit height:',round(dodge*STEP),'seconds');
  const turn=setup(0,0,3);
  turn.g.step([{gadget:true},{}]);tick(turn.g,10);
  turn.g.step([{gadget:true,x:-1,z:0},{}]);
  assert.ok(!turn.a.airJump&&turn.a.vx<0&&turn.a.vy>0);
}
for(const bolt of [0,3]){
  const {g,a,b}=setup(0,1,bolt);
  g.step([{gadget:true},{}]);g.step([{}, {tool:true}]);
  assert.equal(a.shield,0);assert.equal(a.stun,0);
  assert.equal(b.stun>0,bolt===3,'bubble reflection');
  const anchor=setup(0,2,bolt);
  anchor.g.step([{gadget:true},{}]);anchor.g.step([{}, {tool:true}]);
  tick(anchor.g,10);
  assert.equal(anchor.a.x,-6);assert.equal(anchor.a.stun,0);
  anchor.g.step([{gadget:true},{}]);
  assert.equal(anchor.a.dash>0,bolt===3,'anchor launch');
  const pulse=setup(0,3,bolt,4);
  pulse.g.step([{gadget:true},{}]);
  assert.equal(pulse.b.vx<0,bolt===3,'gold pulse pulls first');
  tick(pulse.g,22);assert.ok(pulse.b.vx>0,'pulse pushes away');
}
for(const delay of [0,1]){
  const {g,b}=setup(1);
  tick(g,delay);g.step([{tool:true},{gadget:true}]);
  assert.equal(b.stats.blocks,1);assert.equal(b.stun,0);assert.equal(g.bots[0].stats.hits,0);
  console.log('Simultaneous fist vs bubble, tick',delay+1,b.stun>0?'hit':'blocked');
}
console.log('Tool and gadget probes complete.');
