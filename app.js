(()=>{
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const EMAIL='areefintakrim@outlook.com';
const root=document.documentElement;
const mobile=()=>innerWidth<=900;

/* ---------- MENU ---------- */
const pill=$('#pill'),burger=$('#burger');
burger.addEventListener('click',()=>{const o=pill.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.textContent=o?'Close':'Menu';});
$$('#pill a').forEach(a=>a.addEventListener('click',()=>{pill.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.textContent='Menu';}));

/* ---------- HERO: letters ---------- */
const hero=$('#hero');
function splitLetters(el){
  const t=el.textContent;el.textContent='';
  return [...t].map((ch,i)=>{const s=document.createElement('span');s.className='lt';s.setAttribute('aria-hidden','true');s.textContent=ch;el.appendChild(s);return s;});
}
const L1=splitLetters($('.l1')),L2=splitLetters($('.l2'));
[...L1,...L2].forEach((s,i)=>s.style.setProperty('--i',i));
const ALL=[...L1,...L2],ks=new Array(ALL.length).fill(0);
let mx=-9999,my=-9999,lettersOn=false;
function letters(){
  if(!lettersOn)return;
  let moving=false;
  ALL.forEach((el,i)=>{
    const r=el.getBoundingClientRect();
    const d=Math.hypot(mx-(r.left+r.width/2),(my-(r.top+r.height/2))*.8);
    const target=Math.max(0,1-d/260);
    ks[i]+=(target-ks[i])*.18;
    if(Math.abs(target-ks[i])>.004)moving=true;
    const k=ks[i];
    if(i<L1.length)el.style.fontVariationSettings='"wght" '+(560+k*240).toFixed(0)+',"wdth" '+(76+k*24).toFixed(1);
    else el.style.transform='translateY('+(-k*.09).toFixed(3)+'em) rotate('+(k*-5).toFixed(2)+'deg)';
  });
  lettersOn=moving;
}
let px=0,py=0;
hero.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const r=hero.getBoundingClientRect();
  px=((e.clientX-r.left)/r.width-.5)*2;py=((e.clientY-r.top)/r.height-.5)*2;
  hero.style.setProperty('--px',px.toFixed(3));hero.style.setProperty('--py',py.toFixed(3));
  mx=e.clientX;my=e.clientY;lettersOn=!reduce;
});
hero.addEventListener('pointerleave',()=>{mx=my=-9999;lettersOn=!reduce;});
const go=()=>hero.classList.add('go');
(document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,900))]):Promise.resolve()).then(go);
setTimeout(go,1200);

/* ---------- HERO: changing word ---------- */
const slot=$('#slot'),roles=$$('#slot i');let ri=0,rt;
function setRole(i){ri=(i+roles.length)%roles.length;slot.style.transform='translateY('+(-ri*1.25)+'em)';}
function startRoles(){clearInterval(rt);if(!reduce)rt=setInterval(()=>setRole(ri+1),2600);}
$('#nameBtn').addEventListener('click',()=>{setRole(ri+1);startRoles();});
startRoles();

/* ---------- WARP STRIPS ---------- */
const mqs=$$('.mq').map(el=>({el,inn:$('.mq-in',el),src:$('.mq-in>span',el),dir:+el.dataset.dir||1,base:+el.dataset.s||60,pos:Math.random()*400,unit:1}));
function mqBuild(){
  mqs.forEach(m=>{
    $$('.dup',m.inn).forEach(n=>n.remove());
    m.unit=m.src.getBoundingClientRect().width||1;
    const n=Math.ceil((innerWidth*1.25)/m.unit)+1;
    for(let i=0;i<n;i++){const c=m.src.cloneNode(true);c.classList.add('dup');m.inn.appendChild(c);}
  });
}
let heroVisible=true;
new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting;},{threshold:0}).observe(hero);

/* ---------- WORK: sideways scroll ---------- */
const hs=$('#hs'),track=$('#track'),hsBar=$('#hsBar');let trackW=0;
function hsMeasure(){
  if(mobile()){hs.style.height='';track.style.transform='';return;}
  trackW=track.scrollWidth;
  hs.style.height=(trackW-innerWidth+innerHeight)+'px';
}
function hsUpdate(){
  if(mobile())return;
  const r=hs.getBoundingClientRect(),total=hs.offsetHeight-innerHeight;
  const p=clamp(-r.top/Math.max(1,total),0,1);
  track.style.transform='translate3d('+(-p*(trackW-innerWidth)).toFixed(1)+'px,0,0)';
  hsBar.style.transform='scaleX('+p.toFixed(4)+')';
}

