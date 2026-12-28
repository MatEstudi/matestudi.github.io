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
  {id:'navidad',n:'Gorro navideño',how:'Calendario de adviento 2026 (día 1, ya terminado)',own:()=>Object.values(S.adv||{}).some(v=>v&&v.k&&v.k.includes(1))},
  {id:'elfo',n:'Gorro de elfo',how:'Calendario de adviento 2026 (día 2, ya terminado)',own:()=>advHas('k',2)},
  {id:'reno',n:'Cuernos de reno',how:'Calendario de adviento 2026 (día 4, ya terminado)',own:()=>advHas('k',4)},
  {id:'lana',n:'Gorro de lana con pompón',how:'Calendario de adviento 2026 (día 8, ya terminado)',own:()=>advHas('k',8)},
  {id:'acebo',n:'Corona de acebo',how:'Calendario de adviento 2026 (día 9, ya terminado)',own:()=>advHas('k',9)},
  {id:'copa',n:'Sombrero de copa navideño',how:'Calendario de adviento 2026 (día 11, ya terminado)',own:()=>advHas('k',11)},
  {id:'jengibre',n:'Gorro de jengibre',how:'Calendario de adviento 2026 (día 16, ya terminado)',own:()=>advHas('k',16)},
  {id:'corona',n:'Corona dorada',how:'Calendario de adviento 2026 (día 18, ya terminado)',own:()=>advHas('k',18)},
  {id:'halo',n:'Aureola de ángel',how:'Calendario de adviento 2026 (día 19, ya terminado)',own:()=>advHas('k',19)},
  {id:'caramelo',n:'Gorro de caramelo',how:'Calendario de adviento 2026 (día 22, ya terminado)',own:()=>advHas('k',22)},
  {id:'luces',n:'Gorro con lucecitas',how:'Calendario de adviento 2026 (día 23, ya terminado)',own:()=>advHas('k',23)},
  {id:'dorado',n:'Gorro dorado + aura',how:'Calendario de adviento 2026 (día 24, ya terminado)',own:()=>advHas('g',24)}];
const hatOwned=id=>{const h=HATS.find(x=>x.id===id);return !!h&&h.own()};
const hatOf=(hat=S.hat)=>{if(hat==='')return '';if(hat&&hatOwned(hat))return hat;const o=HATS.filter(h=>h.own());return hat==null&&o.length?o[o.length-1].id:''};
const hatA=id=>!S.hh&&HATS.some(h=>h.id===id)?` data-hat="${id}"`:'';
/* ---------- Fondos de tarjeta (cosmético): se pintan detrás de tu tarjeta en amigos y ranking. Los cuatro primeros son los regalos del calendario de adviento de 2026 (ya retirado): quien los ganó los conserva.
   S.bg: null = el último que hayas conseguido · '' = ninguno · id = ese fondo. Imágenes: bg-*.svg (ver style.css, [data-pbg]). */
