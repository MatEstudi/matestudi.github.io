/* ---------- Supabase (comunidad) ----------
   - Presencia (quién está online / estudiando): Supabase Realtime Presence, abierto mientras la app está visible (o el cronómetro corre).
   - Perfiles, progreso: tablas Postgres (profiles, progress) con RLS. */
let sb=null,fb={ok:false,uid:'',users:{},pres:{},presReady:false,acct:false,token:''},
  lastProfAt=0,lastProfSig='',lastPrSig='',off=0,ringPrev=0,presCh=null,hideT=null,usersAt=0,usersBusy=false,noGs=false,noTl=false;
async function initFb(){
  try{
    if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_ANON_KEY)throw new Error('Falta la librería de Supabase o config.js');
    sb=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
    sb.auth.onAuthStateChange((_ev,ses)=>{fb.token=ses?.access_token||'';if(ses?.user){fb.uid=ses.user.id;fb.acct=!ses.user.is_anonymous}});
    let{data:{session}}=await sb.auth.getSession();
    if(session){const{error:ue}=await sb.auth.getUser();if(ue&&[401,403,404].includes(ue.status)){await sb.auth.signOut();session=null}} /* cuenta borrada desde admin */
    if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
    fb.uid=session.user.id;fb.token=session.access_token;fb.acct=!session.user.is_anonymous;fb.ok=true;
    if(!fb.acct)runHold=0;
    if(fb.acct){await syncProgress(true);render();if(S.nick)await checkNick()}
    syncListeners();liveInit();
  }catch(e){fb.ok=false;runHold=0;console.warn('Modo local:',e)}
}
/* Nombres únicos: nicks(key = nombre en minúsculas sin acentos ni espacios). Un nombre sin tocar durante 30 días queda libre. */
async function claimNick(n){
  const key=nickKey(n);
  const{data:cur,error:se}=await sb.from('nicks').select('uid,ts').eq('key',key).maybeSingle();
  if(se)return 'error';
  const iso=new Date().toISOString();
  if(cur){
    const age=Date.now()-(Date.parse(cur.ts)||0);
    if(cur.uid!==fb.uid&&age<30*864e5)return 'taken';
    if(cur.uid===fb.uid&&age<7*864e5)return 'ok';
    const{error}=await sb.from('nicks').update({uid:fb.uid,nick:n,ts:iso}).eq('key',key);
    if(error)return error.code==='23505'?'taken':'error';
    return 'ok';
  }
  const{error}=await sb.from('nicks').insert({key,uid:fb.uid,nick:n,ts:iso});
  if(error)return error.code==='23505'?'taken':'error';
  return 'ok';
}
function releaseNick(old,keep){
  if(!fb.ok||!old)return;const k=nickKey(old);
  if(!/^[a-z0-9]{3,20}$/.test(k)||(keep&&nickKey(keep)===k))return;
  sb.from('nicks').delete().eq('key',k).eq('uid',fb.uid).then(()=>{});
}
async function updateProfileNick(nick){
  if(!fb.ok||!fb.uid)return false;
  const{error}=await sb.from('profiles').update({nickname:nick}).eq('id',fb.uid);
  if(error)throw error;
  return true;
}
async function checkNick(){
  let bad=nickErr(S.nick);
  if(!bad&&await claimNick(S.nick)==='taken')bad='uso';
  if(!bad)return;
  nickLost=true;S.nick='';save(true);lastPrSig='';lastProfSig='';
  sb.from('profiles').update({nickname:''}).eq('id',fb.uid).then(()=>{});
  render();toast('Tu nombre no es válido o ya está en uso. Elige otro.');settings();
}
/* Perfiles de la comunidad: se leen con la pestaña Comunidad abierta (máx. 1 vez cada 40 s) y solo los activos en 30 días. */
async function fetchUsers(){
  if(!fb.ok||usersBusy)return;usersBusy=true;
  try{
    const cut=new Date(Date.now()-30*864e5).toISOString();
    const{data,error}=await sb.from('profiles').select('*').gt('updated_at',cut);
    if(error)throw error;
    const n={};
    (data||[]).forEach(r=>{
      n[r.id]={nickname:r.nickname,avatarColor:r.avatar_color,totalSeconds:r.total_seconds,todaySeconds:r.today_seconds,todayDateKey:r.today_date_key,
        weeklySeconds:r.weekly_seconds,weekStartKey:r.week_start_key,streak:r.streak,streakEnd:r.streak_end,bestStreak:r.best_streak,ww:r.ww,gs:r.gs,
        online:false,active:null,since:0,lastSeen:Date.parse(r.last_seen)||0,updatedAt:Date.parse(r.updated_at)||0};
    });
    fb.users=n;
    if(S.view==='group')softRender();
  }catch(e){console.warn('Perfiles:',e.message||e)}
  finally{usersBusy=false}
}
/* Presencia en tiempo real */
function openPres(){
  clearTimeout(hideT);hideT=null;
  if(presCh||!fb.ok)return;
  const ch=presCh=sb.channel('mathstudy:presence',{config:{presence:{key:fb.uid}}});
  ch.on('presence',{event:'sync'},()=>{
    if(presCh!==ch)return;
    const st=ch.presenceState(),m={};
    Object.entries(st).forEach(([uid,metas])=>{const p=metas&&metas[metas.length-1];
      if(p&&p.nickname)m[uid]={online:true,nickname:p.nickname,avatarColor:p.avatarColor,active:p.active||null,since:+p.since||0,lastSeen:Date.now()}});
    fb.pres=m;fb.presReady=true;
    if(S.view==='group')softRender();
  }).subscribe(s=>{if(s==='SUBSCRIBED'&&presCh===ch){lastPrSig='';trackPres()}});
}
function closePres(){
  if(!presCh)return;const c=presCh;presCh=null;fb.pres={};fb.presReady=false;lastPrSig='';
  try{Promise.resolve(sb.removeChannel(c)).catch(()=>{})}catch(e){}
}
function trackPres(){
  if(!presCh||!S.nick||!fb.acct)return;
  const a=liveActive(),sig=JSON.stringify([S.nick,S.color,a]);
  if(sig===lastPrSig)return;lastPrSig=sig;
  presCh.track({nickname:S.nick,avatarColor:S.color,active:a,since:S.run?Date.now()-S.cur*1000:null}).catch(()=>{});
}
/* Qué escuchar según la pantalla (se llama en cada render) */
function syncListeners(){
  if(!fb.ok)return;
  const vis=!document.hidden,g=S.view==='group'&&vis;
  if(vis||S.run){clearTimeout(hideT);hideT=null;openPres()}
  else if(!hideT)hideT=setTimeout(()=>{hideT=null;if(document.hidden&&!S.run){closePres();sync(true,true)}},8000);
  if(g&&Date.now()-usersAt>40000){usersAt=Date.now();fetchUsers()}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&fb.ok&&fb.acct&&S.nick)sync(true)});