/* ---------- ABOUT: words light up ---------- */
const split=$('[data-split]');let words=[],lit=-1;
if(split){
  const txt=split.textContent.trim().split(/\s+/);split.textContent='';
  words=txt.map(w=>{const s=document.createElement('span');s.className='w';s.textContent=w+' ';split.appendChild(s);return s;});
}
function wordsUpdate(){
  if(!split)return;
  const r=split.getBoundingClientRect(),vh=innerHeight;
  const p=clamp((vh*.88-r.top)/(vh*.38+r.height),0,1);
  const n=Math.round(p*words.length);
  if(n===lit)return;
  words.forEach((w,i)=>w.classList.toggle('on',i<n));lit=n;
}

/* ---------- JOURNEY: line fills ---------- */
const tl=$('#tl'),tlFill=$('#tlFill');
function tlUpdate(){
  const r=tl.getBoundingClientRect();
  const p=clamp((innerHeight*.62-r.top)/r.height,0,1);
  tlFill.style.height='calc('+(p*100).toFixed(2)+'% - 1.2rem)';
}

/* ---------- WORD-BY-WORD HEADINGS ---------- */
$$('.ttl').forEach(t=>{
  const label=t.textContent.replace(/\s+/g,' ').trim();
  const frag=document.createDocumentFragment();let n=0;
  const word=(txt,em)=>{const m=document.createElement('span');m.className='tw';m.setAttribute('aria-hidden','true');const s=document.createElement('span');s.style.setProperty('--i',n++);if(em){const e=document.createElement('em');e.textContent=txt;s.appendChild(e);}else s.textContent=txt;m.appendChild(s);frag.appendChild(m);frag.appendChild(document.createTextNode(' '));};
  [...t.childNodes].forEach(nd=>{
    if(nd.nodeType===3)nd.textContent.split(/\s+/).filter(Boolean).forEach(w=>word(w,false));
    else if(nd.nodeName==='EM')word(nd.textContent,true);
    else if(nd.nodeName==='BR')frag.appendChild(document.createElement('br'));
  });
  t.textContent='';t.appendChild(frag);t.setAttribute('aria-label',label);
});

/* ---------- SCROLL-DRIVEN LAYERS ---------- */
const heroL=$('.hero-l'),blobw=$('#blobwrap'),bandsEl=$('.bands');
const panes=$$('.pane').filter(p=>!p.classList.contains('work'));
const bgwords=$$('.bgword');
const cardImgs=$$('.card .cimg img');
const tlItems=$$('.tl-it');
const prints=[[$('.c1'),-26],[$('.c2'),46],[$('.c3'),-64]];
const collage=$('.collage');
function scrub(){
  if(reduce)return;
  const vh=innerHeight;
  const hp=clamp(scrollY/vh,0,1);
  heroL.style.translate='0 '+(-hp*70).toFixed(1)+'px';
  heroL.style.opacity=(1-hp*.85).toFixed(3);
  blobw.style.translate='0 '+(-hp*150).toFixed(1)+'px';
  blobw.style.rotate=(hp*16).toFixed(2)+'deg';
  blobw.style.scale=(1+hp*.18).toFixed(3);
  panes.forEach(p=>{
    const t=p.getBoundingClientRect().top;
    const k=t>0?clamp(1-t/vh,0,1):1;
    p.style.scale=(.9+.1*k).toFixed(4);
    const r=44+(1-k)*70;
    p.style.borderRadius=r.toFixed(0)+'px '+r.toFixed(0)+'px 0 0';
  });
  bgwords.forEach(w=>{
    const r=w.parentElement.getBoundingClientRect();
    const k=clamp((vh-r.top)/(vh+r.height),0,1);
    w.style.translate=((k-.5)*(+w.dataset.slide)*innerWidth*.7).toFixed(1)+'px 0';
  });
  if(!mobile()){
    const cr=collage.getBoundingClientRect();
    const k=clamp((vh-cr.top)/(vh+cr.height),0,1)-.5;
    prints.forEach(([el,sp])=>{el.style.translate='0 '+(k*sp*3).toFixed(1)+'px';});
    cardImgs.forEach(im=>{
      const r=im.getBoundingClientRect();
      const d=((r.left+r.width/2)-innerWidth/2)/innerWidth;
      im.style.transform='translateX('+(d*-34).toFixed(1)+'px) scale(1.22)';
    });
  }
  tlItems.forEach(it=>{
    const r=it.getBoundingClientRect();
    const d=Math.abs((r.top+r.height/2)-vh*.5)/vh;
    const f=clamp(1-d*2.1,0,1);
    it.style.setProperty('--f',(.28+.72*f).toFixed(3));
    const y=$('.tl-y',it);y.style.scale=(1+.32*f).toFixed(3);
  });
}

