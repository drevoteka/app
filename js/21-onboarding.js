/* ===== v4.8.0: старт для новичка ===== */
(function(){
const $=s=>document.querySelector(s);
function mkDlg(id,title,w){const old=document.getElementById(id);if(old)old.remove();const d=document.createElement('dialog');d.id=id;
d.innerHTML='<form method="dialog" style="width:min('+w+'px,94vw)"><div class="v27h"><b style="font-size:17px"></b><button value="cancel" class="v27x" title="Закрыть">✕</button></div><div class="v27b"></div><div class="ft"><button value="cancel">Закрыть</button></div></form>';
d.querySelector('.v27h b').textContent=title;document.body.appendChild(d);d.addEventListener('close',()=>d.remove());return d;}
function mkItem(id,ic,tx,ti){const b=document.createElement('button');b.id=id;b.title=ti||'';b.innerHTML='<span class="mi">'+ic+'</span><span></span>';b.lastChild.textContent=tx;return b;}
function after(refId,btn,fn){const r=document.getElementById(refId);if(!r)return;r.after(btn);btn.onclick=fn;}
const css=document.createElement('style');css.textContent=`#welcome{position:fixed;left:50%;top:48%;transform:translate(-50%,-50%);z-index:5;display:none;width:min(480px,92vw);box-sizing:border-box;background:#fff;color:#222;border-radius:12px;padding:22px 24px;box-shadow:0 8px 30px #0003;text-align:center}
body.dark #welcome{background:#262c31;color:#e6e6e6}#welcome h2{margin:0 0 6px;font-size:20px}#welcome p{margin:6px 0;font-size:14px;opacity:.85}
#welcome .wb{display:flex;flex-direction:column;gap:8px;margin:14px 0 6px}#welcome button{padding:10px 14px;border-radius:8px;border:1px solid #8886;background:none;color:inherit;font-size:14px;cursor:pointer}
#welcome button.wp{background:#52796f;color:#fff;border-color:#52796f}#welcome button:hover{filter:brightness(1.1)}
#fwdlg .fwr{display:grid;grid-template-columns:150px repeat(4,minmax(0,1fr));gap:6px;align-items:center;margin:5px 0}#fwdlg .fwr b{font-size:13px}#fwdlg input,#fwdlg select{width:100%;box-sizing:border-box;padding:5px 7px;font:inherit;font-size:13px}
#fwdlg form{width:min(860px,calc(96vw - 36px))!important}#fwdlg .fwn{font-size:13px;opacity:.75;margin:6px 0}#fwdlg .fwe{color:#d33;font-size:13px;min-height:1.2em}
@media(max-width:700px){#fwdlg .fwr{grid-template-columns:repeat(2,minmax(0,1fr))}#fwdlg form{min-width:0}#fwdlg .fwr b{grid-column:1/-1}}`;document.head.appendChild(css);
const W=document.createElement('div');W.id='welcome';
W.innerHTML='<h2>Начнём с вашей семьи</h2><p>Достаточно того, что вы знаете сейчас, остальное можно добавить потом. Данные хранятся только в вашем браузере.</p><div class="wb"><button type="button" class="wp" id="wFam">Ввести семью: вы, родители, бабушки и дедушки</button><button type="button" id="wOne">Добавить одного человека</button><button type="button" id="wImp">Загрузить древо из файла (JSON, GEDCOM)</button><button type="button" id="wHelp">Быстрый старт</button></div>';
document.body.appendChild(W);
$('#wOne').onclick=()=>$('#bAdd').click();$('#wImp').onclick=()=>$('#bImp').click();$('#wHelp').onclick=()=>openHelp(0);$('#wFam').onclick=()=>openFam();
const ROWS=[['me','Вы',''],['f','Отец','М'],['m','Мать','Ж'],['ff','Дед (отец отца)','М'],['fm','Бабушка (мать отца)','Ж'],['mf','Дед (отец матери)','М'],['mm','Бабушка (мать матери)','Ж']];
const CH={f:'me',m:'me',ff:'f',fm:'f',mf:'m',mm:'m'};
function openFam(){const d=mkDlg('fwdlg','Быстрый ввод семьи',860),B=d.querySelector('.v27b');
let h='<p class="fwn">Впишите тех, о ком знаете: пустые строки пропустятся. Дата: год или полностью (ДД.ММ.ГГГГ). Родители и бабушки с дедушками будут связаны сами; остальное дополните в карточках.</p>';
ROWS.forEach(([k,t,g])=>{h+='<div class="fwr" data-k="'+k+'"><b>'+t+'</b><input data-f="last" placeholder="Фамилия"><input data-f="first" placeholder="Имя"><input data-f="middle" placeholder="Отчество"><input data-f="birth" placeholder="Дата рождения">';
if(k==='me')h+='<select data-f="gender"><option value="">пол</option><option value="М">мужской</option><option value="Ж">женский</option></select><input data-f="maiden" placeholder="Девичья (если есть)">';
else if(g==='Ж')h+='<input data-f="maiden" placeholder="Девичья фамилия">';
h+='</div>';});
h+='<div class="fwe"></div><div style="margin-top:10px"><button type="button" id="fwOk" style="padding:8px 16px;background:#52796f;color:#fff;border:0;border-radius:6px;cursor:pointer">Создать карточки</button></div>';
B.innerHTML=h;
const row=k=>B.querySelector('.fwr[data-k="'+k+'"]'),val=(k,f)=>{const e=row(k).querySelector('[data-f="'+f+'"]');return e?e.value.trim():'';};
let touched=false;const fl=row('f').querySelector('[data-f="last"]');fl.addEventListener('input',()=>touched=true);
row('me').querySelector('[data-f="last"]').addEventListener('input',e=>{if(!touched&&val('me','gender')!=='Ж')fl.value=e.target.value;});
B.querySelector('#fwOk').onclick=async()=>{const err=B.querySelector('.fwe');err.textContent='';
const data={},filled={};
for(const [k,,g] of ROWS){const p=blank({first:val(k,'first'),last:val(k,'last'),middle:val(k,'middle'),maiden:val(k,'maiden'),gender:k==='me'?val(k,'gender'):g});
const bd=val(k,'birth');if(bd){if(applyDateX(p,'birth',bd,false)===false){err.textContent='Не удалось разобрать дату у строки «'+ROWS.find(r=>r[0]===k)[1]+'»: '+bd;return;}}
data[k]=p;filled[k]=!!(p.first||p.last||p.middle||p.maiden||p.birth);}
const need={};need.f=filled.f||filled.ff||filled.fm;need.m=filled.m||filled.mf||filled.mm;for(const k of['ff','fm','mf','mm'])need[k]=filled[k];
need.me=filled.me||need.f||need.m;if(!need.me){err.textContent='Впишите хотя бы одного человека.';return;}
const wasEmpty=people.size===0;pushUndo();const ids={};let n=0;
for(const [k] of ROWS){if(!need[k])continue;const p=data[k];delete p.birthJ;await savePerson(p);ids[k]=p.id;n++;}
for(const [k,par] of Object.entries(CH)){if(ids[k]!=null&&ids[par]!=null)await addRel(ids[k],ids[par],'parent');}
for(const [a,b] of [['f','m'],['ff','fm'],['mf','mm']]){if(ids[a]!=null&&ids[b]!=null)await addRel(ids[a],ids[b],'spouse');}
d.close();
try{await autoLayout(true);}catch(e){}
sel=ids.me!=null?ids.me:sel;fit();draw();toast('Готово: добавлено человек: '+n+'. Остальные сведения можно дополнить в карточках.',6000);};
d.showModal();}
window.openFamilyWizard=openFam;

// поведение подсказок
const hint=(m,ms)=>{const e=$('#toast');e.style.bottom='96px';toast(m,ms);setTimeout(()=>{e.style.bottom='';},ms+100);};
const t0=Date.now();let prev=-1,zeroPolls=0;const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}};
setInterval(()=>{const ro=typeof V4!=='undefined'&&V4&&V4.RO;const n=people.size,ready=Date.now()-t0>1800;
if(n===0)zeroPolls++;else zeroPolls=0;
W.style.display=(!ro&&ready&&zeroPolls>=3&&!document.querySelector('dialog[open]'))?'block':'none';
if(ready&&prev===5&&n===6&&!ls('hintSave')){ls('hintSave','1');hint('Данные хранятся только в этом браузере. Нажмите «Записать» и выберите папку для копий или сделайте «Файл → Экспорт → Полная копия».',12000);}
prev=n;},500);

