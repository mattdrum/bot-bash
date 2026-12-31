'use strict';
// Local Web Audio effects. Reuse one noise buffer and mix at the event position.
class BashAudio {
  constructor(ctx){
    this.ctx=ctx;
    this.master=ctx.createGain();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-13;limiter.knee.value=9;limiter.ratio.value=8;
    limiter.attack.value=.003;limiter.release.value=.11;
    this.master.gain.value=.77;
    limiter.connect(this.master).connect(ctx.destination);
    this.mix=limiter;
    this.noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.5),ctx.sampleRate);
    const samples=this.noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
    this.last=new Map();
    this.busy=[];
  }
  mute(off){
    const t=this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(off?0:.77,t,.004);
  }
  play(type,e={},width=15){
    const ctx=this.ctx,t=ctx.currentTime;
    const key=type==='tool'||type==='gadget'?type+e.kind:type;
    const gap={hit:.075,wall:.085,damage:.04,boost:.065,collect:.06,hitch:.09,wreck:.025}[type]??.045;
    if(t-(this.last.get(key)??-1)<gap)return;
    this.busy=this.busy.filter(end=>end>t);
    if(this.busy.length>=12&&!['wreck','out','damage','block','warning','goal','go'].includes(type))return;
    this.last.set(key,t);
    const pan=ctx.createStereoPanner();
    pan.pan.value=Math.max(-.78,Math.min(.78,(e.x||0)/width*.78));
    pan.connect(this.mix);
    let end=t;
    const pitch=.94+Math.random()*.12;
    // Fast attack, then decay to silence. No oscillators run between events.
    function layer(wave,from,to,duration,level,delay=0,attack=.004,sustain=0){
      const start=t+delay,stop=start+duration;
      end=Math.max(end,stop);
      const env=ctx.createGain();
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(level,start+attack);
      if(sustain)env.gain.exponentialRampToValueAtTime(level*.32,start+sustain);
      env.gain.exponentialRampToValueAtTime(.0001,stop);
      env.connect(pan);
      let source,filter;
      if(wave==='noise'){
        source=ctx.createBufferSource();source.buffer=noise;
        filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.73;
        source.connect(filter).connect(env);
      }else{
        source=ctx.createOscillator();source.type=wave;
        source.connect(env);
      }
      const frequency=(filter||source).frequency;
      frequency.setValueAtTime(from,start);
      frequency.exponentialRampToValueAtTime(to,stop);
      if(filter)source.start(start,Math.random()*.3);
      else source.start(start);
      source.stop(stop+.006);
    }
    const noise=this.noise;
    const tone=(...args)=>layer('sine',...args);
    const motor=(...args)=>layer('triangle',...args);
    const rush=(...args)=>layer('noise',...args);
    function clang(f,v,d=0){
      rush(5400,900,.083,v*1.7,d,.0015);
      tone(f*pitch,f*.93*pitch,.19,v,d);
      tone(2.68*f*pitch,2.49*f*pitch,.172,v*.58,d+.003);
      tone(3.21*f*pitch,3.16*f*pitch,.245,v*.25,d+.004);
    }
    switch(type){
      case 'damage': {
        const v=Math.min(1,.48+e.amount/36)*(e.hp===0?.58:1);
        clang(e.slam?410:620,.15*v);
        motor(152,43,.24,.32*v);
        rush(1110,97,.25,.63*v,.007,.005,.066);
        if(e.critical)motor(870,172,.24,.087,.13);
        break;
      }
      case 'wreck':
        // Buckling metal, ignition, then three loose parts hitting the deck.
        clang(312,.16);
        motor(245,52,.2,.21);
        rush(3100,125,.72,.72,.09,.008,.21);
        tone(103,33,.86,.49,.09,.009,.25);
        rush(380,55,1.08,1.52,.098,.012,.46);
        rush(1420,180,.61,.48,.22,.025,.22);
        motor(614,75,.77,.065,.13,.04);
        clang(541,.13,.52);clang(315,.112,.676);clang(875,.077,.91);clang(782,.046,1.036);
        break;
      case 'out':case 'fall':
        motor(463,58,.68,.105,0,.024);
        rush(2100,174,.64,.36,0,.012,.18);
        clang(321,.09,.51);tone(125,50,.27,.22,.51);
        break;
      case 'hit':
        if(e.power){clang(492,.095);motor(151,45,.23,.27);rush(1420,230,.18,.34);}
        else{tone(166*pitch,61,.115,.16);rush(1750,400,.11,.2);}
        break;
      case 'wall':clang(295,.063);tone(107,53,.14,.14);break;
      case 'rumble':for(const d of [0,.065,.13])motor(117,54,.075,.095,d);break;
      case 'block':
        if(e.kind===2){clang(272,.16);clang(430,.092,.044);break;}
        tone(826,1240,.27,.14);tone(1670,1480,.34,.076,.026);rush(3900,760,.14,.16);break;
      case 'tool':
        if(e.kind===0){rush(460,3600,.21,.41);clang(506,.092,.064);}
        if(e.kind===1){motor(145,566,.138,.15);tone(456,94,.22,.11,.049);clang(922,.056,.115);}
        if(e.kind===3){rush(920,4910,.48,.22,0,.06);motor(211,543,.41,.087,0,.039);motor(221,581,.39,.08,0,.041);}
        if(e.kind===4){motor(125,238,.32,.13,0,.025);rush(2200,700,.3,.22);clang(346,.08,.144);}
        break;
      case 'pull':tone(739,168,.41,.123,0,.034);motor(364,91,.41,.12);break;
      case 'pulse':tone(71,311,.34,.26);rush(2100,201,.33,.37);break;
      case 'gadget':
        if(e.kind===0){rush(500,2350,.41,.54,0,.017);motor(116,385,.33,.13);}
        if(e.kind===1){tone(333,1160,.29,.121);tone(677,1420,.34,.065,.038);}
        if(e.kind===2){clang(343,.1);motor(105,44,.2,.19,.034);}
        break;
      case 'boost':rush(1300,180,.38,.34,0,.022,.145);motor(110,265,.29,.085);break;
      case 'warning':for(const d of [0,.24])motor(523,501,.17,.104,d);break;
      case 'hatch':rush(880,240,.4,.36);clang(282,.105,.17);break;
      case 'pick':tone(480,681,.064,.081);break;
      case 'equip':clang(484,.068);motor(265,557,.11,.082);break;
      case 'count':tone(637,556,.124,.123);break;
      case 'go':motor(338,898,.33,.143);rush(1500,430,.33,.23);break;
      case 'collect':case 'hitch':tone(571,1092,.16,.124);clang(874,.048);break;
      case 'score':case 'save':tone(485,1010,.235,.116);break;
      case 'goal':motor(246,870,.55,.19);rush(650,3970,.74,.31,0,.076);break;
      case 'steal':motor(976,279,.23,.103);break;
      case 'return':tone(229,811,.27,.077,0,.03);break;
    }
    if(end>t)this.busy.push(end);
  }
}