/* ---------- ONE LOOP ---------- */
let lastY=scrollY,vel=0,lastSk=0,last=performance.now(),dirty=true;
function frame(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;
  const y=scrollY,dy=y-lastY;lastY=y;
  vel+=(dy-vel)*.14;
  const sk=reduce?0:clamp(-vel*.1,-5,5);
  if(Math.abs(sk-lastSk)>.01){root.style.setProperty('--sk',sk.toFixed(2)+'deg');lastSk=sk;}
  if(!reduce&&heroVisible){
    const boost=Math.abs(vel)*38;
    mqs.forEach(m=>{
      m.pos+=m.dir*(m.base+boost)*dt;
      const x=((m.pos%m.unit)+m.unit)%m.unit;
      m.inn.style.transform='translate3d('+(-x).toFixed(1)+'px,0,0)';
    });
  }
  if(dy!==0||dirty){hsUpdate();wordsUpdate();tlUpdate();scrub();dirty=false;}
  if(heroVisible)letters();
  requestAnimationFrame(frame);
}

/* ---------- REVEAL + NAV ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv,.card.intro .ttl').forEach(el=>rio.observe(el));
const links=$$('#pill a[href^="#"]');
const nio=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));}
}),{rootMargin:'-45% 0px -50% 0px'});
$$('main section[id]').forEach(s=>nio.observe(s));
addEventListener('scroll',()=>{if(scrollY<innerHeight*.4)links.forEach(a=>a.classList.remove('on'));},{passive:true});

/* ---------- SKILLS ---------- */
const SK=[
 {n:'Python',s:'Intermediate, still practising',d:'My main language. I\'m working through intermediate topics and practising problems on LeetCode.',t:['scripting','LeetCode','DSA']},
 {n:'Linux',s:'What I use every day',d:'I\'m comfortable in the terminal and with bash scripts.',t:['bash','terminal']},
 {n:'Web & Node.js',s:'Built and shipped',d:'I built nazrulacademybd.org with HTML, JavaScript and Node.js. It switches between Bangla and English, tracks visits with Google Analytics, and takes admission forms.',t:['HTML','JavaScript','Node.js','analytics']},
 {n:'AWS & Cloud',s:'Learning the basics',d:'I\'m still learning what the core services do and how cloud setups fit together. Certifications come next.',t:['AWS','cloud']},
 {n:'Maths & Stats',s:'A Level, after Additional Maths',d:'A-Level Maths with Statistics, after Additional Maths at O Level. I picked Statistics because machine learning runs on probability.',t:['statistics','algebra','calculus']},
 {n:'Computer Science',s:'Cambridge CS',d:'Algorithms, data structures and networking. It\'s the subject I enjoy most.',t:['algorithms','networking']},
 {n:'Security & Leadership',s:'Internship and school clubs',d:'A cybersecurity internship at Networkwalks. At school I started the ICT and Creative Writing clubs and organized STEM Fest 2025.',t:['cybersecurity','leadership']}
];
const skList=$('#skList');
SK.forEach((k,i)=>{
  const row=document.createElement('div');row.className='sk'+(i===0?' open':'');
  const b=document.createElement('button');b.className='sk-btn';b.type='button';b.setAttribute('aria-expanded',i===0);
  const n=document.createElement('span');n.className='sk-n';n.textContent='0'+(i+1);
  const t=document.createElement('span');t.className='sk-t';t.textContent=k.n;
  const s=document.createElement('span');s.className='sk-s';s.textContent=k.s;
  const ic=document.createElement('span');ic.className='sk-i';
  b.append(n,t,s,ic);
  const pn=document.createElement('div');pn.className='sk-p';
  const inner=document.createElement('div');
  const st=document.createElement('div');st.className='st';st.textContent=k.s;
  const p=document.createElement('p');p.textContent=k.d;
  const tg=document.createElement('div');tg.className='tags';
  k.t.forEach(x=>{const e=document.createElement('span');e.textContent=x;tg.appendChild(e);});
  inner.append(st,p,tg);pn.appendChild(inner);
  b.addEventListener('click',()=>{
    const was=row.classList.contains('open');
    $$('.sk',skList).forEach(r=>{r.classList.remove('open');$('.sk-btn',r).setAttribute('aria-expanded','false');});
    if(!was){row.classList.add('open');b.setAttribute('aria-expanded','true');}
  });
  row.append(b,pn);skList.appendChild(row);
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
 projects(){P(['[1] nazrulacademybd.org — official Nazrul Academy site, built from scratch, live, Bangla/English','[2] Manarat Creative Writing Club website — the club\'s first site','[3] AI & Business Innovation Competition (BERI x UTS College) — 6th place with my team']);},
 experience(){P(['2026  Nazrul Academy — Founding member, IT Dept · Software Engineer & Team Leader (2026, still managing the site)','2026  Networkwalks — Cybersecurity Internship','2025  STEM Fest 2025 — Organizing Secretary (~4,000 students)','2025  Founder & VP, Manarat ICT Club · Founder & President, Creative Writing Club']);},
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
['about','skills','projects','experience','contact','help'].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.addEventListener('click',()=>run(c));$('#chips').appendChild(b);});
P(['takrim.dev terminal v1.0','type "help" to see what I can do.',''],'dim');
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('#terminal').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>tin.focus({preventScroll:true}),700);}
});

