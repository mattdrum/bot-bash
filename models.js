'use strict';
// Small hard-surface meshes, batched per animated part.
const Models=(()=>{
const T=THREE;
const night=0x131e33,rubber=0x25344c,steel=0x748699,white=0xdfeaf5,cyan=0x6ffaff,gold=0xffbf16,red=0xff3c30;
const paint=new T.MeshLambertMaterial({vertexColors:true});
const solid=new T.MeshBasicMaterial({vertexColors:true});
const tint=(color,k)=>new T.Color(color).multiplyScalar(k);
const unit=new T.BoxGeometry(1,1,1);
const cylinders=new Map();
class Batch {
  constructor(){this.p=[];this.n=[];this.c=[];}
  add(geo,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    mat.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    const rotation=new T.Matrix3().getNormalMatrix(mat);
    const p=geo.attributes.position,n=geo.attributes.normal,v=new T.Vector3(),c=new T.Color(color);
    const idx=geo.index;
    for(let k=0;k<(idx?idx.count:p.count);k++){
      const i=idx?idx.getX(k):k;
      v.fromBufferAttribute(p,i).applyMatrix4(mat);this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(rotation);this.n.push(v.x,v.y,v.z);
      this.c.push(c.r,c.g,c.b);
    }
    return this;
  }
  box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){return this.add(unit,c,x,y,z,w,h,d,rx,ry,rz);}
  drum(c,x,y,z,r,h,n=16,rx=0,rz=0){
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n));
    return this.add(cylinders.get(n),c,x,y,z,r,h,r,rx,0,rz);
  }
  hull(c,x,y,z,w,h,d,r=.08,bevel=.026){
    const a=w/2,b=d/2;
    const shape=new T.Shape();
    shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.lineTo(a,-b+r);shape.lineTo(a,b-r);
    shape.lineTo(a-r,b);shape.lineTo(-a+r,b);shape.lineTo(-a,b-r);shape.lineTo(-a,-b+r);shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1});
    this.add(g,c,x,y-h/2,z,1,1,1,-Math.PI/2);
    g.dispose();return this;
  }
  mesh(unlit=false){
    const geo=new T.BufferGeometry();
    for(const [name,src] of [['position',this.p],['normal',this.n],['color',this.c]])geo.setAttribute(name,new T.Float32BufferAttribute(src,3));
    return new T.Mesh(geo,unlit?solid:paint);
  }
}
function robot(i,build){
  const [frame,drive,tool,gadget]=build.kit,bolt=build.bolt;
  const color=Bash.pilots[i][1],dark=tint(color,.44),light=tint(color,1.14);
  const group=new T.Group(),chassis=new Batch(),lamps=new Batch(),hand=new Batch(),wheels=[];
  let b=chassis,lit=lamps;
  // Give each removable assembly its own pivot. The same meshes are reused
  // after the wreck, so even custom workshop combinations break apart correctly.
  function assembly(body,glow,x,y,z){
    const part=new T.Group();
    part.position.set(x,y,z);
    for(const batch of [body,glow]){
      if(!batch.p.length)continue;
      const m=batch.mesh(batch===glow);
      m.geometry.translate(-x,-y,-z);
      part.add(m);
    }
    group.add(part);
    return part;
  }
  const W=[1.09,1.36,1.56][frame],D=[1.03,1.22,1.37][frame],H=[1.03,1.12,1.23][frame];
  const nose=D/2,axle=W/2+.11;
  const nut=(builder,x,y,z,face=false)=>{
    const f=face?Math.PI/2:0;
    builder.drum(night,x,y,z,.119,.054,6,f);
    builder.drum(gold,x,y+(face?0:.032),z+(face?.032:0),.098,.045,6,f);
    builder.drum(night,x,y+(face?0:.06),z+(face?.06:0),.045,.018,6,f);
  };
  b.hull(night,0,.34,0,W+.08,.23,D+.07,.14);
  b.hull(steel,0,.47,0,W+.05,.09,D+.04,.11);
  b.hull(color,0,(.53+H)/2,0,W,H-.53,D,.14,.046);
  b.hull(dark,0,H-.02,0,W+.018,.055,D+.018,.13,.018);
  b.hull(color,0,H+.038,0,W+.028,.074,D+.028,.14,.03);
  b.box(rubber,0,H-.28,nose+.046,W-.24,.41,.115);
  b.box(0x081326,0,H-.28,nose+.108,W-.32,.32,.018);
  for(const s of [-1,1]){
    const ex=s*W*.17;
    if(frame===2)lit.box(cyan,ex,H-.28,nose+.126,.195,.096,.025,0,0,s*.34);
    else if(frame===0){
      for(const t of [-1,1])lit.box(cyan,ex+t*.042,H-.278,nose+.127,.13,.06,.018,0,0,-t*.72);
    }else{
      lit.box(cyan,ex,H-.28,nose+.128,.101,.13,.024);
      for(const t of [-1,1])lit.drum(cyan,ex,H-.28+t*.064,nose+.128,.05,.024,10,Math.PI/2);
    }
    b.box(night,s*(W/2+.045),H-.23,0,.03,.24,.55);
    for(let k=0;k<4;k++)b.box(steel,s*(W/2+.066),H-.22,-.196+k*.13,.03,.163,.047,.34);
    for(const z of [-1,1])b.drum(steel,s*(W/2-.155),H+.082,z*(nose-.126),.047,.026,6);
    b.box(rubber,s*.31,.75,-nose-.054,.4,.22,.05);
    lit.box(0xff5540,s*.31,.76,-nose-.085,.32,.08,.026);
    if(frame===2)b.hull(steel,s*.629,H+.123,0,.155,.09,D-.52,.033,.018);
    b=new Batch();lit=new Batch();
    if(drive===0){
      for(const z of [-.355,.355]){
        const tyre=new Batch();
        const wheel=(c,offset,r,depth,n=20)=>tyre.drum(c,s*offset,0,0,r,depth,n,0,Math.PI/2);
        wheel(night,0,.329,.344);
        for(let k=0;k<14;k++){
          const a=k*Math.PI/7;
          tyre.box(rubber,0,Math.cos(a)*.33,Math.sin(a)*.33,.366,.044,.102,a);
        }
        wheel(steel,.18,.249,.037);wheel(dark,.201,.2,.043,10);
        wheel(color,.224,.161,.035,10);wheel(night,.251,.091,.03,6);wheel(white,.27,.054,.03,6);
        const mesh=tyre.mesh();
        mesh.position.set(s*axle,.347,z);group.add(mesh);wheels.push(mesh);
      }
    }else if(drive===1){
      b.hull(night,s*axle,.315,0,.347,.49,D+.317,.07,.044);
      for(const z of [-.484,0,.484]){
        for(const [c,o,r] of [[steel,.192,.198],[rubber,.22,.155],[color,.24,.098],[night,.259,.041]])
          b.drum(c,s*(axle+o),.301,z,r,.036,12,0,Math.PI/2);
      }
      for(let k=0;k<11;k++)b.box(steel,s*axle,.598,(k/10-.5)*(D+.2),.411,.056,.092);
      for(const t of [-1,1])for(let j=0;j<4;j++)b.box(rubber,s*axle,.113+j*.128,t*(nose+.212),.408,.073,.077);
    }else{
      for(const z of [-.4,.4]){
        const x=s*(axle+.083);
        b.drum(night,x,.313,z,.321,.182,10);
        lit.drum(cyan,x,.218,z,.29,.078,10);
        b.drum(dark,x,.431,z,.34,.111,10);
        b.drum(color,x,.514,z,.333,.092,10);
        b.drum(rubber,x,.573,z,.227,.055,10);
        lit.drum(cyan,x,.608,z,.158,.028,10);
        b.drum(steel,x,.633,z,.086,.027,8);
      }
    }
    if(drive!==0)assembly(b,lit,s*axle,.35,0);
    b=chassis;lit=lamps;
  }
  if(bolt===0)nut(b,0,H+.11,nose-.12);
  if(bolt===1)for(const s of [-1,1])nut(b,s*axle,.397,drive===1?nose+.25:.726,true);
  b=new Batch();lit=new Batch();
  b.hull(rubber,0,H+.136,-.09,.838,.1,.62,.108,.022);
  const top=H+.205;
  if(gadget===0){
    for(const x of [-.213,.213]){
      b.drum(steel,x,top+.083,-.092,.195,.183,12);
      b.drum(gold,x,top+.179,-.092,.212,.062,12);
      b.drum(night,x,top+.267,-.092,.211,.113,12);
      b.drum(steel,x,top+.319,-.092,.183,.035,12);
      lit.drum(cyan,x,top+.34,-.092,.135,.018);
    }
  }else if(gadget===1){
    b.drum(steel,0,top,-.09,.369,.105);
    b.add(new T.SphereGeometry(.347,18,9,0,Math.PI*2,0,Math.PI/2),0x26c4ff,0,top+.058,-.09);
    lit.box(0xe6ffff,.136,top+.333,.063,.12,.06,.09);
  }else if(gadget===2){
    b.hull(gold,0,top+.065,-.09,.73,.137,.48,.054,.015);
    for(let j=-2;j<=2;j++)b.box(night,j*.13,top+.071,.176,.066,.14,.018,0,0,.32);
    b.add(new T.TorusGeometry(.155,.052,7,16),steel,0,top+.273,-.093);
    b.box(night,0,top+.16,-.09,.306,.084,.19);
  }else{
    b.drum(steel,0,top,-.09,.32,.094);
    for(let j=0;j<3;j++){
      b.drum(night,0,top+.1+j*.127,-.09,.157,.131);
      lit.drum(cyan,0,top+.142+j*.127,-.09,.26-j*.033,.062);
    }
    b.drum(steel,0,top+.46,-.09,.108,.076);
  }
  if(bolt===3)nut(b,0,top+.068,.234,true);
  assembly(b,lit,0,top+.13,-.09);
  b=chassis;
  if(tool===3)b.box(night,0,.313,nose+.215,.58,.197,.42);
  else hand.box(night,0,0,.097,.58,.197,.35);
  if(tool===0){
    hand.box(dark,0,-.075,.36,1.41,.15,.723,.36);
    hand.box(color,0,.002,.359,1.44,.08,.704,.36);
    hand.box(rubber,0,.037,.36,1.19,.054,.69,.36);
    hand.box(white,0,-.192,.766,1.49,.096,.123,.34);
    for(const side of [-1,1])for(const z of [.26,.51])hand.box(gold,side*.206,.096-(z-.25)*.37,z,.458,.026,.087,.36,side*.35);
  }else if(tool===1){
    for(let j=0;j<4;j++)hand.drum(j%2?steel:night,0,0,j*.07,.181,.075,10,Math.PI/2);
    hand.hull(dark,0,.025,.296,.676,.396,.13,.045,.035);
    hand.hull(red,0,.076,.568,.836,.442,.383,.086,.065);
    hand.hull(red,-.412,.044,.45,.204,.24,.319,.054,.04);
    for(const x of [-.18,0,.18])hand.box(0xb9212a,x,.05,.826,.025,.208,.01);
    hand.box(0xff9a75,0,.369,.569,.509,.016,.05);
  }else if(tool===2){
    hand.hull(red,0,0,.245,1.091,.225,.259,.086);
    for(const x of [-.411,.411]){
      hand.box(red,x,0,.465,.309,.279,.371);
      hand.hull(white,x,0,.744,.308,.261,.204,.033,.017);
      lit.box(cyan,x,0,.873,.215,.102,.021);
    }
  }else if(tool===3){
    for(let k=0;k<4;k++)hand.box(white,0,0,.428,1.26,.1,.211,0,Math.PI/4*k);
    hand.drum(steel,0,.018,.429,.503,.147);
    hand.drum(gold,0,.124,.429,.412,.091);
    hand.drum(night,0,.195,.429,.23,.073,10);
    hand.drum(steel,0,.246,.429,.144,.045,6);
  }else{
    hand.box(gold,0,.071,.17,1.107,.284,.172);
    for(const s of [-1,1]){
      hand.box(night,s*.361,.036,.271,.17,.581,.151);
      hand.box(white,s*.361,-.189,.623,.177,.131,.842);
      hand.box(gold,s*.361,-.193,1.026,.181,.14,.13);
    }
  }
  if(bolt===2)nut(hand,0,[.151,.383,.159,.282,.241][tool],[.161,.55,.195,.429,.17][tool]);
  const toolMesh=hand.mesh();
  const toolZ=nose+.087+(tool===3?.429:0);
  if(tool===3)toolMesh.geometry.translate(0,0,-.429);
  toolMesh.position.set(0,.313,toolZ);
  const hull=assembly(chassis,lamps,0,H*.6,0);
  group.add(toolMesh);
  group.userData={toolMesh,toolZ,wheels,hull,W,D,H};
  return group;
}
function lights(scene){
  scene.add(new T.HemisphereLight(0xfffeff,0xbfcdf6,1.64));
  const key=new T.DirectionalLight(0xfff5de,2.12);
  key.position.set(5,10,5);scene.add(key);
  const rim=new T.DirectionalLight(0x99ccff,1.64);
  rim.position.set(-6,5,-7);scene.add(rim);
}
function dispose(group){
  group.traverse(m=>{
    m.geometry?.dispose();
    if(m.material&&m.material!==paint&&m.material!==solid){
      m.material.map?.dispose();m.material.dispose();
    }
  });
}
return {Batch,robot,lights,dispose};
})();