const advHas=(k,d)=>Object.values(S.adv||{}).some(v=>v&&Array.isArray(v[k])&&v[k].includes(d));
const BGS=[
  {id:'cabana',n:'Cabaña navideña',day:7,how:'Calendario de adviento 2026 (día 7, ya terminado)',own:()=>advHas('g',7)},
  {id:'luna',n:'Luna y trineo',day:14,how:'Calendario de adviento 2026 (día 14, ya terminado)',own:()=>advHas('g',14)},
  {id:'nevada',n:'Cabaña nevada (animado)',day:21,how:'Calendario de adviento 2026 (día 21, ya terminado)',own:()=>advHas('g',21)},
  {id:'dorado',n:'Banner dorado (animado)',day:24,how:'Calendario de adviento 2026 (día 24, ya terminado)',own:()=>advHas('g',24)}];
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
const blank=()=>({fmt:2,tb:{},cof:{h:[],k:[],q:[],o:[],c:{d:'',w:''}},rev:0,theme:'light',view:'study',sel:'fonaments',mode:'free',pomo:false,eq:null,hat:null,hr:false,hh:false,bg:null,pw:50,pb:10,rank:'daily',gv:'friends',range:0,nick:'',color:COLORS[0],goalD:3,goalW:15,
  tot:Object.fromEntries(Object.keys(SUBJ).map(i=>[i,0])),subs:[...DEFAULT_SUBS],crs:['primero','segundo'],cg:'',hist:{},sess:[],wk:{},ws:{},dq:{},adv:{},rw:{c:{},r:[]},tl:{},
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
  const s=weekFri(),a=dk(s),y=s.getFullYear(),m=s.getMonth(),d0=s.getDate();let w=0;
  for(let i=0;i<8;i++){
    const d=dk(new Date(y,m,d0+i)),v=S.hist[d];if(!v)continue;
    const t=ids.reduce((x,id)=>x+(v[id]||0),0),q=qOf(v,ids);
    w+=i===0?t-q:i===7?q:t;
  }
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
  const ms=members(),me=ms.find(m=>m.me);
  if(!me)return;
  const others=ms.filter(m=>!m.me&&m.daily>0).sort((a,b)=>b.daily-a.daily);
  if(!others.length)return;
  const myRank=1+others.filter(m=>m.daily>me.daily).length;
  if(lastDailyRank!==null&&myRank>lastDailyRank&&Date.now()-lastRankNotif>300000){
    const passer=others.find(m=>m.daily>me.daily);
    if(passer){toast(`${passer.nick} te ha adelantado en el ranking diario 🥈`,5000);lastRankNotif=Date.now();}
  }
  lastDailyRank=myRank;
}

/* ---------- Tiempo estudiado: contadores por dispositivo ----------
   Cada día de hist guarda los totales que lee la app (t, una clave por asignatura y q = parte del viernes antes de las 14:00)
   y, además, de dónde salen:
     b / bq = base heredada del formato antiguo (lo que había antes de estos contadores) · ba = su sello de «Restar» antiguo
     d  = {dispositivo:{asignatura:segundos}}: lo que ha sumado cada dispositivo mientras llevaba el cronómetro
     dq = igual, solo la parte del viernes antes de las 14:00
     r  = {dispositivo:{asignatura:segundos}}: lo restado con «Restar tiempo de hoy» en cada dispositivo
   Cada contador solo lo hace crecer su propio dispositivo, así que al fusionar basta con el máximo de cada (dispositivo, asignatura):
   no se pierde tiempo aunque dos dispositivos estudien sin haberse sincronizado entre medias, y una resta no pisa lo estudiado en otro.
   Los totales se recalculan siempre a partir de los contadores (deriveDay). Lo mismo para wk (horas, libre/pomodoro) con deriveWk.
   tot ya no es un contador aparte: es tb (base heredada) + la suma de todos los días. */
const DEV_RE=/^[A-Za-z0-9-]{1,40}$/;
const numMap=(m,max=86400)=>{const r={};if(m&&typeof m==='object')IDS.forEach(i=>{const v=num(m[i],max);if(v)r[i]=v});return r};
const devMap=m=>{const r={};if(m&&typeof m==='object')Object.keys(m).filter(k=>DEV_RE.test(k)).slice(0,300).forEach(k=>{const v=numMap(m[k]);if(Object.keys(v).length)r[k]=v});return r};
const sumDev=(m,i)=>{let s=0;for(const k in m||{})s+=(m[k]&&m[k][i])||0;return s};
const hasCnt=e=>!!e&&(Object.keys(e.d||{}).length>0||Object.keys(e.r||{}).length>0);
function deriveDay(e){
  let t=0;const q={},b=e.b||{},bq=e.bq||{};
  IDS.forEach(i=>{
    const v=Math.min(86400,Math.max(0,(b[i]||0)+sumDev(e.d,i)-sumDev(e.r,i)));if(v)e[i]=v;else delete e[i];t+=v;
    const x=Math.min(v,(bq[i]||0)+sumDev(e.dq,i));if(x)q[i]=x});
  e.t=t;if(Object.keys(q).length)e.q=q;else delete e.q;
  ['b','bq','d','dq','r'].forEach(k=>{if(e[k]&&!Object.keys(e[k]).length)delete e[k]});
  return e;
}
const W0=()=>({h:Array(24).fill(0),f:0,p:0});
const wkNum=v=>{const o=v&&typeof v==='object'?v:{},h=(Array.isArray(o.h)?o.h:[]).slice(0,24).map(n=>num(n,604800));while(h.length<24)h.push(0);return{h,f:num(o.f,604800),p:num(o.p,604800)}};
function deriveWk(w){const x=W0(),add=o=>{if(!o)return;o.h.forEach((v,i)=>x.h[i]+=v);x.f+=o.f;x.p+=o.p};add(w.b);Object.values(w.d||{}).forEach(add);w.h=x.h;w.f=x.f;w.p=x.p;if(w.d&&!Object.keys(w.d).length)delete w.d;return w}
function recalcTot(st=S){const t={};IDS.forEach(i=>t[i]=(st.tb&&st.tb[i])||0);Object.values(st.hist||{}).forEach(e=>IDS.forEach(i=>{if(e[i])t[i]+=e[i]}));st.tot=t;return t}
const applyProg=m=>{S.tb=m.tb;S.tot=m.tot;S.hist=m.hist;S.sess=m.sess;S.wk=m.wk;S.ws=m.ws;S.dq=m.dq;S.adv=m.adv;S.cof=m.cof;if(m.rw)S.rw=m.rw;if(m.tl)S.tl=m.tl};

/* ---------- Persistencia (con migración de la v1 y validación) ----------
   flat=true: se ignoran los contadores y se toman los totales tal cual (ajuste manual desde admin, rev + 1). */
/* Sesiones: t = qué hiciste (opcional) · tt = cuándo se escribió (entre dispositivos gana lo último) */
const SES_MAX=140,sesTxt=v=>String(v||'').replace(/[\p{Cc}\s]+/gu,' ').trim().slice(0,SES_MAX);
const sesKey=x=>x.at+'|'+x.s+'|'+x.d;
function clean(p,flat){
  const b=blank(),o=p&&typeof p==='object'?p:{},legacy=flat||!(Number(o.fmt)>=2);
  b.rev=Math.max(0,Math.floor(Number(o.rev))||0);
  b.theme=o.theme==='dark'?'dark':'light';
  b.nick=String(o.nick??o.userProfile?.nickname??'').trim().slice(0,20);
  b.cosAt=num(o.cosAt,1e13); /* cuándo se eligió por última vez lo que llevas puesto (sombrero, fondo, tarjeta, color): gana la elección más nueva entre dispositivos */
  b.color=COLORS.includes(o.color??o.userProfile?.avatarColor)?(o.color??o.userProfile.avatarColor):COLORS[0];
  b.goalD=Math.min(24,num(o.goalD??o.dailyGoalHours)||3);b.goalW=Math.min(168,num(o.goalW??o.weeklyGoalHours)||15);
  b.pomo=!!o.pomo;b.hr=o.hr===true||(o.hr===undefined&&o.eq===0);b.hh=o.hh===true; /* hr/hh: ocultar las tarjetas de rango / los sombreros de TODOS (antes, eq=0 hacía lo primero) */b.hat=typeof o.hat==='string'&&(o.hat===''||HATS.some(h=>h.id===o.hat))?o.hat:null;b.bg=typeof o.bg==='string'&&(o.bg===''||BGS.some(x=>x.id===o.bg))?o.bg:null;b.eq=Number.isInteger(o.eq)&&o.eq>=0&&o.eq<6?o.eq:(o.cos===false?0:null);b.pw=Math.min(180,Math.max(1,num(o.pw)||50));b.pb=Math.min(60,Math.max(1,num(o.pb)||10));
  b.sel=IDS.includes(o.sel)?o.sel:'fonaments';b.range=o.range===30?30:o.range===7?7:0;b.mode=o.mode==='pomo'&&b.pomo?'pomo':'free';
  {const sb=[...new Set((Array.isArray(o.subs)?o.subs:[]).filter(i=>SUBJ[i]&&SUBJ[i].g))];
    let cr=(Array.isArray(o.crs)?o.crs:[]).filter(g=>GR[g]);if(!cr.length)cr=Object.keys(GR).filter(g=>sb.some(i=>SUBJ[i].g===g));if(!cr.length)cr=['primero'];
    b.crs=Object.keys(GR).filter(g=>cr.includes(g));
    let sx=sb.filter(i=>b.crs.includes(SUBJ[i].g));if(!sx.length)sx=IDS.filter(i=>SUBJ[i].g===b.crs[0]);
    b.subs=sx;b.cg=GR[o.cg]?o.cg:'';if(!b.subs.includes(b.sel)&&b.sel!=='otros')b.sel=b.subs[0]}
  /* Sesión en pausa: se recupera al recargar o reabrir, lista para «Reanudar» o «Terminar». Si el cronómetro estaba EN MARCHA, lo retoma runRestore(). */
  b.phase=o.phase===1?1:0;b.cur=num(o.cur,86400);b.curAt=b.cur>0?num(o.curAt,1e13):0;
  {const L=(b.phase?b.pb:b.pw)*60,r=num(o.rem,L);b.rem=r>0&&r<=L?r:L}
  const h=o.hist??o.dailyHistory;
  if(h&&typeof h==='object')Object.keys(h).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{
    const x=h[k]&&typeof h[k]==='object'?h[k]:{},e={};
    if(!legacy&&(x.b||x.d||x.r)){e.b=numMap(x.b);e.bq=numMap(x.bq);e.d=devMap(x.d);e.dq=devMap(x.dq);e.r=devMap(x.r);const a=num(x.ba,1e13);if(a)e.ba=a}
    else{ /* formato antiguo (o ajuste de admin): sus totales pasan a ser la base del día */
      e.b=numMap(x);const q0=x.q;e.bq=numMap(Array.isArray(q0)?Object.fromEntries(['fonaments','algebra','analisi','otros'].map((i,j)=>[i,q0[j]])):q0);
      const a=num(x.a,1e13);if(a)e.ba=a}
    deriveDay(e);if(e.t||e.ba||hasCnt(e))b.hist[k]=e});
  /* tb: tiempo total que no está en ningún día (datos de la v1). En el formato antiguo se saca de tot − suma de los días. */
  if(legacy)IDS.forEach(i=>{const t=num(o.tot?.[i]??o.subjects?.[i]?.totalSeconds),s=Object.values(b.hist).reduce((a,e)=>a+(e[i]||0),0);if(t>s)b.tb[i]=t-s});
  else b.tb=numMap(o.tb,1e9);
  recalcTot(b);
  const wk=o.wk;if(wk&&typeof wk==='object')Object.keys(wk).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-12).forEach(k=>{const v=wk[k]&&typeof wk[k]==='object'?wk[k]:{};
    const w={l:v.l&&IDS.includes(v.l.s)&&num(v.l.d,86400)>0?{d:num(v.l.d,86400),s:v.l.s}:null};
    if(!legacy&&(v.b||v.d)){if(v.b)w.b=wkNum(v.b);const dd={};if(v.d&&typeof v.d==='object')Object.keys(v.d).filter(x=>DEV_RE.test(x)).slice(0,300).forEach(x=>{dd[x]=wkNum(v.d[x])});if(Object.keys(dd).length)w.d=dd}
    else w.b=wkNum(v);
    b.wk[k]=deriveWk(w)});
  const ws=o.ws;if(ws&&typeof ws==='object')Object.keys(ws).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&ws[k]).sort().slice(-12).forEach(k=>{b.ws[k]=1});
  b.sess=(Array.isArray(o.sess??o.sessions)?(o.sess??o.sessions):[]).map(x=>({s:x.s??x.subjectId,d:num(x.d??x.durationSeconds,86400),at:x.at??(Date.parse(x.dateISO)||0),n:String(x.n??x.note??'').slice(0,60),...(num(x.tt,1e13)?{t:sesTxt(x.t),tt:num(x.tt,1e13)}:{})})).filter(x=>IDS.includes(x.s)&&x.d>0).slice(0,50);
  /* Quiz diario: dq = {'AAAA-MM-DD':'rej'|'win'|'lose'} (últimos 400 días) */
  if(o.dq&&typeof o.dq==='object')Object.keys(o.dq).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&['rej','win','lose'].includes(o.dq[k])).sort().slice(-400).forEach(k=>{b.dq[k]=o.dq[k]});
  /* Calendario de adviento (retirado): adv se conserva porque de ahí salen los sombreros, los fondos y los reductores que ganó cada uno */
  if(o.adv&&typeof o.adv==='object')Object.keys(o.adv).filter(y=>/^\d{4}$/.test(y)).forEach(y=>{const v=o.adv[y]||{},f=a=>[...new Set((Array.isArray(a)?a:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=31))].sort((p,q)=>p-q);b.adv[y]={c:f(v.c),g:f(v.g),k:f(v.k),m:advMClean(v.m),a:advAClean(v.a)}});
  b.tg=tagClean(o.tg);b.tgh=o.tgh===true; /* etiqueta exclusiva (racha.js): texto y si está oculta */
  b.rw=rwClean(o.rw); /* recompensas de racha (racha.js) */
  b.cof=cofClean(o.cof); /* inventario de los cofres del podio (cofres.js) */
  b.tl=tlClean(o.tl); /* a qué hora se estudió (grafica.js) */
  return b;
}
/* Lo que llevas puesto: se sincroniza entre tus dispositivos (gana lo último que elegiste, ver pgPull en backend.js) */
const COS=['hat','bg','eq','hr','hh','color','tg','tgh'],cosSig=()=>JSON.stringify(COS.map(k=>S[k]));
const applyPomo=()=>{POMO[0]=S.pw*60;POMO[1]=S.pb*60};
function load(){let r;try{r=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD))}catch(e){}S=clean(r);applyPomo()}
/* Guardado con límite de frecuencia (throttle): como mucho una escritura cada 3 s.
   Antes era un debounce: tick() llama a save() cada segundo y cada llamada reiniciaba el temporizador de 3 s,
   así que mientras el cronómetro corría NUNCA se escribía nada en localStorage (solo al pausar o cerrar). */
