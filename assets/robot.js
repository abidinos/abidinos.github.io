import * as T from './three.js';

const stage=document.querySelector('#stage'), canvas=stage.querySelector('canvas');
const caption=document.querySelector('.model-caption'), pause=document.querySelector('#pause-visual');
const modes=document.querySelectorAll('.mode'), motion=matchMedia('(prefers-reduced-motion: reduce)');
const scene=new T.Scene(), camera=new T.OrthographicCamera(-24,24,24,-24,.1,250);
const root=new T.Group();
scene.add(root);
const groups={};
for(const id of ['head','shell','wheelL','wheelR','armL','armR','pi','motorL','motorR']){
  groups[id]=new T.Group();
  root.add(groups[id]);
}
const {head,pi}=groups;
function surface(color,metalness=.25,roughness=.39){
  return new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
}
const materials={
  red:surface(0xc41e2e,.56,.23), blue:surface(0x263e59,.66,.24),
  silver:surface(0xc2d2e2,.58), ink:surface(0x152338),steel:surface(0x617287,.78,.22),
  rubber:surface(0x202633,.04,.8),eye:new T.MeshBasicMaterial({color:0xcbffff,side:T.DoubleSide})
};
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y,z);parent.add(m);return m;
}
// Blender mesh batches, little-endian name/count followed by quantized positions and normals.
async function loadRobot(){
  const response=await fetch(new URL('robot.bin.gz',import.meta.url));
  if(!response.ok)throw Error(response.status);
  let data=await response.arrayBuffer();
  if(new Uint8Array(data)[0]===31){
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    data=await new Response(stream).arrayBuffer();
  }
  const view=new DataView(data);
  for(let offset=0;offset<data.byteLength;){
    const [id,key]=new TextDecoder().decode(new Uint8Array(data,offset,16)).replaceAll('\0','').split(' ');
    const count=view.getUint32(offset+16,true);offset+=20;
    const raw=new Int16Array(data,offset,count*6);offset+=count*12;
    const pos=new Float32Array(count*3), normals=new Int16Array(count*3);
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      pos[3*i+j]=raw[6*i+j]/700;
      normals[3*i+j]=raw[6*i+j+3];
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    if(id==='head')geo.translate(0,-5,-3.5 + (key === 'eye' ? .12 : 0));
    if(key!=='eye')mesh(groups[id],geo,materials[key]);else geo.dispose();
  }
}
function light(color,power,x,y,z){
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
}
scene.add(new T.HemisphereLight(0xe2efff,0xa7abcd,.83));
light(0xffebd9,1.95,-5,8,6);
light(0x87d6ff,3.2,3,5,-5);
light(0xb5dfff,1.45,6,1,4);
function gradient(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.48,'#ffffff84');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
const map=gradient();
const glow=new T.SpriteMaterial({map,color:0x56efff,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
// Large luminous panels give the paint and machined edges real reflections.
function studio(renderer,sceneForLight=scene){
  const room=new T.Scene();
  room.background=new T.Color(0x23334b);
  for(const [x,y,z,w,h,power] of [[-20,14,12,12,23,5],[15,8,18,5,24,3],[0,23,-6,32,11,4],[0,-14,12,24,3,.8],[10,4,-18,8,22,6],[-15,1,-12,6,18,3]]){
    const card=mesh(room,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(power*.83,power*.94,power)}),x,y,z);
    card.lookAt(0,0,0);
  }
  const pm=new T.PMREMGenerator(renderer);
  sceneForLight.environment=pm.fromScene(room,.04,.1,70,{size:128}).texture;
  sceneForLight.environmentIntensity=.69;
  pm.dispose();
  room.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});
}
function optics(){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');ctx.translate(256,256);
  const lens=ctx.createRadialGradient(0,0,0,0,0,256);
  for(const [p,color] of [[0,'#0c2039'],[.32,'#031027'],[.36,'#154463'],[.39,'#85ffff'],[.45,'#168abe'],[.6,'#113959'],[.72,'#189ac9'],[.76,'#d9ffff'],[.81,'#6cffff'],[.86,'#098ab5'],[.9,'#09263c'],[1,'#020819']])lens.addColorStop(p,color);
  ctx.fillStyle=lens;ctx.fillRect(-256,-256,512,512);
  for(let i=0;i<96;i++){
    ctx.rotate(Math.PI/48);
    ctx.fillStyle=i%4?'#7eeaff66':'#d5ffffcc';ctx.fillRect(-1,128,2,i%4?18:36);
  }
  const sheen=ctx.createLinearGradient(0,-230,0,25);
  sheen.addColorStop(0,'#ceefff70');sheen.addColorStop(1,'#ceefff00');
  ctx.fillStyle=sheen;ctx.beginPath();ctx.ellipse(-16,-88,211,133,-.31,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffffed';ctx.beginPath();ctx.arc(-59,-68,24,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#b6faff';ctx.beginPath();ctx.arc(-16,-41,9,0,Math.PI*2);ctx.fill();
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  materials.eye.map=texture;
  for(const [x,z] of [[-5.48,7.18],[5.79,6.88]]){
    const socket=new T.Group();head.add(socket);socket.position.set(x,3.97,z+.12);socket.rotation.y=.0265;
    mesh(socket,new T.TorusGeometry(3.59,.23,12,64),materials.steel);
    mesh(socket,new T.TorusGeometry(3.32,.09,10,64),materials.silver,0,0,.09);
    mesh(socket,new T.CircleGeometry(3.32,80),materials.eye,0,0,.1);
    const halo=new T.Sprite(glow);halo.scale.setScalar(11);halo.position.z=1;socket.add(halo);
  }
}
optics();
const deck=new T.Group();scene.add(deck);
for(const [radius,width,opacity] of [[20,.055,.47],[20.6,.035,.23],[17,.05,.18]]){
  const line=mesh(deck,new T.RingGeometry(radius-width,radius+width,128),new T.MeshBasicMaterial({color:0x6bcaff,transparent:true,opacity,depthWrite:false}));
  line.rotation.x=-Math.PI/2;
}
const contact=[];
for(const side of [-1,1]){
  const pad=mesh(deck,new T.PlaneGeometry(8,12),new T.MeshBasicMaterial({map,color:0x01040b,transparent:true,depthWrite:false}),16*side,.04,.6);
  pad.rotation.x=-Math.PI/2;contact.push(pad);
}
// Small illuminated status strip on the front access panel.
const led=new T.MeshBasicMaterial({color:0x65efff});
box(groups.shell,materials.ink,0,-2.8,12.35,4.8,.72,.19);
for(let n=-2;n<=2;n++)box(groups.shell,led,n*.8,-2.8,12.47,.54,.24,.1);

const shadow=mesh(scene,new T.PlaneGeometry(46,14),new T.MeshBasicMaterial({map,color:0x020817,transparent:true,opacity:.94,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;
// Illustrative electronics and geared motors, separate from the source mesh.
const gold=surface(0xffb844,.45), green=surface(0x11946b,.1);
function box(parent,mat,x,y,z,w,h,d){return mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z)}
box(pi,green,0,0,0,14,.4,9);
box(pi,materials.silver,-1,.45,0,3,.55,3);
box(pi,materials.ink,2,.45,1,1.7,.45,2.5);
box(pi,materials.ink,-1,.4,-3.6,10,.45,.8);
for(let i=0;i<20;i++)for(const z of [-3.8,-3.4])box(pi,gold,i*.48-5.6,.88,z,.16,.92,.16);
for(const z of [-2.8,0,2.8]){
  box(pi,materials.silver,5.7,1,z,3,1.9,2.3);
  box(pi,materials.ink,5.7,1,z+1.16,2.4,1.2,.1);
}
for(const x of [-5,-2.5,0])box(pi,materials.silver,x,.54,4,1.65,.7,1.3);
for(const side of ['L','R']){
  const sign=side==='L'?-1:1;
  for(const [x,r,len,mat] of [[0,2.25,5,materials.silver],[2.8,2.4,1.8,gold],[4.6,.65,2,materials.steel],[-2.7,2.1,.8,materials.ink]]){
    mesh(groups['motor'+side],new T.CylinderGeometry(r,r,len,32),mat,x*sign).rotation.z=Math.PI/2;
  }
}
let renderer,open=false,paused=motion.matches,visible=true,amount=0,time=0,last=0,frame=0,aspect=1;
function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  aspect=w/h;renderer.setSize(w,h,false);request();
}
const flipButton=document.querySelector('#flip');
let stunt=null,nextJump=3.6,sequence=0,spinTime=0;
let pointer=null, suppressClick=false, manualYaw=null;
let releaseAt=0;
function resumeOrbit(){
  manualYaw=null;releaseAt=0;last=0;request();
}
function scheduleReturn(){
  releaseAt=performance.now()+1000;
  request();
}
function turnTo(yaw){
  manualYaw=yaw;
  scheduleReturn();
}
function bindRotation(){
  stage.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||pointer)return;
    releaseAt=Infinity;
    suppressClick=false;
    pointer={id:event.pointerId,x:event.clientX,yaw:root.rotation.y};
    try{stage.setPointerCapture(event.pointerId)}catch{}
  });
  function move(event){
    if(event.pointerId!==pointer?.id)return;
    const dx=event.clientX-pointer.x;
    if(!suppressClick&&Math.abs(dx)<3)return;
    suppressClick=true;
    stage.classList.add('dragging');
    turnTo(pointer.yaw+dx*2*Math.PI/stage.clientWidth);
  }
  stage.addEventListener('pointermove',move);
  function release(event){
    if(event.type==='pointerup')move(event);
    if(event.pointerId!==pointer?.id)return;
    if(event.type==='pointerup'&&event.pointerType==='touch'&&!suppressClick){
      suppressClick=true;
      setMode(!open);
    }
    pointer=null;scheduleReturn();
    stage.classList.remove('dragging');
    last=0;request();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
  const cancelDrag=()=>{
    if(!pointer)return;
    pointer=null;stage.classList.remove('dragging');scheduleReturn();
  };
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('pointerup',release);
  document.addEventListener('visibilitychange',cancelDrag);
  stage.addEventListener('click',event=>{
    if(!suppressClick||event.detail===0)setMode(!open);
    suppressClick=false;
  });
  stage.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='Home'){resumeOrbit();return}
    turnTo((manualYaw??root.rotation.y)+(event.key==='ArrowRight'?1:-1)*Math.PI/12);
  });
}
function launch(flip){
  stunt={age:0,flip,duration:flip?1.23:.74};
  flipButton.disabled=true;
}
function pose(dt,e){
  const idle=1-e;
  if(!pointer&&manualYaw===null&&!paused&&!open&&!stunt&&e===0&&time>=nextJump)launch(sequence++%2===1);
  let lift=0,roll=0,compression=0,wide=0,tuck=0;
  if(stunt){
    const {duration,flip}=stunt;
    if(!paused&&!pointer)stunt.age+=dt;
    const t=stunt.age, start=.45, end=start+duration;
    const u=T.MathUtils.clamp((t-start)/duration,0,1);
    const air=4*u*(1-u);
    lift=(flip?13:7)*air;
    wide=T.MathUtils.smootherstep(t,0,.53)*(1-T.MathUtils.smootherstep(t,end,end+.55))*(flip?1:.55);
    if(t<start)compression=2.6*Math.sin(Math.PI*t/start)**2;
    if(t>end)compression=2.3*Math.sin((t-end)*12)*Math.exp(-7*(t-end));
    tuck=air*(flip?2.7:1.5);
    roll=flip?-Math.PI*2*(u-.095*Math.sin(2*Math.PI*u)):-.11*Math.sin(u*Math.PI*2)*air;
    if(t>end+.6){stunt=null;nextJump=time+6.5;flipButton.disabled=open}
  }
  const spin=T.MathUtils.smootherstep(spinTime%17,9,12.4);
  const yaw=(-.52+.23*Math.sin(time*.92))*(1+.54*wide)+(spin-Math.round(spin))*Math.PI*2;
  const target=yaw*idle-.22*e;
  if(performance.now()>=releaseAt&&!pointer&&!paused&&!open&&manualYaw!==null){
    const delta=target-manualYaw,arc=Math.atan2(Math.sin(delta),Math.cos(delta));
    if(Math.abs(arc)<.005){manualYaw=null;releaseAt=0}
    else manualYaw+=arc*(1-Math.exp(-9*dt));
  }
  root.rotation.set(roll,manualYaw??target,0,'YXZ');
  root.position.y=lift-compression;
  head.position.set(0,5+14*e-.32*compression,3.5);
  head.rotation.y=idle*(1-wide)*(.28*Math.sin(time*1.21)+.13*Math.sin(time*2.2));
  head.rotation.x=-.13*wide+.026*Math.sin(time*1.7)*idle;
  const pulse=.5+.5*Math.cos(time*2.2);
  glow.opacity=.08+.18*pulse+.13*wide;
  materials.eye.color.setScalar(.73+.65*pulse+.6*wide);
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1;
    groups['wheel'+side].position.set(sign*(6*e-tuck*.52),-11*e+compression+tuck,0);
    groups['arm'+side].position.set(sign*(7*e-tuck*.34),.55*(compression+tuck),0);
  }
  deck.rotation.y=root.rotation.y;
  shadow.position.y=deck.position.y=-17.1-11*e;
  shadow.material.opacity=.95-lift*.054;
  shadow.scale.setScalar(1+lift*.022);
  contact.forEach((m,i)=>{m.material.opacity=Math.max(0,1-lift*.36);m.position.x=(i?1:-1)*(16+6*e)});
  return wide;
}

