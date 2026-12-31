'use strict';
// Optional browser acceptance test. No test hooks are required in the gamepad API.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const file=process.argv.includes('--live')?'https://mattdrum.github.io/bot-bash/':pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(!r.url().startsWith(file.startsWith('file:')?'file:':file))errors.push('Unexpected request '+r.url());});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.addInitScript(()=>{
    window.controllers=Array.from({length:6},(_,index)=>({
      index,connected:true,mapping:'standard',axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,value:0}))
    }));
    Object.defineProperty(navigator,'getGamepads',{value:()=>{
      if(window.padsBlocked)throw new DOMException('Gamepads not allowed','SecurityError');
      return window.noPadSample?[]:window.controllers;
    }});
    window.frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
  });
  const press=(index,...buttons)=>page.evaluate(async([index,buttons])=>{
    const pads=index==='all'?controllers.slice(0,Lobby.builds.length):[controllers[index]];
    const set=state=>{for(const p of pads)for(const b of buttons)p.buttons[b].pressed=state;};
    set(true);await frame();set(false);await frame();
  },[index,buttons]);
  const seats=()=>page.evaluate(()=>Lobby.owners);
  const builds=()=>page.evaluate(()=>Lobby.builds);
  const waitPlay=()=>page.waitForFunction(()=>Lobby.game?.time>0&&Lobby.countdown===0);
  const dialog=()=>page.locator('#dialogTitle').textContent();
  await page.goto(file);
  await page.waitForFunction(()=>typeof Lobby==='object');
  const levels=await page.evaluate(async()=>{
    const render=async(events,mute=false)=>{
      const ctx=new OfflineAudioContext(2,72000,48000),mix=new BashAudio(ctx);
      if(mute)mix.mute(true);
      for(const [type,kind] of events)mix.play(type,{x:10,amount:18,hp:40,kind});
      const audio=await ctx.startRendering();
      return [0,1].map(channel=>{
        let peak=0,tail=0;
        for(const v of audio.getChannelData(channel)){
          if(!Number.isFinite(v))throw Error('Invalid audio sample');
          peak=Math.max(peak,Math.abs(v));
        }
        for(const v of audio.getChannelData(channel).subarray(24000))tail+=v*v;
        return {peak,tail};
      });
    };
    const sounds=[['hit'],['damage'],['block',1],['block',2],['wreck'],['fall'],['out'],['warning'],['hatch'],
      ['tool',0],['tool',1],['tool',3],['tool',4],['pull'],['pulse'],['boost'],['gadget',0],['gadget',1],['gadget',2]];
    const levels=[];
    for(const sound of sounds)levels.push(await render([sound]));
    return {levels,busy:await render(sounds),muted:await render([['wreck']],true)};
  });
  for(const [left,right] of levels.levels){
    assert.ok(left.peak>.001&&right.peak>left.peak&&right.peak<1,'effect is audible, spatialised and below clipping');
  }
  assert.ok(levels.levels[4][1].tail>1,'debris can be heard after impact');
  assert.ok(levels.busy[1].peak<1&&levels.muted[1].tail===0);
  console.log('19 stereo cues, wreck tail, simultaneous mix and mute passed.');
  const overlap=await page.evaluate(()=>{
    const d=Object.create(Arena.prototype);
    d.game=new Bash.Game(Bash.DERBY,Bash.fresh(6));d.players=d.game.bots.map(()=>({}));
    Object.assign(d,{w:1280,h:580,px:24});
    const [a,b,c]=d.game.bots;
    Object.assign(a,{x:-.93,z:1.8});
    Object.assign(b,{x:.88,z:1.7});
    Object.assign(c,{x:0,z:0});
    const tags=d.tags(13);
    return tags.some((p,i)=>tags.some((q,j)=>i!==j&&Math.abs(p.x-q.x)<p.w+q.w&&Math.abs(p.y-q.y)<p.height+q.height));
  });
  assert.equal(overlap,false,'nearby health bars separate during a pileup');
  if(process.argv.includes('--race')){
    await racing();assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--multi')){
    await multiplayer();
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--derby')){
    await derby();assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--overpass')){
    await overpass();assert.deepEqual(errors,[]);return;
  }
  await joinChecks();
  if(process.argv.includes('--joins')){
    assert.deepEqual(errors,[]);return;
  }
  assert.equal(await page.locator('.event').count(),6);
  assert.equal(await page.locator('.event').last().locator('.title').textContent(),'Circuit Rush');
  assert.deepEqual(await seats(),[null,null,null,null]);
  assert.equal(await page.locator('.bay').count(),4);
  assert.equal(await page.evaluate(()=>isSecureContext),true);
  await press('all',0);
  assert.deepEqual(await seats(),[0,1,2,3]);
  const original=await builds();
  await press('all',13);await press('all',15);await press('all',2);
  const edited=await builds();
  for(let i=0;i<4;i++){
    const j=(original[i].bolt+1)%4;
    assert.equal(edited[i].bolt,j);
    assert.notEqual(edited[i].kit[j],original[i].kit[j]);
  }
  await press('all',14);await press('all',12);await press('all',2);
  assert.deepEqual(await builds(),original);
  await press(0,4);assert.equal(await page.evaluate(()=>Lobby.mode),5);
  await press(0,5);assert.equal(await page.evaluate(()=>Lobby.mode),0);
  await press(2,1);assert.deepEqual(await seats(),[0,1,null,3]);
  await press(2,0);assert.deepEqual(await seats(),[0,1,2,3]);
  await press(1,5);assert.equal(await page.evaluate(()=>Lobby.mode),1);
  await press(3,4);assert.equal(await page.evaluate(()=>Lobby.mode),0);
  await press(0,9);await waitPlay();
  await page.evaluate(async()=>{
    for(const p of controllers)p.axes=[p.index%2?-1:1,0,0,0];
    await frame();
  });
  await press('all',0,1,2);
  await page.waitForFunction(()=>Lobby.game.bots.every(b=>b.gadgetCD>0));
  const moves=await page.evaluate(()=>Lobby.game.bots.map(b=>[b.dx,b.boost,b.toolCD,b.gadgetCD]));
  for(const [i,[x,...cooldowns]] of moves.entries()){
    assert.equal(x,i%2?-1:1);assert.ok(cooldowns.every(v=>v>0));
  }
  await page.evaluate(async()=>{
    controllers.forEach(c=>c.axes[0]=0);
    controllers[2].connected=false;
    await frame();
  });
  assert.equal(await dialog(),'Paused');
  assert.deepEqual(await seats(),[0,1,null,3]);
  await page.evaluate(()=>controllers[2].connected=true);
  await press(2,0);
  assert.deepEqual(await seats(),[0,1,2,3]);
  await press(0,9);
  console.log('Four gamepads joined, edited their own kits, drove, boosted, used both abilities, disconnected and rejoined.');
  for(let m=0;m<5;m++){
    await waitPlay();
    assert.equal(await page.evaluate(()=>Lobby.mode),m);
    if(m===3){
      const delivery=await page.evaluate(async()=>{
        const g=Lobby.game;
        const gold=g.bots.map(()=>0);
        while(g.time<6&&g.bots.some(b=>!b.score)){
          for(const b of g.bots){
            const i=b.i;
            const s=i%2?1:-1,t=i<2?-1:1;
            const x=s*(b.train.length?12:7.8)*g.field.scale-b.x;
            const z=t*(b.train.length?6:4.4)*g.field.scale-b.z;
            const length=Math.hypot(x,z)||1;
            if(b.train.length)gold[i]=Math.max(gold[i],b.train.length);
            controllers[i].axes=b.score?[0,0]:[x/length,z/length];
          }
          await frame();
        }
        controllers.forEach(c=>c.axes=[0,0]);
        return {gold,score:g.bots.map(b=>b.score)};
      });
      assert.deepEqual(delivery.gold,[1,1,1,1]);
      assert.deepEqual(delivery.score,[1,1,1,1]);
      console.log('Each simulated driver hitched and banked a wagon in Treasure Train.');
    }
    await page.evaluate(()=>{
      const g=Lobby.game;
      g.time=Bash.modes[g.mode].seconds-.35;
      g.bots[0].score=4;g.teams[0]=3;
    });
    await page.waitForFunction(()=>!document.querySelector('#cover').hidden);
    assert.match(await dialog(),/wins!/);
    if(m===0){
      await press(0,0);
      assert.equal(await page.evaluate(()=>Lobby.game.bots[0].score),0);
      await page.evaluate(()=>Lobby.game.time=89.95);
      await page.waitForFunction(()=>!document.querySelector('#cover').hidden);
    }
    if(m<4){await press(0,15);await press(0,0);}
    else {
      assert.equal(await page.locator('.rank small').count(),4);
      await press(0,1);
    }
  }
  assert.equal(await page.locator('#workshop').isVisible(),true);
  console.log('All five results screens, rematch, next event and workshop return passed.');
  // Switching format parks the two spare pads and preserves each workshop.
  await press(0,3);
  assert.equal(await page.locator('.bay').count(),5);
  await press(0,3);
  assert.equal(await page.locator('.bay').count(),6);
  await press(0,3);
  assert.equal(await page.locator('.bay').count(),2);
  assert.deepEqual(await seats(),[0,1]);
  await press(2,0);assert.deepEqual(await seats(),[0,1]);
  const starter=await builds();
  assert.deepEqual(starter[0],starter[1]);
  await press(1,15);
  const duelKits=await builds();
  assert.notDeepEqual(duelKits[0],duelKits[1]);
  await press(0,3);
  assert.equal(await page.locator('.bay').count(),3);
  await press(0,3);
  assert.deepEqual(await seats(),[0,1,2,3]);
  assert.deepEqual(await builds(),original);
  await page.getByRole('button',{name:'1v1',exact:true}).click();
  assert.deepEqual(await builds(),duelKits);
  await press(1,5);await press(1,5); // Derby, Circuit Rush, Bash Bowl
  await press(0,9);
  for(let m=0;m<5;m++){
    await waitPlay();
    assert.deepEqual(await page.evaluate(()=>[Lobby.mode,Lobby.game.bots.length,Lobby.game.duel]),[m,2,true]);
    assert.equal(await page.locator('#ticker .score').count(),2);
    assert.doesNotMatch(await page.locator('#match').innerText(),/P3|P4/);
    if(m===0){
      await page.evaluate(async()=>{
        controllers[0].axes=[-1,0];controllers[1].axes=[1,0];await frame();
      });
      await page.waitForFunction(()=>Lobby.game.bots[0].vx<-1&&Lobby.game.bots[1].vx>1);
      await page.evaluate(async()=>{controllers.forEach(c=>c.axes=[0,0]);controllers[1].connected=false;await frame();});
      assert.equal(await dialog(),'Paused');
      assert.doesNotMatch(await page.locator('#panel').innerText(),/P3|P4/);
      await page.evaluate(()=>controllers[1].connected=true);
      await press(1,0);assert.deepEqual(await seats(),[0,1]);
      await press(0,9);
    }
    if(m===1){
      await page.evaluate(()=>Object.assign(Lobby.game.ball,{x:-14.99,z:0,vx:-15,vz:0}));
      await page.waitForFunction(()=>document.querySelector('[data-i="1"] .pts').textContent==='1');
      assert.match(await page.locator('#banner').textContent(),/P2 SCORES/);
    }
    await page.evaluate(()=>{
      const g=Lobby.game;
      g.time=Bash.modes[g.mode].seconds-.1;
      if(g.mode!==1)g.bots[1].score=8;
    });
    await page.waitForFunction(()=>!document.querySelector('#cover').hidden);
    assert.equal(await dialog(),'Yo-Yo wins!');
    assert.equal(await page.locator('.rank').count(),2);
    assert.doesNotMatch(await page.locator('#panel').innerText(),/P3|P4|team/);
    if(m<4){await press(0,15);await press(0,0);}
    else {
      await press(0,0);assert.equal(await page.evaluate(()=>Lobby.game.bots.length),2);
      await press(0,9);
      await page.getByRole('button',{name:'Workshop',exact:true}).click();
    }
  }
  await page.reload();
  assert.deepEqual(await builds(),duelKits);
  assert.deepEqual(await seats(),[null,null]);
  await press(3,0);await page.keyboard.press('KeyK');
  assert.deepEqual(await seats(),[3,'key']);
  await page.keyboard.press('KeyK');await press(3,1);
  await page.keyboard.press('Digit2');
  assert.deepEqual(await seats(),['key','key2']);
  await page.keyboard.press('Enter');await waitPlay();
  await page.keyboard.down('KeyD');await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(()=>Lobby.game.bots[0].vx>2&&Lobby.game.bots[1].vx<-2);
  await page.keyboard.up('KeyD');await page.keyboard.up('ArrowLeft');
  await page.evaluate(()=>{
    for(const code of ['KeyF','KeyK','KeyG','KeyL','Space','KeyJ']){
      window.dispatchEvent(new KeyboardEvent('keydown',{code}));
      window.dispatchEvent(new KeyboardEvent('keyup',{code}));
    }
  });
  await page.waitForFunction(()=>Lobby.game.bots.every(b=>b.toolCD>0&&b.gadgetCD>0&&b.boost>0));
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Workshop',exact:true}).click();
  await page.keyboard.press('KeyY');
  assert.equal(await page.locator('.bay').count(),3);
  await page.keyboard.press('KeyY');
  assert.deepEqual(await builds(),original);
  assert.deepEqual(await seats(),['key','key2',null,null]);
  await page.keyboard.press('Digit2');
  assert.deepEqual(await seats(),[null,null,null,null]);
  console.log('All five duels, independent kits, two pads, reconnection, mixed and shared keyboards passed.');
  await page.locator('.bay').first().locator('.part').first().locator('.pick').click();
  const updated=await builds();
  await page.reload();
  assert.deepEqual(await builds(),updated);
  await page.locator('.event').nth(1).click();await page.keyboard.press('KeyK');await page.keyboard.press('KeyC');await page.keyboard.press('Enter');
  await waitPlay();
  await page.keyboard.down('KeyD');
  await page.waitForFunction(()=>Lobby.game.bots[0].vx>2);
  await page.keyboard.up('KeyD');await page.keyboard.press('KeyJ');
  await page.waitForFunction(()=>Lobby.game.bots[0].toolCD>0);
  await page.keyboard.press('Escape');assert.equal(await dialog(),'Paused');
  await page.getByRole('button',{name:'Workshop',exact:true}).click();
  await page.keyboard.press('KeyC');
  await page.keyboard.press('KeyK');await press(3,0);await page.keyboard.press('KeyK');
  assert.deepEqual(await seats(),[3,'key',null,null]);
  for(const [width,height] of [[1366,768],[1920,1080],[1024,640],[915,515],[390,844]]){
    await page.setViewportSize({width,height});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width>840)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),height);
  }
  await page.goto(new URL('Treasure%20Train.html',file).href);
  await page.waitForURL('**/index.html#treasure-train');
  await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.mode===3);
  assert.equal(await page.locator('.event[aria-pressed=true] .title').textContent(),'Treasure Train');
  await page.goto(new URL('1v1.html',file).href);
  await page.waitForURL('**/index.html#1v1');
  await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.builds.length===2);
  assert.equal(await page.locator('#formats [aria-pressed=true]').textContent(),'1v1');
  await multiplayer();
  await derby();
  await overpass();
  await racing();
  assert.deepEqual(errors,[]);
  console.log('Keyboard, mouse, local saves, mixed keyboard/pad seating, offline loading and layout passed.');
  async function racing(){
    await page.setViewportSize({width:1366,height:768});
    await page.goto(new URL('Circuit%20Rush.html',file).href);
    await page.waitForURL('**/index.html#race');
    await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.mode===Bash.RACE);
    await page.locator('[data-course="0"]').click();
    await page.locator('[data-seats="6"]').click();
    await press('all',0);
    assert.deepEqual(await seats(),[0,1,2,3,4,5]);
    await press(0,6);await press(0,11);
    assert.match(await page.locator('#arenaName').innerText(),/Reverse/i);
    await press(0,9);await waitPlay();
    assert.deepEqual(await page.evaluate(()=>[Lobby.game.track.reverse,Lobby.game.track.laps]),[true,5]);
    await page.evaluate(()=>controllers.forEach(p=>p.axes=[-1,0]));
    await page.waitForFunction(()=>Lobby.game.bots.every(b=>b.vx< -1));
    await press(0,0);await press(2,1);await press(3,2);
    assert.equal(await page.evaluate(()=>Lobby.game.bots[0].boost>0&&Lobby.game.bots[2].toolCD>0&&Lobby.game.bots[3].gadgetCD>0),true);
    await press(0,9);assert.equal(await dialog(),'Paused');
    await page.getByRole('button',{name:'Workshop',exact:true}).click();
    await page.evaluate(()=>controllers.forEach(p=>p.axes=[0,0]));
    await page.keyboard.press('KeyR');await page.keyboard.press('KeyT');
    await page.keyboard.press('Enter');await waitPlay();
    assert.deepEqual(await page.evaluate(()=>[Lobby.game.track.reverse,Lobby.game.track.laps]),[false,3]);
    await page.evaluate(()=>{
      const g=Lobby.game;
      while(!g.ended){g.step([]);g.events.length=0;}
    });
    await page.waitForSelector('.final');
    assert.equal(await page.locator('.rank').count(),6);
    assert.match(await page.locator('.awards').innerText(),/Fastest Lap/i);
    assert.match(await page.locator('.rank .pts').first().textContent(),/1st/);
    assert.doesNotMatch(await page.locator('.stats').innerText(),/undefined|Infinity|NaN/);
    await press(0,0);
    assert.equal(await page.evaluate(()=>Lobby.game.bots.every(b=>!b.finish&&!b.bestLap&&b.score===0)),true);
    await press(0,9);await page.getByRole('button',{name:'Workshop',exact:true}).click();
    await press(0,10);
    assert.equal(await page.locator('[data-course="1"]').getAttribute('aria-pressed'),'true');
    const original=await seats();
    for(const course of [1,2]){
      if(course===2)await page.keyboard.press('KeyV');
      assert.deepEqual(await seats(),original);
      assert.equal(await page.locator('[data-course][aria-pressed="true"]').getAttribute('data-course'),String(course));
      for(const [width,height] of [[915,515],[1366,768],[1920,1080],[1024,768]]){
        await page.setViewportSize({width,height});
        const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
        assert.deepEqual(size,[width,height]);
      }
      await page.setViewportSize({width:1366,height:768});
      await press(0,9);await waitPlay();
      assert.equal(await page.evaluate(()=>Lobby.game.track.course),course);
      if(course===1){
        await page.evaluate(()=>{
          const g=Lobby.game,t=g.track;
          for(const [i,s] of [t.over,t.under].entries()){
            const b=g.bots[i],p=t.at(s);
            Object.assign(b,{x:p.x,z:p.z,road:p,distance:s,base:p.base});
          }
        });
        await page.waitForFunction(()=>Lobby.game.track.underSpan(Lobby.game.bots[1]));
        await page.evaluate(async()=>{for(let j=0;j<6;j++)await frame()});
        assert.equal(await page.evaluate(()=>Lobby.game.bots[0].base-Lobby.game.bots[1].base),4.65);
      }else{
        await page.evaluate(()=>{
          const g=Lobby.game,t=g.track,b=g.bots[0],h=t.hatches[0],p=t.at(h.s,h.offset);
          Object.assign(b,{x:p.x,z:p.z,road:p,distance:h.s});
          g.time=5.5;
        });
        await page.waitForFunction(()=>Lobby.game.bots[0].stats.falls===1);
        await page.waitForFunction(()=>!Lobby.game.bots[0].out);
        assert.ok(await page.evaluate(()=>Lobby.game.bots[0].road.offset<0));
      }
      await press(0,9);await page.getByRole('button',{name:'Workshop',exact:true}).click();
    }
    await page.reload();await page.waitForSelector('[data-course="2"][aria-pressed="true"]');
    for(const [i,hash] of ['switchback','sky-eight','drop-zone'].entries()){
      await page.goto('about:blank');await page.goto(file+'#'+hash);
      await page.waitForSelector('[data-course="'+i+'"][aria-pressed="true"]');
      assert.equal(await page.evaluate(()=>Lobby.mode===Bash.RACE),true);
    }
    console.log('Circuit Rush passed on all tracks. Checked six pads, switching tracks, 3/5 laps, reverse, height separation, trapdoor recovery, results, saved settings and links.');
  }
  async function joinChecks(){
    const empty=[null,null,null,null];
    assert.deepEqual(await seats(),empty);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>Lobby.game),null);
    await page.keyboard.press('KeyK');
    assert.deepEqual(await seats(),['key',null,null,null]);
    await page.click('#keyboard');assert.deepEqual(await seats(),empty);
    await page.click('#share');assert.deepEqual(await seats(),['key','key2',null,null]);
    await page.click('#share');assert.deepEqual(await seats(),empty);
    await page.evaluate(async()=>{
      // The first A press is released before the first poll, as can happen
      // when a browser makes a gamepad visible after a button press.
      const pad=controllers[0];
      pad.buttons[0].pressed=true;
      window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}));
      pad.buttons[0].pressed=false;
      await frame();
    });
    assert.deepEqual(await seats(),[0,null,null,null]);
    await press(0,1);assert.deepEqual(await seats(),empty);
    await page.evaluate(async()=>{window.padsBlocked=true;await frame();});
    assert.match(await page.locator('#joinPads').innerText(),/unavailable/);
    await page.evaluate(async()=>{window.padsBlocked=false;await frame();});
    await press(2,9);assert.deepEqual(await seats(),[2,null,null,null]);
    assert.equal(await page.evaluate(()=>Lobby.game),null);
    await page.evaluate(async()=>{
      window.noPadSample=true;await frame();window.noPadSample=false;await frame();
    });
    assert.deepEqual(await seats(),[2,null,null,null]);
    await page.evaluate(async()=>{controllers[2].connected=false;await frame();});
    assert.deepEqual(await seats(),empty);
    await page.evaluate(async()=>{controllers[2].connected=true;await frame();});
    await page.click('#joinPads');
    assert.deepEqual(await seats(),[0,1,2,3]);
    await page.reload();await page.waitForFunction(()=>typeof Lobby==='object');
    assert.deepEqual(await seats(),empty);
    await press('all',0);assert.deepEqual(await seats(),[0,1,2,3]);
    await press('all',1);assert.deepEqual(await seats(),empty);
    await page.evaluate(async()=>{
      for(const c of controllers.slice(0,2))c.id='Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)';
      await frame();
    });
    await press(0,1);await press(1,1);await press(2,0);await press(3,0);
    assert.deepEqual(await seats(),[0,1,2,3]);
    await press(0,1);assert.deepEqual(await seats(),[0,1,2,3],'Pro A cannot eject a seated pad');
    const proKit=(await builds())[0];
    await press(0,13);await press(0,3);
    assert.equal((await builds())[0].bolt,(proKit.bolt+1)%4,'Pro X fits the bolt');
    await press(0,12);await press(0,3);
    await press(0,9);await waitPlay();
    await press(0,1,0,3);
    assert.ok(await page.evaluate(()=>{const b=Lobby.game.bots[0];return b.boost>0&&b.toolCD>0&&b.gadgetCD>0;}));
    await press(1,9);await press(1,1);assert.equal(await page.locator('#cover').isVisible(),false);
    await press(0,9);await page.getByRole('button',{name:'Workshop',exact:true}).click();
    await press(0,0);await press(1,0);await press(2,1);await press(3,1);
    assert.deepEqual(await seats(),empty,'no keyboard when the last pad leaves');
    await page.reload();await page.waitForFunction(()=>typeof Lobby==='object');
    await page.keyboard.press('KeyK');await press(3,0);
    assert.deepEqual(await seats(),['key',3,null,null]);
    await press(3,1);await page.keyboard.press('KeyK');
    assert.deepEqual(await seats(),empty);
    console.log('Empty workshop, connection-edge join, Start, bulk join, two Switch Pro pads with two Xbox-style pads, browser access recovery, reload, last pad leaving and opt-in keyboards passed.');
  }
  async function overpass(){
    await page.goto(new URL('Overpass.html',file).href);
    await page.waitForURL('**/index.html#overpass');
    await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.mode===Bash.DERBY);
    assert.match(await page.locator('#arenaName').textContent(),/Overpass/);
    await page.click('[data-seats="4"]');
    await press('all',0);
    await page.evaluate(()=>{
      const start=Arena.prototype.start;
      Arena.prototype.start=function(...args){
        start.apply(this,args);
        window.deck=this.scene.getObjectByName('Overpass deck');
      };
    });
    await press(0,9);await waitPlay();
    assert.deepEqual(await seats(),[0,1,2,3]);
    assert.equal(await page.evaluate(()=>deck.material.opacity),1);
    await page.evaluate(async()=>{
      const g=Lobby.game;
      const run=async(i,x,z,done)=>{
        const start=g.time;
        controllers[i].axes=[x,z];
        while(!done(g.bots[i])){
          if(g.time-start>5)throw Error('Driver stuck');
          await frame();
        }
        controllers[i].axes=[0,0];
      };
      await run(0,1,0,b=>b.x>-2);
      if(!g.bots[0].onBridge||deck.material.opacity!==1)throw Error('Upper bot should keep the deck opaque');
      await run(2,0,-1,b=>b.z<.5);
      await run(3,0,1,b=>b.z>-2.8);
    });
    await page.waitForFunction(()=>deck.material.opacity<=.14);
    await page.evaluate(()=>{
      const g=Lobby.game;
      Object.assign(g.bots[2],{z:g.bridge.side+2,vz:0});
    });
    await page.waitForTimeout(400);
    assert.ok(await page.evaluate(()=>deck.material.opacity<=.14),'second driver keeps the deck clear');
    await page.evaluate(()=>{
      const g=Lobby.game;
      Object.assign(g.bots[3],{z:-g.field.z+1.1,vz:0});
    });
    await page.waitForFunction(()=>deck.material.opacity===1);
    assert.ok(await page.evaluate(()=>Lobby.game.bots.every(b=>b.hp===100)));
    await press(0,9);await page.getByRole('button',{name:'Workshop',exact:true}).click();
    await page.goto(file);
    await page.waitForFunction(()=>typeof Lobby==='object');
    assert.match(await page.locator('#arenaName').textContent(),/Overpass/);
    console.log('Overpass launcher, four pads, both routes, two-driver fade, restoration and saved arena passed.');
  }
  async function derby(){
    await page.click('[data-seats="4"]');
    await page.goto(new URL('Demolition%20Derby.html',file).href);
    await page.waitForURL('**/index.html#derby');
    await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.mode===Bash.DERBY);
    assert.deepEqual(await seats(),[null,null,null,null]);
    const layout=()=>page.evaluate(()=>[...document.querySelectorAll('.bay')].map(el=>[el.offsetWidth,el.offsetHeight]));
    const original=await layout();
    await press(0,0);
    assert.deepEqual(await seats(),[0,null,null,null]);
    await press(1,0,3,7);
    await press(1,3);
    assert.deepEqual(await seats(),[0,1,null,null]);
    await press(0,9);
    assert.equal(await page.evaluate(()=>Lobby.game),null,'no automatic CPU fill');
    await press(0,7);assert.deepEqual(await seats(),[0,1,'cpu','cpu']);
    await press(0,7);assert.deepEqual(await seats(),[0,1,null,null]);
    await page.locator('.device').last().click();
    assert.deepEqual(await seats(),[0,1,null,'cpu']);
    await page.locator('.device').last().click();
    await press(2,0);await press(3,0);
    await press(4,0);
    assert.deepEqual(await seats(),[0,1,2,3]);
    assert.deepEqual(await layout(),original);
    await press(0,11);
    assert.match(await page.locator('#arenaName').textContent(),/Trapworks/);
    await page.keyboard.press('KeyR');
    assert.match(await page.locator('#arenaName').textContent(),/Overpass/);
    await press(0,11);
    assert.match(await page.locator('#arenaName').textContent(),/The Crusher/);
    await page.click('#arenaName');
    await press(0,9);await waitPlay();
    assert.equal(await page.evaluate(()=>Lobby.game.doors.length),2);
    assert.equal(await page.locator('.health progress').count(),4);
    assert.equal(await page.evaluate(()=>Lobby.game.bots.every(b=>!Object.keys(b.ai).length)),true);
    await page.evaluate(()=>{
      const [a,b]=Lobby.game.bots;
      Object.assign(a,{x:-1,z:0,dx:1,dz:0});
      Object.assign(b,{x:1.5,z:0});
    });
    await press(0,1);
    await page.waitForFunction(()=>Number(document.querySelector('[data-i="1"] progress').value)<100);
    const hp=await page.evaluate(()=>Lobby.game.bots[1].hp);
    assert.ok(hp>0&&hp<100);
    await page.evaluate(async()=>{controllers[1].connected=false;await frame();});
    await press(0,9);
    assert.equal(await dialog(),'Paused');assert.deepEqual(await seats(),[0,null,2,3]);
    const paused=await page.evaluate(()=>Lobby.game.time);
    await page.waitForTimeout(160);
    assert.equal(await page.evaluate(()=>Lobby.game.time),paused);
    await page.evaluate(()=>controllers[1].connected=true);
    await press(1,0);await press(1,9);
    assert.deepEqual(await seats(),[0,1,2,3]);
    await page.evaluate(()=>{
      const g=Lobby.game;
      g.bots[1].hitLock=0;g.damage(g.bots[1],g.bots[0],100);g.time=89.99;
    });
    await page.waitForSelector('.final');
    assert.match(await page.locator('.stats').innerText(),/DMG dealt/i);
    assert.match(await page.locator('.awards').innerText(),/100 HP dealt/);
    assert.equal(await dialog(),'Pancake wins!');
    await press(0,0);
    assert.equal(await page.evaluate(()=>Lobby.game.bots.every(b=>b.hp===100&&b.stats.damageDealt===0)),true);
    await press(0,9);await page.getByRole('button',{name:'Workshop',exact:true}).click();
    await press(0,6);
    await page.click('[data-seats="6"]');await press(4,0);await press(5,0);
    await press(0,9);await waitPlay();
    assert.equal(await page.locator('.health progress').count(),6);
    await page.evaluate(()=>{
      const g=Lobby.game;
      g.time=4.25;
      Object.assign(g.bots[0],{x:g.doors[0].x,z:0});
    });
    await page.waitForFunction(()=>Lobby.game.bots[0].fall);
    assert.equal(await page.evaluate(()=>Lobby.game.bots[0].hp),80);
    await page.waitForFunction(()=>!Lobby.game.bots[0].out);
    assert.equal(await page.evaluate(()=>Lobby.game.bots[0].stats.deaths),0);
    await page.evaluate(()=>{
      const g=Lobby.game;
      if(!g.survival)throw new Error('Missing survival option');
      for(const b of g.bots.slice(0,5))g.damage(b,g.bots[5],100);
    });
    await page.waitForSelector('.final');
    assert.equal(await dialog(),'Zippy wins!');
    assert.equal(await page.locator('.rank').count(),6);
    assert.equal(await page.evaluate(()=>Lobby.game.left>60),true);
    await press(0,1);
    console.log('Four-pad workshop size, manual CPUs, reconnection freeze, HP, damage, rematch, Trapworks and six-player survival passed.');
  }
  async function multiplayer(){
    await page.setViewportSize({width:1280,height:720});
    await page.click('[data-seats="6"]');
    await press('all',0);
    assert.deepEqual(await seats(),[0,1,2,3,4,5]);
    const before=await builds();
    await press('all',15);
    (await builds()).forEach((b,i)=>assert.notDeepEqual(b,before[i]));
    await press('all',14);
    await page.locator('.event').nth(1).click();
    assert.match(await page.locator('#teams').textContent(),/3 vs 3/);
    await press(5,9);await waitPlay();
    assert.equal(await page.evaluate(()=>Lobby.game.freeBall),true);
    assert.equal(await page.locator('#ticker .score').count(),6);
    await press('all',0,1,2);
    await page.waitForFunction(()=>Lobby.game.bots.every(b=>b.gadgetCD>0&&b.toolCD>0&&b.boost>0));
    await page.evaluate(()=>Object.assign(Lobby.game.ball,{x:0,z:-Lobby.game.field.z+.01,vx:0,vz:-16,lastTouch:5,owner:null}));
    await page.waitForFunction(()=>Lobby.game.bots[5].score===1);
    assert.match(await page.locator('#banner').textContent(),/P6 SCORES/);
    await press(4,9);assert.equal(await dialog(),'Paused');
    assert.equal(await page.locator('.rank').count(),6);
    await press(4,9);
    await page.evaluate(()=>{
      const g=Lobby.game;
      g.bots[2].stats.hits=12;g.bots[3].stats.blocks=11;g.bots[4].stats.saves=9;
      g.time=119.99;
    });
    const fits=async()=>{
      await page.waitForSelector('.final');
      assert.equal(await page.locator('.award').count(),4);
      assert.match(await page.locator('.awards').innerText(),/Heavy Hitter/i);
      assert.equal(await page.locator('.rank').count(),6);
      for(const [width,height] of [[1280,720],[915,515],[1920,1080],[1024,640]]){
        await page.setViewportSize({width,height});
        const rect=await page.locator('#dialog').boundingBox();
        assert.ok(rect.y>=0&&rect.y+rect.height<=height&&rect.width<=width,JSON.stringify({width,height,rect}));
      }
      await page.setViewportSize({width:1280,height:720});
    };
    await fits();assert.equal(await dialog(),'Zippy wins!');
    await press(5,1);await press(0,6);
    await press(5,9);await waitPlay();
    assert.equal(await page.evaluate(()=>Lobby.game.teamPlay),true);
    assert.equal(await page.evaluate(()=>Lobby.game.bots.every(b=>!Object.values(b.stats).some(Boolean))),true);
    await page.evaluate(()=>{
      const g=Lobby.game;
      Object.assign(g.ball,{x:g.field.x-.01,z:0,vx:15,vz:0,lastTouch:4});
      Object.assign(g.bots[4].stats,{hits:10,blocks:5,saves:2});g.time=119.99;
    });
    await fits();assert.equal(await dialog(),'Blue team wins!');
    assert.match(await page.locator('.sides').innerText(),/P1 \+ P3 \+ P5/);
    await press(5,1);await press(4,1);await press(5,1);
    await page.keyboard.press('Digit2');
    assert.deepEqual(await seats(),[0,1,2,3,'key','key2']);
    await page.keyboard.press('KeyD');await page.keyboard.press('ArrowRight');
    const mixed=await builds();
    assert.deepEqual(mixed.slice(0,4),before.slice(0,4));
    assert.notDeepEqual(mixed[4],before[4]);assert.notDeepEqual(mixed[5],before[5]);
    await page.locator('.event').nth(3).click();
    await page.keyboard.press('Enter');await waitPlay();
    await page.keyboard.down('KeyW');await page.keyboard.down('ArrowDown');
    await page.evaluate(()=>controllers[0].axes=[1,0]);
    await page.waitForFunction(()=>Lobby.game.bots[4].vz<0&&Lobby.game.bots[5].vz>0&&Lobby.game.bots[0].vx>0);
    await page.keyboard.up('KeyW');await page.keyboard.up('ArrowDown');
    await page.evaluate(()=>controllers[0].axes=[0,0]);
    await page.keyboard.press('KeyF');await page.keyboard.press('KeyL');
    await page.waitForFunction(()=>Lobby.game.bots[4].toolCD>0&&Lobby.game.bots[5].gadgetCD>0);
    await page.evaluate(()=>{
      const g=Lobby.game;
      Object.assign(g.bots[5].stats,{hits:11,blocks:9,bestTrain:5,steals:4,deliveries:5});
      g.bots[5].score=6;g.time=119.99;
    });
    await fits();assert.match(await page.locator('.awards').innerText(),/Master Thief/i);
    await page.keyboard.press('Escape');await page.reload();
    assert.deepEqual(await builds(),mixed);
    for(const n of [3,4,5,6]){
      await page.click('[data-seats="'+n+'"]');
      await page.locator('.event').nth(1).click();
      if(n%2===0)await page.keyboard.press('KeyT');
      assert.match(await page.locator('.event').nth(1).innerText(),/Free-for-all/);
      await page.keyboard.press('KeyC');
      await page.keyboard.press('Enter');
      assert.deepEqual(await page.evaluate(()=>[Lobby.game.bots.length,Lobby.game.freeBall]),[n,true]);
      await page.keyboard.press('Escape');
      await page.getByRole('button',{name:'Workshop',exact:true}).click();
    }
    await page.goto(new URL('Free%20for%20All.html',file).href);
    await page.waitForURL('**/index.html#free-for-all');
    await page.waitForFunction(()=>typeof Lobby==='object'&&Lobby.builds.length===6);
    assert.match(await page.locator('.event').nth(1).innerText(),/Free-for-all/);
    console.log('Six simulated pads, 4 pads plus two keyboard seats, 3v3, free-for-all, awards, round resets and recap sizing passed.');
  }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