let saveAt=0,saveWarned=false;
function save(now){
  clearTimeout(saveT);
  const go=()=>{saveAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify({...S,run:null}))}catch(e){
    if(!saveWarned){saveWarned=true;toast('No se puede guardar en este navegador (almacenamiento lleno o bloqueado). Tu progreso podría perderse.',6000)}}runPut()};
  if(now)go();else saveT=setTimeout(go,Math.max(0,3000-(Date.now()-saveAt)));
}
/* ---------- Cronómetro en marcha que sobrevive a cierres y recargas ----------
   Si el sistema mata la pestaña (pantalla apagada, PWA en segundo plano) no llega a saltar pagehide y antes se perdía todo el rato
   en segundo plano. Ahora la pestaña que lleva el cronómetro guarda en RUN_KEY qué cronometra y hasta cuándo ha sumado (at).
   Al volver a abrir la app, runRestore() lo retoma y suma el hueco (como si la pestaña hubiera seguido viva, máx. STUDY_TTL).
   closed = la página se cerró o recargó de verdad (pagehide): si vuelve en menos de RUN_REOPEN es una recarga y se sigue;
   si no, se cerró a propósito y queda en pausa con lo que llevaba (como antes). Solo escribe RUN_KEY la pestaña dueña. */
const RUN_KEY=KEY+':run',RUN_REOPEN=30e3;let runClosed=0,runCap=0,gapDev=null,gapToast=false,runHold=0;
function runPut(){
  if(freeze||!S.run||liveM)return;
  try{localStorage.setItem(RUN_KEY,JSON.stringify({run:S.run,dev:LIVE_DEV,at:last,act:liveAct,cur:S.cur,phase:S.phase,rem:S.rem,mode:S.mode,closed:runClosed}))}catch(e){}
}
const runRec=()=>{try{const r=JSON.parse(localStorage.getItem(RUN_KEY)||'null');return r&&typeof r==='object'?r:null}catch(e){return null}};
function runClear(){const r=runRec();if(r&&r.dev!==LIVE_DEV)return;try{localStorage.removeItem(RUN_KEY)}catch(e){}}
/* ¿Otra pestaña viva de este navegador? Se pregunta por BroadcastChannel (las que están en segundo plano también contestan). */
const BC=(()=>{try{return 'BroadcastChannel' in window?new BroadcastChannel('matestudi'):null}catch(e){return null}})();
if(BC)BC.addEventListener('message',e=>{const m=e.data||{};if(m.q==='hi')BC.postMessage({a:1,dev:LIVE_DEV,run:!!(S.run&&!liveM)})});
const bcHello=()=>new Promise(res=>{if(!BC)return res(null);const got=[],h=e=>{const m=e.data||{};if(m.a)got.push(m)};BC.addEventListener('message',h);try{BC.postMessage({q:'hi'})}catch(e){}setTimeout(()=>{BC.removeEventListener('message',h);res(got)},300)});
async function runRestore(){
  const peers=await bcHello();
  if(peers&&peers.some(m=>m.dev===LIVE_DEV))liveNewDev(); /* pestaña duplicada (copia el sessionStorage): necesita su propio identificador */
  const r=runRec();if(!r||!IDS.includes(r.run)||!(+r.at>0))return;
  const now=Date.now();
  if(!r.closed&&(peers?peers.some(m=>m.dev===r.dev):now-r.at<15e3))return; /* lo lleva otra pestaña que sigue abierta */
  try{localStorage.removeItem(RUN_KEY)}catch(e){}
  S.sel=r.run;S.mode=r.mode==='pomo'&&S.pomo?'pomo':'free';S.phase=S.mode==='pomo'&&r.phase===1?1:0;S.cur=num(r.cur,86400);S.curAt=S.cur?Math.min(now,num(r.at,1e13)):0;
  {const L=POMO[S.phase],m=num(r.rem,L);S.rem=m>0?m:L}
  if(r.closed&&now-r.closed>RUN_REOPEN){save(true);return} /* la cerraste a propósito: queda en pausa con lo que llevaba */
  S.run=r.run;last=Math.min(now,+r.at);runCap=last+STUDY_TTL*1000;
  gapDev=DEV_RE.test(String(r.dev))?r.dev:null; /* el hueco va al contador de la pestaña que lo cronometraba: si otro dispositivo ya lo sumó como espejo, no cuenta dos veces */
  gapToast=true;liveAct=Math.max(liveAct,num(r.act,1e15));runRestored={act:num(r.act,1e15),dev:String(r.dev)};
  if(S.nick)runHold=Date.now(); /* con cuenta, antes de sumar el hueco se mira en la nube si mientras tanto otro dispositivo pausó o siguió (live.js) */
  start(true);save(true);
}
const runHolding=()=>{if(!runHold)return false;if(Date.now()-runHold>12e3){runHold=0;return false}return true};
function capStop(){
  runCap=0;stop();toast('El cronómetro llevaba más de '+Math.round(STUDY_TTL/3600)+' h en marcha con la app cerrada: se ha pausado. Si no estabas estudiando, usa «Restar tiempo de hoy».',8000);
  render();sync(true);save(true);liveMark();
}
let freeze=false; // true mientras se cambia de cuenta: evita que el cierre de la página pise los datos
/* persisted = la página se congela pero sigue viva (pantalla apagada, cambio de app): si el cronómetro corre, sigues saliendo como «Estudiando» */
addEventListener('pagehide',e=>{if(freeze)return;if(!e.persisted&&S.run&&!liveM)runClosed=Date.now();save(true);sync(true,true,(e.persisted&&!!S.run)||!!liveM)});
addEventListener('pageshow',e=>{if(e.persisted){runClosed=0;runPut()}});
/* En móvil el navegador suele matar la pestaña sin lanzar pagehide: se guarda también al pasar a segundo plano. */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!freeze)save(true)});
document.addEventListener('visibilitychange',()=>syncListeners());
/* Sin cuenta: si mientras esta pestaña estaba congelada otra retomó el cronómetro, esta deja de contar (ya lo lleva la otra). */
document.addEventListener('visibilitychange',()=>{if(document.hidden||!S.run||liveM||liveOn())return;const r=runRec();if(r&&r.run&&r.dev!==LIVE_DEV&&!r.closed){stop();render();toast('El cronómetro sigue en otra pestaña')}});
/* Varias pestañas: los datos se FUSIONAN (nunca se pisa lo que sumó otra pestaña) y el cronómetro solo se pausa si otra pestaña lo arranca. */
addEventListener('storage',e=>{
  if(e.key===RUN_KEY){ /* sin cuenta, la pestaña que arranca el cronómetro manda (con cuenta lo resuelve el cronómetro en vivo de live.js) */
    let r=null;try{r=JSON.parse(e.newValue||'null')}catch(x){}
    if(r&&r.run&&r.dev!==LIVE_DEV&&!r.closed&&S.run&&!liveM&&!liveOn()){stop();render();toast('El cronómetro sigue en otra pestaña')}
    return}
  if(e.key!==KEY||!e.newValue)return;
  /* La sesión en curso (cur, fase…) es de esta pestaña si cronometra, si hay cuenta (la reparte live.js) o si otra pestaña viva la está cronometrando;
     si no, se adopta la sesión en pausa que ha guardado la otra pestaña. */
  const r=runRec(),own=liveOn()||!!S.run||!!(r&&r.run&&r.dev!==LIVE_DEV&&!r.closed),old=S;
  const k={view:S.view,gv:S.gv,rank:S.rank,rev:S.rev,run:S.run},sk={cur:S.cur,curAt:S.curAt,phase:S.phase,rem:S.rem,mode:S.mode,sel:S.sel};
  load();applyProg(mergeProg(old,S));Object.assign(S,k,own?sk:{});render()});

