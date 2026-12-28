/* ---------- Recompensas por mantener la racha ----------
   Al tocar la tarjeta de racha se elige entre el Quiz Diario y este camino de recompensas.
   Día 5 cofre de bronce · 10 plata · 15 amatista (sombreros) · 20 dorado sencillo · 25 dorado (tarjetas de perfil) · 30 etiqueta exclusiva (ver abajo).
   Desde el día 35, cada 5 días algo al azar: 60 % reductor de racha · 30 % cofre básico (bronce o dorado sencillo) · 10 % cofre bueno (amatista o dorado).
   Cada racha tiene sus propias recompensas: si se rompe y empiezas otra, se vuelven a ganar desde el día 5.
   S.rw = {c:{'inicio de la racha':[días reclamados]}, r:[{i:'inicio:día', m:minutos, u:'' guardado | 'AAAA-MM-DD' usado ese día}]}
   Un premio solo se reclama una vez aunque tengas varios dispositivos: tabla chest_claims con per = 'r:inicio:día' (supabase/schema.sql, sección 15). */
const RW_FIX={5:{c:'d3'},10:{c:'d2'},15:{c:'d1'},20:{c:'s3'},25:{c:'s2'},30:{x:1}},RW_RED=20,RW_STEP=5;
const RW_DAY=/^\d{4}-\d{2}-\d{2}$/,RW_ID=/^\d{4}-\d{2}-\d{2}:\d{1,4}$/;
function rwClean(v){
  const o=v&&typeof v==='object'?v:{},c={},r=[],seen=new Set();
  const cc=o.c&&typeof o.c==='object'?o.c:{};
  Object.keys(cc).filter(k=>RW_DAY.test(k)).sort().slice(-12).forEach(k=>{const a=[...new Set((Array.isArray(cc[k])?cc[k]:[]).map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<10000&&n%RW_STEP===0))].sort((p,q)=>p-q);if(a.length)c[k]=a});
  (Array.isArray(o.r)?o.r:[]).forEach(x=>{if(!x||!RW_ID.test(x.i)||seen.has(x.i))return;seen.add(x.i);const m=Math.min(60,Math.max(1,Math.round(+x.m)||RW_RED));r.push({i:x.i,m,u:RW_DAY.test(x.u)?x.u:''})});
  r.sort((p,q)=>p.i<q.i?-1:p.i>q.i?1:0); /* mismo orden en todos los dispositivos */
  return {c,r:r.slice(-400),x:o.x===true};
}
/* Dos dispositivos: se juntan los días reclamados y los reductores (uno usado gana a uno guardado;
   si se usó sin conexión en los dos, vale el primer día: antes cada dispositivo se quedaba con el suyo y nunca coincidían) */
function rwMerge(a,b){
  const x=rwClean(a),y=rwClean(b),c={...x.c};
  Object.keys(y.c).forEach(k=>{c[k]=[...new Set([...(c[k]||[]),...y.c[k]])].sort((p,q)=>p-q)});
  const m=new Map();[...x.r,...y.r].forEach(e=>{const o=m.get(e.i);if(!o||(e.u&&(!o.u||e.u<o.u)))m.set(e.i,e)});
  return rwClean({c,r:[...m.values()],x:x.x||y.x});
}
const rwRec=()=>{if(!S.rw||typeof S.rw!=='object')S.rw={c:{},r:[],x:false};S.rw.c=S.rw.c||{};S.rw.r=S.rw.r||[];return S.rw};

/* ---------- Reductores de racha ----------
   Hay dos sitios donde se guardan: S.rw.r (recompensas de racha) y S.adv[año].a (los que se ganaron en el calendario de adviento, ya retirado).
   Aquí se tratan como una sola lista. Se activan desde «Perfil y ajustes» o desde «Recompensas de racha».
   −60 min: completa la racha del día. Los más pequeños se suman, hasta −60 min al día entre todos. */