function draw(now){
  frame=0;
  const dt=last?Math.min(.06,(now-last)/1000):0;last=now;
  if(!pointer&&!paused&&!open&&amount===0){
    time+=dt;
    if(!stunt&&manualYaw===null)spinTime+=dt;
  }
  amount=motion.matches?Number(open):T.MathUtils.clamp(amount+(open&&!stunt?1:-1)*dt*1.15,0,1);
  const e=amount*amount*(3-2*amount),idle=1-e;
  const wide=pose(dt,e);
  pi.position.set(0,10*e,2);pi.rotation.x=.54*e;pi.visible=e>.08;
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1;
    const motor=groups['motor'+side];motor.visible=e>.09;
    motor.position.set(sign*(5+5*e),-4-12*e,0);
  }
  
  const half=Math.max(22.6+8*wide,(22+4*wide)/aspect)*idle+Math.max(36,32/aspect)*e;
  Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
  camera.position.set(0,19-9*e,100);camera.lookAt(0,1.2*e+6*wide,0);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  flipButton.disabled=!!stunt||paused||open||amount>0;
  stage.classList.toggle('open',e>.94);
  if(amount!==Number(open)||(!paused&&(!open||stunt)))request();
}
function setMode(value){
  open=value;scheduleReturn();

  if(value&&paused&&stunt){stunt=null;nextJump=time+4}
  flipButton.disabled=value||paused||amount>0;
  stage.setAttribute('aria-pressed',String(open));
  stage.setAttribute('aria-label',open?'Reassemble robot':'Show robot components');
  caption.textContent=open?'Drag to rotate · Click to reassemble · Illustrative Pi 5 and motors':'Drag to rotate · Click to explore';
  modes.forEach(b=>{
    const on=(b.dataset.mode==='exploded')===open;
    b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
  });
  last=0;request();
}
function setPause(value){
  paused=value;scheduleReturn();last=0;if(paused&&open)stunt=null;
  pause.setAttribute('aria-pressed',String(value));
  pause.setAttribute('aria-label',value?'Resume robot animation':'Pause robot animation');
  pause.firstElementChild.classList.toggle('play',value);pause.lastElementChild.textContent=value?'PLAY':'PAUSE';request();
}
async function init(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  studio(renderer);
  await loadRobot();
  flipButton.onclick=()=>{if(!flipButton.disabled){launch(true);request()}};
  bindRotation();
  modes.forEach(b=>b.onclick=()=>setMode(b.dataset.mode==='exploded'));
  pause.onclick=()=>setPause(!paused);
  motion.addEventListener('change',()=>setPause(motion.matches));
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(!visible){pointer=null;manualYaw=null;stage.classList.remove("dragging")}request()}).observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;request()});
  resize();setPause(paused);stage.dataset.ready='true';
}
init().catch(err=>{
  console.error(err);canvas.hidden=true;stage.disabled=true;stage.classList.add('fallback');
  stage.closest('.hero-visual').querySelector('.visual-foot').hidden=true;
  caption.textContent='Robot design · Blender';
});



import './awakening.js';
