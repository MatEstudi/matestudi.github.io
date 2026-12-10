/* ---------- Datos base ---------- */
const KEY='mathstudy_hub_v2',OLD='mathstudy_hub_v1',POMO=[50*60,10*60];
const GR={primero:{n:'GMIN 1er'},segundo:{n:'GMIN 2n'}};
const SUBJ={fonaments:{n:'Fonaments',c:'#6366f1',g:'primero'},algebra:{n:'Àlgebra Lineal I',c:'#10b981',g:'primero'},analisi:{n:'Anàlisi Matemàtica I',c:'#f43f5e',g:'primero'},programacio:{n:'Programació',c:'#f97316',g:'primero'},empresa:{n:'Empresa',c:'#eab308',g:'primero'},
  calcul:{n:'Càlcul Diferencial',sh:'Càlcul Diferencial',c:'#0ea5e9',g:'segundo'},topologia:{n:'Topologia',c:'#8b5cf6',g:'segundo'},digitals:{n:'Sistemes Digitals',c:'#f59e0b',g:'segundo'},
  algorismia:{n:'Algorísmia',sh:'Algorísmia',c:'#14b8a6',g:'segundo'},discreta:{n:'Discreta',sh:'Discreta',c:'#ec4899',g:'segundo'},abstracta:{n:'Àlgebra Abstracta I',c:'#84cc16',g:'segundo'},
  otros:{n:'Otros',c:'#64748b'}};
/* ---------- Sombreros (cosmético): se dibujan sobre la foto de perfil, arriba a la derecha ----------
   own() dice si lo tienes. S.hat: null = el último que hayas conseguido · '' = ninguno · id = ese sombrero. */
const HATS=[
  {id:'navidad',n:'Gorro navideño',how:'Cumple la misión del día 1 del calendario de adviento y reclámala ese mismo día',own:()=>Object.values(S.adv||{}).some(v=>v&&v.k&&v.k.includes(1))},
  {id:'elfo',n:'Gorro de elfo',how:'Cumple la misión del día 2 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',2)},
  {id:'reno',n:'Cuernos de reno',how:'Cumple la misión del día 4 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',4)},
  {id:'lana',n:'Gorro de lana con pompón',how:'Cumple la misión del día 8 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',8)},
  {id:'acebo',n:'Corona de acebo',how:'Cumple la misión del día 9 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',9)},
  {id:'copa',n:'Sombrero de copa navideño',how:'Cumple la misión del día 11 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',11)},
  {id:'jengibre',n:'Gorro de jengibre',how:'Cumple la misión del día 16 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',16)},
  {id:'corona',n:'Corona dorada',how:'Cumple la misión del día 18 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',18)},
  {id:'halo',n:'Aureola de ángel',how:'Cumple la misión del día 19 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',19)},
  {id:'caramelo',n:'Gorro de caramelo',how:'Cumple la misión del día 22 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',22)},
  {id:'luces',n:'Gorro con lucecitas',how:'Cumple la misión del día 23 del calendario de adviento y reclama el miniregalo ese mismo día',own:()=>advHas('k',23)},
  {id:'dorado',n:'Gorro dorado + aura',how:'Cumple la misión del día 24 del calendario de adviento y abre el regalo dorado ese mismo día',own:()=>advHas('g',24)}];
const hatOwned=id=>{const h=HATS.find(x=>x.id===id);return !!h&&h.own()};
const hatOf=(hat=S.hat)=>{if(hat==='')return '';if(hat&&hatOwned(hat))return hat;const o=HATS.filter(h=>h.own());return hat==null&&o.length?o[o.length-1].id:''};
const hatA=id=>!S.hh&&HATS.some(h=>h.id===id)?` data-hat="${id}"`:'';
/* ---------- Fondos de tarjeta (cosmético): se pintan detrás de tu tarjeta en amigos y ranking. Son los regalos semanales del calendario de adviento (días 7, 14 y 21).
   S.bg: null = el último que hayas conseguido · '' = ninguno · id = ese fondo. Imágenes: bg-*.svg (ver style.css, [data-pbg]). */
const advHas=(k,d)=>Object.values(S.adv||{}).some(v=>v&&Array.isArray(v[k])&&v[k].includes(d));
const BGS=[
  {id:'cabana',n:'Cabaña navideña',day:7,how:'Cumple la misión del día 7 del calendario de adviento y reclama el regalo ese mismo día',own:()=>advHas('g',7)},
  {id:'luna',n:'Luna y trineo',day:14,how:'Cumple la misión del día 14 del calendario de adviento y reclama el regalo ese mismo día',own:()=>advHas('g',14)},
  {id:'nevada',n:'Cabaña nevada (animado)',day:21,how:'Cumple la misión del día 21 del calendario de adviento y reclama el regalo ese mismo día',own:()=>advHas('g',21)},
  {id:'dorado',n:'Banner dorado (animado)',day:24,how:'Cumple la misión del día 24 del calendario de adviento y abre el regalo dorado ese mismo día',own:()=>advHas('g',24)}];