const ADV_RED={3:13,5:13,6:15,10:14,12:13,13:12,15:5,17:14,20:6,25:60,26:60}; /* día del calendario → minutos (25 y 26 = los dos del regalo dorado) */
const RED_MAX=60;
/* Fusión de S.adv entre dispositivos */
const advMerge=(a,b)=>{const r={};[a,b].forEach(o=>Object.keys(o||{}).forEach(y=>{const x=r[y]||(r[y]={c:[],g:[],k:[],m:{},a:{}}),v=o[y]||{};
  ['c','g','k'].forEach(k=>{x[k]=[...new Set([...x[k],...(v[k]||[])])].sort((p,q)=>p-q)});
  Object.keys(v.m||{}).forEach(d=>{x.m[d]=Math.max(x.m[d]||0,Number(v.m[d])||0)});
  Object.keys(v.a||{}).forEach(d=>{const u=String(v.a[d]||'');if(!(d in x.a)||u>x.a[d])x.a[d]=u})}));return r};
/* Todos: {k:clave, m:minutos, u:'' guardado | día en que se activó} */
function redList(){
  const o=[];
  Object.keys(S.adv||{}).sort().forEach(y=>{const a=(S.adv[y]&&S.adv[y].a)||{};Object.keys(a).forEach(d=>{if(ADV_RED[d])o.push({k:'a:'+y+':'+d,m:ADV_RED[d],u:a[d]||''})})});
  ((S.rw&&S.rw.r)||[]).forEach(e=>o.push({k:'r:'+e.i,m:e.m,u:e.u||''}));
  return o;
}
/* Minutos quitados el día k. En el adviento se cuenta cada reductor activado: el total guardado (m) se queda corto si dos dispositivos
   activaron uno distinto el mismo día, porque al fusionar se quedaba solo el mayor. */
