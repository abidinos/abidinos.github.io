/* All visuals are original schematic illustrations. No actual prototype is implied. */
'use strict';
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b-a)*t;
const accent = '#75b8ff';
const mono = 'ui-monospace, Consolas, monospace';
function fit(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(rect.width*dpr), h=Math.round(rect.height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const ctx=canvas.getContext('2d'); if (!ctx) return null;
  ctx.setTransform(dpr,0,0,dpr,0,0); return [ctx,rect.width,rect.height];
}
function polygon(ctx, pts, fill, stroke, lineWidth=1){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}}
function path(ctx, pts, color, width=1, dash=[]){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function rounded(ctx,x,y,w,h,r,fill,stroke,width=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function circle(ctx,x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function ellipse(ctx,x,y,rx,ry,fill,stroke,width=1,rotation=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function label(ctx, text,x,y,color='#8c9aae',size=10,align='left',weight='500'){ctx.font=`${weight} ${size}px ${mono}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y);}
// Project visuals: intentionally illustrated as design concepts, not photographs.
function drawArt(canvas,type){
  const fr=fit(canvas);if(!fr)return;const [ctx,w,h]=fr;
  const palette={space:['#08142b','#163764','#9bcfff'],parky:['#0a182c','#213c6a','#a8d9ff'],hoverboard:['#0b172b','#1b3f70','#9bd0ff'],linux:['#0f141d','#1c2739','#9ebde9'],gesture:['#121d24','#24354b','#91d4ff'],robot:['#191f25','#263648','#7ab3ef'],ai:['#1b1b27','#3a354b','#e0bdff']}[type];
  const grd=ctx.createRadialGradient(w*.5,h*.5,5,w*.5,h*.5,w*.72);grd.addColorStop(0,palette[1]);grd.addColorStop(1,palette[0]);ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#c4d9f50b';ctx.lineWidth=1;for(let x=0;x<w;x+=25)path(ctx,[[x,0],[x,h]],'#c4d9f50c');for(let y=0;y<h;y+=25)path(ctx,[[0,y],[w,y]],'#c4d9f50c');
  ctx.save();const s=Math.min(w/580,h/300);ctx.translate(w/2,h/2);ctx.scale(s,s);const A=palette[2];
  for(let r of [75,105,135])ellipse(ctx,0,12,r*1.35,r*.85,null,A+'27',1);
  path(ctx,[[-260,0],[260,0]],A+'18');path(ctx,[[0,-130],[0,130]],A+'18');
  if(type==='space'){
    // Conceptual orbital illustration; no actual orbital trajectory or mission parameters.
    const earth=ctx.createRadialGradient(-186,92,12,-160,115,160);earth.addColorStop(0,'#94dcff');earth.addColorStop(.32,'#2f81d6');earth.addColorStop(.65,'#17366b');earth.addColorStop(1,'#071327');
    circle(ctx,-179,110,158,earth,'#84bfff99',1.8);
    for(let r of [132,161,194])ellipse(ctx,-104,65,r*1.3,r*.54,null,'#92c5ff60',1,-.26);
    path(ctx,[[-240,10],[-121,-36],[48,-51],[214,-87]],'#75b8ff6a',1.5,[6,6]);
    const satellite=(x,y)=>{polygon(ctx,[[x-28,y-33],[x+34,y-18],[x+21,y+35],[x-37,y+20]],'#355c91','#a6d8ff',1.5);polygon(ctx,[[x-28,y-33],[x-12,y-42],[x+50,y-26],[x+34,y-18]],'#7c9ebd','#a9d8ff');polygon(ctx,[[x+34,y-18],[x+50,y-26],[x+36,y+28],[x+21,y+35]],'#18355a','#98c8fb');for(let i=0;i<3;i++){path(ctx,[[x-28+i*5,y-33+i*18],[x+34-i*5,y-18+i*18]],'#d4e7ff75');}polygon(ctx,[[x-43,y-16],[x-123,y-37],[x-136,y-2],[x-56,y+19]],'#183f86','#9bd3ff',1.5);polygon(ctx,[[x+51,y-2],[x+128,y+18],[x+115,y+52],[x+38,y+31]],'#183f86','#9bd3ff',1.5);for(let i=0;i<4;i++){const dx=i*18;path(ctx,[[x-123+dx,y-37+dx*.26],[x-136+dx,y-2+dx*.26]],'#6298d68f');path(ctx,[[x+51+dx,y-2+dx*.26],[x+38+dx,y+31+dx*.26]],'#6298d68f');}circle(ctx,x-4,y-4,11,'#0c1e38','#e2f5ff',1.6);circle(ctx,x-4,y-4,4,'#8ec4ff');};
    satellite(54,-30);for(let i=0;i<18;i++){const x=-240+(i*79)%495,y=-123+(i*43)%190;ctx.save();ctx.translate(x,y);ctx.rotate(i*.91);ctx.fillStyle=i%4===0?'#d4eaff':'#6d97c630';ctx.fillRect(-2,-2,i%4===0?5:3,i%4===0?9:3);ctx.restore();}
    label(ctx,'3U CONCEPT',175,-116,'#b9e1ff',10);label(ctx,'ORBITAL SPACE',-220,128,'#b9e1ff',9);path(ctx,[[86,-51],[151,-88],[224,-88]],'#91c4fca0',1,[4,5]);label(ctx,'OBSERVATION',224,-103,'#b9e1ff',9,'right');
  }else if(type==='parky'){
    rounded(ctx,-233,-105,324,207,9,'#101e35','#a5d0ff',1.4);label(ctx,'PARKING VIEW / CCTV',-214,-87,A,11);for(let i=0;i<5;i++){const x=-212+i*57;for(let j=0;j<2;j++){const y=-65+j*76;rounded(ctx,x,y,48,65,3,'#1b314f','#94b7e480');if((i+j*2)%3!==0){rounded(ctx,x+8,y+6,32,53,8,'#6580a0','#bce3ff');rounded(ctx,x+12,y+16,24,27,4,'#20334b');rounded(ctx,x+4,y+2,40,61,4,null,'#7bbcff',1.5);}else{path(ctx,[[x+11,y+33],[x+37,y+33]],'#a0c8f9');}}}rounded(ctx,119,-70,115,145,7,'#132641','#98bded',1.5);label(ctx,'OCCUPANCY',176,-51,A,10,'center');for(let i=0;i<3;i++){rounded(ctx,135,-26+i*28,83,17,3,i===1?'#284e81':'#182e4a');label(ctx,i===1?'AVAILABLE':'OCCUPIED',176,-18+i*28,'#c4dcff',9,'center');}path(ctx,[[91,0],[118,0]],A,1.3,[4,4]);label(ctx,'ILLUSTRATIVE FRAME',-217,125,A,9);label(ctx,'CENTRAL PROCESSING',232,99,A,9,'right');
  }else if(type==='hoverboard'){
    const wheels=[[-88,48],[75,48]];ellipse(ctx,-7,90,147,29,'#051122aa',A+'32');for(const [x,y] of wheels){ellipse(ctx,x,y,25,40,'#0a162b','#9dcaff',1.3);ellipse(ctx,x,y,13,24,'#587dad','#b8deff');circle(ctx,x,y,5,'#b3daff');}polygon(ctx,[[-112,-5],[-54,-51],[114,-19],[62,34]],'#254c83','#a7d1ff',1.8);polygon(ctx,[[-112,-5],[62,34],[62,51],[-112,12]],'#10233f','#6da0da');polygon(ctx,[[62,34],[114,-19],[114,-2],[62,51]],'#182d50','#8cbaeb');rounded(ctx,-35,-34,61,34,4,'#172b49','#8bc9ff',1.2);for(let i=0;i<6;i++)path(ctx,[[-29+i*9,-30],[-29+i*9,-4]],'#6da6e0');circle(ctx,88,-5,8,'#75b8ff','#dbf1ff');circle(ctx,72,7,7,'#75b8ff','#dbf1ff');rounded(ctx,-221,-95,72,47,7,'#172e4f','#a8d1ff',1.4);label(ctx,'GESTURE',-185,-71,A,10,'center');for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-142,-70,12+i*11,-.65,.65);ctx.strokeStyle='#98d2ff';ctx.lineWidth=1.3;ctx.stroke();}path(ctx,[[-112,-70],[-65,-70],[-24,-34]],A,1,[4,4]);label(ctx,'ESP-NOW',-90,-83,A,10,'center');path(ctx,[[111,-14],[164,-55],[224,-55]],A,1,[4,4]);label(ctx,'OBSTACLE SENSING',224,-68,A,9,'right');path(ctx,[[95,30],[163,77],[220,77]],A,1,[4,4]);label(ctx,'LIGHT / SOUND',220,92,A,9,'right');
  }else if(type==='linux'){
    // PCB and terminal connected by etched signal paths.
    const board=[[-218,45],[-101,-77],[64,-3],[-52,119]];polygon(ctx,board.map(([x,y])=>[x,y+8]),'#141f2f',A+'a0');polygon(ctx,board,'#27374d',A);
    for(let i=0;i<10;i++){const x=-195+i*12,y=45-i*12;path(ctx,[[x,y],[x+43,y+20],[x+62,y+2],[x+94,y+17]],i%3===0?A+'b0':A+'55',1.4);circle(ctx,x,y,2.4,'#8cafd0');}
    polygon(ctx,[[-119,-26],[-79,-66],[-21,-40],[-60,0]],'#151e2c','#b1c1d7',1.5);polygon(ctx,[[-111,-27],[-78,-59],[-31,-39],[-62,-7]],'#3a4a63','#6d7e97');
    for(let i=0;i<5;i++)polygon(ctx,[[-153+i*14,54-i*14],[-141+i*14,42-i*14],[-126+i*14,49-i*14],[-138+i*14,61-i*14]],'#99acc2',A+'a0');
    for(let i=0;i<3;i++){const x=-125+i*22;polygon(ctx,[[x,77-i*22],[x+20,57-i*22],[x+43,68-i*22],[x+23,88-i*22]],'#8793a3','#b4cbe088');}
    rounded(ctx,-4,-89,220,151,7,'#0b1018','#768cad',1.5);rounded(ctx,5,-81,202,23,4,'#1f2734');for(let i=0;i<3;i++)circle(ctx,15+i*10,-70,2.8,i===0?'#f5ac75':i===1?'#8eb2d5':'#8eaed8');label(ctx,'arm64 / boot',105,-70,A,10,'center');
    ['U-Boot > boot','[ OK ] Starting kernel','[ OK ] Mounting rootfs','anass@arm64:~$ _'].forEach((t,i)=>label(ctx,t,15,-42+i*22,i===3?A:'#a2aec0',11));
    path(ctx,[[-42,5],[-9,5],[-9,-18]],A,1.3,[4,4]);label(ctx,'ARM64',-180,118,A,9);label(ctx,'BOOT → KERNEL → USERSPACE',208,89,A,9,'right');
  }else if(type==='gesture'){
    // Stylized glove sensing architecture.
    const hand=[[-74,117],[-95,67],[-132,23],[-133,-2],[-123,-11],[-105,0],[-79,26],[-76,-61],[-68,-84],[-51,-87],[-43,-71],[-43,-13],[-30,-109],[-17,-119],[-2,-111],[1,-92],[-1,-17],[13,-100],[24,-109],[37,-101],[39,-80],[33,-11],[49,-70],[62,-72],[73,-62],[69,-34],[56,49],[39,89],[34,117]];
    polygon(ctx,hand,'#203342','#afd5eb',1.8);polygon(ctx,[[-60,22],[-40,-3],[32,-3],[50,23],[33,67],[-42,65]],'#2c465a',A+'aa',1.1);
    rounded(ctx,-42,17,70,43,5,'#122532','#7aaed5',1.4);rounded(ctx,-22,24,29,25,3,'#52839a',A);for(let i=0;i<6;i++){ctx.fillStyle='#a8bed7';ctx.fillRect(-36+i*10,12,4,8);ctx.fillRect(-36+i*10,57,4,8);}label(ctx,'IMU',-7,36,'#c4f2ff',10,'center','700');
    [[-58,-66],[-16,-97],[24,-85],[57,-49],[-118,5]].forEach(([x,y],i)=>{path(ctx,[[x,y],[x,y+21],[-4+i*3,6],[-4+i*3,17]],A+'b0',1.1,[5,3]);circle(ctx,x,y,6,'#213a4c',A,1.4);circle(ctx,x,y,2,A);});
    rounded(ctx,-55,87,82,28,3,'#132731',A+'80');label(ctx,'ESP32',-14,102,A,11,'center','700');
    path(ctx,[[31,40],[95,40],[125,13],[205,13]],A+'a0',1);circle(ctx,205,13,3,A);label(ctx,'6-AXIS IMU',205,0,A,10,'right');
    path(ctx,[[30,101],[112,101],[141,67],[211,67]],A+'80',1);label(ctx,'GESTURE DATA',211,55,A,10,'right');
    for(let k=0;k<2;k++){const a=[];for(let i=0;i<=55;i++)a.push([105+i*2.4,-66+k*25+Math.sin(i*.23+k)*8+Math.sin(i*.65)*3]);path(ctx,a,k===0?A:'#6c91b9',1.3);}label(ctx,'SIGNAL / XYZ',237,-94,A,9,'right');
  }else if(type==='robot'){
    // Three-tier circular robot chassis, side wheels and support standoffs.
    const dark='#1e2935', edge=A+'ac';ellipse(ctx,0,95,180,37,'#0b0f1555',A+'22');
    const wheel=(x,y)=>{ellipse(ctx,x,y,25,38,'#0d1218','#577495',1.4,-.17);ellipse(ctx,x-6,y,14,24,'#2a323d','#7795b7',1,-.17);circle(ctx,x-8,y,5,'#86a6c9');for(let j=0;j<6;j++)path(ctx,[[x+11,y-26+j*10],[x+22,y-23+j*10]],'#52657a',1.4)};
    wheel(-134,47);wheel(133,50);
    function disc(y,r,ry){ellipse(ctx,0,y+7,r,ry,dark,edge,1.3);ellipse(ctx,0,y,r,ry,'#344559',edge,1.5);ellipse(ctx,0,y,r-9,ry-4,'#242f3d',A+'66');}
    disc(64,134,39);for(const x of [-91,91]){path(ctx,[[x,53],[x,-13]],'#a0bdd8',5);circle(ctx,x,52,5,'#b5cee7');}
    disc(9,134,39);for(const x of [-77,77]){path(ctx,[[x,-2],[x,-59]],'#a0bdd8',5);circle(ctx,x,-2,5,'#b5cee7');}
    disc(-50,126,38);rounded(ctx,-48,-84,96,57,5,'#3a4e65',A+'aa');rounded(ctx,-37,-74,74,35,3,'#141d2b','#80a0c3');for(let i=0;i<7;i++)path(ctx,[[-32+i*10,-67],[-32+i*10,-46]],'#4d617a',1);rounded(ctx,-13,-61,26,16,2,'#8aa1bb',A);
    for(const x of [-92,92]){rounded(ctx,x-14,-50,28,14,5,'#242e3d',A+'b0');circle(ctx,x-7,-43,4,'#a5c2e3');circle(ctx,x+7,-43,4,'#a5c2e3');}
    path(ctx,[[94,-62],[153,-86],[244,-86]],A+'aa',1,[4,3]);label(ctx,'SENSOR / IO',244,-100,A,9,'right');path(ctx,[[-110,9],[-164,-19],[-242,-19]],A+'aa',1,[4,3]);label(ctx,'PAYLOAD BAY',-242,-34,A,9);path(ctx,[[142,55],[192,80],[245,80]],A+'aa',1,[4,3]);label(ctx,'DRIVE WHEEL',245,94,A,9,'right');
  }else{
    // A fictional, explicitly conceptual companion with a black display.
    ellipse(ctx,0,105,139,25,'#0c101858',A+'20');rounded(ctx,-101,-24,202,126,30,'#262e42','#a5a2c2',1.5);rounded(ctx,-86,-16,172,105,27,'#343e55','#b5b0d0',1.6);rounded(ctx,-66,-105,132,111,25,'#5e637b','#c7c1dc',2);rounded(ctx,-53,-92,106,85,18,'#101c27','#a1b5c6',1.5);
    const glow=ctx.createRadialGradient(0,-48,5,0,-48,65);glow.addColorStop(0,'#aad7ff25');glow.addColorStop(1,'#aad7ff00');ctx.fillStyle=glow;ctx.fillRect(-50,-90,100,80);ellipse(ctx,-20,-52,7,12,'#a8c4ef');ellipse(ctx,20,-52,7,12,'#a8c4ef');path(ctx,[[-12,-34],[-4,-29],[4,-29],[12,-34]],'#a8c4ef',2.7);circle(ctx,0,-103,3,'#d1dcea');rounded(ctx,-43,25,86,42,14,'#162533','#a5a7c655');for(let i=0;i<11;i++){let y=13+Math.sin(i*.8)*9;rounded(ctx,-31+i*6,47-y/2,3,y,1.5,'#e0bdff',null);}rounded(ctx,-107,16,22,53,9,'#4c5772','#9b9bb6');rounded(ctx,85,16,22,53,9,'#4c5772','#9b9bb6');
    for(let r of [37,50,63]){ctx.beginPath();ctx.arc(0,-105,r,Math.PI*1.15,Math.PI*1.85);ctx.strokeStyle=A+'74';ctx.lineWidth=1.4;ctx.stroke();}
    path(ctx,[[66,-53],[114,-69],[225,-69]],A+'a0',1,[4,3]);label(ctx,'HUMAN INTERACTION',225,-84,A,9,'right');path(ctx,[[-85,50],[-143,50],[-172,79],[-242,79]],A+'a0',1,[4,3]);label(ctx,'EDGE PROCESSING',-242,65,A,9);path(ctx,[[107,42],[158,42],[186,16],[234,16]],A+'a0',1,[4,3]);label(ctx,'SENSE / RESPOND',234,3,A,9,'right');
  }
  ctx.restore();
}
const artObserver=new ResizeObserver(entries=>entries.forEach(e=>drawArt(e.target,e.target.dataset.art)));
$$('canvas[data-art]').forEach(canvas=>{artObserver.observe(canvas);drawArt(canvas,canvas.dataset.art);});

// Page motion: progressively enhanced; content remains readable without JS.
if(!reduce.matches){document.documentElement.classList.add('js-motion');const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -24px 0px'});$$('.reveal').forEach((el,i)=>{el.style.transitionDelay=`${Math.min(i%2,1)*65}ms`;io.observe(el);});}
let scrollQueued=false;const progress=$('.scroll-progress');const navLinks=$$('#nav a');const sections=navLinks.map(a=>$(a.getAttribute('href')));
function updateScroll(){scrollQueued=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;if($("#main").hidden){navLinks.forEach(a=>{const on=a.hash==="#work";a.classList.toggle("active",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});return;}let active=-1;sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.34)active=i;});if($('#contact').getBoundingClientRect().top<innerHeight*.34)active=-1;navLinks.forEach((a,i)=>{a.classList.toggle('active',active===i);if(active===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateScroll);}},{passive:true});updateScroll();
const menu=$('.menu-button'),nav=$('#nav');function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open');}menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open);});navLinks.forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
if(!reduce.matches&&matchMedia('(pointer:fine)').matches){$$('.magnetic').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.07}px,${(e.clientY-r.top-r.height/2)*.12}px)`;});el.addEventListener('pointerleave',()=>el.style.transform='');});}
const filters=$$('.filter'),cards=$$('.project-card');filters.forEach(btn=>btn.addEventListener('click',()=>{const filter=btn.dataset.filter;filters.forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});cards.forEach(card=>{const wasHidden=card.hidden;card.hidden=filter!=='all'&&!card.dataset.category.split(' ').includes(filter);if(!card.hidden){card.classList.add('visible');if(wasHidden&&!reduce.matches)card.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});}});updateScroll();}));
const layers={hardware:{index:'LAYER 01 — PHYSICAL',title:'Make it tangible.',description:'Electronics, sensing, prototyping and the hardware foundations of intelligent devices.',tags:['KiCad','CATIA','STM32','ESP32','Arduino','Sensors']},firmware:{index:'LAYER 02 — CONTROL',title:'Close the loop.',description:'Low-level software, peripheral interfaces and microcontroller programming — connecting hardware to purposeful behavior.',tags:['C / C++','Python','ESP32','ESP-NOW','GPIO / I/O']},linux:{index:'LAYER 03 — OPERATING SYSTEM',title:'Understand the boot.',description:'Exploring embedded Linux from cross-compilation and U-Boot to the kernel, device trees and root filesystem.',tags:['Linux','ARM64','U-Boot','Raspberry Pi']},robotics:{index:'LAYER 04 — INTELLIGENCE',title:'Make machines think.',description:'Robotics, simulation and embedded AI — exploring how perception, control and intelligent behavior connect.',tags:['ROS 2','Gazebo','OpenCV','ML','Control']}};
const tabs=$$('.tool-tab');function selectLayer(tab){const k=tab.dataset.layer,l=layers[k];tabs.forEach(t=>{const active=t===tab;t.classList.toggle('active',active);t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});$('#layer-panel').setAttribute('aria-labelledby',tab.id);$('#layer-index').textContent=l.index;$('#layer-title').textContent=l.title;$('#layer-description').textContent=l.description;const tags=$('#layer-tags');tags.replaceChildren(...l.tags.map(t=>{const s=document.createElement('span');s.textContent=t;return s;}));$$('.plate').forEach(p=>p.classList.toggle('selected',p.dataset.plate===k));if(!reduce.matches){$('.layer-details').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});}}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectLayer(tab));tab.addEventListener('keydown',e=>{let target=e.key==='ArrowRight'||e.key==='ArrowDown'?(i+1)%tabs.length:e.key==='ArrowLeft'||e.key==='ArrowUp'?(i-1+tabs.length)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;if(target!==null){e.preventDefault();tabs[target].focus();selectLayer(tabs[target]);}});});
const projectData = {
  "hoverboard": {
    "id": "01",
    "status": "BUILT PROTOTYPE",
    "title": "Smart Wireless Hoverboard Car",
    "summary": "A wireless, glove-controlled vehicle combining wearable sensing, distributed microcontrollers and closed-loop wheel-speed control.",
    "detail": "A gesture-based interface gives the driver control of speed, steering and braking. The glove uses an MPU6050 motion sensor and five potentiometers; ESP-NOW carries the control commands to the vehicle. The challenge was integrating remote control, sensing and motor control into one physical system.",
    "flow": [
      "Glove · MPU6050 + 5 potentiometers",
      "ESP-NOW",
      "ESP32-S3",
      "UART · Arduino UNO",
      "Dual BLDC drives"
    ],
    "next": "The vehicle was assembled with working hardware integration and Hall-effect feedback for equalizing wheel speed. Further testing would quantify response time, braking and obstacle-detection behavior, as well as overall reliability.",
    "tags": [
      "ESP-NOW",
      "ESP32-S3",
      "Arduino UNO",
      "MPU6050",
      "UART",
      "BLDC",
      "Closed loop"
    ],
    "art": "hoverboard",
    "category": "embedded robotics",
    "meta": "WIRELESS CONTROL · ROBOTICS",
    "cover": 3,
    "sections": [
      [
        "Vehicle architecture",
        "The ESP32-S3 handles wireless communication, two ultrasonic sensors, lighting and a buzzer. It sends wheel-control commands over UART to an Arduino UNO connected to two ZS-X11H BLDC motor controllers."
      ],
      [
        "Closed-loop control",
        "Hall-effect sensing provides feedback for synchronizing the two controlled wheels."
      ],
      [
        "Physical prototype",
        "38.5 cm long × 28.5 cm wide × 20 cm high. The gallery documents the open chassis, electronics integration and enclosed vehicle."
      ]
    ]
  },
  "anco": {
    "id": "02",
    "status": "FIRST PROTOTYPE",
    "title": "Anco",
    "summary": "Ants-inspired Collaborative Robots: a four-legged prototype exploring the foundations of low-latency robotic swarms.",
    "detail": "Inspired by the way ants collaborate, Anco started with the goal of building small robots that could coordinate through ESP-NOW and collectively solve spatial tasks. An initial four-servo configuration did not produce useful movement; the redesign used eight servos, giving each leg two degrees of freedom.",
    "flow": [
      "Ant-inspired mechanics",
      "8 servos · 2 DoF per leg",
      "ESP-NOW network (planned)",
      "Collective search (planned)"
    ],
    "next": "Development stopped at the first physical sample. A functioning multi-robot swarm, cooperative navigation, maze solving and map sharing remain future work — not demonstrated results.",
    "tags": [
      "ESP-NOW",
      "Servo motors",
      "Quadruped",
      "Swarm robotics",
      "IoT"
    ],
    "art": "robot",
    "category": "embedded robotics",
    "meta": "BIO-INSPIRED · SWARM ROBOTICS",
    "cover": 1,
    "sections": [
      [
        "Learning through iteration",
        "The change from four to eight servos was driven by the limitations of the initial gait geometry."
      ],
      [
        "Collaborative objective",
        "Multiple robots would search an area, share explored regions and identify obstacles or danger zones in a shared map. Maze solving and faster distributed search were proposed use cases."
      ]
    ]
  },
  "umbrella": {
    "id": "03",
    "status": "EARLY PROTOTYPE",
    "title": "Flying Umbrella",
    "summary": "The unconventional project that brought the first RoboGenius team together: a miniature propulsion-based umbrella experiment.",
    "detail": "The idea came on a rainy walk to the gym when the wind tugged my umbrella. What if an engineered airflow system could turn that moment into mobility? I formed a team to explore the question, and that initiative grew into RoboGenius. We experimented with a miniature umbrella, brushless motor, 30 A ESC, ArduPilot, propeller/fan assembly and GPS module.",
    "flow": [
      "Everyday observation",
      "Team formation",
      "Miniature prototype",
      "Exploratory use cases"
    ],
    "next": "The small-scale prototype was exploratory. Human-carrying flight was never validated, and neither was water rescue. The proposed rescue scenario would need a fundamentally safety-focused design and rigorous validation before real-world use.",
    "tags": [
      "ArduPilot",
      "BLDC",
      "ESC",
      "GPS",
      "Mechanical concept"
    ],
    "art": "robot",
    "category": "embedded robotics",
    "meta": "PROTOTYPING · ROBOGENIUS ORIGINS",
    "cover": 2,
    "sections": [
      [
        "From a question to a club",
        "This is more than a hardware experiment: it was the catalyst for assembling a group of students and founding the robotics community."
      ],
      [
        "A proposed rescue application",
        "A later idea was a swimmer-worn emergency button that could request delivery of an inflatable lifebuoy. This was a concept only."
      ],
      [
        "Hardware exploration",
        "The project used a small physical model and a 3D visualization to explore the initial concept. The GPS module model remains unconfirmed."
      ]
    ]
  },
  "parky": {
    "id": "04",
    "status": "VISION PROJECT",
    "title": "Parky",
    "summary": "Low-cost intelligent parking occupancy detection using existing CCTV streams and traditional computer vision — without a dedicated AI model.",
    "detail": "Parky seeks to reuse cameras that parking facilities already have. Image preprocessing, Structural Similarity Index (SSIM), Canny edge detection and adaptive thresholding distinguish available from occupied parking spaces. The processing is designed to run locally on mini-PCs instead of requiring cloud inference.",
    "flow": [
      "Existing CCTV",
      "Preprocessing",
      "SSIM / Canny / thresholds",
      "Occupancy classification",
      "Entrance dashboard"
    ],
    "next": "The screenshots show occupancy-detection experiments across multiple views. Real-world accuracy, latency, lighting robustness and deployment costs still need quantified evaluation before performance or savings can be claimed.",
    "tags": [
      "OpenCV",
      "SSIM",
      "Canny",
      "Adaptive threshold",
      "Local processing",
      "CCTV"
    ],
    "art": "parky",
    "category": "vision embedded",
    "meta": "COMPUTER VISION · LOCAL PROCESSING",
    "cover": 4,
    "sections": [
      [
        "Low-cost deployment concept",
        "Reuses existing CCTV infrastructure rather than installing a sensor in every space; local processing can reduce cloud dependency and recurring infrastructure needs."
      ],
      [
        "Multi-camera architecture",
        "Dedicated processing units are intended to analyze multiple camera streams and send free/occupied indicators to dashboards at parking entrances."
      ],
      [
        "Design advantages",
        "Intended advantages include real-time detection, scalability, local processing, minimal added hardware and easier deployment. These are design objectives, not measured outcomes."
      ]
    ]
  },
  "astrowarden": {
    "id": "05",
    "status": "DESIGN STUDY & SIMULATION",
    "title": "AstroWarden",
    "summary": "Blue Space Whale — a large-scale orbital debris collection concept inspired by the filter-feeding behavior of blue whales.",
    "detail": "Rather than identifying, tracking and capturing one debris object at a time, the concept explores a sweeping collection structure intended to collect multiple objects in targeted orbital regions. The ambition is a scalable approach to cleaning dense debris zones while studying the engineering constraints of a complete satellite system.",
    "flow": [
      "Debris-density analysis",
      "Collection concept",
      "Satellite subsystems",
      "Blender model",
      "GMAT simulation"
    ],
    "next": "The work comprises concept design, subsystem study and simulation. No physical collector or orbital cleanup has been demonstrated. Capture dynamics, collision risk, feasibility, power, control and safe disposal would need extensive validation.",
    "tags": [
      "Satellite systems",
      "GMAT",
      "Blender",
      "EPS",
      "COMMS",
      "ADCS",
      "OBC"
    ],
    "art": "space",
    "category": "space",
    "meta": "SPACE SYSTEMS · DESIGN STUDY",
    "cover": 1,
    "sections": [
      [
        "Blue Space Whale",
        "The analogy is biological filter feeding: a large collection structure could sweep selected regions rather than perform individual captures."
      ],
      [
        "System-level study",
        "We studied and simulated satellite subsystems including electrical power (EPS), communications (COMMS), attitude determination and control (ADCS), and onboard computing (OBC)."
      ],
      [
        "Modelling and research",
        "The design work includes a Blender spacecraft model, GMAT visualization and debris-density map. AstroWarden is distinct from the ObsSat optical monitoring internship."
      ]
    ]
  },
  "blender": {
    "id": "06",
    "status": "3D DESIGN COLLECTION",
    "title": "3D Blender Projects",
    "summary": "Three original robot designs across 2024–2026, exploring character, mechanical form, materials and cinematic rendering.",
    "detail": "This collection spans three robot designs: a small yellow humanoid with rounded geometry, a compact wheeled robot with a rectangular body and binocular-like head, and a large armored humanoid with angular mechanical surfaces. The gallery documents both modelling workspaces and rendered scenes.",
    "flow": [
      "Shape exploration",
      "3D modelling",
      "Materials and lighting",
      "Scene rendering"
    ],
    "next": "This is a design and rendering portfolio, not evidence of physical fabrication of these three designs. The collection covers 2024–2026; individual model dates have yet to be documented.",
    "tags": [
      "Blender",
      "3D modelling",
      "Materials",
      "Lighting",
      "Robotics design"
    ],
    "art": "robot",
    "category": "design robotics",
    "meta": "2024–2026 · 3D DESIGN",
    "cover": 3,
    "sections": [
      [
        "Small humanoid",
        "Rounded yellow head and body, articulated-looking arms, and expressive proportions in rendered front and posed views."
      ],
      [
        "Compact wheeled robot",
        "A rectangular mobile body, twin cylindrical eye-like forms and wheels; the collection includes modelling views and a finished red-bodied render."
      ],
      [
        "Armored humanoid",
        "A heavier, angular robot with mechanical armor, dark metallic surfaces, red accents and cinematic lighting."
      ]
    ]
  },
  "pcb": {
    "id": "07",
    "status": "HARDWARE DESIGN LABS",
    "title": "PCB Projects",
    "summary": "A collection of small KiCad exercises that turn circuits into board layouts, from simple indicators to regulated power circuits.",
    "detail": "These exercises build the bridge between an electrical schematic and a physical PCB design. The project screenshots show circuit schematics, component footprints, routing, connectors and board layouts.",
    "flow": [
      "Circuit schematic",
      "Footprint placement",
      "Trace routing",
      "PCB design review"
    ],
    "next": "The gallery documents design work in KiCad. Board fabrication, electrical measurements and validation are not documented here.",
    "tags": [
      "KiCad",
      "Schematics",
      "PCB layout",
      "2N2222",
      "AMS1117-3.3",
      "Electronics"
    ],
    "art": "hoverboard",
    "category": "embedded design",
    "meta": "ELECTRONICS · KICAD",
    "cover": 6,
    "sections": [
      [
        "LED indicator",
        "A simple LED and resistor board connected to a power input."
      ],
      [
        "Transistor switching",
        "A pushbutton-controlled LED circuit using a 2N2222 transistor, with its schematic and PCB layout."
      ],
      [
        "Regulated supply",
        "Layouts containing AMS1117-3.3 regulators, decoupling capacitors, connectors and indicator LEDs."
      ]
    ]
  },
  "companion": {
    "id": "08",
    "status": "FUTURE PROJECT · CONCEPT",
    "title": "AI Companion",
    "summary": "A personal robotic device, AI assistant and mobile app designed to help people remember meaningful information, recover ideas and reflect on their progress.",
    "detail": "The device is intended to complement daily life rather than replace human relationships or independent thinking. It could accompany the user on the move or sit on a desk; its shape, interaction model and whether it is wearable are still undecided. The mobile app would provide conversation, memory management and settings.",
    "flow": [
      "Robotic device",
      "AI assistant",
      "User-controlled memory",
      "Mobile app",
      "Daily Reflection"
    ],
    "next": "This is the planned future project, not a built prototype. The next step is defining precise use cases, privacy and consent requirements, the memory model, interaction design, form factor and a minimum viable prototype. The visuals are AI-generated design explorations, not photographs of hardware.",
    "tags": [
      "Robotics",
      "AI assistant",
      "Mobile app",
      "Memory",
      "Human–machine interaction"
    ],
    "art": "ai",
    "category": "ai robotics design",
    "meta": "FUTURE CONCEPT · HUMAN-CENTERED AI",
    "cover": 1,
    "sections": [
      [
        "A useful companion",
        "Retain information explicitly useful to the user, make ideas easier to retrieve, and support reflection on the user’s own journey."
      ],
      [
        "Daily Reflection",
        "An optional daily summary or reflection could help the user review experiences without turning the system into a source of constant tracking."
      ],
      [
        "Unresolved design choices",
        "The device could be mobile or desk-based. Shape, carry mode, technology stack and hardware remain open. The concept board explores possible directions only."
      ]
    ]
  }
};
// Set these values before public deployment. Empty fields never produce fake profile links.
const contact={email:'anass.zineelabidine@usmba.ac.ma',linkedin:'https://www.linkedin.com/in/anass-zine-el-abidine',github:'',cv:''};
for(const [key,value] of Object.entries(contact)){if(!value)continue;const a=document.createElement('a');a.href=key==='email'?`mailto:${value}`:value;a.textContent=({email:'Email',linkedin:'LinkedIn',github:'GitHub',cv:'Download CV'})[key]+' ↗';if(key!=='email'){a.target='_blank';a.rel='noopener noreferrer';}$('#contact-links').append(a);}
$('.copy-name').addEventListener('click',async()=>{const feedback=$('.copy-feedback');try{await navigator.clipboard.writeText('Anass Zine El Abidine');feedback.textContent='Name copied.';}catch{feedback.textContent='Anass Zine El Abidine';const range=document.createRange();range.selectNodeContents(feedback);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);}});
