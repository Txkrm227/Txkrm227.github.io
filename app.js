(()=>{
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(hover:none)').matches;
const dpr=Math.min(window.devicePixelRatio||1,1.5);
const EMAIL='areefintakrim@outlook.com';
let warp=0,dirSign=1,lastY=scrollY,pointerEnergy=0,pointerBurst=0;
const M={x:innerWidth/2,y:innerHeight/2,sx:innerWidth/2,sy:innerHeight/2};
const pointerGlow=$('#pointerGlow');
addEventListener('pointermove',e=>{
  M.x=e.clientX;M.y=e.clientY;pointerEnergy=1;
  if(pointerGlow&&!reduce&&!touch){
    pointerGlow.style.setProperty('--x',e.clientX+'px');pointerGlow.style.setProperty('--y',e.clientY+'px');
    document.body.classList.add('has-pointer');
  }
},{passive:true});
addEventListener('pointerout',e=>{if(!e.relatedTarget)document.body.classList.remove('has-pointer');});
addEventListener('pointerdown',()=>{warp+=30;pointerEnergy=1;pointerBurst=1;});

/* ---------- CARD TILT (hover) ---------- */
if(!touch){
  $$('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.transform=`perspective(900px) rotateY(${(px-.5)*9}deg) rotateX(${(.5-py)*9}deg)`;el.style.setProperty('--gx',px*100+'%');el.style.setProperty('--gy',py*100+'%');});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
}

/* ---------- MOBILE NAV ---------- */
const burger=$('#burger'),nav=$('#nav');
burger.addEventListener('click',()=>nav.classList.toggle('open'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

/* ---------- WARP STARFIELD ---------- */
const bg=$('#bg'),bx=bg.getContext('2d');
let W,H,stars=[];
const COLS=['#ffffff','#ffffff','#e8f0ff','#ff9900','#ffb84d','#22d3ee','#7be3f2'];
function mk(far){return{x:(Math.random()*2-1)*W,y:(Math.random()*2-1)*H,z:far?W:Math.random()*W,pz:0,col:COLS[(Math.random()*COLS.length)|0]};}
let bgFrame=0;
function bgResize(){
  W=innerWidth;H=innerHeight;bg.width=W*dpr;bg.height=H*dpr;bx.setTransform(dpr,0,0,dpr,0,0);bx.lineCap='round';
  stars=Array.from({length:touch?64:128},()=>{const s=mk(false);s.pz=s.z;return s;});
  cancelAnimationFrame(bgFrame);bgFrame=0;bgLoop();
}
function bgLoop(){
  bgFrame=0;
  if(document.hidden)return;
  const dy=scrollY-lastY;lastY=scrollY;
  if(Math.abs(dy)>1)dirSign=dy>0?1:-1;
  warp+=Math.min(Math.abs(dy)*.15,6);warp=Math.min(warp,70);
  const speed=(reduce?0:4.6)+warp*(reduce?0:1);
  const sgn=warp>3?dirSign:1;
  M.sx+=(M.x-M.sx)*.12;M.sy+=(M.y-M.sy)*.12;
  pointerEnergy*=.965;pointerBurst*=.93;
  const cx=W/2+(M.sx-W/2)*.42,cy=H/2+(M.sy-H/2)*.42,k=W*.65;
  bx.clearRect(0,0,W,H);
  for(const s of stars){
    s.pz=s.z;s.z-=speed*sgn;
    if(s.z<1){s.x=(Math.random()*2-1)*W;s.y=(Math.random()*2-1)*H;s.z=W;s.pz=W;}
    else if(s.z>W){s.x=(Math.random()*2-1)*W;s.y=(Math.random()*2-1)*H;s.z=1+Math.random()*30;s.pz=s.z;}
    let sx=s.x/s.z*k+cx,sy=s.y/s.z*k+cy;
    const px=s.x/s.pz*k+cx,py=s.y/s.pz*k+cy;
    const d=1-s.z/W;
    const mx=sx-M.sx,my=sy-M.sy,md=Math.hypot(mx,my);
    if(md<150&&pointerEnergy>.02){
      const push=(1-md/150)*36*pointerEnergy;
      sx+=mx/(md||1)*push;sy+=my/(md||1)*push;
    }
    bx.strokeStyle=s.col;bx.globalAlpha=.24+d*.76;bx.lineWidth=.8+d*2;
    bx.beginPath();bx.moveTo(px,py);bx.lineTo(sx+.3,sy+.3);bx.stroke();
    if(d>.35){
      bx.globalAlpha=((d-.35)/.65)*.9;bx.fillStyle=s.col;
      bx.beginPath();bx.arc(sx,sy,.7+d*1.4,0,Math.PI*2);bx.fill();
    }
  }
  if(pointerEnergy>.035){
    const t=performance.now()*.001,a=t*1.7,r=32+Math.sin(t*2.5)*4;
    bx.globalAlpha=.78*pointerEnergy;bx.strokeStyle='#22d3ee';bx.lineWidth=1.5;
    bx.beginPath();bx.arc(M.sx,M.sy,r,0,Math.PI*2);bx.stroke();
    bx.globalAlpha=pointerEnergy;bx.fillStyle='#ff9900';
    bx.beginPath();bx.arc(M.sx+Math.cos(a)*r,M.sy+Math.sin(a)*r,3,0,Math.PI*2);bx.fill();
  }
  if(pointerBurst>.015){
    const radius=18+(1-pointerBurst)*90;
    bx.globalAlpha=pointerBurst*.78;bx.strokeStyle='#ff9900';bx.lineWidth=2;
    bx.beginPath();bx.arc(M.sx,M.sy,radius,0,Math.PI*2);bx.stroke();
  }
  bx.globalAlpha=1;
  warp*=.93;
  if(!reduce)bgFrame=requestAnimationFrame(bgLoop);
}
bgResize();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(bgFrame);bgFrame=0;cancelAnimationFrame(heroFrame);heroFrame=0;}
  else{if(!bgFrame)bgLoop();if(visible&&!reduce&&!heroFrame)heroFrame=requestAnimationFrame(heroLoop);}
});

/* ---------- SCROLL ENGINE ---------- */
const hs=$('#hs'),track=$('#track'),projectStage=$('.hs-sticky'),projectCards=$$('#track .card:not(.intro)');
const tl=$('#tl'),tlFill=$('#tlFill'),tlItems=$$('.tl-it');
const sections=$$('section[data-acc]'),navLinks=$$('#nav a');
let trackW=0,desktopHS=false,ticking=false,curSec=null,currentProject=null;
function updateProjectFocus(){
  if(!hs||!projectStage)return;
  const section=hs.getBoundingClientRect(),stage=projectStage.getBoundingClientRect();
  if(section.bottom<=0||section.top>=innerHeight||stage.bottom<=0||stage.top>=innerHeight){
    if(currentProject){currentProject.classList.remove('is-current');currentProject=null;}
    return;
  }
  const center=stage.left+stage.width/2;
  let nearest=null,distance=Infinity;
  projectCards.forEach(card=>{
    const r=card.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);
    if(d<distance){nearest=card;distance=d;}
  });
  if(nearest!==currentProject){
    currentProject?.classList.remove('is-current');
    currentProject=nearest;
    currentProject?.classList.add('is-current');
  }
}
function hsMeasure(){
  desktopHS=innerWidth>900;
  if(!desktopHS){hs.style.height='';track.style.transform='';return;}
  trackW=track.scrollWidth;hs.style.height=(trackW-innerWidth+innerHeight)+'px';
}
function onScroll(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=max>0?clamp(y/max,0,1):0;
  document.documentElement.style.setProperty('--h',(235-p*75).toFixed(1));
  if(desktopHS){const r=hs.getBoundingClientRect();const k=clamp(-r.top/(hs.offsetHeight-innerHeight),0,1);track.style.transform=`translate3d(${-k*(trackW-innerWidth)}px,0,0)`;}
  updateProjectFocus();
  const tr=tl.getBoundingClientRect();const line=clamp(innerHeight*.62-tr.top,0,tr.height);tlFill.style.height=line+'px';tlItems.forEach(it=>it.classList.toggle('on',it.offsetTop+8<line));
  let c=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<innerHeight*.5)c=s;}
  if(c!==curSec){curSec=c;document.documentElement.style.setProperty('--acc',c.dataset.acc);
    navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+c.id));}
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
if(projectStage)projectStage.addEventListener('scroll',()=>requestAnimationFrame(updateProjectFocus),{passive:true});

