/* ===== Новогодний снег: сугроб, снеговик и снежки (до 8 января включительно) ===== */
(function(){
const END=new Date(2027,0,9).getTime();
if(Date.now()>=END)return;
const H=190,STEP=3,BASE=34,MINH=7,RMAX=30,RMIN=7,MAXB=12,THROWR=17,GRAV=.5;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}catch(e){}return null;};
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let W=0,dpr=1,cv,ctx,fall,fctx,btn,tcv,hid=ls('snowOff')==='1',raf=0,lastT=0,frameN=0,swallowTill=0;
let h=[],h0=[],balls=[],flakes=[],shots=[],parts=[],splats=[],held=null,heldId=null,last=null,samples=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dark=()=>document.body.classList.contains('dark');
const top=()=>window.innerHeight-H;

function initH(){const n=Math.ceil(W/STEP)+2;h=[];h0=[];for(let i=0;i<n;i++){const x=i*STEP;const v=BASE+5*Math.sin(x/70)+3.5*Math.sin(x/23+1.3)+2*Math.sin(x/9+.7);h.push(v);h0.push(v);}}
function surf(x){const f=clamp(x/STEP,0,h.length-1.001),i=Math.floor(f),t=f-i;return h[i]*(1-t)+h[i+1]*t;}
function surfAvg(x,r){return(surf(x-r*.6)+surf(x)+surf(x+r*.6))/3;}
function carve(x,r,amt){const a=Math.max(0,Math.floor((x-r)/STEP)),b=Math.min(h.length-1,Math.ceil((x+r)/STEP));
for(let i=a;i<=b;i++){const d=Math.abs(i*STEP-x)/r;if(d>=1)continue;const k=amt*Math.cos(d*Math.PI/2);h[i]=clamp(h[i]-k,MINH,h0[i]+10);}}

function resize(){const w=window.innerWidth;dpr=Math.min(2,window.devicePixelRatio||1);
if(w!==W){W=w;const prev=h.slice();initH();if(prev.length>1){for(let i=0;i<h.length;i++){const j=Math.round(i*(prev.length-1)/(h.length-1));if(prev[j]<h[i])h[i]=prev[j];}}balls.forEach(b=>{b.x=clamp(b.x,b.r,W-b.r);});}
cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
fall.width=W*dpr;fall.height=window.innerHeight*dpr;fctx.setTransform(dpr,0,0,dpr,0,0);}

function support(b){let ty=(H-surfAvg(b.x,b.r))-b.r*.8,sup=null;
for(const o of balls){if(o===b||o===held)continue;const dx=b.x-o.x,d=b.r+o.r;if(Math.abs(dx)>=d)continue;if(o.y<b.y-b.r*.3)continue;const yy=o.y-Math.sqrt(d*d-dx*dx);if(yy<ty){ty=yy;sup=o;}}
return{ty,sup};}

function burst(x,y,n,sp,col){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=(.4+Math.random())*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.3,r:1.2+Math.random()*2,life:0,max:22+Math.random()*22});}}
function addSnow(x,r){for(let i=0;i<h.length;i++){const d=Math.abs(i*STEP-x)/(r*2.2);if(d>=1)continue;h[i]=Math.min(h0[i]+10,h[i]+r*.12*Math.cos(d*Math.PI/2));}}

function moveShots(){const rc=tcv?tcv.getBoundingClientRect():{left:0,top:0,right:W,bottom:window.innerHeight};
for(let k=shots.length-1;k>=0;k--){const q=shots[k];q.life++;q.vy+=GRAV;let done=false;
const sp=Math.hypot(q.vx,q.vy),n=Math.max(1,Math.ceil(sp/7)),sx=q.vx/n,sy=q.vy/n;
for(let s=0;s<n&&!done;s++){q.x+=sx;q.y+=sy;
if(q.y+q.r*.4>=window.innerHeight-surf(q.x)&&q.vy>0){burst(q.x,q.y,10,3.2);addSnow(q.x,q.r);done=true;break;}
if(q.x<q.r*.3||q.x>W-q.r*.3||q.y<rc.top){burst(clamp(q.x,0,W),Math.max(q.y,rc.top),9,3);done=true;break;}
if(q.x>=rc.left&&q.x<=rc.right&&q.y>=rc.top&&q.y<=rc.bottom&&typeof hit==='function'){const p=hit(q.x-rc.left,q.y-rc.top);
if(p){const w=toWorld(q.x-rc.left,q.y-rc.top);const bl=[];const R=q.r*(1.1+Math.random()*.4);for(let i=0;i<7;i++){const a=Math.random()*6.28,d=Math.random()*R*.8;bl.push({dx:Math.cos(a)*d,dy:Math.sin(a)*d,r:R*(.3+Math.random()*.35)});}
for(let i=0;i<6;i++){const a=Math.random()*6.28,d=R*(1+Math.random()*.9);bl.push({dx:Math.cos(a)*d,dy:Math.sin(a)*d,r:R*(.1+Math.random()*.12)});}
bl.push({dx:0,dy:0,r:R*.7});splats.push({wx:w[0],wy:w[1],bl,life:0});if(splats.length>40)splats.shift();burst(q.x,q.y,16,4.5);done=true;break;}}}
if(done||q.life>300)shots.splice(k,1);}}

