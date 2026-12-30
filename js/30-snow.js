/* ===== Новогодний снег: сугроб внизу окна и снеговик (до 8 января включительно) ===== */
(function(){
const END=new Date(2027,0,9).getTime();
if(Date.now()>=END)return;
const H=190,STEP=3,BASE=34,MINH=7,RMAX=30,RMIN=7,MAXB=12;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}catch(e){}return null;};
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let W=0,dpr=1,cv,ctx,fall,fctx,btn,tools,play=false,hid=ls('snowOff')==='1',raf=0,lastT=0,frameN=0,toasted=false;
let h=[],balls=[],flakes=[],held=null,last=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dark=()=>document.body.classList.contains('dark');

function initH(){const n=Math.ceil(W/STEP)+2;h=[];for(let i=0;i<n;i++){const x=i*STEP;h.push(BASE+5*Math.sin(x/70)+3.5*Math.sin(x/23+1.3)+2*Math.sin(x/9+.7));}}
function surf(x){const f=clamp(x/STEP,0,h.length-1.001),i=Math.floor(f),t=f-i;return h[i]*(1-t)+h[i+1]*t;}
function surfAvg(x,r){return(surf(x-r*.6)+surf(x)+surf(x+r*.6))/3;}
function carve(x,r,amt){const a=Math.max(0,Math.floor((x-r)/STEP)),b=Math.min(h.length-1,Math.ceil((x+r)/STEP));
for(let i=a;i<=b;i++){const d=Math.abs(i*STEP-x)/r;if(d>=1)continue;h[i]=Math.max(MINH,h[i]-amt*Math.cos(d*Math.PI/2));}}

function resize(){const w=window.innerWidth;if(w===W)return;W=w;dpr=Math.min(2,window.devicePixelRatio||1);
cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
if(fall){fall.width=W*dpr;fall.height=window.innerHeight*dpr;fctx.setTransform(dpr,0,0,dpr,0,0);}
const prev=h.slice();initH();if(prev.length>1){for(let i=0;i<h.length;i++){const j=Math.round(i*(prev.length-1)/(h.length-1));if(prev[j]<h[i])h[i]=prev[j];}}
balls.forEach(b=>{b.x=clamp(b.x,b.r,W-b.r);});}

function support(b){let ty=(H-surfAvg(b.x,b.r))-b.r*.8,sup=null;
for(const o of balls){if(o===b||o===held)continue;const dx=b.x-o.x,d=b.r+o.r;if(Math.abs(dx)>=d)continue;if(o.y<b.y-b.r*.3)continue;const yy=o.y-Math.sqrt(d*d-dx*dx);if(yy<ty){ty=yy;sup=o;}}
return{ty,sup};}

function step(){
for(const b of balls){if(b===held)continue;const s=support(b);
if(b.y<s.ty-.5){b.vy=Math.min(b.vy+.55,13);b.y=Math.min(b.y+b.vy,s.ty);b.rest=false;}
else if(b.y>s.ty+.5){b.y+=Math.max(-3,(s.ty-b.y)*.3);b.vy=0;b.rest=false;}
else{b.y=s.ty;b.vy=0;
if(s.sup){const dx=b.x-s.sup.x,d=b.r+s.sup.r;if(Math.abs(dx)<.3*d){b.x+=(s.sup.x-b.x)*.2;b.rest=Math.abs(dx)<2;}else{b.x+=Math.sign(dx)*Math.min(2.2,.6+Math.abs(dx)/d*2);b.rest=false;}}
else b.rest=true;}
b.x=clamp(b.x,b.r,W-b.r);}
if(frameN%15===0)findSnowman();
if(!reduce){const ih=window.innerHeight;for(const f of flakes){f.ph+=.02;f.y+=f.vy;f.x+=Math.sin(f.ph)*.4;if(f.y>ih+5){f.y=-5;f.x=Math.random()*W;}if(f.x>W+5)f.x=-5;if(f.x<-5)f.x=W+5;}}}

function findSnowman(){balls.forEach(b=>{b.dress=0;});let found=false;
for(const a of balls){if(!a.rest)continue;
for(const m of balls){if(m===a||!m.rest||m.r>a.r-1.5||m.y>=a.y||Math.abs(m.x-a.x)>.35*(a.r+m.r)||Math.hypot(m.x-a.x,m.y-a.y)>a.r+m.r+3)continue;
for(const t of balls){if(t===a||t===m||!t.rest||t.r>m.r-1.5||t.y>=m.y||Math.abs(t.x-m.x)>.35*(m.r+t.r)||Math.hypot(t.x-m.x,t.y-m.y)>m.r+t.r+3)continue;
a.dress=3;m.dress=2;t.dress=1;found=true;}}}
if(found&&!toasted){toasted=true;try{toast('Снеговик готов! С Новым годом! \u26C4',5000);}catch(e){}}}