/* Para cerrar la pestaña: fetch con keepalive sigue vivo aunque la página se descargue */
function keepalivePatch(table,col,val,body){
  if(!fb.ok||!fb.token||!val)return;
  try{fetch(`${window.SUPABASE_URL}/rest/v1/${table}?${col}=eq.${encodeURIComponent(val)}`,{method:'PATCH',keepalive:true,
    headers:{apikey:window.SUPABASE_ANON_KEY,Authorization:'Bearer '+fb.token,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(body)})}catch(e){}
}
/* Escrituras mínimas: el perfil solo se escribe al pausar, al cerrar, o cada 5 min mientras estudias; y nunca si no ha cambiado. */
/* El progreso se sube aunque te hayas quedado sin nombre (antes, sin nombre no se guardaba nada en la nube); el perfil y la presencia, solo con nombre. */
function sync(force,final,stay){
  if(!fb.ok||!fb.acct)return;
  if(final&&freeze)return;
  if(S.nick)trackPres();
  if(final){
    syncProgress(false,true);
    if(!S.nick)return;
    const p=profRow(true,stay);
    if(p.sig!==lastProfSig){
      /* Al cerrar no da tiempo a juntar con la nube: los totales solo se publican si la última fusión es reciente.
         Si no, solo se publica que te vas (en línea / estudiando) y los totales los pone la próxima sincronización. */
      const fresh=!pgBad&&pgOkAt>0&&p.now-pgOkAt<36e4;
      if(fresh){lastProfSig=p.sig;lastProfAt=p.now}
      keepalivePatch('profiles','id',fb.uid,fresh?p.row:presRow(p.row));
    }
    return;
  }
  /* El perfil se publica DESPUÉS de juntar el progreso con la nube: si no, un dispositivo que vuelve de segundo plano
     con datos viejos publicaría menos tiempo del que llevas y bajarías en el ranking hasta la siguiente escritura.
     Si la fusión falla (sin conexión…), solo se publica la presencia. */
  Promise.resolve(syncProgress(force)).then(ok=>{if(S.nick)profPut(force,ok===false)});
}
const presRow=r=>({online:r.online,active:r.active,since:r.since,last_seen:r.last_seen});
function profRow(final,stay){
  const now=Date.now(),iso=new Date(now).toISOString(),st=stats(),a=liveActive(),sk=streakCur(),bs=streakBest(sk.n);
  let ww=[];try{ww=wkSnaps()}catch(e){}
  const gs=gsOut();
  const online=stay||(!final&&!(document.hidden&&!S.run));
  const row={nickname:S.nick,avatar_color:S.color,total_seconds:st.total,today_seconds:num(st.today,86400),today_date_key:st.todayKey,
    weekly_seconds:num(st.week,604800),week_start_key:st.weekKey,streak:num(sk.n,36500),streak_end:sk.end,best_streak:num(bs,36500),ww,crs:S.crs,...(noGs?{}:{gs}),
    online,active:online?a:null,since:online&&a?new Date(now-S.cur*1000).toISOString():null,last_seen:iso,updated_at:iso};
  const sig=JSON.stringify([S.nick,S.color,online,a,Math.floor(st.total/60),Math.floor(st.today/60),Math.floor(st.week/60),sk.n,sk.end,bs,ww.map(w=>[w.k,Math.floor(w.t/60)]),Object.entries(gs).map(([g,x])=>[g,Math.floor(x.t/60),Math.floor(x.d/60),Math.floor(x.w/60),x.s,x.q,x.h,x.k,x.x,x.dl[0]])]);
  return {row,sig,now};
}
function profPut(force,lite){
  if(!fb.ok||!fb.acct||!S.nick||freeze)return;
  const{row,sig,now}=profRow(false);
  if(sig===lastProfSig)return;
  if(lite){sb.from('profiles').update(presRow(row)).eq('id',fb.uid).then(()=>{},()=>{});return}
  const due=lastProfAt===0||force||!S.run||now-lastProfAt>=300000;
  if(!due)return;
  lastProfAt=now;lastProfSig=sig;
  /* Si aún no has ejecutado supabase/schema_v4.sql (columna dl), reintenta sin ella para no romper el perfil. */
  const put=()=>{if(noGs)delete row.gs;return sb.from('profiles').upsert({id:fb.uid,...row},{onConflict:'id'}).then(({error})=>{
    if(error){if(!noGs&&/\bgs\b/.test(error.message||'')){noGs=true;return put()}
      /* si la base de datos rechaza el registro por horas (límite de tamaño…), el perfil se publica sin él */
      if(!noTl&&row.gs&&/^(22|23|54)/.test(error.code||'')){noTl=true;Object.values(row.gs).forEach(x=>delete x.tl);return put()}console.warn('Perfil:',error.message)}})};
  put();
}
/* ---------- Cuentas: nombre de usuario (único) + contraseña ----------
   Supabase Auth con un correo interno <nombre>@mathstudy.app (nunca se envía nada a esa dirección; "Confirm email" debe estar desactivado).
   El progreso se guarda en la tabla progress y al entrar se restaura. */
const MAIL='@mathstudy.app',loginEmail=n=>nickKey(n)+MAIL;
function authMsg(e,ctx){
  const msg=String((e&&(e.message||e.error_description))||'').toLowerCase(),c=(e&&e.code)||'';
  if(c==='nick-taken'||msg.includes('already registered')||msg.includes('already been registered')||c==='user_already_exists')return 'Ese nombre ya está en uso. Elige otro.';
  if(c==='nick-error')return 'No se pudo comprobar el nombre. ¿Ejecutaste el SQL de supabase/schema.sql (y schema_v2.sql)?';
  if(c==='weak_password'||(msg.includes('password')&&(msg.includes('weak')||msg.includes('short')||msg.includes('at least'))))return 'La contraseña es demasiado débil (mínimo 6 caracteres).';
  if(c==='invalid_credentials'||msg.includes('invalid login credentials'))return ctx==='pw'?'La contraseña actual no es correcta.':'Nombre o contraseña incorrectos.';
  if(c==='over_request_rate_limit'||c==='over_email_send_rate_limit'||msg.includes('rate limit')||(e&&e.status===429))return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
  if(msg.includes('signups not allowed')||msg.includes('signup is disabled')||msg.includes('email signups are disabled'))return 'El registro con email está desactivado en Supabase (Authentication › Sign In / Providers › Email).';
  if(msg.includes('failed to fetch')||msg.includes('network'))return 'Sin conexión. Inténtalo de nuevo.';
  return 'No se pudo completar la operación'+(msg?' ('+msg+')':'')+'.';
}
/* Fusión segura del progreso (ver «contadores por dispositivo» en core.js).
   - Días y semanas con contadores en los dos lados: máximo de cada (dispositivo, asignatura). Cada contador solo lo hace crecer su dispositivo,
     así que no se pierde nada aunque dos dispositivos hayan estudiado sin sincronizarse, y «Restar» solo quita lo restado.
   - Un lado con contadores y el otro con datos del formato antiguo (otra pestaña con la versión anterior, o la nube antes de actualizar):
     lo que el lado antiguo tenga de más que los contadores pasa a la base (b), sin contar dos veces lo que ya está en los contadores.
   - Ninguno con contadores (todo antiguo): como antes (máximo, o el lado con el sello de «Restar» más nuevo). */
const cpy=o=>o==null?o:JSON.parse(JSON.stringify(o));
const maxMap=(x,y)=>{const r={};[x,y].forEach(m=>{if(m)for(const i in m)if(m[i]>(r[i]||0))r[i]=m[i]});return r};
const maxDev=(x,y)=>{const r={};[x,y].forEach(m=>{if(m)for(const k in m)r[k]=maxMap(r[k],m[k])});return r};
function mergeDay(x,y){
  if(!x||!y)return cpy(x||y);
  const cx=hasCnt(x),cy=hasCnt(y),e={};
  if(cx&&cy){e.b=maxMap(x.b,y.b);e.bq=maxMap(x.bq,y.bq);e.d=maxDev(x.d,y.d);e.dq=maxDev(x.dq,y.dq);e.r=maxDev(x.r,y.r)}
  else if(cx||cy){
    const C=cx?x:y,L=cx?y:x;e.d=cpy(C.d)||{};e.dq=cpy(C.dq)||{};e.r=cpy(C.r)||{};e.b={};e.bq={};
    IDS.forEach(i=>{
      const v=Math.max((C.b&&C.b[i])||0,((L.b&&L.b[i])||0)-sumDev(C.d,i)+sumDev(C.r,i));if(v>0)e.b[i]=v;
      const q=Math.max((C.bq&&C.bq[i])||0,((L.bq&&L.bq[i])||0)-sumDev(C.dq,i));if(q>0)e.bq[i]=q});
  }
  else{const xa=x.ba||0,ya=y.ba||0;
    if(xa!==ya){const w=xa>ya?x:y;e.b={...w.b};e.bq={...w.bq}}
    else{e.b=maxMap(x.b,y.b);e.bq=maxMap(x.bq,y.bq)}}
  const a=Math.max(x.ba||0,y.ba||0);if(a)e.ba=a;
  return deriveDay(e);
}
const wkCnt=w=>!!(w&&w.d&&Object.keys(w.d).length);
const wkMax=(p,q)=>{if(!p||!q)return cpy(p||q)||W0();return{h:p.h.map((v,i)=>Math.max(v,q.h[i]||0)),f:Math.max(p.f,q.f),p:Math.max(p.p,q.p)}};
const wkTot=w=>({h:[...w.h],f:w.f,p:w.p});
function mergeWk(x,y){
  if(!x||!y)return cpy(x||y);
  const cx=wkCnt(x),cy=wkCnt(y),w={};
  if(cx&&cy){if(x.b||y.b)w.b=wkMax(x.b,y.b);w.d={};new Set([...Object.keys(x.d),...Object.keys(y.d)]).forEach(k=>{w.d[k]=wkMax(x.d[k],y.d[k])})}
  else if(cx||cy){
    const C=cx?x:y,L=cx?y:x,s=W0();Object.values(C.d).forEach(o=>{o.h.forEach((v,i)=>s.h[i]+=v);s.f+=o.f;s.p+=o.p});
    w.b=wkMax(C.b||W0(),{h:L.h.map((v,i)=>Math.max(0,v-s.h[i])),f:Math.max(0,L.f-s.f),p:Math.max(0,L.p-s.p)});w.d=cpy(C.d);
  }
  else w.b=wkMax(x.b||wkTot(x),y.b||wkTot(y)); /* antes se quedaba una semana entera y se tiraba la del otro dispositivo */
  const lx=x.l,ly=y.l;w.l=lx&&(!ly||lx.d>=ly.d)?{...lx}:ly?{...ly}:null;
  return deriveWk(w);
}
/* Los contadores de días y semanas viejos se compactan en la base (ya no van a cambiar): así los datos no crecen sin límite */
const FOLD_DAYS=35,FOLD_WEEKS=14;
function foldOld(r){
  const d=lnow();d.setDate(d.getDate()-FOLD_DAYS);const dc=dk(d);
  Object.keys(r.hist).forEach(k=>{const e=r.hist[k];if(k<dc&&hasCnt(e)){const n={b:numMap(e),bq:numMap(e.q||{})};if(e.ba)n.ba=e.ba;r.hist[k]=deriveDay(n)}});
  const w0=wkStart();w0.setDate(w0.getDate()-FOLD_WEEKS);const wc=dk(w0);
  Object.keys(r.wk).forEach(k=>{const w=r.wk[k];if(k<wc&&wkCnt(w))r.wk[k]=deriveWk({b:wkTot(w),l:w.l||null})});
}
function mergeProg(a,b){
  const r={tb:maxMap(a.tb,b.tb),hist:{},wk:{},ws:{}},ha=a.hist||{},hb=b.hist||{};
  new Set([...Object.keys(ha),...Object.keys(hb)]).forEach(k=>{const e=mergeDay(ha[k],hb[k]);if(e&&(e.t||e.ba||hasCnt(e)))r.hist[k]=e});
  const wa=a.wk||{},wb=b.wk||{};
  new Set([...Object.keys(wa),...Object.keys(wb)]).forEach(k=>{const w=mergeWk(wa[k],wb[k]);if(w)r.wk[k]=w});
  Object.keys(r.wk).sort().slice(0,-12).forEach(k=>delete r.wk[k]);
  foldOld(r);
  r.ws={...(a.ws||{}),...(b.ws||{})};Object.keys(r.ws).sort().slice(0,-12).forEach(k=>delete r.ws[k]);
  r.dq=qzMerge(a.dq,b.dq);r.adv=advMerge(a.adv,b.adv);r.cof=cofMerge(a.cof,b.cof);r.rw=rwMerge(a.rw,b.rw);r.tl=tlMerge(a.tl,b.tl);
  const seen=new Set();
  r.sess=[...(a.sess||[]),...(b.sess||[])].filter(x=>{const q=x.at+'|'+x.s+'|'+x.d;if(seen.has(q))return false;seen.add(q);return true}).sort((p,q)=>q.at-p.at).slice(0,50);
  recalcTot(r);
  return r;
}
/* Progreso en la nube: como mucho una escritura cada 5 min mientras estudias, y al instante al pausar, terminar o cambiar ajustes.
   - Cada escritura es «leer, fusionar y escribir solo si nadie ha escrito entre medias» (columna ver, supabase/schema.sql sección 14):
     si otro dispositivo escribió justo a la vez, se vuelve a leer y a fusionar, en vez de pisar lo suyo.
   - Al cerrar la app no da tiempo a eso: se deja una copia de lo último (stash) con progress_stash, que NO sustituye a los datos;
     se junta con ellos en la siguiente sincronización de cualquier dispositivo. Antes se sobrescribían los datos de la nube a ciegas. */
let pgQ=Promise.resolve(),lastPg='',lastPgAt=0,pgOld=false,pgOkAt=0,pgBad=false,nickLost=false,lastStash='';
const progObj=()=>({cosAt:S.cosAt,tg:S.tg,tgh:S.tgh,fmt:2,tb:S.tb,tot:S.tot,hist:S.hist,sess:S.sess,wk:S.wk,ws:S.ws,goalD:S.goalD,goalW:S.goalW,nick:S.nick,color:S.color,subs:S.subs,crs:S.crs,pomo:S.pomo,eq:S.eq,hr:S.hr,hh:S.hh,pw:S.pw,pb:S.pb,hat:S.hat,bg:S.bg,dq:S.dq,adv:S.adv,cof:S.cof,rw:S.rw,tl:S.tl});
/* Lo que cambia de un día para otro (los últimos n días y semanas): cabe en una petición keepalive aunque tengas años de historial */
function stashObj(n){
  const pick=(o,m)=>{const r={};Object.keys(o||{}).sort().slice(-m).forEach(k=>{r[k]=o[k]});return r};
  return {fmt:2,hist:pick(S.hist,n),wk:pick(S.wk,2),sess:S.sess.slice(0,15),ws:S.ws,dq:pick(S.dq,30),adv:S.adv,cof:S.cof,rw:S.rw,tl:pick(S.tl,n)};
}
const syncProgress=(force,keepalive)=>{
  if(keepalive)return stashProg();
  return pgQ=pgQ.then(()=>pushProg(force));
};
function stashProg(){
  if(!fb.ok||!fb.acct||!fb.token||pgOld||freeze)return;
  if(JSON.stringify(progObj())===lastPg)return; /* nada nuevo desde la última escritura */
  let js='';
  for(const n of [21,7,2]){js=JSON.stringify({p_dev:LIVE_DEV,p_data:stashObj(n)});if(js.length<=40000)break} // keepalive admite ~64 KB en total
  if(js.length>40000||js===lastStash)return;
  lastStash=js;
  try{fetch(`${window.SUPABASE_URL}/rest/v1/rpc/progress_stash`,{method:'POST',keepalive:true,
    headers:{apikey:window.SUPABASE_ANON_KEY,Authorization:'Bearer '+fb.token,'Content-Type':'application/json',Prefer:'return=minimal'},body:js})}catch(e){}
}
const pgMissing=e=>!!e&&(e.code==='42703'||e.code==='PGRST204'||/\b(ver|stash)\b/.test(e.message||''));
/* Junta en S lo que hay en la nube (y las copias de cierre de cada dispositivo) */
function pgPull(row){
  const cr=Math.max(0,Math.floor(Number(row.rev))||0);
  if(cr>(S.rev||0)){ /* ajuste manual desde Supabase (rev + 1): la nube manda, se sustituye lo local (y se descartan las copias de cierre) */
    const c=clean(row.data,true),ws={...S.ws,...c.ws};applyProg(c);S.ws=ws;S.rev=cr;stop();render();return}
  const c=clean(row.data);let m=mergeProg(S,c);
  if(row.stash&&typeof row.stash==='object')Object.values(row.stash).slice(0,50).forEach(x=>{if(x&&typeof x==='object')m=mergeProg(m,clean(x))});
  applyProg(m);
  /* lo que llevas puesto: si en otro dispositivo lo cambiaste después, se copia aquí */
  if((c.cosAt||0)>(S.cosAt||0)){const s0=cosSig();COS.forEach(k=>{S[k]=c[k]});S.cosAt=c.cosAt;if(cosSig()!==s0)render()}
  if(!S.nick&&!nickLost&&c.nick){S.nick=c.nick;S.color=c.color;S.bg=c.bg;S.subs=c.subs;S.crs=c.crs;S.goalD=c.goalD;S.goalW=c.goalW}
}
async function pushProg(force){
  if(!fb.ok||!fb.acct)return true;
  const now=Date.now();
  if(!force&&now-lastPgAt<3e5)return true;
  if(!force&&JSON.stringify(progObj())===lastPg)return true;
  lastPgAt=now;
  try{
    for(let i=0;i<5;i++){
      if(i)await new Promise(r=>setTimeout(r,150*i+Math.random()*200));
      let row=null,se=null;
      if(!pgOld){({data:row,error:se}=await sb.from('progress').select('data,rev,ver,stash').eq('uid',fb.uid).maybeSingle());
        if(pgMissing(se)){pgOld=true;se=null;console.warn('Progreso: falta la sección 14 de supabase/schema.sql (columnas ver y stash). Se guarda sin protección contra escrituras simultáneas.')}}
      if(pgOld)({data:row,error:se}=await sb.from('progress').select('data,rev').eq('uid',fb.uid).maybeSingle());
      if(se)throw se;
      fb.pulled=true;
      if(row&&row.data)pgPull(row);
      const o=progObj(),js=JSON.stringify(o),stashed=!!(row&&row.stash&&Object.keys(row.stash).length);
      if(row&&js===lastPg&&!stashed){pgOkAt=Date.now();pgBad=false;save(true);return true}
      const iso=new Date().toISOString();
      if(pgOld){const{error}=await sb.from('progress').upsert({uid:fb.uid,data:o,updated_at:iso},{onConflict:'uid'});if(error)throw error}
      else if(!row){const{error}=await sb.from('progress').insert({uid:fb.uid,data:o,updated_at:iso});
        if(error){if(error.code==='23505')continue;throw error}} /* otro dispositivo la creó a la vez: se vuelve a leer */
      else{const{data:up,error}=await sb.from('progress').update({data:o,stash:{},updated_at:iso}).eq('uid',fb.uid).eq('ver',row.ver).select('ver');
        if(error)throw error;
        if(!up||!up.length)continue} /* alguien escribió entre la lectura y la escritura: se vuelve a leer y fusionar */
      lastPg=js;pgOkAt=Date.now();pgBad=false;save(true);return true;
    }
    throw new Error('demasiadas escrituras simultáneas, se reintentará');
  }catch(e){pgBad=true;console.warn('Progreso:',e.message||e);return false}
}
function authDlg(mode,keep){
  const d=$('#dlg'),reg=mode==='reg';
  d.onclick=null;
  d.innerHTML=`<h2 style="margin-top:0">${reg?'Crear cuenta':'Entrar a tu cuenta'}</h2>
  <div class="seg" style="margin:0"><button type="button" id="t-log" class="${reg?'':'on'}">Entrar</button><button type="button" id="t-reg" class="${reg?'on':''}">Crear cuenta</button></div>
  <label for="an">Nombre de usuario</label><input type="text" id="an" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(keep??(reg?S.nick:''))}" placeholder="Tu nombre">
  <label for="ap">Contraseña</label><input type="password" id="ap" autocomplete="${reg?'new-password':'current-password'}" placeholder="${reg?'Mínimo 6 caracteres':'Tu contraseña'}">
  ${reg?`<label for="ap2">Repite la contraseña</label><input type="password" id="ap2" autocomplete="new-password">`:''}
  <small id="aerr" style="display:block;color:#ef4444;margin-top:8px;min-height:1.4em"></small>
  <small style="display:block;color:var(--mut);margin-top:2px">${reg
    ?'Será tu nombre en el ranking. 3–20 caracteres (letras, números y espacios), único y no se podrá cambiar después. El progreso de este dispositivo pasará a tu cuenta.'
    :'Al entrar, el progreso de este dispositivo se sustituye por el de tu cuenta.'}</small>
  <div class="acts"><button class="mini" id="aok">${reg?'Crear cuenta':'Entrar'}</button><button class="ghost" id="ab">Volver</button></div>`;
  d.open||d.showModal();
  d.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#aok').click()}};
  $('#an').oninput=e=>{const v=e.target.value.replace(new RegExp('[^'+NCH+' ]','g'),'');if(v!==e.target.value)e.target.value=v};
  $('#t-log').onclick=()=>authDlg('log',$('#an').value);
  $('#t-reg').onclick=()=>authDlg('reg',$('#an').value);
  $('#ab').onclick=()=>settings();
  $('#aok').onclick=()=>reg?doRegister():doLogin();
}
async function doRegister(){
  const b=$('#aok'),er=$('#aerr'),raw=$('#an').value.trim().replace(/\s+/g,' '),p=$('#ap').value,p2=$('#ap2').value;er.textContent='';
  const m=nickErr(raw);if(m)return er.textContent=m;
  if(p.length<6)return er.textContent='La contraseña debe tener al menos 6 caracteres.';
  if(p!==p2)return er.textContent='Las contraseñas no coinciden.';
  if(!fb.ok)return er.textContent='Sin conexión con el servidor. Inténtalo de nuevo más tarde.';
  b.disabled=true;
  try{
    /* 1) comprobar que el nombre está libre ANTES de crear el usuario */
    const{data:ex,error:ce}=await sb.from('nicks').select('uid,ts').eq('key',nickKey(raw)).maybeSingle();
    if(ce)throw{code:'nick-error'};
    if(ex&&Date.now()-(Date.parse(ex.ts)||0)<30*864e5)throw{code:'nick-taken'};
    /* 2) crear la cuenta (con "Confirm email" desactivado devuelve sesión al instante) */
    const{data,error}=await sb.auth.signUp({email:loginEmail(raw),password:p});
    if(error)throw error;
    if(!data.session)throw new Error('Desactiva "Confirm email" en Supabase › Authentication › Sign In / Providers › Email');
    fb.uid=data.session.user.id;fb.token=data.session.access_token;fb.acct=true;
    /* 3) reservar el nombre */
    const r=await claimNick(raw);
    if(r!=='ok'){
      try{await sb.auth.signOut();await sb.auth.signInAnonymously()}catch(x){}
      throw{code:r==='taken'?'nick-taken':'nick-error'};
    }
    S.nick=raw;lastPrSig='';lastProfSig='';lastProfAt=0;lastPg='';lastPgAt=0;save(true);
    closePres();
    await syncProgress(true);sync(true);liveInit();
    $('#dlg').close();
    await pickInitialSubjects();
    render();toast('Cuenta creada. Tu progreso ya se guarda en la nube.');
  }catch(e){er.textContent=authMsg(e)}
  b.disabled=false;
}
async function pickInitialSubjects(){
  const d=$('#dlg');
  const byCourse={};
  IDS.filter(i=>i!=='otros').forEach(i=>{const g=SUBJ[i].g;if(!byCourse[g])byCourse[g]=[];byCourse[g].push(i)});
  d.innerHTML=`<h2>Elige tus asignaturas</h2>
  <div class="hint" style="text-align:left;margin-bottom:12px">Selecciona lo que vas a estudiar. Puedes cambiarlo después en Ajustes.</div>
  ${Object.entries(byCourse).map(([g,subs])=>`<div style="margin-bottom:16px"><div class="sgh"><span>${GR[g]?.n||g}</span></div><div class="sjs">${subs.map(i=>`<label style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:99px;border:1px solid var(--line);cursor:pointer"><input type="checkbox" value="${i}" checked><b style="width:10px;height:10px;border-radius:50%;background:${SUBJ[i].c}"></b>${SUBJ[i].n}</label>`).join('')}</div></div>`).join('')}
  <div class="acts"><button class="mini" id="sub-ok">Continuar</button></div>`;
  d.open||d.showModal();
  $('#sub-ok').onclick=()=>{
    const checked=[...d.querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);
    S.subs=checked.length?checked:DEFAULT_SUBS;
    S.crs=Object.keys(GR).filter(g=>S.subs.some(i=>SUBJ[i].g===g));
    if(!S.subs.includes(S.sel)&&S.sel!=='otros')S.sel=S.subs[0];
    save(true);
    d.close();
  };
}
async function doLogin(){
  const b=$('#aok'),er=$('#aerr'),raw=$('#an').value.trim().replace(/\s+/g,' '),p=$('#ap').value;er.textContent='';
  if(!raw||!p)return er.textContent='Escribe tu nombre y tu contraseña.';
  if(nickErr(raw))return er.textContent='Nombre o contraseña incorrectos.';
  if(!fb.ok)return er.textContent='Sin conexión con el servidor. Inténtalo de nuevo más tarde.';
  if(!fb.acct&&stats().total>0&&!confirm('Este dispositivo tiene progreso que no está en ninguna cuenta. Si entras, se sustituirá por el progreso de la cuenta. ¿Continuar?'))return;
  b.disabled=true;
  try{
    const{data,error}=await sb.auth.signInWithPassword({email:loginEmail(raw),password:p});
    if(error)throw error;
    const uid=data.user.id;
    let{data:pr,error:pe}=await sb.from('progress').select('data,rev,stash').eq('uid',uid).maybeSingle();
    if(pgMissing(pe))({data:pr,error:pe}=await sb.from('progress').select('data,rev').eq('uid',uid).maybeSingle());
    if(pe)throw pe;
    const ns=clean(pr&&pr.data);ns.rev=Math.max(0,Math.floor(Number(pr&&pr.rev))||0);
    if(pr&&pr.stash&&typeof pr.stash==='object')Object.values(pr.stash).slice(0,50).forEach(x=>{if(x&&typeof x==='object')Object.assign(ns,mergeProg(ns,clean(x)))});
    if(!ns.nick){const{data:pf}=await sb.from('profiles').select('nickname').eq('id',uid).maybeSingle();ns.nick=String((pf&&pf.nickname)||'').slice(0,20)}
    if(!ns.nick)ns.nick=raw;
    stop();clearTimeout(saveT);freeze=true;
    localStorage.setItem(KEY,JSON.stringify({...ns,run:null}));localStorage.removeItem(OLD);localStorage.removeItem(RUN_KEY);
    toast('Progreso restaurado');setTimeout(()=>location.reload(),400);
  }catch(e){er.textContent=authMsg(e);b.disabled=false}
}
function pwDlg(){
  const d=$('#dlg');d.onclick=null;
  d.innerHTML=`<h2 style="margin-top:0">Cambiar contraseña</h2>
  <label for="p0">Contraseña actual</label><input type="password" id="p0" autocomplete="current-password">
  <label for="p1">Nueva contraseña</label><input type="password" id="p1" autocomplete="new-password" placeholder="Mínimo 6 caracteres">
  <label for="p2">Repite la nueva contraseña</label><input type="password" id="p2" autocomplete="new-password">
  <small id="aerr" style="display:block;color:#ef4444;margin-top:8px;min-height:1.4em"></small>
  <div class="acts"><button class="mini" id="aok">Guardar</button><button class="ghost" id="ab">Volver</button></div>`;
  d.open||d.showModal();
  d.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#aok').click()}};
  $('#ab').onclick=()=>settings();
  $('#aok').onclick=async()=>{
    const b=$('#aok'),er=$('#aerr'),p0=$('#p0').value,p1=$('#p1').value,p2=$('#p2').value;er.textContent='';
    if(!p0)return er.textContent='Escribe tu contraseña actual.';
    if(p1.length<6)return er.textContent='La nueva contraseña debe tener al menos 6 caracteres.';
    if(p1!==p2)return er.textContent='Las contraseñas nuevas no coinciden.';
    b.disabled=true;
    try{
      const{data:{user}}=await sb.auth.getUser();
      if(!user||!user.email)throw new Error('Sesión no encontrada.');
      const{error:re}=await sb.auth.signInWithPassword({email:user.email,password:p0});if(re)throw re;
      const{error:ue}=await sb.auth.updateUser({password:p1});if(ue)throw ue;
      settings();toast('Contraseña cambiada');
    }catch(e){er.textContent=authMsg(e,'pw');b.disabled=false}
  };
}
async function logout(){
  if(!confirm('¿Cerrar sesión? Tu progreso queda guardado en tu cuenta y se restaura al volver a entrar.'))return;
  const b=$('#lo');if(b)b.disabled=true;
  /* Si el cronómetro lo lleva otro dispositivo (espejo), aquí solo se deja de mirar: no se termina su sesión */
  if(liveM){liveNoSql=true;stop()}else if(S.run||S.cur>0)finish();
  const ok=await syncProgress(true);
  if(!ok&&!confirm('No se pudo guardar tu último progreso en la nube. Si cierras sesión ahora, se perderá lo que no esté guardado. ¿Cerrar sesión igualmente?')){if(b)b.disabled=false;return}
  try{await Promise.race([sb.from('profiles').update({online:false,active:null,since:null,last_seen:new Date().toISOString()}).eq('id',fb.uid),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  closePres();freeze=true;clearTimeout(saveT);
  try{localStorage.removeItem(KEY);localStorage.removeItem(OLD);localStorage.removeItem(RUN_KEY)}catch(e){}
  try{await sb.auth.signOut()}catch(e){}
  location.reload();
}


function members(){
  const tk=dk(),wk=dk(weekFri()),now=Date.now(),out=[];
  new Set([...Object.keys(fb.users),...Object.keys(fb.pres),...(S.nick&&fb.uid?[fb.uid]:[])]).forEach(id=>{
    const me=id===fb.uid,u={...fb.users[id],...fb.pres[id]};
    /* Sin conexión en tiempo real (pantalla apagada, móvil en el bolsillo…):
       - si su perfil dice que tiene el cronómetro en marcha, sigue saliendo como «Estudiando» (hasta 6 h sin noticias suyas);
       - si solo estaba «En línea» sin estudiar, pasa a desconectado en cuanto se pierde su conexión. */
    if(!me&&!fb.pres[id]&&u.online){const fresh=now-Math.max(+u.updatedAt||0,+u.since||0)<STUDY_TTL*1000;
      if(!(u.active&&fresh)&&(fb.presReady||now-(+u.lastSeen||0)>7*60e3||!fresh)){u.online=false;u.active=null;u.since=0}}
    if(me&&S.nick){const st=stats(),sk=streakCur();Object.assign(u,{streak:sk.n,streakEnd:sk.end,bestStreak:streakBest(sk.n),nickname:S.nick,avatarColor:S.color,totalSeconds:st.total,todaySeconds:st.today,todayDateKey:tk,weeklySeconds:st.week,weekStartKey:wk,gs:gsOut(),online:fb.ok,active:S.run?SUBJ[S.run].n:null,since:S.run?now+off-S.cur*1000:null,lastSeen:now,updatedAt:now})}
    if(!u.nickname||!NICK_RE.test(String(u.nickname)))return;
    if(!u.online&&now-(u.updatedAt||0)>30*864e5)return;           // usuarios fantasma
    const extra=(!me&&u.online&&u.active)?Math.min(STUDY_TTL,Math.max(0,(now+off-(Math.max(+u.updatedAt||0,+u.since||0)||now+off))/1000)):0; // frescura de datos ajenos
    const mk=(d,w,t,sk,se,b,dl)=>{const lv=liveStreak({streak:sk,streakEnd:se});return{daily:(u.todayDateKey===tk?num(d,86400):0)+extra,weekly:(u.weekStartKey===wk?num(w):0)+extra,total:num(t)+extra,streak:lv,best:Math.max(num(b,36500),lv),dl:parseDl(dl)}};
    const grp={};
    const globalStreak=u.streak||0,globalStreakEnd=u.streakEnd||'',globalBest=u.bestStreak||0,globalDl=u.gs?Object.values(u.gs)[0]?.dl:null,gq=u.gs?Number(Object.values(u.gs)[0]?.q):-1,gh=u.gs?Object.values(u.gs)[0]?.h:'',gk=u.gs?Object.values(u.gs)[0]?.k:'',gx=tagClean(u.gs?Object.values(u.gs)[0]?.x:'');
    const globalD=u.todaySeconds||0,globalW=u.weeklySeconds||0,globalT=u.totalSeconds||0;
    const userCourses=u.crs&&Array.isArray(u.crs)?u.crs:(u.gs&&typeof u.gs==='object'?Object.keys(u.gs):['primero']);
    userCourses.forEach(g=>{grp[g]=mk(globalD,globalW,globalT,globalStreak,globalStreakEnd,globalBest,globalDl)});
    out.push({tag:gx,hat:HATS.some(h=>h.id===gh)?gh:'',bg:BGS.some(b=>b.id===gk)?gk:'',eq:Number.isInteger(gq)&&gq>=0?gq:null,id,me,nick:String(u.nickname).slice(0,20),color:COLORS.includes(u.avatarColor)?u.avatarColor:COLORS[0],on:!!u.online,act:u.online?u.active:null,since:+u.since||0,seen:+u.lastSeen||+u.updatedAt||0,
      daily:(u.todayDateKey===tk?num(u.todaySeconds,86400):0)+extra,weekly:(u.weekStartKey===wk?num(u.weeklySeconds):0)+extra,total:num(u.totalSeconds)+extra,
      streak:liveStreak(u),best:Math.max(num(u.bestStreak,36500),liveStreak(u)),grp,dl:dayLogArr()});
  });return out;
}