/* ---------- HERO: PARTICLE NAME THAT MORPHS ---------- */
const hc=$('#heroCanvas'),hx=hc.getContext('2d'),hero=$('#hero'),heroArt=$('.hero-art');
const TEXTS=[['TAKRIM','AREEFIN'],['AI','ENGINEER'],['CLOUD','ARCHITECT'],['DATA','SCIENCE']];
const LABELS=['A-Level student · Dhaka','future AI engineer','future cloud architect','future data scientist'];
let HW,HH,parts=[],targets=[],ti=0,visible=true,HM={x:-999,y:-999},timer,heroFrame=0;
const STOPS=[[255,153,0],[255,196,96],[120,225,240],[34,211,238]];
function grad(q){const t=q*3,i=Math.min(2,Math.floor(t)),f=t-i,a=STOPS[i],b=STOPS[i+1];return`rgb(${(a[0]+(b[0]-a[0])*f)|0},${(a[1]+(b[1]-a[1])*f)|0},${(a[2]+(b[2]-a[2])*f)|0})`;}
function sample(lines,gap){
  const off=document.createElement('canvas');off.width=HW;off.height=HH;const o=off.getContext('2d');
  o.textAlign='center';o.textBaseline='middle';o.fillStyle='#fff';
  o.font='800 100px Syne, sans-serif';
  const mw=Math.max(...lines.map(l=>o.measureText(l).width));
  const fs=Math.min(100*HW*.86/mw,HH*.25);
  o.font=`800 ${fs}px Syne, sans-serif`;
  o.fillText(lines[0],HW/2,HH*.3);o.fillText(lines[1],HW/2,HH*.3+fs*1.02);
  const d=o.getImageData(0,0,HW,HH).data,out=[],w=Math.floor(HW);
  for(let y=0;y<HH;y+=gap)for(let x=0;x<HW;x+=gap)if(d[(y*w+x)*4+3]>128)out.push([x,y]);
  return out;
}
function buildHero(){
  const r=hc.getBoundingClientRect();HW=r.width;HH=r.height;hc.width=HW*dpr;hc.height=HH*dpr;hx.setTransform(dpr,0,0,dpr,0,0);
  let gap=HW<700?4:5,all;
  do{all=TEXTS.map(t=>sample(t,gap));gap++;}while(Math.max(...all.map(a=>a.length))>2400);
  const N=Math.max(...all.map(a=>a.length));
  targets=all.map(a=>{const t=a.slice();while(t.length<N)t.push(a[(Math.random()*a.length)|0]);return t.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);});
  parts=Array.from({length:N},(_,i)=>({x:reduce?targets[ti][i][0]:Math.random()*HW,y:reduce?targets[ti][i][1]:Math.random()*HH,vx:0,vy:0}));
}
function morph(){
  ti=(ti+1)%TEXTS.length;
  const lab=$('#morphLabel');if(lab)lab.textContent=LABELS[ti]+' · click to morph';
  parts.forEach(p=>{p.vx+=(Math.random()-.5)*14;p.vy+=(Math.random()-.5)*14;});
}
function startTimer(){clearInterval(timer);timer=setInterval(()=>{if(visible&&!reduce)morph();},5200);}
addEventListener('pointermove',e=>{
  const r=hc.getBoundingClientRect();HM.x=e.clientX-r.left;HM.y=e.clientY-r.top;
  if(heroArt&&visible&&!reduce){
    const px=(e.clientX/innerWidth-.5)*18,py=(e.clientY/innerHeight-.5)*12;
    heroArt.style.setProperty('--px',px.toFixed(1)+'px');heroArt.style.setProperty('--py',py.toFixed(1)+'px');
  }
},{passive:true});
hero.addEventListener('pointerleave',()=>{
  if(heroArt){heroArt.style.setProperty('--px','0px');heroArt.style.setProperty('--py','0px');}
});
new IntersectionObserver(e=>{
  visible=e[0].isIntersecting;
  if(visible&&!document.hidden){if(!heroFrame)heroFrame=requestAnimationFrame(heroLoop);}
  else{cancelAnimationFrame(heroFrame);heroFrame=0;}
},{threshold:0}).observe(hero);
const quote=$('.pull-quote');
if(quote){
  const quoteObserver=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){quote.classList.add('in-view');quoteObserver.disconnect();}
  },{threshold:.35});
  quoteObserver.observe(quote);
}
hero.addEventListener('pointerdown',e=>{
  if(e.target.closest('a'))return;
  const r=hc.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;
  for(const p of parts){const dx=p.x-cx,dy=p.y-cy,d=Math.hypot(dx,dy)||1;if(d<280){const f=(280-d)/280;p.vx+=dx/d*f*20;p.vy+=dy/d*f*20;}}
  morph();startTimer();if(reduce)heroLoop();
});
function heroLoop(){
  heroFrame=0;
  if(!visible||document.hidden)return;
  if(visible&&parts.length){
    hx.clearRect(0,0,HW,HH);
    const R=touch?70:105,tg=targets[ti];
    for(let i=0;i<parts.length;i++){
      const p=parts[i],t=tg[i];
      const dx=p.x-HM.x,dy=p.y-HM.y,d=Math.hypot(dx,dy);
      if(d<R&&d>0){const f=(R-d)/R;p.vx+=dx/d*f*3.4;p.vy+=dy/d*f*3.4;}
      p.vx+=(t[0]-p.x)*.05;p.vy+=(t[1]-p.y)*.05;p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;
      hx.fillStyle=grad(clamp(p.x/HW,0,.999));
      hx.fillRect(p.x,p.y,2.2,2.2);
    }
  }
  if(visible&&!reduce)heroFrame=requestAnimationFrame(heroLoop);
}
(document.fonts&&document.fonts.load?document.fonts.load('800 100px Syne'):Promise.resolve()).catch(()=>{}).then(()=>{buildHero();if(visible)heroLoop();startTimer();});

