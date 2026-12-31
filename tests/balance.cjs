'use strict';
// Reproducible CPU-only comparisons. Run with node tests/balance.cjs.
// Every pair plays both starting sides with the same seeds. No special inputs,
// extra damage or simulated human decisions are added to the game.
const {Game,modes,parts}=require('../rules.js');
const seeds=8;
const gold=process.argv.includes('--gold');
let matches=0;
for(const slot of [2,3]){
  const results=parts[slot].map(([name])=>({
    name,events:modes.map(()=>({wins:0,draws:0,losses:0,points:0,uses:0}))
  }));
  function build(n){
    const kit=[1,0,0,0];
    kit[slot]=n;
    return {kit,bolt:gold?slot:0};
  }
  for(let mode=0;mode<modes.length;mode++){
    if(process.argv.includes('--derby')&&modes[mode].name!=='Demolition Derby')continue;
    for(let a=0;a<results.length;a++)for(let b=a+1;b<results.length;b++){
      for(let seed=1;seed<=seeds;seed++)for(const order of [[a,b],[b,a]]){
        const g=new Game(mode,order.map(build),seed);
        const stats=order.map(i=>results[i].events[mode]);
        let steps=0;
        while(!g.ended){
          if(++steps>22000)throw new Error('Overlong round');
          const a=g.bots[0],b=g.bots[1],cd=slot===2?'toolCD':'gadgetCD';
          const prevA=a[cd],prevB=b[cd];
          g.step([]);
          if(a[cd]>prevA)stats[0].uses++;
          if(b[cd]>prevB)stats[1].uses++;
          g.events.length=0;
        }
        const points=mode===1?g.teams:g.track?g.standings().sort((a,b)=>a.i-b.i).map(b=>b.points):g.bots.map(bot=>bot.score);
        for(let i=0;i<2;i++){
          const diff=points[i]-points[1-i]||g.bots[i].stats.damageDealt-g.bots[1-i].stats.damageDealt;
          stats[i].points+=points[i];
          stats[i][diff>0?'wins':diff<0?'losses':'draws']++;
        }
        matches++;
      }
    }
  }
  console.log('Part | '+modes.map(m=>m.name).join(' | '));
  console.log('Each column gives wins/draws/losses, average points and activations per game.');
  for(const {name,events} of results){
    const fields=events.map(({wins,draws,losses,points,uses})=>{
      const n=wins+draws+losses;
      if(!n)return '—';
      return [wins+'/'+draws+'/'+losses,(points/n).toFixed(1),(uses/n).toFixed(1)].join(' ');
    });
    console.log([name,...fields].join(' | '));
  }
}
console.log(matches+' completed matches');
