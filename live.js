/* ---------- Cronómetro en vivo entre dispositivos (misma cuenta) ----------
   Una fila por cuenta en la tabla live_timer (supabase/schema.sql, sección 13) guarda el estado del cronómetro:
   quién lo lleva (dev), si corre (run), el tiempo de la sesión (cur), Pomodoro (phase/rem) y cuándo se tomó la foto (at, hora del servidor).
   - El dispositivo que pulsa Empezar/Reanudar es el «dueño»: cuenta el tiempo y manda una foto al empezar, al pausar, al terminar y cada 30 s.
   - Los demás dispositivos reciben la foto al instante (Supabase Realtime) y hacen de «espejo»: muestran el cronómetro corriendo
     y suben su tiempo de hoy hasta el mismo valor que el dueño (nunca lo suman dos veces: la fusión del progreso se queda con el máximo).
   - Pausar, reanudar o terminar desde cualquier dispositivo se aplica en todos.
   - act = sello de la última acción (ms, hora del servidor). El servidor solo acepta una foto si su act es más nuevo (o es un latido del mismo dueño),
     así un latido atrasado nunca deshace una pausa hecha en otro dispositivo. */
/* Con la pantalla apagada el móvil deja de dar señal, pero su cronómetro sigue contando (al encenderlo suma todo el rato).
   Los demás dispositivos y la comunidad hacen lo mismo: lo dan por «estudiando» hasta 6 h sin señal; pasado eso se considera abandonado. */
const STUDY_TTL=6*3600,LIVE_STALE=STUDY_TTL;
let liveFirst=true,liveFetchedAt=0,liveAct=0,liveOff=0,liveSentAt=0,liveCh=null,liveNoSql=false,liveHold=false,liveFetching=null,runRestored=null;
/* Identificador de esta pestaña: uno por pestaña (dos pestañas del mismo navegador son dos dispositivos) y se mantiene al recargar.
   También es la clave de su contador de tiempo (core.js): empieza por «2-» para que los espejos sepan que manda su propio contador en ds. */
const liveRandDev=()=>{let r='';try{const a=new Uint8Array(9);crypto.getRandomValues(a);r=[...a].map(x=>(x%36).toString(36)).join('')}catch(e){r=Math.random().toString(36).slice(2,11)}return '2-'+r+Date.now().toString(36).slice(-3)};
let LIVE_DEV=(()=>{try{let d=sessionStorage.getItem('ms_dev2');if(!d||!/^2-[a-z0-9]{6,20}$/.test(d)){d=liveRandDev();sessionStorage.setItem('ms_dev2',d)}return d}catch(e){return liveRandDev()}})();
function liveNewDev(){LIVE_DEV=liveRandDev();try{sessionStorage.setItem('ms_dev2',LIVE_DEV)}catch(e){}}
const liveOn=()=>!liveNoSql&&fb.ok&&fb.acct&&!!sb&&!!fb.uid;
const liveGone=e=>e&&['PGRST202','PGRST205','42P01','42883'].includes(e.code); /* aún no se ha ejecutado la sección 13 del SQL */
function liveFail(e){
  if(liveGone(e)){liveNoSql=true;runHold=0;console.warn('Cronómetro en vivo desactivado: falta live_timer / live_put en Supabase (ejecuta supabase/schema.sql).');return}
  console.warn('Cronómetro en vivo:',e&&(e.message||e));
}
const liveNow=()=>Date.now()+liveOff;
/* Asignatura que se publica como «Estudiando…» en la comunidad: si este dispositivo es espejo y el dueño lleva rato sin dar señal, no se publica */
const liveActive=()=>!S.run||(liveM&&liveNow()-liveM.at>LIVE_STALE*1000)?null:SUBJ[S.run].n;
function liveParams(){
  const run=S.run&&!liveM?S.run:null,k=dk(),e=S.hist[k],own=e&&e.d&&e.d[LIVE_DEV];
  /* ds = lo que lleva HOY el contador propio de este dispositivo en esa asignatura (no el total del día: así el espejo no cuenta dos veces lo de otros) */
  return {p_dev:LIVE_DEV,p_act:liveAct,p_run:run,p_sel:S.sel,p_mode:S.mode,p_cur:num(S.cur,86400),p_phase:S.phase?1:0,p_rem:num(S.rem,86400),
    p_day:k,p_ds:run?num(own&&own[run],86400):0};
}
/* Nueva acción local (empezar, pausar, terminar, cambiar de asignatura o de modo): se publica para los demás dispositivos */
function liveMark(){
  if(!liveOn())return;
  liveAct=Math.max(liveAct+1,Math.floor(liveNow()));
  liveSend();
}
function liveSend(){
  if(!liveOn())return;
  liveSentAt=Date.now();
  const t0=Date.now(),act=liveAct;
  sb.rpc('live_put',liveParams()).then(({data,error})=>{
    if(error)return liveFail(error);
    liveClock(data,t0);
    const r=data&&data.row;
    if(r&&!(r.dev===LIVE_DEV&&+r.act===act))liveApply(r); /* rechazada: otro dispositivo hizo algo más nuevo */
  },liveFail);
}
/* tick() pregunta esto antes de sumar un hueco de 1 min o más: si aún no se ha consultado la nube después de empezar el hueco,
   se espera a esa consulta (máx. 8 s). Así no se suma el tiempo de después de una pausa hecha en otro dispositivo. */
