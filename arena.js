'use strict';
const Arena=(()=>{
const T=THREE,{X,Z,GOAL,TRAIN,DERBY,MAX_HP,DEPOT_RADIUS,pilots,gates}=Bash;
const {Batch,lights,robot,dispose}=Models;
const tau=Math.PI*2;
const rollAxis=new T.Vector3(0,0,1);
const inclineAxis=new T.Vector3();
const fieldWidth=30,fieldDepth=18;
function floor(game,side){
  const {mode,vaults,colors}=game;
  const cv=document.createElement('canvas'),px=64;
  cv.width=fieldWidth*px;cv.height=fieldDepth*px;
  const ctx=cv.getContext('2d');
  ctx.scale(px,px);ctx.translate(X,Z);
  function rect(x,z,w,d,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,z-d/2,w,d);}
  function line(points,c,w=.05,fill=false){
    ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
    if(fill){ctx.fillStyle=c;ctx.fill();}else{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  }
  function circle(x,z,r,c,w,fill=false){
    ctx.beginPath();ctx.arc(x,z,r,0,tau);ctx.lineWidth=w;ctx.strokeStyle=c;
    if(fill){ctx.fillStyle=c;ctx.fill();}else ctx.stroke();
  }
  function label(s,x,z,size,c){
    ctx.fillStyle=c;ctx.font='italic 900 '+size+'px Barlow, Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,z);
  }
  const bg=ctx.createRadialGradient(0,0,1,0,0,19);
  bg.addColorStop(0,['#465878','#244b70','#4a5563','#34515c','#536077'][mode]);
  bg.addColorStop(1,['#202c47','#122343','#20293d','#142334','#22263a'][mode]);
  rect(0,0,30,18,bg);
  for(let x=-X;x<X;x+=3)for(let z=-Z;z<Z;z+=3){
    rect(x+1.5,z+1.5,2.965,2.965,((x+z)/3)%2?'#080d1b17':'#090e2010');
    if(mode!==1){
      line([[x+.05,z+2.95],[x+.05,z+.05],[x+2.95,z+.05]],'#c3d4ef19',.027);
      for(const xx of [.14,2.86])for(const zz of [.14,2.86])circle(x+xx,z+zz,.042,'#0913267a',0,true);
    }
  }
  const pale='#dae9ff4f';
  const white='#dcf4ff9c';
  if(mode===DERBY){
    // A sealed steel floor with a painted impact strip around the perimeter.
    for(const s of [-1,1]){
      for(const turn of [false,true]){
        ctx.save();
        if(turn)ctx.rotate(Math.PI/2);
        ctx.scale(1,s);
        const edge=turn?X:Z,end=turn?Z:X;
        rect(0,edge-.39,2*end,.78,'#131929');
        for(let i=-end+.64;i<end-.26;i+=1.15){
          line([[i-.29,edge-.7],[i+.29,edge-.08]],'#f4ad39',.37);
        }
        rect(0,edge-.83,2*end,.082,'#f79439');
        rect(0,edge-1.03,2*end,.043,'#ffad4569');
        ctx.restore();
      }
      for(const z of [-1,1]){
        ctx.save();ctx.scale(s,z);
        line([[6.3,7.6],[10.9,7.6],[13.61,4.9],[13.61,1.6]],pale,.15);
        for(let j=0;j<5;j++)line([[10.18+j*.58,7.26],[10.95+j*.58,6.49]],'#ffc07552',.22);
        ctx.restore();
      }
      if(game.bridge)continue;
      for(let j=0;j<3;j++){
        const x=s*(9.6-j*.86);
        line([[x,1.42],[x-s*1.08,0],[x,-1.42]],'#ffc4744d',.4);
      }
    }
    if(game.bridge){
      rect(0,0,7.3,15.8,'#12294098');
      rect(0,0,7.3,5.1,'#06132160');
      for(const s of [-1,1]){
        rect(s*3.36,0,.11,15.8,'#62ddff');
        rect(s*3.14,0,.045,15.8,'#38d2ff8c');
        for(let j=0;j<8;j++)rect(s*2.84,(j-3.5)*1.89,.08,1.02,'#75d3ff70');
        for(const t of [-1,1]){
          rect(s*11.87,t*2.48,4.34,.09,'#ffd36a');
          rect(s*11.85,t*2.29,4.3,.04,'#ffd36a91');
        }
        for(let j=0;j<2;j++){
          const z=s*(6.66-j*.82);
          line([[-1.09,z],[0,z-s*.54],[1.09,z]],'#62dbffbb',.32);
        }
        line([[s*12.87,-1.02],[s*12.29,0],[s*12.87,1.02]],'#ffbb4fbd',.35);
        for(let j=0;j<9;j++)rect(s*10.08,(j-4)*.5,.13,.26,'#ffe5a3');
      }
    }else{
      circle(0,0,4.62,'#1e213c59',0,true);
      circle(0,0,4.66,pale,.09);
      ctx.setLineDash([.68,.43]);circle(0,0,4.27,'#ffb44b94',.29);ctx.setLineDash([]);
      circle(0,0,3.88,pale,.05);
      ctx.save();ctx.rotate(-.12);
      line([[-.3,-3],[1.36,-3],[.18,-.59],[1.96,-.59],[-1.22,3.14],[-.45,.54],[-2,.54]],'#f8994b4a',.04,true);
      label('DERBY',0,.03,1.75,'#f6ebdd78');
      ctx.restore();
    }
  }else if(mode===0){
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        ctx.save();ctx.scale(s,t);
        line([[6.9,8.32],[12.84,8.32],[14.32,6.84],[14.32,4.93]],pale,.09);
        line([[8.9,7.93],[12.58,7.93],[13.93,6.58],[13.93,5.1]],pale,.028);
        for(let k=0;k<3;k++)line([[12.5-k*.55,7.7],[13.68-k*.55,6.5]],'#fed14394',.26);
        ctx.restore();
      }
      ctx.save();
      if(side)ctx.rotate(Math.PI/2);
      ctx.scale(1,s);
      const z=side?15:9,w=side?4.35:6;
      rect(0,z-.87,w*2,1.74,'#fa334932');
      rect(0,z-.16,w*2,.32,'#ff563d');
      for(let i=-w+1;i<w;i+=2)line([[i-.66,z-1.24],[i,z-.61],[i+.66,z-1.24]],'#ffad61',.24);
      ctx.restore();
    }
    circle(0,0,3.97,pale,.074);
    circle(0,0,3.69,pale,.03);
    for(let i=0;i<40;i++){
      ctx.rotate(tau/40);rect(0,4.23,.088,i%5?.18:.42,pale);
    }
    label('BASH',0,-.76,2.07,'#c4d6f833');label('BOWL',0,.83,2.07,'#c4d6f833');
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)line([[s*(7+j*.88),-1.32],[s*(8.12+j*.88),0],[s*(7+j*.88),1.32]],'#dae9ff27',.37);
    }
  }else if(game.freeBall){
    circle(0,0,3.54,white,.09);circle(0,0,.26,white,.1,true);
    circle(0,0,3.18,pale,.05);
    for(const goal of game.goals){
      const {i,x,z,axis,edge,half}=goal,s=Math.sign(edge),c=pilots[i][1];
      ctx.save();ctx.translate(x,z);
      if(axis==='z')ctx.rotate(Math.PI/2);
      ctx.scale(-s,1);
      rect(1.5,0,3,2*half,c+'32');rect(.22,0,.44,2*half,c);
      line([[0,-half],[3,-half],[3,half],[0,half]],c,.11);
      ctx.restore();
      label('P'+(i+1),x-(axis==='x'?1.68*s:0),z-(axis==='z'?1.68*s:0),1.21,c);
    }
  }else if(mode===1){
    for(const s of [-1,1]){
      const c=colors[s<0?0:1];
      for(let k=0;k<5;k++)rect(s*(k*3+1.5),0,3,18,c+(k%2?'20':'13'));
      rect(s*13.44,0,3.12,10,c+'33');
      line([[s*15,-5],[s*11.86,-5],[s*11.86,5],[s*15,5]],white,.085);
      rect(s*14.74,0,.52,GOAL*2,c);
      rect(0,s*8.41,29,.092,white);
      for(let k=0;k<3;k++)line([[s*(6.66+k*.86),-1.4],[s*(5.53+k*.86),0],[s*(6.66+k*.86),1.4]],c+'65',.41);
      circle(s*9.6,0,.18,white,.1,true);
    }
    rect(0,0,.083,16.83,white);circle(0,0,3.54,white,.09);
    circle(0,0,.26,white,.1,true);
  }else if(mode===TRAIN){
    // Painted double track, with sleepers following the curves into the sidings.
    const route=(offset,color,width)=>{
      ctx.beginPath();ctx.roundRect(-12-offset,-6-offset,24+offset*2,12+offset*2,3+offset);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    };
    route(0,'#101f309c',1.21);
    ctx.setLineDash([.15,.34]);route(0,'#ad9b794f',1.1);ctx.setLineDash([]);
    for(const s of [-1,1]){
      route(s*.37,'#091824',.115);route(s*.37,'#94a7b4',.048);
      for(const t of [-1,1]){
        ctx.save();ctx.scale(s,t);
        line([[9.7,5.1],[7.3,2.7],[4.6,2.7]],'#ffcf5148',.064);
        for(let k=0;k<3;k++){
          const d=k*.48;
        if(!game.duel)line([[7.24+d,3.96+d],[8.16+d,3.96+d],[8.16+d,3.04+d]],'#ffdb6e61',.13);
        }
        ctx.restore();
      }
    }
    circle(0,0,3.46,'#182e3f69',0,true);circle(0,0,3.46,pale,.07);
    ctx.setLineDash([.09,.13]);circle(0,0,3.19,'#ffd77862',.15);ctx.setLineDash([]);
    label('GOLD',0,-.79,1.34,'#ffecac53');label('RUSH',0,.55,1.34,'#ffecac53');
    label('J U N C T I O N',0,1.61,.42,pale);
    vaults.forEach(([x,z],i)=>{
      const c=pilots[i][1];
      circle(x,z,DEPOT_RADIUS+.22,'#101c30',0,true);
      circle(x,z,DEPOT_RADIUS,c+'3d',0,true);
      circle(x,z,DEPOT_RADIUS,c,.17);
      ctx.setLineDash([.33,.11]);circle(x,z,DEPOT_RADIUS-.25,c+'9c',.09);ctx.setLineDash([]);
      label('P'+(i+1),x,z-.3,1.53,c);
      label('DEPOT',x,z+.79,.59,c);
    });
  }else{
    for(const s of [-1,1]){
      rect(5*s,0,2.94,14,'#142032');rect(5*s,0,2.63,13.8,'#2c3546');
      for(let k=0;k<18;k++)rect(5*s,-6.8+k*.8,2.6,.046,'#0f1626');
      for(const t of [-1,1]){
        rect(5*s+t*1.4,0,.083,13.84,'#8495a8');
        for(let k=0;k<6;k++)rect(5*s+t*1.403,-6+k*2.3,.109,.3,'#ffbd3e');
      }
    }
    vaults.forEach(([x,z],i)=>{
      const c=pilots[i][1];
      circle(x,z,2.36,'#0f1b2d',1,true);circle(x,z,2.21,c+'3d',1,true);
      circle(x,z,2.24,c,.133);circle(x,z,1.89,c+'77',.07);
      label('P'+(i+1),x,z-.23,1.42,c);
      label('VAULT',x,z+.79,.57,c);
    });
    circle(0,0,2.4,pale,.06);circle(0,0,2.19,pale,.04);
    label('SCRAP',0,-.48,1.06,pale);label('HEIST',0,.51,1.06,pale);
  }
  if(game.duel&&(mode===2||mode===TRAIN)){
    for(const s of [-1,1]){
      const c=pilots[s<0?0:1][1];
      for(let k=0;k<3;k++){
        const x=s*(7.04+k*.79);
        line([[x-s*.54,-.86],[x,0],[x-s*.54,.86]],c+'91',.22);
      }
      for(const z of [-1,1]){
        rect(13.95*s,5.76*z,.13,5,c+'99');
        for(let k=0;k<5;k++)rect(13.54*s,(4.3+k*.73)*z,.4,.14,c+'75');
      }
    }
  }
  const texture=new T.CanvasTexture(cv);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const board=new T.Mesh(new T.PlaneGeometry(30,18),new T.MeshBasicMaterial({map:texture}));
  board.rotation.x=-Math.PI/2;
  return board;
}
function rink(game,side){
  const {mode,colors,duel}=game;
  const g=new T.Group(),box=new Batch(),led=new Batch();
  g.add(floor(game,side));
  box.hull(0x0f182b,0,-.48,0,30.48,.79,18.48,.36,.043);
  box.hull(0x354058,0,-.185,0,30.68,.224,18.68,.331,.027);
  function rail(x,z,n,gap,edge,s){
    const vert=!!x;
    const part=(batch,c,u,y,v,w,h,d)=>batch.box(c,vert?x+v*s:u,y,vert?u:z+v*s,vert?d:w,h,vert?w:d);
    const openings=game.freeBall?game.goals.filter(g=>g.axis===(vert?'x':'z')&&g.edge===(x||z)).sort((a,b)=>a.mid-b.mid):
      gap?[{mid:0,half:gap}]:[];
    const spans=[];
    let cursor=-n;
    for(const {mid,half} of openings){spans.push([cursor,mid-half]);cursor=mid+half;}
    spans.push([cursor,n]);
    if(game.freeBall)edge=0x809acc;
    for(const [a,b] of spans){
      const count=Math.ceil((b-a)/2.66),w=(b-a)/count;
      for(let k=0;k<count;k++){
        const m=a+w*(k+.5);
        part(box,0x172335,m,.214,.171,w-.019,.53,.48);
        part(box,0x4d607d,m,.49,.16,w-.08,.11,.411);
        part(led,edge,m,.54,.007,w-.132,.085,.107);
        part(box,0x283547,m,.577,.249,w*.53,.071,.12);
        part(box,0x8395ac,m-w*.426,.559,.191,.1,.091,.28);
      }
    }
    for(const {mid,half,i} of openings){
      const hue=game.freeBall?pilots[i][1]:mode===1?edge:'#ff563d';
      for(const t of [-1,1]){
        part(box,0x152137,mid+t*half,.457,.13,.41,1,.52);
        part(led,hue,mid+t*half,.962,.13,.374,.09,.49);
        part(led,hue,mid+t*half,.533,-.129,.162,.69,.067);
        if(mode===1)part(led,hue,mid+t*half,.32,.7,.118,.067,1.35);
      }
      if(mode===1){
        part(led,hue,mid,.32,1.31,2*half,.072,.078);
        for(let p=-half+.33;p<half;p+=.36)part(box,0x66768c,mid+p,.119,.69,.022,.024,1.11);
      }else{
        for(let p=-gap+.34;p<gap;p+=.77)part(led,hue,p,-.332,.315,.46,.105,.087);
      }
    }
  }
  for(const s of [-1,1]){
    const edge=mode===DERBY?0xff743c:mode===TRAIN?0xffd56a:mode===2?0xffb230:0x78dcff;
    rail(0,s*Z,X,mode===0&&side===0?6:0,edge,s);
    rail(s*X,0,Z,mode===0&&side===1?4.35:mode===1?GOAL:0,mode===1||duel&&(mode===2||mode===TRAIN)?colors[s<0?0:1]:edge,s);
    for(const t of [-1,1]){
      box.hull(0x18253b,X*s,.334,Z*t,1.08,.94,1.08,.19);
      box.hull(0x586b87,X*s,.831,Z*t,.97,.12,.97,.18);
      const corner=game.vaults.findIndex(([x,z])=>s*x>0&&(duel||t*z>0));
      led.box(mode===DERBY?0xffcc45:mode>=2&&corner>=0?pilots[corner][1]:0xf5fbff,X*s,.903,Z*t,.607,.074,.607);
    }
  }
  g.add(box.mesh(),led.mesh(true));
  return g;
}
function shadow(size){
  const q=document.createElement('canvas');q.width=q.height=64;
  const c=q.getContext('2d'),grad=c.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#020714c9');grad.addColorStop(.62,'#0409208c');grad.addColorStop(1,'#06122000');
  c.fillStyle=grad;c.fillRect(0,0,64,64);
  const plane=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(q),depthWrite:false}));
  plane.rotation.x=-Math.PI/2;plane.position.y=.022;
  return plane;
}
// Amber traffic runs across the elevated road. The blue floor stays visible
// through the whole central span while any driver is taking the lower route.
function makeBridge(bridge){
  const {span,end,side,height,grade}=bridge;
  const root=new T.Group(),deckMaterials=[];
  function roadTexture(direction){
    const cv=document.createElement('canvas');cv.width=768;cv.height=480;
    const c=cv.getContext('2d');
    const gradient=c.createLinearGradient(0,0,768,0);
    gradient.addColorStop(0,'#344359');
    gradient.addColorStop(.5,direction?'#495870':'#53637a');
    gradient.addColorStop(1,direction?'#67738a':'#344359');
    c.fillStyle=gradient;c.fillRect(0,0,768,480);
    for(let y=0;y<480;y+=120)for(let x=0;x<768;x+=192){
      c.strokeStyle='#1721345c';c.lineWidth=3;c.strokeRect(x,y,192,120);
      c.strokeStyle='#95a8b542';c.lineWidth=2;c.strokeRect(x+3,y+3,186,114);
      c.fillStyle='#1320347d';
      for(const j of [12,180])for(const k of [12,108])c.fillRect(x+j,y+k,5,5);
    }
    for(const y of [32,440]){
      c.fillStyle='#ffcb57';c.fillRect(0,y,768,8);
      c.fillStyle='#fff2cc';c.fillRect(0,y<120?46:430,768,3);
    }
    if(direction){
      // Local +X points up the ramp in the artwork.
      if(direction>0){c.translate(768,0);c.scale(-1,1);}
      c.fillStyle='#253146';c.fillRect(0,0,28,480);
      c.fillStyle='#e2a33d';c.fillRect(4,0,12,480);
      for(let x=64;x<740;x+=43){
        c.fillStyle='#17223450';c.fillRect(x,54,5,372);
      }
      for(let j=0;j<3;j++){
        const x=222+116*j;
        c.beginPath();c.moveTo(x,114);c.lineTo(x+84,240);c.lineTo(x,366);
        c.lineJoin='round';c.lineWidth=46;c.strokeStyle='#24344a';c.stroke();
        c.lineWidth=29;c.strokeStyle=['#ffad32','#ffca51','#ffe199'][j];c.stroke();
      }
    }else{
      c.fillStyle='#f9ce6a';
      for(let i=0;i<8;i++)c.fillRect(16+i*96,234,64,12);
      for(const y of [144,336]){
        c.save();c.translate(384,y);if(y===144)c.scale(-1,1);
        c.fillStyle='#dce7e990';c.fillRect(-96,-13,152,26);
        c.beginPath();c.moveTo(36,-50);c.lineTo(113,0);c.lineTo(36,50);c.fill();c.restore();
      }
    }
    const map=new T.CanvasTexture(cv);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  for(const s of [-1,0,1]){
    const width=s?Math.hypot(end-span,height):2*span;
    const section=new T.Group();
    section.position.set(s*(end+span)/2,s?height/2:height,0);
    section.rotation.z=-s*Math.atan(grade);
    const surface=new T.Mesh(new T.PlaneGeometry(width,2*side),new T.MeshBasicMaterial({map:roadTexture(s)}));
    surface.rotation.x=-Math.PI/2;
    const frame=new Batch(),trim=new Batch();
    for(const t of [-1,1]){
      const z=t*(side-.075);
      frame.box(0x162236,0,-.08,z,width,.42,.22);
      frame.box(0x5e7087,0,.15,z,width,.075,.22);
      trim.box(0xffbc42,0,.199,z,width,.029,.115);
      for(let j=0;j<8;j++){
        const x=width*((j+.5)/8-.5);
        frame.box(0x293348,x,.029,z,width*.081,.29,.25);
        trim.box(j%2?0xffa537:0xffe2a3,x,.182,z,width*.081,.043,.23);
      }
    }
    const metal=frame.mesh(),light=trim.mesh(true);
    section.add(surface,metal,light);root.add(section);
    if(!s){
      surface.name='Overpass deck';
      metal.material=metal.material.clone();light.material=light.material.clone();
      for(const m of [surface,metal,light]){
        m.material.transparent=true;
        m.material.depthWrite=false;
        deckMaterials.push(m.material);
      }
    }
  }
  for(const s of [-1,1]){
    // Solid triangular foundations close the sides of each incline.
    const profile=new T.Shape();
    profile.moveTo(s*span,0);profile.lineTo(s*end,0);profile.lineTo(s*span,height-.035);profile.closePath();
    const wedge=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:2*side-.1,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:0x25364d}));
    wedge.position.z=-side+.05;root.add(wedge);
    const braces=new Batch(),lit=new Batch();
    for(const t of [-1,1]){
      for(let j=0;j<6;j++){
        const x=s*(span+.29+j*(end-span)/6),h=bridge.elevation(x)-.24;
        braces.box(0x4e6278,x,h*.5,t*side,.17,h,.16);
      }
      braces.box(0x101c2d,s*(span+.12),height*.46,t*side,.47,height*.92,.36);
      lit.box(0x59dfff,s*(span+.12),height*.46,t*(side+.19),.16,height*.76,.04);
      lit.box(0x72e7ff,s*(span+.12),height*.925,t*side,.45,.1,.35);
    }
    root.add(braces.mesh(),lit.mesh(true));
  }
  let opacity=1;
  const angleOffset=height*29/43;
  root.userData.update=(g,players,dt)=>{
    const occupied=g.bots.some(b=>{
      if(b.onBridge||Math.abs(b.x)>span+.12)return false;
      const fx=players[b.i].effects;
      if(b.out&&(!fx.exit||fx.age>=1.42))return false;
      return b.z>=-side-angleOffset-b.r&&b.z<=side+b.r;
    });
    const target=occupied?.13:1;
    opacity+=Bash.clamp(target-opacity,-dt*10,dt*4);
    if(!dt)opacity=target;
    for(const [i,m] of deckMaterials.entries())m.opacity=i?.16+.84*opacity:opacity;
  };
  return root;
}
function makeDoor(door){
  const g=new T.Group(),pit=new Batch(),lights=new Batch();
  const {x,z,w,d}=door;
  g.position.set(x,0,z);
  pit.box(0x111828,0,.002,0,2*w+.46,.01,2*d+.46);
  pit.box(0x060a14,0,.009,0,2*w,.006,2*d);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const r=1-j*.11;
      pit.box([0x752d28,0x4e2327,0x311927,0x151523][j],s*(w*r-.05),.014,0,.1,.003,d*r*2);
      pit.box([0x752d28,0x4e2327,0x311927,0x151523][j],0,.014,s*(d*r-.05),w*r*2,.003,.1);
    }
    lights.box(0xffffff,s*(w+.12),.027,0,.105,.019,2*d+.29);
    lights.box(0xffffff,0,.027,s*(d+.12),2*w+.28,.019,.105);
  }
  const border=lights.mesh(true);
  border.material=border.material.clone();
  g.add(pit.mesh(true),border);
  const panels=[-1,1].map(s=>{
    const plate=new Batch();
    plate.box(0x293344,s*w*.5,.019,0,w-.038,.006,2*d);
    plate.box(0x48556a,s*w*.5,.024,0,w-.18,.003,2*d-.24);
    for(const k of [-1,1]){
      plate.box(0x202c40,s*w*.5,.027,k*(d-.34),w-.26,.003,.24);
      for(let j=0;j<4;j++)plate.box(0xfcc354,s*(.27+j*(w-.54)/3),.031,k*(d-.34),.2,.004,.22,0,.56);
      plate.box(0x252c39,s*w*.44,.029,k*.34,.14,.004,.9,0,s*k*.65);
    }
    const mesh=plate.mesh(true);
    g.add(mesh);return mesh;
  });
  const warning=new Batch();
  warning.drum(0x241922,0,.036,0,.76,.007,8);
  warning.box(0xffdf47,0,.045,-.17,.22,.006,.66);
  warning.box(0xffdf47,0,.045,.37,.22,.006,.21);
  const sign=warning.mesh(true);g.add(sign);
  g.userData.update=t=>{
    sign.visible=door.warning;
    border.material.color.set(door.open?'#ff492c':door.warning?(Math.sin(t*13)>0?'#fff6a1':'#ffa317'):'#8598ad');
    panels.forEach((panel,i)=>{
      panel.visible=door.open<1;
      panel.scale.x=1-door.open;
      panel.position.x=(i?1:-1)*door.open*w;
    });
  };
  return g;
}
function makeCell(){
  const b=new Batch();
  b.hull(0xffb000,0,0,0,.69,.62,.58,.09,.036);
  for(const t of [-1,1]){
    b.box(0xfff089,0,t*.318,0,.56,.11,.53);
    b.box(0x6f4218,0,0,t*.303,.4,.39,.028);
    b.box(0xffea48,0,0,t*.322,.123,.292,.031,.0,0,-.36);
  }
  b.box(0xff9c07,0,.438,0,.26,.143,.268);
  return b.mesh();
}
function makeWagon(){
  const b=new Batch();
  b.box(0x101a29,0,.21,0,.78,.18,1.06);
  b.hull(0x445066,0,.377,0,.86,.24,.99,.07);
  b.hull(0x162336,0,.56,0,1,.14,1.14,.085);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      b.drum(0x101723,.42*s,.19,.31*t,.191,.163,10,0,Math.PI/2);
      b.drum(0x9daaba,.51*s,.19,.31*t,.102,.039,8,0,Math.PI/2);
    }
    b.box(0xffad0e,s*.19,.67,0,.324,.18,.77);
    b.box(0xffdb44,s*.19,.77,0,.278,.055,.69);
  }
  b.box(0xffbe13,0,.842,0,.265,.156,.61,0,.18);
  b.box(0xffef89,0,.927,0,.22,.03,.55,0,.18);
  const accent=new Batch();
  accent.hull(0xffffff,0,.465,0,.98,.124,1.126,.09,.02);
  for(const s of [-1,1]){
    accent.box(0xffffff,.455*s,.65,0,.119,.082,1.09);
    accent.box(0xffffff,0,.65,.518*s,.9,.082,.122);
  }
  const cart=b.mesh(),trim=accent.mesh();
  trim.material=new T.MeshBasicMaterial();
  cart.add(trim);
  const link=new T.Mesh(new T.BoxGeometry(.15,.115,1),trim.material);
  const s=shadow(1.93);
  const halo=new T.Mesh(new T.RingGeometry(.79,.856,28),new T.MeshBasicMaterial({color:0xffdf71,transparent:true,depthWrite:false}));
  halo.rotation.x=-Math.PI/2;
  return {cart,trim,link,s,halo};
}
class Display{
  constructor(canvas,overlay){
    this.canvas=canvas;
    this.overlay=overlay;
    this.ctx=overlay.getContext('2d');
    this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    this.renderer.setClearColor(0,0);
    this.fx=[];
    this.px=1;
  }
  preview(canvas,i,build){
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.15,2.15,1.58,-1.58,.1,50);
    this.renderer.setSize(576,424,false);
    lights(scene);
    cam.position.set(4.6,5.3,7.8);cam.lookAt(0,.69,.18);
    const bot=robot(i,build),base=new Batch(),trim=new Batch();
    base.drum(0x111c32,0,-.166,0,1.817,.194,48);
    trim.drum(pilots[i][1],0,-.093,0,1.816,.058,48);
    base.drum(0x2d3c57,0,-.037,0,1.81,.073,48);
    base.drum(0x1d2940,0,.002,0,1.535,.021,48);
    for(let j=0;j<28;j++){
      const a=j*tau/28;
      trim.box(j%7?0x526689:pilots[i][1],1.657*Math.sin(a),.017,1.657*Math.cos(a),.083,.015,j%7?.084:.223,0,a);
    }
    scene.add(bot,base.mesh(),trim.mesh(true),shadow(3));
    this.renderer.render(scene,cam);
    canvas.width=576;canvas.height=424;canvas.getContext('2d').drawImage(this.canvas,0,0);
    dispose(scene);
  }
  start(game,builds){
    this.clear();
    this.game=game;
    this.scene=new T.Scene();
    this.cam=new T.OrthographicCamera(-17,17,10,-10,.1,140);
    this.cam.position.set(0,43,29);this.cam.lookAt(0,.16,0);
    lights(this.scene);
    this.rinks=[game.track?raceCircuit(game):rink(game.plan,0)];
    if(!game.mode)this.rinks.push(rink(game.plan,1));
    if(!game.track)for(const r of this.rinks)r.scale.set(game.field.scale,1,game.field.scale);
    this.scene.add(...this.rinks);
    this.overpass=game.bridge?makeBridge(game.bridge):null;
    if(this.overpass)this.scene.add(this.overpass);
    if(this.overpass||game.track?.eight){
      this.scene.traverse(m=>{if(m.isLight)m.layers.enable(1);});
    }
    this.doors=game.doors.map(makeDoor);
    for(const door of this.doors)this.scene.add(door);
    this.players=builds.map((build,i)=>{
      const bot=robot(i,build),s=shadow(3.24);
      const shield=new T.Mesh(new T.SphereGeometry(1.49,20,12),new T.MeshBasicMaterial({color:0x4adfff,transparent:true,opacity:.24,depthWrite:false}));
      const ring=new T.Mesh(new T.RingGeometry(1.17,1.28,36),new T.MeshBasicMaterial({color:game.teamPlay?game.colors[i%2]:pilots[i][1]}));
      ring.rotation.x=-Math.PI/2;
      const mark=shadow(4.88);
      mark.material.color.setHex(0x351407);
      this.scene.add(bot,s,shield,ring,mark);
      return {bot,s,shield,ring,effects:new BotEffects(bot,mark,i)};
    });
    if(game.mode===1){
      const b=new Batch();
      b.add(new T.IcosahedronGeometry(.774,2),0xf7fcff,0,0,0);
      for(const a of [[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){
        b.drum(0x193352,a[0]*.744,a[1]*.744,a[2]*.744,.276,.11,5,a[2]*Math.PI/2,a[0]*Math.PI/2);
      }
      this.ball=b.mesh();this.ballShadow=shadow(2.23);this.scene.add(this.ball,this.ballShadow);
    }
    this.cells=[];this.wagons=[];this.fx=[];this.shake=0;
    this.resize();
  }
  clear(){
    if(this.scene)dispose(this.scene);
    this.scene=null;this.game=null;
  }
  resize(){
    if(!this.game)return;
    const w=this.overlay.clientWidth,h=this.overlay.clientHeight;
    if(!w||!h)return;
    this.w=w;this.h=h;
    const pixel=Math.min(devicePixelRatio||1,1.7,2150/w);
    this.overlay.width=Math.round(w*pixel);this.overlay.height=Math.round(h*pixel);
    this.renderer.setSize(this.overlay.width,this.overlay.height,false);
    this.ctx.setTransform(pixel,0,0,pixel,0,0);
    const field=this.game.field;
    let half=Math.max(16.94,8.92*w/h)*field.scale;
    this.depth=.829;this.rise=.559;
    if(this.game.track){
      // Fit the entire model, including the lower service floor and far rail.
      // A low viewing angle on wide TVs keeps the heights easy to judge.
      const wide=field.x+.46;
      this.depth=Bash.clamp((wide*h/w-1.52)/field.z,.69,.93);
      this.rise=Math.sqrt(1-this.depth**2);
      half=Math.max(wide,(field.z*this.depth+2.08*this.rise+.19)*w/h);
      this.cam.position.set(0,-.74+this.depth*54,this.rise*54);
      this.cam.lookAt(0,-.74,0);
    }
    const v=half*h/w;
    this.px=w/(half*2);
    Object.assign(this.cam,{left:-half,right:half,top:v,bottom:-v});
    this.cam.updateProjectionMatrix();
  }
  pos(x,z,y=0){
    const target=this.game?.track?-.74:.16;
    return [this.w/2+x*this.px,this.h/2+(z*(this.depth??.829)-(y-target)*(this.rise??.559))*this.px];
  }
  event(e){
    const {x,z,type,color,label,base}=e;
    const effects=this.players[e.i]?.effects;
    if(type==='wreck'||type==='out'||type==='fall'){
      effects.start(e);
      this.fx=this.fx.filter(f=>f.i!==e.i||!f.damage);
    }
    if(type==='damage'){
      effects.damage(e);
      this.fx=this.fx.filter(f=>f.i!==e.i||!f.damage);
      if(!e.hp)return;
    }
    if(['tool','pulse','pull','gadget','return','out','block','score','goal'].includes(type)){
      this.fx.push({x,z,base,type,color,age:0,duration:type==='pulse'||type==='pull'?.34:.28});
    }
    if(label&&type!=='goal')this.fx.push({x,z,base,i:e.i,type:'label',damage:type==='damage',color,label,age:0,duration:type==='damage'?.56:.86});
    if(['hit','damage','wall','boost','score','goal','collect','out','hitch','steal','wreck'].includes(type)){
      const n=type==='goal'?38:type==='wreck'?26:type==='score'||type==='damage'?13:6;
      if(type==='damage'||e.power)this.shake=.056;
      if(type==='wreck'||type==='goal')this.shake=.135;
      for(let j=0;j<n;j++){
        const a=Math.random()*tau,r=Math.random()*(type==='goal'?18:9);
        const tint=type==='damage'||type==='wreck'?(j%2?'#ff853a':'#fff1b9'):color;
        this.fx.push({x,z,base,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:2+Math.random()*6,age:0,duration:.23+Math.random()*.25,color:j%3?tint:'#ffe16b',type:'spark'});
      }
    }
  }
  drawTrains(g){
    let used=0;
    const draw=(w,b,lead)=>{
      if(used===this.wagons.length){
        const mesh=makeWagon();
        this.wagons.push(mesh);
        this.scene.add(mesh.cart,mesh.link,mesh.s,mesh.halo);
      }
      const {cart,s,link,trim,halo}=this.wagons[used++];
      cart.visible=s.visible=true;link.visible=!!lead;
      const angle=lead?w.angle:Math.atan2(w.vx,w.vz);
      cart.position.set(w.x,w.y,w.z);cart.rotation.y=angle;
      s.position.set(w.x,.023,w.z);
      trim.material.color.set(b?pilots[b.i][1]:0xa2b4cb);
      halo.visible=!lead||w.safeUntil>g.time;
      if(halo.visible){
        halo.material.color.set(b?pilots[b.i][1]:0xffdf71);
        halo.position.set(w.x,.036,w.z);
        halo.material.opacity=lead?.69:.72+.26*Math.sin(g.time*5);
      }
      if(lead){
        link.position.set((lead.x+w.x)*.5,.31+lead.y*.5,(lead.z+w.z)*.5);
        link.scale.z=Math.hypot(lead.x-w.x,lead.z-w.z,lead.y);
        link.lookAt(lead.x,.31+lead.y,lead.z);
      }
    };
    for(const w of g.cells)draw(w);
    for(const b of g.bots){
      let lead=b;
      for(const w of b.train){draw(w,b,lead);lead=w;}
    }
    for(let k=used;k<this.wagons.length;k++){
      const {cart,s,link,halo}=this.wagons[k];
      cart.visible=s.visible=link.visible=halo.visible=false;
    }
  }
  // Reserve space for the bots first. Try the usual overhead tag, then a
  // nearby position with a short coloured leader when bodies bunch together.
  tags(u){
    const p=this.px,derby=this.game.mode===DERBY;
    const live=this.game.bots.filter(b=>!b.out||b.finish).map(b=>{
      const [cx,z]=this.pos(b.x,b.z,b.base+b.y+.58);
      return {b,cx,z};
    });
    const placed=[];
    for(const tag of live){
      const {b,cx,z}=tag,player=this.players[b.i];
      const w=u*(derby?2.08:b.train?.length?3.15:1.28);
      const height=u*(derby||b.cargo?1.17:.86);
      const above=Math.max(p*(derby?1.95:1.62),p*1.1+height);
      const side=p*1.1+w;
      const candidates=[[0,-above],[-side*.42,-above],[side*.42,-above],
        [-side,-p*.94],[side,-p*.94],[0,above],[-side,0],[side,0],
        [-side,above],[side,above],[0,-above-2*height],[0,above+2*height]];
      let best=Infinity;
      for(const [k,[dx,dy]] of candidates.entries()){
        const x=Bash.clamp(cx+dx,w,this.w-w),h=Bash.clamp(z+dy,u*.82,this.h-height-.36*u);
        const y=h+(derby?.28*u:0);
        let cost=k*.4+(k&&player.lastTag!==k?.56:0);
        for(const other of live){
          if(Math.abs(x-other.cx)<w+.91*p&&Math.abs(y-other.z)<height+.89*p)cost+=10;
        }
        for(const q of placed){
          if(Math.abs(x-q.x)<w+q.w&&Math.abs(y-q.y)<height+q.height)cost+=40;
        }
        if(cost<best){
          best=cost;Object.assign(tag,{x,y,h,w,height,k});
          if(cost===0)break;
        }
      }
      player.lastTag=tag.k;placed.push(tag);
    }
    return placed;
  }
  // An opaque ramp or an upper driver can still hide a bot even with the
  // span faded. Reuse the existing meshes and camera for a translucent inset
  // at their exact screen position, only for the occluded drivers.
  revealDrivers(g){
    const bridge=g.bridge,visible=[];
    for(const b of g.bots){
      if(b.onBridge||b.out||g.track&&!g.track.underSpan(b))continue;
      const [x,z]=this.pos(b.x,b.z,b.base+b.y);
      const behind=bridge&&Math.abs(b.x)>bridge.span-b.r&&Math.abs(b.x)<bridge.end+b.r&&
        b.z<-bridge.side&&b.z>-bridge.side-bridge.elevation(b.x)*29/43-b.r-.42;
      const overlap=g.bots.some(o=>{
        if(o.out||!(o.onBridge||g.track&&o.base>1))return false;
        const [u,v]=this.pos(o.x,o.z,o.base+o.y);
        return Math.hypot(x-u,z-v)<1.85*this.px;
      });
      if(!behind&&!overlap)continue;
      const {bot,ring}=this.players[b.i];
      visible.push({bot,ring,overlap,x,z});
      bot.traverse(m=>m.layers.enable(1));ring.layers.enable(1);
    }
    if(!visible.length)return;
    const ctx=this.ctx;
    this.cam.layers.set(1);
    this.renderer.render(this.scene,this.cam);
    this.cam.layers.set(0);
    ctx.save();
    ctx.globalAlpha=visible.some(v=>v.overlap)?.54:.76;
    ctx.drawImage(this.canvas,0,0,this.w,this.h);
    for(const {bot,ring,overlap,x,z} of visible){
      bot.traverse(m=>m.layers.disable(1));ring.layers.disable(1);
      if(!overlap)continue;
      ctx.globalAlpha=.98;ctx.strokeStyle='#8aeaff';ctx.lineWidth=2;
      ctx.setLineDash([5,4]);
      ctx.beginPath();ctx.ellipse(x,z,1.36*this.px,1.13*this.px,0,0,tau);ctx.stroke();
    }
    ctx.restore();
  }
  raceBoard(g){
    const board=g.track.board,ctx=this.ctx,p=this.px,lead=g.track.leader;
    const [x,y]=this.pos(board.x,board.z,.56);
    const finished=!!lead?.finish;
    const lap=Math.min((lead?.score||0)+1,g.track.laps);
    const color=lead?pilots[lead.i][1]:'#58f6d7';
    ctx.save();ctx.translate(x,y);ctx.scale(board.size,Math.min(1,this.depth/.82));ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#e2f3ff';ctx.font='italic 900 '+p*1.23+'px Barlow,Arial';
    ctx.fillText(finished?'WINNER':lap===g.track.laps?'FINAL LAP':'LAP '+lap+' / '+g.track.laps,-2.3*p,0,6.26*p);
    ctx.fillStyle=color;ctx.font='italic 900 '+p*1.36+'px Barlow,Arial';
    ctx.fillText(lead?'P'+(lead.i+1):g.track.reverse?'←':'→',3.32*p,0);
    ctx.fillStyle='#526983';ctx.fillRect(.97*p,-p*.74,.09*p,p*1.48);ctx.restore();
  }
  render(dt){
    const g=this.game,t=g.time,ctx=this.ctx,p=this.px;
    if(this.overpass)this.overpass.userData.update(g,this.players,dt);
    if(g.track)this.rinks[0].userData.update(dt);
    for(const door of this.doors)door.userData.update(t);
    if(this.rinks.length===2)this.rinks.forEach((r,i)=>r.visible=i===gates(t));
    ctx.clearRect(0,0,this.w,this.h);
    for(const b of g.bots){
      const {bot,s,ring,shield,effects}=this.players[b.i];
      bot.visible=s.visible=ring.visible=b.out<=0||!!b.finish;
      shield.visible=b.shield>0&&!b.out;
      if(b.out&&!b.finish){effects.animate(this,dt);continue;}
      effects.drive(b,dt,t,this);
      const hover=b.drive===2?.06+.05*Math.sin(t*5+b.i):0;
      const y=b.base+b.y;
      bot.position.set(b.x,y+hover,b.z);
      bot.rotation.order='YXZ';bot.rotation.y=b.angle;
      bot.rotation.x=b.y>0?-.09*b.vy*.39:b.dash>0?.116:0;
      bot.rotation.z=b.stun>0?.183*Math.sin(t*30):0;
      if(b.tilt&&b.y<.2)bot.rotateOnWorldAxis(rollAxis,b.tilt);
      const {toolMesh,toolZ,wheels}=bot.userData;
      const speed=b.vx*Math.sin(b.angle)+b.vz*Math.cos(b.angle);
      for(const wheel of wheels)wheel.rotation.x+=speed*dt/.347;
      const attack=Math.sin(b.swing/.31*Math.PI);
      toolMesh.rotation.x=b.tool===0?-attack*1.33:b.tool===4&&b.held?-.39:0;
      if(b.tool===3)toolMesh.rotation.y+=dt*(b.swing>0?27:2);
      toolMesh.position.z=toolZ+(b.tool===1?attack*.93:0);
      toolMesh.scale.z=b.tool===1?1+attack*.56:1;
      s.position.set(b.x,b.base+.029,b.z);s.scale.setScalar(1-b.y*.102);
      ring.position.set(b.x,b.base+.033,b.z);shield.position.set(b.x,y+.68,b.z);
      if(g.bridge){
        ring.rotation.set(-Math.PI/2,0,b.tilt,'ZXY');
        s.rotation.copy(ring.rotation);
      }
      if(g.track){
        const grade=b.finish?0:Math.atan(b.road.grade);
        inclineAxis.set(-b.road.tz,0,b.road.tx);
        if(b.y<.21)bot.rotateOnWorldAxis(inclineAxis,grade);
        ring.rotation.set(-Math.PI/2,0,0);
        ring.rotateOnWorldAxis(inclineAxis,grade);s.quaternion.copy(ring.quaternion);
      }
      if(b.tool===2&&attack>.05){
        ctx.save();ctx.strokeStyle='#68ebff';ctx.lineWidth=.06*p;ctx.globalAlpha=attack*.78;
        for(let k=0;k<3;k++){
          const r=(1.9+k*1.36+b.swing*4)*p;
          const [x,z]=this.pos(b.x,b.z,y+.5);
          const a=Math.atan2(b.dz,b.dx);
          ctx.beginPath();ctx.ellipse(x,z,r,r*.83,0,a-.56,a+.56);ctx.stroke();
        }
        ctx.restore();
      }
      if(b.dash>0||!b.finish&&(b.turbo>0||b.draft>.56)){
        const [x,z]=this.pos(b.x,b.z,y+.6);
        ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(.83*b.dz,b.dx));
        ctx.strokeStyle=b.turbo?'#3bffe0':b.draft>.56?'#9eeaff':pilots[b.i][1];ctx.lineWidth=(b.turbo?.16:.08)*p;
        for(const k of [-.5,0,.5]){ctx.beginPath();ctx.moveTo(-p,k*p);ctx.lineTo(-(k?2.08:2.67)*p,k*p);ctx.stroke();}
        ctx.restore();
      }
    }
    if(g.ball){
      const b=g.ball;
      this.ball.position.set(b.x,b.y+b.r,b.z);this.ballShadow.position.set(b.x,.027,b.z);
      this.ball.rotation.x+=b.vz*dt;this.ball.rotation.z-=b.vx*dt;
    }
    if(g.mode===2){
      for(const sign of [-1,1])for(let j=0;j<8;j++){
        const [x,z]=this.pos(sign*5*g.field.scale,sign*((t*4+j*1.65)%13.2-6.6)*g.field.scale);
        ctx.strokeStyle='#ffd06083';ctx.lineWidth=p*.083;
        ctx.beginPath();ctx.moveTo(x-p*.77,z);ctx.lineTo(x,z+sign*p*.28);ctx.lineTo(x+p*.77,z);ctx.stroke();
      }
      while(this.cells.length<g.cells.length){
        const cell=makeCell(),s=shadow(1.38);this.scene.add(cell,s);this.cells.push({cell,s});
      }
      this.cells.forEach(({cell,s},i)=>{
        const c=g.cells[i];cell.visible=s.visible=!!c;if(!c)return;
        const y=c.y+.63+.088*Math.cos(i+3*t);
        cell.position.set(c.x,y,c.z);cell.rotation.y=t*1.87+i;
        s.position.set(c.x,.026,c.z);
        const [x,z]=this.pos(c.x,c.z,y);
        ctx.strokeStyle='#ffdb5485';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,z,p*.69,0,tau);ctx.stroke();
      });
    }
    if(g.mode===TRAIN)this.drawTrains(g);
    if(g.bridge||g.track?.eight)this.revealDrivers(g);
    this.renderer.render(this.scene,this.cam);
    if(g.track)this.raceBoard(g);
    this.shake=Math.max(0,this.shake-dt);
    this.canvas.style.transform=this.shake?'translate('+((Math.random()-.5)*p*this.shake)+'px,'+((Math.random()-.5)*p*this.shake)+'px)':'';
    const fontSize=Math.max(13,Math.min(20,p*.48)),tags=this.tags(fontSize);
    for(const f of this.fx){
      f.age+=dt;
      const u=f.age/f.duration;
      if(u>=1)continue;
      ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2);
      const [x,z]=this.pos(f.x,f.z,f.base+.45);
      if(f.type==='label'){
        ctx.font='italic 900 '+Math.max(15,p*.71)+'px Barlow,Arial';
        ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#0c1225';ctx.fillStyle=f.color;
        const w=ctx.measureText(f.label).width/2+3;
        const xx=Bash.clamp(f.damage?x+(x>this.w/2?-1:1)*p*1.56:x,w,this.w-w);
        let zz=z-(f.damage?.57+1.75*u:1.1+1.4*u)*p;
        for(const tag of tags){
          if(Math.abs(tag.x-xx)<w+tag.w&&Math.abs(zz-tag.y)<tag.height+fontSize)
            zz=Math.min(zz,tag.h-fontSize*1.53);
        }
        zz=Math.max(fontSize,zz);
        ctx.strokeText(f.label,xx,zz);ctx.fillText(f.label,xx,zz);
      }else if(f.type==='spark'){
        ctx.translate(x+f.vx*f.age*p,z+(f.vz*.83-f.vy+12*f.age)*f.age*p);
        ctx.rotate(Math.atan2(f.vz*.83-f.vy+24*f.age,f.vx));ctx.fillStyle=f.color;ctx.fillRect(-.145*p,-.038*p,.29*p,.076*p);
      }else{
        const r=p*(f.type==='pull'?5*(1-u):f.type==='pulse'?4.1*u:1.94*u+.48);
        ctx.strokeStyle=f.color;ctx.lineWidth=p*.088;ctx.beginPath();ctx.ellipse(x,z,r,r*.83,0,0,tau);ctx.stroke();
      }
      ctx.restore();
    }
    this.fx=this.fx.filter(f=>f.age<f.duration);
    for(const {b,cx,z,x,h,k} of tags){
      const u=fontSize,c=pilots[b.i][1];
      if(k){
        ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(cx+(x-cx)*.39,z+(h-z)*.39);
        ctx.strokeStyle='#0b1528';ctx.lineWidth=3.5;ctx.stroke();
        ctx.strokeStyle=c;ctx.lineWidth=1.7;ctx.stroke();
      }
      ctx.fillStyle=c;
      ctx.strokeStyle='#0b1528';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.roundRect(x-u*1.11,h-u*.66,u*2.22,u*1.29,u*.3);ctx.fill();ctx.stroke();
      ctx.fillStyle='#0b1528';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 '+u+'px Barlow,Arial';
      ctx.fillText('P'+(b.i+1),x,h);
      if(b.finish)continue;
      if(b.wrong>.35){
        const [xx,zz]=this.pos(b.x,b.z,b.base+b.y+.62);
        ctx.save();ctx.translate(xx,zz);ctx.rotate(Math.atan2(.829*b.road.tz,b.road.tx));
        ctx.lineWidth=Math.max(3,.24*p);ctx.strokeStyle='#ffca3e';
        ctx.beginPath();ctx.moveTo(1.45*p,-.76*p);ctx.lineTo(2.24*p,0);ctx.lineTo(1.45*p,.76*p);ctx.stroke();ctx.restore();
      }
      if(g.bridge&&(b.onBridge||Math.abs(b.x)<g.bridge.span&&Math.abs(b.z)<g.bridge.side)||
        g.track?.eight&&(b.base>1.8||g.track.underSpan(b))){
        const top=b.onBridge||b.base>1.8,dir=top?-1:1;
        ctx.beginPath();ctx.moveTo(x+1.19*u,h-dir*.22*u);
        ctx.lineTo(x+2.01*u,h-dir*.22*u);ctx.lineTo(x+1.6*u,h+dir*.37*u);
        ctx.closePath();ctx.stroke();ctx.fillStyle=top?'#ffcb51':'#75e9ff';ctx.fill();
      }
      if(g.mode===DERBY){
        const w=u*3.72,y=h+.68*u;
        ctx.fillStyle='#091321';ctx.beginPath();ctx.roundRect(x-w/2-2,y,w+4,.33*u+4,3);ctx.fill();
        ctx.fillStyle='#fff5cb';
        ctx.fillRect(x-w/2,y+2,w*this.players[b.i].effects.trail/MAX_HP,.33*u);
        ctx.fillStyle=b.hp>55?'#69f1a6':b.hp>30?'#ffcf3b':'#ff6448';
        ctx.fillRect(x-w/2,y+2,w*b.hp/MAX_HP,.33*u);
        ctx.fillStyle='#0b15286b';
        for(let j=1;j<4;j++)ctx.fillRect(x-w/2+w*j/4,y+2,1,.33*u);
      }
      if(b.train?.length){
        const side=x>this.w-3.6*u?-1:1;
        const bank=x+side*2.09*u;
        ctx.fillStyle='#111c31';ctx.beginPath();ctx.roundRect(bank-u,h-.66*u,2*u,1.32*u,.25*u);ctx.fill();
        ctx.fillStyle='#ffde60';ctx.font='italic 900 '+u*.91+'px Barlow,Arial';
        ctx.fillText('+'+Bash.trainValue(b.train.length),bank,h);
      }
      if(b.cargo)for(let j=0;j<b.cargo;j++){
        ctx.fillStyle='#ffda45';ctx.fillRect(x+(j-.5*b.cargo)*.39*u,h+u*.79,u*.31,u*.31);
      }
      ctx.save();ctx.translate(cx,z+.35*p);ctx.scale(1,this.depth);ctx.rotate(-b.angle);
      ctx.beginPath();ctx.moveTo(-.26*p,1.31*p);ctx.lineTo(.26*p,1.31*p);ctx.lineTo(0,1.66*p);ctx.closePath();
      ctx.stroke();ctx.fillStyle=c;ctx.fill();ctx.restore();
      if(b.anchor>0||b.inv>0){
        ctx.beginPath();ctx.strokeStyle=b.inv?'#fff':'#ffcd30';ctx.lineWidth=p*(b.inv?.085+.034*Math.cos(16*t):.08);
        ctx.ellipse(cx,z+.35*p,1.41*p,1.17*p,0,0,tau);ctx.stroke();
      }
    }
  }
}
return Display;
})();
