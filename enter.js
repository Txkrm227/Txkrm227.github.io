(function(){
var root=document.documentElement,en=document.getElementById('enter');
if(!en)return;
function done(){if(en&&en.parentNode)en.remove();root.classList.remove('intro');window.dispatchEvent(new Event('entered'));}
if(!root.classList.contains('intro')){done();return;}
var $=function(i){return document.getElementById(i)};
var frame=$('enFrame'),stage=$('enStage'),win=$('enWin'),btn=$('enBtn'),ring=$('enRing'),lbl=$('enLbl'),name=$('enName'),flash=$('enFlash'),cv=$('enDust'),clock=$('enClock');
var ctx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio||1,1.5),coarse=matchMedia('(pointer:coarse)').matches;
var tx=innerWidth*.6,ty=innerHeight*.45,cx=tx,cy=ty,px=0,py=0,sx=0,sy=0,touched=false;
var p=0,holding=false,opened=false,t0=performance.now(),last=t0,HOLD=1100;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;if(RM)en.classList.add('rm');
var R=2*Math.PI*54;ring.style.strokeDasharray=R;ring.style.strokeDashoffset=R;
/* letters */
[].forEach.call(name.querySelectorAll('span'),function(row,ri){var t=row.textContent;row.textContent='';[].forEach.call(t,function(c,i){var s=document.createElement('i');s.textContent=c;s.style.setProperty('--d',(ri*7+i)*55+300+'ms');row.appendChild(s);});});
var lets=[].slice.call(name.querySelectorAll('i')),LC=[];
function cacheL(){LC=lets.map(function(l){var r=l.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});}
setTimeout(cacheL,1500);addEventListener('resize',function(){setTimeout(cacheL,100);});
/* clock */
function tick(){try{clock.textContent='Dhaka '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Dhaka'});}catch(e){}}tick();var ck=setInterval(tick,30000);
/* dust */
var P=[];function size(){W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';}
size();addEventListener('resize',size);
var N=coarse?60:110;for(var i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),z:.2+Math.random()*.8,vx:(Math.random()-.5)*.004,vy:-.004-Math.random()*.01,ph:Math.random()*6.28});
/* pointer */
addEventListener('pointermove',function(e){touched=true;tx=e.clientX;ty=e.clientY;px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;},{passive:true});
btn.addEventListener('pointerdown',function(e){e.preventDefault();if(RM){open();return;}start();try{btn.setPointerCapture(e.pointerId);}catch(_){}});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){btn.addEventListener(ev,function(){holding=false;});});
btn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)open();}});
btn.addEventListener('contextmenu',function(e){e.preventDefault();});
$('enSkip').addEventListener('click',function(){finish(true);});
addEventListener('keydown',function(e){if(e.key==='Escape')finish(true);});
function start(){if(opened)return;holding=true;lbl.innerHTML='Keep<br/>holding';if(window.sfx&&sfx.tick)sfx.tick();}
function open(){if(opened)return;opened=true;holding=false;p=1;btn.classList.add('done');lbl.innerHTML='Opening';if(window.sfx&&sfx.pop)sfx.pop();
  en.classList.add('opening');
  setTimeout(function(){flash.classList.add('on');},900);
  setTimeout(function(){finish(false);},1700);}
function finish(skip){if(finish.d)return;finish.d=1;opened=true;try{sessionStorage.setItem('entered','1');}catch(e){}
  clearInterval(ck);cancelAnimationFrame(raf);
  if(skip){en.classList.add('out');setTimeout(done,450);}else{en.classList.add('out');setTimeout(done,700);}}
var raf;
function frameLoop(t){
  var rdt=Math.min(.25,(t-last)/1000),dt=rdt;last=t;var s=(t-t0)/1000;
  if(!touched){tx=innerWidth*(.55+.28*Math.sin(s*.6));ty=innerHeight*(.45+.2*Math.sin(s*.9+1));px=(tx/innerWidth-.5)*2;py=(ty/innerHeight-.5)*2;}
  if(p>0&&!opened){var wr=win.getBoundingClientRect();tx+=(wr.left+wr.width/2-tx)*p*.08;ty+=(wr.top+wr.height/2-ty)*p*.08;}
  cx+=(tx-cx)*.09;cy+=(ty-cy)*.09;sx+=(px-sx)*.06;sy+=(py-sy)*.06;
  if(!opened){p+=(holding?rdt*1000/HOLD:-rdt*1000/(HOLD*.6));p=Math.max(0,Math.min(1,p));if(p>=1)open();else if(p<=0&&lbl.textContent.indexOf('Keep')===0)lbl.innerHTML='Hold to<br/>enter';}
  ring.style.strokeDashoffset=R*(1-p);
  var shake=opened||RM?0:p*p*3;
  var jx=(Math.random()-.5)*shake,jy=(Math.random()-.5)*shake;
  en.style.setProperty('--mx',cx.toFixed(1)+'px');en.style.setProperty('--my',cy.toFixed(1)+'px');
  en.style.setProperty('--p',p.toFixed(3));
  if(!opened){
    frame.style.transform='translate3d('+(-sx*10+jx).toFixed(2)+'px,'+(-sy*8+jy).toFixed(2)+'px,0) rotateY('+(sx*5).toFixed(2)+'deg) rotateX('+(-sy*4).toFixed(2)+'deg) scale('+(1+p*.12).toFixed(3)+')';
    name.style.transform='translate3d('+(sx*14).toFixed(1)+'px,'+(sy*8).toFixed(1)+'px,0)';
  }
  /* letters react to torch */
  if(LC.length)for(var i=0;i<lets.length;i++){var d=Math.hypot(cx-LC[i][0],(cy-LC[i][1])*.8);var k=Math.max(0,1-d/240);lets[i].style.fontVariationSettings='"wght" '+(520+k*280|0)+',"wdth" '+(78+k*22).toFixed(0);lets[i].style.opacity=.55+k*.45;}
  /* dust */
  ctx.clearRect(0,0,W,H);
  for(var j=0;j<P.length;j++){var q=P[j];q.x+=q.vx*q.z+Math.sin(s*.5+q.ph)*.0003;q.y+=q.vy*q.z;if(q.y<-.02){q.y=1.02;q.x=Math.random();}if(q.x<-.02)q.x=1.02;if(q.x>1.02)q.x=-.02;
    var X=(q.x-sx*.02*q.z)*W,Y=q.y*H;var dd=Math.hypot(X/dpr-cx,Y/dpr-cy);var lit=Math.max(0,1-dd/300);
    var a=(.07+lit*.75)*(.6+.4*Math.sin(s*2+q.ph))*q.z;ctx.globalAlpha=Math.max(0,a);ctx.fillStyle='#ffe9c4';ctx.beginPath();ctx.arc(X,Y,(.7+q.z*1.6+lit*1.2)*dpr,0,6.283);ctx.fill();}
  raf=requestAnimationFrame(frameLoop);
}
raf=requestAnimationFrame(frameLoop);
setTimeout(function(){en.classList.add('ready');},60);
if(document.activeElement===document.body)setTimeout(function(){try{btn.focus({preventScroll:true});}catch(e){}},900);
})();