const bgOwned=id=>{const b=BGS.find(x=>x.id===id);return !!b&&b.own()};
const bgOf=(bg=S.bg)=>{if(bg==='')return '';if(bg&&bgOwned(bg))return bg;const o=BGS.filter(b=>b.own());return bg==null&&o.length?o[o.length-1].id:''};
const bgA=id=>BGS.some(b=>b.id===id)?` data-pbg="${id}"`:'';
const pbgA=m=>{if(S.hr)return '';const b=m.me?bgOf():m.bg;return b?bgA(b):''};
/* Aura del gorro dorado: en cada .av[data-hat=dorado] se mete <i class="gau"> (corona de hojas + estrellas en órbita, ver style.css). Se hace aquí para no tocar cada sitio donde se pinta un avatar. */
const gauFix=r=>{const a=r.matches&&r.matches('.av[data-hat=dorado]')?[r]:[];a.push(...(r.querySelectorAll?r.querySelectorAll('.av[data-hat=dorado]'):[]));a.forEach(e=>{if(!e.querySelector(':scope>.gau'))e.insertAdjacentHTML('afterbegin','<i class="gau"><b class="gw"></b><b class="gorb"><u></u><u></u><u></u></b></i>')})};
new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(n=>n.nodeType===1&&gauFix(n));if(m.target.matches&&m.target.matches('.av[data-hat=dorado]'))gauFix(m.target)})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-hat']});gauFix(document);
const DEFAULT_SUBS=['fonaments','algebra','analisi'];
const NOWRAP='otros'; // no cuenta para «más/menos estudiada» ni «asignatura en alza/caída» del Recap
const IDS=Object.keys(SUBJ),COLORS=['#6366f1','#10b981','#f43f5e','#f59e0b','#8b5cf6','#0ea5e9','#ec4899','#14b8a6'];
const SYM=['∀','∃','∈','⊂','∪','∩','ℝ','ℕ','ℤ','∑','∫','∞','⇒','⇔','≠','≤','≥','λ','ϵ','δ'];
const blank=()=>({ta:{},cof:{h:[],k:[],q:[],o:[],c:{d:'',w:''}},rev:0,theme:'light',view:'study',sel:'fonaments',mode:'free',pomo:false,eq:null,hat:null,hr:false,hh:false,bg:null,pw:50,pb:10,rank:'daily',gv:'friends',range:0,nick:'',color:COLORS[0],goalD:3,goalW:15,
  tot:Object.fromEntries(Object.keys(SUBJ).map(i=>[i,0])),subs:[...DEFAULT_SUBS],crs:['primero','segundo'],cg:'',hist:{},sess:[],wk:{},ws:{},dq:{},adv:{},
  run:null,cur:0,curAt:0,phase:0,rem:POMO[0]});