/* ---------- CONTACT ---------- */
$('#copyMail').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(EMAIL);}catch(e){const ta=document.createElement('textarea');ta.value=EMAIL;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}
  const t=$('#toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1600);
});

/* ---------- DHAKA CLOCK ---------- */
const hint=$('#hint');
function clock(){
  try{
    const now=new Date();
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit',hour12:true}).formatToParts(now);
    const hr=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'numeric',hour12:false}).format(now)%24;
    const g=hr<5?'Late night':hr<12?'Good morning':hr<17?'Good afternoon':hr<21?'Good evening':'Good night';
    const t=parts.filter(p=>['hour','minute'].includes(p.type)).map(p=>p.value).join(':')+' '+(parts.find(p=>p.type==='dayPeriod')||{value:''}).value.toLowerCase();
    hint.textContent=g+' from Dhaka. It\'s '+t+' here right now.';
  }catch(e){}
}
clock();setInterval(clock,30000);

/* ---------- POKE THE PORTRAIT ---------- */
const pic=$('#pic'),bub=$('#bubble');
const SAY=['Salam!','Yep, that\'s me. The painting is better looking.','Ouch.','The work is just below, go look.','Okay okay, I\'m waving.','Hi. Yes, I\'m real.','Careful, I\'m made of watercolor.'];
let si=-1,bt;
pic.addEventListener('click',()=>{
  si=(si+1+Math.floor(Math.random()*2))%SAY.length;
  bub.textContent=SAY[si];bub.classList.add('show');
  pic.classList.remove('poke');void pic.offsetWidth;pic.classList.add('poke');
  clearTimeout(bt);bt=setTimeout(()=>bub.classList.remove('show'),2400);
});

/* ---------- DRAGGABLE PHOTOS ---------- */
let zTop=20;
$$('.print,.note').forEach(el=>{
  let sx,sy,bx,by,id=null;
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    id=e.pointerId;el.setPointerCapture(id);
    sx=e.clientX;sy=e.clientY;bx=parseFloat(el.dataset.dx||0);by=parseFloat(el.dataset.dy||0);
    el.style.zIndex=++zTop;el.classList.add('drag');
  });
  el.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    const x=bx+e.clientX-sx,y=by+e.clientY-sy;
    el.dataset.dx=x;el.dataset.dy=y;
    el.style.setProperty('--dx',x+'px');el.style.setProperty('--dy',y+'px');
  });
  const end=e=>{if(e.pointerId!==id)return;id=null;el.classList.remove('drag');};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
});

