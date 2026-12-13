(()=>{
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(hover:none)').matches;
const dpr=Math.min(window.devicePixelRatio||1,2);
const EMAIL='areefintakrim@outlook.com';
const page=document.body.dataset.page;
const baseHue=+document.body.dataset.hue||228;
let warp=0,dirSign=1,lastY=scrollY,vel=0;
const M={x:innerWidth/2,y:innerHeight/2,sx:innerWidth/2,sy:innerHeight/2};

/* ---------- PAGE TRANSITIONS (warp out / warp in) ---------- */
const veil=$('#veil');
requestAnimationFrame(()=>{veil.classList.remove('on');warp+=22;});
addEventListener('pageshow',e=>{if(e.persisted)veil.classList.remove('on');});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname)return;
  e.preventDefault();warp+=45;veil.classList.add('on');
  setTimeout(()=>{location.href=a.href;},reduce?0:430);
});

/* ---------- CURSOR / MAGNETIC / TILT ---------- */
const cur=$('#cur'),ring=$('#ring');
let rx=M.x,ry=M.y;
addEventListener('pointermove',e=>{M.x=e.clientX;M.y=e.clientY;cur.style.transform=`translate(${M.x}px,${M.y}px) translate(-50%,-50%)`;},{passive:true});
(function ringLoop(){rx+=(M.x-rx)*.16;ry+=(M.y-ry)*.16;ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;requestAnimationFrame(ringLoop);})();
document.addEventListener('pointerover',e=>{ring.classList.toggle('big',!!e.target.closest('a,button,[data-tilt],.sk-btn'));});
if(!touch){
  $$('[data-mag]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`;});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
  $$('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.transform=`perspective(900px) rotateY(${(px-.5)*10}deg) rotateX(${(.5-py)*10}deg)`;el.style.setProperty('--gx',px*100+'%');el.style.setProperty('--gy',py*100+'%');});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
}

/* ---------- MOBILE NAV ---------- */
const burger=$('#burger'),nav=$('#nav');
if(burger)burger.addEventListener('click',()=>nav.classList.toggle('open'));

/* ---------- WARP STARFIELD (reacts to scroll speed, cursor, clicks) ---------- */
const bg=$('#bg'),bx=bg.getContext('2d');
let W,H,stars=[];
const COLS=['hsl(75,95%,68%)','hsl(78,90%,62%)','hsl(205,90%,75%)','hsl(15,100%,65%)','hsl(0,0%,92%)'];
function mk(far){return{x:(Math.random()*2-1)*W,y:(Math.random()*2-1)*H,z:far?W:Math.random()*W,pz:0,col:COLS[(Math.random()*COLS.length)|0]};}
function bgResize(){
  W=innerWidth;H=innerHeight;bg.width=W*dpr;bg.height=H*dpr;bx.setTransform(dpr,0,0,dpr,0,0);bx.lineCap='round';
  stars=Array.from({length:touch?110:230},()=>{const s=mk(false);s.pz=s.z;return s;});
}
addEventListener('pointerdown',()=>{warp+=30;});
function bgLoop(){
  const dy=scrollY-lastY;lastY=scrollY;
  vel+=(dy-vel)*.25;
  if(Math.abs(dy)>1)dirSign=dy>0?1:-1;
  warp+=Math.min(Math.abs(dy)*.15,6);warp=Math.min(warp,70);
  const speed=(reduce?0:1.1)+warp*(reduce?0:1);
  const sgn=warp>3?dirSign:1;
  M.sx+=(M.x-M.sx)*.06;M.sy+=(M.y-M.sy)*.06;
  const cx=W/2+(M.sx-W/2)*.28,cy=H/2+(M.sy-H/2)*.28,k=W*.55;
  bx.clearRect(0,0,W,H);
  for(const s of stars){
    s.pz=s.z;s.z-=speed*sgn;
    if(s.z<1){s.x=(Math.random()*2-1)*W;s.y=(Math.random()*2-1)*H;s.z=W;s.pz=W;}
    else if(s.z>W){s.x=(Math.random()*2-1)*W;s.y=(Math.random()*2-1)*H;s.z=1+Math.random()*30;s.pz=s.z;}
    const sx=s.x/s.z*k+cx,sy=s.y/s.z*k+cy,px=s.x/s.pz*k+cx,py=s.y/s.pz*k+cy;
    const d=1-s.z/W;
    bx.strokeStyle=s.col;bx.globalAlpha=.15+d*.85;bx.lineWidth=.5+d*2.2;
    bx.beginPath();bx.moveTo(px,py);bx.lineTo(sx+.3,sy+.3);bx.stroke();
  }
  bx.globalAlpha=1;
  warp*=.93;
  // skew headings with scroll velocity
  const sk=clamp(vel*.06,-5,5);
  if(Math.abs(sk-(bgLoop.sk||0))>.05){bgLoop.sk=sk;$$('.ttl').forEach(t=>t.style.setProperty('--sk',sk.toFixed(2)+'deg'));}
  requestAnimationFrame(bgLoop);
}
bgResize();bgLoop();

/* ---------- REVEALS / COUNTERS / WORD LIGHT ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.1});
$$('.rv').forEach(el=>io.observe(el));
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
  const end=+e.target.dataset.count,t0=performance.now(),dur=1400;
  (function step(t){const k=clamp((t-t0)/dur,0,1);e.target.textContent=Math.round(end*(1-Math.pow(1-k,3))).toLocaleString()+(end===4000?'+':'');if(k<1)requestAnimationFrame(step);})(t0);
}),{threshold:.6});
$$('[data-count]').forEach(el=>cio.observe(el));
const splitEls=$$('[data-split]').map(el=>{const words=el.textContent.trim().split(/\s+/);el.textContent='';
  const spans=words.map(w=>{const s=document.createElement('span');s.className='w';s.textContent=w;el.appendChild(s);el.appendChild(document.createTextNode(' '));return s;});return{el,spans};});

/* ---------- SCROLL ENGINE ---------- */
const hs=$('#hs'),track=$('#track'),tl=$('#tl'),tlFill=$('#tlFill'),tlItems=$$('.tl-it');
const dimBar=$('#dimbar'),dimNum=$('#dimnum');
let trackW=0,hsTop=0,desktopHS=false,ticking=false;
function hsMeasure(){
  if(!hs)return;
  desktopHS=innerWidth>900;
  if(!desktopHS){hs.style.height='';track.style.transform='';return;}
  trackW=track.scrollWidth;hs.style.height=(trackW-innerWidth+innerHeight)+'px';hsTop=hs.getBoundingClientRect().top+scrollY;
}
function onScroll(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=max>0?clamp(y/max,0,1):0;
  document.documentElement.style.setProperty('--h',(baseHue-p*70).toFixed(1));
  if(dimBar){dimBar.style.height=(p*100)+'%';dimNum.textContent='0'+(1+Math.floor(p*8.99))+' / 09';}
  if(desktopHS){const k=clamp((y-hsTop)/(hs.offsetHeight-innerHeight),0,1);track.style.transform=`translate3d(${-k*(trackW-innerWidth)}px,0,0)`;}
  splitEls.forEach(({el,spans})=>{const r=el.getBoundingClientRect();const k=clamp((innerHeight*.85-r.top)/(r.height+innerHeight*.3),0,1);const n=Math.round(k*spans.length*1.05);spans.forEach((s,i)=>s.classList.toggle('lit',i<n));});
  if(tl){const tr=tl.getBoundingClientRect();const line=clamp(innerHeight*.62-tr.top,0,tr.height);tlFill.style.height=line+'px';tlItems.forEach(it=>it.classList.toggle('on',it.offsetTop+8<line));}
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});

/* ---------- HOME: PARTICLE NAME THAT MORPHS ---------- */
const hc=$('#heroCanvas');
let buildHero=()=>{};
if(hc){
  const hx=hc.getContext('2d');
  const TEXTS=[['TAKRIM','AREEFIN'],['AI','ENGINEER'],['CLOUD','ARCHITECT'],['DATA','SCIENCE']];
  const LABELS=['A-Level student · Dhaka','future AI engineer','future cloud architect','future data scientist'];
  let HW,HH,parts=[],targets=[],ti=0,visible=true,HM={x:-999,y:-999},timer;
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
  buildHero=function(){
    const r=hc.getBoundingClientRect();HW=r.width;HH=r.height;hc.width=HW*dpr;hc.height=HH*dpr;hx.setTransform(dpr,0,0,dpr,0,0);
    let gap=HW<700?4:5,all;
    do{all=TEXTS.map(t=>sample(t,gap));gap++;}while(Math.max(...all.map(a=>a.length))>7000);
    const N=Math.max(...all.map(a=>a.length));
    targets=all.map(a=>{const t=a.slice();while(t.length<N)t.push(a[(Math.random()*a.length)|0]);for(let i=t.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[t[i],t[j]]=[t[j],t[i]];}return t;});
    // keep particle->target assignment spatially coherent-ish by sorting each target by x
    const order=targets.map(t=>t.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
    targets=order;
    parts=Array.from({length:N},(_,i)=>({x:reduce?targets[ti][i][0]:Math.random()*HW,y:reduce?targets[ti][i][1]:Math.random()*HH,vx:0,vy:0}));
  };
  function morph(next){
    ti=(typeof next==='number')?next:(ti+1)%TEXTS.length;
    const lab=$('#morphLabel');if(lab)lab.textContent=LABELS[ti];
    parts.forEach(p=>{p.vx+=(Math.random()-.5)*14;p.vy+=(Math.random()-.5)*14;});
  }
  function startTimer(){clearInterval(timer);timer=setInterval(()=>{if(visible&&!reduce)morph();},5200);}
  addEventListener('pointermove',e=>{const r=hc.getBoundingClientRect();HM.x=e.clientX-r.left;HM.y=e.clientY-r.top;},{passive:true});
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;},{threshold:0}).observe($('#hero'));
  $('#hero').addEventListener('pointerdown',e=>{
    if(e.target.closest('a'))return;
    const r=hc.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;
    for(const p of parts){const dx=p.x-cx,dy=p.y-cy,d=Math.hypot(dx,dy)||1;if(d<280){const f=(280-d)/280;p.vx+=dx/d*f*20;p.vy+=dy/d*f*20;}}
    morph();startTimer();
  });
  function heroLoop(){
    if(visible&&parts.length){
      hx.clearRect(0,0,HW,HH);
      const R=touch?70:105,tg=targets[ti];
      for(let i=0;i<parts.length;i++){
        const p=parts[i],t=tg[i];
        const dx=p.x-HM.x,dy=p.y-HM.y,d=Math.hypot(dx,dy);
        if(d<R&&d>0){const f=(R-d)/R;p.vx+=dx/d*f*3.4;p.vy+=dy/d*f*3.4;}
        p.vx+=(t[0]-p.x)*.05;p.vy+=(t[1]-p.y)*.05;p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;
        const q=p.x/HW;hx.fillStyle=`rgb(${Math.round(200+55*q)},${Math.round(255-149*q)},61)`;
        hx.fillRect(p.x,p.y,2.1,2.1);
      }
    }
    requestAnimationFrame(heroLoop);
  }
  (document.fonts&&document.fonts.load?document.fonts.load('800 100px Syne'):Promise.resolve()).catch(()=>{}).then(()=>{buildHero();heroLoop();startTimer();});
}