function step(){
for(const b of balls){if(b===held)continue;const s=support(b);
if(b.y<s.ty-.5){b.vy=Math.min(b.vy+.55,13);b.y=Math.min(b.y+b.vy,s.ty);b.rest=false;}
else if(b.y>s.ty+.5){b.y+=Math.max(-3,(s.ty-b.y)*.3);b.vy=0;b.rest=false;}
else{b.y=s.ty;b.vy=0;
if(s.sup){const dx=b.x-s.sup.x,d=b.r+s.sup.r;if(Math.abs(dx)<.3*d){b.x+=(s.sup.x-b.x)*.2;b.rest=Math.abs(dx)<2;}else{b.x+=Math.sign(dx)*Math.min(2.2,.6+Math.abs(dx)/d*2);b.rest=false;}}
else b.rest=true;}
b.x=clamp(b.x,b.r,W-b.r);}
if(frameN%15===0)findSnowman();
if(frameN%4===0){for(let i=0;i<h.length;i++)if(h[i]<h0[i])h[i]=Math.min(h0[i],h[i]+.06);}
if(shots.length)moveShots();
for(let k=parts.length-1;k>=0;k--){const p=parts[k];p.life++;p.vy+=.25;p.x+=p.vx;p.y+=p.vy;if(p.life>p.max)parts.splice(k,1);}
for(let k=splats.length-1;k>=0;k--){if(++splats[k].life>170)splats.splice(k,1);}
if(!reduce){const ih=window.innerHeight;for(const f of flakes){f.ph+=.02;f.y+=f.vy;f.x+=Math.sin(f.ph)*.4;if(f.y>ih+5){f.y=-5;f.x=Math.random()*W;}if(f.x>W+5)f.x=-5;if(f.x<-5)f.x=W+5;}}}

function findSnowman(){balls.forEach(b=>{b.dress=0;});
for(const a of balls){if(!a.rest)continue;
for(const m of balls){if(m===a||!m.rest||m.r>a.r-1.5||m.y>=a.y||Math.abs(m.x-a.x)>.35*(a.r+m.r)||Math.hypot(m.x-a.x,m.y-a.y)>a.r+m.r+3)continue;
for(const t of balls){if(t===a||t===m||!t.rest||t.r>m.r-1.5||t.y>=m.y||Math.abs(t.x-m.x)>.35*(m.r+t.r)||Math.hypot(t.x-m.x,t.y-m.y)>m.r+t.r+3)continue;
a.dress=3;m.dress=2;t.dress=1;}}}}

function draw(){ctx.clearRect(0,0,W,H);const dk=dark();
const g=ctx.createLinearGradient(0,H-60,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(1,dk?'#cfdbe8':'#e3edf7');
ctx.beginPath();ctx.moveTo(0,H);for(let i=0;i<h.length;i++)ctx.lineTo(i*STEP,H-h[i]);ctx.lineTo(W+STEP,H);ctx.closePath();ctx.fillStyle=g;ctx.fill();
ctx.beginPath();for(let i=0;i<h.length;i++){const X=i*STEP,Y=H-h[i];if(i)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);}ctx.strokeStyle=dk?'rgba(190,210,230,.8)':'rgba(110,140,170,.6)';ctx.lineWidth=1.2;ctx.stroke();
const list=balls.slice().sort((p,q)=>q.r-p.r);for(const b of list)drawBall(ctx,b,dk);}