let S=blank(),last=0,loop=null,tick5=0,saveT=0,liveM=null; /* liveM: foto del cronómetro de otro dispositivo cuando este hace de espejo (live.js) */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NCH='A-Za-z0-9ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿ',NICK_RE=new RegExp('^['+NCH+']+(?: ['+NCH+']+)*$');
const nickKey=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'');
function nickErr(n){
  if(n.length<3||n.length>20)return 'El nombre debe tener entre 3 y 20 caracteres';
  if(!NICK_RE.test(n))return 'Solo letras, números y espacios (sin emojis ni símbolos)';
  if(!/^[a-z0-9]{3,20}$/.test(nickKey(n)))return 'Mínimo 3 caracteres sin contar los espacios';
  return '';
}
const num=(v,max=1e9)=>Math.min(max,Math.max(0,Math.floor(+v||0)));
/* El día empieza a las 4:00 y termina a las 4:00 del siguiente: lnow() devuelve la fecha 'lógica' (hora actual − 4 h). */
const DAY_OFF=4*36e5,lnow=(t=Date.now())=>new Date(t-DAY_OFF);
const dk=(d=lnow())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const kd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const monday=()=>{const d=lnow();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d};
/* Semana de estudio: del viernes 14:00 al siguiente viernes 14:00 (como en la app anterior). El tiempo del viernes antes de las 14:00 se guarda en hist[día].q y cuenta para la semana anterior. */
const CUT=10*60; // 14:00 reales = 10:00 en lnow (día desplazado 4 h)
const isPre=(d=lnow())=>d.getDay()===5&&d.getHours()*60+d.getMinutes()<CUT;
const weekFri=()=>{const d=lnow(),s=new Date(d);s.setHours(0,0,0,0);s.setDate(s.getDate()-(d.getDay()+2)%7-(isPre(d)?7:0));return s};
const qOf=(v,ids)=>ids.reduce((a,i)=>a+((v.q&&v.q[i])||0),0);
function wkSecs(ids){
  const s=weekFri(),a=dk(s),z=dk(new Date(s.getFullYear(),s.getMonth(),s.getDate()+7));let w=0;
  Object.entries(S.hist).forEach(([d,v])=>{if(d<a||d>z)return;const t=ids.reduce((x,i)=>x+(v[i]||0),0),q=qOf(v,ids);w+=d===a?t-q:d===z?q:t});
  return Math.max(0,w);
}
const hm=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:`${m} min`};
const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');return (h?h+':':'')+p(m)+':'+p(x)};
const day=k=>S.hist[k]?.t||0;
let notifPerm=false;
let lastDailyRank=null;
let appOpenTime=Date.now();
let lastLateNightNotif=0;
let lastRankNotif=0;
let lastIdleNotif=0;

function toast(m,ms=2600){
  const t=$('#toast');t.textContent=m;clearTimeout(t._t);clearTimeout(t._h);
  try{if(!t.matches(':popover-open'))t.showPopover()}catch(e){}
  void t.offsetWidth;t.classList.add('show');
  t._t=setTimeout(()=>{t.classList.remove('show');t._h=setTimeout(()=>{try{t.hidePopover()}catch(e){}},350)},ms);
  if(notifPerm&&document.hidden){try{new Notification('MatEstudi',{body:m,tag:'toast'})}catch(e){}} /* en Android lanza «Illegal constructor» */
}
/* El permiso ya no se pide al abrir la página (los navegadores lo bloquean y molesta): solo al pulsar «Empezar» por primera vez. */
function initNotif(ask){
  if(!('Notification' in window)||window._ni)return;
  if(Notification.permission==='granted'){window._ni=1;notifPerm=true;startNotifChecks();return}
  if(!ask||Notification.permission==='denied')return;
  window._ni=1;
  try{Promise.resolve(Notification.requestPermission()).then(p=>{notifPerm=p==='granted';if(notifPerm)startNotifChecks()}).catch(()=>{})}catch(e){}
}
function startNotifChecks(){
  setInterval(checkNotifications, 60000);
}
function checkNotifications(){
  const now=Date.now();
  checkLateNight(now);
  checkIdleApp(now);
  checkDailyRank();
}
function checkLateNight(now){
  const d=new Date(now),h=d.getHours(),m=d.getMinutes();
  const isLate=(h===23&&m>=0&&m<10)||(h===23&&m>=30&&m<40)||(h===0&&m<10);
  if(!isLate||now-lastLateNightNotif<1800000)return;
  let msg='';
  if(h===23&&m<10)msg='Son las 23:00. ¿Hoy estudiaste? Si no, aún estás a tiempo. 🌙';
  else if(h===23&&m>=30)msg='Son las 23:30. Hora de ir a la cama, mañana toca rendir. 😴';
  else if(h===0)msg='Son las 00:00. ¡A dormir! El cerebro consolida lo aprendido mientras duermes. 💤';
  if(msg){toast(msg,5000);lastLateNightNotif=now;}
}
function checkIdleApp(now){
  const st=S.cur>0||S.run;
  if(st){appOpenTime=now;return}
  const idle=now-appOpenTime;
  if(idle>600000&&now-lastIdleNotif>1800000){
    toast('Llevas 10+ min en la app sin estudiar. ¿Empezamos una sesión? 📚',6000);
    lastIdleNotif=now;
  }
}
function checkDailyRank(){
  if(!fb.ok||!fb.users||!S.nick)return;
  const me=members().find(m=>m.me);
  if(!me)return;
  const others=members().filter(m=>!m.me&&m.daily>0).sort((a,b)=>b.daily-a.daily);
  if(!others.length)return;
  const myRank=1+others.filter(m=>m.daily>me.daily).length;
  if(lastDailyRank!==null&&myRank>lastDailyRank&&Date.now()-lastRankNotif>300000){
    const passer=others.find(m=>m.daily>me.daily);
    if(passer){toast(`${passer.nick} te ha adelantado en el ranking diario 🥈`,5000);lastRankNotif=Date.now();}
  }
  lastDailyRank=myRank;
}