function redMin(k){
  let n=0;
  Object.values(S.adv||{}).forEach(v=>{if(!v)return;const a=v.a||{};n+=Math.max(Number(v.m&&v.m[k])||0,Object.keys(a).reduce((t,d)=>t+(a[d]===k?ADV_RED[d]||0:0),0))});
  ((S.rw&&S.rw.r)||[]).forEach(e=>{if(e.u===k)n+=e.m});
  return n;
}
/* Días completados con un reductor de 60 min (pueden no tener ni un minuto de estudio, así que no siempre están en S.hist) */
function redFullDays(){
  const s=new Set();redList().forEach(e=>{if(e.u&&e.m>=RED_MAX)s.add(e.u)});
  Object.values(S.adv||{}).forEach(v=>Object.keys((v&&v.m)||{}).forEach(k=>{if(v.m[k]>=RED_MAX)s.add(k)}));
  return s;
}
const redFull=k=>redFullDays().has(k);
/* Una sola pasada por los reductores para calcular la racha de varios días (streakCur/streakBest/paint). */
function redCtx(){
  const full=new Set(),mins={};
  Object.values(S.adv||{}).forEach(v=>{
    if(!v)return;
    const a=v.a||{},m=v.m||{},sum={},keys=new Set();
    Object.keys(a).forEach(d=>{const ad=ADV_RED[d];if(!ad)return;const k=a[d];if(!k)return;keys.add(k);sum[k]=(sum[k]||0)+ad;if(ad>=RED_MAX)full.add(k)});
    Object.keys(m).forEach(k=>{keys.add(k);if((Number(m[k])||0)>=RED_MAX)full.add(k)});
    keys.forEach(k=>{const n=Math.max(Number(m[k])||0,sum[k]||0);if(n)mins[k]=(mins[k]||0)+n});
  });
  ((S.rw&&S.rw.r)||[]).forEach(e=>{if(!e||!e.u)return;if(e.m>=RED_MAX)full.add(e.u);mins[e.u]=(mins[e.u]||0)+e.m});
  return{full,mins};
}
const qualCtx=(k,c)=>{if(c.full.has(k))return 0;const r=S.dq&&S.dq[k];return Math.max(600,QUAL+(r==='win'?-QZ_MIN:r==='lose'?QZ_MIN:0)-(c.mins[k]||0)*60)};
const redOn=()=>day(dk())>=qual(dk()); /* hoy ya cuenta para la racha */
const redFits=m=>m>=RED_MAX||redMin(dk())+m<=RED_MAX;
/* Antes de gastar o reclamar algo se trae lo último de la nube (máx. 5 s): así no se gasta dos veces lo mismo desde dos dispositivos */
const redPull=()=>fb.ok&&fb.acct?Promise.race([Promise.resolve(syncProgress(true)).catch(()=>{}),new Promise(r=>setTimeout(r,5000))]):Promise.resolve();
let redBusy=false;
async function redUse(m){
  if(redBusy)return;redBusy=true;redRefresh();
  let used=false;
  try{
    await redPull();
    const k=dk(),e=redList().find(x=>!x.u&&x.m===m);
    if(!e)toast('Ese reductor ya lo usaste en otro dispositivo');
    else if(redOn())toast('Hoy ya tienes la racha: el reductor sigue guardado');
    else if(!redFits(m))toast('Hoy ya has quitado el máximo (60 min) con reductores');
    else{
      const p=e.k.split(':');
      if(p[0]==='a'){const r=S.adv[p[1]];r.a[p[2]]=k;r.m=r.m||{};r.m[k]=Math.min(60,(r.m[k]||0)+m)}
      else rwRec().r.find(x=>'r:'+x.i===e.k).u=k;
      used=true;pgPing=true;save(true);render();sync(true);
      toast(redOn()?'🔥 ¡Racha de hoy completada!':`⏱️ Hoy necesitas ${hm(qual(k))} para la racha`,3500);
    }
  }finally{redBusy=false}
  if(used&&$('#dlg').open&&$('#dlg').classList.contains('rwdlg'))rwDlg();else redRefresh();
}
/* Apartado «Reductores de racha» (Perfil y ajustes, y Recompensas de racha) */
function redBody(){
  const k=dk(),on=redOn(),td=day(k),q=qual(k),cut=redMin(k),by=new Map();
  redList().filter(e=>!e.u).forEach(e=>by.set(e.m,(by.get(e.m)||0)+1));
  const st=redFull(k)?'🔥 Racha de hoy completada con un reductor de 60 min.':on?'🔥 Hoy ya tienes la racha.':`Hoy necesitas <b>${hm(q)}</b>${cut?` (−${Math.min(60,cut)} min ya aplicados)`:''} · te faltan <b>${Math.ceil((q-td)/60)} min</b>.`;
  const rows=[...by].sort((a,b)=>b[0]-a[0]).map(([m,n])=>`<div class="adsr"><span>⏱️ <b>−${m} min</b>${n>1?` <em>×${n}</em>`:''}<small>${m>=RED_MAX?'Completa la racha del día':'Menos tiempo para la racha del día'}</small></span><button type="button" class="mini" data-red-use="${m}"${on||redBusy||!redFits(m)?' disabled':''}>Activar hoy</button></div>`).join('');
  if(!rows)return '<div class="rednone">No tienes reductores de racha guardados.</div>';
  return `<small class="redst">${st}</small><div class="adsl">${rows}</div>${on?'<small class="redst">Guárdalos para otro día.</small>':''}`;
}
const redSection=()=>`<div class="redw" data-redw>${redBody()}</div>`;
function redRefresh(){if(document.hidden)return;document.querySelectorAll('[data-redw]').forEach(e=>{const h=redBody();if(e._h!==h){e._h=h;e.innerHTML=h}})}
setInterval(redRefresh,5000);
/* al volver a la pestaña, refrescar enseguida (el intervalo de 5 s se salta las pestañas ocultas) */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)redRefresh()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-red-use]');if(b&&!b.disabled)redUse(+b.dataset.redUse)});

