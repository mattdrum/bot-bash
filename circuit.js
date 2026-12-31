'use strict';
// Track markings and guardrails follow the very same centreline as the tyres.
const raceCircuit=(()=>{
const T=THREE,{Batch}=Models,tau=Math.PI*2;
function surface(game){
  const {x:X,z:Z}=game.field,{track}=game,W=track.width,L=track.length;
  const cv=document.createElement('canvas');
  cv.width=3072;cv.height=Math.round(cv.width*Z/X);
  const c=cv.getContext('2d'),px=cv.width/(2*X);
  c.scale(px,px);c.translate(X,Z);
  function box(x,z,w,h,col){c.fillStyle=col;c.fillRect(x-w/2,z-h/2,w,h);}
  function line(pts,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(const [x,z] of pts)c.lineTo(x,z);
    c.stroke();
  }
  function ribbon(offset,color,width,dashes=[]){
    c.setLineDash(dashes);
    const points=track.pts.map(p=>track.at(p.s,offset));
    c.beginPath();
    for(const p of points)c.lineTo(p.x,p.z);
    c.closePath();c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.stroke();
    c.setLineDash([]);
  }
  function place(s,offset,draw){
    const p=track.at(s,offset);
    c.save();c.translate(p.x,p.z);c.rotate(Math.atan2(p.tz,p.tx));draw();c.restore();
  }
  function arrow(x,h,color,width){
    line([[x-.46*h,-h],[x+.21*h,0],[x-.46*h,h]],color,width);
  }
  const bg=c.createLinearGradient(-X,-Z,X,Z);
  bg.addColorStop(0,'#123858');bg.addColorStop(.54,'#19263f');bg.addColorStop(1,'#45305a');
  box(0,0,2*X,2*Z,bg);
  for(let j=-60;j<60;j+=1.12)line([[j-8,Z],[j+9,-Z]],'#0b102344',.47);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      c.save();c.scale(side,end);
      for(let j=0;j<5;j++)line([[X-10+j*1.15,Z],[X,Z-10+j*1.15]],j===1?'#318ba2':'#55688a',.18);
      c.restore();
    }
  }
  ribbon(0,'#090f24',W*2+2.75);
  ribbon(0,'#385b78',W*2+1.94);
  ribbon(0,'#0e172c',W*2+1.44);
  ribbon(0,'#343d56',W*2);
  // Rubber laid down along the two racing lines.
  for(const side of [-1,1]){
    ribbon(side*W,'#10172c',.98);
    ribbon(side*(W-.39),'#f6f0ec',.58);
    ribbon(side*(W-.39),'#f04c57',.59,[1.27,1.27]);
    ribbon(side*(W-.82),'#f8f5e7',.088);
    ribbon(side*(W-.98),'#181e37',.12);
    ribbon(side*2,'#202b43',.84);
    ribbon(side*1.49,'#49526a',.09);
    ribbon(side*2.38,'#354159',.32);
    ribbon(side*3.36,'#78859e',.09,[.84,1.55]);
  }
  ribbon(0,'#c2d7ec6b',.102,[1.14,1.5]);
  let v=391;
  const random=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);
  for(let j=0;j<25500;j++)box((random()-.5)*X*2,(random()-.5)*Z*2,.04+random()*.094,.027,j%2?'#03051a37':'#b6d2e42a');
  // The start stripe, starting boxes and chevrons are readable in either direction.
  for(let k=-6;k<6;k++)for(let row=-1;row<=1;row++)
    box(row*.64,track.at(0).z+(k+.5)*.64,.655,.65,(k+row)%2?'#fafbff':'#111526');
  for(const b of game.bots){
    place(b.road.s,b.road.offset,()=>{
      line([[-.27,-1.19],[1.34,-1.19],[1.34,1.19],[-.27,1.19]],'#daeaff70',.11);
      box(-1.1,0,.18,2.24,Bash.pilots[b.i][1]);
    });
  }
  for(const f of [.047,.18,.26,.353,.46,.503,.624,.68,.763,.851,.941]){
    place(f*L,0,()=>{
      for(const x of [-.55,.55]){
        arrow(x,1.31,'#202c46',.67);
        arrow(x,1.31,'#e5f3ffb8',.37);
      }
    });
  }
  for(const {s,offset,w,d} of track.pads)place(s,offset,()=>{
    c.shadowColor='#00ffe8';c.shadowBlur=20;
    box(0,0,d+.21,w+.2,'#27fce0');c.shadowBlur=0;
    box(0,0,d,w,'#0a3449');
    for(const t of [-1,1])box(0,t*w*.43,d,.11,'#29e4ca');
    for(const x of [-.92,0,.92])arrow(x,1.07,x===.92?'#d3ffea':'#23ffcc',.55);
  });
  for(const {s,offset,w,d} of track.strips)place(s,offset,()=>{
    box(0,0,d+.27,w,'#15192b');
    for(const x of [-.83,-.28,.28,.83]){
      box(x,0,.3,w,'#f4723e');
      box(x-.066,0,.125,w,'#ffd06c');
    }
  });
  place(track.slider.s,0,()=>{
    box(0,0,1.05,2*W,'#0c172d');box(0,0,.71,2*W,'#606b80');
    box(0,0,.37,2*W,'#0a1120');
    for(const side of [-1,1])for(let i=-7;i<=7;i++)box(side*.72,i*.52,.22,.28,'#fcb64d');
  });
  // Pit lane, timing tower apron and angled garage markings.
  for(let i=0;i<game.bots.length;i++){
    const x=(i-(game.bots.length-1)/2)*3.06;
    box(x,2.98,2.86,2.8,'#0d192e');
    line([[x-1.32,3.84],[x-1.32,1.71],[x+1.32,1.71],[x+1.32,3.84]],'#71829b',.087);
    box(x,4.21,2.62,.13,'#ffb843');
    c.font='italic 900 1.19px Barlow, Arial';c.fillStyle='#61748e';c.textAlign='center';c.fillText(i+1,x,3.43);
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    line([[9.6,2.35],[12.2,2.35],[14.23,.32],[17,.32]],'#9fbbdc66',.12);
    for(let k=0;k<4;k++)line([[10+k*.81,.92],[11.36+k*.81,-.44]],'#4b6586',.43);
    c.restore();
  }
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const road=new T.Mesh(new T.PlaneGeometry(X*2,Z*2),new T.MeshBasicMaterial({map:tex}));
  road.rotation.x=-Math.PI/2;
  return road;
}
return function buildCircuit(game){
  const root=new T.Group(),body=new Batch(),trim=new Batch();
  const {track,field:{x:X,z:Z}}=game;
  root.add(surface(game));
  body.hull(0x060d1f,0,-.65,0,2*X+.35,1.05,2*Z+.35,.38);
  body.hull(0x465972,0,-.21,0,2*X+.45,.26,2*Z+.45,.31);
  for(const side of [-1,1]){
    const n=96;
    const point=i=>track.at(i/n*track.length,side*(track.width+.24));
    for(let i=0;i<n;i++){
      const a=point(i),b=point(i+1),angle=-Math.atan2(b.z-a.z,b.x-a.x);
      const w=Math.hypot(b.z-a.z,b.x-a.x),x=(a.x+b.x)/2,z=(a.z+b.z)/2;
      body.box(0x121b32,x,.23,z,w+.09,.5,.49,0,angle);
      body.box(0x536080,x,.5,z,w-.008,.14,.45,0,angle);
      trim.box(i%4?0x64cbef:0xe4faff,x,.59,z,w*.84,.05,.115,0,angle);
    }
    // Floodlight banks, away from the sight lines on the bends.
    for(const end of [-1,1]){
      const x=(X-2.2)*side,z=(Z-1.8)*end,ang=-side*end*.77;
      body.box(0x101a30,x,.45,z,3.85,.92,1.18,0,ang);
      for(let k=-2;k<=2;k++){
        trim.box(k===0?0x91f6ff:0xdfedff,x+k*.72*Math.cos(ang),.95,z-k*.72*Math.sin(ang),.53,.09,.83,0,ang);
      }
    }
    for(let j=0;j<3;j++){
      const x=side*(16.3+j*1.27),z=-1.8+j*.85;
      body.drum(0x0a1023,x,.38,z,.73,.78);
      body.drum(0x526586,x,.81,z,.58,.1);
      body.drum(0x152138,x,.88,z,.37,.11);
    }
  }
  // Low timing tower behind the six places on the podium.
  body.hull(0x0d1427,0,.14,.21,16.72,.33,2.5,.32);
  body.hull(0x354969,0,.35,.21,16.25,.16,2.33,.27);
  body.hull(0x0b1222,0,.46,.21,15.96,.11,2.08,.23);
  for(const s of [-1,1])for(let j=0;j<3;j++)
    trim.box(j===2?0x138a9e:0x53ffe2,s*(7.34-j*.56),.56,.21,.32,.06,1.48,0,0,s*-.08);
  root.add(body.mesh(),trim.mesh(true));
  for(const o of track.obstacles){
    const b=new Batch(),light=new Batch();
    b.drum(0x0b1325,0,.05,0,o.r+.24,.105,28);
    for(let j=0;j<3;j++)b.drum(j===1?0xd63224:0x15192a,0,.25+j*.34,0,o.r,.312,24);
    light.drum(0xff7238,0,1.136,0,o.r*.985,.12,24);
    b.drum(0x211d32,0,1.22,0,.93,.09);
    light.drum(o.moving?0xffce42:0xf65c32,0,1.295,0,.63,.09);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      light.box(0xffeaa9,1.15*Math.sin(a),1.21,1.15*Math.cos(a),.19,.041,.38,0,a);
    }
    const model=new T.Group();
    model.add(b.mesh(),light.mesh(true));model.position.set(o.x,0,o.z);root.add(model);
    if(o.moving)root.userData.update=()=>{model.position.set(o.x,0,o.z);model.rotation.y=game.time*2;};
  }
  return root;
};
})();