/* ---------- SKILLS ---------- */
const skList=$('#skList'),skPanel=$('#skPanel');
const SK=[
 {n:'Python',s:'Intermediate · building daily',d:'My main language for scripting, data work and the road to ML. Working through intermediate concepts and LeetCode-style problem solving.',t:['scripting','data','DSA','LeetCode']},
 {n:'Linux',s:'Daily driver',d:'Terminal fluency, bash, file systems and day-to-day system work — the foundation every cloud engineer ends up needing.',t:['bash','terminal','systems']},
 {n:'Web & Node.js',s:'Shipped to production',d:'Built nazrulacademybd.org with HTML, JavaScript and Node.js — full Bangla/English language switching, Google Analytics, an admission-form channel, live for the public.',t:['HTML','JavaScript','Node.js','analytics']},
 {n:'AWS & Cloud',s:'Learning · fundamentals',d:'Working through AWS fundamentals — core services, infrastructure and cloud architecture — with certifications and real projects as the next steps.',t:['AWS','cloud','infrastructure']},
 {n:'Maths & Stats',s:'A Level + O Level Add Maths',d:'A-Level Maths including Statistics, on top of O-Level Additional Maths. Probability and distributions are the backbone of ML — chosen on purpose.',t:['statistics','calculus','algebra','probability']},
 {n:'Computer Science',s:'Cambridge CS',d:'Algorithms, data structures, networking and computational thinking at the Cambridge international standard. My strongest passion since school.',t:['algorithms','networking','CAIE']},
 {n:'Security & Leadership',s:'Internship · founder · speaker',d:'Cybersecurity internship at Networkwalks; founder of the ICT and Creative Writing clubs; Organizing Secretary of STEM Fest 2025; public speaking and representing my institution.',t:['cybersecurity','leadership','speaking']}
];
SK.forEach((k,i)=>{
  const b=document.createElement('button');b.className='sk-btn'+(i===0?' on':'');b.innerHTML='<span></span><small></small>';
  b.firstChild.textContent=k.n;b.lastChild.textContent='0'+(i+1);
  const show=()=>{$$('.sk-btn').forEach(x=>x.classList.remove('on'));b.classList.add('on');skPanel.innerHTML='';
    const h=document.createElement('h4');h.textContent=k.n;const st=document.createElement('div');st.className='st';st.textContent=k.s;
    const p=document.createElement('p');p.textContent=k.d;const tg=document.createElement('div');tg.style.marginTop='1.2rem';
    k.t.forEach(x=>{const s=document.createElement('span');s.className='tag';s.textContent=x;tg.appendChild(s);});
    skPanel.append(h,st,p,tg);};
  b.addEventListener('mouseenter',show);b.addEventListener('click',show);b.addEventListener('focus',show);
  skList.appendChild(b);if(i===0)show();
});