/* ---------- Tiempo ---------- */
/* Suma s segundos de la asignatura id al día y la hora del instante at, en el contador del dispositivo dev */
function addTimeAt(id,s,at,dev=LIVE_DEV){
  if(!(s>0)||!IDS.includes(id))return;
  const ld=lnow(at),k=dk(ld),e=S.hist[k]||(S.hist[k]={t:0}),before=e[id]||0;
  const dd=e.d||(e.d={}),m=dd[dev]||(dd[dev]={});m[id]=(m[id]||0)+s;
  if(isPre(ld)){const qq=e.dq||(e.dq={}),n=qq[dev]||(qq[dev]={});n[id]=(n[id]||0)+s}
  deriveDay(e);S.tot[id]=(S.tot[id]||0)+(e[id]||0)-before;
  tlAdd(at,s,dev);
  const w=wkRec(dk(wkStart(ld)),true),wd=w.d||(w.d={}),x=wd[dev]||(wd[dev]=W0()),hr=new Date(at).getHours(),kk=S.mode==='pomo'?'p':'f';
  x.h[hr]+=s;x[kk]+=s;w.h[hr]+=s;w[kk]+=s;
}
/* Suma el tramo [from, to) repartido por horas: un hueco largo (pantalla apagada) que cruza las 4:00 va a cada día que le toca */
function credit(id,from,to,dev){
  const tot=Math.round((to-from)/1000);if(tot<=0)return;
  let t=from,done=0;
  while(t<to&&done<tot){const nx=new Date(t);nx.setMinutes(60,0,0);const end=Math.min(to,nx.getTime()),s=Math.round((end-from)/1000)-done;if(s>0){addTimeAt(id,s,t,dev);done+=s}t=end}
}
function tick(){
  if(liveHold||runHolding())return; /* volviendo de segundo plano o reabriendo: primero se mira si otro dispositivo pausó (live.js) */
  let now=Date.now(),cap=false;
  if(runCap&&now>=runCap){now=runCap;cap=true} /* cronómetro retomado tras cerrar la app: como mucho STUDY_TTL */
  let d=Math.floor((now-last)/1000);
  if(d<1||!S.run){if(cap&&S.run)capStop();return}
  if(liveGapWait(d))return;
  const t0=last,gap=d,dev=gapDev||LIVE_DEV;last+=d*1000;gapDev=null;
  if(liveM){gapToast=false;return liveTick()} /* espejo de otro dispositivo */
  if(S.mode==='free'){S.cur+=d;S.curAt=last;credit(S.run,t0,last,dev)}
  else{
    /* Pomodoro: los segundos se reparten por fases. Si el navegador retrasó el tick (pestaña en segundo plano),
       solo cuenta como estudio lo que cabe en el Pomodoro; el resto pasa al descanso en vez de sumarse como estudio. */
    let rang=false,t=t0;
    while(d>0&&S.run){
      const u=Math.min(d,Math.max(S.rem,1));d-=u;S.rem-=u;
      if(S.phase===0){S.cur+=u;S.curAt=t+u*1000;credit(S.run,t,t+u*1000,dev)}
      t+=u*1000;
      if(S.rem<=0){
        if(!rang){rang=true;bell(S.phase===0?'work':'rest')}
        if(S.phase===0){endSession('Pomodoro');S.phase=1;S.rem=POMO[1];toast('Pomodoro completado. Descansa '+S.pb+' minutos.');liveMark()}
        else{S.phase=0;S.rem=POMO[0];stop();toast('Descanso terminado.');render();liveMark()}
      }
    }
  }
  if(gapToast&&gap>=60)toast('Cronómetro recuperado: se han sumado '+hm(gap)+' de cuando la app estaba cerrada',6000);
  gapToast=false;
  if(cap&&S.run)return capStop();
  runCap=0;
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
function start(keep){if(!loop){if(!keep)last=Date.now();loop=setInterval(tick,300)}runFx()}
function stop(){clearInterval(loop);loop=null;const own=!!S.run&&!liveM;S.run=null;liveM=null;runCap=0;gapDev=null;runHold=0;if(own)runClear();runFx()}
function toggle(){
  if(S.run){stop();toast('Pausado')}
  else{appOpenTime=Date.now();load2();S.run=S.sel;runClosed=0;audioCtx();start()}
  render();sync(true);save(true);liveMark();
}
/* Fusión del Quiz Diario: una respuesta (win/lose) gana a un rechazo; si hay dos respuestas distintas gana el acierto (siempre la misma, en cualquier orden: si no, cada dispositivo se quedaba con la suya). */
const qzMerge=(a,b)=>{const r={};[a,b].forEach(o=>Object.keys(o||{}).forEach(k=>{const v=o[k],c=r[k];if(!c||(c==='rej'&&v!=='rej')||v==='win')r[k]=v}));return r};
/* Al empezar se junta lo que haya guardado otra pestaña (fusión: nunca se pisa lo que ya hay en memoria) */
function load2(){try{const r=JSON.parse(localStorage.getItem(KEY));if(r)applyProg(mergeProg(S,clean(r)))}catch(e){}}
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
/* Reductores ganados en el calendario de adviento (retirado): S.adv[año].a = {día:'' (guardado) | 'AAAA-MM-DD' (activado ese día)} · S.adv[año].m = {'AAAA-MM-DD':minutos} */
const advMClean=m=>{const r={};if(m&&typeof m==='object')Object.keys(m).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{const n=Math.round(Number(m[k]));if(n>0)r[k]=Math.min(60,n)});return r};
const advAClean=a=>{const r={};if(a&&typeof a==='object')Object.keys(a).forEach(d=>{const n=+d;if(Number.isInteger(n)&&n>=1&&n<=31)r[n]=/^\d{4}-\d{2}-\d{2}$/.test(a[d])?a[d]:''});return r};
/* Segundos que hacen falta el día k: 1 h ± 5 min del Quiz Diario − los reductores activados (nunca menos de 10 min).
   Un reductor de 60 min quita la hora entera: ese día la racha se completa sola, aunque no se estudie nada. */