/* ---------- PLAYGROUND (floating objects, gravity, light) ---------- */
(function(){
  const stage=$('#stage');if(!stage)return;
  const info=$('#labInfo');
  const DATA=[
   {t:'Nazrul Academy',k:'p',r:84,h:'Nazrul Academy website',d:'I helped start the Academy\'s IT department and led the team behind its website. It\'s live, works in Bangla and English, and I still look after it.',l:['https://nazrulacademybd.org','Visit nazrulacademybd.org']},
   {t:'Manarat CWC site',k:'p',r:74,h:'Manarat Creative Writing Club website',d:'I founded the club and was its president. We launched its first website with a literary hub, a leaderboard, an archive and a page for submitting work.'},
   {t:'6th place, AI competition',k:'p',r:80,h:'6th place, AI & Business Innovation Competition',d:'My team came 6th at the competition run by BERI and UTS College, supported by Google for Education. We won BDT 15,000.'},
   {t:'Cyber security intern',k:'p',r:68,h:'Cybersecurity at Networkwalks',d:'I started a cybersecurity internship at Networkwalks in 2026.'},
   {t:'',k:'me',r:76,h:'That\'s me',d:'The watercolor portrait. The real one is slightly less colourful.'},
   {t:'Python',k:'a',r:56,h:'Python',d:'My main language. I\'m working through intermediate topics and practising on LeetCode.'},
   {t:'AWS',k:'a',r:52,h:'AWS and cloud',d:'Learning the core services and how cloud setups fit together. Certifications come next.'},
   {t:'Linux',k:'s',r:46,h:'Linux',d:'Comfortable in the terminal and with bash scripts.'},
   {t:'Node.js',k:'s',r:50,h:'Web and Node.js',d:'I built nazrulacademybd.org with HTML, JavaScript and Node.js.'},
   {t:'Maths & stats',k:'s',r:54,h:'Maths and statistics',d:'A-Level Maths with Statistics, after Additional Maths at O Level. Machine learning runs on probability.'},
   {t:'Computer Science',k:'s',r:58,h:'Computer Science',d:'Algorithms, data structures and networking. The subject I enjoy most.'},
   {t:'Clubs',k:'s',r:48,h:'School clubs',d:'Founder of the ICT Club and the Creative Writing Club, Deputy Coordinator of the Science Club, and Organizing Secretary of STEM Fest 2025.'}
  ];
  let W=0,H=0,f=1,gravity=false,running=false,lx=null,ly=null,last=performance.now();
  const O=DATA.map(d=>{const el=document.createElement('div');el.className='orb '+d.k;el.textContent=d.t;if(d.k==='me')el.setAttribute('aria-label','Portrait');el.tabIndex=0;stage.appendChild(el);return {el,d,r0:d.r,r:d.r,x:0,y:0,vx:0,vy:0,a:0,drag:false};});
  function size(){
    W=stage.clientWidth;H=stage.clientHeight;f=clamp(W/1000,.55,1);
    O.forEach(o=>{o.r=o.r0*f;const s=o.r*2;o.el.style.width=s+'px';o.el.style.height=s+'px';o.el.style.fontSize=(o.r*(o.d.k==='s'?.25:.21)).toFixed(1)+'px';o.el.style.padding=(o.d.k==='me'?0:o.r*.14).toFixed(1)+'px';});
  }
  function scatter(){
    O.forEach((o,i)=>{
      for(let n=0;n<60;n++){
        o.x=o.r+Math.random()*(W-o.r*2);o.y=o.r+Math.random()*(H*.7-o.r);
        if(O.slice(0,i).every(p=>Math.hypot(p.x-o.x,p.y-o.y)>p.r+o.r+4))break;
      }
      const a=Math.random()*6.28;o.vx=Math.cos(a)*30;o.vy=Math.sin(a)*30;
    });
  }
  function step(dt){
    const g=gravity?1500:0;
    O.forEach(o=>{
      if(o.drag)return;
      o.vy+=g*dt;
      if(!gravity&&!reduce){const sp=Math.hypot(o.vx,o.vy);if(sp<26){const a=Math.random()*6.28;o.vx+=Math.cos(a)*14*dt*60*.1;o.vy+=Math.sin(a)*14*dt*60*.1;}}
      const damp=gravity?.999:.9975;o.vx*=damp;o.vy*=damp;
      o.x+=o.vx*dt;o.y+=o.vy*dt;
      if(lx!==null&&!gravity){const dx=o.x-lx,dy=o.y-ly,d=Math.hypot(dx,dy),R=o.r+70;if(d<R&&d>1){const k=(1-d/R)*260*dt;o.vx+=dx/d*k;o.vy+=dy/d*k;}}
      if(o.x<o.r){o.x=o.r;o.vx=Math.abs(o.vx)*.8;}
      if(o.x>W-o.r){o.x=W-o.r;o.vx=-Math.abs(o.vx)*.8;}
      if(o.y<o.r){o.y=o.r;o.vy=Math.abs(o.vy)*.8;}
      if(o.y>H-o.r){o.y=H-o.r;o.vy=-Math.abs(o.vy)*.55;if(Math.abs(o.vy)<30)o.vy=0;o.vx*=.985;}
    });
    for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++){
      const a=O[i],b=O[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
      if(d<m&&d>.01){
        const nx=dx/d,ny=dy/d,ov=m-d;
        const wa=a.drag?0:1,wb=b.drag?0:1,ws=(wa+wb)||1;
        a.x-=nx*ov*wa/ws;a.y-=ny*ov*wa/ws;b.x+=nx*ov*wb/ws;b.y+=ny*ov*wb/ws;
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(rv<0){const imp=-(1+.82)*rv/ws;if(wa){a.vx-=nx*imp;a.vy-=ny*imp;}if(wb){b.vx+=nx*imp;b.vy+=ny*imp;}}
      }
    }
  }
  function draw(){
    O.forEach(o=>{
      o.a+=(clamp(o.vx*.0007,-.3,.3)-o.a)*.12;
      o.el.style.transform='translate3d('+(o.x-o.r).toFixed(1)+'px,'+(o.y-o.r).toFixed(1)+'px,0) rotate('+o.a.toFixed(3)+'rad)';
      if(lx!==null){const dx=lx-o.x,dy=ly-o.y,d=Math.hypot(dx,dy)||1;o.el.style.setProperty('--hx',(50+dx/d*34).toFixed(0)+'%');o.el.style.setProperty('--hy',(50+dy/d*34).toFixed(0)+'%');}
    });
  }
  function loop(t){
    if(!running)return;
    const dt=Math.min(.033,(t-last)/1000);last=t;
    step(dt/2);step(dt/2);draw();
    requestAnimationFrame(loop);
  }
  new IntersectionObserver(es=>{
    const on=es[0].isIntersecting;
    if(on&&!running){running=true;last=performance.now();requestAnimationFrame(loop);}else if(!on)running=false;
  },{threshold:0}).observe(stage);
  /* pointer: light + dragging */
  function pos(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  stage.addEventListener('pointermove',e=>{
    const [x,y]=pos(e);lx=x;ly=y;
    stage.style.setProperty('--lx',x+'px');stage.style.setProperty('--ly',y+'px');
  });
  stage.addEventListener('pointerleave',()=>{lx=ly=null;});
  let cur=null,gx=0,gy=0,t0=0,mv=0,hist=[];
  O.forEach(o=>{
    o.el.addEventListener('pointerdown',e=>{
      e.preventDefault();o.el.setPointerCapture(e.pointerId);
      const [x,y]=pos(e);cur=o;gx=x-o.x;gy=y-o.y;t0=performance.now();mv=0;hist=[[x,y,t0]];
      o.drag=true;o.vx=o.vy=0;o.el.classList.add('drag');o.el.style.zIndex=5;
    });
    o.el.addEventListener('pointermove',e=>{
      if(cur!==o)return;
      const [x,y]=pos(e);
      mv+=Math.abs(x-gx-o.x)+Math.abs(y-gy-o.y);
      o.x=clamp(x-gx,o.r,W-o.r);o.y=clamp(y-gy,o.r,H-o.r);
      hist.push([x,y,performance.now()]);if(hist.length>6)hist.shift();
    });
    const up=e=>{
      if(cur!==o)return;cur=null;o.drag=false;o.el.classList.remove('drag');o.el.style.zIndex='';
      const a=hist[0],b=hist[hist.length-1],dtm=Math.max(16,b[2]-a[2]);
      if(performance.now()-b[2]<120){o.vx=clamp((b[0]-a[0])/dtm*1000,-2200,2200);o.vy=clamp((b[1]-a[1])/dtm*1000,-2200,2200);}
      if(mv<8&&performance.now()-t0<400)show(o);
    };
    o.el.addEventListener('pointerup',up);o.el.addEventListener('pointercancel',up);
    o.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(o);}});
  });
  function show(o){
    info.textContent='';
    const h=document.createElement('h3');h.textContent=o.d.h;
    const p=document.createElement('p');p.textContent=o.d.d;
    info.append(h,p);
    if(o.d.l){const a=document.createElement('a');a.href=o.d.l[0];a.target='_blank';a.rel='noopener';a.textContent=o.d.l[1]+' \u2197';info.appendChild(a);}
  }
  $('#gBtn').addEventListener('click',e=>{gravity=!gravity;e.target.textContent=gravity?'Turn gravity off':'Turn gravity on';if(!gravity)O.forEach(o=>{o.vy-=500*Math.random();});});
  $('#shBtn').addEventListener('click',()=>O.forEach(o=>{const a=Math.random()*6.28,s=500+Math.random()*700;o.vx=Math.cos(a)*s;o.vy=(gravity?-Math.abs(Math.sin(a)):Math.sin(a))*s;}));
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const ow=W||1,oh=H||1;size();O.forEach(o=>{o.x=clamp(o.x*W/ow,o.r,W-o.r);o.y=clamp(o.y*H/oh,o.r,H-o.r);});},200);});
  size();scatter();draw();
})();