/* ---------- TERMINAL ---------- */
const tout=$('#tout'),tin=$('#tin');
let hist=[],hi=0;
const P=(lines,cls)=>{(Array.isArray(lines)?lines:[lines]).forEach(t=>{const d=document.createElement('div');d.className='ln '+(cls||'');d.textContent=t;tout.appendChild(d);});tout.scrollTop=tout.scrollHeight;};
const CMD={
 help(){P(['available commands:','  about        who I am','  skills       what I work with','  projects     things I have built','  experience   roles & internships','  education    O Levels & A Levels','  goals        where this is going','  contact      how to reach me','  mail         open an email to me','  clear        clear the screen','  (there is a hidden one — try something with sudo)'],'dim');},
 about(){P(['MD Takrim Areefin — A-Level student in Dhaka, Bangladesh.','Physics, Chemistry, Mathematics, Computer Science.','Passionate about data science, AI and cloud computing; aiming for a university degree abroad in one of them.']);},
 whoami(){P('takrim — an A-Level student who builds things.');},
 skills(){P(['python ........ intermediate, building daily','linux ......... daily driver','web/node ..... shipped: nazrulacademybd.org','aws ........... learning fundamentals','maths/stats ... A Level + O Level Add Maths','cs ............ Cambridge CS']);},
 projects(){P(['[1] nazrulacademybd.org — official Nazrul Academy site, built from scratch, live, Bangla/English','[2] AI & Business Innovation Competition (BERI x UTS College) — 6th prize with my team']);},
 experience(){P(['2026  Nazrul Academy — Founding member, IT Dept · Software Engineer & Team Leader (May–Nov 2026, still managing the site)','2026  Networkwalks — Cybersecurity Internship','2025  STEM Fest 2025 — Organizing Secretary (~4,000 students)','2025  Founder & VP, Manarat ICT Club · Founder & President, Creative Writing Club']);},
 education(){P(['2024–25  Cambridge O Levels, Manarat Dhaka International School & College — all A*','        (Computer Science, Physics, Chemistry, Biology, Maths, Additional Maths)','2025–    Cambridge A Levels — Physics, Chemistry, Maths, Computer Science']);},
 goals(){P(['1. Strong A Levels  ->  2. AWS fundamentals & certifications  ->  3. Python -> data science -> ML  ->  4. BSc in CS / AI / Data Science abroad']);},
 contact(){P(['email    '+EMAIL,'linkedin linkedin.com/in/takrim-areefin-8a7690278','github   github.com/Txkrm227','x        x.com/Takrim_Areefin','(type "mail" to open your mail app)']);},
 mail(){P('opening mail client...','acc');setTimeout(()=>{location.href='mailto:'+EMAIL;},400);},
 clear(){tout.innerHTML='';},
 ls(){P('about  skills  projects  experience  education  goals  contact','dim');},
 aws(){P(['      .--.','   .-(    ).','  (___.__)__)   <- the cloud, from the ground up','building toward it, one service at a time.'],'acc');},
 date(){P(new Date().toString());},
 sudo(a){if(/hire/.test(a||'')){P(['[sudo] password for recruiter: ********','permission granted.','opening mail ...'],'acc');setTimeout(()=>{location.href='mailto:'+EMAIL+'?subject=Hello%20Takrim';},900);}else P('takrim is not in the sudoers file. This incident will be reported.','err');}
};
const run=raw=>{const v=raw.trim();if(!v)return;P('$ '+v,'cmd');hist.push(v);hi=hist.length;
  const [c,...a]=v.split(/\s+/);const f=Object.prototype.hasOwnProperty.call(CMD,c.toLowerCase())?CMD[c.toLowerCase()]:null;
  if(f)f(a.join(' ').toLowerCase());else P('command not found: '+c+' — try "help"','err');};
