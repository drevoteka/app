/* ===== v7.4.0: центр уведомлений (колокольчик на верхней панели) ===== */
(function(){
const DAY=864e5,SNOOZE=7*DAY,MIN_PEOPLE=10,BIG_GAP=25,CHECK_GAP=6*36e5;
const web=/^https?:/.test(location.protocol);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}catch(e){}return null;};
const jget=k=>{try{return JSON.parse(ls(k)||'null');}catch(e){return null;}};
const DAYS=[7,14,30,60,90];
function cfg(){const c=jget('ntCfg')||{};return{upd:c.upd!==false,copy:c.copy!==false,days:DAYS.includes(+c.days)?+c.days:30};}
const saveCfg=c=>ls('ntCfg',JSON.stringify(c));
const isRO=()=>{try{return typeof V4!=='undefined'&&!!V4&&!!V4.RO;}catch(e){return false;}};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const fmtDate=t=>new Date(t).toLocaleDateString('ru-RU');
let btn=null,cnt=null,panel=null,open=false,setOpen=false,hasDir=false;

async function readDir(){hasDir=false;if(!window.showDirectoryPicker)return null;try{const h=await tx('meta','readonly',s=>s.get('dir'));if(h){hasDir=true;return h;}}catch(e){}return null;}

/* Если штампа копии нет, ищем самую свежую копию с датой в папке (один раз, если доступ к папке уже разрешён) */
async function scanDated(){if(+ls('datedCopyT')||ls('ntScan'))return;const h=await readDir();if(!h)return;
try{if(await h.queryPermission({mode:'readwrite'})!=='granted')return;let best=0;
for await(const[n]of h.entries()){const m=/^family_tree_backup_(\d{4})-(\d\d)-(\d\d)_(\d\d)-(\d\d)\.json$/.exec(n);if(m){const t=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();if(t>best)best=t;}}
ls('ntScan','1');if(best){ls('datedCopyT',best);ls('datedCopyN',people.size);}}catch(e){}}

function items(){const out=[];if(isRO())return out;const c=cfg(),now=Date.now();
if(c.copy&&people.size>=MIN_PEOPLE&&now>=(+ls('ntSnCopy')||0)){const n=people.size,t=+ls('datedCopyT')||0,n0=+ls('datedCopyN')||0;
const old=!t||now-t>c.days*DAY,big=t>0&&n-n0>=BIG_GAP;
if(old||big){let x=!t?'Копия с датой в имени ещё не сохранялась.':old?'Последняя копия с датой сохранена '+Math.floor((now-t)/DAY)+' дн. назад ('+fmtDate(t)+').':'';
if(t&&(big||old)&&n-n0>0)x+=(x?' ':'')+'С последней копии добавлено человек: '+(n-n0)+'.';
if(!window.showDirectoryPicker)x+=' Этот браузер не пишет в папку, копия скачивается файлом.';
else if(hasDir&&ls('autosave')!=='off')x+=' Автозапись обновляет только основной файл family_tree_backup.json, он каждый раз перезаписывается. Копия с датой позволяет вернуться к прошлому состоянию.';
else x+=' Данные лежат только в этом браузере.';
out.push({id:'copy',title:'Сохраните копию данных',text:x,actions:[{label:'Сохранить копию',fn:()=>{closePanel();const b=document.getElementById('bSave');if(b)b.click();}}],hide:()=>ls('ntSnCopy',Date.now()+SNOOZE)});}}
if(c.upd){const u=jget('ntUpd');
if(u)out.push({id:'upd',title:'Программа обновлена до версии '+u.v,text:u.notes||'Данные древа не затронуты.',hide:()=>ls('ntUpd',null)});
const a=jget('ntAvail');
if(a&&cmpV(a.v,APP_VERSION)>0&&ls('ntSnAvail')!==a.v)out.push({id:'avail',title:'Доступна версия '+a.v+(a.date?' от '+a.date:''),text:a.notes||'',actions:[{label:'Обновить сейчас',fn:()=>applyUpdate()}],hide:()=>ls('ntSnAvail',a.v)});}
return out;}

function updBadge(){if(!btn)return;const ro=isRO(),list=ro?[]:items();btn.style.display=ro?'none':'';
cnt.textContent=list.length||'';cnt.className=list.some(i=>i.id==='copy')?'warn':'';
btn.title=list.length?'Уведомления: '+list.length:'Уведомления';}

function render(){if(!panel)return;panel.replaceChildren();panel.appendChild(el('div','nth','Уведомления'));
const list=items();if(!list.length)panel.appendChild(el('div','ntn','Новых уведомлений нет.'));
list.forEach(it=>{const d=el('div','nti');d.appendChild(el('div','ntt',it.title));if(it.text)d.appendChild(el('div','ntx',it.text));
const r=el('div','ntb');(it.actions||[]).forEach(a=>{const b=el('button','ntp',a.label);b.type='button';b.onclick=a.fn;r.appendChild(b);});
const h=el('button','','Скрыть');h.type='button';h.onclick=()=>{it.hide();render();updBadge();};r.appendChild(h);d.appendChild(r);panel.appendChild(d);});
const tg=el('button','ntl',(setOpen?'▾':'▸')+' Настройки');tg.type='button';tg.onclick=()=>{setOpen=!setOpen;render();};
const wr=el('div','ntf');wr.appendChild(tg);panel.appendChild(wr);
if(setOpen){const c=cfg(),box=el('div','nts');
const mk=(txt,key)=>{const l=el('label'),i=document.createElement('input');i.type='checkbox';i.checked=c[key];i.onchange=()=>{const n=cfg();n[key]=i.checked;saveCfg(n);render();updBadge();};l.appendChild(i);l.appendChild(el('span','',txt));return l;};
box.appendChild(mk('Сообщать об обновлениях программы','upd'));box.appendChild(mk('Напоминать о копии с датой в имени','copy'));
const l2=el('label'),s=document.createElement('select');DAYS.forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent=d+' дн.';if(d===c.days)o.selected=true;s.appendChild(o);});
s.onchange=()=>{const n=cfg();n.days=+s.value;saveCfg(n);render();updBadge();};l2.appendChild(el('span','','Напомнить, если копии нет дольше:'));l2.appendChild(s);box.appendChild(l2);panel.appendChild(box);}}