/* Racha actual: días, día en que empezó y qué se ha reclamado en ella */
function rwState(sk){
  sk=sk||streakCur();const n=sk.n;let start='';
  if(n){const e=kd(sk.end);e.setDate(e.getDate()-(n-1));start=dk(e)}
  const got=(S.rw&&S.rw.c&&S.rw.c[start])||[];
  const pend=[];for(let d=RW_STEP;d<=n;d+=RW_STEP)if(!got.includes(d)&&!(RW_FIX[d]&&RW_FIX[d].soon))pend.push(d);
  return {n,start,got,pend};
}
const rwPending=sk=>{try{return rwState(sk).pend.length}catch(e){return 0}};
const rwRand=d=>d>30&&!RW_FIX[d];
/* Premio al azar de los días 35, 40, 45…: 'red' = reductor, o el id del cofre */
function rwRoll(){const r=Math.random()*100,p=a=>a[Math.floor(Math.random()*a.length)];return r<60?'red':r<90?p(['d3','s3']):p(['d1','s2'])}
/* Reclamo en el servidor: el primero que lo reclama se lo queda (sin cuenta, o sin la sección 15 del SQL, solo se guarda en este dispositivo) */
let rwNoSql=false;
async function rwClaimSrv(per,chest,item){
  if(rwNoSql||!fb.ok||!fb.acct||!sb||!fb.uid)return {ok:true};
  try{
    const{error}=await sb.from('chest_claims').insert({uid:fb.uid,per,chest,item});
    if(!error)return {ok:true};
    if(['42P01','PGRST205','23514','42501'].includes(error.code)){rwNoSql=true;console.warn('Recompensas de racha: ejecuta la sección 15 de supabase/schema.sql para que no se puedan reclamar dos veces desde varios dispositivos.');return {ok:true}}
    if(error.code!=='23505')throw error;
    const{data,error:e2}=await sb.from('chest_claims').select('chest,item').eq('uid',fb.uid).eq('per',per).maybeSingle();
    if(e2)throw e2;
    return {dup:true,chest:data&&data.chest,item:data&&data.item};
  }catch(e){console.warn('Recompensas de racha:',e.message||e);return {err:1}}
}
function rwMark(start,day){const w=rwRec(),a=w.c[start]||(w.c[start]=[]);if(!a.includes(day)){a.push(day);a.sort((p,q)=>p-q)}w.c=rwClean(w).c;pgPing=true;save(true);syncProgress(true);render()}
const rwItemOf=(chest,item)=>{if(!chest||!item)return null;const daily=chest[0]==='d',x=(daily?COF_HATS:COF_BGS).find(p=>p.id===item);return x?{daily,x}:null};
async function rwClaim(day){
  await redPull();if(!$('#dlg').open)return;
  const st=rwState();if(!st.pend.includes(day))return rwDlg(); /* ya se reclamó en otro dispositivo */
  const per='r:'+st.start+':'+day,kind=RW_FIX[day]?RW_FIX[day].c:rwRoll();
  if(kind===undefined&&RW_FIX[day].x){ /* día 30: etiqueta exclusiva */
    const cl=await rwClaimSrv(per,'r0','tag');
    if(cl.err)return toast('Sin conexión. Inténtalo de nuevo.');
    rwRec().x=true;S.cosAt=Date.now();rwMark(st.start,day);return tagDlg(true);
  }
  if(kind==='red'){
    const cl=await rwClaimSrv(per,'r0','red');
    if(cl.err)return toast('Sin conexión. Inténtalo de nuevo.');
    if(cl.dup&&cl.chest!=='r0'){const it=rwItemOf(cl.chest,cl.item);if(it&&!cofHas(it.daily?'h':'k',it.x.id))S.cof[it.daily?'h':'k'].push(it.x.id);rwMark(st.start,day);rwDlg();return toast('Ese premio ya lo reclamaste en otro dispositivo')}
    const w=rwRec(),id=st.start+':'+day;if(!w.r.some(e=>e.i===id))w.r.push({i:id,m:RW_RED,u:''});
    rwMark(st.start,day);rwDlg(day);return;
  }
  const daily=kind[0]==='d';
  $('#dlg').close();
  CHEST.show({id:kind,place:0,per:st.start,who:{nick:S.nick||'Tú',color:S.color},tag:'🔥 Recompensa de racha',
    sub:`¡Has llegado a <b>${dias(day)}</b> de racha! Te has ganado un ${CHEST[kind].n.toLowerCase()}.`,
    roll:async()=>{
      if(((S.rw&&S.rw.c[st.start])||[]).includes(day))return {dup:true};
      const r=cofRoll(kind),cl=await rwClaimSrv(per,kind,r?r.id:null);
      if(cl.err)return cl;
      if(cl.dup){const it=rwItemOf(cl.chest,cl.item);if(it&&!cofHas(it.daily?'h':'k',it.x.id))S.cof[it.daily?'h':'k'].push(it.x.id);rwMark(st.start,day);
        return it?{...cofItem(it.daily,it.x),dup:true}:{dup:true}}
      if(r&&!cofHas(daily?'h':'k',r.id))S.cof[daily?'h':'k'].push(r.id);
      rwMark(st.start,day);return r},
    done:()=>setTimeout(()=>{if(!$('#dlg').open&&!document.querySelector('.cx-ov'))rwDlg()},350)});
}
/* ---------- Al tocar la tarjeta de racha: Quiz Diario o Recompensas ---------- */
function stkMenu(){
  const d=$('#dlg'),st=rwState(),q=qzDay(),np=st.pend.length,next=Math.ceil((st.n+1)/RW_STEP)*RW_STEP;
  const qs=q==='win'?'Hoy acertaste · −5 min de racha':q==='lose'?'Hoy fallaste · +5 min de racha':q==='rej'?'Lo rechazaste hoy · vuelve mañana':'1 pregunta · −5 min si aciertas';
  d.onkeydown=null;d.classList.remove('rwdlg');
  d.innerHTML=`${QZX}<h2>Tu racha 🔥</h2><div class="skm">
   <button type="button" class="skb qz" data-sk="quiz"><span class="ski">🧠</span><span><b>Quiz Diario</b><small>${qs}</small></span><i>›</i></button>
   <button type="button" class="skb rw${np?' on':''}" data-sk="rw"><span class="ski">🎁</span><span><b>Recompensas de racha</b><small>${np?`${np===1?'1 recompensa':np+' recompensas'} por reclamar`:`Próxima en el día ${next} · faltan ${dias(next-st.n)}`}</small></span>${np?`<em>${np}</em>`:'<i>›</i>'}</button></div>`;
  d.onclick=e=>{const b=e.target.closest('[data-sk],[data-qz]');if(!b)return;if(b.dataset.qz==='close')return d.close();
    if(b.dataset.sk==='quiz'){d.close();return qzIntro()}if(b.dataset.sk==='rw')return rwDlg()};
  d.open||d.showModal();
}

