'use strict';
const assert=require('node:assert/strict');
const {Game,DERBY,fresh,STEP}=require('../rules.js');
const idle=Array.from({length:6},()=>({}));
const match=(n=2,survival=false,seed=1)=>new Game(DERBY,fresh(n),seed,false,survival,2);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
const drive=(g,b,x,z)=>{
  const inputs=idle.slice();
  inputs[b.i]={x,z};g.step(inputs);
};

for(let n=2;n<=6;n++)for(const survival of [false,true]){
  const g=match(n,survival),bridge=g.bridge,[a,b]=g.bots;
  assert.equal(g.doors.length,0);
  assert.ok(g.bots.every(bot=>!bot.onBridge&&bot.base===0));
  // Drive the whole length, in both directions, from outside the approaches.
  for(const bot of g.bots.slice(1))Object.assign(bot,{x:-11,z:9});
  Object.assign(b,{x:0,z:0});
  for(const sign of [1,-1]){
    Object.assign(a,{x:-sign*(bridge.end+1),z:0,vx:0,vz:0});
    let climb=false,level=false,descend=false;
    for(let i=0;i<410&&a.x*sign<bridge.end+.1;i++){
      const prev=a.base;
      drive(g,a,sign,0);
      near(a.base,bridge.elevation(a.x));
      assert.ok(a.y===0&&Math.abs(prev-a.base)<.2);
      if(a.base>prev)climb=true;
      if(a.base===bridge.height)level=true;
      if(a.base<prev)descend=true;
      near(b.x,0);near(b.z,0);
    }
    assert.ok(climb&&level&&descend&&!a.onBridge&&a.base===0);
  }
  // Underpass is open in both directions, even with a bot directly overhead.
  Object.assign(a,{x:0,z:0,onBridge:true,vx:0,vz:0});bridge.resolve(g,a);
  for(const sign of [1,-1]){
    Object.assign(b,{x:0,z:-sign*(bridge.side+1),vx:0,vz:0});
    for(let i=0;i<160&&b.z*sign<bridge.side+1;i++){
      drive(g,b,0,sign);
      assert.ok(!b.onBridge&&b.base===0);
      near(a.z,0);near(a.x,0);
    }
    assert.ok(b.z*sign>=bridge.side+1);
  }
  assert.ok(a.hp===100&&b.hp===100);
}

{
  const g=match(),[a,b]=g.bots,h=g.bridge;
  Object.assign(a,{x:-.6,z:0,dx:1,dz:0,onBridge:true,vx:21,dash:.2});
  Object.assign(b,{x:.6,z:0,dx:-1,dz:0,vy:12,y:2.6,jumping:true});
  h.resolve(g,a);h.resolve(g,b);
  assert.ok(b.y>0&&b.y<h.height-2&&b.vy===0);
  g.collide(a,b);near(a.x,-.6);near(b.x,.6);
  b.y=b.vy=0;
  for(let tool=0;tool<=7;tool++){
    g.attack(a,tool,true);g.attack(b,tool,true);
  }
  assert.equal(a.stats.hits+b.stats.hits,0);
  assert.equal(a.hp+b.hp,200);
  // Crossing the lip into a ramp keeps ordinary combat live.
  Object.assign(a,{x:h.end-1.2,vx:0,dash:0});h.resolve(g,a);
  Object.assign(b,{x:h.end+1,z:0});
  g.attack(a,0);
  assert.equal(b.hp,81);
  g.damage(a,b,100);
  const wreck=g.events.find(e=>e.type==='wreck');
  near(wreck.base,h.elevation(a.x));assert.ok(wreck.tilt<0);
  for(let i=0;i<125;i++)g.step(idle);
  assert.ok(a.hp===100&&!a.onBridge&&a.base===0&&a.tilt===0&&a.inv);
}
{
  const g=match(),[a,b]=g.bots,h=g.bridge;
  // Floor traffic can't turn through a foundation or climb a side wall.
  Object.assign(a,{x:h.span-a.r,z:0,vx:22});
  Object.assign(b,{x:6,z:h.side+b.r,vz:-22});
  for(let i=0;i<50;i++)g.step([{x:1,z:0},{x:0,z:-1}]);
  assert.ok(a.x<=h.span-a.r&&b.z>=h.side+b.r&&!b.onBridge);
  assert.equal(h.connected(a,b),false);
  Object.assign(b,{x:0,z:h.side-b.r,onBridge:true,vz:18});
  for(let i=0;i<40;i++)drive(g,b,0,1);
  assert.ok(b.onBridge&&b.z<=h.side-b.r);
}
for(let mode=0;mode<=DERBY;mode++){
  assert.equal(new Game(mode,fresh(2),1,false,false,mode===DERBY?1:2).bridge,null);
}

let games=0,simultaneous=0;
for(let n=2;n<=6;n++)for(const survival of [false,true])for(let seed=0;seed<3;seed++){
  const g=match(n,survival,seed),h=g.bridge;
  while(!g.ended){
    g.step([]);g.events.length=0;
    let over=false,under=false;
    for(const b of g.bots){
      if(b.out)continue;
      assert.ok(Number.isFinite(b.x+b.z+b.base+b.y));
      if(b.onBridge){
        assert.ok(Math.abs(b.x)<h.end&&Math.abs(b.z)<=h.side-b.r+1e-5);
        near(h.elevation(b.x),b.base);
        if(Math.abs(b.x)<h.span)over=true;
      }else{
        near(b.base,0);
        assert.ok(Math.abs(b.x)>=h.end||Math.abs(b.x)<=h.span-b.r+.00001||Math.abs(b.z)>=h.side+b.r-.00001);
        if(Math.abs(b.x)<h.span&&Math.abs(b.z)<h.side)under=true;
      }
    }
    if(over&&under)simultaneous++;
    assert.ok(g.time<=90+STEP*1.01);
  }
  const sum=stat=>g.bots.reduce((n,b)=>n+b.stats[stat],0);
  assert.equal(sum('damageTaken'),sum('damageDealt'));
  assert.equal(sum('deaths'),sum('kos'));assert.ok(sum('kos')>0);
  games++;
}
assert.ok(simultaneous>0);
console.log(games+' Overpass matches passed. Both lanes, cross-level isolation, ramp walls, KO recovery and scoring verified.');
