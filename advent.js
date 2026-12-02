/* ---------- Calendario de adviento ----------
   Botón 📅 junto a los ajustes del perfil. Del 1 al 24 de diciembre cada día se desbloquea una MISIÓN que se cumple sola
   (no hay que marcar nada) y la recompensa SOLO se puede reclamar ese mismo día (el día cambia a las 4:00).
   Si te saltas un día no pasa nada, pero pierdes la recompensa de ese día.
   Al final de cada semana (días 7, 14 y 21) hay un regalo, y el día 24 un regalo dorado: en esos días el regalo se abre al cumplir la misión.
   Misiones (edita ADV_MIS, una por día):  's45' = estudia 45 min hoy · 'r' = activa la racha de hoy · 'g' = contribuye a la racha global.
   Progreso en S.adv = { 'AAAA': { c:[días con misión cumplida], k:[días con recompensa reclamada], g:[días con regalo abierto], m:{minutos de racha} } } (se guarda también en la cuenta). */
const ADV_DAYS=24,ADV_GIFT_DAYS=[7,14,21,24],ADV_DEBUG_DAY=0; /* ADV_DEBUG_DAY=10 simula que hoy es el día 10 (0 = fecha real) */
const ADV_GLOBAL_MIN=20; /* minutos que tienes que aportar hoy en la misión 'g' (además, la comunidad debe cumplir el objetivo del día) */
const ADV_MIS=['s30','r','s45','g','s60','r','s75','g','s40','r','s50','g','s65','r','s35','g','s55','r','s70','g','s80','r','s45','s90'];
const advMi=c=>c[0]==='s'?{k:'s',m:+c.slice(1)}:{k:c};
const advFmt=m=>m<60?m+' min':m%60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h':(m/60)+' h';
const ADV_RETOS=ADV_MIS.map(c=>{const mi=advMi(c);return mi.k==='s'?{mi,t:'Estudia '+advFmt(mi.m),d:'Acumula '+advFmt(mi.m)+' de estudio hoy.'}
  :mi.k==='r'?{mi,t:'Activa la racha de hoy',d:'Estudia lo necesario para que el día de hoy sume a tu racha.'}
  :{mi,t:'Contribuye a la racha global',d:'Aporta al menos '+ADV_GLOBAL_MIN+' min y consigue que la comunidad cumpla el objetivo de hoy.'}});
ADV_RETOS[0].r='🎅 Gorro navideño (sombrero para tu foto de perfil)'; /* recompensa opcional: campo r */

/* MiniRegalos (semanas 1-3: 3 por semana contando el gorro del día 1; semana 4: solo caben 2). Reparto aleatorio fijo: h = sombrero · mn = minutos menos para la racha del día en que se reclama. */
const ADV_HATS={2:'elfo',4:'reno',8:'lana',9:'acebo',11:'copa',16:'jengibre',18:'corona',19:'halo',22:'caramelo',23:'luces'},ADV_MINS={3:13,5:13,6:15,10:14,12:13,13:12,15:5,17:14,20:6},ADV_HATN={elfo:'Gorro de elfo',reno:'Cuernos de reno',lana:'Gorro de lana con pompón',acebo:'Corona de acebo',copa:'Sombrero de copa navideño',jengibre:'Gorro de jengibre',corona:'Corona dorada',halo:'Aureola de ángel',caramelo:'Gorro de caramelo',luces:'Gorro con lucecitas'};
ADV_RETOS.forEach((r,i)=>{const d=i+1;if(ADV_HATS[d]){r.h=ADV_HATS[d];r.r='🎩 Sombrero: '+ADV_HATN[r.h]}else if(ADV_MINS[d]){r.mn=ADV_MINS[d];r.r='⏱️ −'+r.mn+' min para la racha del día que lo reclames'}});
const ADV_REGALOS={
  7:{e:'🎁',t:'Fondo: Cabaña navideña',d:'Nuevo fondo para tu tarjeta. Se pone solo en tu tarjeta.',bg:'cabana'},
  14:{e:'🎁',t:'Fondo: Luna y trineo',d:'Nuevo fondo para tu tarjeta. Se pone solo en tu tarjeta.',bg:'luna'},
  21:{e:'🎁',t:'Fondo animado: Cabaña nevada',d:'Nuevo fondo animado para tu tarjeta. Se pone solo en tu tarjeta.',bg:'nevada'},
  24:{e:'🎁',t:'Regalo dorado',d:'Aquí irá el gran premio final (placeholder).',gold:true}};