/* ---------- Camino de recompensas (inspirado en un tablero isométrico: casillas verdes ✓ = días cumplidos, tú en la siguiente) ---------- */
const RW_TW=76,RW_TH=60,RW_GAP=46;
function rwTile(cls,label){
  /* casilla isométrica: cara de arriba + dos laterales */
  return `<svg class="rwt ${cls}" viewBox="0 0 76 60" aria-hidden="true"><path class="f-l" d="M4 22L38 39V54L4 37z"/><path class="f-r" d="M38 39L72 22V37L38 54z"/><path class="f-t" d="M38 5L72 22L38 39L4 22z"/><path class="f-h" d="M38 9L66 22L38 35L10 22z"/>${label}</svg>`;
}
function rwPrize(d,st){
  const got=st.got.includes(d),can=d<=st.n&&!got,f=RW_FIX[d];
  let art,name;
  if(f&&f.x){art=`<div class="rwtag">${tagChip()}</div>`;name='Etiqueta exclusiva'}
  else if(f){art=`<div class="rwch"><div class="rwchs">${CHEST.svg(f.c).replace('class="chest','class="chest'+(got?' open':can?' idle':''))}</div></div>`;name=CHEST[f.c].n}
  else{art=`<div class="rwgift${got?' got':''}">${got?'✓':'?'}</div>`;name='Sorpresa'}
  const state=got?'<small class="rws ok">✓ Reclamado</small>':can?`<button type="button" class="rwb" data-rw-claim="${d}">Reclamar</button>`:`<small class="rws">Día ${d}</small>`;
  return `<div class="rwp${can?' can':''}${got?' got':''}${f&&f.soon?' soon':''}">${art}<b>${name}</b>${state}</div>`;
}
/* Premio dibujado encima de su casilla (cofre, regalo sorpresa o etiqueta). Al llegar a él, además sale la tarjeta para reclamarlo al lado. */
function rwOn(d,st,isCur){
  const got=st.got.includes(d),can=d<=st.n&&!got,f=RW_FIX[d];
  const art=f&&f.x?`<div class="rwon-tag">${tagChip().replace('class="xtag"','class="xtag xsm"')}</div>`
    :f?`<div class="rwon-ch"><div class="rwchs">${CHEST.svg(f.c).replace('class="chest','class="chest'+(got?' open':''))}</div></div>`
    :`<div class="rwgift t${got?' got':''}">${got?'✓':'?'}</div>`;
  return `<div class="rwon${got?' got':can?' can':''}${isCur?' side':''}" title="${f&&f.x?'Etiqueta exclusiva':f?CHEST[f.c].n:'Sorpresa'} · día ${d}">${art}${got?'<i class="rwok">✓</i>':''}</div>`;
}
function rwDlg(flash){
  const d=$('#dlg'),st=rwState(),n=st.n,cur=n+1;
  const top=Math.max(35,Math.ceil(cur/RW_STEP)*RW_STEP+RW_STEP),fp=st.pend[0];let bot=n>=25?Math.floor((n-15)/RW_STEP)*RW_STEP+1:1;if(fp&&fp<bot)bot=Math.max(1,fp-4); /* las recompensas sin reclamar siempre se ven */
  const days=[];for(let x=bot;x<=top;x++)days.push(x);
  const H=(days.length-1)*RW_GAP+RW_TH+90,zig=i=>{const p=i%8;return (p<4?p:8-p)-2}; /* camino en zigzag */
  const tiles=days.map((x,i)=>{
    const y=H-RW_TH-40-i*RW_GAP,dx=zig(x-1)*18,ms=x%RW_STEP===0;
    const cls=x<=n?'done':x===cur?'cur':ms?'ms':'fut';
    const lab=x<=n?'<path class="tk" d="M26 22l8 7 15-13"/>':x===cur?'':`<text x="38" y="${ms?27:26}" class="tn${ms?' big':''}">${x}</text>`;
    return `<div class="rwi" style="top:${y}px;left:calc(50% + ${dx}px - ${RW_TW/2}px);z-index:${1000-i}">${rwTile(cls,lab)}
      ${x===cur?`<div class="rwme"><div class="av"${hatA(hatOf())} style="background:${S.color}">${bb(S.nick||'Tú')}</div><span>${n?'Hoy':'Empieza'}</span></div>`:''}
      ${ms?rwOn(x,st,x===cur):''}</div>${ms&&x<=n&&!st.got.includes(x)?`<div class="rwside ${(x/RW_STEP)%2?'r':'l'}" style="top:${y+RW_TH/2}px">${rwPrize(x,st)}</div>`:''}`}).join(''); /* el premio va en su casilla; cuando llegas a él, sale al lado la tarjeta para reclamarlo */
  d.onkeydown=null;
  d.innerHTML=`${QZX}<div class="rwhd"><button type="button" class="rwback" data-rw="back" aria-label="Volver">‹</button><div><h2>Recompensas de racha</h2>
   <small>${n?`Racha de <b>${dias(n)}</b> · desde el ${kd(st.start).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}`:'Aún no tienes racha: estudia hoy para empezarla'}</small></div></div>
   ${flash?`<div class="rwflash">⏱️ ¡Reductor de racha conseguido! −${RW_RED} min el día que lo actives.</div>`:''}
   <div class="rwsc"><div class="rwmap" style="height:${H}px">${bot>1?`<div class="rwmore">Días 1–${bot-1} ✓</div>`:''}${tiles}</div></div>
   ${redList().some(e=>!e.u)?`<div class="rwreds"><b>Reductores de racha</b>${redSection()}</div>`:''}`;
  d.onclick=e=>{const b=e.target.closest('[data-rw],[data-rw-claim],[data-qz]');if(!b)return;
    if(b.dataset.qz==='close')return d.close();
    if(b.dataset.rw==='back')return stkMenu();
    if(b.dataset.rwClaim){b.disabled=true;return rwClaim(+b.dataset.rwClaim).finally(()=>{b.disabled=false})}};
  d.classList.add('rwdlg');d.addEventListener('close',()=>d.classList.remove('rwdlg'),{once:true});
  d.open||d.showModal();
  const sc=d.querySelector('.rwsc'),me=d.querySelector('.rwme');
  if(sc&&me)requestAnimationFrame(()=>{sc.scrollTop=me.parentElement.offsetTop-sc.clientHeight/2+RW_TH});
}