/* ---------- Persistencia (con migración de la v1 y validación) ---------- */
function clean(p){
  const b=blank(),o=p&&typeof p==='object'?p:{};
  b.rev=Math.max(0,Math.floor(Number(o.rev))||0);
  b.theme=o.theme==='dark'?'dark':'light';
  b.nick=String(o.nick??o.userProfile?.nickname??'').trim().slice(0,20);
  b.color=COLORS.includes(o.color??o.userProfile?.avatarColor)?(o.color??o.userProfile.avatarColor):COLORS[0];
  b.goalD=Math.min(24,num(o.goalD??o.dailyGoalHours)||3);b.goalW=Math.min(168,num(o.goalW??o.weeklyGoalHours)||15);
  b.pomo=!!o.pomo;b.hr=o.hr===true||(o.hr===undefined&&o.eq===0);b.hh=o.hh===true; /* hr/hh: ocultar las tarjetas de rango / los sombreros de TODOS (antes, eq=0 hacía lo primero) */b.hat=typeof o.hat==='string'&&(o.hat===''||HATS.some(h=>h.id===o.hat))?o.hat:null;b.bg=typeof o.bg==='string'&&(o.bg===''||BGS.some(x=>x.id===o.bg))?o.bg:null;b.eq=Number.isInteger(o.eq)&&o.eq>=0&&o.eq<6?o.eq:(o.cos===false?0:null);b.pw=Math.min(180,Math.max(1,num(o.pw)||50));b.pb=Math.min(60,Math.max(1,num(o.pb)||10));
  b.sel=IDS.includes(o.sel)?o.sel:'fonaments';b.range=o.range===30?30:o.range===7?7:0;b.mode=o.mode==='pomo'&&b.pomo?'pomo':'free';
  {const sb=[...new Set((Array.isArray(o.subs)?o.subs:[]).filter(i=>SUBJ[i]&&SUBJ[i].g))];
    let cr=(Array.isArray(o.crs)?o.crs:[]).filter(g=>GR[g]);if(!cr.length)cr=Object.keys(GR).filter(g=>sb.some(i=>SUBJ[i].g===g));if(!cr.length)cr=['primero'];
    b.crs=Object.keys(GR).filter(g=>cr.includes(g));
    let sx=sb.filter(i=>b.crs.includes(SUBJ[i].g));if(!sx.length)sx=IDS.filter(i=>SUBJ[i].g===b.crs[0]);
    b.subs=sx;b.cg=GR[o.cg]?o.cg:'';if(!b.subs.includes(b.sel)&&b.sel!=='otros')b.sel=b.subs[0]}
  /* Sesión en curso: se recupera al recargar o reabrir (queda en pausa, lista para «Reanudar» o «Terminar»). */
  b.phase=o.phase===1?1:0;b.cur=num(o.cur,86400);b.curAt=b.cur>0?num(o.curAt,1e13):0;
  {const L=(b.phase?b.pb:b.pw)*60,r=num(o.rem,L);b.rem=r>0&&r<=L?r:L}
  IDS.forEach(i=>{
    b.tot[i]=num(o.tot?.[i]??o.subjects?.[i]?.totalSeconds);
    {const a=num(o.ta?.[i],1e13);if(a)b.ta[i]=a} /* ta: cuándo restaste tiempo a esa asignatura (ver mergeProg) */
  });
  const h=o.hist??o.dailyHistory;
  if(h&&typeof h==='object')Object.keys(h).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{
    const e={t:0};IDS.forEach(i=>{e[i]=num(h[k]?.[i],86400);e.t+=e[i]});const q0=h[k]?.q,q=Array.isArray(q0)?Object.fromEntries(['fonaments','algebra','analisi','otros'].map((i,j)=>[i,num(q0[j],86400)])):q0&&typeof q0==='object'?q0:null;
    if(q){const o={};IDS.forEach(i=>{const v=Math.min(num(q[i],86400),e[i]);if(v)o[i]=v});if(Object.keys(o).length)e.q=o}{const a=num(h[k]?.a,1e13);if(a)e.a=a}if(e.t||e.a)b.hist[k]=e});
  const wk=o.wk;if(wk&&typeof wk==='object')Object.keys(wk).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-12).forEach(k=>{const v=wk[k]||{},h=(Array.isArray(v.h)?v.h:[]).slice(0,24).map(n=>num(n,86400));while(h.length<24)h.push(0);
    const l=v.l&&IDS.includes(v.l.s)&&num(v.l.d,86400)>0?{d:num(v.l.d,86400),s:v.l.s}:null;b.wk[k]={h,f:num(v.f,604800),p:num(v.p,604800),l}});
  const ws=o.ws;if(ws&&typeof ws==='object')Object.keys(ws).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&ws[k]).sort().slice(-12).forEach(k=>{b.ws[k]=1});
  b.sess=(Array.isArray(o.sess??o.sessions)?(o.sess??o.sessions):[]).map(x=>({s:x.s??x.subjectId,d:num(x.d??x.durationSeconds,86400),at:x.at??(Date.parse(x.dateISO)||0),n:String(x.n??x.note??'').slice(0,60)})).filter(x=>IDS.includes(x.s)&&x.d>0).slice(0,50);
  /* Quiz diario: dq = {'AAAA-MM-DD':'rej'|'win'|'lose'} (últimos 400 días) */
  if(o.dq&&typeof o.dq==='object')Object.keys(o.dq).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&['rej','win','lose'].includes(o.dq[k])).sort().slice(-400).forEach(k=>{b.dq[k]=o.dq[k]});
  /* Calendario de adviento: adv = {'AAAA':{c:[días completados],g:[regalos abiertos]}} */
  if(o.adv&&typeof o.adv==='object')Object.keys(o.adv).filter(y=>/^\d{4}$/.test(y)).forEach(y=>{const v=o.adv[y]||{},f=a=>[...new Set((Array.isArray(a)?a:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=31))].sort((p,q)=>p-q);b.adv[y]={c:f(v.c),g:f(v.g),k:f(v.k),m:advMClean(v.m),a:advAClean(v.a)}});
  b.cof=cofClean(o.cof); /* inventario de los cofres del podio (cofres.js) */
  return b;
}
const applyPomo=()=>{POMO[0]=S.pw*60;POMO[1]=S.pb*60};
function load(){let r;try{r=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD))}catch(e){}S=clean(r);applyPomo()}
/* Guardado con límite de frecuencia (throttle): como mucho una escritura cada 3 s.
   Antes era un debounce: tick() llama a save() cada segundo y cada llamada reiniciaba el temporizador de 3 s,
   así que mientras el cronómetro corría NUNCA se escribía nada en localStorage (solo al pausar o cerrar). */