function liveGapWait(d){
  if(d<60||liveM||!liveOn()||liveFetchedAt>=last)return false;
  if(!liveHold){liveHold=true;const t=setTimeout(()=>{liveHold=false;liveFetchedAt=Date.now()},8000);
    Promise.resolve(liveFetch()).finally(()=>{clearTimeout(t);liveHold=false})}
  return true;
}
/* Latido del dueño (cada 30 s mientras corre): mantiene al día a los espejos */
function liveBeat(){if(S.run&&!liveM&&liveOn()&&Date.now()-liveSentAt>=30e3)liveSend()}
function liveClock(data,t0){
  const s=data&&Date.parse(data.now);
  if(s)liveOff=Math.round(s-(t0+Date.now())/2);
}
async function liveFetch(){
  if(!liveOn())return;
  if(liveFetching)return liveFetching;
  const t0=Date.now();
  liveFetching=(async()=>{
    try{
      const{data,error}=await sb.rpc('live_get');
      if(error)return liveFail(error);
      liveClock(data,t0);
      const r=data&&data.row;
      const first=liveFirst;liveFirst=false;
      if(first&&runRestored){ /* cronómetro retomado al reabrir la app (core.js, runRestore) */
        const rr=runRestored;runRestored=null;
        if(r&&+r.act>rr.act){ /* mientras estaba cerrada, otro dispositivo lo pausó o lo siguió: manda eso y el hueco no se suma aquí */
          gapDev=null;runCap=0;gapToast=false;if(S.run&&!liveM){stop();S.cur=0}
          liveApply(r);if(!r.run)toast('Mientras la app estaba cerrada, el cronómetro se pausó en otro dispositivo',5000)}
        else if(S.run&&!liveM)liveMark(); /* sigue siendo tuyo: se publica que continúa (con el identificador de esta pestaña) */
      }
      else if(first&&S.run&&!liveM)liveMark(); /* pulsaste Empezar antes de conectar con la nube: esa acción es la más nueva */
      else if(r&&first&&r.run&&r.dev===LIVE_DEV&&!S.run)liveMark(); /* esta pestaña lo llevaba y se recargó sin poder avisar: se publica la pausa */
      else if(r&&first&&!S.run&&!liveM&&!r.run&&S.cur>0&&S.curAt&&S.curAt+liveOff>(Date.parse(r.at)||0)&&+r.act>=liveAct)liveMark(); /* lo de este dispositivo es más nuevo */
      else if(r)liveApply(r);
      else if(S.cur>0||S.run)liveMark(); /* primera vez: se sube el estado de este dispositivo */
    }catch(e){liveFail(e)}
    finally{liveFetching=null;liveFetchedAt=Math.max(liveFetchedAt,t0);runHold=0}
  })();
  return liveFetching;
}
function liveRow(r){
  const id=x=>IDS.includes(x)?x:null;
  return {dev:String(r.dev||''),act:Math.max(0,Math.floor(+r.act)||0),run:id(r.run),sel:id(r.sel)||S.sel,mode:r.mode==='pomo'?'pomo':'free',
    cur:num(r.cur,86400),phase:r.phase==1?1:0,rem:num(r.rem,86400),day:String(r.day||''),ds:num(r.ds,86400),at:Date.parse(r.at)||liveNow()};
}
/* Llega el estado de la nube (Realtime, consulta o respuesta de live_put) */
function liveApply(raw){
  const r=liveRow(raw);
  if(r.act<liveAct||(r.act===liveAct&&r.dev===LIVE_DEV))return; /* viejo, o es nuestro propio eco */
  if(r.act===liveAct&&!r.run&&!S.run&&!liveM)return; /* esa pausa ya está aplicada */
  liveAct=r.act;
  if(r.run){
    const wasMirror=!!liveM,wasOwner=!!S.run&&!liveM;
    if(wasOwner){ /* otro dispositivo ha tomado el cronómetro: la sesión que llevaba este se guarda (antes se perdía de «Sesiones recientes») */
      clearInterval(loop);loop=null;runClear();runCap=0;gapDev=null;
      if(S.cur>=10&&!(S.mode==='pomo'&&S.phase===1))endSession(S.mode==='pomo'?'Pomodoro':'Libre')}
    liveM=r;S.run=r.run;S.sel=r.run;S.mode=r.mode;
    liveTick(true);start();
    if(!wasMirror){render();toast(wasOwner?'El cronómetro sigue en otro dispositivo':'Sesión en curso en otro dispositivo')}
    return;
  }
  /* pausado o terminado en otro dispositivo */
  const was=!!S.run,fin=S.cur>0&&r.cur===0,brk=!!(liveM&&liveM.mode==='pomo'&&liveM.phase===1&&r.phase===0);
  if(S.run||liveM)stop();
  S.cur=r.cur;S.curAt=r.cur?r.at-liveOff:0;S.phase=r.phase;S.rem=r.rem||POMO[r.phase];S.mode=r.mode==='pomo'&&!S.pomo?'free':r.mode;S.sel=r.sel;
  save(true);render();
  if(was)toast(brk?'Descanso terminado.':fin?'Sesión terminada en otro dispositivo':'Pausado desde otro dispositivo');
  if(fin)setTimeout(()=>syncProgress(true),4000); /* trae la sesión que guardó el otro dispositivo (cuando ya la ha subido) */
}
/* Espejo: el tiempo sale de la foto del dueño + lo que ha pasado desde entonces (hora del servidor) */
function liveTick(quiet){
  const m=liveM;if(!m)return;
  const now=Date.now(),el=Math.max(0,Math.min(LIVE_STALE,Math.floor((liveNow()-m.at)/1000)));
  let cur=m.cur,rem=m.rem;
  if(m.mode==='pomo'){if(m.phase===0){const u=Math.min(el,m.rem);cur+=u;rem=m.rem-u}else rem=Math.max(0,m.rem-el)}
  else cur+=el;
  S.cur=Math.min(cur,86400);S.curAt=now;S.rem=rem;S.phase=m.phase;
  /* tiempo de hoy: el espejo copia el contador del dueño (en la clave del dueño), así al fusionar no se cuenta dos veces.
     Un dueño con la versión antigua (sin «2-») manda otra cosa en ds: entonces solo se muestra, sin guardar. */
  if(m.day===dk()&&/^2-/.test(m.dev)){const e=S.hist[m.day],have=(e&&e.d&&e.d[m.dev]&&e.d[m.dev][m.run])||0,target=m.ds+(S.cur-m.cur);
    if(target>have){const s=target-have,now=Date.now(),d0=lnow(now);d0.setHours(0,0,0,0);const from=Math.max(now-s*1000,d0.getTime()+DAY_OFF);
      credit(m.run,from,now,m.dev);const rest=s-Math.round((now-from)/1000);if(rest>0)addTimeAt(m.run,rest,from,m.dev)}}
  if(quiet)return;
  paint();if(++tick5%30===0)sync();save();
}
/* Aviso «hay progreso nuevo en la nube» (al activar un reductor o reclamar una recompensa): los otros dispositivos abiertos lo traen al momento.
   No lleva datos: solo hace que cada uno vuelva a leer su propia fila, como mucho una vez cada 3 s. */