/* ---------- SKILLS PAGE ---------- */
const skList=$('#skList'),skPanel=$('#skPanel');
if(skList){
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
}

/* ---------- TERMINAL PAGE ---------- */
const tout=$('#tout'),tin=$('#tin');
if(tout){
  let hist=[],hi=0;
  const P=(lines,cls)=>{(Array.isArray(lines)?lines:[lines]).forEach(t=>{const d=document.createElement('div');d.className='ln '+(cls||'');d.textContent=t;tout.appendChild(d);});tout.scrollTop=tout.scrollHeight;};
  const CMD={
   help(){P(['available commands:','  about        who I am','  skills       what I work with','  projects     things I have built','  experience   roles & internships','  education    O Levels & A Levels','  goals        where this is going','  contact      how to reach me','  mail         open an email to me','  clear        clear the screen','  (there is a hidden one — try something with sudo)'],'dim');},
   about(){P(['MD Takrim Areefin — A-Level student in Dhaka, Bangladesh.','Physics, Chemistry, Mathematics, Computer Science.','Passionate about data science, AI and cloud computing; aiming for a university degree abroad in one of them.']);},
   whoami(){P('takrim — an A-Level student who builds things.');},
   skills(){P(['python ........ intermediate, building daily','linux ......... daily driver','web/node ..... shipped: nazrulacademybd.org','aws ........... learning fundamentals','maths/stats ... A Level + O Level Add Maths','cs ............ Cambridge CS']);},
   projects(){P(['[1] nazrulacademybd.org — official Nazrul Academy site, built from scratch, live, Bangla/English','[2] AI & Business Innovation Competition (BERI × UTS College) — 6th prize with my team']);},
   experience(){P(['2026  Nazrul Academy — Founding member, IT Dept · Software Engineer & Team Leader (May–Nov 2026, still managing the site)','2026  Networkwalks — Cybersecurity Internship','2025  STEM Fest 2025 — Organizing Secretary (~4,000 students)','2025  Founder & VP, Manarat ICT Club · Founder & President, Creative Writing Club']);},
   education(){P(['2024–25  Cambridge O Levels, Manarat Dhaka International School & College — all A*','        (Computer Science, Physics, Chemistry, Biology, Maths, Additional Maths)','2025–    Cambridge A Levels — Physics, Chemistry, Maths, Computer Science']);},
   goals(){P(['1. Strong A Levels  →  2. AWS fundamentals & certifications  →  3. Python → data science → ML  →  4. BSc in CS / AI / Data Science abroad']);},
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
  if(!touch)setTimeout(()=>tin.focus({preventScroll:true}),700);
}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();if(tin)tin.focus();else{veil.classList.add('on');warp+=45;setTimeout(()=>{location.href='terminal.html';},430);}}
});

/* ---------- CONTACT PAGE ---------- */
const copyBtn=$('#copyMail');
if(copyBtn)copyBtn.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(EMAIL);}catch(e){const ta=document.createElement('textarea');ta.value=EMAIL;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}
  const t=$('#toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1600);
});

/* ---------- LAYOUT / BOOT ---------- */
function layout(){bgResize();buildHero();hsMeasure();onScroll();}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,150);});
addEventListener('load',()=>{hsMeasure();onScroll();});
setTimeout(()=>{hsMeasure();onScroll();},600);
hsMeasure();onScroll();
})();