function drawBall(c,b,dk){const{x,y,r}=b;const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9e6f3');
c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle=dk?'rgba(190,210,230,.9)':'rgba(110,140,170,.7)';c.lineWidth=1.2;c.stroke();
if(!b.dress)return;
if(b.dress===2){c.fillStyle='#34414c';for(let i=0;i<3;i++){c.beginPath();c.arc(x,y-r*.35+i*r*.4,Math.max(1.5,r*.09),0,Math.PI*2);c.fill();}
c.strokeStyle='#6b4a2b';c.lineWidth=Math.max(1.5,r*.12);c.lineCap='round';
for(const s of[-1,1]){const sx=x+s*r*.9,sy=y-r*.1,ex=x+s*r*1.9,ey=y-r*.9;c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.stroke();c.beginPath();c.moveTo(sx+(ex-sx)*.65,sy+(ey-sy)*.65);c.lineTo(sx+(ex-sx)*.65+s*r*.35,sy+(ey-sy)*.65-r*.35);c.stroke();}}
if(b.dress===1){c.fillStyle='#34414c';for(const s of[-1,1]){c.beginPath();c.arc(x+s*r*.32,y-r*.2,Math.max(1.3,r*.11),0,Math.PI*2);c.fill();}
for(let i=-2;i<=2;i++){c.beginPath();c.arc(x+i*r*.2,y+r*.45-Math.abs(i)*r*.07,Math.max(1,r*.06),0,Math.PI*2);c.fill();}
c.fillStyle='#e8751a';c.beginPath();c.moveTo(x,y-r*.05);c.lineTo(x+r*.9,y+r*.12);c.lineTo(x,y+r*.2);c.closePath();c.fill();
c.fillStyle='#5b6b7b';c.fillRect(x-r*.62,y-r*1.55,r*1.24,r*.8);c.fillStyle='#b23a48';c.fillRect(x-r*.62,y-r*.95,r*1.24,r*.16);c.fillStyle='#5b6b7b';c.fillRect(x-r*.95,y-r*.8,r*1.9,r*.12);}}

function drawFall(){fctx.clearRect(0,0,W,window.innerHeight);const dk=dark();
fctx.fillStyle=dk?'rgba(255,255,255,.85)':'#ffffff';fctx.strokeStyle='rgba(110,140,170,.55)';fctx.lineWidth=.7;
for(const f of flakes){fctx.beginPath();fctx.arc(f.x,f.y,f.r,0,Math.PI*2);fctx.fill();if(!dk)fctx.stroke();}
if(splats.length&&tcv&&typeof view!=='undefined'){const rc=tcv.getBoundingClientRect(),sc=Math.max(.7,view.s);
for(const s of splats){const a=s.life<110?1:Math.max(0,1-(s.life-110)/60);const X=rc.left+view.x+s.wx*view.s,Y=rc.top+view.y+s.wy*view.s;
fctx.globalAlpha=a*.95;fctx.fillStyle='rgba(110,140,170,.9)';for(const b of s.bl){fctx.beginPath();fctx.arc(X+b.dx*sc,Y+b.dy*sc,b.r*sc+1.3,0,6.283);fctx.fill();}
fctx.fillStyle='#fff';for(const b of s.bl){fctx.beginPath();fctx.arc(X+b.dx*sc,Y+b.dy*sc,b.r*sc,0,6.283);fctx.fill();}}fctx.globalAlpha=1;}
for(const p of parts){fctx.globalAlpha=1-p.life/p.max;fctx.fillStyle='rgba(110,140,170,.9)';fctx.beginPath();fctx.arc(p.x,p.y,p.r+.9,0,6.283);fctx.fill();fctx.fillStyle='#fff';fctx.beginPath();fctx.arc(p.x,p.y,p.r,0,6.283);fctx.fill();}
fctx.globalAlpha=1;
for(const q of shots)drawBall(fctx,{x:q.x,y:q.y,r:q.r,dress:0},dk);
if(held&&held.r<=THROWR)drawBall(fctx,{x:held.x,y:held.y+top(),r:held.r,dress:0},dk);}

function frame(t){raf=requestAnimationFrame(frame);if(t-lastT<32)return;lastT=t;frameN++;if(Date.now()>=END){cleanup();return;}step();draw();drawFall();}
function start(){if(!raf&&!hid)raf=requestAnimationFrame(frame);}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}

