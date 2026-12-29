import * as T from './three.js';
(()=>{
const section=document.querySelector('#awakening'),screen=section.firstElementChild;
const canvas=screen.querySelector('canvas'),copy=screen.querySelector('.bot-copy');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.01,100),robot=new T.Group();
scene.add(robot);
let renderer,ready=false,frame=0;
const paint=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
const enamel=paint(0xe4ded1,.26,.31), steel=paint(0x74808c,.83,.28),graphite=paint(0x202630,.52,.42),copper=paint(0xb57c4e,.72,.32);
const lamp=new T.MeshBasicMaterial({color:0xff0101,toneMapped:false});
const paints=[enamel,steel,lamp,graphite];
const head=new T.Group(),right=new T.Group(),left=new T.Group();
head.position.set(0,.11,0);right.position.set(1.28,-.14,0);left.position.set(-1.2,-.14,0);
robot.add(head,right,left);
const glowPoints=[];
const smooth=T.MathUtils.smoothstep, mix=T.MathUtils.lerp;
const dark=new T.Color(0xff0000),white=new T.Color(0xf6fbff);
function texture(stops){
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128);
 for(const [p,col] of stops)g.addColorStop(p,col);
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256);return new T.CanvasTexture(c);
}
const haze=texture([[0,'#ffffff'],[.16,'#ffffffb0'],[.26,'#ffffff53'],[.5,'#ffffff20'],[1,'#ffffff00']]);
const halo=new T.SpriteMaterial({map:haze,toneMapped:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
for(const x of [-.545,.456]){
 const eye=new T.Sprite(halo);eye.position.set(x,1.035,.86);eye.scale.setScalar(1.35);head.add(eye);
 glowPoints.push(eye);
 const lens=new T.Mesh(new T.SphereGeometry(.149,36,20),lamp);lens.position.set(x,1.04,.64);head.add(lens);
}
const shadowMap=texture([[0,'#080b10ef'],[.35,'#0c1117b8'],[.7,'#14182138'],[1,'#14182100']]);
const shadows=[[0,5.4,.9,.48],[-.5,1.6,.29,.84],[.51,1.6,.29,.84]].map(([x,w,h,strength])=>{
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadowMap}));
 scene.add(m);return {m,x,strength}
});
function light(color,power,x,y,z){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
}
scene.add(new T.HemisphereLight(0xfafcff,0x797777,.85));
light(0xfff3dc,2.12,-4,6,5);light(0xaccaff,.6,5,2,3);light(0xffffff,3.8,3,4,-4);
let id=0;
function assemble(geo,m){
 const j=id++;
 if(m===2){geo.dispose();return}
 const mat=[30,38,39,42,43,48,49,24,25].includes(j)?copper:
 [10,11,20,21,22,23,40,41,46,47].includes(j)?graphite:paints[m];
 const parent=[6,7,8,30,37].includes(j)||(j>=40&&j<=49)?head:
 [10,22,25,28,29,34,36,51].includes(j)?right:
 [11,23,24,26,27,33,35,54].includes(j)?left:robot;
 const xyz=geo.attributes.position,colors=[];
 for(let i=0;i<xyz.count;i++){
   const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i);
   let shade=.97+.03*Math.sin(417*x+227*y+191*z);
   if(j===9)shade*=1-.52*smooth(y,-.54,.09);
   if(j===37){
     shade*=.75+.25*smooth(y,.18,.91);
     for(const ex of [-.545,.456])shade*=.46+.54*smooth(Math.hypot(x-ex,y-1.145,z-.64),.17,.42);
   }
   if(j>=12&&j<=21)shade*=.5+.5*smooth(y,-2.59,-2.28);
   colors.push(shade,shade,shade);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));mat.vertexColors=true;
 geo.translate(-parent.position.x,-parent.position.y,-parent.position.z);
 parent.add(new T.Mesh(geo,mat));
}
async function load(){
 const response=await fetch(new URL('newbot.gz',import.meta.url));
 if(!response.ok)throw Error('NewBot '+response.status);
 let bytes=await response.arrayBuffer();
 if(new Uint8Array(bytes)[0]===31)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const data=new DataView(bytes);
 let i=0;
 const u32=()=>{i+=4;return data.getUint32(i-4,true)};
 while(i<bytes.byteLength){
   const m=u32(),n=u32(),k=u32(),v=new Float32Array(n*3),indices=new Uint32Array(k*3);
   for(let j=0;j<v.length;j++,i+=2)v[j]=data.getInt16(i,true)/7000;
   for(let j=0;j<indices.length;j++)indices[j]=u32();
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setIndex(new T.BufferAttribute(indices,1));geo.computeVertexNormals();
   assemble(geo,m);
 }
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.toneMapping=T.ACESFilmicToneMapping;
 const studioRoom=new T.Scene();studioRoom.background=new T.Color(0x44484c);
 for(const [x,y,z] of [[-12,6,10],[9,9,-6],[8,1,12],[-7,1,-12],[1,14,5]]){
   const card=new T.Mesh(new T.PlaneGeometry(x===8?2:8,18),new T.MeshBasicMaterial({color:new T.Color(3,3,3)}));
   card.position.set(x,y,z);card.lookAt(0,0,0);studioRoom.add(card);
 }
 const pm=new T.PMREMGenerator(renderer);
 scene.environment=pm.fromScene(studioRoom,.04,.1,60).texture;
 pm.dispose();studioRoom.children.forEach(c=>{c.geometry.dispose();c.material.dispose()});
 ready=true;canvas.dataset.ready='true';resize();
}
function resize(){
 if(ready&&screen.clientWidth)renderer.setSize(screen.clientWidth,screen.clientHeight,false);
 schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
let last=0,clock=0,phase=0;
function draw(now){
 frame=0;
 const top=section.getBoundingClientRect().top,h=screen.clientHeight,w=screen.clientWidth;
 document.body.classList.toggle('in-awakening',!!h&&top<=2&&top>=-1.06*h);
 if(!h||top>h||top< -section.offsetHeight||document.hidden){last=0;return}
 const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
 const progress=T.MathUtils.clamp(-top/h,0,1);
 if(!motion.matches)clock+=dt;
 const e=motion.matches?Number(progress>.5):progress;
 phase=motion.matches?e:mix(phase,e,1-Math.exp(-12*dt));
 if(Math.abs(e-phase)<.002)phase=e;
 const p=phase;
 const reveal=smooth(p,.08,.94);
 screen.style.setProperty('--light',reveal);
 const words=smooth(p,.57,.98);
 copy.style.opacity=words;
 copy.style.translate='0 '+(36*(1-words))+'px';
 if(!ready)return;
 const aspect=w/h,mobile=aspect<=.9;
 const half=mix(Math.max(1.25,1.18/aspect),mobile?Math.max(4.55,2.67/aspect):Math.max(3.39,4.7/aspect),p);
 Object.assign(cam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
 cam.position.set(0,0,14);cam.updateProjectionMatrix();
 const t=clock,breath=Math.sin(1.66*t),look=Math.sin(.94*t);
 const sway=.06*(1-p);
 robot.position.set(.045*(1-p)+(mobile?0:half*aspect*.465)*p+sway*look,-1.145*(1-p)-(mobile?half*.30:0)*p+.027*breath*(1-p),0);
 robot.rotation.set(.028*p,(-.47+.11*Math.sin(.69*t))*p+.36*Math.sin(Math.PI*p),0,'YXZ');
 head.rotation.set((.04+.068*breath)*p,.25*look*p+.17*Math.sin(Math.PI*p),.066*Math.sin(1.24*t)*p,'YXZ');
 const wave=motion.matches?0:Math.pow(Math.max(0,Math.cos(.85*t)),3);
 right.rotation.set(-(.23+.7*wave)*p,-.15*p,(.16+.06*breath+wave*(.60+.15*Math.sin(6*t)))*p);
 left.rotation.set(-.15*p,0,-(.12+.06*Math.sin(t))*p);
 const shade=smooth(p,.025,.84);
 renderer.toneMappingExposure=1.03*shade;
 for(const mat of [enamel,graphite,steel,copper])mat.visible=p>.025;
 lamp.color.copy(dark).lerp(white,smooth(p,.22,.62));
 halo.color.setHex(0xff271a).lerp(white,smooth(p,.22,.62));
 halo.opacity=(.84+.15*breath)*(1-.61*p);
 for(const eye of glowPoints)eye.scale.setScalar((1.6+.12*breath)*(1-.36*p));
 for(const {m,x,strength} of shadows){
   m.position.set(robot.position.x+x*Math.cos(robot.rotation.y),robot.position.y-2.565,-1.8);
   m.material.opacity=strength*reveal;
 }
 renderer.render(scene,cam);
 if(!motion.matches)schedule();
}
addEventListener('visibilitychange',schedule);
motion.addEventListener('change',schedule);

new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return;
 observer.disconnect();load().catch(err=>{console.error(err);section.hidden=true});
},{rootMargin:'150% 0px'}).observe(section);
addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});
new ResizeObserver(resize).observe(screen);
// Snap only at the two reveal boundaries. Leave the rest of the document scrollable.
let lockedUntil=0,scrollFrame=0;
function glide(to,duration){
 const from=scrollY,start=performance.now();
 cancelAnimationFrame(scrollFrame);
 function step(now){
   const u=motion.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
   const p=u*u*u*(10+u*(6*u-15));
   scrollTo({top:from+(to-from)*p,behavior:'instant'});
   if(u<1)scrollFrame=requestAnimationFrame(step);
   else scrollFrame=0;
 }
 step(start);
}
addEventListener('keydown',event=>{
 if(scrollFrame&&['Escape','PageUp','PageDown','Home','End','ArrowDown','ArrowUp'].includes(event.key)){
   cancelAnimationFrame(scrollFrame);scrollFrame=0;lockedUntil=0;
 }
});
function advance(delta){
 if(!section.offsetHeight||Math.abs(delta)<2)return false;
 const top=section.getBoundingClientRect().top,h=screen.clientHeight;
 if(top>=h||top<=-2*h)return false;
 if(performance.now()<lockedUntil)return true;
 let target;
 if(delta>0&&top>3&&top<h*.98)target=0;
 else if(delta>0&&top<=3&&top>-.93*h)target=h;
 else if(delta<0&&top<-h-4&&top>-1.85*h)target=h;
 else if(delta<0&&top<=-4&&top>=-h-4)target=0;
 else return false;
 const duration=Math.abs(top+target)>.8*h?1450:930;
 lockedUntil=performance.now()+(motion.matches?180:duration+40);
 glide(scrollY+top+target,duration);
 return true;
}
addEventListener('wheel',e=>{
 if(!e.ctrlKey&&!e.shiftKey&&e.cancelable&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&advance(e.deltaY))e.preventDefault();
},{passive:false});
let y0=null;
window.addEventListener('touchstart',e=>{y0=e.touches.length===1?e.touches[0].clientY:null},{passive:true});
window.addEventListener('touchmove',e=>{
 if(y0===null||e.touches.length!==1||!e.cancelable)return;
 const dy=y0-e.touches[0].clientY;
 if(Math.abs(dy)>3&&advance(dy))e.preventDefault();
},{passive:false});
})();
