'use strict';
const Lobby=(()=>{
const {Game,pilots,parts,modes,duelHints,slots,STEP,TRAIN,DERBY,RACE,MAX_HP}=Bash;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const workshop=$('#workshop'),match=$('#match'),cover=$('#cover'),banner=$('#banner');
const paths={
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  fullscreen:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  sound:'<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  quiet:'<path d="M3 9h4l6-5v16l-6-5H3zM17 10l5 5m-5 0 5-5"/>',
  pad:'<path d="M8 5h8q4 0 5 6l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-6 5-6Z"/><path d="M6 10.5h4m-2-2v4m7-.5h.3M18 9h.3"/>',
  keyboard:'<rect x="1" y="5" width="22" height="14" rx="3"/><path d="M5 9h.3M9 9h.3M13 9h.3M17 9h.3M5 12h.3M9 12h.3M13 12h.3M17 12h.3M8 15.5h8"/>',
  bolt:'<path d="M12 1 22 7v10l-10 6-10-6V7Z" fill="currentColor" stroke-width=".6"/><path d="m14 4-7 10h4l-1 6 7-10h-4Z" stroke="none" fill="#131e33"/>',
  tool:'<path d="m15 5 3 4 4-1q-1 7-7 6L6 22 2 18l9-9q-1-5 5-7Z"/>',
  go:'<path d="m3 5 7 7-7 7m10-14 7 7-7 7" stroke-width="4"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>';
const emblems=[
  '<path d="m4 28 11-4-9-12 15 6 3-16 8 13 13-9-3 16 12-1-10 11 11 6-16 3-1 11-12-8-14 6 4-12Z" fill="#ff8141"/><path d="m12 29 9-1-4-6 10 3 1-12 5 11 10-5-5 11 8 4-12 2-1 8-6-8-9 5 4-9Z" fill="#ffe37a"/><path d="M19 28h17l-2 5H17Z" fill="#232b44"/>',
  '<circle cx="28" cy="28" r="23" fill="#87dcff"/><circle cx="26" cy="25" r="20" fill="#effbff"/><path d="M27 17 38 25 34 36H21L17 25ZM8 17l8 1 4-11-9 5Zm32-7-1 9 9 4-3-8ZM7 34l9 1 3 9-8-3Zm22 15 9-8 8-1-7 6Z" fill="#243657"/><path d="m14 15 5 9m10-8 1-10m7 19 8-5M22 34l-9 5m20-4 6 9" fill="none" stroke="#243657" stroke-width="1.8"/>',
  '<g transform="rotate(21 28 28)"><rect x="21" y="3" width="14" height="8" rx="2" fill="#fbfcff"/><rect x="11" y="9" width="34" height="42" rx="7" fill="#37dac7"/><rect x="16" y="14" width="24" height="32" rx="3" fill="#127778"/><path d="M30 15 18 33h9l-1 11 12-18h-9Z" fill="#ffe365"/></g>',
  '<g transform="rotate(9 28 28)"><path d="M9 21l4-10h10l5-6h10l3 8h4l4 8Z" fill="#ffc72f"/><path d="M16 13h9l-2 5h-9Zm12-4h8l2 5H26Z" fill="#fff498"/><path d="M5 20h46l-6 20H11Z" fill="#a98cff"/><path d="M4 19h48v5H4Z" fill="#e0d2ff"/><path d="M21 26h14l-3 8h-9Z" fill="#593698"/><circle cx="16" cy="43" r="7" fill="#7787ab"/><circle cx="40" cy="43" r="7" fill="#7787ab"/><path d="M13 43h6m18 0h6" stroke="#fff" stroke-width="3"/></g>'
];
emblems.push('<path d="M28 2 52 11v16q0 15-24 27Q4 42 4 27V11Z" fill="#ff7846"/><path d="M28 8 46 15v12q0 11-18 20Q10 38 10 27V15Z" fill="#7b2833"/><path d="M27 8v38Q10 38 10 27V15Z" fill="#b34436"/><path d="M14 20h9l5 5 5-5h9v10h-9l-5-4-5 4h-9Z" fill="#ffe56b"/><path d="m31 10-9 16h6l-4 15 12-19h-7Z" fill="#fff8d9"/>');
emblems.push('<path fill="#79f8dc" d="M3 50 17 4l5 1L8 52z"/><g transform="translate(20,6) skewX(-16)"><path fill="#fff5d8" d="M0 0h34v32H0z"/><path fill="#19283c" d="M0 0h8.5v8H0zm17 0h8.5v8H17zM8.5 8H17v8H8.5zm17 0H34v8h-8.5zM0 16h8.5v8H0zm17 0h8.5v8H17zM8.5 24H17v8H8.5zm17 0H34v8h-8.5z"/></g><path fill="#ffd13f" d="M12 46h15l-3 5H10zm18 0h10l-3 5H27z"/>');
let saved;
try{saved=JSON.parse(localStorage.getItem('bot-bash-v1'));}catch{}
const kits={};
for(let n=2;n<=6;n++){
  const old=saved?.kits?.[n]??(n===2?saved?.duelBuilds:n===4?saved?.builds:null);
  kits[n]=Bash.valid(old,n)?old:n===2?[Bash.fresh()[0],Bash.fresh()[0]]:Bash.fresh(n);
}
let count=Number.isInteger(saved?.count)&&kits[saved.count]?saved.count:saved?.duel?2:4;
if(location.hash==='#1v1')count=2;
if(location.hash==='#free-for-all')count=6;
let duel=count===2,builds=kits[count];
const freeBall={4:saved?.freeBall?.[4]===true,6:saved?.freeBall?.[6]!==false};
if(location.hash==='#free-for-all')freeBall[4]=freeBall[6]=true;
const canTeam=()=>count===4||count===6;
const teamPlay=()=>mode===1&&canTeam()&&!freeBall[count];
const ballTag=()=>duel?'1 vs 1':canTeam()&&!freeBall[count]?count/2+' vs '+count/2:'Free-for-all';
let mode=Number.isInteger(saved?.mode)&&modes[saved.mode]?saved.mode:0;
if(location.hash==='#treasure-train')mode=TRAIN;
if(location.hash==='#derby'||location.hash==='#overpass')mode=DERBY;
let survival=saved?.survival===true;
let derbyArena=Number.isInteger(saved?.derbyArena)&&Bash.derbyArenas[saved.derbyArena]?saved.derbyArena:Number(saved?.trapdoors===true);
if(location.hash==='#overpass')derbyArena=2;
const courseLink=['#switchback','#sky-eight','#drop-zone'].indexOf(location.hash);
if(location.hash==='#race'||courseLink>=0)mode=RACE;
const race={laps:saved?.race?.laps===5?5:3,reverse:saved?.race?.reverse===true,
  course:courseLink>=0?courseLink:Number.isInteger(saved?.race?.course)&&Bash.courses[saved.race.course]?saved.race.course:0};
const ordinal=i=>i+(['','st','nd','rd'][i]||'th');
const lapText=b=>b.finish?'Finished':'Lap '+Math.min(b.score+1,race.laps)+'/'+race.laps;
const raceName=()=>Bash.courses[race.course]+(race.reverse?' Reverse':'');
const derbyTag=()=>survival?'Last bot standing':'KO race';
let sound=saved?.sound!==false;
function save(){try{localStorage.setItem('bot-bash-v1',JSON.stringify({kits,count,freeBall,mode,sound,survival,derbyArena,race}));}catch{}}
const teamList=i=>builds.map((_,j)=>j).filter(j=>j%2===i).map(j=>'P'+(j+1)).join(' + ');
function hintForEvent(){
  if(mode===RACE)return 'Start '+(race.reverse?'left ←':'right →')+' · '+race.laps+' laps. '+[
    'Teal arrows boost. Dodge or jump orange hazards.',
    'Go over the bridge, then under it. Follow the arrows.',
    'Yellow means a trapdoor is opening. Steer clear or jump.'
  ][race.course];
  if(mode===DERBY&&derbyArena){
    const goal=survival?'One life. Last bot wins.':'Most KOs wins.';
    return goal+(derbyArena===1?' Dodge flashing doors or lose up to 20 HP.':' Side ramps go up. Drive under from the top or bottom.');
  }
  if(mode===DERBY)return survival?'One life. Last bot standing wins. At time, most HP wins.':modes[DERBY].hint;
  if(duel)return duelHints[mode];
  if(mode===1)return teamPlay()?'Blue '+teamList(0)+' shoot right. Pink '+teamList(1)+' shoot left.':
    'Last touch scores at any rival goal. Your own goal bounces the ball back.';
  if(mode===2)return 'Collect up to 3 cells. Bank them at your numbered vault. Hit rivals to steal.';
  return modes[mode].hint;
}
let audio=null;
function unlock(){
  if(!sound||!window.AudioContext)return;
  if(!audio)audio=new BashAudio(new AudioContext());
  if(audio.ctx.state==='suspended'&&(!audio.pending||navigator.userActivation?.isActive)){
    audio.pending=true;
    audio.ctx.resume().catch(()=>{}).finally(()=>audio.pending=false);
  }
}
function sfx(type,e){
  if(sound&&audio?.ctx.state==='running')audio.play(type,e,game?.field.x);
}
let display;
try{display=new Arena($('#world'),$('#fx'));}
catch(err){
  $('#workshop').innerHTML='<div><h1>3D graphics unavailable</h1><p>Open Bot Bash in Chrome or Edge with hardware acceleration enabled, then reload.</p></div>';
  throw err;
}
let view='workshop',game=null,dialog=null,buildFocus=0,choice=0;
let owners=builds.map(()=>null),waiting=[],soloBeforeShare=false,tabNavigation=false;
const shared=()=>owners.includes('key2');
const isKey=o=>o==='key'||o==='key2';
const disconnected=new Map();
const keys=new Set(),pads=new Map();
let rows=builds.map(b=>b.bolt);
const edges=()=>builds.map(()=>({}));
let pending=edges(),countdown=0,remaining=0,bannerKey='',hud=[],finishDelay=0;
let toastTimer;
function toast(s){
  $('#notice').textContent=s;$('#notice').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#notice').hidden=true,2300);
}
function boardClear(){pending=edges();keys.clear();remaining=0;}
function setAudio(){save();$('.sound').innerHTML=icon(sound?'sound':'quiet');$('.sound').setAttribute('aria-pressed',String(sound));}
function toggleAudio(){sound=!sound;setAudio();unlock();audio?.mute(!sound);sfx('pick');}
function full(){
  const change=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
  change?.catch(()=>toast('Press F11 for full screen'));
}
$('.sound').onclick=toggleAudio;$('.full').innerHTML=icon('fullscreen');$('.full').onclick=full;
$('#how').onclick=help;$('#pause').onclick=pause;
all('[data-seats]').forEach(el=>el.onclick=()=>setCount(Number(el.dataset.seats)));
$('#teams').onclick=toggleTeams;
$('#arenaName').onclick=toggleArena;
all('[data-course]').forEach(el=>el.onclick=()=>setCourse(Number(el.dataset.course)));
function setCourse(n){
  if(mode!==RACE||view!=='workshop'||dialog)return;
  race.course=n%Bash.courses.length;selectMode(mode);
}
function toggleArena(){
  if(view!=='workshop'||dialog)return;
  if(mode===RACE){race.reverse=!race.reverse;selectMode(mode);return;}
  if(mode!==DERBY)return;
  derbyArena=(derbyArena+1)%Bash.derbyArenas.length;selectMode(mode);
}
$('#share').onclick=shareKeyboard;
$('#keyboard').onclick=toggleKey;
$('#joinPads').onclick=joinDetectedPads;
$('#cpu').onclick=toggleCPUs;
// A launcher selects the initial workshop. Later edits take precedence on reload.
function clearShortcut(){
  if(!location.hash)return;
  try{history.replaceState(null,'',location.href.split('#')[0]);}catch{location.hash='';}
}
function toggleTeams(){
  if(view!=='workshop'||dialog)return;
  if(mode===DERBY){survival=!survival;selectMode(mode);return;}
  if(mode===RACE){race.laps=race.laps===3?5:3;selectMode(mode);return;}
  if(mode!==1||!canTeam())return;
  clearShortcut();
  freeBall[count]=!freeBall[count];selectMode(mode);
}
function setCount(n){
  if(n===count||view!=='workshop'||dialog)return;
  clearShortcut();
  const seated=[...owners.filter(o=>o!==null&&o!=='cpu'),...waiting.filter(id=>pads.has(id)),...owners.filter(o=>o==='cpu')];
  count=n;duel=n===2;builds=kits[n];
  owners=builds.map((_,i)=>seated[i]??null);
  if(shared()&&!owners.includes('key'))owners[owners.indexOf('key2')]='key';
  waiting=seated.slice(count).filter(o=>typeof o==='number');
  if(!shared())soloBeforeShare=false;
  buildFocus=0;rows=builds.map(b=>b.bolt);
  boardClear();$('#notice').hidden=true;
  garage();sfx('equip');
  if(waiting.length)toast('Extra pads will return when you add more bots.');
}
function toggleCPUs(){
  if(view!=='workshop'||dialog)return;
  const fill=owners.includes(null);
  owners=owners.map(o=>fill&&o===null?'cpu':!fill&&o==='cpu'?null:o);
  ownersChanged();sfx('equip');
}
const canShare=()=>shared()||owners.filter(o=>o===null||o==='key').length>=2;
function shareKeyboard(){
  if(view!=='workshop'||dialog||!canShare())return;
  if(shared()){
    owners[owners.indexOf('key2')]=null;
    if(!soloBeforeShare)owners[owners.indexOf('key')]=null;
    soloBeforeShare=false;
  }else{
    soloBeforeShare=owners.includes('key');
    if(!soloBeforeShare)owners[owners.indexOf(null)]='key';
    owners[owners.indexOf(null)]='key2';
  }
  boardClear();ownersChanged();sfx('pick');
}
function garage(){
  workshop.classList.toggle('duel',duel);
  workshop.classList.toggle('crowd',count>=5);
  workshop.style.setProperty('--bots',count);
  all('[data-seats]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.seats)===builds.length)));
  $('.garage').innerHTML=pilots.slice(0,builds.length).map(([name,color],i)=>`
    <article class="bay" style="--c:${color}" aria-label="Player ${i+1} • ${name}">
      <div class="identity"><span class="number">P${i+1}</span><h3 class="name">${name}</h3><button class="device"></button></div>
      <div class="preview"><canvas aria-label="${name} robot"></canvas></div>
      <div class="parts">${slots.map((s,j)=>`
        <div class="part" data-slot="${j}">
          <button class="step" data-step="-1" aria-label="Previous ${s} for ${name}">${icon('left')}</button>
          <button class="pick" data-step="1"><small>${s}</small><strong></strong></button>
          <button class="step" data-step="1" aria-label="Next ${s} for ${name}">${icon('right')}</button>
          <button class="bolt" aria-label="Move golden bolt to ${name} ${s}">${icon('bolt')}</button>
        </div>`).join('')}</div>
      <div class="detail" aria-live="polite"></div>
    </article>`).join('');
  all('.bay').forEach((bay,i)=>{
    bay.querySelector('.device').onclick=()=>{
      if(owners[i]!==null&&owners[i]!=='cpu')return;
      owners[i]=owners[i]===null?'cpu':null;
      ownersChanged();sfx('equip');
    };
    bay.querySelectorAll('.part').forEach((el,j)=>{
      el.addEventListener('pointerenter',()=>explain(i,j));
      el.addEventListener('pointerleave',()=>explain(i,rows[i]));
      el.querySelectorAll('button').forEach(button=>{
        button.onclick=()=>{
          buildFocus=i;rows[i]=j;
          edit(i,Number(button.dataset.step)||0);
        };
      });
    });
    drawBuild(i,true);
  });
  $('.events').innerHTML=modes.map((m,i)=>`<button class="event">
    <svg viewBox="0 0 56 56" aria-hidden="true">${emblems[i]}</svg>
    <div><span class="title">${m.name}</span><small>${i===1?ballTag():duel?'1 vs 1':m.tag} · ${m.seconds}s</small></div>
  </button>`).join('')+'<button id="start" class="action">Play <span>ENTER</span>'+icon('go')+'</button>';
  all('.event').forEach((b,i)=>b.onclick=()=>selectMode(i));
  $('#start').onclick=launch;
  ownersChanged();selectMode(mode,true);setAudio();
}
function derbyTip(slot,part,gold){
  const d=Bash.derbyDamage;
  if(slot===0&&part===2&&gold)return 'Boosted rams deal '+d.ram[1]+' damage.';
  if(slot===2){
    const hits=d.tools[part];
    const amount=gold?hits.slice(1).join(' + '):hits[0];
    const action=['Launch',gold?'Double punch':'Punch',gold?'Pull and fling':'Pull',gold?'Full sweep':'Side sweep','Shove'][part];
    return action+' · '+amount+' damage';
  }
  if(slot===3){
    if(part===0)return (gold?'Double jump':'Jump')+' · '+d.jets[+gold]+' landing damage';
    if(part===1&&gold)return 'Block and reflect '+Math.round(d.reflect*100)+'% damage.';
    if(part===3)return (gold?'Pull and push · '+d.pull+' + ':'Push · ')+d.pulse+' damage';
  }
}
function explain(i,j){
  const b=builds[i],el=all('.detail')[i],gold=b.bolt===j;
  const part=parts[j][b.kit[j]];
  const tip=mode===DERBY?derbyTip(j,b.kit[j],gold):mode===RACE&&(
    j===2&&b.kit[j]===2?'Pull a rival back and get a burst of speed.':
    j===2&&b.kit[j]===4?'Shove a rival off the racing line.':
    j===3&&b.kit[j]===0&&!gold?'Jump over tyres, moving barriers and rumble strips.':null);
  el.classList.toggle('regular',!gold);
  el.innerHTML=icon(gold?'bolt':'tool')+'<span><b>'+(gold?'Golden bolt':part[0])+'</b> &nbsp;'+(tip||part[gold?2:1])+'</span>';
}
function drawBuild(i,redraw){
  const bay=all('.bay')[i],b=builds[i];
  bay.querySelectorAll('.part').forEach((el,j)=>{
    const part=parts[j][b.kit[j]];
    el.classList.toggle('selected',rows[i]===j&&owners[i]!==null);
    el.querySelector('strong').textContent=part[0];
    el.querySelector('.pick').title=part[1];
    const bolt=el.querySelector('.bolt');
    bolt.setAttribute('aria-pressed',String(b.bolt===j));
    bolt.title='Golden bolt • '+part[2];
  });
  explain(i,rows[i]);
  if(redraw){
    const canvas=bay.querySelector('canvas');
    display.preview(canvas,i,b);
    canvas.classList.remove('snap');void canvas.offsetHeight;canvas.classList.add('snap');
  }
}
function edit(i,step){
  const b=builds[i],j=rows[i],n=parts[j].length;
  if(!step)b.bolt=j;
  else b.kit[j]=(b.kit[j]+step+n)%n;
  sfx(step?'pick':'equip');save();drawBuild(i,true);
}
function selectMode(index,silent=false){
  if(!silent)clearShortcut();
  mode=(index+modes.length)%modes.length;save();
  all('.event').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)));
  $('#brief').textContent=hintForEvent();
  all('.event')[1].querySelector('small').textContent=ballTag()+' · 120s';
  all('.event')[DERBY].querySelector('small').textContent=derbyTag()+' · 90s';
  $('#courses').hidden=mode!==RACE;
  all('[data-course]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.course)===race.course)));
  all('.event')[RACE].querySelector('small').textContent=race.laps+' laps · '+Bash.courses[race.course];
  $('#teams').hidden=mode!==RACE&&mode!==DERBY&&(mode!==1||!canTeam());
  $('#teams').innerHTML='<b>LT / T</b> '+(mode===RACE?'Race '+(race.laps===3?5:3)+' laps':mode===DERBY?(survival?'Play KO race':'Play last bot standing'):teamPlay()?'Play free-for-all':'Play '+count/2+' vs '+count/2);
  const arena=$('#arenaName');
  arena.disabled=mode!==DERBY&&mode!==RACE;
  arena.textContent=mode===RACE?'R3 / R   ·   ‹ '+(race.reverse?'Reverse ←':'Classic →')+' ›':mode===DERBY?'R3 / R   ·   Arena   ‹ '+Bash.derbyArenas[derbyArena]+' ›':modes[mode].arena;
  builds.forEach((_,i)=>explain(i,rows[i]));
  if(!silent)sfx('pick');
}
function ownersChanged(){
  const count=owners.filter(p=>typeof p==='number').length;
  all('.bay').forEach((bay,i)=>{
    const owner=owners[i],el=bay.querySelector('.device');
    el.innerHTML=owner==='key2'?icon('keyboard')+'Arrows':owner==='key'?icon('keyboard')+(shared()?'WASD':'Keys'):owner===null?'Open':owner==='cpu'?'CPU ×':icon('pad')+'Pad';
    el.disabled=owner!==null&&owner!=='cpu';
    el.title=el.disabled?'':owner===null?'Add CPU to P'+(i+1):'Remove CPU from P'+(i+1);
    el.classList.toggle('active',el.disabled);
    bay.classList.toggle('open',owner===null);
    if(view==='workshop')drawBuild(i,false);
  });
  const full=!owners.includes(null);
  const filled=owners.filter(o=>o!==null).length;
  const kb='P'+(owners.indexOf('key')+1),kb2='P'+(owners.indexOf('key2')+1);
  $('#join').innerHTML=icon('pad')+`<span class="active">${filled}/${owners.length}</span>`+
    (full?' Ready':' <b>A</b> Join');
  $('#keyboard').hidden=full&&!owners.includes('key')&&!owners.includes('cpu');
  $('#keyboard').setAttribute('aria-pressed',String(owners.includes('key')));
  $('#keyboard span:last-child').textContent=owners.includes('key')?'Leave keyboard':'Join keyboard';
  updatePadButton();
  $('#cpu').hidden=full&&!owners.includes('cpu');
  $('#cpu .key').textContent=count?'RT':'C';
  $('#cpu span:last-child').textContent=full?'Clear CPUs':'Fill CPUs';
  $('#share').hidden=!canShare();
  $('#share').setAttribute('aria-pressed',String(shared()));
  $('#share span:last-child').textContent=shared()?'Stop sharing':'Share keyboard';
  $('.tips').innerHTML=shared()?'<span><b>X / L</b> Golden bolt</span><span><b>Q E</b> Event</span>':count?'<span><b>✚</b> Parts</span><span><b>X</b> Bolt</span><span><b>LB RB</b> Event</span><span><b>Start</b> Play</span>':'<span><b>← →</b> Parts</span><span><b>X</b> Golden bolt</span><span><b>Q E</b> Event</span>';
  $('#start span').textContent=count?'START':'ENTER';
  $('#liveControls').innerHTML=shared()?kb+' <b>Space F G</b> '+kb2+' <b>J K L</b>':count?'<b>A</b> Boost <b>B</b> Tool <b>X</b> Gadget':'<b>WASD</b> Move <b>Space</b> Boost <b>J</b> Tool <b>K</b> Gadget';
  if(hud.length)updateHud();
}
function toggleKey(){
  if(view!=='workshop'||dialog)return;
  if(owners.includes('key')){
    owners=owners.map(owner=>isKey(owner)?null:owner);
    soloBeforeShare=false;
  }else{
    const empty=openSeat();
    if(empty<0){toast('All seats are taken');return;}
    owners[empty]='key';buildFocus=empty;
  }
  boardClear();ownersChanged();sfx('pick');
}
function openSeat(){
  const empty=owners.indexOf(null);
  return empty<0&&view==='workshop'?owners.indexOf('cpu'):empty;
}
function join(index){
  if(owners.includes(index))return;
  let pos=openSeat();
  if(disconnected.has(index)&&owners[disconnected.get(index)]===null)pos=disconnected.get(index);
  if(pos<0){toast(count<6?'All seats taken. Press Y for more bots.':'All six seats taken.');return;}
  for(const [id,i] of disconnected)if(i===pos)disconnected.delete(id);
  waiting=waiting.filter(id=>id!==index);
  owners[pos]=index;
  if(view==='play'&&dialog&&!game.ended)pause();
  ownersChanged();sfx('equip');toast('P'+(pos+1)+' joined • '+pilots[pos][0]);
}
function leave(index,unplugged=false){
  waiting=waiting.filter(id=>id!==index);
  const i=owners.indexOf(index);
  if(i===-1)return;
  owners[i]=null;pending[i]={};
  if(view==='play')disconnected.set(index,i);
  ownersChanged();
  if(unplugged&&view==='play')pause();
  toast('P'+(i+1)+(unplugged?' disconnected. Press A to rejoin.':' left the workshop'));
}
function menuInput(i,key){
  if(key==='up'||key==='down'){
    rows[i]=(rows[i]+(key==='up'?3:1))%4;
    drawBuild(i,false);sfx('pick');
  }else if(key==='left'||key==='right')edit(i,key==='right'?1:-1);
  else if(key==='bolt')edit(i,0);
  else if(key==='prev'||key==='next')selectMode(mode+(key==='prev'?-1:1));
  else if(key==='start')launch();
}
function showDialog(tag,title,body,actions,cancel){
  boardClear();choice=0;dialog={actions,cancel};cover.hidden=false;
  $('#dialog').classList.toggle('recap',body.includes('class="stats"'));
  $('#dialog').classList.toggle('final',!!game?.ended);
  $('.eyebrow').textContent=tag;
  $('#dialogTitle').textContent=title;
  $('#panel').innerHTML=body;
  for(const c of all('.rank canvas')){
    const source=all('.preview canvas')[Number(c.dataset.i)];
    c.getContext('2d').drawImage(source,0,0,c.width,c.height);
  }
  $('#choices').innerHTML=actions.map(([name],i)=>'<button class="'+(i===0?'focus':'')+'">'+name+'</button>').join('');
  all('#choices button').forEach((b,i)=>{
    b.onclick=actions[i][1];b.onfocus=()=>focusChoice(i);
  });
  workshop.inert=true;match.inert=true;
  $('#choices button').focus({preventScroll:true});
}
function focusChoice(i){
  choice=(i+dialog.actions.length)%dialog.actions.length;
  all('#choices button').forEach((el,j)=>el.classList.toggle('focus',j===choice));
}
function hideDialog(){
  dialog=null;boardClear();cover.hidden=true;
  workshop.inert=false;match.inert=false;
}
function help(){
  const back=()=>{hideDialog();if(view==='play')pause();};
  showDialog('Bot Bash • 1–6 players','Controls',`
    <table><tr><th>Action</th><th>Controller</th><th>Keyboard</th></tr>
    <tr><td>2–6 bots</td><td>Y</td><td>Y</td></tr>
    <tr><td>Ball / Derby rules or race laps</td><td>LT</td><td>T</td></tr>
    <tr><td>Derby arena or race direction</td><td>Right stick click</td><td>R</td></tr>
    <tr><td>Race track</td><td>Left stick click</td><td>V</td></tr>
    <tr><td>Fill or clear CPUs</td><td>RT</td><td>C</td></tr>
    <tr><td>Join / leave</td><td>A or Start (+) / B</td><td>K in workshop</td></tr>
    <tr><td>Choose part</td><td>D-pad</td><td>Arrow keys</td></tr>
    <tr><td>Move golden bolt</td><td>X</td><td>X</td></tr>
    <tr><td>Switch event</td><td>LB / RB</td><td>Q / E</td></tr>
    <tr><td>Play / pause</td><td>Start</td><td>Enter / Esc</td></tr>
    <tr><td>Move and face</td><td>Left stick</td><td>WASD or arrows</td></tr>
    <tr><td>Boost</td><td>A</td><td>Space</td></tr>
    <tr><td>Tool / gadget</td><td>B / X</td><td>J / K</td></tr></table>
    <p>Each robot has one <strong>golden bolt</strong>. Fit it to a part for a bonus. Aim by moving, then tap your tool. The bars under your name show when you can use each action again.</p>
    <p>Press A on each pad or click Join pads to seat detected controllers. Pick the group size with Y on the first pad or keyboard. Press K to join or leave with a keyboard.</p>
    <p>Press <strong>2</strong> to share a keyboard. WASD uses Space, F, G for boost, tool and gadget. Arrows use J, K, L. Fit bolts with X and L.</p>`,[['Got it',back]],back);
}
const medals={
  lap:'M8 0h8v3H8zM12 4a10 10 0 1 0 .01 0M11 7h2v6l4 2-1 2-5-3Z',
  pads:'M1 4h7l6 8-6 8H1l6-8zm10 0h7l6 8-6 8h-7l6-8z',
  damageDealt:'M12 0 16 7 24 5 20 13 24 20 15 18 11 24 8 17 0 19 4 11 0 3 9 7Z',
  hits:'M14 1 3 14h7l-1 9 12-14h-8Z',
  blocks:'M12 1 22 5v6q-1 8-10 12Q3 19 2 11V5Zm0 4v14q6-4 6-9V8Z',
  kos:'m12 1 3 7 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1Z',
  rams:'M0 3h7l7 9-7 9H0l7-9Zm10 0h7l7 9-7 9h-7l7-9Z',
  goals:'M12 1a11 11 0 1 0 .01 0Zm0 4 7 5-3 8H8l-3-8Z',
  saves:'M1 5h4v8h14V5h4v15H1Zm6 1a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z',
  deliveries:'M8 0h8v3h4v20H4V3h4Zm4 5-5 10h4l-1 5 7-10h-5Z',
  steals:'M0 5q12 5 24 0l-2 12-5 3-5-4-5 4-5-3Zm4 5 1 4 5 1-1-3Zm16 0-5 2-1 3 5-1Z',
  bestTrain:'M0 5h6l2-4h9l2 4h5l-3 12H3Zm4 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
};
function statsBoard(){
  const columns=[['hits','Hits'],['blocks','Blocks'],['rams','Rams']];
  if(mode===1)columns.push(['saves','Saves']);
  if(mode===2||mode===TRAIN)columns.push(['steals','Steals']);
  if(mode===TRAIN)columns.push(['deliveries','Wagons'],['bestTrain','Longest']);
  if(mode===DERBY){
    columns.splice(2,1,['damageDealt','DMG dealt'],['damageTaken','DMG taken'],game.survival?['kos','KOs']:['deaths','Lives lost']);
  }
  if(game.track)columns.splice(2,1,['pads','Pads'],['best','Best lap'],['raceTime','Time']);
  if(game.track?.drop)columns.splice(1,1,['falls','Falls']);
  const last=['KOs','Goals','Cells','Points',game.survival?'HP':'KOs','Place'][mode];
  const board=game.standings();
  const sides=game.teamPlay?'<div class="sides">'+board.map(s=>`<div style="--c:${s.color}">${s.name} <span>${teamList(s.i)}</span><b>${s.points}</b></div>`).join('')+'</div>':'';
  const order=game.teamPlay?board.flatMap(s=>game.bots.filter(b=>b.i%2===s.i).map(b=>({i:b.i,points:b.stats.goals}))):board;
  const rows=order.map(({i,points})=>{
    const b=game.bots[i],[name,color]=pilots[i];
    const value=key=>key==='best'?b.bestLap?b.bestLap.toFixed(2)+'s':'—':
      key==='raceTime'?b.finish?b.finish.toFixed(2)+'s':lapText(b):b.stats[key];
    const gear=parts[2][b.tool][0]+' + '+parts[3][b.gadget][0];
    return `<tr class="rank" style="--c:${color};--edge:${game.teamPlay?game.colors[i%2]:color}">
      <th scope="row"><div><span class="number">P${i+1}</span><canvas data-i="${i}" width="144" height="106" aria-hidden="true"></canvas>
      <div><span class="name">${name}</span>${owners[i]==='cpu'?'<em>CPU</em>':owners[i]===null?'<em>OFFLINE</em>':''}<small>${gear}</small></div></div></th>
      ${columns.map(([key])=>'<td>'+value(key)+'</td>').join('')}<td class="pts">${game.track?ordinal(b.place):points}</td></tr>`;
  }).join('');
  return sides+`<table class="stats" aria-label="Round statistics"><thead><tr><th>Robot</th>${columns.map(([,label])=>'<th>'+label+'</th>').join('')}<th>${last}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function awardBoard(){
  const list=game.awards();
  if(!list.length)return '';
  return '<h3 class="sectionTitle">Round awards<span class="line"></span></h3><div class="awards">'+list.map(({key,name,winners,label})=>{
    const medal=`<svg viewBox="0 0 48 60" aria-hidden="true">
      <path d="M10 29 3 56l11-4 6 8 6-26 5 25 6-8 9 4-8-28Z" fill="#ec573f"/>
      <path d="M12 31 7 50l6-2 4 4 5-18 10 17 3-4 6 2-6-19Z" fill="#ff9966"/>
      <path d="m24 1 17 7 6 16-6 16-17 7-17-7-6-16L7 8Z" fill="#ffb91d" stroke="#ffec93" stroke-width="2"/>
      <circle cx="24" cy="24" r="17" fill="#ffdf5f" stroke="#dc8314" stroke-width="2"/>
      <path transform="translate(12 12)" fill="#633617" fill-rule="evenodd" d="${medals[key]}"/></svg>`;
    const recipients=winners.map(i=>`<b style="--c:${pilots[i][1]}">P${i+1}${winners.length===1?' '+pilots[i][0]:''}</b>`).join(' ');
    return `<article class="award">${medal}<div><h3>${name}</h3><div>${recipients}</div><span>${label}</span></div></article>`;
  }).join('')+'</div>';
}
function pause(){
  if(view!=='play'||game.ended)return;
  const missing=owners.map((o,i)=>o===null?'P'+(i+1):'').filter(Boolean);
  if(missing.length){
    const wait=()=>toast('Press A on the missing controller to rejoin.');
    const substitute=()=>{
      owners=owners.map(o=>o===null?'cpu':o);disconnected.clear();ownersChanged();pause();
    };
    showDialog(game.track?raceName():modes[mode].arena,'Paused','<p>Waiting for '+missing.join(' and ')+'. Reconnect and press A to rejoin.</p>'+statsBoard(),
      [['Wait for pad',wait],['Use CPU instead',substitute],['Workshop',backToWorkshop]],wait);
    return;
  }
  showDialog(game.track?raceName():modes[mode].arena,'Paused','<p>'+hintForEvent()+'</p>'+statsBoard(),[['Resume',hideDialog],['Controls',help],['Restart',launch],['Workshop',backToWorkshop]],hideDialog);
}
function finish(){
  const table=game.standings(),tied=table[0].points===table[1].points;
  const draw=tied&&(mode!==DERBY||table[0].damage===table[1].damage&&table[0].fellAt===table[1].fellAt);
  const title=draw?'It’s a draw!':table[0].name+' wins!';
  const format=game.track?raceName()+' • '+race.laps+' laps':mode===DERBY?derbyTag():duel?'1v1':game.teamPlay?ballTag():count+' bots • Free-for-all';
  const outcome=game.track?(game.track.leader.finish?'Finish order':'Distance at time'):tied&&!draw?'Won on damage':'Final score';
  showDialog(modes[mode].name+' • '+format+' • '+outcome,title,statsBoard()+awardBoard(),[['Rematch',launch],['Next event',()=>{if(ready()){selectMode(mode+1);launch();}}],['Workshop',backToWorkshop]],backToWorkshop);
  sfx('goal');
}
function backToWorkshop(){
  hideDialog();view='workshop';display.clear();game=null;hud=[];
  disconnected.clear();
  match.hidden=true;workshop.hidden=false;
  builds.forEach((b,i)=>drawBuild(i,true));ownersChanged();
}
function ready(){
  if(!owners.includes(null))return true;
  const open=owners.filter(o=>o===null).length;
  const fill=owners.some(o=>typeof o==='number')?'RT':'C';
  toast(view==='workshop'?open+' open seat'+(open===1?'':'s')+'. A for pad • K for keyboard • '+fill+' to fill with CPUs':
    'Reconnect and press A or return to the workshop.');
  return false;
}
function launch(){
  if(!ready())return;
  hideDialog();view='play';
  workshop.hidden=true;match.hidden=false;$('#notice').hidden=true;
  if(sound&&audio?.ctx.state==='suspended')toast('Click inside the game to enable sound');
  game=new Game(mode,builds,Date.now(),!!freeBall[count],survival,derbyArena,race);countdown=3;finishDelay=.55;bannerKey='';
  match.classList.toggle('duel',duel);
  match.classList.toggle('derby',mode===DERBY);
  match.classList.toggle('race',mode===RACE);
  match.classList.toggle('crowd',count>=5);
  const order=builds.map((_,i)=>i);
  if(game.teamPlay)order.sort((a,b)=>a%2-b%2);
  const split=Math.ceil(count/2);
  $('#ticker').style.gridTemplateColumns=duel?'':`repeat(${split},minmax(0,1fr)) ${game.teamPlay?'1.18':'1'}fr repeat(${count-split},minmax(0,1fr))`;
  const lbl=['A','B','X'];
  const clockTitle=game.track?Bash.courses[game.track.course]:mode===DERBY?(survival?'Survival':'KO race'):modes[mode].name+(duel?' · 1v1':'');
  const clock='<div class="center"><small>'+clockTitle+'</small><div class="readout">'+(game.teamPlay?'<span id="blue"></span><span class="clock"></span><span id="pink"></span>':'<span class="clock"></span>')+'</div></div>';
  $('#ticker').innerHTML=order.map((i,j)=>`${j===split?clock:''}
    <div class="score" data-i="${i}" style="--c:${pilots[i][1]};--team:${game.teamPlay?game.colors[i%2]:pilots[i][1]}">
    <span class="number">P${i+1}</span><span class="name">${pilots[i][0]}</span><span class="pts"></span>
    ${mode===DERBY?`<div class="health"><progress aria-label="P${i+1} health" max="${MAX_HP}" value="${MAX_HP}"></progress><strong></strong></div>`:''}
    <div class="meters">${lbl.map(l=>'<span class="meter">'+l+'<i></i></span>').join('')}</div>
    </div>`).join('');
  hud=game.bots.map(b=>{
    const el=$('.score[data-i="'+b.i+'"]');
    return {el,points:el.querySelector('.pts'),meters:[...el.querySelectorAll('.meter i')],label:el.querySelector('.name'),bar:el.querySelector('progress'),hp:el.querySelector('strong')};
  });
  display.start(game,builds);updateHud();display.render(0);
}
function setBanner(id,html=''){
  if(id===bannerKey)return;
  bannerKey=id;banner.hidden=!id;banner.innerHTML=html;
}
function updateHud(){
  const m=modes[mode],t=Math.ceil(game.left);
  const clock=$('.clock');
  const reading=game.track&&t>10?game.time.toFixed(1)+'s':Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  if(game.track){
    const label=$('#ticker .center small'),title=t<=10?'Time left':Bash.courses[game.track.course];
    if(label.textContent!==title)label.textContent=title;
  }
  if(clock.textContent!==reading){clock.textContent=reading;clock.classList.toggle('low',t<=10);}
  if(game.teamPlay){
    ['#blue','#pink'].forEach((s,i)=>{
      if($(s).textContent!==String(game.teams[i]))$(s).textContent=game.teams[i];
    });
  }
  for(const b of game.bots){
    const h=hud[b.i];
    const text=game.track?ordinal(b.place):game.teamPlay?'':mode===1&&duel?String(game.teams[b.i]):mode===DERBY?b.score+' KO':String(b.score);
    if(h.points.textContent!==text)h.points.textContent=text;
    if(h.bar){
      const health=b.out&&!b.fall?(game.survival?'OUT':Math.ceil(b.out)+'s'):b.hp+' HP';
      if(h.hp.textContent!==health){
        h.hp.textContent=health;h.bar.value=b.hp;
        h.el.classList.toggle('low',b.hp<=30);
        h.el.classList.toggle('caution',b.hp>30&&b.hp<=55);
        h.el.classList.toggle('out',b.out>0&&!b.fall);
      }
    }
    const count=b.train?.length;
    const title=game.track?(b.finish?b.finish.toFixed(2)+'s':b.fall?'Drop!':b.wrong>.35?'Turn back':lapText(b)):count?count+(count===1?' wagon':' wagons'):b.out>0&&mode!==DERBY?'Back in '+Math.ceil(b.out):pilots[b.i][0];
    if(h.label.textContent!==title)h.label.textContent=title;
    const cd=[b.boost/2.25,b.toolCD/game.toolCooldown[b.tool],b.gadgetCD/Bash.gadgetCooldown[b.gadget]];
    h.meters.forEach((el,j)=>{
      const owner=owners[b.i];
      const label=(owner==='key2'?['J','K','L']:owner==='key'?(shared()?['SP','F','G']:['SP','J','K']):['A','B','X'])[j];
      if(el.previousSibling.nodeValue!==label)el.previousSibling.nodeValue=label;
      const percent=Math.round(100*(1-cd[j]))+'%';
      if(percent!==el.style.getPropertyValue('--n'))el.style.setProperty('--n',percent);
    });
  }
  const hint=mode===0?((Bash.gates(game.time)?'Side':'Top & bottom')+' gates open · Switch in '+Math.ceil(8-game.time%8)+'s'):mode===1?(duel?'P1 shoots right   /   P2 shoots left':game.freeBall?'Score in any rival goal · Last touch wins the point':hintForEvent()):mode===TRAIN?(t<=10?'Get to your depot! Only delivered wagons score.':'Bank at your depot · 1 point per wagon + 1 per set of 3'):'Carry up to 3 cells to your vault';
  const danger=game.doors.find(d=>d.warning||d.open);
  const rule=game.track?(game.track.leader?.finish?'P'+(game.track.leader.i+1)+' finished first · '+t+'s to cross the line':
    game.track.drop?'Yellow warns · Red drops · Dodge or jump the doors':
    game.track.eight?'Follow the arrows over and under · Teal pads boost':
    'Follow the arrows · Teal pads boost · Draft behind rivals for speed'):
    danger?(danger.x<0?'Left':'Right')+' trapdoor '+(danger.warning?'opening soon':'open')+' · Jump or steer clear!':
    mode===DERBY?(game.survival?game.bots.filter(b=>b.hp>0).length+' still standing · Most HP wins at time':'Most KOs wins · Damage breaks ties · Wall slams +5'):hint;
  if($('#rule').textContent!==rule)$('#rule').textContent=rule;
  if(countdown>0){
    const count=Math.ceil(countdown);
    if(count!==bannerKey)sfx('count');
    const controls=shared()?'<br>WASD + Space, F, G &nbsp; / &nbsp; Arrows + J, K, L':'';
    setBanner(count,'<small>'+m.name+(duel?' 1v1':'')+'</small>'+count+'<span>'+hintForEvent()+controls+'</span>');
  }else if(game.ended){
    if(finishDelay>.54)setBanner('');
    else setBanner('end',game.track?.leader.finish?'Finish!':game.survival&&game.left>0?'Last bot!':'Time!');
  }
  else if(game.freeze<=0){
    if(game.time<.62)setBanner('go',game.track?'Go!':'Bash!');
    else setBanner('');
  }
}
const dialogAction=key=>{
  if(key==='confirm')dialog.actions[choice][1]();
  else if(key==='back')dialog.cancel();
  else if(key==='next'||key==='prev'){
    focusChoice(choice+(key==='next'?1:-1));
    all('#choices button')[choice].focus({preventScroll:true});sfx('pick');
  }
};
window.addEventListener('pointerdown',()=>{tabNavigation=false;unlock();},{passive:true});
window.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
  const key=ev.code;
  if(key==='Tab')tabNavigation=true;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Escape','Space','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','KeyQ','KeyE','KeyX','KeyM','KeyF','KeyH','KeyY','Digit2','KeyG','KeyL','KeyT','KeyC','KeyR','KeyV'].includes(key))return;
  if(tabNavigation&&!dialog&&ev.target.matches('button:focus-visible')&&(key==='Enter'||key==='Space'))return;
  tabNavigation=false;
  ev.preventDefault();if(ev.repeat)return;
  unlock();keys.add(key);
  if(key==='KeyF'&&!(view==='play'&&shared())){full();return;}
  if(key==='KeyM'){toggleAudio();return;}
  if(dialog){
    dialogAction(({Enter:'confirm',Space:'confirm',Escape:'back',ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'prev',ArrowDown:'next'})[key]);return;
  }
  if(view==='workshop'){
    if(key==='KeyH')help();
    else if(key==='KeyY')setCount(count===6?2:count+1);
    else if(key==='KeyT')toggleTeams();
    else if(key==='KeyR')toggleArena();
    else if(key==='KeyV')setCourse(race.course+1);
    else if(key==='KeyC')toggleCPUs();
    else if(key==='Digit2')shareKeyboard();
    else if(shared()&&(key.startsWith('Arrow')||key==='KeyL'))menuInput(owners.indexOf('key2'),({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyL:'bolt'})[key]);
    else if(shared()&&['KeyW','KeyA','KeyS','KeyD'].includes(key))menuInput(owners.indexOf('key'),({KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'})[key]);
    else if(key==='KeyK')toggleKey();
    else menuInput(owners.includes('key')?owners.indexOf('key'):buildFocus,({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyX:'bolt',KeyQ:'prev',KeyE:'next',Enter:'start'})[key]);
  }else if(key==='Escape'||key==='Enter')pause();
  else if(shared()&&!countdown){
    const action=({Space:'boost',KeyF:'tool',KeyG:'gadget',KeyJ:'boost',KeyK:'tool',KeyL:'gadget'})[key];
    if(action)pending[owners.indexOf(['KeyJ','KeyK','KeyL'].includes(key)?'key2':'key')][action]=true;
  }else if(owners.includes('key')&&!countdown){
    const name=({Space:'boost',KeyJ:'tool',KeyK:'gadget'})[key];
    if(name)pending[owners.indexOf('key')][name]=true;
  }
});
window.addEventListener('keyup',ev=>keys.delete(ev.code));
let padIssue='';
function updatePadButton(){
  const button=$('#joinPads'),n=pads.size;
  const available=!padIssue&&openSeat()>=0&&[...pads.keys()].some(id=>!owners.includes(id));
  button.textContent=padIssue?'Pads unavailable':available?'Join pads ('+n+')':n?'Pads detected ('+n+')':'Check pads (0)';
  button.classList.toggle('available',available);
  button.title=available?'Seat detected controllers in order, up to the selected size':'Check which controllers this window can see';
}
function joinDetectedPads(){
  if(view!=='workshop'||dialog)return;
  poll();
  if(padIssue){toast(padIssue);return;}
  if(!pads.size){toast('No pads detected. Click inside the game and press A or Start on each pad. If the count stays at 0, try Chrome or Edge.');return;}
  const before=owners.filter(o=>typeof o==='number').length;
  for(const id of [...pads.keys()].sort((a,b)=>a-b)){
    if(openSeat()<0)break;
    if(!owners.includes(id)&&pads.get(id).missingSince===undefined)join(id);
  }
  const added=owners.filter(o=>typeof o==='number').length-before;
  toast(added?added+' controller'+(added===1?'':'s')+' joined':owners.includes(null)?'All detected pads have joined. Press A on the next pad.':'All seats are taken.');
}
function forgetPad(id){
  if(!pads.delete(id))return;
  leave(id,true);
  updatePadButton();
}
function padInput(pad,switched=false){
  const idx=pad.index;
  const prev=pads.get(idx)||{buttons:[],axes:[0,0]};
  const x=pad.axes?.[0]||0,z=pad.axes?.[1]||0;
  const buttons=Array.from(pad.buttons||[],btn=>typeof btn==='number'?btn>.55:!!btn?.pressed||btn?.value>.55);
  // Standard mapping is positional (bottom, right, left, top). On a Switch
  // Pro these positions are B, A, Y, X. Keep the game's printed labels.
  const pro=/Nintendo Switch|Switch Pro|Pro Controller|057e.*2009/i.test(pad.id||'');
  if(pro&&pad.mapping==='standard'){
    [buttons[0],buttons[1]]=[buttons[1],buttons[0]];
    [buttons[2],buttons[3]]=[buttons[3],buttons[2]];
  }
  const hit=n=>buttons[n]&&!prev.buttons[n];
  const left=hit(14)||x<-.63&&prev.axes[0]>=-.63;
  const right=hit(15)||x>.63&&prev.axes[0]<=.63;
  const up=hit(12)||z<-.63&&prev.axes[1]>=-.63;
  const down=hit(13)||z>.63&&prev.axes[1]<=.63;
  const fresh=!pads.has(idx);
  pads.set(idx,{buttons,axes:[x,z]});
  if(fresh)updatePadButton();
  if(buttons.some((v,j)=>v&&!prev.buttons[j]))unlock();
  const i=owners.indexOf(idx);
  if(i===-1){
    if(hit(0)||hit(9)||(pro&&hit(1))||(pad.mapping===''&&(hit(1)||hit(2)||hit(3))))join(idx);
    return;
  }
  if(dialog){
    dialogAction(hit(0)||hit(9)?'confirm':hit(1)?'back':up||left?'prev':down||right?'next':'');return;
  }
  if(view==='workshop'){
    if(hit(1)){leave(idx);return;}
    if(hit(8)){help();return;}
    if(hit(3)&&!switched&&idx===owners.find(o=>typeof o==='number')){setCount(count===6?2:count+1);return true;}
    if(hit(6)&&!switched){toggleTeams();return true;}
    if(hit(10)&&!switched&&mode===RACE){setCourse(race.course+1);return true;}
    if(hit(11)&&!switched&&(mode===DERBY||mode===RACE)){toggleArena();return true;}
    if(hit(7)&&!switched){toggleCPUs();return true;}
    menuInput(i,hit(9)?'start':hit(2)?'bolt':hit(4)?'prev':hit(5)?'next':up?'up':down?'down':left?'left':right?'right':'');
  }else{
    if(hit(9)){pause();return;}
    if(!countdown){
      if(hit(0))pending[i].boost=true;
      if(hit(1))pending[i].tool=true;
      if(hit(2))pending[i].gadget=true;
    }
  }
}
function poll(){
  let list;
  const oldIssue=padIssue;
  try{
    list=navigator.getGamepads?.();
    padIssue=list?'':'This window has no gamepad support. Open Bot Bash in desktop Chrome or Edge.';
  }catch{
    padIssue='This window blocked gamepad access. Open Bot Bash in desktop Chrome or Edge.';
  }
  if(oldIssue!==padIssue)updatePadButton();
  const seen=new Set();
  let switched=false;
  for(const pad of list||[]){
    if(!pad)continue;
    if(pad.connected===false){forgetPad(pad.index);continue;}
    seen.add(pad.index);
    if(padInput(pad,switched))switched=true;
  }
  // A single empty browser sample (e.g. on a focus change) is not an unplug.
  // Stop motion immediately and keep the seat briefly for the next sample.
  for(const [id,pad] of pads){
    if(seen.has(id))continue;
    pad.missingSince??=performance.now();
    if(padIssue||performance.now()-pad.missingSince>250)forgetPad(id);
  }
}
// A first press can be present on the connection event but gone by the next
// animation frame. Use the same edge state for both paths to avoid double joins.
window.addEventListener('gamepadconnected',e=>{
  if(e.gamepad&&e.gamepad.connected!==false)padInput(e.gamepad);
});
window.addEventListener('gamepaddisconnected',e=>forgetPad(e.gamepad.index));
function readInputs(){
  const held=(...codes)=>Number(codes.some(c=>keys.has(c)));
  const inputs=owners.map((owner,i)=>{
    if(owner==='cpu')return Bash.CPU;
    if(owner===null)return {};
    let x=0,z=0;
    if(shared()&&typeof owner==='string'){
      x=owner==='key'?held('KeyD')-held('KeyA'):held('ArrowRight')-held('ArrowLeft');
      z=owner==='key'?held('KeyS')-held('KeyW'):held('ArrowDown')-held('ArrowUp');
    }else if(owner==='key'){
      x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
      z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    }else{
      const pad=pads.get(owner);
      if(!pad||pad.missingSince!==undefined)return {};
      [x,z]=pad.axes;
      const l=Math.hypot(x,z),n=l<.21?0:Math.min(1,(l-.21)/.71)/l;
      x=x*n||Number(!!pad.buttons[15])-Number(!!pad.buttons[14]);
      z=z*n||Number(!!pad.buttons[13])-Number(!!pad.buttons[12]);
    }
    return {x,z,...pending[i]};
  });
  pending=edges();
  return inputs;
}
function blur(){
  boardClear();
  if(view==='play'&&!dialog)pause();
}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();});
window.addEventListener('resize',()=>display.resize());
let previous=performance.now();
function frame(now){
  const dt=Math.min(.12,Math.max(0,(now-previous)/1000));previous=now;
  poll();
  if(view==='play'&&!dialog){
    if(countdown>0){countdown=Math.max(0,countdown-dt);if(!countdown)sfx('go');}
    else if(!game.ended){
      remaining+=dt;
      while(remaining>=STEP&&!game.ended){
        game.step(readInputs());
        for(const e of game.events){
          display.event(e);sfx(e.type,e);
          if(e.type==='wreck'||e.type==='out')finishDelay=1.65;
          if(e.type==='goal')setBanner('goal',game.freeBall?e.label:'<small>'+e.label+'</small>'+game.teams.join(' – '));
        }
        game.events.length=0;
        if(!game.ended)finishDelay=Math.max(.55,finishDelay-STEP);
        remaining-=STEP;
      }
    }else if((finishDelay-=dt)<=0)finish();
    display.render(dt);updateHud();
  }
  requestAnimationFrame(frame);
}
garage();
requestAnimationFrame(frame);
return {get game(){return game;},get owners(){return owners.slice();},get builds(){return builds;},get mode(){return mode;},get countdown(){return countdown;}};
})();