let livePullT=0,livePullAt=0;
function livePing(){if(liveCh)try{Promise.resolve(liveCh.send({type:'broadcast',event:'prog',payload:{}})).catch(()=>{})}catch(e){}}
function livePull(){if(livePullT)return;livePullT=setTimeout(()=>{livePullT=0;livePullAt=Date.now();syncProgress(true)},Math.max(200,3000-(Date.now()-livePullAt)))}
/* Suscripción en tiempo real a la fila de esta cuenta (protegida por RLS: solo la ve su dueño) */
function liveInit(){
  if(liveCh||!liveOn())return;
  liveCh=sb.channel('live:'+fb.uid)
    .on('postgres_changes',{event:'*',schema:'public',table:'live_timer',filter:'uid=eq.'+fb.uid},p=>{if(p.new&&p.new.uid)liveApply(p.new)})
    .on('broadcast',{event:'prog'},livePull)
    .subscribe(st=>{if(st==='SUBSCRIBED')liveFetch()});
  liveFetch();
}
/* Al volver a la app: antes de contar el tiempo que pasó en segundo plano, se mira si otro dispositivo pausó mientras tanto */
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||!liveOn())return;
  liveFetch();
});
/* Por si se corta Realtime: comprobación cada minuto con la app visible */
setInterval(()=>{if(!document.hidden)liveFetch()},60e3);
/* Cerrar la pestaña (o recargar) con el cronómetro en marcha lo pausa también en los demás dispositivos, como hasta ahora */
addEventListener('pagehide',e=>{
  if(e.persisted||freeze||!liveOn()||!S.run||liveM||!fb.token)return;
  liveAct=Math.max(liveAct+1,Math.floor(liveNow()));
  runPut(); /* el registro local apunta esta pausa: si es una recarga, al volver se reconoce como propia y se sigue (core.js) */
  const p={...liveParams(),p_run:null,p_act:liveAct};
  try{fetch(`${window.SUPABASE_URL}/rest/v1/rpc/live_put`,{method:'POST',keepalive:true,
    headers:{apikey:window.SUPABASE_ANON_KEY,Authorization:'Bearer '+fb.token,'Content-Type':'application/json'},body:JSON.stringify(p)})}catch(x){}
});