let saveAt=0,saveWarned=false;
function save(now){
  clearTimeout(saveT);
  const go=()=>{saveAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify({...S,run:null}))}catch(e){
    if(!saveWarned){saveWarned=true;toast('No se puede guardar en este navegador (almacenamiento lleno o bloqueado). Tu progreso podría perderse.',6000)}}};
  if(now)go();else saveT=setTimeout(go,Math.max(0,3000-(Date.now()-saveAt)));
}
let freeze=false; // true mientras se cambia de cuenta: evita que el cierre de la página pise los datos
/* persisted = la página se congela pero sigue viva (pantalla apagada, cambio de app): si el cronómetro corre, sigues saliendo como «Estudiando» */
addEventListener('pagehide',e=>{if(freeze)return;save(true);sync(true,true,(e.persisted&&!!S.run)||!!liveM)});
/* En móvil el navegador suele matar la pestaña sin lanzar pagehide: se guarda también al pasar a segundo plano. */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!freeze)save(true)});
document.addEventListener('visibilitychange',()=>syncListeners());
/* Varias pestañas: la que arranca el cronómetro manda; las demás se actualizan y se pausan. */
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;
  /* Con cuenta, cada pestaña es un dispositivo más del cronómetro en vivo (live.js): aquí solo se juntan los datos, sin pausar nada */
  if(liveOn()){const k={view:S.view,gv:S.gv,rank:S.rank,run:S.run,cur:S.cur,curAt:S.curAt,phase:S.phase,rem:S.rem,mode:S.mode,sel:S.sel,rev:S.rev},old=S;load();const m=mergeProg(old,S);
    Object.assign(S,k,{tot:m.tot,ta:m.ta,hist:m.hist,sess:m.sess,wk:m.wk,ws:m.ws,dq:m.dq,adv:m.adv,cof:m.cof});render();return}
  const v=S.view,g=S.gv,r=S.rank,c=S.cur,ca=S.curAt,ph=S.phase,rm=S.rem;load();S.view=v;S.gv=g;S.rank=r;S.cur=c;S.curAt=ca;S.phase=ph;S.rem=rm;stop();render();sync()});