// напоминание о копии данных
const DAY=864e5,SAFE_M=30*DAY,SAFE_GAP=25,SAFE_MIN=10;let safeShown=false,safeBusy=false;
const sst=document.createElement('style');sst.textContent='#safeBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:6;display:none;width:min(520px,92vw);box-sizing:border-box;background:#fff;color:#222;border-radius:12px;padding:14px 16px;box-shadow:0 8px 30px #0004;border:1px solid #8884;font-size:14px}body.dark #safeBar{background:#262c31;color:#e6e6e6}#safeBar .sbt{margin:0 0 10px}#safeBar .sbb{display:flex;gap:8px;flex-wrap:wrap}#safeBar button{padding:7px 12px;border-radius:8px;border:1px solid #8886;background:none;color:inherit;font-size:13px;cursor:pointer}#safeBar button.sbp{background:#52796f;color:#fff;border-color:#52796f}';document.head.appendChild(sst);
const SB=document.createElement('div');SB.id='safeBar';SB.setAttribute('role','status');
SB.innerHTML='<div class="sbt"></div><div class="sbb"><button type="button" class="sbp" id="sbSave">Сохранить копию</button><button type="button" id="sbLater">Напомнить позже</button></div>';document.body.appendChild(SB);
const snooze=d=>ls('safeSnooze',String(Date.now()+d*DAY));
$('#sbLater').onclick=()=>{snooze(7);SB.style.display='none';};
$('#sbSave').onclick=()=>{snooze(1);SB.style.display='none';const b=$('#bSave');if(b)b.click();else exportData();};
async function safeCheck(){if(safeShown||safeBusy||Date.now()-t0<20000)return;safeBusy=true;
try{const ro=typeof V4!=='undefined'&&V4&&V4.RO,n=people.size;
if(ro||n<SAFE_MIN||document.querySelector('dialog[open]')||W.style.display==='block')return;
const now=Date.now();if(now<(+ls('safeSnooze')||0))return;
const t=+ls('safeCopyT')||0,n0=+ls('safeCopyN')||0,old=!t||now-t>SAFE_M,big=t>0&&n-n0>=SAFE_GAP;if(!old&&!big)return;
if(window.showDirectoryPicker&&ls('autosave')!=='off'){let hd=null;try{hd=await tx('meta','readonly',s=>s.get('dir'));}catch(e){}if(hd)return;}
const tx0=SB.querySelector('.sbt');
tx0.textContent=!t?'Копия данных ещё не сохранялась. Данные лежат только в этом браузере и могут пропасть при очистке браузера или смене компьютера.':big?'С последней копии добавлено человек: '+(n-n0)+'. Сохраните новую копию, чтобы не потерять ввод.':'Копия данных сохранялась '+Math.floor((now-t)/DAY)+' дн. назад. Сохраните новую, чтобы не потерять свежие правки.';
SB.style.display='block';safeShown=true;}finally{safeBusy=false;}}
setInterval(safeCheck,15000);
})();
