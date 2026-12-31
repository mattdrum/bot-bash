'use strict';
// Lives end in the simulation immediately. The display can then finish the
// animation without delaying controls, damage credit or the respawn clock.
class BotEffects {
  constructor(bot,mark,index){
    this.bot=bot;
    this.mark=mark;
    this.seed=index*1.9;
    this.paint=bot.userData.hull.children[0].material.clone();
    bot.traverse(m=>{if(m.material?.isMeshLambertMaterial)m.material=this.paint;});
    const {hull,W,D,H}=bot.userData;
    this.scars=[-1,1].map(s=>{
      const chip=new Models.Batch();
      for(let j=0;j<3;j++){
        const x=W*.21*s+(j-1)*.115,z=D*.29*s;
        const length=j===1?.49:.32;
        chip.box(0x161c27,x,H*.4+.115,z,.08,.019,length,0,s*.42);
        chip.box(0xc1c4bf,x+.052,H*.4+.116,z,.024,.017,length*.82,0,s*.42);
      }
      const m=chip.mesh(true);hull.add(m);m.visible=false;return m;
    });
    this.parts=bot.children.map(mesh=>({
      mesh,home:mesh.position.clone(),heavy:mesh===bot.userData.hull,
      radius:mesh===bot.userData.hull?.64:mesh===bot.userData.toolMesh?.36:.3
    }));
    this.reset();
  }
  reset(){
    this.exit=null;
    this.hit=0;
    this.trail=100;
    this.mark.visible=false;
    this.bot.scale.setScalar(1);
    this.bot.rotation.set(0,0,0,'YXZ');
    for(const {mesh,home} of this.parts){
      mesh.position.copy(home);mesh.rotation.set(0,0,0);mesh.scale.setScalar(1);
    }
    this.paint.color.setScalar(1);this.paint.emissive.setHex(0);
  }
  damage(e){
    this.hit=.13;
    this.trail=Math.max(this.trail,e.hp+e.amount);
  }
  drive(b,dt,t,display){
    if(this.exit){this.reset();this.trail=b.hp??100;}
    this.hit=Math.max(0,this.hit-dt);
    const hp=b.hp??100;
    this.trail=Math.max(hp,this.trail-dt*(this.hit?4:78));
    this.paint.color.setScalar(hp<=30?.54:hp<=55?.72:hp<=80?.88:1);
    this.scars[0].visible=hp<=80;this.scars[1].visible=hp<=55;
    const flash=this.hit/.13;
    this.paint.emissive.setRGB(flash*1.4,flash*.72,flash*.31);
    if(hp<=55){
      const x=b.x+.52-.26*b.dx,z=b.z-.42*b.dz;
      this.smoke(display,x,z,b.base+b.y+1.22,t+this.seed,hp<=30?1:.76);
    }
  }
  smoke(display,x,z,y,t,strength){
    const ctx=display.ctx,p=display.px;
    ctx.save();
    for(let j=0;j<4;j++){
      const u=(t*1.42+j*.25)%1;
      const [a,b]=display.pos(x+u*1.24+Math.sin(t*4+j)*.14,z-u*.51,y+u*1.97);
      ctx.globalAlpha=(1-u)*strength*.92;
      ctx.fillStyle=j%2?'#131c2a':'#262c35';
      ctx.beginPath();ctx.arc(a,b,p*(.17+.34*u)*strength,0,Math.PI*2);ctx.fill();
    }
    if(strength>=.95){
      const [a,b]=display.pos(x,z,y);
      const r=(.32+.077*Math.sin(t*29))*p;
      const glow=ctx.createRadialGradient(a,b,0,a,b,r*2);
      glow.addColorStop(0,'#ffffac');glow.addColorStop(.37,'#ff9932');glow.addColorStop(1,'#ff431000');
      ctx.globalAlpha=.91;ctx.fillStyle=glow;ctx.fillRect(a-2*r,b-2*r,4*r,4*r);
      ctx.fillStyle='#ffdd66';
      for(let j=0;j<3;j++){
        const u=(t*2.8+j/3)%1;
        ctx.fillRect(a+Math.sin(t*4+j)*u*p*.58,b-u*p*1.23,p*.068,p*.126);
      }
    }
    ctx.restore();
  }
  start(e){
    this.exit=e;this.age=0;
    this.bot.rotation.set(0,e.angle,0,'YXZ');
    this.bot.position.set(e.x,e.base+e.y,e.z);
    if(e.type!=='wreck')return;
    this.mark.position.set(e.x,e.base+.023,e.z);
    this.mark.rotation.set(-Math.PI/2,0,e.tilt,'ZXY');
    this.mark.visible=true;
    for(const [i,part] of this.parts.entries()){
      const {home,heavy,mesh}=part;
      const angle=e.angle+(home.x||home.z?Math.atan2(home.x,home.z):this.seed)+Math.random()*.48-.24;
      const speed=heavy?1.2:3.1+Math.random()*2.3;
      part.vx=speed*Math.sin(angle)+e.vx*.105;part.vz=speed*Math.cos(angle)+e.vz*.105;
      part.vy=(heavy?5.1:6.4+Math.random()*3.6)+Math.max(0,e.vy)*.18;
      part.spin=(heavy?6:10+i*2)*(i%2?-1:1);
      mesh.position.copy(home).applyAxisAngle(THREE.Object3D.DEFAULT_UP,e.angle);
      mesh.rotation.set(0,e.angle,0,'YXZ');
      mesh.scale.setScalar(1);
    }
    this.bot.rotation.y=0;
  }
  animate(display,dt){
    const e=this.exit,bot=this.bot;
    if(!e)return;
    this.age+=dt;
    const t=this.age;
    bot.visible=true;
    if(e.type!=='wreck'){
      // A ring-out rolls over the rail. Trapdoors swallow the bot vertically.
      const pit=e.type==='fall';
      const u=Math.min(1,t/(pit?.51:.78));
      const f=pit?0:Math.min(1.38,Math.hypot(e.vx,e.vz)*.22)*u/(Math.hypot(e.vx,e.vz)||1);
      bot.position.set(e.x+f*e.vx,e.base+e.y+(pit?.33:1.22)*Math.sin(u*Math.PI)-u*u*(pit?1:2.3),e.z+f*e.vz);
      bot.rotation.set(u*4.7,e.angle+u*2.7,u*3.4,'YXZ');
      bot.scale.setScalar(1-u*u);
      bot.visible=u<1;
      return;
    }
    bot.visible=t<1.42;
    this.mark.visible=t<1.8;
    this.mark.material.opacity=Math.min(1,Math.max(0,(1.8-t)*2.1));
    if(!bot.visible)return;
    const flash=Math.max(0,1-t/.19);
    this.paint.emissive.setRGB(flash*2,flash*.93,flash*.28);
    this.paint.color.setScalar(.32+.4*flash);
    bot.position.y=e.base+e.y*Math.min(1,Math.max(0,1-(t-.08)/.23));
    const field=display.game.field;
    // Short substeps keep fast tumbling parts above the floor on slower GPUs.
    let left=Math.min(dt,t-.09);
    while(left>0){
      const h=Math.min(1/60,left);
      left-=h;
      for(const part of this.parts){
        const {mesh,radius}=part,q=mesh.position;
        q.x+=part.vx*h;q.z+=part.vz*h;
        for(const k of ['x','z']){
          const bound=field[k]-radius,pos=q[k]+e[k];
          if(Math.abs(pos)>bound){
            q[k]=Math.sign(pos)*bound-e[k];
            part['v'+k]=-Math.sign(pos)*Math.abs(part['v'+k])*.47;
          }
        }
        part.vy-=26*h;q.y+=part.vy*h;
        const bridge=display.game.bridge;
        const floor=e.base&&bridge&&Math.abs(e.z+q.z)<bridge.side?bridge.elevation(e.x+q.x):0;
        const ground=floor-e.base+radius;
        if(q.y<ground&&part.vy<0){
          q.y=ground;part.vy*=-.37;
          part.vx*=.65;part.vz*=.65;part.spin*=.57;
        }
        mesh.rotation.x+=part.spin*h;mesh.rotation.z+=part.spin*.42*h;
        mesh.scale.setScalar(Math.min(1,Math.max(0,(1.42-t)*2.7)));
      }
    }
    if(t>.22)this.smoke(display,e.x,e.z,e.base+.57,t,Math.min(1.22,(1.42-t)*1.68));
    if(t>.08&&t<.48){
      const ctx=display.ctx,p=display.px,[a,b]=display.pos(e.x,e.z,e.base+.65);
      const u=(t-.08)/.4,r=(.72+u*1.87)*p;
      ctx.save();ctx.globalAlpha=(1-u)**2;
      const grad=ctx.createRadialGradient(a,b,0,a,b,r);
      grad.addColorStop(0,'#fffde6');grad.addColorStop(.31,'#fff58a');
      grad.addColorStop(.6,'#ff7826');grad.addColorStop(1,'#ff5b0000');
      ctx.fillStyle=grad;ctx.fillRect(a-r,b-r,2*r,2*r);
      ctx.strokeStyle='#ffce6b';ctx.lineWidth=p*.17;
      ctx.beginPath();ctx.ellipse(a,b,r*1.28,r*.98,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }
}