function ballAt(p){let best=null;for(const b of balls){if(Math.hypot(p.x-b.x,p.y-b.y)<=b.r+6&&(!best||b.y<best.y))best=b;}return best;}
function swallow(e){e.stopPropagation();e.preventDefault();}
function onDown(e){if(hid||e.button!==0||e.target!==tcv||held)return;const ly=e.clientY-top();if(ly<0)return;
const p={x:e.clientX,y:ly};let b=ballAt(p);
if(b){b.scoop=false;}
else if(p.y>=H-surf(p.x)-8){b={x:p.x,y:p.y,r:RMIN-1,vy:0,rest:false,dress:0,scoop:true};balls.push(b);if(balls.length>MAXB)balls.shift();}
else return;
swallow(e);held=b;heldId=e.pointerId;b.vy=0;b.rest=false;last=p;samples=[{t:performance.now(),x:e.clientX,y:e.clientY}];
try{tcv.setPointerCapture(e.pointerId);}catch(_){}}
function onMove(e){if(!held||e.pointerId!==heldId)return;swallow(e);const small=held.r<=THROWR,rt=tcv.getBoundingClientRect().top+held.r+2,ly=small?clamp(e.clientY-top(),rt-top(),H):clamp(e.clientY-top(),0,H),p={x:e.clientX,y:ly};const d=Math.hypot(p.x-last.x,p.y-last.y);
held.x=clamp(p.x,held.r,W-held.r);held.y=p.y;
if(held.scoop&&p.y>=H-surf(p.x)-held.r*.8){held.r=Math.min(RMAX,held.r+d*.07);carve(p.x,held.r,Math.min(1.6,d*.12));}
last=p;const now=performance.now();samples.push({t:now,x:e.clientX,y:e.clientY});while(samples.length>2&&now-samples[0].t>90)samples.shift();}
function onUp(e){if(!held||e.pointerId!==heldId)return;swallow(e);const b=held;held=null;heldId=null;swallowTill=Date.now()+450;
try{tcv.releasePointerCapture(e.pointerId);}catch(_){}
const now=performance.now();let vx=0,vy=0;const sm=samples.filter(s=>now-s.t<110);
if(sm.length>=2){const a=sm[0],z=sm[sm.length-1],dt=z.t-a.t;if(dt>8){vx=(z.x-a.x)/dt;vy=(z.y-a.y)/dt;}}
const sp=Math.hypot(vx,vy);
if(b.scoop&&b.r<RMIN+1){balls.splice(balls.indexOf(b),1);b.scoop=false;return;}
b.scoop=false;
if(b.r<=THROWR&&(sp>.6||b.y<0)){balls.splice(balls.indexOf(b),1);let fx=vx*32,fy=vy*32;const m=Math.hypot(fx,fy);if(m>38){fx*=38/m;fy*=38/m;}
if(shots.length<30)shots.push({x:b.x,y:b.y+top(),vx:fx,vy:fy,r:b.r,life:0});}}
function onClickSwallow(e){if(Date.now()<swallowTill&&e.target===tcv)swallow(e);}

function setHidden(v){hid=v;ls('snowOff',v?'1':null);cv.style.display=v?'none':'';fall.style.display=v?'none':'';
if(v){if(held){held=null;heldId=null;}stop();}else start();
btn.classList.toggle('off',v);btn.title=v?'Включить новогодний снег':'Новогодний снег: выключить. Снег можно скатывать в шары, складывать снеговика и бросать снежки';btn.setAttribute('aria-pressed',v?'false':'true');}
function cleanup(){stop();document.removeEventListener('pointerdown',onDown,true);document.removeEventListener('pointermove',onMove,true);document.removeEventListener('pointerup',onUp,true);document.removeEventListener('pointercancel',onUp,true);document.removeEventListener('click',onClickSwallow,true);document.removeEventListener('dblclick',onClickSwallow,true);
[cv,fall,btn].forEach(e=>{if(e&&e.parentNode)e.parentNode.removeChild(e);});}

function build(){const R=document.getElementById('barR');tcv=document.getElementById('cv');if(!R||!tcv||document.getElementById('snowCv'))return;
const st=document.createElement('style');st.textContent='#snowCv{position:fixed;left:0;bottom:0;width:100vw;height:'+H+'px;z-index:4;pointer-events:none}#snowFall{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:3;pointer-events:none}'
+'#snowBtn{font-size:16px;line-height:1;padding:8px 9px!important}#snowBtn.off{opacity:.55}'
+'@media print{#snowCv,#snowFall,#snowBtn{display:none!important}}';document.head.appendChild(st);
cv=document.createElement('canvas');cv.id='snowCv';cv.setAttribute('aria-hidden','true');ctx=cv.getContext('2d');document.body.appendChild(cv);
fall=document.createElement('canvas');fall.id='snowFall';fall.setAttribute('aria-hidden','true');fctx=fall.getContext('2d');document.body.appendChild(fall);
if(!reduce)for(let i=0;i<32;i++)flakes.push({x:Math.random()*window.innerWidth,y:Math.random()*window.innerHeight,r:1+Math.random()*1.8,vy:.35+Math.random()*.7,ph:Math.random()*6.28});
btn=document.createElement('button');btn.id='snowBtn';btn.type='button';btn.textContent='\u2744';btn.setAttribute('aria-label','Новогодний снег');R.insertBefore(btn,document.getElementById('bBell')||document.getElementById('q')||null);
btn.onclick=()=>setHidden(!hid);
document.addEventListener('pointerdown',onDown,true);document.addEventListener('pointermove',onMove,true);document.addEventListener('pointerup',onUp,true);document.addEventListener('pointercancel',onUp,true);document.addEventListener('click',onClickSwallow,true);document.addEventListener('dblclick',onClickSwallow,true);
resize();window.addEventListener('resize',resize);setHidden(hid);
setInterval(()=>{if(Date.now()>=END)cleanup();},60000);}

const _ai=window.afterInit;
window.afterInit=async function(){if(_ai)await _ai.apply(this,arguments);try{build();}catch(e){}};
window.__snow={get balls(){return balls;},get h(){return h;},get hidden(){return hid;},get shots(){return shots;},get splats(){return splats;},get parts(){return parts;}};
})();