function openPanel(){if(!panel)return;const b=document.getElementById('bar');panel.style.top=((b?b.getBoundingClientRect().bottom:44)+4)+'px';render();panel.classList.add('open');open=true;btn.setAttribute('aria-expanded','true');readDir().then(()=>{if(open){render();updBadge();}});}
function closePanel(){if(!open)return;panel.classList.remove('open');open=false;btn.setAttribute('aria-expanded','false');if(ls('ntUpd'))ls('ntUpd',null);updBadge();}

async function getVer(){const r=await fetch((web?'':UPD_URL)+'version.json?t='+Date.now(),{cache:'no-store'});return r.ok?await r.json():null;}
async function updInit(){const seen=ls('ntSeenVer'),d=seen?cmpV(APP_VERSION,seen):0;
if(!seen||d<0)ls('ntSeenVer',APP_VERSION);
else if(d>0){ls('ntSeenVer',APP_VERSION);let notes='';if(web){try{const v=await getVer();if(v&&v.version===APP_VERSION)notes=v.notes||'';}catch(e){}}ls('ntUpd',JSON.stringify({v:APP_VERSION,date:APP_DATE,notes}));}
if(web&&Date.now()-(+ls('ntAvT')||0)>CHECK_GAP){ls('ntAvT',Date.now());
try{const v=await getVer();if(v&&cmpV(v.version,APP_VERSION)>0)ls('ntAvail',JSON.stringify({v:v.version,date:v.date||'',notes:v.notes||''}));else ls('ntAvail',null);}catch(e){}}
updBadge();}

const CSS='#bBell{position:relative;padding:8px 9px!important}#bBell .ico{display:block}#bellN{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;box-sizing:border-box;padding:0 4px;border-radius:8px;background:#fff;color:#2f3e46;font-size:11px;line-height:16px;font-weight:600;text-align:center}#bellN:empty{display:none}#bellN.warn{background:#f0b429;color:#222}'
+'#ntPanel{position:fixed;right:8px;top:48px;width:min(380px,94vw);max-height:calc(100vh - 70px);overflow:auto;display:none;box-sizing:border-box;background:#fff;color:#222;border:1px solid #8884;border-radius:10px;box-shadow:0 8px 30px #0004;padding:6px;font-size:14px;z-index:25}#ntPanel.open{display:block}body.dark #ntPanel{background:#262c31;color:#e6e6e6}'
+'#ntPanel .nth{font-weight:600;padding:6px 8px}#ntPanel .ntn{padding:8px;opacity:.75}#ntPanel .nti{padding:8px;border-top:1px solid #8883}#ntPanel .ntt{font-weight:600;margin-bottom:3px}#ntPanel .ntx{opacity:.85;font-size:13px;line-height:1.4;white-space:pre-wrap}#ntPanel .ntb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}'
+'#ntPanel button{padding:6px 10px;border:1px solid #8886;border-radius:6px;background:none;color:inherit;font-size:13px;cursor:pointer}#ntPanel button.ntp{background:#52796f;border-color:#52796f;color:#fff}#ntPanel .ntf{border-top:1px solid #8883;padding:6px 2px 0}#ntPanel .ntf button{border:0;padding:4px 6px}'
+'#ntPanel .nts{padding:6px 8px 8px;display:flex;flex-direction:column;gap:8px}#ntPanel label{display:flex;gap:8px;align-items:center;font-size:13px}#ntPanel select{padding:3px;border-radius:5px;border:1px solid #8886;background:inherit;color:inherit}body.dark #ntPanel select{background:#1b1f23;color:#e6e6e6;border-color:#555}';

function build(){const R=document.getElementById('barR');if(!R||document.getElementById('bBell'))return;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
btn=document.createElement('button');btn.id='bBell';btn.type='button';btn.title='Уведомления';btn.setAttribute('aria-label','Уведомления');btn.setAttribute('aria-expanded','false');
btn.innerHTML='<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6v4l-2 3v1h16v-1l-2-3V8a6 6 0 0 0-6-6zm-2.2 17a2.2 2.2 0 0 0 4.4 0H9.8z"/></svg><span id="bellN"></span>';
cnt=btn.querySelector('#bellN');R.insertBefore(btn,R.firstChild);
panel=document.createElement('div');panel.id='ntPanel';panel.setAttribute('role','region');panel.setAttribute('aria-label','Уведомления');document.body.appendChild(panel);
btn.onclick=()=>{open?closePanel():openPanel();};
document.addEventListener('click',e=>{if(!open)return;const p=e.composedPath?e.composedPath():[];if(p.includes(panel)||p.includes(btn))return;closePanel();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)closePanel();});
window.addEventListener('safecopy',()=>{ls('ntSnCopy',null);updBadge();if(open)render();});}

const _ai=window.afterInit;
window.afterInit=async function(){if(_ai)await _ai.apply(this,arguments);
try{build();}catch(e){}
setTimeout(async()=>{try{await scanDated();await readDir();updBadge();await updInit();}catch(e){}},2500);
setInterval(async()=>{try{if(document.hidden)return;await readDir();updBadge();if(open)render();}catch(e){}},60000);};
window.__notices={items,cfg};
})();