/* ---------- Tiempo ---------- */
function addTime(id,d){
  S.tot[id]+=d;const k=dk(),e=S.hist[k]||(S.hist[k]={t:0,...Object.fromEntries(IDS.map(i=>[i,0]))});e[id]+=d;e.t+=d;if(isPre()){const q=e.q||(e.q={});q[id]=(q[id]||0)+d}
  const w=wkRec(dk(wkStart()),true);w.h[new Date().getHours()]+=d;w[S.mode==='pomo'?'p':'f']+=d;
}
function tick(){
  if(liveHold)return; /* volviendo de segundo plano: primero se mira si otro dispositivo pausó (live.js) */
  const now=Date.now();let d=Math.floor((now-last)/1000);if(d<1||!S.run)return;
  if(liveGapWait(d))return;
  last+=d*1000;
  if(liveM)return liveTick(); /* espejo de otro dispositivo */
  if(S.mode==='free'){S.cur+=d;S.curAt=now;addTime(S.run,d)}
  else{
    /* Pomodoro: los segundos se reparten por fases. Si el navegador retrasó el tick (pestaña en segundo plano),
       solo cuenta como estudio lo que cabe en el Pomodoro; el resto pasa al descanso en vez de sumarse como estudio. */
    let rang=false;
    while(d>0&&S.run){
      const u=Math.min(d,Math.max(S.rem,1));d-=u;S.rem-=u;
      if(S.phase===0){S.cur+=u;S.curAt=now;addTime(S.run,u)}
      if(S.rem<=0){
        if(!rang){rang=true;bell(S.phase===0?'work':'rest')}
        if(S.phase===0){endSession('Pomodoro');S.phase=1;S.rem=POMO[1];toast('Pomodoro completado. Descansa '+S.pb+' minutos.');liveMark()}
        else{S.phase=0;S.rem=POMO[0];stop();toast('Descanso terminado.');render();liveMark()}
      }
    }
  }
  paint();if(++tick5%30===0)sync();save();liveBeat();
}
/* Mientras corre el cronómetro: pantalla encendida (si el navegador lo permite) y título «🟢 Estudiando» sin mostrar horas. */
const BASE_TITLE=document.title;let wl=null,wlBusy=false;
async function runFx(){
  document.title=S.run?'🟢 Estudiando':BASE_TITLE;
  if(wlBusy||!('wakeLock' in navigator))return;wlBusy=true;
  let bad=false;
  try{
    if(S.run&&!document.hidden){if(!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}
    else if(wl){const w=wl;wl=null;await w.release()}
  }catch(e){wl=null;bad=true}
  wlBusy=false;
  if(!bad&&!!wl!==!!(S.run&&!document.hidden))runFx(); // el estado cambió mientras se pedía o soltaba el bloqueo
}
document.addEventListener('visibilitychange',runFx);
function start(){if(!loop){last=Date.now();loop=setInterval(tick,300)}runFx()}
function stop(){clearInterval(loop);loop=null;S.run=null;liveM=null;runFx()}
function toggle(){
  if(S.run){stop();toast('Pausado')}
  else{appOpenTime=Date.now();load2();S.run=S.sel;audioCtx();start()}
  render();sync(true);save(true);liveMark();
}
/* Fusión del Quiz Diario: una respuesta (win/lose) gana a un rechazo; si hay dos respuestas distintas, se queda la de a. */
const qzMerge=(a,b)=>{const r={};[a,b].forEach(o=>Object.keys(o||{}).forEach(k=>{const v=o[k],c=r[k];if(!c||(c==='rej'&&v!=='rej'))r[k]=v}));return r};
function load2(){try{const r=JSON.parse(localStorage.getItem(KEY));if(r){const o=clean(r);S.tot=o.tot;S.ta=o.ta;S.hist=o.hist;S.sess=o.sess;S.wk=o.wk;S.ws={...S.ws,...o.ws};S.dq=qzMerge(S.dq,o.dq);S.adv=advMerge(S.adv,o.adv);S.cof=cofMerge(S.cof,o.cof)}}catch(e){}}
function endSession(note){if(S.cur>=10){const at=S.curAt||Date.now();S.sess.unshift({s:S.run||S.sel,d:S.cur,at,n:note});S.sess=S.sess.slice(0,50);const w=wkRec(dk(wkStart(lnow(at))),true);if(!w.l||S.cur>w.l.d)w.l={d:S.cur,s:S.run||S.sel}}S.cur=0;S.curAt=0}
function finish(){const had=S.cur;stop();endSession(S.mode==='pomo'?'Pomodoro':'Libre');if(had>=10)toast('Sesión guardada: '+hm(had));S.phase=0;S.rem=POMO[0];render();sync(true);save(true);liveMark()}
/* Sonido de fin: un único AudioContext, «desbloqueado» con un toque del usuario (si se creara al terminar el tiempo, el navegador lo silenciaría).
   Pomodoro terminado = campanilla ascendente do-mi-sol-do repetida dos veces; fin del descanso = dos notas suaves descendentes. */
let AC=null;
function audioCtx(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function chime(a,f,t,dur,vol){
  [[1,1],[2,.28],[3,.08]].forEach(([m,v])=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f*m;o.connect(g);g.connect(a.destination);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.05)});
}
function bell(kind){
  const a=audioCtx();if(!a)return;
  const t0=a.currentTime+.05,rest=kind==='rest';
  const seq=rest?[[659.25,0],[523.25,.25]]:[[523.25,0],[659.25,.16],[783.99,.32],[1046.5,.48]];
  (rest?[0]:[0,1.5]).forEach(rep=>seq.forEach(([f,dt])=>chime(a,f,t0+rep+dt,rest?1.4:1.6,.22)));
  try{navigator.vibrate&&navigator.vibrate(rest?[180]:[200,100,200,100,320])}catch(e){}
}