tin.addEventListener('keydown',e=>{
  if(e.key==='Enter'){run(tin.value);tin.value='';}
  else if(e.key==='ArrowUp'){e.preventDefault();if(hi>0){hi--;tin.value=hist[hi];}}
  else if(e.key==='ArrowDown'){e.preventDefault();if(hi<hist.length-1){hi++;tin.value=hist[hi];}else{hi=hist.length;tin.value='';}}
  else if(e.key==='Tab'){e.preventDefault();const m=Object.keys(CMD).filter(k=>k.startsWith(tin.value.toLowerCase()));if(m.length===1)tin.value=m[0];}
  else if(e.key==='Escape'){tin.blur();}
});
['about','skills','projects','experience','contact','help'].forEach(c=>{const b=document.createElement('button');b.textContent=c;b.addEventListener('click',()=>run(c));$('#chips').appendChild(b);});
P(['takrim.dev terminal v1.0','type "help" to see what I can do.',''],'dim');
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('#terminal').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>tin.focus({preventScroll:true}),700);}
});

/* ---------- CONTACT ---------- */
$('#copyMail').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(EMAIL);}catch(e){const ta=document.createElement('textarea');ta.value=EMAIL;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}
  const t=$('#toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1600);
});

/* ---------- LAYOUT / BOOT ---------- */
function layout(){bgResize();buildHero();if(visible&&!document.hidden)heroLoop();hsMeasure();onScroll();}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,150);});
addEventListener('load',()=>{hsMeasure();onScroll();});
setTimeout(()=>{hsMeasure();onScroll();},600);
hsMeasure();onScroll();
})();