const qual=k=>qualCtx(k,redCtx());
function streakCur(){
  const c=redCtx();let n=0;const d=lnow();let k=dk(d);if(day(k)<qualCtx(k,c)){d.setDate(d.getDate()-1);k=dk(d)}
  const end=k;while(day(k)>=qualCtx(k,c)){n++;d.setDate(d.getDate()-1);k=dk(d)}
  return{n,end:n?end:''};
}
function streakBest(cur){
  const c=redCtx();let best=0,run=0,prev=null;
  [...new Set([...Object.keys(S.hist),...c.full])].filter(k=>day(k)>=qualCtx(k,c)).sort().forEach(k=>{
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
   La meta de cada día sale de lo que ha estudiado la comunidad (igual en todos los dispositivos y fija durante el día):
   - base = la mediana de los 7 días anteriores: uno o dos días muy altos (o muy bajos) no la disparan;
   - se pide CG_PUSH de la base (90 %), para apretar un poco sin romper la racha en cuanto aflojáis;
   - cada día seguido sin llegar la rebaja un CG_EASE (10 %), hasta 3 días;
   - siempre entre CG_MIN y CG_MAX horas.
   Los días anteriores a CG_DYN conservan la meta antigua (salía de la fecha). El día cuenta si la suma de todos llega a la meta;
   los días seguidos forman la racha comunitaria (fuego azul). Cada perfil publica dl = minutos de sus últimos días ("AAAA-MM-DD:min"). */
const CG_MIN=8,CG_MAX=24,CG_PUSH=.9,CG_EASE=.1,CG_DYN='2026-12-25',CG_LOOK=45;
function cgHash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0}
const cgOld=k=>16+cgHash('mates-'+k)%10; /* meta antigua, en horas */
function dayLogArr(){const o=[],d=lnow();for(let i=0;i<CG_LOOK;i++){const k=dk(d),t=day(k);if(t>0)o.push(k+':'+Math.min(1440,Math.floor(t/60)));d.setDate(d.getDate()-1)}return o}
const dlCache=new WeakMap();
function parseDl(a){
  if(!Array.isArray(a))return {};
  let o=dlCache.get(a);if(o)return o;
  o={};a.slice(0,CG_LOOK+5).forEach(x=>{const p=String(x).split(':');if(/^\d{4}-\d{2}-\d{2}$/.test(p[0]))o[p[0]]=num(p[1],1440)});
  dlCache.set(a,o);return o;
}
/* Meta (horas) y días seguidos sin llegar antes de cada día, del más antiguo a hoy. secOf(día) = segundos de toda la comunidad. */
function cgPlan(secOf){
  const keys=[],d0=lnow();d0.setDate(d0.getDate()-CG_LOOK);
  for(let i=0;i<=CG_LOOK;i++){keys.push(dk(d0));d0.setDate(d0.getDate()+1)}
  const tot=keys.map(secOf),goal={},miss={};
  let n=0;
  keys.forEach((k,i)=>{
    let g;
    if(k<CG_DYN)g=cgOld(k);
    else{const p=tot.slice(Math.max(0,i-7),i).sort((a,b)=>a-b),h=p.length?(p[(p.length-1)>>1]+p[p.length>>1])/7200:0;
      g=Math.min(CG_MAX,Math.max(CG_MIN,Math.round(h*CG_PUSH*(1-CG_EASE*Math.min(n,3)))))}
    goal[k]=g;miss[k]=n;n=tot[i]>=g*3600?0:n+1;
  });
  return {goal,miss};
}
function commStats(ms){
  const k0=dk(),secs={},secOf=k=>secs[k]!=null?secs[k]:(secs[k]=ms.reduce((a,m)=>a+(k===k0?m.daily:((m.dl||{})[k]||0)*60),0)),P=cgPlan(secOf),ok=k=>secOf(k)>=P.goal[k]*3600;
  const today=secOf(k0),done=ok(k0);
  let n=0;const d=lnow();if(!done)d.setDate(d.getDate()-1);
  while(n<CG_LOOK&&ok(dk(d))){n++;d.setDate(d.getDate()-1)}
  return{today,done,n,secOf,ok,goal:P.goal[k0],miss:P.miss[k0]};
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
const gsOut=(st,sk,bs)=>{
  st=st||stats();sk=sk||streakCur();if(bs==null)bs=streakBest(sk.n);
  const dl=dayLogArr(),tl=noTl?null:tlOut();
  // gorro/fondo/etiqueta NO dependen del grupo: se calculan una sola vez (antes se repetían por grupo)
  const h=hatOf(),k0=bgOf(),x=tagPub();
  return Object.fromEntries(userGroups().map((g,i)=>[g,{...(i||!tl?{}:{tl}),t:st.total,d:st.today,w:st.week,s:sk.n,e:sk.end,b:bs,q:S.eq==null?-1:S.eq,h,k:k0,x,dl}]));
};