/* ---------- Estadísticas ---------- */
function stats(){
  const k=dk();
  return{total:IDS.reduce((a,i)=>a+S.tot[i],0),today:day(k),todayKey:k,week:wkSecs(IDS),weekKey:dk(weekFri())};
}
/* Racha: un día suma si se estudia al menos 1 hora (QUAL, ajustada por el Quiz Diario con qual(k)). Si hoy aún no llegas a 1 h, la racha no se pierde: cuenta hasta ayer. */
const QUAL=3600,QZ_MIN=300,dias=n=>n+(n===1?' día':' días');
/* Segundos necesarios para que el día k sume a la racha: 1 h, 5 min menos si hoy acertaste el Quiz Diario, 5 min más si fallaste. */
/* Minutos que te quitan los miniregalos del adviento para la racha del día k (S.adv[año].m = {'AAAA-MM-DD':minutos}, se aplican el día que se reclaman) */
const advMClean=m=>{const r={};if(m&&typeof m==='object')Object.keys(m).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{const n=Math.round(Number(m[k]));if(n>0)r[k]=Math.min(60,n)});return r};
/* Reductores guardados: a = {díaDelCalendario:'' (guardado, sin usar) | 'AAAA-MM-DD' (activado ese día)} */
const advAClean=a=>{const r={};if(a&&typeof a==='object')Object.keys(a).forEach(d=>{const n=+d;if(Number.isInteger(n)&&n>=1&&n<=31)r[n]=/^\d{4}-\d{2}-\d{2}$/.test(a[d])?a[d]:''});return r};
const advMin=k=>Object.values(S.adv||{}).reduce((a,v)=>a+((v&&v.m&&Number(v.m[k]))||0),0);
const qual=k=>{const r=S.dq&&S.dq[k];return Math.max(600,QUAL+(r==='win'?-QZ_MIN:r==='lose'?QZ_MIN:0)-advMin(k)*60)};
function streakCur(){
  let n=0;const d=lnow();if(day(dk(d))<qual(dk(d)))d.setDate(d.getDate()-1);
  const end=dk(d);while(day(dk(d))>=qual(dk(d))){n++;d.setDate(d.getDate()-1)}
  return{n,end:n?end:''};
}
function streakBest(cur){
  let best=0,run=0,prev=null;
  Object.keys(S.hist).filter(k=>day(k)>=qual(k)).sort().forEach(k=>{
    const[y,m,d]=k.split('-').map(Number),t=Date.UTC(y,m-1,d);
    run=prev!==null&&t-prev===864e5?run+1:1;prev=t;if(run>best)best=run});
  return Math.max(best,cur);
}
/* La racha guardada de otra persona solo vale si su último día contado es hoy o ayer. */
function liveStreak(u){
  const y=lnow();y.setDate(y.getDate()-1);
  return u.streakEnd===dk()||u.streakEnd===dk(y)?num(u.streak,36500):0;
}
const FL='<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><use href="#flame"/></svg>';
const fireBg=n=>n>0?'<svg class="bgf" viewBox="0 0 24 24" aria-hidden="true"><use href="#flame"/></svg>':'';
/* Fuego: de 1 a 4 días solo una llama tenue; desde el día 5 aparece el borde brillante y crece hasta el máximo en el día 30. */
const FIRE_MIN=5,FIRE_MAX=30;
const fireLv=n=>n<FIRE_MIN?0:Math.min(1,.25+.75*(n-FIRE_MIN)/(FIRE_MAX-FIRE_MIN));
const fireCls=n=>n>0?' fire'+(n>=FIRE_MIN?' fb':'')+(n>=FIRE_MAX?' max':''):'';
const fireVar=n=>n>0?`--fo:${(n<FIRE_MIN?.08:.12+.2*fireLv(n)).toFixed(2)};--fl:${fireLv(n).toFixed(2)}`:'';

