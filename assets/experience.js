/* V7 cinematic portfolio — routing, welcome, editable photos, scroll narrative. */
(() => {
  'use strict';
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const blue=['#102b80','#2365db','#74baff','#c9e5ff'];
  const safeStore={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}}};
  const header=q('.site-header'), main=q('#main'), projectPage=q('#project-page');
  const intro=q('#welcome'); let introTimers=[], introCleanup=null, heroCleanup=null, footerCleanup=null, introOpen=false;
  const metal=(el, settings={})=>{if(!el||typeof window.mountMoltenMetal!=='function')return null;try{return window.mountMoltenMetal(el,{colors:blue,coreColor:'#e9f5ff',speed:.23,scale:3.7,detail:2.7,glow:1.55,thickness:.95,haze:.78,brightness:1.25,colorMode:'frost',mouseInteraction:true,flareOnClick:true,dpr:.85,...settings})||null;}catch(e){el.classList.add('metal-fallback');return null;}};
  function startPageMetal(){if(!heroCleanup)heroCleanup=metal(q('.hero-metal'),{dpr:.85,rotation:22,scale:3.6,detail:3,opacity:.86,mouseStrength:.65});}
  const footerMetal=q('.footer-molten');if(footerMetal)new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!footerCleanup)footerCleanup=metal(footerMetal,{scale:4.5,dpr:.65,detail:2.2,rotation:14,opacity:.72,mouseStrength:.55});},{rootMargin:'80px'}).observe(footerMetal);

  const photoMap=window.portfolioPhotos||{}, captions=window.portfolioPhotoCaptions||{};
  function photo(node,key){
    if(!node)return;node.dataset.photo=key;node.querySelectorAll(':scope > .real-photo').forEach(el=>el.remove());node.classList.remove('has-photo');const url=photoMap[key];if(!url)return;
    const img=new Image();img.className='real-photo';img.alt=captions[key]||'Project documentation';img.loading=key==='portrait'||node.id==='case-hero'?'eager':'lazy';img.decoding='async';img.onload=()=>{node.classList.add('has-photo');};img.onerror=()=>img.remove();img.src=url;node.append(img);
  }
  qa('[data-photo]').forEach(node=>photo(node,node.dataset.photo));
  qa('[data-src-photo]').forEach(img=>{const key=img.dataset.srcPhoto;img.loading='eager';img.src=photoMap[key];img.alt=captions[key]||'Timeline photo';img.decoding='async';img.parentElement.setAttribute('aria-label','Enlarge: '+img.alt);});
  // Photo viewer: grouped galleries, keyboard arrows, native focus trapping and Esc.
  const dialog=q('#media-dialog'), viewerImage=q('#media-image'), viewerCaption=q('#media-caption'), viewerCount=q('#media-count');let viewKeys=[],viewIndex=0;
  function setView(index){viewIndex=(index+viewKeys.length)%viewKeys.length;const key=viewKeys[viewIndex];viewerImage.src=photoMap[key];viewerImage.alt=captions[key]||'Project documentation';viewerCaption.textContent=viewerImage.alt;viewerCount.textContent=String(viewIndex+1).padStart(2,'0')+' / '+String(viewKeys.length).padStart(2,'0');q('#media-prev').disabled=viewKeys.length<2;q('#media-next').disabled=viewKeys.length<2;}
  function openMedia(keys,key){viewKeys=keys.filter(k=>photoMap[k]);if(!viewKeys.length)return;setView(Math.max(0,viewKeys.indexOf(key)));if(!dialog.open)dialog.showModal();}
  q('#media-close').addEventListener('click',()=>dialog.close());q('#media-prev').addEventListener('click',()=>setView(viewIndex-1));q('#media-next').addEventListener('click',()=>setView(viewIndex+1));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setView(viewIndex+(e.key==='ArrowRight'?1:-1));}});
  qa('.timeline-collage').forEach(group=>{const buttons=qa('[data-view-photo]',group),keys=buttons.map(b=>b.dataset.viewPhoto);buttons.forEach(b=>b.addEventListener('click',()=>openMedia(keys,b.dataset.viewPhoto)));});
  function gallery(target,keys){
    const figures=keys.map(key=>{const figure=document.createElement('figure');figure.className='gallery-tile';const button=document.createElement('button');button.type='button';button.className='gallery-image media-trigger';button.setAttribute('aria-label','Enlarge: '+captions[key]);const img=new Image();img.loading='lazy';img.decoding='async';img.alt=captions[key];img.src=photoMap[key];const glyph=document.createElement('span');glyph.className='gallery-expand';glyph.textContent='↗';glyph.setAttribute('aria-hidden','true');button.append(img,glyph);button.addEventListener('click',()=>openMedia(keys,key));const figcaption=document.createElement('figcaption');figcaption.textContent=captions[key];figure.append(button,figcaption);return figure;});target.replaceChildren(...figures);
  }
  const internshipKeys=Object.keys(photoMap).filter(k=>k.startsWith('internship-')).sort();gallery(q('#internship-gallery'),internshipKeys);
  const experienceCover=q('.experience-visual');experienceCover.tabIndex=0;experienceCover.setAttribute('role','button');experienceCover.setAttribute('aria-label','Enlarge ObsSat report figure');experienceCover.addEventListener('click',()=>openMedia(internshipKeys,'internship-01'));experienceCover.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openMedia(internshipKeys,'internship-01');}});
  // First-load intro with accurate localized greetings and skip/replay.
  const greetings=[['Hello.','en','ltr'],['こんにちは','ja','ltr'],['مرحبًا','ar','rtl'],["Hey, I’m Anass.",'en','ltr']];
  function greeting(i){const el=q('#welcome-greeting'),[text,lang,dir]=greetings[i];el.lang=lang;el.dir=dir;el.textContent=text;el.classList.toggle('name-greeting',i===3);if(i===3){el.replaceChildren(document.createTextNode('Hey, I’m '),Object.assign(document.createElement('i'),{textContent:'Anass.'}));}el.classList.remove('greeting-in');void el.offsetWidth;el.classList.add('greeting-in');qa('.welcome-steps i').forEach((item,index)=>{item.classList.toggle('current',i===index);item.classList.toggle('done',i>index)});q('#welcome-enter').hidden=i!==3;q('#welcome-sub').textContent=i===3?'Embedded systems · Robotics · AI':'Fez, Morocco · Engineering portfolio';}
  function cancelIntro(){introTimers.forEach(clearTimeout);introTimers=[];}
  function endIntro(){if(!introOpen)return;introOpen=false;cancelIntro();safeStore.set('az-welcome-v7','seen');intro.classList.add('closing');document.body.classList.remove('intro-open');header.inert=false;main.inert=false;projectPage.inert=false;document.documentElement.classList.remove('intro-boot');const duration=motion.matches?0:740;setTimeout(()=>{if(introOpen)return;intro.hidden=true;intro.classList.remove('closing');if(introCleanup){introCleanup();introCleanup=null;}startPageMetal();},duration);if(intro.contains(document.activeElement)){const title=q('#hero-title');title.tabIndex=-1;title.focus({preventScroll:true});}}
  function launchIntro(){if(introOpen)return;introOpen=true;cancelIntro();window.scrollTo({top:0,behavior:'instant'});intro.hidden=false;intro.classList.remove('closing');document.body.classList.add('intro-open');header.inert=true;main.inert=true;projectPage.inert=true;/* Keep the portrait introduction GPU-light; MoltenMetal runs in the interactive hero and footer. */intro.tabIndex=-1;intro.focus({preventScroll:true});if(motion.matches){greeting(3);return;}greeting(0);introTimers=[setTimeout(()=>greeting(1),1080),setTimeout(()=>greeting(2),2180),setTimeout(()=>greeting(3),3280),setTimeout(endIntro,5150)];}
  q('#welcome-skip').addEventListener('click',endIntro);q('#welcome-enter').addEventListener('click',endIntro);q('#replay-intro').addEventListener('click',()=>{history.replaceState(null,'',location.pathname+location.search);launchIntro();});
  document.addEventListener('keydown',e=>{if(introOpen&&e.key==='Escape'){e.preventDefault();endIntro();}if(introOpen&&e.key==='Tab'){const focusables=qa('button:not([hidden]),a',intro);const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===intro)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  if(!location.hash&&!safeStore.get('az-welcome-v7'))launchIntro();else{document.documentElement.classList.remove('intro-boot');startPageMetal();}

  // Individual letters in primary hero scale naturally on pointer hover.
  if(!motion.matches){
    const title=q('#hero-title');title.setAttribute('aria-label',title.textContent.trim());
    const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())if(walker.currentNode.textContent.trim())nodes.push(walker.currentNode);
    nodes.forEach(node=>{const fragment=document.createDocumentFragment();for(const char of node.textContent){const span=document.createElement('span');span.className='hover-letter'+(char===' '?' space':'');span.setAttribute('aria-hidden','true');span.textContent=char;fragment.append(span);}node.replaceWith(fragment);});
  }
  // Stagger each editorial line when its screen enters the viewport.
  qa('.editorial-screen').forEach(screen=>{qa('.editorial-line',screen).forEach((line,i)=>line.style.setProperty('--line-index',i));if(motion.matches)screen.classList.add('visible');else new IntersectionObserver(([entry],observer)=>{if(entry.isIntersecting){screen.classList.add('visible');observer.disconnect();}},{threshold:.27}).observe(screen);});
  const timeline=q('.photo-timeline'), entries=qa('.timeline-entry'), track=q('.timeline-track i'), progressLine=q('.journey-progress i'), current=q('#journey-current');let tlQueued=false;
  function timelineUpdate(){tlQueued=false;if(main.hidden||!timeline)return;const rect=timeline.getBoundingClientRect(),marker=innerHeight*.5;const p=Math.max(0,Math.min(1,(marker-rect.top)/rect.height));track.style.height=(p*100)+'%';progressLine.style.width=Math.max(5,p*100)+'%';let active=0;entries.forEach((entry,i)=>{if(entry.getBoundingClientRect().top<=marker)active=i;});entries.forEach((entry,i)=>entry.classList.toggle('current',i===active));current.textContent=String(active+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');}
  addEventListener('scroll',()=>{if(!tlQueued){tlQueued=true;requestAnimationFrame(timelineUpdate);}}, {passive:true});addEventListener('resize',timelineUpdate);timelineUpdate();

  // Horizontal chain: gentle bidirectional automatic motion, native touch/scroll,
  // explicit pause, arrows, filter reset, focus/hover suspension, no clones.
  const chain=q('#projects-grid'), pause=q('#chain-pause');let visible=false,paused=motion.matches,hover=false,holdUntil=performance.now()+1800,dir=1,previous=0,chainPosition=0,lastWrite=0;
  function pauseState(){pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play project chain':'Pause project chain');pause.textContent=paused?'▶':'Ⅱ';}
  pauseState();
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;previous=0;holdUntil=performance.now()+850;},{threshold:.12}).observe(chain);
  pause.addEventListener('click',()=>{paused=!paused;holdUntil=performance.now()+400;pauseState();});
  chain.addEventListener('pointerenter',()=>hover=true);chain.addEventListener('pointerleave',()=>{hover=false;holdUntil=performance.now()+1100});
  for(const evt of ['touchstart','pointerdown','wheel','keydown'])chain.addEventListener(evt,()=>{holdUntil=performance.now()+4300;},{passive:true});
  q('#chain-prev').addEventListener('click',()=>{holdUntil=performance.now()+4500;chain.scrollBy({left:-chain.clientWidth*.65,behavior:motion.matches?'instant':'smooth'});});
  q('#chain-next').addEventListener('click',()=>{holdUntil=performance.now()+4500;chain.scrollBy({left:chain.clientWidth*.65,behavior:motion.matches?'instant':'smooth'});});
  qa('.filter').forEach(filter=>filter.addEventListener('click',()=>{chain.scrollLeft=0;chainPosition=0;lastWrite=0;dir=1;holdUntil=performance.now()+1500;}));
  function chainTick(now){const dt=previous?Math.min(now-previous,40):0;previous=now;const max=chain.scrollWidth-chain.clientWidth;if(!paused&&visible&&!hover&&!chain.contains(document.activeElement)&&!main.hidden&&!introOpen&&!document.hidden&&now>holdUntil&&max>1){
    if(Math.abs(chain.scrollLeft-lastWrite)>2)chainPosition=chain.scrollLeft;
    if(chainPosition>=max-.8)dir=-1;else if(chainPosition<=.8)dir=1;
    chainPosition=Math.min(max,Math.max(0,chainPosition+dir*dt*.043));chain.scrollLeft=chainPosition;lastWrite=chain.scrollLeft;
  }else{chainPosition=chain.scrollLeft;lastWrite=chainPosition;}requestAnimationFrame(chainTick);}
  requestAnimationFrame(chainTick);

  // Full-page, hash-addressable case studies; works in Next and standalone file.
  const caseOrder=Object.keys(projectData);let activeCase=null,savedMainY=0,caseArt='robot',caseKeys=[],coverKey='';
  function flow(target,items){target.replaceChildren(...items.flatMap((t,i)=>{const span=document.createElement('span');span.textContent=t;if(!i)return [span];const arrow=document.createElement('b');arrow.textContent='→';arrow.setAttribute('aria-hidden','true');return[arrow,span]}));}
  function tags(target,items){target.replaceChildren(...items.map(t=>Object.assign(document.createElement('span'),{textContent:t})));}
  q('#case-enlarge').addEventListener('click',()=>openMedia(caseKeys,coverKey));
  function showProject(key){
    const p=projectData[key];if(!p)return false;if(dialog.open)dialog.close();if(!activeCase)savedMainY=scrollY;activeCase=key;main.hidden=true;projectPage.hidden=false;
    q('#case-status').textContent=p.status;q('#case-title').textContent=p.title;q('#case-summary').textContent=p.summary;q('#case-id').textContent=p.id;q('#case-detail').textContent=p.detail;q('#case-next').textContent=p.next;
    coverKey='project-'+key+'-'+String(p.cover).padStart(2,'0');caseKeys=Object.keys(photoMap).filter(k=>k.startsWith('project-'+key+'-')).sort();
    const coverLabel=key==='companion'?'AI-GENERATED VISUALIZATION · CONCEPT ONLY':(captions[coverKey]||'PROJECT DOCUMENTATION');q('#case-cover-label').textContent=coverLabel;
    tags(q('#case-tags'),p.tags);flow(q('#case-flow'),p.flow);photo(q('#case-hero'),coverKey);
    q('#case-hero').dataset.fit='contain';q('#case-hero').classList.toggle('companion-cover',key==='companion');caseArt=p.art;drawArt(q('#case-canvas'),caseArt);
    q('#case-specs').replaceChildren(...p.sections.map(([title,body])=>{const article=document.createElement('article');const h=document.createElement('h3');h.textContent=title;const para=document.createElement('p');para.textContent=body;article.append(h,para);return article;}));
    q('#case-gallery-label').textContent=key==='companion'?'AI-generated concept board · not a built device':caseKeys.length+' project images · select to enlarge';gallery(q('#case-gallery'),caseKeys);q('#case-gallery').classList.toggle('one-media',caseKeys.length===1);
    const next=caseOrder[(caseOrder.indexOf(key)+1)%caseOrder.length];q('#case-next-link').href='#project/'+next;q('#case-next-link').firstChild.textContent='Next: '+projectData[next].title+' ';
    document.title=p.title+' — Anass Zine El Abidine';qa('#nav a').forEach(a=>{a.classList.toggle('active',a.hash==='#work');if(a.hash==='#work')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    window.scrollTo({top:0,behavior:'instant'});q('#case-title').tabIndex=-1;q('#case-title').focus({preventScroll:true});if(!motion.matches)projectPage.animate([{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});return true;
  }
  new ResizeObserver(()=>{if(activeCase)drawArt(q('#case-canvas'),caseArt)}).observe(q('#case-canvas'));
  function route(){const hash=location.hash;const match=hash.match(/^#project\/([a-z-]+)$/);if(match&&showProject(match[1]))return;if(activeCase){activeCase=null;projectPage.hidden=true;main.hidden=false;document.title='Anass Zine El Abidine — Engineering Beyond Code';requestAnimationFrame(()=>{const dest=hash && !hash.startsWith('#project/') ? document.getElementById(hash.slice(1)) : null;if(dest)dest.scrollIntoView({behavior:motion.matches?'instant':'smooth'});else window.scrollTo({top:savedMainY,behavior:'instant'});timelineUpdate();updateScroll();});}}
  addEventListener('hashchange',route);route();
  const space=q('#space-canvas');if(space){new ResizeObserver(()=>drawArt(space,'space')).observe(space);drawArt(space,'space');}

  const clock=q('#local-clock');function setClock(){if(clock)clock.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}setClock();setInterval(setClock,30000);
})();