/* ---------- SOUND (made in the browser, no files) ---------- */
const sfx=(()=>{
  let ctx=null,on=false,master;
  function init(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.connect(master);
    [110,164.8,220.3].forEach((hz,i)=>{
      const o=ctx.createOscillator();o.type=i===1?'triangle':'sine';o.frequency.value=hz;
      const g=ctx.createGain();g.gain.value=.05;
      const l=ctx.createOscillator();l.frequency.value=.07+i*.03;
      const lg=ctx.createGain();lg.gain.value=.025;l.connect(lg);lg.connect(g.gain);
      o.connect(g);g.connect(f);o.start();l.start();
    });
  }
  function blip(freq,dur,vol,type){
    if(!on||!ctx)return;const t=ctx.currentTime;
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';
    o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*1.5,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+dur+.03);
  }
  let lastTick=0;
  return {
    toggle(){if(!ctx)init();ctx.resume();on=!on;master.gain.setTargetAtTime(on?.55:0,ctx.currentTime,.4);if(on)blip(523,.18,.07,'triangle');return on;},
    tick(){const n=performance.now();if(n-lastTick<70)return;lastTick=n;blip(740,.06,.035);},
    pop(){blip(330,.18,.09,'triangle');}
  };
})();
window.sfx=sfx;
const sndBtn=$('#snd');
sndBtn.addEventListener('click',()=>{sndBtn.setAttribute('aria-pressed',sfx.toggle());});
$$('.btn,.pill a,.sk-btn,.print,.chips button,.brand,.theme,.snd').forEach(el=>{el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')sfx.tick();});});
$$('.btn,.sk-btn,.chips button').forEach(el=>el.addEventListener('click',()=>sfx.pop()));
pic.addEventListener('click',()=>sfx.pop());

/* ---------- THEME ---------- */
const tm=document.querySelector('meta[name="theme-color"]');
function applyTheme(t){root.dataset.theme=t;if(tm)tm.content=t==='dark'?'#0f1626':'#f3efe6';}
applyTheme(root.dataset.theme||'light');
$('#theme').addEventListener('click',()=>{const t=root.dataset.theme==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem('theme',t);}catch(e){}});

/* ---------- BOOT ---------- */
function layout(){mqBuild();hsMeasure();dirty=true;}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(layout,150);});
addEventListener('load',layout);
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(layout);
layout();
requestAnimationFrame(frame);
})();