/* ---------- Colores en orden de espectro (selector de ajustes) ---------- */
const SPECTRUM=['#f43f5e','#f59e0b','#10b981','#14b8a6','#0ea5e9','#6366f1','#8b5cf6','#ec4899'];

/* ---------- Letras de pizarra (𝔸 𝕓 ℂ…) para los avatares ---------- */
const BBX={C:'ℂ',H:'ℍ',N:'ℕ',P:'ℙ',Q:'ℚ',R:'ℝ',Z:'ℤ'};
function bb(n){
  const c=(String(n||'?').normalize('NFD').toUpperCase()[0]||'?');
  if(c>='A'&&c<='Z')return BBX[c]||String.fromCodePoint(0x1D538+c.charCodeAt(0)-65);
  if(c>='0'&&c<='9')return String.fromCodePoint(0x1D7D8+c.charCodeAt(0)-48);
  return c;
}

/* ---------- Objetivo y racha comunitarios ----------
   Cada día la comunidad tiene un objetivo de horas distinto entre CG_MIN y CG_MAX, igual para todos (sale de la fecha).
   El día cuenta si la suma de todos llega al objetivo; los días seguidos forman la racha comunitaria (fuego azul).
   Para saber los días pasados cada perfil publica dl = minutos de sus últimos días ("AAAA-MM-DD:min"). */
const CG_MIN=16,CG_MAX=25,CG_LOOK=45;
function cgHash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0}
const cgGoal=k=>CG_MIN+cgHash('mates-'+k)%(CG_MAX-CG_MIN+1);   // horas
function dayLogArr(){const o=[],d=lnow();for(let i=0;i<CG_LOOK;i++){const k=dk(d),t=day(k);if(t>0)o.push(k+':'+Math.min(1440,Math.floor(t/60)));d.setDate(d.getDate()-1)}return o}
function parseDl(a){const o={};(Array.isArray(a)?a:[]).slice(0,CG_LOOK+5).forEach(x=>{const p=String(x).split(':');if(/^\d{4}-\d{2}-\d{2}$/.test(p[0]))o[p[0]]=num(p[1],1440)});return o}
function commStats(ms){
  const k0=dk(),secOf=k=>ms.reduce((a,m)=>a+(k===k0?m.daily:((m.dl||{})[k]||0)*60),0);
  const today=secOf(k0),done=today>=cgGoal(k0)*3600;
  let n=0;const d=lnow();if(!done)d.setDate(d.getDate()-1);
  while(n<CG_LOOK&&secOf(dk(d))>=cgGoal(dk(d))*3600){n++;d.setDate(d.getDate()-1)}
  return{today,done,n,secOf,ok:k=>secOf(k)>=cgGoal(k)*3600};
}

/* ---------- Grupos (cursos): cada grupo cuenta sus asignaturas + «Otros» ---------- */
const grpIds=g=>IDS.filter(i=>SUBJ[i].g===g||i==='otros');
const dayG=(g,k)=>{const e=S.hist[k];return e?grpIds(g).reduce((a,i)=>a+(e[i]||0),0):0};
const userGroups=()=>Object.keys(GR).filter(g=>S.crs.includes(g));
const curG=()=>userGroups().includes(S.cg)?S.cg:(userGroups()[0]||'primero');
const studyIds=()=>[...IDS.filter(i=>i!=='otros'&&S.subs.includes(i)),'otros'];
const statIds=()=>[...IDS.filter(i=>i!=='otros'&&(S.subs.includes(i)||S.tot[i]>0)),'otros'];
function gStats(g){
  const st=stats(),sk=streakCur();
  return{total:st.total,today:st.today,week:st.week,streak:sk.n,streakEnd:sk.end,best:streakBest(sk.n),dl:dayLogArr()};
}
/* Lo que se publica en el perfil: estadísticas globales (misma para todos los grupos) */
const gsOut=()=>{
  const st=stats(),sk=streakCur();
  return Object.fromEntries(userGroups().map(g=>[g,{t:st.total,d:st.today,w:st.week,s:sk.n,e:sk.end,b:sk.best,q:S.eq==null?-1:S.eq,h:hatOf(),k:bgOf(),dl:dayLogArr()}]));
};