function draw(){ctx.clearRect(0,0,W,H);const dk=dark();
const g=ctx.createLinearGradient(0,H-60,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(1,dk?'#cfdbe8':'#e3edf7');
ctx.beginPath();ctx.moveTo(0,H);for(let i=0;i<h.length;i++)ctx.lineTo(i*STEP,H-h[i]);ctx.lineTo(W+STEP,H);ctx.closePath();ctx.fillStyle=g;ctx.fill();
ctx.beginPath();for(let i=0;i<h.length;i++){const X=i*STEP,Y=H-h[i];if(i)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);}ctx.strokeStyle=dk?'rgba(190,210,230,.8)':'rgba(110,140,170,.6)';ctx.lineWidth=1.2;ctx.stroke();
const list=balls.slice().sort((p,q)=>q.r-p.r);for(const b of list)drawBall(b,dk);}

function drawBall(b,dk){const{x,y,r}=b;const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9e6f3');
ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=dk?'rgba(190,210,230,.9)':'rgba(110,140,170,.7)';ctx.lineWidth=1.2;ctx.stroke();
if(b.dress===2||b.dress===3){const n=b.dress===2?3:0;ctx.fillStyle='#34414c';for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(x,y-r*.35+i*r*.4,Math.max(1.5,r*.09),0,Math.PI*2);ctx.fill();}}
if(b.dress===2){ctx.strokeStyle='#6b4a2b';ctx.lineWidth=Math.max(1.5,r*.12);ctx.lineCap='round';
for(const s of[-1,1]){const sx=x+s*r*.9,sy=y-r*.1,ex=x+s*r*1.9,ey=y-r*.9;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);ctx.stroke();ctx.beginPath();ctx.moveTo(sx+(ex-sx)*.65,sy+(ey-sy)*.65);ctx.lineTo(sx+(ex-sx)*.65+s*r*.35,sy+(ey-sy)*.65-r*.35);ctx.stroke();}}
if(b.dress===1){ctx.fillStyle='#34414c';for(const s of[-1,1]){ctx.beginPath();ctx.arc(x+s*r*.32,y-r*.2,Math.max(1.3,r*.11),0,Math.PI*2);ctx.fill();}
for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(x+i*r*.2,y+r*.45-Math.abs(i)*r*.07,Math.max(1,r*.06),0,Math.PI*2);ctx.fill();}
ctx.fillStyle='#e8751a';ctx.beginPath();ctx.moveTo(x,y-r*.05);ctx.lineTo(x+r*.9,y+r*.12);ctx.lineTo(x,y+r*.2);ctx.closePath();ctx.fill();
ctx.fillStyle='#5b6b7b';ctx.fillRect(x-r*.62,y-r*1.55,r*1.24,r*.8);ctx.fillStyle='#b23a48';ctx.fillRect(x-r*.62,y-r*.95,r*1.24,r*.16);ctx.fillStyle='#5b6b7b';ctx.fillRect(x-r*.95,y-r*.8,r*1.9,r*.12);}}

function drawFall(){if(!fctx)return;fctx.clearRect(0,0,W,window.innerHeight);const dk=dark();fctx.fillStyle=dk?'rgba(255,255,255,.85)':'#ffffff';fctx.strokeStyle='rgba(110,140,170,.55)';fctx.lineWidth=.7;
for(const f of flakes){fctx.beginPath();fctx.arc(f.x,f.y,f.r,0,Math.PI*2);fctx.fill();if(!dk)fctx.stroke();}}

function frame(t){raf=requestAnimationFrame(frame);if(t-lastT<32)return;lastT=t;frameN++;if(Date.now()>=END){cleanup();return;}step();draw();drawFall();}
function start(){if(!raf&&!hid)raf=requestAnimationFrame(frame);}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}