/* ---------- Etiqueta exclusiva (premio del día 30) ----------
   «Trivial» con una flecha recta que señala la asignatura, al lado de «Estudiando…», SOLO mientras estudias y por encima de cualquier tarjeta.
   S.tgh = oculta. Se publica en el perfil (gs.x) y se sincroniza como lo demás que llevas puesto. */
const TAG_TXT='Trivial';
const tagClean=v=>Array.from(String(v||'').normalize('NFC').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim()).slice(0,20).join('');
const tagOwned=()=>!!(S.rw&&S.rw.x);
const tagPub=()=>tagOwned()&&!S.tgh?TAG_TXT:'';
const XAR='<i class="xar" aria-hidden="true"></i>';
const tagChip=()=>`<span class="xtag">${XAR}<span class="xtt">${TAG_TXT}</span></span>`;
/* línea bajo «Estudiando X»: «Estudiando » y la asignatura van repetidos de forma invisible para que la flecha quede en el centro de la asignatura */
const tagLine=(on,sub)=>on?`<div class="xtl" title="Etiqueta exclusiva · 30 días de racha"><span class="xpad" aria-hidden="true">Estudiando </span><span class="xsub" aria-hidden="true">${esc(sub||'')}${tagChip()}</span></div>`:'';
const tagHtml=m=>tagLine(!!(m.me?tagPub():m.tag),m.act);
function tagDlg(fresh){
  const d=$('#dlg'),own=tagOwned();let hid=!!S.tgh;
  d.classList.remove('rwdlg');d.onkeydown=null;
  const prev=()=>`<div class="tgpv"><div class="av" style="background:${S.color}"${hatA(hatOf())}>${bb(S.nick||'Tú')}</div><div class="n"><b>${esc(S.nick||'Tú')}</b><small class="live">Estudiando ${esc(SUBJ[S.sel].n)}</small>${tagLine(!hid,SUBJ[S.sel].n)}</div></div>`;
  d.innerHTML=`${QZX}${fresh?'<div class="tgnew">🎉 ¡30 días de racha!</div>':''}<h2>Etiqueta exclusiva</h2>
   <p class="tgp">Aparece debajo de «Estudiando…» en tu tarjeta, señalando tu asignatura, <b>solo mientras estudias</b>. La ven todos, sobre cualquier tarjeta o fondo.</p>
   <div id="tgpv">${prev()}</div>
   ${own?`<div class="trow" style="margin-top:6px"><span>Mostrar la etiqueta</span><button type="button" class="swt${hid?'':' on'}" id="tgs" role="switch" aria-checked="${!hid}"></button></div>
   <div class="acts"><button type="button" class="ghost" id="tgb">Volver</button><button type="button" class="mini" id="tgok">Guardar</button></div>`
   :`<div class="tglock">🔒 Se consigue al llegar a <b>30 días de racha</b> (Recompensas de racha).</div><div class="acts"><button type="button" class="ghost" id="tgb">Volver</button></div>`}`;
  d.onclick=e=>{if(e.target.closest('[data-qz=close]'))return d.close();
    if(e.target.closest('#tgb'))return fresh?rwDlg():settings();
    if(e.target.closest('#tgs')){hid=!hid;const b=$('#tgs');b.classList.toggle('on',!hid);b.setAttribute('aria-checked',!hid);$('#tgpv').innerHTML=prev();return}
    if(e.target.closest('#tgok')){if(S.tgh!==hid){S.tgh=hid;S.cosAt=Date.now()}save(true);render();sync(true);toast(hid?'Etiqueta oculta':'✨ Etiqueta «Trivial» activada');return fresh?rwDlg():settings()}};
  d.open||d.showModal();
}