const advIsGift=n=>ADV_GIFT_DAYS.includes(n);
/* Día de adviento en curso (el día cambia a las 4:00, como el resto de la app): n = último día desbloqueado (0 = aún no ha empezado) · t = día cuya misión se puede cumplir y reclamar HOY (0 si no hay: antes del 1 o después del 24) */
function advNow(){
  const d=lnow(),y=d.getFullYear();
  if(ADV_DEBUG_DAY){const n=Math.min(ADV_DAYS,ADV_DEBUG_DAY);return{y,n,t:n}}
  if(d.getMonth()<11)return{y,n:0,t:0,left:Math.ceil((new Date(y,11,1)-d)/864e5)};
  return{y,n:Math.min(ADV_DAYS,d.getDate()),t:d.getDate()<=ADV_DAYS?d.getDate():0};
}
const advRec=y=>{S.adv=S.adv&&typeof S.adv==='object'?S.adv:{};const x=S.adv[y]||(S.adv[y]={c:[],g:[],k:[],m:{},a:{}});if(!Array.isArray(x.k))x.k=[];if(!x.m||typeof x.m!=='object')x.m={};if(!x.a||typeof x.a!=='object')x.a={};return x};
const advMerge=(a,b)=>{const r={};[a,b].forEach(o=>Object.keys(o||{}).forEach(y=>{const x=r[y]||(r[y]={c:[],g:[],k:[],m:{},a:{}});['c','g','k'].forEach(k=>{x[k]=[...new Set([...x[k],...((o[y]&&o[y][k])||[])])].sort((p,q)=>p-q)});const m=(o[y]&&o[y].m)||{};Object.keys(m).forEach(d=>{x.m[d]=Math.max(x.m[d]||0,Number(m[d])||0)});const a=(o[y]&&o[y].a)||{};Object.keys(a).forEach(d=>{const v=String(a[d]||'');if(!(d in x.a)||(v&&!x.a[d])||(v&&x.a[d]&&v>x.a[d]))x.a[d]=v})}));return r};
/* Algo por reclamar: SOLO el día de hoy (t), con la misión cumplida y sin reclamar. Los días anteriores sin reclamar ya no se pueden recuperar. */
const advPend=(r,t)=>t&&r.c.includes(t)&&(advIsGift(t)?!r.g.includes(t):!r.k.includes(t))?[t]:[];
/* ¿Hoy ya cuenta para la racha? Entonces un reductor no serviría de nada hoy: se guarda para otro día. */
const advStrOn=()=>day(dk())>=qual(dk());
const advMn=i=>(ADV_RETOS[i-1]&&ADV_RETOS[i-1].mn)||0;
/* Reductores guardados (reclamados pero sin activar), de todos los años */
const advStored=()=>{const o=[];Object.keys(S.adv||{}).forEach(y=>{const v=S.adv[y]||{};Object.keys(v.a||{}).forEach(d=>{if(!v.a[d]&&advMn(+d))o.push({y,d:+d,mn:advMn(+d)})})});return o.sort((p,q)=>p.d-q.d)};
/* Activa un reductor guardado para HOY (solo si hoy aún no tienes la racha) */
function advUse(y,d){
  const r=advRec(y);if(r.a[d]!==''||!advMn(d)||advStrOn())return false;
  const k=dk();r.a[d]=k;r.m[k]=(r.m[k]||0)+advMn(d);return true;
}
/* Punto rojo en el botón 📅 de la cabecera */
function advBadge(){
  const b=document.getElementById('adv');if(!b)return;
  const{y,t}=advNow(),p=t?advPend(advRec(y),t):[];
  b.classList.toggle('pend',p.length>0);
  b.setAttribute('aria-label',p.length?'Calendario de adviento: tienes recompensas por reclamar':'Calendario de adviento');
}
/* ---------- Misiones: progreso de hoy y cumplimiento automático ---------- */
let advGc={at:0,v:null};
function advComm(){ /* estado de la racha comunitaria de hoy (solo con cuenta y conexión); se cachea unos segundos */
  if(Date.now()-advGc.at<4000)return advGc.v;
  let v=null;try{if(fb.ok&&fb.acct&&S.nick)v=commStats(members())}catch(e){}
  advGc={at:Date.now(),v};return v;
}
function advProg(mi){
  const k=dk(),td=day(k);
  if(mi.k==='s'){const T=mi.m*60;return{ok:td>=T,pct:td/T*100,txt:hm(td)+' de '+hm(T)}}
  if(mi.k==='r'){const T=qual(k);return{ok:td>=T,pct:td/T*100,txt:hm(td)+' de '+hm(T)+' para la racha de hoy'}}
  const T=ADV_GLOBAL_MIN*60,cs=advComm(),G=cgGoal(k);
  if(!cs)return{ok:false,pct:Math.min(50,td/T*50),txt:'Necesitas tener cuenta y conexión para aportar a la comunidad.'};
  return{ok:td>=T&&cs.done,pct:Math.min(50,td/T*50)+Math.min(50,cs.today/(G*3600)*50),
    txt:'Tú: '+hm(Math.min(td,T))+' de '+hm(T)+' · Comunidad: '+hm(cs.today)+' de '+G+' h'};
}
const advShown=()=>{const d=document.getElementById('dlg');return !!(d&&d.open&&d.querySelector('.adg7'))};
/* Marca sola la misión de hoy como cumplida en cuanto se cumple (no se repinta dentro de render para no anidarlo) */
function advCheck(){
  const{y,t}=advNow();if(!t)return;
  const r=advRec(y);if(r.c.includes(t)||r.k.includes(t))return;
  if(!advProg(ADV_RETOS[t-1].mi).ok)return;
  r.c.push(t);r.c.sort((p,q)=>p-q);
  toast('¡Misión completada! Reclama tu recompensa 🎁',4000);
  setTimeout(()=>{advSave();if(advShown())advDraw()},0);
}
function advLive(){ /* barra de progreso en directo mientras el calendario está abierto */
  const e=document.getElementById('advpg');if(!e)return;
  const{t}=advNow(),rt=ADV_RETOS[t-1];if(!rt||advSel!==t)return;
  const p=advProg(rt.mi);e.firstElementChild.style.width=Math.max(0,Math.min(100,p.pct))+'%';
  const x=document.getElementById('advpt');if(x)x.textContent=p.txt;
}
let advTk=0;
function advTick(){const now=Date.now();if(now-advTk<1500)return;advTk=now;advCheck();advLive()}
setInterval(advTick,4000);
addEventListener('load',()=>{
  if(typeof render==='function'){const r0=render;window.render=function(){const v=r0.apply(this,arguments);advBadge();return v}}
  if(typeof paint==='function'){const p0=paint;window.paint=function(){const v=p0.apply(this,arguments);advTick();return v}} /* con el cronómetro en marcha, se comprueba cada segundo */
  advBadge();advCheck();
});
let advSel=0;
function advOpen(){const{n,t}=advNow();advSel=t||n||1;advCheck();advDraw();const d=$('#dlg');d.onkeydown=null;d.onclick=advClick;d.open||d.showModal()}
function advDraw(){
  const d=$('#dlg'),{y,n,t,left}=advNow(),r=advRec(y),done=r.k.length,gifts=r.g.length,pend=advPend(r,t);
  const cell=i=>{
    const g=advIsGift(i),gf=ADV_REGALOS[i],lk=i>n,dn=g?r.g.includes(i):r.k.includes(i),ms=!lk&&!dn&&i!==t,pd=pend.includes(i);
    return `<button type="button" class="adc${g?' gift':''}${gf&&gf.gold?' gold':''}${lk?' lk':''}${dn?' dn':''}${ms?' ms':''}${pd?' pd':''}${i===t?' td':''}${i===advSel?' sel':''}" data-adv="${i}" aria-label="Día ${i}${g?' (regalo)':''}${lk?', bloqueado':pd?', recompensa por reclamar':dn?', reclamado':ms?', misión perdida':''}"><b>${i}</b><span>${dn?'✓':ms?'✕':g?gf.e:lk?'🔒':''}</span>${pd?'<i class="adot"></i>':''}</button>`;
  };
  const rows=[];for(let i=1;i<=ADV_DAYS;i+=7)rows.push([...Array(Math.min(7,ADV_DAYS-i+1))].map((_,k)=>cell(i+k)).join(''));
  const s=advSel,g=advIsGift(s),gf=ADV_REGALOS[s],lk=s>n,rt=ADV_RETOS[s-1]||{t:'Misión del día '+s,d:'',mi:{k:'s',m:30}};
  let det;
  if(lk)det=`<div class="adt"><div class="ade">🔒</div><div><b>${g?gf.t:'Día '+s}</b><small>Se desbloquea el ${s} de diciembre</small></div></div>`;
  else{
    const c=r.c.includes(s),k=r.k.includes(s),go=r.g.includes(s),dn=g?go:k,isT=s===t;
    const gift=g?`<div class="adt adg${gf.gold?' gold':''}"><div class="ade${isT&&c&&!go?' bnc':''}">${go?'🎉':gf.e}</div><div><b>${esc(gf.t)}</b><small>${go?esc(gf.d):isT?(c?'Tu regalo está listo para reclamar.':'Cumple la misión de hoy para abrir este regalo.'):'Regalo no reclamado: solo se podía abrir el mismo día.'}</small></div></div>
      ${gf.bg?`<div class="bgth wide"${bgA(gf.bg)}></div>`:''}`:'';
    if(dn){
      det=`<div class="adt"><div class="ade">✅</div><div><b>${esc(rt.t)}</b><small>${esc(rt.d)}</small>${rt.r?`<small class="adr2">Recompensa conseguida: ${esc(rt.r)}</small>`:''}${advMn(s)&&r.a[s]===''?`<small class="adsvn">Reductor guardado: actívalo desde «Reductores guardados» el día que lo necesites.</small>`:''}</div></div>
      <div class="acts"><div class="adok">✓ Reclamado</div></div>${gift}`;
    }else if(isT){
      const p=advProg(rt.mi);
      det=`<div class="adt"><div class="ade${c?' bnc':''}">${c?'🎁':'🎯'}</div><div><b>${esc(rt.t)}</b><small>${esc(rt.d)}</small>${rt.r?`<small class="adr2">${c&&rt.mn?'Recompensa: ⏱️ ¡Es un reductor de racha de −'+rt.mn+' min!':'Recompensa: ¡sorpresa! 🎁'}</small>`:''}</div></div>
      <div class="advpr"><div class="advpg" id="advpg"><i style="width:${Math.max(0,Math.min(100,c?100:p.pct))}%"></i></div><small class="advpt" id="advpt">${c?'¡Misión cumplida!':esc(p.txt)}</small></div>
      ${c?(!g&&advMn(s)?`<div class="acts"><button type="button" class="mini claim" data-adv-claim="${s}"${advStrOn()?' disabled':''}><span>🎁</span>Reclamar y activar hoy</button><button type="button" class="ghost" data-adv-save="${s}">📦 Guardar para otro día</button></div>${advStrOn()?`<small class="adsvn">Ya tienes la racha de hoy, así que no se puede reclamar ahora. Puedes guardarlo para el día siguiente.</small>`:`<small class="adsvn">Actívalo hoy o guárdalo para usarlo otro día.</small>`}`:`<div class="acts"><button type="button" class="mini claim" ${g?`data-adv-gift="${s}"`:`data-adv-claim="${s}"`}><span>🎁</span>${g?'Reclamar regalo':'Reclamar'}</button></div>`):''}${gift}`;
    }else{
      det=`<div class="adt"><div class="ade">⌛</div><div><b>${esc(rt.t)}</b><small>${esc(rt.d)}</small><small class="admiss">Misión perdida: la recompensa de este día ya no se puede reclamar.</small></div></div>${gift}`;
    }
  }
  const sv=advStored(),on=advStrOn();
  const stored=sv.length?`<div class="adm adsv"><div class="adt"><div class="ade">📦</div><div><b>Reductores guardados · ${sv.length}</b><small>${on?'Hoy ya tienes la racha: guárdalos para mañana.':'Actívalos hoy (hoy necesitas '+hm(qual(dk()))+') o déjalos para otro día.'}</small></div></div>
    <div class="adsl">${sv.map(o=>`<div class="adsr"><span>⏱️ −${o.mn} min <small>del día ${o.d}</small></span><button type="button" class="mini" data-adv-use="${o.y}:${o.d}"${on?' disabled':''}>Activar hoy</button></div>`).join('')}</div></div>`:'';
  d.innerHTML=`<button type="button" class="dx" data-adv-x="1" aria-label="Cerrar">✕</button>
  <h2>Calendario de adviento</h2>
  <p class="adp">${t?`Hoy es el <b>día ${t}</b> · ${done} ${done===1?'recompensa reclamada':'recompensas reclamadas'} · ${gifts} de ${ADV_GIFT_DAYS.length} regalos${pend.length?` · <b class="adpd">${pend.length} por reclamar</b>`:''}`:n?`El calendario ha terminado · ${done} ${done===1?'recompensa reclamada':'recompensas reclamadas'} · ${gifts} de ${ADV_GIFT_DAYS.length} regalos`:`Empieza el 1 de diciembre${left?` (faltan ${left} ${left===1?'día':'días'})`:''}.`}</p>
  <div class="adg7">${rows.map(x=>`<div class="adr">${x}</div>`).join('')}</div>
  <div class="adl"><span>🎁 Regalo semanal</span><span class="gl">🎁 Regalo dorado</span></div>
  <div class="adm">${det}</div>${stored}`;
}
/* Animación al reclamar: confeti + tarjeta con la recompensa (se pinta en la capa superior, por encima del diálogo) */
function advBurst(kind,i){
  const old=document.getElementById('advfx');if(old){try{old.hidePopover()}catch(e){}old.remove()}
  const gf=ADV_REGALOS[i],gold=kind==='gift'&&gf&&gf.gold;let em='⭐',tt='¡Recompensa reclamada!',sb='Día '+i+' completado',av='';
  const rw=ADV_RETOS[i-1]&&ADV_RETOS[i-1].r;
  if(kind==='saved'){const mn=advMn(i);em='📦';tt='¡Reductor guardado!';sb='−'+mn+' min · actívalo otro día desde el calendario'}
  else if(kind==='gift'){em=gold?'🏆':'🎁';tt=gf.t;sb=gf.d;if(gf.bg){tt='¡Fondo conseguido!';sb=gf.t.replace(/^Fondo( animado)?: /,'')+(bgOf()===gf.bg?' · ya lo llevas en tu tarjeta':' · se pondrá solo en tu tarjeta');av=`<div class="bgth big"${bgA(gf.bg)}></div>`}}
  else if(ADV_RETOS[i-1]&&ADV_RETOS[i-1].mn){const mn=ADV_RETOS[i-1].mn;em='⏱️';tt='¡−'+mn+' minutos!';sb='Hoy necesitas '+hm(qual(dk()))+' para la racha'}
  else if(ADV_RETOS[i-1]&&ADV_RETOS[i-1].h){const hid=ADV_RETOS[i-1].h;tt='¡'+ADV_HATN[hid]+' conseguido!';sb=hatOf()===hid?'Ya lo llevas puesto en tu foto de perfil':'Equípalo desde tu perfil';av=`<div class="av cosav advav" data-hat="${hid}" style="background:${S.color}">${bb(S.nick||'A')}</div>`}
  else if(i===1){tt='¡Gorro navideño conseguido!';sb=hatOf()==='navidad'?'Ya lo llevas puesto en tu foto de perfil':'Equípalo desde tu perfil';av=`<div class="av cosav advav" data-hat="navidad" style="background:${S.color}">${bb(S.nick||'A')}</div>`}
  else if(rw)sb=rw;
  const el=document.createElement('div');el.id='advfx';el.className='advfx'+(gold?' gold':'');el.setAttribute('popover','manual');
  el.innerHTML=`<div class="rays"></div><div class="advcard" role="status">${av||`<div class="advem">${em}</div>`}<b>${esc(tt)}</b><small>${esc(sb)}</small></div>`;
  document.body.appendChild(el);try{el.showPopover()}catch(e){}
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&el.animate){
    const cols=['#ef4444','#f59e0b','#22c55e','#3b82f6','#ec4899','#ffffff','#facc15'];
    for(let k=0;k<56;k++){
      const p=document.createElement('i'),w=6+Math.random()*7;p.className='cf';
      p.style.cssText=`width:${w}px;height:${w*(Math.random()<.5?1:2.2)}px;background:${cols[k%cols.length]};border-radius:${Math.random()<.3?'50%':'2px'}`;
      el.appendChild(p);
      const a=Math.random()*Math.PI*2,dd=120+Math.random()*220,dx=Math.cos(a)*dd,dy=Math.sin(a)*dd-140,rot=(Math.random()-.5)*900;
      p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},
        {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${rot/2}deg) scale(1)`,opacity:1,offset:.5},
        {transform:`translate(calc(-50% + ${dx*1.15}px),calc(-50% + ${dy+300}px)) rotate(${rot}deg)`,opacity:0}],
        {duration:1500+Math.random()*900,easing:'cubic-bezier(.2,.7,.4,1)',delay:Math.random()*120,fill:'forwards'});
    }
  }
  let end=false;const close=()=>{if(end)return;end=true;el.classList.add('out');setTimeout(()=>{try{el.hidePopover()}catch(e){}el.remove()},350)};
  el.querySelector('.advcard').onclick=close;setTimeout(close,3800);
}
function advClick(e){
  const t=e.target,{y,t:today}=advNow();let x;
  if(t.closest('[data-adv-x]'))return $('#dlg').close();
  if((x=t.closest('[data-adv]'))){advSel=+x.dataset.adv;return advDraw()}
  /* Reclamar: solo el día de hoy y con la misión cumplida (las misiones se cumplen solas, ya no se marcan a mano) */
  if((x=t.closest('[data-adv-claim]'))){const i=+x.dataset.advClaim;if(!today||i!==today)return;const r=advRec(y);
    if(r.c.includes(i)&&!r.k.includes(i)&&!advIsGift(i)){const mn=advMn(i);if(mn&&advStrOn())return; /* con la racha de hoy ya activa no se puede reclamar: solo guardar */
      r.k.push(i);r.k.sort((p,q)=>p-q);if(mn){r.a[i]='';advUse(y,i)}advSave();advDraw();
      const c=document.querySelector('#dlg .adc.sel');if(c)c.classList.add('pop');advBurst('day',i)}
    return}
  if((x=t.closest('[data-adv-save]'))){const i=+x.dataset.advSave;if(!today||i!==today||!advMn(i))return;const r=advRec(y);
    if(r.c.includes(i)&&!r.k.includes(i)){r.k.push(i);r.k.sort((p,q)=>p-q);r.a[i]='';advSave();advDraw();
      const c=document.querySelector('#dlg .adc.sel');if(c)c.classList.add('pop');advBurst('saved',i)}
    return}
  if((x=t.closest('[data-adv-use]'))){const[yy,dd]=x.dataset.advUse.split(':');
    if(advUse(yy,+dd)){advSave();advDraw();toast('¡Reductor activado! Hoy necesitas '+hm(qual(dk())),3500)}
    else toast(advStrOn()?'Hoy ya tienes la racha: guárdalo para mañana':'No se pudo activar',3000);
    return}
  if((x=t.closest('[data-adv-gift]'))){const i=+x.dataset.advGift;if(!today||i!==today)return;const r=advRec(y);
    if(r.c.includes(i)&&!r.g.includes(i)){r.g.push(i);r.g.sort((p,q)=>p-q);if(!r.k.includes(i)){r.k.push(i);r.k.sort((p,q)=>p-q)}advSave();advDraw();
      const c=document.querySelector('#dlg .adc.sel');if(c)c.classList.add('pop');advBurst('gift',i)}
    return}
}
function advSave(){save(true);render();if(typeof sync==='function')sync(true);if(typeof syncProgress==='function')syncProgress(true)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#adv'))advOpen()});