function pos(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:clamp(e.clientY-r.top,0,H)};}
function hit(p){let best=null;for(const b of balls){if(Math.hypot(p.x-b.x,p.y-b.y)<=b.r+6&&(!best||b.y<best.y))best=b;}return best;}
function down(e){if(!play)return;e.preventDefault();const p=pos(e);let b=hit(p);
if(b){b.scoop=false;}
else if(p.y>=H-surf(p.x)-12){b={x:p.x,y:p.y,r:RMIN-1,vy:0,rest:false,dress:0,scoop:true};balls.push(b);if(balls.length>MAXB)balls.shift();}
else return;
held=b;b.vy=0;b.rest=false;last=p;try{cv.setPointerCapture(e.pointerId);}catch(_){}}
function move(e){if(!held)return;e.preventDefault();const p=pos(e);const d=Math.hypot(p.x-last.x,p.y-last.y);
held.x=clamp(p.x,held.r,W-held.r);held.y=p.y;
if(held.scoop&&p.y>=H-surf(p.x)-held.r*.8){held.r=Math.min(RMAX,held.r+d*.07);carve(p.x,held.r,Math.min(1.6,d*.12));}
last=p;}
function up(e){if(!held)return;const b=held;held=null;if(b.scoop&&b.r<RMIN+1){balls.splice(balls.indexOf(b),1);}b.scoop=false;try{cv.releasePointerCapture(e.pointerId);}catch(_){}}

function setPlay(on){play=on;cv.style.pointerEvents=on?'auto':'none';cv.style.cursor=on?'grab':'';tools.style.display=on?'flex':'none';btn.classList.toggle('on',on);
if(on)try{toast('Тяните мышью по сугробу, чтобы скатать шар, и складывайте шары друг на друга',4500);}catch(e){}}
function setHidden(v){hid=v;ls('snowOff',v?'1':null);cv.style.display=v?'none':'';if(fall)fall.style.display=v?'none':'';if(v){setPlay(false);stop();}else start();btn.classList.toggle('off',v);btn.title=v?'Вернуть снег':'Новогодний снег: нажмите, чтобы лепить снеговика';}
function reset(){balls=[];toasted=false;initH();}
function cleanup(){stop();[cv,fall,btn,tools].forEach(e=>{if(e&&e.parentNode)e.parentNode.removeChild(e);});}

function build(){const R=document.getElementById('barR');if(!R||document.getElementById('snowCv'))return;
const st=document.createElement('style');st.textContent='#snowCv{position:fixed;left:0;bottom:0;width:100vw;height:'+H+'px;z-index:4;pointer-events:none;touch-action:none}#snowFall{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:3;pointer-events:none}'
+'#snowBtn{font-size:16px;line-height:1;padding:8px 9px!important}#snowBtn.on{background:#2a7fff!important}#snowBtn.off{opacity:.55}'
+'#snowTools{position:fixed;left:50%;bottom:'+(H+6)+'px;transform:translateX(-50%);z-index:7;display:none;gap:6px}#snowTools button{padding:6px 12px;border:1px solid #8886;border-radius:14px;background:#fffd;color:#222;font-size:13px;cursor:pointer}body.dark #snowTools button{background:#262c31dd;color:#e6e6e6}'
+'@media print{#snowCv,#snowFall,#snowBtn,#snowTools{display:none!important}}';document.head.appendChild(st);
cv=document.createElement('canvas');cv.id='snowCv';cv.setAttribute('aria-hidden','true');ctx=cv.getContext('2d');document.body.appendChild(cv);
if(!reduce){fall=document.createElement('canvas');fall.id='snowFall';fall.setAttribute('aria-hidden','true');fctx=fall.getContext('2d');document.body.appendChild(fall);
for(let i=0;i<32;i++)flakes.push({x:Math.random()*window.innerWidth,y:Math.random()*window.innerHeight,r:1+Math.random()*1.8,vy:.35+Math.random()*.7,ph:Math.random()*6.28});}
tools=document.createElement('div');tools.id='snowTools';
const b1=document.createElement('button');b1.type='button';b1.textContent='Сбросить';b1.onclick=reset;
const b2=document.createElement('button');b2.type='button';b2.textContent='Убрать снег';b2.onclick=()=>setHidden(true);
const b3=document.createElement('button');b3.type='button';b3.textContent='Готово';b3.onclick=()=>setPlay(false);
tools.append(b1,b2,b3);document.body.appendChild(tools);
btn=document.createElement('button');btn.id='snowBtn';btn.type='button';btn.textContent='\u2744';btn.setAttribute('aria-label','Новогодний снег');R.insertBefore(btn,document.getElementById('bBell')||document.getElementById('q')||null);
btn.onclick=()=>{if(hid){setHidden(false);return;}setPlay(!play);};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
resize();window.addEventListener('resize',resize);setHidden(hid);
setInterval(()=>{if(Date.now()>=END)cleanup();},60000);}

const _ai=window.afterInit;
window.afterInit=async function(){if(_ai)await _ai.apply(this,arguments);try{build();}catch(e){}};
window.__snow={get balls(){return balls;},get h(){return h;},get play(){return play;},get hidden(){return hid;},reset};
})();
