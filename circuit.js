'use strict';
// The same arc lengths and offsets used for driving are the UV coordinates
// of the road. Crossing sections have independent geometry and materials.
const raceCircuit=(()=>{
const T=THREE,{Batch}=Models,tau=Math.PI*2;
function asphalt(game){
  const {track:t}=game,W=t.width,L=t.length;
  const cv=document.createElement('canvas');
  cv.width=4096;cv.height=320;
  const c=cv.getContext('2d');c.scale(cv.width/L,cv.height/(2*W));c.translate(0,W);
  function box(s,o,d,w,col){c.fillStyle=col;c.fillRect(s-d/2,o-w/2,d,w);}
  function line(pts,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();
    for(const [x,z] of pts)c.lineTo(x,z);
    c.stroke();
  }
  function stripe(y,color,width,dash=[]){
    c.setLineDash(dash);line([[0,y],[L,y]],color,width);c.setLineDash([]);
  }
  function arrow(x,h,col,w){
    line([[x-.46*h,-h],[x+.21*h,0],[x-.46*h,h]],col,w);
  }
  const edge=c.createLinearGradient(0,-W,0,W);
  const paint=t.eight?'#415276':t.drop?'#52475a':'#3d4965';
  edge.addColorStop(0,'#121728');edge.addColorStop(.2,paint);
  edge.addColorStop(.8,paint);edge.addColorStop(1,'#141826');
  box(L*.5,0,L,2*W,edge);
  if(t.eight){
    // Cooler underpass, with an amber deck and visible expansion joints.
    box(t.under,0,25,2*W,'#175275');
    const shade=c.createLinearGradient(t.under-8,0,t.under+8,0);
    for(const [u,col] of [[0,'#07132b00'],[.28,'#030a21b5'],[.78,'#030a21bd'],[1,'#07132b00']])shade.addColorStop(u,col);
    box(t.under,0,16,2*W,shade);
    box(t.over,0,30,2*W,'#5b4c4b');
    for(let i=-10;i<=10;i++){
      box(t.over+i*1.46,0,.055,2*W,'#151d2f9a');
      box(t.over+i*1.46+.09,0,.035,2*W,'#dfce9d50');
    }
  }
  for(const side of [-1,1]){
    stripe(side*W,'#11192a',.77);
    stripe(side*(W-.36),'#f3eee1',.58);
    stripe(side*(W-.36),t.eight?'#2680c7':t.drop?'#e95a26':'#e8495d',.59,[1.26,1.26]);
    stripe(side*(W-.8),'#f6f3e9',.087);
    stripe(side*(W-.93),'#141f36',.091);
    stripe(side*2,'#020d233e',.84);
    stripe(side*1.45,'#d1eeff23',.09);
    stripe(side*2.37,'#1d213239',.32);
    stripe(side*3.35,'#9ab4d5ac',.083,[.88,1.58]);
    if(t.eight){
      box(t.over,side*(W-.37),30,.65,'#ffb02c');
      box(t.over,side*(W-1),30,.16,'#ffe279');
      box(t.under,side*(W-.84),25,.23,'#34ecff');
      for(let j=-9;j<10;j++)box(t.over+j*1.54,side*(W-.36),.65,.6,'#43323a');
    }
  }
  stripe(0,'#d1e4ff70',.1,[1.14,1.54]);
  let v=391;
  const random=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);
  for(let j=0;j<25500;j++)box(random()*L,(random()-.5)*2*W,.04+random()*.11,.036,j%2?'#02051a44':'#b6d2e430');
  for(const end of [0,L])for(let k=-6;k<6;k++)for(let row=-1;row<=1;row++)
    box(end+row*.64,(k+.5)*.64,.655,.65,(k+row)%2?'#fafbff':'#111526');
  for(const b of game.bots){
    c.save();c.translate(b.road.s,b.road.offset);
    line([[-.27,-1.19],[1.34,-1.19],[1.34,1.19],[-.27,1.19]],'#daeaff87',.11);
    box(-1.1,0,.18,2.24,Bash.pilots[b.i][1]);c.restore();
  }
  const marks=t.eight?[.025,.107,.163,.236,.278,.38,.466,.52,.601,.657,.738,.769,.88,.937]:
    t.drop?[.029,.11,.195,.34,.412,.603,.697,.798,.89,.933]:[.047,.18,.26,.353,.46,.503,.624,.68,.763,.851,.932];
  for(const f of marks){
    const color=t.eight&&Math.abs(f*L-t.over)<14?'#ffdb73':t.eight&&Math.abs(f*L-t.under)<12?'#79f7ff':'#e6f2ffbe';
    for(const x of [-.53,.53]){
      arrow(f*L+x,1.28,'#162036',.63);
      arrow(f*L+x,1.28,color,.35);
    }
  }
  for(const {s,offset,w,d} of t.pads){
    c.save();c.translate(s,offset);c.shadowColor='#00ffe8';c.shadowBlur=18;
    box(0,0,d+.21,w+.2,'#27fce0');c.shadowBlur=0;
    box(0,0,d,w,'#0a3449');
    for(const k of [-1,1])box(0,k*w*.43,d,.11,'#29e4ca');
    for(const x of [-.92,0,.92])arrow(x,1.07,x===.92?'#d3ffea':'#23ffcc',.55);
    c.restore();
  }
  for(const {s,offset,w,d} of t.strips){
    box(s,offset,d+.27,w,'#15192b');
    for(const x of [-.83,-.28,.28,.83]){
      box(s+x,offset,.3,w,'#f4723e');
      box(s+x-.066,offset,.125,w,'#ffd06c');
    }
  }
  if(t.slider){
    const {s}=t.slider;
    box(s,0,1.05,2*W,'#0c172d');box(s,0,.71,2*W,'#606b80');
    box(s,0,.37,2*W,'#0a1120');
    for(const side of [-1,1])for(let i=-7;i<=7;i++)box(s+side*.72,i*.52,.22,.28,'#fcb64d');
  }
  for(const h of t.hatches){
    for(const side of [-1,1])for(let j=0;j<7;j++)
      box(h.s+side*(h.d/2+.54),h.offset+(j-3)*.65,.45,.32,'#ffba43');
    c.save();c.translate(h.s,Math.sign(-h.offset)*2.13);
    arrow(-.36,1.05,'#ffd988',.27);arrow(.62,1.05,'#ffd988',.27);c.restore();
  }
  const tex=new T.CanvasTexture(cv);
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}
function roadMesh(game,root,shade){
  const t=game.track,L=t.length,W=t.width,tex=asphalt(game);
  const solid=new Batch(),glow=new Batch(),top=new Batch(),topGlow=new Batch();
  const lower={vertices:[],uv:[],colors:[]},upper={vertices:[],uv:[],colors:[]};
  const fade=[];
  const cuts=t.pts.map(p=>p.s);
  for(const h of t.hatches)cuts.push(h.s-h.d/2,h.s+h.d/2);
  if(t.eight)cuts.push(t.over-9.1,t.over+9.1);
  cuts.sort((a,b)=>a-b);
  // A raised ribbon with a real gap at every hatch, rather than a painted
  // rectangle over the driving surface.
  for(let i=1;i<cuts.length;i++){
    const sa=cuts[i-1],sb=cuts[i],mid=(sa+sb)/2;
    if(sb-sa<.0001)continue;
    const lifted=t.eight&&Math.abs(mid-t.over)<=9.1;
    const data=lifted?upper:lower,b=lifted?top:solid,lit=lifted?topGlow:glow;
    const a=t.at(sa),e=t.at(sb);
    function vertex(p,s,offset){
      data.vertices.push(p.x+p.nx*offset,p.base,p.z+p.nz*offset);
      data.uv.push(s/L,(offset+W)/(2*W));
      const k=1+p.grade*(p.tx*.42+p.tz*.68);
      data.colors.push(k,k,k);
    }
    function patch(lo,hi){
      // Split across the width on bends so the chevrons stay straight
      // even when the outside edge is much longer than the inside edge.
      const n=Math.abs(a.tx*e.tz-a.tz*e.tx)>.001?8:1;
      for(let k=0;k<n;k++){
        const l=lo+(hi-lo)*k/n,r=lo+(hi-lo)*(k+1)/n;
        vertex(a,sa,l);vertex(e,sb,l);vertex(a,sa,r);
        vertex(a,sa,r);vertex(e,sb,l);vertex(e,sb,r);
      }
    }
    const h=t.hatches.find(q=>Math.abs(mid-q.s)<q.d/2);
    if(h){patch(-W,h.offset-h.w/2);patch(h.offset+h.w/2,W);}
    else patch(-W,W);
    const orange=t.eight&&Math.abs(mid-t.over)<16;
    for(const side of [-1,1]){
      const offset=side*(W+.21);
      const ax=a.x+a.nx*offset,az=a.z+a.nz*offset;
      const ex=e.x+e.nx*offset,ez=e.z+e.nz*offset;
      const x=(ax+ex)/2,y=(a.base+e.base)/2,z=(az+ez)/2;
      const d=Math.hypot(ex-ax,ez-az),span=Math.hypot(d,e.base-a.base);
      const yaw=-Math.atan2(ez-az,ex-ax),pitch=Math.atan2(e.base-a.base,d);
      // Stepped fascias and an illuminated top rail follow the slope.
      const rail=(batch,col,dy,height,depth,width=span+.045)=>
        batch.box(col,x,y+dy,z,width,height,depth,0,yaw,pitch);
      rail(b,0x14213a,-.34,1.58,.52);
      rail(b,orange?0xc87522:0x455674,-.61,.25,.58);
      rail(b,orange?0xc58340:0x566883,.46,.14,.52);
      rail(lit,orange?0xffce50:t.drop?0xff9854:0x69dbff,.55,.075,.18,i%6?span+.035:.08);
      if(i%5===0){
        rail(b,0x243348,-.14,1.66,.68,.23);
        rail(lit,0xe4faff,.71,.08,.35,.17);
      }
      if(!lifted){
        // Soft contact shadow of the raised roadway on the lower machinery.
        if(Math.abs(x)<game.field.x-2.1&&Math.abs(z)<game.field.z-2.1)
          shade.box(0x080f20,x+.18,-1.49,z+.4,span+.23,.015,1.7+.66*y,0,yaw);
        if(i%8===0){
          b.box(0x202d49,x,y/2-.87,z,.68,y+1.57,.67,0,yaw);
          b.box(0x5d7385,x,-1.25,z,.88,.25,.92,0,yaw);
        }
      }
    }
  }
  for(const [data,b,lit] of [[lower,solid,glow],[upper,top,topGlow]]){
    if(!data.vertices.length)continue;
    const geo=new T.BufferGeometry();
    for(const [name,arr,stride] of [['position',data.vertices,3],['uv',data.uv,2],['color',data.colors,3]])
      geo.setAttribute(name,new T.Float32BufferAttribute(arr,stride));
    const road=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide}));
    const group=[road,b.mesh(),lit.mesh(true)];
    if(data===upper)for(const [i,mesh] of group.entries()){
      if(i)mesh.material=mesh.material.clone();
      mesh.material.transparent=true;mesh.material.depthWrite=false;mesh.material.forceSinglePass=true;
      mesh.renderOrder=i+1;fade.push(mesh.material);
    }
    root.add(...group);
  }
  return fade;
}
// Each steel shutter retracts along the tangent. The opening seen by the
// player always has the same width as the one used by the collision test.
function trap(h,root){
  const pit=new T.Group(),frame=new Batch(),led=new Batch(),sign=new Batch();
  pit.position.set(h.x,h.base,h.z);pit.rotation.y=-Math.atan2(h.tz,h.tx);root.add(pit);
  const {d,w}=h;
  frame.box(0x120d21,0,-1.22,0,d,.2,w);
  for(const side of [-1,1]){
    frame.box(0x1f2434,side*d/2,-.56,0,.14,1.17,w);
    frame.box(0x171c30,0,-.56,side*w/2,d,1.17,.14);
    for(let j=0;j<3;j++){
      const size=1-j*.16;
      frame.box([0xeb5319,0x902c1e,0x651d2f][j],side*(d*size/2-.14),-.29-j*.31,0,.13,.17,w*size);
      frame.box([0xeb5319,0x902c1e,0x651d2f][j],0,-.29-j*.31,side*(w*size/2-.14),d*size,.17,.13);
    }
    led.box(0xffffff,side*(d/2+.045),.07,0,.2,.095,w+.25);
    led.box(0xffffff,0,.07,side*(w/2+.045),d+.25,.095,.2);
  }
  const light=led.mesh(true);
  light.material=light.material.clone();
  pit.add(frame.mesh(true),light);
  const panels=[-1,1].map(s=>{
    const b=new Batch();
    b.box(0x111b30,0,-.058,0,d/2-.021,.15,w);
    b.box(0x5a6476,0,.025,0,d/2-.18,.031,w-.21);
    for(let k=-3;k<=3;k++){
      b.box(0x2d3648,0,.049,k*.61,d/2-.29,.02,.48);
      b.box(0xffb931,s*.68,.066,k*.61,.34,.026,.45,0,-.4*s);
      b.box(0x8993a3,-s*.14,.063,k*.61,.83,.02,.058);
    }
    const panel=b.mesh();pit.add(panel);return panel;
  });
  sign.drum(0x130f21,0,.1,0,1.22,.04,8);
  sign.drum(0xffde4d,0,.132,0,1.06,.032,8);
  sign.box(0x181425,0,.16,-.26,.28,.048,1.01);
  sign.box(0x181425,0,.16,.55,.31,.048,.28);
  const warning=sign.mesh(true);warning.rotation.y=-pit.rotation.y;pit.add(warning);
  return time=>{
    warning.visible=h.warning;
    light.material.color.set(h.open?0xff371f:h.warning?Math.sin(time*12)>0?0xfff89b:0xffae20:0x9caec7);
    panels.forEach((panel,i)=>{
      panel.visible=h.open<1;panel.scale.x=1-h.open;
      panel.position.x=(i?1:-1)*d*.25*(1+h.open);
    });
  };
}
function fan(root,x,z,size,col){
  const housing=new Batch(),vanes=new Batch();
  housing.drum(0x0b1326,x,-1.05,z,size,.84,24);
  housing.drum(col,x,-.58,z,size*.98,.12,24);
  housing.drum(0x263858,x,-.43,z,size*.89,.18,24);
  housing.drum(0x070f21,x,-.32,z,size*.75,.11,24);
  for(let j=0;j<12;j++){
    const t=tau*j/12;
    housing.drum(0x9eaac1,x+Math.cos(t)*size*.815,-.299,z+Math.sin(t)*size*.815,.071,.075,6);
    if(j%2)vanes.box(0x5a758d,Math.sin(t)*size*.42,0,Math.cos(t)*size*.42,size*.29,.12,size*.52,0,t+.35,.29);
  }
  housing.drum(0x1b2c46,x,.064,z,size*.23,.32,12);
  housing.drum(col,x,.23,z,size*.14,.046,12);
  const rotor=vanes.mesh();rotor.position.set(x,-.1,z);
  root.add(housing.mesh(),rotor);
  return time=>{rotor.rotation.y=time*(x>0?1:-1)*1.65;};
}
function stadium(game,root,body,trim,animate){
  const {track:t,field:{x:X,z:Z}}=game;
  const color=t.drop?0xff8a38:t.eight?0x40e7ff:0x43e7c8;
  const base=t.drop?0x332339:0x12233e;
  body.hull(0x080e20,0,-2.13,0,X*2,.96,Z*2,.41);
  body.hull(base,0,-1.62,0,X*2,.16,Z*2,.36);
  for(let j=-7;j<=7;j++)for(let k=-4;k<=4;k++){
    body.box(j%2===0&&k%2===0?0x28364e:base,j*4.25,-1.538,k*3.81,4.14,.032,3.69);
  }
  // Machinery sits on a recessed service floor, leaving the road silhouette clear.
  for(const s of [-1,1]){
    body.box(0x415371,0,-1.41,s*(Z-.19),2*X,.21,.4);
    body.box(0x415371,s*(X-.19),-1.41,0,.4,.21,2*Z);
    trim.box(color,0,-1.28,s*(Z-.21),2*X-.46,.071,.075);
    trim.box(color,s*(X-.21),-1.28,0,.075,.071,2*Z-.46);
    for(const end of [-1,1]){
      const x=(X-2.88)*s,z=(Z-2.41)*end,yaw=.69*s*end;
      body.box(0x0b1324,x,-.85,z,5.22,1.34,1.8,0,yaw);
      body.box(0x435270,x,-.14,z,4.99,.18,1.61,0,yaw);
      for(let j=-2;j<=2;j++){
        const u=x+j*.94*Math.cos(yaw),v=z-j*.94*Math.sin(yaw);
        body.box(0x182844,u,.07,v,.86,.22,1.29,0,yaw);
        trim.box(j%2?color:0xfffae0,u,.21,v,.73,.12,1.07,0,yaw);
      }
    }
    if(t.eight){
      const a=t.at(t.over+s*8.98);
      const yaw=-Math.atan2(a.tz,a.tx);
      body.box(0x25324c,a.x,a.base-.56,a.z,.86,.76,2*t.width+1.47,0,yaw);
      for(const side of [-1,1]){
        const x=a.x+side*(t.width+.22)*a.nx,z=a.z+side*(t.width+.22)*a.nz;
        body.box(0x52627e,x,(a.base-1.6)/2,z,1.04,a.base+1.46,1.02,0,yaw);
        body.box(0x162339,x,-.98,z,1.68,.96,1.54,0,yaw);
        body.box(0x18233b,x,a.base-.2,z,1.43,1.84,1.2,0,yaw);
        trim.box(0xffc64e,x,a.base+.81,z,1.24,.23,1.04,0,yaw);
        trim.box(0x32ebff,x-.51*s*a.tx,1.16,z-.51*s*a.tz,.13,2.54,.44,0,yaw);
      }
    }else{
      for(let j=0;j<4;j++){
        const x=s*(12.2+j*.89);
        body.drum(0x3c526e,x,-.94,0,.35,9.7,12,Math.PI/2);
        for(const d of [-1,1])body.drum(j%2?0x161e31:0x6988a7,x,-.94,2.68*d,.43,.47,12,Math.PI/2);
      }
      animate.push(fan(root,s*17.21,t.drop?.32:.09,t.drop?2.29:2.88,color));
    }
  }
  // Infield bays and a raised, chamfered timing tower.
  for(const [i] of game.bots.entries()){
    const {x,z}=t.bay(i,game.bots.length);
    body.hull(0x2a3c58,x,-.76,z,2.94,1.41,2.94,.18);
    body.hull(0x111e35,x,-.058,z,2.66,.073,2.58,.12);
    trim.box(0xffb843,x,-.004,z+1.18,2.29,.05,.127);
    for(const side of [-1,1])body.box(0x607a99,x+side*1.2,-.007,z,.087,.04,2.38);
    const led=new Batch();
    // Seven-segment numbers make the finish order visible in empty bays.
    for(const digit of ['bc','abdeg','abcdg','bcfg','acdfg','acdefg'][i]){
      const [u,v,h]=({a:[0,-1,1],b:[1,-.5],c:[1,.5],d:[0,1,1],e:[-1,.5],f:[-1,-.5],g:[0,0,1]})[digit];
      led.box(0x6685a4,x+.39*u,.008,z+.72*v,h?.78:.12,.027,h?.13:.64);
    }
    root.add(led.mesh(true));
  }
  const {x,z,size:k}=t.board;
  body.hull(0x0d1427,x,-.54,z,16.72*k,1.36,2.56,.32);
  body.hull(0x415976,x,.28,z,16.25*k,.27,2.33,.27);
  body.hull(0x0b1222,x,.46,z,15.96*k,.11,2.08,.23);
  for(const s of [-1,1])for(let j=0;j<3;j++)
    trim.box(j===2?0x138a9e:color,x+s*(7.34-j*.56)*k,.56,z,.32*k,.06,1.48);
}
return function buildCircuit(game){
  const {track:t}=game,root=new T.Group(),body=new Batch(),trim=new Batch(),shade=new Batch();
  const fade=roadMesh(game,root,shade),animate=t.hatches.map(h=>trap(h,root));
  stadium(game,root,body,trim,animate);
  root.add(body.mesh(),trim.mesh(true),shade.mesh(true));
  for(const o of t.obstacles){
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
    model.add(b.mesh(),light.mesh(true));root.add(model);
    const axis=new T.Vector3(-o.tz,0,o.tx);
    animate.push(time=>{
      model.position.set(o.x,o.base,o.z);
      model.quaternion.setFromAxisAngle(axis,Math.atan(o.grade));
      if(o.moving)model.rotateY(time*2);
    });
  }
  let opacity=1;
  root.userData.update=dt=>{
    for(const fn of animate)fn(game.time);
    if(!t.eight)return;
    const target=game.bots.some(b=>t.underSpan(b))?.115:1;
    opacity=dt?opacity+Bash.clamp(target-opacity,-dt*14,dt*4):target;
    fade.forEach((m,i)=>m.opacity=i?.12+.88*opacity:opacity);
  };
  return root;
};
})();
