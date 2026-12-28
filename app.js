/* ---------- Interfaz ---------- */
const DARKQ=matchMedia('(prefers-color-scheme: dark)');DARKQ.addEventListener('change',()=>setAcc());
const MINI=document.documentElement.classList.contains('mini'); /* ?view=mini: vista compacta para el panel del notch (app de Mac) */
const DF={dm:new Intl.DateTimeFormat('es',{day:'numeric',month:'short'}),wdm:new Intl.DateTimeFormat('es',{weekday:'short',day:'numeric',month:'short'}),wdlm:new Intl.DateTimeFormat('es',{weekday:'long',day:'numeric',month:'short'}),my:new Intl.DateTimeFormat('es',{month:'long',year:'numeric'})};
function setAcc(){const r=document.documentElement;r.dataset.t=(MINI||DARKQ.matches)?'dark':'light';r.style.setProperty('--acc',SUBJ[S.sel].c)}
function paint(){
  const t=$('#tm');if(!t)return;
  const st=stats(),gD=S.goalD*3600,gW=S.goalW*3600;
  t.textContent=clock(S.mode==='free'?S.cur:S.rem);
  const circ=2*Math.PI*45,frac=ringFrac(),pg=$('#pg');
  if(frac<ringPrev){pg.style.transition='none';pg.style.strokeDashoffset=circ*(1-frac);pg.getBoundingClientRect();pg.style.transition=''}
  else pg.style.strokeDashoffset=circ*(1-frac);
  pg.style.strokeOpacity=frac>.002?1:0;ringPrev=frac;
  $('#sub').textContent=S.mode==='pomo'&&S.phase?'Descanso':(S.run?'Estudiando '+SUBJ[S.run].n:'Sesión de hoy');
  const pd=Math.min(100,st.today/gD*100),pw=Math.min(100,st.week/gW*100);
  $('#v-today').textContent=hm(st.today);$('#gbar').style.width=pd+'%';$('#gtxt').textContent=`${Math.round(pd)}% de ${S.goalD} h`;$('#gbar').dataset.val=hm(st.today);$('#gbar').dataset.pct=Math.round(pd);
  $('#v-week').textContent=hm(st.week);$('#wbar').style.width=pw+'%';$('#wtxt').textContent=`${Math.round(pw)}% de ${S.goalW} h`;$('#wbar').dataset.val=hm(st.week);$('#wbar').dataset.pct=Math.round(pw);
  const sk=streakCur(),rc=redCtx();
  $('#v-streak').textContent=dias(sk.n);$('#stk-ico').classList.toggle('off',!sk.n);
  $('#stk-card').style.cssText=fireVar(sk.n);$('#stk-card').classList.toggle('rwdot',rwPending(sk)>0); /* punto: hay recompensas de racha por reclamar */
  {const ql=qualCtx(st.todayKey,rc);$('#stk-note').textContent=st.today>=ql?'':`Faltan ${Math.ceil((ql-st.today)/60)} min`}
  const ck=$('#stk-chk');if(ck){const mo=monday(),tk=dk(),hh=[...Array(7)].map((_,i)=>{const d=new Date(mo);d.setDate(mo.getDate()+i);const k=dk(d),ok=day(k)>=qualCtx(k,rc),no=!ok&&k<tk; /* ✕ = día ya terminado sin llegar al mínimo (hoy aún se puede) */return `<span class="${ok?'ok':no?'no':''}${k===tk?' hoy':''}" title="${ok?'Racha cumplida':no?'Día no completado':'Sin racha'}"><i>${ok?'✓':no?'✕':''}</i>${'DLMXJVS'[d.getDay()]}</span>`}).join('');if(ck._h!==hh){ck._h=hh;ck.innerHTML=hh}}
  if((S.view==='group'||S.view==='stats')&&tick5%10===0&&document.activeElement.tagName!=='INPUT')softRender();
}
const ringFrac=()=>S.mode==='free'?(S.cur%3600)/3600:1-S.rem/POMO[S.phase];
const hhmm=t=>{const d=new Date(t||Date.now());return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
/* Selector segmentado con indicador deslizante (el índice activo va en --i) */
const pill=(id,items,cur,attr,cls='')=>`<div class="seg pill ${cls}" data-sg="${id}" style="--n:${items.length};--i:${Math.max(0,items.findIndex(x=>x[0]===cur))}">${items.map(([k,l])=>`<button type="button" ${attr}="${k}" class="${k===cur?'on':''}">${l}</button>`).join('')}</div>`;
const segPrev={};
function segAnim(){document.querySelectorAll('.pill[data-sg]').forEach(e=>{const id=e.dataset.sg,i=+e.style.getPropertyValue('--i'),p=segPrev[id];segPrev[id]=i;if(p!==undefined&&p!==i){e.style.setProperty('--i',p);void e.offsetWidth;e.style.setProperty('--i',i)}})}
function study(){
  const circ=2*Math.PI*45,f0=ringFrac();ringPrev=f0;
  return `<div class="card focus${S.run?' run':''}">
  <div class="chips">${studyIds().map(i=>`<button class="chip ${i===S.sel?'on':''}" data-sub="${i}"><b style="background:${SUBJ[i].c}"></b><span>${SUBJ[i].sh||SUBJ[i].n}</span></button>`).join('')}</div>
  <div class="ring"><svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="45" style="stroke-width:5"/><circle class="pg" id="pg" cx="50" cy="50" r="45" style="stroke-width:5;stroke-dasharray:${circ};stroke-dashoffset:${circ*(1-f0)};stroke-opacity:${f0>.002?1:0}"/></svg>
  <div class="clock"><b id="tm"></b><span id="sub"></span></div></div>
  <div class="ctl"><button class="go" id="go">${S.run?'Pausar':(S.cur>0||(S.mode==='pomo'&&S.rem<POMO[S.phase]))?'Reanudar':'Empezar'}</button>${S.cur>0||S.run?'<button class="sec" id="fin">Terminar</button>':''}</div>
  ${S.pomo?pill('mode',[['free','Libre'],['pomo',`Pomodoro ${S.pw}/${S.pb}`]],S.mode,'data-mode'):''}</div>
  <div class="row"><div class="card st" id="today-card" style="cursor:pointer"><span class="lb">Hoy</span><b id="v-today"></b><div class="bar"><i id="gbar" class="stat-bar" data-val="" data-pct=""></i></div><small id="gtxt"></small></div>
  <div class="card st"><span class="lb">Esta semana</span><b id="v-week"></b><div class="bar"><i id="wbar" class="stat-bar" data-val="" data-pct=""></i></div><small id="wtxt"></small></div>
  <div class="card st fire" id="stk-card" data-stk="1"><svg class="bgf" viewBox="0 0 24 24" aria-hidden="true"><use href="#flame"/></svg><span class="lb"><svg class="fl" id="stk-ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#flame"/></svg></span><b id="v-streak"></b><small id="stk-note"></small><div class="chk" id="stk-chk"></div></div></div>`;
}
function statsView(){
  const st=stats(),n=S.range,gD=S.goalD*3600;
  const td=lnow();td.setHours(0,0,0,0);
  const ds=n===30?[...Array(new Date(td.getFullYear(),td.getMonth()+1,0).getDate())].map((_,i)=>new Date(td.getFullYear(),td.getMonth(),i+1))
    :[...Array(7)].map((_,i)=>{const d=n?weekFri():new Date(td);d.setDate(d.getDate()+i-(n?0:6));return d});
  const vals=ds.map(d=>day(dk(d))),pastN=ds.filter(d=>d<=td).length,dm1=d=>DF.dm.format(d);
  const rl=n===30?DF.my.format(ds[0]).replace(/^./,c=>c.toUpperCase()):`${n?'Semana':'Últimos 7 días:'} del ${dm1(ds[0])} al ${dm1(ds[6])}`.replace('días: del','días:');
  const mx=Math.max(gD,...vals),act=vals.filter(v=>v>0),avg=act.length?act.reduce((a,b)=>a+b,0)/act.length:0,hit=vals.filter(v=>v>=gD).length;
  const tot=Math.max(1,st.total);
  const lbl=(d,i)=>n<30?'DLMXJVS'[d.getDay()]:(d.getDate()===1||d.getDate()%5===0||d.getTime()===td.getTime()?d.getDate():'');
  const w0=dk(addD(td,-6)),sx=Object.fromEntries(IDS.map(i=>[i,{d:0,b:0,w:0}]));let rec=0;
  Object.entries(S.hist).forEach(([k,v])=>{const rt=v.t||0;if(rt>rec)rec=rt;IDS.forEach(i=>{const t=v[i]||0;if(t>0){const x=sx[i];x.d++;if(t>x.b)x.b=t;if(k>=w0)x.w+=t}})});
  const sxt=i=>{const x=sx[i];return `<small class="sx">${x.d?`${x.d} ${x.d===1?'día':'días'} · media ${hm(S.tot[i]/x.d)} por día · mejor día ${hm(x.b)} · últimos 7 días ${hm(x.w)}`:'Sin estudio todavía'}</small>`};
  return rankCard(st.total)+(rkOpen?ranksList(st.total):'')+`<div class="hd"><h2>Constancia</h2>${pill('range',[[0,'Últimos 7 días'],[7,'Semanal'],[30,'Mensual']],n,'data-range')}</div>
  <div class="card"><div class="hint" style="margin:0 0 12px;text-align:left;font-weight:600">${rl}</div><div class="week" style="gap:${n>7?3:8}px">${ds.map((d,i)=>`<div class="${d.getTime()===td.getTime()?'td':''}" data-wd="${dk(d)}" role="button" tabindex="0"><p><i class="stat-bar" data-val="${hm(vals[i])}" data-day="${dk(d)}" style="height:${vals[i]/mx*100}%;opacity:${d>td?.12:vals[i]>=gD?1:.55}">${IDS.map(s=>{const v=S.hist[dk(d)]?.[s]||0;return v?`<b style="flex:${v} 1 0;background:${SUBJ[s].c}"></b>`:''}).join('')}</i></p><span>${lbl(d,i)}</span></div>`).join('')}</div>
  <div class="hint">Las barras intensas alcanzaron tu meta diaria (${hit} de ${pastN} ${pastN===1?'día':'días'} hasta hoy).</div></div>
  <h2>Resumen</h2>
  <div class="kv"><div class="card st"><b>${hm(st.total)}</b><span>Tiempo total</span></div><div class="card st"><b>${act.length?hm(avg):'0 min'}</b><span>Media por día activo</span></div><div class="card st"><b>${hm(rec)}</b><span>Mejor día</span></div></div>
  ${extraStats(st,tot).replace('<div class="card extra-line">','<div class="card extra-line" style="margin-top:14px">')}
  ${hoursCard()}<h2>Por asignatura</h2><div class="card dist">${statIds().map(i=>`<div><div><span>${SUBJ[i].n}</span><small>${hm(S.tot[i])} (${Math.round(S.tot[i]/tot*100)}%)</small></div><div class="bar"><i class="stat-bar" data-sub="${i}" data-val="${hm(S.tot[i])}" data-pct="${Math.round(S.tot[i]/tot*100)}" style="width:${S.tot[i]/tot*100}%;background:${SUBJ[i].c}"></i></div>${sxt(i)}</div>`).join('')}</div>${sessCard()}`;
}
function hoursCard(){
  const h=Array(24).fill(0);Object.values(S.wk||{}).forEach(w=>(w.h||[]).forEach((v,i)=>h[i]+=v));
  const mx=Math.max(...h);if(!mx)return '';
  const pk=h.indexOf(mx),p2=n=>String(n%24).padStart(2,'0')+':00',tot=h.reduce((a,b)=>a+b,0);
  return `<h2>Horas del día</h2><div class="card"><div class="hrs" style="height:90px">${h.map((v,i)=>`<i class="stat-bar ${i===pk?'on':''}" data-val="${hm(v)}" data-hour="${p2(i)}" style="height:${Math.max(3,v/mx*100)}%;opacity:${i===pk?1:(.35+.4*v/mx).toFixed(2)}"></i>`).join('')}</div><div class="hrl"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div><div class="hint" style="margin-top:8px;text-align:left">Tu hora más fuerte: ${p2(pk)}–${p2(pk+1)} (${Math.round(h[pk]/tot*100)}% de tu tiempo). Últimas 12 semanas.</div></div>`;
}
function sessCard(){
  const L=S.sess.slice(0,10),tk=dk(),yk=dk(addD(lnow(),-1));
  return `<h2>Sesiones recientes</h2><div class="card">${L.length?L.map(x=>{const k=dk(lnow(x.at)),dy=k===tk?'Hoy':k===yk?'Ayer':DF.wdm.format(new Date(x.at));
    return `<div class="ses"><span><b style="color:${SUBJ[x.s].c}">${esc(SUBJ[x.s].n)}</b><br><small>${dy} · ${hhmm(x.at-x.d*1000)}–${hhmm(x.at)} · ${esc(x.n||'Libre')}</small><button type="button" class="sest${x.t?' has':''}" data-ses="${sesKey(x)}">${x.t?'📝 '+esc(x.t):'+ Añadir qué hiciste'}</button></span><b>${hm(x.d)}</b></div>`}).join(''):'<div class="empty" style="padding:10px">Aún no hay sesiones. Se guardan al terminar una de al menos 10 s.</div>'}</div>`;
}
/* ¿Qué has hecho en esta sesión? Sale al pulsar «Terminar» y al tocar una sesión reciente. Se guarda con tu progreso: no se publica en la comunidad. */
function sesDlg(k,end){
  const d=$('#dlg'),x=S.sess.find(o=>sesKey(o)===k);if(!x)return;
  d.classList.remove('rwdlg');d.onclick=null;
  d.innerHTML=`<h2>${end?'¿Qué has hecho?':'Qué hiciste'}</h2><div class="hint" style="text-align:left;margin:0 0 10px"><b style="color:${SUBJ[x.s].c}">${esc(SUBJ[x.s].n)}</b> · ${hm(x.d)}</div>
  <textarea id="sest" rows="3" maxlength="${SES_MAX}" aria-label="Qué has hecho en esta sesión" placeholder="Ej.: hoja 3, ejercicios 1 al 5">${esc(x.t||'')}</textarea>
  <small class="sm">Solo lo ves tú, en Estadísticas › Sesiones recientes.</small>
  <div class="acts"><button type="button" class="ghost" id="sesn">${end?'Saltar':'Cancelar'}</button><button type="button" class="mini" id="sesy">Guardar</button></div>`;
  d.open||d.showModal();
  const go=()=>{const v=sesTxt($('#sest').value),o=S.sess.find(o=>sesKey(o)===k);d.close(); /* se busca otra vez: al sincronizar cambian los objetos */
    if(o&&v!==(o.t||'')){o.t=v;o.tt=Math.max(Date.now(),(o.tt||0)+1);save(true);render();sync(true);toast(v?'📝 Guardado en tu sesión':'Texto borrado')}};
  d.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='sest'){e.preventDefault();go()}};
  $('#sesn').onclick=()=>d.close();$('#sesy').onclick=go;$('#sest').focus();
}
/* «Terminar»: guarda la sesión y pregunta. En el descanso de un Pomodoro la sesión ya está guardada: se pregunta por esa. */
function finishAsk(){
  const had=S.cur>=10,brk=S.mode==='pomo'&&S.phase===1;finish();
  const x=S.sess[0];if(!MINI&&x&&(had||(brk&&x.n==='Pomodoro'&&!x.t&&Date.now()-x.at<36e5)))sesDlg(sesKey(x),true);
}
function extraStats(st,tot){
  const todaySec=st.today,dayPct=Math.round(todaySec/86400*100);
  const daysWithData=Object.keys(S.hist).length,avgDay=daysWithData?Math.round(st.total/daysWithData):0;
  const todayVsAvg=avgDay?Math.round((todaySec/avgDay-1)*100):0;
  const communityAvg=fb.users?Object.values(fb.users).reduce((a,u)=>a+(u.todaySeconds||0),0)/Math.max(1,Object.keys(fb.users).length):0;
  const vsCommunity=communityAvg?Math.round((todaySec/communityAvg-1)*100):0;
  return `<div class="card extra-line"><span>${dayPct}% del día</span> · <span>${todayVsAvg>=0?'+':''}${todayVsAvg}% de tu media (${hm(avgDay)})</span> · <span>${vsCommunity>=0?'+':''}${vsCommunity}% de media comunidad (${hm(Math.round(communityAvg))})</span></div>`;
}
const sNow=()=>Date.now()+off;
const ago=t=>{if(!t)return 'hace tiempo';const x=Math.max(0,(sNow()-t)/1000);if(x<60)return 'hace un momento';if(x<3600)return 'hace '+Math.floor(x/60)+' min';if(x<86400)return 'hace '+Math.floor(x/3600)+' h';return 'hace '+Math.floor(x/86400)+' d'};
function friend(m){
  const st=m.act?`<small class="live">Estudiando ${esc(m.act)}</small>${tagHtml(m)}`:m.on?'<small class="live">En línea</small>':`<small>Última conexión ${ago(m.seen)}</small>`;
  const sk=m.streak?`<span class="stk" title="Racha: ${dias(m.streak)} seguidos (mín. 1 h al día)">${FL}${m.streak}</span>`:'';
  return `<div class="card fc ${m.me?'me1':''}${rcCls(m)}${fireCls(m.streak)}"${pbgA(m)} style="${fireVar(m.streak)}">${natCard(m)?fireBg(m.streak):''}${irrFx(m)}<div class="m0"><div class="av ${m.on?'on':''}"${hatA(m.hat)} style="background:${m.color}">${bb(m.nick)}</div>
  <div class="n"><b>${esc(m.nick)}${rkT(m.total)}${m.me?' (tú)':''}</b>${st}</div>${reactHtml(m)}${sk}${m.act&&m.since?`<div class="el" data-s="${m.since}" title="Tiempo en esta sesión">${clock((sNow()-m.since)/1000)}</div>`:''}</div>
  <div class="fs"><div><b>${hm(m.daily)}</b><span>Hoy</span></div><div><b>${hm(m.weekly)}</b><span>Semana</span></div><div><b>${hm(m.total)}</b><span>Total</span></div></div></div>`;
}

/* ---------- Tren: quien estudia Anàlisi va en un vagón; el top 1 semanal conduce (a la derecha) y lleva sombrero.
   Los vagones se ordenan por tiempo total: más tiempo, más cerca de la locomotora. ---------- */
const HAT='<svg class="hat" viewBox="0 0 34 24" aria-label="Sombrero de maquinista"><path d="M5 15C5 6 11 2 17 2s12 4 12 13z" fill="#1e293b"/><rect x="4" y="12" width="26" height="4" rx="1.5" fill="#fbbf24"/><path d="M3 16h28c0 4-4 6-14 6S3 20 3 16z" fill="#0f172a"/><circle cx="17" cy="8" r="2.4" fill="#fbbf24"/></svg>';
const WHEEL=c=>`<svg class="wl ${c}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/><path d="M12 2v20M2 12h20" stroke="#94a3b8" stroke-width="1.4"/><circle cx="12" cy="12" r="3" fill="#94a3b8"/><circle cx="12" cy="4.5" r="1.8" fill="#fbbf24"/></svg>`;
let trainR=0;
function fixTrain(){const t=document.querySelector('.trkw');if(!t)return;t.scrollLeft=Math.max(0,t.scrollWidth-t.clientWidth-trainR);
  const c=t.closest('.train');if(c)c.classList.toggle('ov',t.scrollWidth>t.clientWidth+4);
  try{t.getAnimations({subtree:true}).forEach(a=>{a.startTime=0})}catch(e){}}
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('trkw')){trainR=Math.max(0,t.scrollWidth-t.clientWidth-t.scrollLeft);holdUI(900)}},true);
/* ---------- Repintado sin molestar ----------
   Los eventos de la comunidad (presencia, perfiles, temporizador) llaman a softRender(): se juntan en uno solo y
   NO se ejecutan mientras el dedo está sobre la pantalla o hay scroll en marcha (si no, se destruye el gesto y el scroll vuelve al inicio). */
let uiHold=0,uiDown=0,renderQ=false,renderT=0;
const holdUI=(ms=700)=>{uiHold=Math.max(uiHold,Date.now()+ms)};
const uiBusy=()=>uiDown>0||Date.now()<uiHold;
function softRender(){
  renderQ=true;if(renderT)return;
  const go=()=>{renderT=0;if(!renderQ)return;if(uiBusy()){renderT=setTimeout(go,250);return}renderQ=false;render()};
  renderT=setTimeout(go,120);
}
document.addEventListener('touchstart',()=>{uiDown++},{passive:true,capture:true});
['touchend','touchcancel'].forEach(n=>document.addEventListener(n,()=>{uiDown=Math.max(0,uiDown-1);holdUI(1200)},{passive:true,capture:true}));
addEventListener('scroll',()=>holdUI(450),{passive:true});
addEventListener('touchmove',()=>holdUI(450),{passive:true});
/* por si un touchend se pierde (cambio de pestaña, etc.) */
document.addEventListener('visibilitychange',()=>{uiDown=0});
function trainBlock(ms,all){
  const AN=SUBJ.analisi.n,top=[...all].sort((a,b)=>b.weekly-a.weekly)[0],topId=top&&top.weekly>0?top.id:null;
  const pas=ms.filter(m=>m.act===AN);if(!pas.length)return '';
  const drv=pas.find(m=>m.id===topId),rest=pas.filter(m=>m!==drv).sort((a,b)=>a.total-b.total);
  const cell=(m,d,x)=>`<div class="av ${m.on?'on':''}"${d?'':hatA(m.hat)} style="background:${m.color}">${bb(m.nick)}${d?HAT:''}</div>
    <b>${esc(m.nick)}${rkT(m.total)}${m.me?' (tú)':''}</b>${m.since?`<div class="el" data-s="${m.since}">${clock((sNow()-m.since)/1000)}</div>`:''}<small>${x}</small>${reactHtml(m)}`;
  const wagons=rest.map((m,k)=>`<div class="car" style="--i:${k}"><div class="cb"><div class="cw">${cell(m,false,'Total '+hm(m.total))}</div></div><i class="ch"></i>${WHEEL('w1')}${WHEEL('w2')}</div>`).join('');
  const dn=top&&topId?`${esc(top.nick)}${rkT(top.total)}${top.me?' (tú)':''}`:'';
  const cab=drv?cell(drv,true,'Maquinista · top 1'):`<div class="seat">🎩</div><small>Asiento vacío</small>`;
  const loco=`<div class="car loco" style="--i:${rest.length}"><div class="smk"><i class="pf"></i><i class="pf"></i><i class="pf"></i></div><div class="cab"><div class="cw">${cab}</div></div><div class="boiler"></div><i class="chim"></i><i class="dome"></i><i class="lamp"></i><i class="catch"></i><i class="ch"></i><i class="rod"></i>${WHEEL('w1')}${WHEEL('w2')}${WHEEL('w3')}</div>`;
  return `<div class="card train"><h3><span>🚆 Tren de ${esc(AN)}</span><span>${pas.length} a bordo</span></h3>${drv?`<div class="hint" style="text-align:left;margin:4px 0 0">🎩 Maquinista: <b>${dn}</b></div>`:''}<div class="trkw" tabindex="-1"><div class="trk">${wagons}${loco}</div></div><div class="hint tov">← Desliza para ver más vagones</div><div class="hint">Más tiempo total, más cerca de la locomotora. Conduce el top 1 semanal.</div></div>`;
}
/* ---------- Más: rangos por horas totales estudiadas (ℕ → ℤ → ℚ → 𝕀 → ℝ → ℂ) ---------- */
const RANKS=[
  {s:'ℕ',n:'Naturales',h:0,d:'Todo empieza contando: 1, 2, 3…'},
  {s:'ℤ',n:'Enteros',h:24,d:'Ya cuentas hacia los dos lados de la recta.'},
  {s:'ℚ',n:'Racionales',h:50,d:'Todo encaja en una fracción.'},
  {s:'𝕀',n:'Irracionales',h:100,d:'Decimales infinitos que nunca se repiten: π, e, √2…'},
  {s:'ℝ',n:'Reales',h:160,d:'La recta completa. Sin huecos.'},
  {s:'ℂ',n:'Complejos',h:260,d:'Ya no cabes en una recta: saltas al plano. Aquí √−1 existe.'}];
const rkT=sec=>{const i=rankOf(sec);return `<span class="rkt r${i}" title="Rango: ${RANKS[i].n}">${RANKS[i].s}</span>`};
/* Tarjeta equipada: la elegida (sin pasar del rango conseguido) o, si no hay elección, la mejor */
const eqRank=(sec,eq)=>{const r=rankOf(sec);return Number.isInteger(eq)?Math.min(eq,r):r};
/* 𝕀 en Comunidad: capa extra con constantes que suben, destellos, barrido de brillo y borde iridiscente */
const irrFx=m=>{const c=rcCls(m);
  if(c.includes(' rc3 '))return '<div class="irrfx" aria-hidden="true"><b style="--x:58%;--d:0s">π</b><b style="--x:70%;--d:2.1s">e</b><b style="--x:82%;--d:4.2s">√2</b><b style="--x:92%;--d:1.2s">φ</b><b style="--x:48%;--d:5.4s">∞</b><i style="--x:30%;--y:22%;--d:0s"></i><i style="--x:64%;--y:70%;--d:1.1s"></i><i style="--x:90%;--y:26%;--d:2s"></i></div>';
  /* ℝ en Comunidad: regla numérica sin huecos. Cometas que recorren la recta, números reales que la cruzan, regla que avanza, borde dorado y destellos */
  if(c.includes(' rc4 '))return '<div class="rlfx" aria-hidden="true"><u></u><s style="--d:0s"></s><s style="--d:1.9s"></s><b style="--y:14%;--d:0s">π</b><b style="--y:66%;--d:1.4s">√2</b><b style="--y:30%;--d:2.8s">−1</b><b style="--y:76%;--d:4.1s">⅓</b><b style="--y:20%;--d:5.3s">e</b><b style="--y:60%;--d:6.4s">0</b><i style="--x:24%;--y:26%;--d:0s"></i><i style="--x:56%;--y:72%;--d:.9s"></i><i style="--x:88%;--y:30%;--d:1.7s"></i></div>';
  /* ℂ en Comunidad: el plano complejo. Dos órbitas con estela, números complejos que flotan en espiral, aurora en el borde y estrellas */
  if(c.includes(' rc5 '))return '<div class="cxfx" aria-hidden="true"><s class="o1"></s><s class="o2"></s><b style="--x:10%;--d:0s">i</b><b style="--x:26%;--d:2.3s">√−1</b><b style="--x:40%;--d:4.6s">a+bi</b><b style="--x:76%;--d:1.2s">e<sup>iπ</sup></b><b style="--x:90%;--d:3.5s">|z|</b><b style="--x:18%;--d:5.8s">ℂ</b><i style="--x:12%;--y:24%;--d:0s"></i><i style="--x:46%;--y:80%;--d:.8s"></i><i style="--x:84%;--y:18%;--d:1.6s"></i><i style="--x:70%;--y:84%;--d:2.4s"></i></div>';
  return ''};
/* Solo una tarjeta de perfil equipada: si llevas un fondo (cofres, adviento…), la tarjeta de rango y sus efectos (π, e, √2, destellos, borde) no se ven */
/* ¿La tarjeta se ve con el banner de Naturales? (sin fondo equipado y rango 0, o tarjetas ocultas): solo entonces lleva el fuego de fondo de la racha */
const natCard=m=>S.hr||(!(m.me?bgOf():m.bg)&&eqRank(m.total,m.me?S.eq:m.eq)===0);
const rcCls=m=>{const r=S.hr?0:eqRank(m.total,m.me?S.eq:m.eq),i=(m.me?bgOf():m.bg)?0:r; /* con el interruptor de tarjetas apagado no se ven las de nadie (ni las tuyas ni las de los demás); equipar Naturales solo cambia la tuya */
  /* rc*: fondo de la tarjeta (un fondo equipado lo sustituye). rf*: efecto del logo de rango, que sigue al rango aunque lleves fondo */
  return ' rc rc'+i+(i?' rcx':'')+' rf rf'+r+(r?' rfx':'')};
const rankOf=sec=>RANKS.reduce((a,r,i)=>sec>=r.h*3600?i:a,0);
/* Decimales de π (1 200 caracteres = 50 líneas de 24). Cada línea mide lo mismo, así que el bucle del movimiento es exacto:
   no hay línea corta ni «3.14» que reaparezca a la vista; el texto se justifica al ancho de la tarjeta. */
const PI_TXT='3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679821480865132823066470938446095505822317253594081284811174502841027019385211055596446229489549303819644288109756659334461284756482337867831652712019091456485669234603486104543266482133936072602491412737245870066063155881748815209209628292540917153643678925903600113305305488204665213841469519415116094330572703657595919530921861173819326117931051185480744623799627495673518857527248912279381830119491298336733624406566430860213949463952247371907021798609437027705392171762931767523846748184676694051320005681271452635608277857713427577896091736371787214684409012249534301465495853710507922796892589235420199561121290219608640344181598136297747713099605187072113499999983729780499510597317328160963185950244594553469083026425223082533446850352619311881710100031378387528865875332083814206171776691473035982534904287554687311595628638823537875937519577818577805321712268066130019278766111959092164201989380952572010654858632788659361533818279682303019520353018529689957736225994138912497217752834791315155748572424541506959508295331168617278558890750983817546374649393192550604009277016711390098488240',PI_LN=24;
const PI_BLK=Array.from({length:PI_TXT.length/PI_LN},(_,i)=>`<i>${PI_TXT.slice(i*PI_LN,(i+1)*PI_LN).split('').join(' ')}</i>`).join('').replace('3 . ','3. ');
const PI_DECO=`<div class="dc pi" aria-hidden="true"><div class="mv">${PI_BLK}${PI_BLK}</div></div>`;
/* Decoración de la tarjeta de cada rango (el índice coincide con RANKS; ℕ no lleva) */
const RKDECO=['',
  `<svg class="dc" viewBox="0 0 360 48" aria-hidden="true"><g stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".9"><path d="M10 18H350"/><path d="M16 11L9 18l7 7"/><path d="M344 11l7 7-7 7"/><path d="M30 14v8M80 14v8M130 14v8M230 14v8M280 14v8M330 14v8"/><path d="M180 9v18" stroke-width="3"/></g><circle cx="180" cy="18" r="5" fill="#fff"/><g fill="#fff" text-anchor="middle" style="font:600 13px var(--f1)"><text x="30" y="42">\u22123</text><text x="80" y="42">\u22122</text><text x="130" y="42">\u22121</text><text x="180" y="42">0</text><text x="230" y="42">1</text><text x="280" y="42">2</text><text x="330" y="42">3</text></g></svg>`,
  `<svg class="dc" viewBox="0 0 360 64" aria-hidden="true"><g fill="#fff" fill-opacity=".24"><rect x="10.0" y="0" width="340.0" height="13" rx="3"/><rect x="10.0" y="17" width="168.5" height="13" rx="3"/><rect x="181.5" y="17" width="168.5" height="13" rx="3"/><rect x="10.0" y="34" width="111.3" height="13" rx="3"/><rect x="124.3" y="34" width="111.3" height="13" rx="3"/><rect x="238.7" y="34" width="111.3" height="13" rx="3"/><rect x="10.0" y="51" width="82.8" height="13" rx="3"/><rect x="95.8" y="51" width="82.8" height="13" rx="3"/><rect x="181.5" y="51" width="82.8" height="13" rx="3"/><rect x="267.2" y="51" width="82.8" height="13" rx="3"/></g><g fill="#fff" fill-opacity=".95" text-anchor="middle" style="font:600 10px var(--f1)"><text x="180.0" y="10">1</text><text x="94.2" y="27">\u00BD</text><text x="265.8" y="27">\u00BD</text><text x="65.7" y="44">\u2153</text><text x="180.0" y="44">\u2153</text><text x="294.3" y="44">\u2153</text><text x="51.4" y="61">\u00BC</text><text x="137.1" y="61">\u00BC</text><text x="222.9" y="61">\u00BC</text><text x="308.6" y="61">\u00BC</text></g></svg>`,
  PI_DECO,

  `<div class="dc gr"></div><svg class="dc" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-10 120H370" stroke="#fff" stroke-width="2" opacity=".4"/><path class="cv" pathLength="1" d="M-10 120C20 50 60 50 90 120S150 190 180 120 240 50 270 120 330 190 370 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".42"/><path class="cv2" pathLength="1" d="M-10 120C20 50 60 50 90 120S150 190 180 120 240 50 270 120 330 190 370 120" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  `<svg class="dc" viewBox="0 0 250 250" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M10 125H240M125 10V240" stroke-opacity=".5" stroke-width="1.5"/><path d="M233 119l7 6-7 6M119 17l6-7 6 7" stroke-opacity=".6" stroke-width="1.5"/><circle cx="125" cy="125" r="82" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 5"/></g><g fill="#fff" fill-opacity=".85" style="font:italic 600 13px var(--f1)"><text x="226" y="114">Re</text><text x="133" y="22">Im</text></g><g class="orb"><path d="M125 125H207" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="207" cy="125" r="9" fill="#fff" fill-opacity=".25"/><circle cx="207" cy="125" r="5" fill="#fff"/></g></svg>`];
let rkOpen=false;
function rankCard(tot){
  if(tot==null)tot=stats().total;
  const ri=rankOf(tot),r=RANKS[ri],nx=RANKS[ri+1],vi=ri; /* en Estadísticas la tarjeta lleva siempre el fondo de tu rango (no la tarjeta ni el banner equipados) */
  const pr=nx?Math.min(100,(tot-r.h*3600)/((nx.h-r.h)*3600)*100):100;
  return `<div class="card rk k${vi} bg${vi}" data-s="${r.s}" data-rk="1">${RKDECO[vi]}<small class="k">Tu rango</small><div class="sym">${r.s}</div><div class="big">${r.n}</div><div class="cap">${r.d}</div>
    <div class="rkp"><i style="width:${pr}%"></i></div>
    <div class="cap" style="margin-top:8px">${nx?`${hm(tot)} de ${nx.h} h · te faltan ${hm(nx.h*3600-tot)} para <span class="rkms">${nx.s}</span> ${nx.n}`:`${hm(tot)} estudiadas · has llegado al rango máximo`}</div><div class="cap" style="margin-top:6px;opacity:.75">${rkOpen?'▴ Ocultar rangos':'▾ Ver todos los rangos'}</div></div>`;
}
function ranksList(tot){
  if(tot==null)tot=stats().total;
  const ri=rankOf(tot);
  return `<div class="rkl">${RANKS.map((x,i)=>`<div class="card rkr${i>ri?' rlk':''}${i===ri?' cu':''}"><div class="rkb bg${i}">${x.s}</div><div class="n"><b>${x.n}</b><small>${x.h?x.h+' h de estudio':'Rango inicial'}</small></div><span class="rks">${i<ri?'✓ Conseguido':i===ri?'Actual':'🔒'}</span></div>`).join('')}</div>`;
}
/* ---------- Recap: semana de sábado a viernes; se desbloquea el viernes a las 14:00 ---------- */
const DAYN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],cap1=s=>s[0].toUpperCase()+s.slice(1);
const wkStart=(d=lnow())=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+1)%7));return x};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
function wkRec(k,mk){
  S.wk=S.wk||{};let w=S.wk[k];
  if(!w&&mk){w=S.wk[k]={h:Array(24).fill(0),f:0,p:0,l:null,d:{}};const ks=Object.keys(S.wk).sort();while(ks.length>12)delete S.wk[ks.shift()]}
  return w;
}
const EQ=[
  ['📺',s=>s/1320,(f)=>`ver ${f} ${f==='1'?'episodio':'episodios'} de Los Simpson seguidos (22 min cada uno)`],
  ['🥚',s=>s/600,(f)=>`cocer ${f} huevos duros uno detrás de otro (10 min cada uno)`],
  ['🍕',s=>s/90,(f)=>`hornear ${f} pizzas napolitanas en horno de leña (unos 90 s cada una)`],
  ['⚽',s=>s/5400,(f)=>`ver ${f} ${f==='1'?'partido':'partidos'} de fútbol completos, sin prórroga`],
  ['🎤',s=>s/355,(f)=>`cantar ${f} ${f==='1'?'vez':'veces'} «Bohemian Rhapsody» entera`],
  ['🐌',s=>s/3600*47,(f)=>`que un caracol de jardín recorriera unos ${f} metros (a ~47 m/h)`],
  ['🏃',s=>s/9.58,(f)=>`ver ${f} ${f==='1'?'vez':'veces'} el récord mundial de Usain Bolt en los 100 m (9,58 s)`]
];
const fmtN=n=>(n<10?Math.round(n*10)/10:Math.round(n)).toLocaleString('es');
const WRAP_SECS=0; // pon 5 para probar con una cuenta atrás de 5 segundos; 0 = desbloqueo real los viernes a las 14:00
let wrapOff=0,wrapT0=0,wrapReveal=false;
setInterval(()=>{if(document.hidden)return;document.querySelectorAll('[data-cd]').forEach(e=>{
  const r=Math.floor((+e.dataset.cd-Date.now())/1000);
  if(r<=0){if(S.view==='group'&&S.gv==='wrap')render();return}
  const d=Math.floor(r/86400),p=n=>String(n).padStart(2,'0');
  e.textContent=(d?d+'d ':'')+p(Math.floor(r%86400/3600))+'h '+p(Math.floor(r%3600/60))+'m '+p(r%60)+'s'})},1000);
function wrapData(st){const ids=studyIds(),gd=day; /* asignaturas en las que estás apuntado (más «Otros») */
  const days=[...Array(7)].map((_,i)=>{const d=addD(st,i);return{d,n:DAYN[d.getDay()],t:gd(dk(d))}});
  const total=days.reduce((a,x)=>a+x.t,0),k=dk(st),w=S.wk&&S.wk[k],end=addD(st,7);
  const sub=ids.map(i=>({id:i,t:days.reduce((a,x)=>a+(S.hist[dk(x.d)]?.[i]||0),0)}));
  const ss=S.sess.filter(x=>ids.includes(x.s)&&x.at>=st.getTime()+DAY_OFF&&x.at<end.getTime()+DAY_OFF);
  let hrs=w&&w.h.some(v=>v>0)?w.h:null,f=w?w.f:0,p=w?w.p:0;
  if(f+p===0){ss.forEach(x=>{x.n==='Pomodoro'?p+=x.d:f+=x.d})}
  let lg=w&&w.l&&ids.includes(w.l.s)?{d:w.l.d,s:w.l.s}:null;
  ss.forEach(x=>{if(!lg||x.d>lg.d)lg={d:x.d,s:x.s,at:x.at}});
  if(lg&&!lg.at&&ss.length){const m=ss.find(x=>x.d===lg.d&&x.s===lg.s);if(m)lg.at=m.at}
  const pdays=[...Array(7)].map((_,i)=>addD(st,-7+i)),psub=ids.map(i=>({id:i,t:pdays.reduce((a,d)=>a+(S.hist[dk(d)]?.[i]||0),0)})),prev=pdays.reduce((a,d)=>a+gd(dk(d)),0);
  const wt={};Object.keys(S.hist).forEach(h=>{const[y,m,d]=h.split('-').map(Number),wk=dk(wkStart(new Date(y,m-1,d)));wt[wk]=(wt[wk]||0)+gd(h)});
  return{days,total,sub,hrs,f,p,lg,k,ss,prev,psub,wt};
}
/* ---------- Recap: comunidad. Cada perfil publica ww = resumen de sus últimas 9 semanas (sábado a viernes) ---------- */
function wkSnap(st){
  const ks=[...Array(7)].map((_,i)=>dk(addD(st,i))),sb=IDS.map(i=>ks.reduce((a,k)=>a+(S.hist[k]?.[i]||0),0));
  const sn=sb.map(v=>num(v,604800));return{k:dk(st),t:sn.reduce((a,b)=>a+b,0),s:sn,d:ks.map(k=>num(day(k),86400)),dg:Object.fromEntries(Object.keys(GR).map(g=>[g,ks.map(k=>num(dayG(g,k),86400))]))};
}
const wkSnaps=()=>{const c=wkStart(lnow());return[...Array(9)].map((_,i)=>wkSnap(addD(c,-7*i)))};
function commParts(st,ms){
  if(!fb.ok)return null;
  const ids=studyIds(),k=dk(st),rows=[];
  (ms||members()).forEach(m=>{
    const w=m.me?wkSnap(st):(Array.isArray(fb.users[m.id]?.ww)?fb.users[m.id].ww.find(x=>x&&x.k===k):null);
    if(!w||!Array.isArray(w.s))return;
    const s=IDS.map((_,i)=>num(w.s[i],604800)),sb=IDS.map((id,i)=>ids.includes(id)?s[i]:0);
    rows.push({id:m.id,me:m.me,nick:m.nick,color:m.color,s:sb,t:s.reduce((a,b)=>a+b,0),d:[...Array(7)].map((_,i)=>num((w.d||[])[i],86400))});
  });
  if(!rows.some(r=>!r.me))return null;
  const N=rows.length,tot=rows.reduce((a,r)=>a+r.t,0),act=rows.filter(r=>r.t>0),zero=N-act.length;
  if(!act.length)return null;
  const avg=tot/act.length,by=[...act].sort((a,b)=>b.t-a.t||a.nick.localeCompare(b.nick)),top=by[0],low=by[by.length-1];
  const pc=(l,r,cap)=>`<div class="card wc"><small class="k">${l}</small><div class="pw"><div class="av" style="background:${r.color}">${bb(r.nick)}</div><b>${esc(r.nick)}${r.me?' (tú)':''}</b></div><div class="cap">${cap}</div></div>`;
  let h='';
  h+=`<div class="card wc hero"><span class="em">🌍</span><small class="k">Horas de toda la comunidad</small><div class="big" style="font-size:34px">${hm(tot)}</div><div class="cap">${act.length} de ${N} ${N===1?'persona estudió':'personas estudiaron'} · media de ${hm(avg)} por estudiante${tot>=86400?`<br>Son ${fmtN(tot/86400)} días seguidos sin parar`:''}</div></div>`;
  /* quién más y menos */
  h+=act.length>1?`<div class="w2">${pc('Comunidad · quien más estudió',top,hm(top.t))}${pc('Comunidad · quien menos estudió',low,hm(low.t)+(zero?`<br>${zero} ${zero===1?'persona no estudió':'personas no estudiaron'} nada`:''))}</div>`
    :pc('Comunidad · quien más estudió',top,hm(top.t)+(zero?` · ${zero} ${zero===1?'persona no estudió':'personas no estudiaron'} nada`:''));
  /* tu puesto */
  const me=rows.find(r=>r.me);
  if(me){
    const pos=1+rows.filter(r=>r.t>me.t).length,md=pos<=3&&me.t>0?['🥇','🥈','🥉'][pos-1]+' ':'',df=me.t>0?Math.round((me.t-avg)/avg*100):0;
    h+=`<div class="card wc"><span class="em">📍</span><small class="k">Tu puesto en la comunidad</small><div class="big">${md}${pos}.º de ${N}</div><div class="cap">${me.t?(Math.abs(df)<3?'Justo en la media de la comunidad':`Estudiaste un ${Math.abs(df)}% ${df>0?'más':'menos'} que la media`)+` · aportaste el ${fmtN(me.t/tot*100)}% de las horas`:'Esta semana no estudiaste: te toca remontar'}</div></div>`;
  }
  h+='\u0001';
  /* asignaturas */
  const sb=IDS.map((id,i)=>({id,i,t:rows.reduce((a,r)=>a+r.s[i],0)})).filter(x=>ids.includes(x.id)),so=[...sb].sort((a,b)=>b.t-a.t),sr=so.filter(x=>x.id!==NOWRAP),st1=sr[0],st2=sr[sr.length-1],stot=sb.reduce((a,x)=>a+x.t,0),sp=c=>stot?c/stot*100:0,pr=x=>fmtN(sp(x.t))+'%';
  if(st1)h+=`<div class="w2"><div class="card wc"><small class="k">Comunidad · más estudiada</small><div class="big" style="font-size:18px;color:${SUBJ[st1.id].c}">${esc(SUBJ[st1.id].n)}</div><div class="cap">${hm(st1.t)} · ${pr(st1)}</div></div><div class="card wc"><small class="k">Comunidad · menos estudiada</small><div class="big" style="font-size:18px;color:${SUBJ[st2.id].c}">${esc(SUBJ[st2.id].n)}</div><div class="cap">${hm(st2.t)} · ${pr(st2)}</div></div></div>`;
  h+=`<div class="card wc"><small class="k">Comunidad · reparto por asignatura</small><div class="split">${sb.filter(x=>x.t>0).map(x=>`<i style="width:${sp(x.t)}%;background:${SUBJ[x.id].c}"></i>`).join('')}</div><div class="cap" style="margin-top:8px">${so.map(x=>`<span style="color:${SUBJ[x.id].c}">●</span> ${esc(SUBJ[x.id].n)} ${pr(x)}`).join(' · ')}</div></div>`;
  /* campeones por asignatura */
  const best={};rows.forEach(r=>sb.forEach(x=>{const b=best[x.i];if(!b||r.s[x.i]>b.s[x.i]||(r.s[x.i]===b.s[x.i]&&r.nick.localeCompare(b.nick)<0))best[x.i]=r}));
  h+=`<div class="card wc"><span class="em">🏅</span><small class="k">Comunidad · campeones por asignatura</small>${sb.map(x=>{const b=best[x.i];return `<div class="chr"><span style="color:${SUBJ[x.id].c};font-weight:600">${esc(SUBJ[x.id].n)}</span><span>${b.s[x.i]>0?esc(b.nick)+(b.me?' (tú)':'')+' · '+hm(b.s[x.i]):'Nadie'}</span></div>`}).join('')}</div>`;
  h+='\u0001';
  /* días */
  const dd=[...Array(7)].map((_,i)=>({n:DAYN[addD(st,i).getDay()],t:rows.reduce((a,r)=>a+r.d[i],0)})),dso=[...dd].sort((a,b)=>b.t-a.t),dz=dd.filter(x=>!x.t),dlo=dso[dso.length-1];
  h+=`<div class="w2"><div class="card wc"><small class="k">Comunidad · día más fuerte</small><div class="big" style="font-size:20px">${cap1(dso[0].n)}</div><div class="cap">${hm(dso[0].t)} entre todos</div></div><div class="card wc"><small class="k">Comunidad · día más flojo</small><div class="big" style="font-size:20px">${dz.length>1?dz.length+' días':cap1(dlo.n)}</div><div class="cap">${dz.length>1?'Sin estudiar: '+dz.map(x=>x.n).join(', '):dz.length?'Nadie estudió':hm(dlo.t)+' entre todos'}</div></div></div>`;
  const[a,b,c]=h.split('\u0001');return{a,b,c};
}
function wrapView(ms){
  wrapLast=null;
  const now=new Date(),cs=wkStart(lnow()),ut=addD(cs,6);ut.setHours(14,0,0,0);if(WRAP_SECS){wrapT0=wrapT0||Date.now()+WRAP_SECS*1000;ut.setTime(wrapT0)}const unl=now>=ut,latest=unl?cs:addD(cs,-7);
  wrapOff=Math.min(7,Math.max(0,wrapOff));
  const st=addD(latest,-7*wrapOff),en=addD(st,6),dm=d=>DF.dm.format(d);
  let h='';
  if(!unl){
    wrapReveal=true; /* si el contador estaba en marcha, al llegar a cero toca el botón Comenzar aunque la semana ya se hubiera visto */
    const ce=addD(cs,6),pr=WRAP_SECS?Math.min(1,Math.max(0,1-(ut-now)/(WRAP_SECS*1000))):Math.min(1,Math.max(0,(now-cs-DAY_OFF)/(ut-cs-DAY_OFF)));
    h+=`<div class="card lockc"><div class="lkc">🔒</div><small class="k">Semana del ${dm(cs)} al ${dm(ce)}</small><div class="big">Tu semana tiene algo que contarte</div><div class="cd" data-cd="${ut.getTime()}">--</div><div class="bar"><i style="width:${pr*100}%"></i></div><div class="cap">${WRAP_SECS?'Se revela en unos segundos…':'Se revela el viernes a las 14:00. Hasta entonces, sigue estudiando…'}</div></div>`;
  }
  h+=`<div class="wnav"><button data-wo="1" aria-label="Semana anterior" ${wrapOff>=7?'disabled':''}>‹</button><div style="text-align:center"><b>Semana del ${dm(st)} al ${dm(en)}</b><div class="hint" style="margin:0">Sábado a viernes</div></div><button data-wo="-1" aria-label="Semana siguiente" ${wrapOff<=0?'disabled':''}>›</button></div>`;
  const D=wrapData(st);
  if(!D.total)return h+`<div class="card empty">No estudiaste esta semana, así que no hay Recap.<br>La próxima será.</div>`;
  const act=D.days.filter(x=>x.t>0).length,C=commParts(st,ms);
  const pend=unl&&wrapOff===0&&(wrapReveal||!(S.ws&&S.ws[D.k])); /* listo pero aún sin ver: solo el botón, el resumen sale al terminar las tarjetas */
  if(pend)h=`<div class="card lockc"><div class="lkc">🎬</div><small class="k">Semana del ${dm(st)} al ${dm(en)}</small><div class="big">Tu Recap ya está listo</div><button type="button" class="mini" data-wrep="1">Comenzar</button></div>`+h;
  else h+=`<div style="text-align:center;margin:0 0 12px"><button type="button" class="ghost" data-wrep="1">▶ Ver las tarjetas una a una</button></div>`;
  const i0=h.length;
  h+=`<div class="wr"><div class="card wc hero"><span class="em">🎓</span><small class="k">Tu semana en números</small><div class="big" style="font-size:34px">${hm(D.total)}</div><div class="cap">Estudiaste ${act} de 7 días · media de ${hm(D.total/7)} al día</div></div>`;
  if(C)h+=C.a;
  /* franja del día más activa */
  if(D.hrs){
    let bs=0,bv=-1;for(let s=0;s<=21;s++){const v=D.hrs[s]+D.hrs[s+1]+D.hrs[s+2];if(v>bv){bv=v;bs=s}}
    const mid=bs+1,tag=mid<6?'🦉 Búho nocturno':mid<12?'🌅 Madrugador':mid<18?'☀️ Currante de tardes':'🌙 Noctámbulo',p2=n=>String(n%24).padStart(2,'0')+':00',mx=Math.max(...D.hrs);
    h+=`<div class="card wc"><small class="k">Tu franja más activa</small><div class="big">${p2(bs)} – ${p2(bs+3)}</div><div class="cap">${tag} · ${hm(bv)} en esas tres horas</div><div class="hrs">${D.hrs.map((v,i)=>`<i class="${i>=bs&&i<bs+3?'on':''}" style="height:${Math.max(4,v/mx*100)}%" title="${String(i).padStart(2,'0')}:00 · ${hm(v)}"></i>`).join('')}</div><div class="hrl"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div></div>`;
  }else h+=`<div class="card wc"><small class="k">Tu franja más activa</small><div class="big">Sin datos</div><div class="cap">La hora de estudio se registra desde esta versión; esta semana aún no tiene.</div></div>`;
  /* pomodoro vs libre */
  const pf=D.p+D.f;
  if(pf){
    const pp=Math.round(D.p/pf*100),win=D.p>D.f?'🍅 Pomodoro':D.p<D.f?'⏱️ Temporizador libre':'⚖️ Empate';
    h+=`<div class="card wc"><small class="k">Tu método favorito</small><div class="big">${win}</div><div class="cap">Pomodoro ${hm(D.p)} (${pp}%) · Libre ${hm(D.f)} (${100-pp}%)</div><div class="split"><i style="width:${pp}%;background:#f43f5e"></i><i style="width:${100-pp}%;background:var(--acc)"></i></div></div>`;
  }
  /* asignaturas */
  const so=D.sub.filter(x=>x.id!==NOWRAP).sort((a,b)=>b.t-a.t),top=so[0],low=so[so.length-1];
  if(top)h+=`<div class="w2"><div class="card wc"><small class="k">Más estudiada</small><div class="big" style="font-size:18px;color:${SUBJ[top.id].c}">${esc(SUBJ[top.id].n)}</div><div class="cap">${hm(top.t)}</div></div><div class="card wc"><small class="k">Menos estudiada</small><div class="big" style="font-size:18px;color:${SUBJ[low.id].c}">${esc(SUBJ[low.id].n)}</div><div class="cap">${hm(low.t)}</div></div></div>`;
  if(C)h+=C.b;
  /* días */
  const ds=[...D.days].sort((a,b)=>b.t-a.t),bd=ds[0],zero=D.days.filter(x=>!x.t),wd=ds[ds.length-1];
  const lowBig=zero.length>1?zero.length+' días':cap1(wd.n),lowCap=zero.length>1?'Sin estudiar: '+zero.map(x=>x.n).join(', '):zero.length?'Descanso total (0 min)':hm(wd.t);
  h+=`<div class="w2"><div class="card wc"><small class="k">Día más productivo</small><div class="big" style="font-size:20px">${cap1(bd.n)}</div><div class="cap">${hm(bd.t)}</div></div><div class="card wc"><small class="k">Día menos productivo</small><div class="big" style="font-size:20px">${lowBig}</div><div class="cap">${lowCap}</div></div></div>`;
  if(C)h+=C.c;
  /* sesión más larga */
  if(D.lg){
    const dt=D.lg.at?new Date(D.lg.at):null;
    h+=`<div class="card wc"><span class="em">🏔️</span><small class="k">Sesión más larga</small><div class="big">${hm(D.lg.d)}</div><div class="cap">${esc(SUBJ[D.lg.s].n)}${dt?' · '+cap1(DAYN[dt.getDay()]):''}</div></div>`;
  }
  /* más datos: comparativas, hábitos y tipo de estudiante */
  const sc=(k,b,c,fs=18,col='')=>`<div class="card wc"><small class="k">${k}</small><div class="big" style="font-size:${fs}px${col?';color:'+col:''}">${b}</div><div class="cap">${c}</div></div>`,sm=[];
  const dif=D.total-D.prev;
  if(D.prev>0){const pc=Math.round(Math.abs(dif)/D.prev*100);sm.push(sc('Vs. semana pasada',`${dif>=0?'▲':'▼'} ${pc}%`,`${dif>=0?'+':'−'}${hm(Math.abs(dif))} frente a ${hm(D.prev)}`,22))}
  else sm.push(sc('Vs. semana pasada','Estreno','La semana anterior no tiene estudio registrado',22));
  const wl=Object.values(D.wt).filter(v=>v>0);
  if(wl.length>=2){const rk=1+wl.filter(v=>v>D.total).length;sm.push(sc('Ranking histórico',rk===1?'🏆 Tu mejor semana':`${rk}.ª mejor semana`,`de ${wl.length} semanas con estudio`,18))}
  const we=D.days.filter(x=>x.d.getDay()===0||x.d.getDay()===6).reduce((a,x)=>a+x.t,0),wp=Math.round(we/D.total*100);
  sm.push(sc('Entre semana o finde',wp>40?'🏖️ Guerrero del finde':wp<15?'💼 De lunes a viernes':'📅 Bien repartido',`Fin de semana ${wp}% · Lunes a viernes ${100-wp}%`,17));
  const mean=D.total/7,sd=Math.sqrt(D.days.reduce((a,x)=>a+(x.t-mean)**2,0)/7),cv=sd/mean,mxd=Math.max(...D.days.map(x=>x.t));
  sm.push(sc('Regularidad',cv<.45?'⚖️ Constante como un reloj':cv<.9?'🌊 Con sus altibajos':'🎢 Montaña rusa',`Tu mejor día fue ${fmtN(mxd/mean)}× tu media diaria`,17));
  const ch=D.sub.map((x,i)=>({id:x.id,d:x.t-D.psub[i].t})).filter(x=>x.d!==0&&x.id!==NOWRAP).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0];
  if(D.prev>0&&ch)sm.push(sc(ch.d>0?'Asignatura en alza':'Asignatura en caída',esc(SUBJ[ch.id].n),`${ch.d>0?'+':'−'}${hm(Math.abs(ch.d))} frente a la semana pasada`,17,SUBJ[ch.id].c));
  sm.push(sc('Tiempo despierto',fmtN(D.total/403200*100)+'%','de tus horas despierto (a 16 h al día) fueron para las mates',24));
  for(let i=0;i<sm.length;i+=2)h+=sm[i+1]?`<div class="w2">${sm[i]}${sm[i+1]}</div>`:sm[i];
  if(D.ss.length){
    const n=D.ss.length,avg=D.ss.reduce((a,x)=>a+x.d,0)/n,pom=D.ss.filter(x=>x.n==='Pomodoro').length;
    h+=`<div class="card wc"><span class="em">🧠</span><small class="k">Tu tipo de estudiante</small><div class="big">${avg<1500?'⚡ Velocista':avg<3600?'🎯 Equilibrado':'🏃 Corredor de fondo'}</div><div class="cap">${n} ${n===1?'sesión':'sesiones'} · media de ${hm(avg)} · ${pom} ${pom===1?'pomodoro':'pomodoros'}</div></div>`;
    const tm=t=>{const d=new Date(t);return d.getHours()*60+d.getMinutes()},f2=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),hc={};
    D.ss.forEach(x=>{const hr=new Date(x.at-x.d*1000).getHours();hc[hr]=(hc[hr]||0)+1});
    const fav=Object.keys(hc).sort((a,b)=>hc[b]-hc[a]||a-b)[0],early=Math.min(...D.ss.map(x=>tm(x.at-x.d*1000))),late=Math.max(...D.ss.map(x=>tm(x.at))),odd=D.hrs?[0,1,2,3,4,5,23].reduce((a,i)=>a+D.hrs[i],0):0;
    h+=`<div class="card wc"><span class="em">⏰</span><small class="k">Tu reloj de estudio</small><div class="big" style="font-size:22px">Sueles arrancar sobre las ${String(fav).padStart(2,'0')}:00</div><div class="cap">Lo más temprano: ${f2(early)} · lo más tarde: ${f2(late)}${odd>0?' · En horas intempestivas (23:00–06:00): '+hm(odd):''}</div></div>`;
  }
  /* equivalencia absurda */
  const cand=EQ.filter(e=>e[1](D.total)>=1);
  if(cand.length){
    const hash=[...D.k].reduce((a,c)=>a+c.charCodeAt(0),0),e=cand[hash%cand.length],n=e[1](D.total);
    h+=`<div class="card wc"><span class="em">${e[0]}</span><small class="k">Equivalencia absurda</small><div class="big" style="font-size:19px">Estudiar ${hm(D.total)} equivale a ${e[2](fmtN(n))}.</div></div>`;
  }
  wrapLast={k:D.k,wo:wrapOff,html:h.slice(i0)+'</div>',label:`Semana del ${dm(st)} al ${dm(en)}`};
  if(pend)return h.slice(0,i0);
  return h+'</div><div class="hint">El Recap se desbloquea cada viernes a las 14:00 y cuenta de sábado a viernes.'+(C?' Los datos de la comunidad se actualizan cuando cada persona pausa el cronómetro o cierra la app.':'')+'</div>';
}

/* ---------- Recap: modo tarjetas. La primera vez que se ve una semana salen una a una y al final queda el resumen completo ---------- */
let wrapLast=null,stOpen=false,stI=0,stSl=[],stK='',stLabel='';
function openStory(){
  if(stOpen||!wrapLast)return;
  const t=document.createElement('div');t.innerHTML=wrapLast.html;
  const cards=[...(t.firstElementChild?t.firstElementChild.children:[])].map(c=>c.outerHTML);
  if(!cards.length)return;
  stLabel=wrapLast.label;stK=wrapLast.k;stI=0;stOpen=true;
  stSl=[`<div class="card wc hero" style="text-align:center;padding:38px 24px"><span class="em">✨</span><small class="k" style="padding:0">Recap</small><div class="big" style="font-size:30px;margin:10px 0 8px">Tu semana tiene algo que contarte</div><div class="cap">${esc(stLabel)}</div></div>`,...cards];
  const v=document.createElement('div');v.className='stv';v.id='stv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Recap');
  document.body.appendChild(v);document.body.style.overflow='hidden';
  stDraw();
}
function stDraw(){
  const v=$('#stv');if(!v)return;const last=stI===stSl.length-1;
  v.innerHTML=`<div class="stp">${stSl.map((_,i)=>`<i class="${i<=stI?'on':''}"></i>`).join('')}</div>
  <div class="stt"><span>${esc(stLabel)}</span><button type="button" data-stx="1">${last?'Cerrar':'Saltar'}</button></div>
  <div class="sts" data-stnext="1"><div class="stc">${stSl[stI]}</div></div>
  <div class="stn">${stI?'<button type="button" class="ghost" data-stprev="1" aria-label="Tarjeta anterior">‹</button>':''}<button type="button" class="mini" id="stnb" data-stnext="1">${stI===0?'Empezar':last?'Ver resumen':'Siguiente'}</button></div>`;
  const b=$('#stnb');if(b)b.focus({preventScroll:true});
}
function stNext(){stI<stSl.length-1?(stI++,stDraw()):stClose()}
function stClose(){
  const v=$('#stv');if(v)v.remove();
  document.body.style.overflow='';stOpen=false;wrapReveal=false;
  if(stK){S.ws=S.ws||{};if(!S.ws[stK]){S.ws[stK]=1;Object.keys(S.ws).sort().slice(0,-12).forEach(k=>delete S.ws[k]);save(true);syncProgress(true)}}
  render();scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const t=e.target;if(!stOpen||!t.closest||!t.closest('#stv'))return;
  if(t.closest('[data-stprev]')){if(stI>0){stI--;stDraw()}return}
  if(t.closest('[data-stx]'))return stClose();
  if(t.closest('[data-stnext]'))stNext();
});
document.addEventListener('keydown',e=>{
  if(!stOpen)return;
  if(e.key==='ArrowRight')stNext();
  else if(e.key==='ArrowLeft'){if(stI>0){stI--;stDraw()}}
  else if(e.key==='Escape'){e.preventDefault();stClose()}
});

function commView(ms){
  const k0=dk(),cs=commStats(ms),G=cs.goal,T=G*3600,rem=Math.max(0,T-cs.today),pct=Math.min(100,cs.today/T*100),done=cs.done;
  const hmc=x=>hm(Math.ceil(x/60)*60),vnear=!done&&rem<=T*.05,near=!done&&!vnear&&rem<=T*.15,st=done?'full':vnear?'vnear':near?'near':'';
  const e=lnow();e.setHours(24,0,0,0);const late=(e-lnow())/1000<=3*3600;
  const rows=[...ms].sort((a,b)=>b.daily-a.daily||a.nick.localeCompare(b.nick));
  const segs=rows.filter(m=>m.daily>0).map(m=>`<b title="${esc(m.nick)}" style="flex:${m.daily} 1 0;background:${m.color}"></b>`).join('');
  const msg=done?'🎉 ¡Objetivo cumplido!':vnear?`🔥 ¡Solo faltan ${hmc(rem)}!`:near?`⚡ ¡Casi! Faltan ${hmc(rem)}`:`Faltan ${hmc(rem)} entre todos`;
  let h=`<div class="card cmg ${st}"><div class="cmk">Objetivo de hoy</div>
  <div class="cmv">${hm(cs.today)} <small>de ${G} h</small></div>
  <div class="cmbar ${st}"><div class="cmfill" style="width:${pct.toFixed(1)}%">${segs}</div>${pct>0?`<svg class="fl cmhead" style="left:${Math.min(97,Math.max(3,pct)).toFixed(1)}%" viewBox="0 0 24 24" aria-hidden="true"><use href="#flameB"/></svg>`:''}</div>
  <div class="cmmsg ${st}">${msg}</div></div>`;
  const risk=!done&&cs.n>0&&late,nTxt=cs.n>=CG_LOOK?CG_LOOK+'+':cs.n;
  const chk=[...Array(7)].map((_,i)=>{const d=addD(lnow(),i-6),k=dk(d),ok=cs.ok(k),no=!ok&&k<k0; /* últimos 7 días: hoy a la derecha */
    return `<span class="${ok?'ok':no?'no':''}${k===k0?' hoy':''}" data-cmd="${k}" data-sec="${Math.floor(cs.secOf(k))}" role="button" tabindex="0" aria-label="${DF.wdlm.format(d)}: ${hm(cs.secOf(k))}"><i>${ok?'✓':no?'✕':''}</i>${'DLMXJVS'[d.getDay()]}</span>`}).join('');
  h+=`<div class="card fire cm${cs.n?' lit':''}${cs.n>=7?' hot':''}${risk?' risk':''}" style="--fo:${cs.n?.18:.08}"><svg class="bgf" viewBox="0 0 24 24" aria-hidden="true"><use href="#flameB"/></svg>
  <div class="cmbig"><svg class="fl${cs.n?'':' off'}" viewBox="0 0 24 24" aria-hidden="true"><use href="#flameB"/></svg><span>${nTxt}</span><small>${cs.n===1?'día':'días'} de racha comunitaria</small></div>
  <div class="cmsub${risk?' warn':''}">${done?'Hoy ya suma a la racha.':risk?'⚠️ Se rompe si no llegáis hoy.':'Llegad al objetivo hoy para '+(cs.n?'mantenerla':'empezarla')+'.'}</div>
  <div class="chk cmchk">${chk}</div></div>`;
  h+=`<div class="gh">Aportación de hoy</div>`;
  h+=rows.length?`<div class="list">${rows.map((m,i)=>{const p=m.daily/T*100;return `<div class="m ${m.me?'me1':''}"><div class="pos">${m.daily>0&&['🥇','🥈','🥉'][i]||i+1}</div>
  <div class="av ${m.on?'on':''}"${hatA(m.hat)} style="background:${m.color}">${bb(m.nick)}</div>
  <div class="n"><b>${esc(m.nick)}${m.me?' (tú)':''}</b>${m.act?'<small class="live">Estudiando ahora</small>':''}<div class="bar"><i style="width:${Math.min(100,p).toFixed(1)}%;background:${m.color}"></i></div></div><div class="t">${hm(m.daily)}</div></div>`}).join('')}</div>`
    :`<div class="empty">Todavía no hay nadie en la comunidad.</div>`;
  return h;
}
const GV=[['friends','Amigos'],['rank','Ranking'],['comm','Objetivo'],['wrap','Recap']];
function group(){
  const ms=members();
  let h=pill('gv',GV,S.gv,'data-gv','full');
  if(S.gv==='wrap')return h+wrapView(ms);
  if(!S.nick)h+=`<div class="card" style="margin-bottom:14px;text-align:center">Crea una cuenta para aparecer en la comunidad: tu nombre de usuario será tu nombre en el ranking.<div class="ctl"><button class="mini" data-reg="1">Crear cuenta</button></div></div>`;
  if(!fb.ok)h+=`<div class="hint" style="margin-bottom:10px">Sin conexión: la comunidad no está disponible, pero tu cronómetro funciona igual.</div>`;
  if(S.gv==='comm')return h+commView(ms);
  if(S.gv==='friends'){
    const by=(a,k)=>a.sort((x,y)=>y[k]-x[k]),act=by(ms.filter(m=>m.act),'daily'),onl=by(ms.filter(m=>m.on&&!m.act),'daily'),off=by(ms.filter(m=>!m.on),'seen');
    const sec=(t,a,x='')=>a.length?`<div class="gh">${t} (${a.length})</div>`+x+a.filter(m=>!(m.act===SUBJ.analisi.n&&x)).map(friend).join(''):'';
    h+=sec('Estudiando ahora',act,trainBlock(act,ms))+sec('En línea',onl)+sec('Desconectados',off);
    if(ms.filter(m=>!m.me).length===0)h+=`<div class="empty">Aún no hay amigos aquí.<br>Comparte el enlace de la app: aparecerán en cuanto pongan su nombre.</div>`;
    return h;
  }
  return h+rankView(ms);
}
/* ---------- Ranking: cabecera con selector pequeño, podio para el top 3 y lista desde el 4.º ----------
   Al abrirlo se compara con el orden que viste la última vez (localStorage, por periodo): si alguien ha
   adelantado a alguien, primero se pinta el orden viejo y luego cada persona se desliza a su sitio nuevo. */
const RK_D=1300;let rkT0=0,rkA=null;
const rkRow=(m,i)=>`<div class="m ${m.me?'me1':''}${rcCls(m)}${fireCls(m.streak)}" data-id="${esc(m.id)}"${pbgA(m)} style="${fireVar(m.streak)}">${natCard(m)?fireBg(m.streak):''}${irrFx(m)}<div class="pos">${i+1}</div>
  <div class="av ${m.on?'on':''}"${hatA(m.hat)} style="background:${m.color}">${bb(m.nick)}</div>
  <div class="n"><b>${esc(m.nick)}${rkT(m.total)}${m.me?' (tú)':''}</b>${m.act?`<small class="live">Estudiando ${esc(m.act)}</small>${tagHtml(m)}`:`<small>${m.on?'En línea':'Visto '+ago(m.seen)}</small>`}</div><div class="t">${hm(m[S.rank])}</div></div>`;
const PD_CROWN='<span class="pd-crown" aria-hidden="true"><svg viewBox="0 0 32 22"><path d="M3 19 1 5l8 6 7-10 7 10 8-6-2 14z" fill="url(#pdmG)" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="12" r="2.2" fill="#fff7d6"/><circle cx="8.5" cy="14" r="1.4" fill="#fff7d6"/><circle cx="23.5" cy="14" r="1.4" fill="#fff7d6"/></svg></span>';
const pdCol=(m,p)=>m?`<div class="pd-pc p${p}"><div class="pd-who" data-id="${esc(m.id)}"><div class="pd-ring">${p===1?PD_CROWN:''}<div class="av ${m.on?'on':''}"${hatA(m.hat)} style="background:${m.color}">${bb(m.nick)}</div><span class="pd-mdl">${p}</span></div><b class="pd-nm">${esc(m.nick)}${rkT(m.total)}</b>${m.me?'<span class="pd-me">Tú</span>':''}<span class="pd-tm">${hm(m[S.rank])}</span></div><div class="pd-stw">${cofMini(p)}<div class="pd-st"><span class="pd-num">${p}</span></div></div></div>`
  :`<div class="pd-pc p${p} pd-empty"><div class="pd-who"><div class="pd-ring"><div class="av pd-ghost">?</div></div><span class="pd-tm">Libre</span></div><div class="pd-stw">${cofMini(p)}<div class="pd-st"><span class="pd-num">${p}</span></div></div></div>`;
function rkBody(ms){
  const t=ms.slice(0,3),r=ms.slice(3);
  return `<div class="pdm"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="pdmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs></svg>
  <div class="pd-spk" aria-hidden="true"><i style="--x:30%;--y:14%;--d:0s"></i><i style="--x:70%;--y:10%;--d:.7s"></i><i style="--x:22%;--y:42%;--d:1.4s"></i><i style="--x:78%;--y:38%;--d:2.1s"></i><i style="--x:50%;--y:2%;--d:1s"></i></div>
  <div class="pd-pcs">${pdCol(t[1],2)}${pdCol(t[0],1)}${pdCol(t[2],3)}</div><div class="pd-floor" aria-hidden="true"></div>${cofInfo()}</div>${r.length?`<div class="list">${r.map((m,i)=>rkRow(m,i+3)).join('')}</div>`:''}`;
}
function rankView(ms){
  const tabs=[['daily','Hoy'],['weekly','Semana'],['total','Total']];
  ms.sort((a,b)=>b[S.rank]-a[S.rank]);
  const h=`<div class="rkh"><h3><button type="button" class="rkg-btn" data-chart aria-expanded="${rkChart}" aria-controls="rkg" title="${rkChart?'Ocultar':'Ver'} la gráfica">🏆 Ranking<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></h3><div class="rksel">${tabs.map(([k,l])=>`<button type="button" data-rank="${k}" class="${k===S.rank?'on':''}" aria-pressed="${k===S.rank}">${l}</button>`).join('')}</div></div>`;
  if(!ms.length)return h+`<div class="empty">Todavía no hay nadie en el ranking.<br>Empieza a estudiar y serás el primero.</div>`;
  const hg=h+rkgHtml(ms); /* cabecera + gráfica (si está abierta) */
  /* ya estaba en pantalla (repintado de cada 10 s): sin animación de entrada, que si no se repetiría en cada repintado */
  const key='rkOrd:all:'+S.rank,open=!document.querySelector(`#main .rkbody[data-k="${key}"]`),cls=open?'rkbody':'rkbody still';
  const cur=ms.map(m=>({id:m.id,t:m[S.rank]}));
  let prev=null;try{prev=JSON.parse(localStorage.getItem(key))}catch(e){}
  const known=Array.isArray(prev)?prev.filter(p=>p&&ms.some(m=>m.id===p.id)):[];
  const still=ms.filter(m=>known.some(p=>p.id===m.id));
  const moved=known.length>1&&still.some((m,i)=>known[i].id!==m.id);
  if(!moved||matchMedia('(prefers-reduced-motion:reduce)').matches){
    if(open||moved)try{localStorage.setItem(key,JSON.stringify(cur))}catch(e){} /* se guarda al abrir, no en cada repintado */
    return hg+`<div class="${cls}" data-k="${key}">${rkBody(ms)}</div>`}
  const pi=Object.fromEntries(known.map((p,i)=>[p.id,i])),pt=Object.fromEntries(known.map(p=>[p.id,p.t]));
  const old=[...ms].sort((a,b)=>(pi[a.id]??1e9)-(pi[b.id]??1e9)).map(m=>({...m,[S.rank]:pt[m.id]??m[S.rank]}));
  rkA={key,cur,html:rkBody(ms),ot:pt,oi:Object.fromEntries(old.map((m,i)=>[m.id,i])),ni:Object.fromEntries(ms.map((m,i)=>[m.id,i])),ms};
  clearTimeout(rkT0);rkT0=setTimeout(rkSwap,RK_D);
  holdUI(RK_D*2+3500); /* que los repintados automáticos esperen a que acabe la animación */
  return hg+`<div class="${cls}" data-k="${key}">${rkBody(old)}</div>`;
}
function rkSwap(){
  const A=rkA,box=document.querySelector(`#main .rkbody[data-k="${A&&A.key}"]`);rkA=null;if(!A||!box)return; /* te has ido del ranking: se verá la próxima vez */
  const R={};box.querySelectorAll('[data-id]').forEach(e=>{R[e.dataset.id]=e.getBoundingClientRect()});
  box.classList.add('still');box.innerHTML=A.html;
  box.querySelectorAll('[data-id]').forEach(el=>{
    const id=el.dataset.id,o=R[id],m=A.ms[A.ni[id]];if(!o||!m)return;const r=el.getBoundingClientRect();
    const dx=o.left+o.width/2-(r.left+r.width/2),dy=o.top+o.height/2-(r.top+r.height/2),d=A.oi[id]-A.ni[id];
    /* el tiempo cuenta desde el de tu última visita hasta el de ahora */
    const tn=el.querySelector('.pd-tm,.t'),a=A.ot[id],b=m[S.rank];
    if(tn&&a!=null&&a!==b){const t0=performance.now(),st=n=>{if(!tn.isConnected)return;const k=Math.min(1,(n-t0)/RK_D);tn.textContent=hm(Math.round(a+(b-a)*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(st)};tn.textContent=hm(a);requestAnimationFrame(st)}
    if(!d||Math.abs(dx)+Math.abs(dy)<2)return;
    const up=d>0;el.style.zIndex=up?6:5;if(getComputedStyle(el).position==='static')el.style.position='relative';
    /* quien sube da un saltito por arriba; quien baja se hunde un poco */
    el.animate([{transform:`translate(${dx}px,${dy}px)`},{offset:.5,transform:`translate(${dx/2}px,${dy/2+(up?-46:18)}px) scale(${up?1.12:.9})`,opacity:up?1:.7},{transform:'none'}],{duration:RK_D,easing:'cubic-bezier(.5,0,.25,1)'}).onfinish=()=>{el.style.zIndex=''};
    el.insertAdjacentHTML('beforeend',`<span class="rk-mv ${up?'up':'dn'}" aria-hidden="true">${up?'▲':'▼'} ${Math.abs(d)}</span>`);
  });
  const me=A.ms.find(m=>m.me);
  if(me&&A.ni[me.id]<3&&A.oi[me.id]>=3){ /* has entrado en el podio: aviso + confeti */
    const past=A.ms.filter(m=>A.oi[m.id]<A.oi[me.id]&&A.ni[m.id]>A.ni[me.id]).map(m=>esc(m.nick));
    setTimeout(()=>{if(!box.isConnected)return;const w=box.querySelector(`.pd-who[data-id="${me.id}"]`);
      box.insertAdjacentHTML('afterbegin',`<div class="rk-toast" role="status"><b>🎉 ¡Has subido al podio!</b>${past.length?`<span>Has adelantado a ${past.join(' y ')}</span>`:''}</div>`);
      if(w){const c=['#fbbf24','#f472b6','#60a5fa','#34d399','#a78bfa','#f87171'];let s='';
        for(let i=0;i<26;i++){const g=Math.random()*Math.PI*2,v=60+Math.random()*90;s+=`<b style="--x:${(Math.cos(g)*v).toFixed(0)}px;--y:${(Math.sin(g)*v-50).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;background:${c[i%6]};animation-delay:${(Math.random()*.12).toFixed(2)}s"></b>`}
        w.insertAdjacentHTML('beforeend',`<i class="rk-cf" aria-hidden="true">${s}</i>`)}},RK_D-150)}
  try{localStorage.setItem(A.key,JSON.stringify(A.cur))}catch(e){}
}
function hdr(){const e=$('#mename');if(e)e.innerHTML=esc(S.nick||'Tu nombre')+(S.nick?rkT(stats().total):'')}
const NAVV=['study','stats','group'];let lastKey='';
function render(){
  if(MINI)S.view='study';
  setAcc();
  const nv=$('#nav');nv.style.setProperty('--i',Math.max(0,NAVV.indexOf(S.view)));
  nv.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.view));
  $('#meav').textContent=S.nick?bb(S.nick):'?';$('#meav').style.background=S.color;hdr();{const h=S.hh?'':hatOf(),e=$('#meav');if(h)e.dataset.hat=h;else delete e.dataset.hat}
  syncListeners();
  const mn=$('#main'),html=S.view==='study'?study():S.view==='stats'?statsView():group();
  if(statTip){statTip.remove();statTip=null}
  if(mn._h!==html){mn.innerHTML=html;mn._h=html} /* si no cambió nada, no se toca el DOM: no se corta el scroll ni se reinician animaciones */
  segAnim();
  if(S.view==='study')paint();
  if(MINI){const c=document.querySelector('.chip.on');if(c)c.scrollIntoView({inline:'nearest',block:'nearest'})}
  if(S.view==='group'&&S.gv==='friends')fixTrain();
}

function openTodayAdjust(){
  const d=$('#dlg'),tk=dk(),st=S.hist[tk]||{};
  const subsToday=IDS.filter(i=>st[i]>0).sort((a,b)=>st[b]-st[a]);
  if(!subsToday.length){
    toast('Hoy no has estudiado nada aún');
    return;
  }
  d.innerHTML=`<h2>Restar tiempo de hoy</h2>
  <div class="hint" style="text-align:left;margin-bottom:12px">Elige la asignatura y los minutos a restar (solo resta, nunca suma).</div>
  <label style="margin-bottom:8px">Asignatura<select id="adj-sub">${subsToday.map(i=>`<option value="${i}">${SUBJ[i].n} (${hm(st[i])})</option>`).join('')}</select></label>
  <label style="margin-bottom:16px">Minutos a restar<input id="adj-min" type="number" min="1" max="1440" placeholder="Ej: 30" style="width:100%"></label>
  <div class="acts"><button class="ghost" id="dcl">Cancelar</button><button class="mini" id="aok">Restar</button></div>`;
  d.open||d.showModal();
  $('#dcl').onclick=()=>d.close();
  $('#aok').onclick=()=>{const sid=$('#adj-sub').value;const raw=$('#adj-min').value.trim();const min=parseInt(raw,10);if(!raw||isNaN(min)||min<1){toast('Escribe minutos válidos (1-1440)');return}adjustToday(sid,min);d.close()};
}
function adjustToday(sid,min){
  if(liveM){toast('El cronómetro está en marcha en otro dispositivo: pausa primero para restar tiempo');return}
  if(min<1||min>1440){toast('Minutos inválidos');return}
  const tk=dk(),st=S.hist[tk]||{};
  const delta=min*60;
  const old=st[sid]||0;
  if(delta>old){toast(`No puedes restar más de ${hm(old)}`);return}
  /* La resta se apunta en el contador de restas de este dispositivo (r): al sincronizar solo se quitan estos minutos.
     Antes esta versión del día entero ganaba a la de la nube y se perdía lo estudiado en otro dispositivo. q (viernes antes de las 14:00) se ajusta solo (deriveDay). */
  const e=S.hist[tk],rr=e.r||(e.r={}),m=rr[LIVE_DEV]||(rr[LIVE_DEV]={});
  m[sid]=(m[sid]||0)+delta;deriveDay(e);
  S.tot[sid]=Math.max(0,(S.tot[sid]||0)-(old-(e[sid]||0)));
  save(true);render();sync(true);
  toast(`−${hm(delta)} en ${SUBJ[sid].n}`);
  openTodayAdjust();
}

/* ---------- Ajustes ---------- */
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;});

/* Cosméticos: tarjetas de rango y sombreros. Se elige qué equipar; lo equipado lo ven también los demás. */
/* Secciones desplegables de cosméticos (abiertas/cerradas se recuerdan mientras no recargues) y desactivables: sin rango especial (Naturales) · sin sombrero · sin fondo */
const cosOpen={r:false,h:false,b:false};
function cosSection(eq,hat,bg,hr,hh){
  const tot=stats().total,ri=rankOf(tot),cur=eqRank(tot,eq),hc=hatOf(hat),bc=bgOf(bg),nm=bb(S.nick||'A');
  const ownH=HATS.filter(h=>h.own()),ownB=BGS.filter(b=>b.own()),ownR=RANKS.map((x,i)=>({x,i})).filter(o=>o.i<=ri); /* incluye Naturales (i=0): se puede equipar como cualquier otra */
  /* Cabecera: título desplegable + interruptor SIEMPRE visible (no hace falta abrir la sección para desactivarla) */
  const head=(k,t,n,on,off)=>`<div class="cosg"><button type="button" class="cosfold" data-cos-fold="${k}" aria-expanded="${cosOpen[k]}"><span class="cosh">${t}${on?' · '+n:' · '+off}</span><i class="cosch${cosOpen[k]?' op':''}">▾</i></button><button type="button" class="swt${on?' on':''}" data-cos-on="${k}" role="switch" aria-checked="${on}" aria-label="Activar ${t.toLowerCase()}"></button></div>`;
  const none=t=>`<div class="cosnone">${t}</div>`;
  const rOn=!hr,hOn=!hh,bOn=bg!==''; /* interruptores = ver (o no) las tarjetas/sombreros de todos · las listas = lo que llevas tú */
  /* Las listas se ven aunque estén «desactivadas»: Naturales y «Sin sombrero» son justo ese estado, y desde aquí se puede salir de él */
  return `${head('r','Tarjetas de perfil',ownR.length+ownB.length,rOn,'ocultas para todos')}
  ${cosOpen.r?`<div class="cosl">${ownR.map(({x,i})=>`<button type="button" class="cosr${i===cur&&bc===''?' cu':''}" data-eq="${i}" aria-pressed="${i===cur&&bc===''}"><div class="rkb bg${i}">${x.s}</div><div class="n"><b>${x.n}</b><small>${i===cur&&bc===''?'Equipada':'Toca para equipar'}</small></div><span class="rks">${i===cur&&bc===''?'✓':''}</span></button>`).join('')}${ownB.map(b=>`<button type="button" class="cosr${b.id===bc?' cu':''}" data-bg-eq="${b.id}" aria-pressed="${b.id===bc}"><div class="bgth"${bgA(b.id)}></div><div class="n"><b>${b.n}</b><small>${b.id===bc?'Equipado':'Toca para equipar'}</small></div><span class="rks">${b.id===bc?'✓':''}</span></button>`).join('')}</div>`:''}
  <div style="margin-top:14px"></div>${head('h','Sombreros',ownH.length,hOn,'ocultos para todos')}
  ${cosOpen.h?`<div class="cosl"><button type="button" class="cosr${hc===''?' cu':''}" data-hat-eq="none" aria-pressed="${hc===''}"><div class="av cosav" style="background:${S.color}">${nm}</div><div class="n"><b>Sin sombrero</b><small>${hc===''?'Equipado':'Toca para equipar'}</small></div><span class="rks">${hc===''?'✓':''}</span></button>${ownH.length?ownH.map(h=>`<button type="button" class="cosr${h.id===hc?' cu':''}" data-hat-eq="${h.id}" aria-pressed="${h.id===hc}"><div class="av cosav" data-hat="${h.id}" style="background:${S.color}">${nm}</div><div class="n"><b>${h.n}</b><small>${h.id===hc?'Equipado':'Toca para equipar'}</small></div><span class="rks">${h.id===hc?'✓':''}</span></button>`).join(''):none('Aún no tienes ningún sombrero.')}</div>`:''}
  <div style="margin-top:14px"></div><button type="button" class="tgset" data-tag-edit="1">${tagChip().replace('class="xtag"','class="xtag xsm"')}<span><b>Etiqueta exclusiva</b><small>${tagOwned()?(S.tgh?'Oculta · toca para cambiarlo':'Sale mientras estudias · toca para cambiarlo'):'🔒 Se consigue con 30 días de racha'}</small></span><i>›</i></button>`;
}
function settings(){
  const d=$('#dlg'),acc=fb.acct;
  d.onkeydown=null;
  const subs=new Set(S.subs),crs=new Set(S.crs);
  const isStandalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
  const canInstall=deferredPrompt&&!isStandalone;
  d.innerHTML=`<h2>Perfil y ajustes</h2>
  ${canInstall?`<div class="acct" style="background:var(--soft);border-color:var(--acc)"><b>Instalar MatEstudi</b><div class="hint" style="text-align:left;margin:2px 0 0">Instala la app para acceso rápido y uso offline.</div>
  <div class="acts"><button class="mini" id="inst">Instalar</button></div></div>`:''}
  <div class="acct">${acc
    ?`<b>Sesión iniciada</b><div class="hint" style="text-align:left;margin:2px 0 0">Tu progreso se guarda en tu cuenta y se restaura al entrar desde cualquier dispositivo.</div>
    <div class="acts"><button class="ghost" id="cpw">Cambiar contraseña</button><button class="ghost" id="lo">Cerrar sesión</button></div>`
    :`<b>Sin cuenta</b><div class="hint" style="text-align:left;margin:2px 0 0">Crea una cuenta para guardar tu progreso y recuperarlo en cualquier dispositivo.</div>
    <div class="acts"><button class="mini" id="reg">Crear cuenta</button><button class="ghost" id="log">Entrar</button></div>`}</div>
  ${S.nick||acc?`<label for="pn">Nombre de usuario</label><input type="text" id="pn" value="${esc(S.nick)}" maxlength="20"${S.nick?'':' placeholder="Elige un nombre"'}><small class="sm" id="pn-hint"${S.nick?'':' style="color:#ef4444"'}>${!S.nick?'Tu nombre ya no está disponible: elige otro para volver a salir en el ranking. Tu progreso sigue guardándose en tu cuenta.':acc?'Tu nombre en el ranking. Cambia cuando quieras (si está libre).':'Es tu nombre en el ranking.'}</small><button type="button" class="ghost sm" id="pn-save" style="margin-top:6px">Guardar nombre</button>`:`<div class="hint" style="text-align:left;margin-top:12px">Tu nombre en el ranking es tu nombre de usuario: crea una cuenta para aparecer en la comunidad.</div>`}
  <label>Reductores de racha</label>${redSection()}
  <label>Curso</label><div class="sjs">${Object.keys(GR).map(g=>`<button type="button" class="sj${crs.has(g)?' on':''}" data-cr="${g}" style="--c:var(--acc)">${GR[g].n}</button>`).join('')}</div>
  <label>Asignaturas</label><div class="subs">${Object.keys(GR).map(g=>`<div data-sgp="${g}"${crs.has(g)?'':' hidden'}><div class="sgh"><span>${GR[g].n}</span><button type="button" class="tgl" data-gt="${g}">Marcar todas</button></div><div class="sjs">${IDS.filter(i=>SUBJ[i].g===g).map(i=>`<button type="button" class="sj${subs.has(i)?' on':''}" data-sj="${i}" style="--c:${SUBJ[i].c}">${SUBJ[i].n}</button>`).join('')}</div></div>`).join('')}</div>
  <label>Color</label><div class="cols">${SPECTRUM.map(c=>`<button type="button" data-col="${c}" class="${c===S.color?'on':''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
  <div class="gr2"><div><label for="gd">Meta diaria (h)</label><input type="number" id="gd" min="1" max="24" value="${S.goalD}"></div><div><label for="gw">Meta semanal (h)</label><input type="number" id="gw" min="1" max="168" value="${S.goalW}"></div></div>
  <label>Cosméticos</label><div class="cosw">${cosSection(S.eq,S.hat,S.bg,S.hr,S.hh)}</div>
  <label>Pomodoro</label><div class="trow"><span>Activar temporizador Pomodoro</span><button type="button" class="swt${S.pomo?' on':''}" data-tg="po" role="switch" aria-checked="${S.pomo}"></button></div>
  <div class="gr2" id="pms"${S.pomo?'':' hidden'}><div><label for="pw">Estudio (min)</label><input type="number" id="pw" min="1" max="180" value="${S.pw}"></div><div><label for="pb">Descanso (min)</label><input type="number" id="pb" min="1" max="60" value="${S.pb}"></div></div>
  <div class="acts"><button class="ghost" id="dcl">Cerrar</button><button class="mini" id="ok">Guardar</button></div>`;
  d.open||d.showModal();
  let col=S.color,po=S.pomo,eq=S.eq,hat=S.hat,bg=S.bg,hr=!!S.hr,hh=!!S.hh;const pv={r:null,h:null,b:null}; /* pv: lo que tenías equipado antes de desactivar, para recuperarlo al volver a activar */
  /* Los cosméticos se guardan al instante al equiparlos (antes solo con «Guardar»: si cerrabas el diálogo de otra forma, volvía el anterior) */
  const cosNow=()=>{S.eq=eq;S.hr=hr;S.hh=hh;S.hat=hat;S.bg=bg;S.cosAt=Date.now();save(true);render();sync(true)};
  const sync2=()=>d.querySelectorAll('[data-sj]').forEach(b=>b.classList.toggle('on',subs.has(b.dataset.sj)));
  d.onclick=e=>{
    const tg=e.target.closest('[data-tg]');if(tg){
      po=!po;tg.classList.toggle('on',po);tg.setAttribute('aria-checked',po);$('#pms').hidden=!po;return}
    if(e.target.closest('[data-tag-edit]'))return tagDlg();
    const cf=e.target.closest('[data-cos-fold]');if(cf){cosOpen[cf.dataset.cosFold]=!cosOpen[cf.dataset.cosFold];d.querySelector('.cosw').innerHTML=cosSection(eq,hat,bg,hr,hh);return}
    const co=e.target.closest('[data-cos-on]');if(co){const k=co.dataset.cosOn;if(k==='r')hr=!hr;else if(k==='h')hh=!hh;else{if(bg!==''){pv.b=bg;bg=''}else bg=pv.b}cosNow();d.querySelector('.cosw').innerHTML=cosSection(eq,hat,bg,hr,hh);return}
    const q=e.target.closest('[data-eq]');if(q&&!q.disabled){eq=q.dataset.eq==='auto'?null:+q.dataset.eq;bg='';cosNow();d.querySelector('.cosw').innerHTML=cosSection(eq,hat,bg,hr,hh);return}
    const hq=e.target.closest('[data-hat-eq]');if(hq&&!hq.disabled){hat=hq.dataset.hatEq==='none'?'':hq.dataset.hatEq;cosNow();d.querySelector('.cosw').innerHTML=cosSection(eq,hat,bg,hr,hh);return}
    const bq=e.target.closest('[data-bg-eq]');if(bq&&!bq.disabled){bg=bq.dataset.bgEq==='none'?'':bq.dataset.bgEq;cosNow();d.querySelector('.cosw').innerHTML=cosSection(eq,hat,bg,hr,hh);return}
    const c=e.target.closest('[data-col]');if(c){col=c.dataset.col;d.querySelectorAll('[data-col]').forEach(b=>b.classList.toggle('on',b===c));return}
    const cr=e.target.closest('[data-cr]');if(cr){const g=cr.dataset.cr,ids=IDS.filter(i=>SUBJ[i].g===g);
      if(crs.has(g)){if(crs.size>1){crs.delete(g);ids.forEach(i=>subs.delete(i));if(!IDS.some(i=>subs.has(i)&&crs.has(SUBJ[i].g)))IDS.filter(i=>crs.has(SUBJ[i].g)).forEach(i=>subs.add(i))}else toast('Debes tener al menos un curso')}else{crs.add(g);ids.forEach(i=>subs.add(i))}
      d.querySelectorAll('[data-cr]').forEach(b=>b.classList.toggle('on',crs.has(b.dataset.cr)));d.querySelectorAll('[data-sgp]').forEach(b=>b.hidden=!crs.has(b.dataset.sgp));sync2();return}
    const j=e.target.closest('[data-sj]');if(j){const i=j.dataset.sj;if(subs.has(i)){if(subs.size>1)subs.delete(i);else toast('Debes tener al menos una asignatura')}else subs.add(i);sync2();return}
    const t=e.target.closest('[data-gt]');if(t){const ids=IDS.filter(i=>SUBJ[i].g===t.dataset.gt),all=ids.every(i=>subs.has(i));ids.forEach(i=>all?subs.delete(i):subs.add(i));if(!subs.size)ids.forEach(i=>subs.add(i));sync2()}
  };
  $('#dcl').onclick=()=>d.close();
  if(canInstall){$('#inst').onclick=async()=>{deferredPrompt.prompt();const{outcome}=await deferredPrompt.userChoice;if(outcome==='accepted')toast('Instalando...');deferredPrompt=null;settings();}}
  if(acc){$('#cpw').onclick=pwDlg;$('#lo').onclick=logout}
  else{$('#reg').onclick=()=>authDlg('reg');$('#log').onclick=()=>authDlg('log')}
  if($('#pn-save'))$('#pn-save').onclick=async()=>{
    const raw=$('#pn').value.trim().replace(/\s+/g,' ');
    const err=nickErr(raw);
    if(err)return $('#pn-hint').textContent=err,$('#pn-hint').style.color='#ef4444';
    if(raw===S.nick)return $('#pn-hint').textContent='Sin cambios',$('#pn-hint').style.color='var(--mut)';
    const res=await claimNick(raw);
    if(res==='taken')return $('#pn-hint').textContent='Ese nombre ya está en uso',$('#pn-hint').style.color='#ef4444';
    if(res==='error')return $('#pn-hint').textContent='Error comprobando nombre',$('#pn-hint').style.color='#ef4444';
    const old=S.nick;
    await releaseNick(old,raw);
    S.nick=raw;nickLost=false;lastPrSig='';lastProfSig='';
    await updateProfileNick(raw);
    save(true);render();sync(true);
    $('#pn-hint').textContent='Nombre guardado';$('#pn-hint').style.color='#22c55e';
    setTimeout(()=>{$('#pn-hint').textContent=fb.acct?'Tu nombre en el ranking. Cambia cuando quieras (si está libre).':'Es tu nombre en el ranking.';$('#pn-hint').style.color=''},2000);
  };
  $('#ok').onclick=()=>{const cs0=cosSig(),np=Math.min(180,Math.max(1,num($('#pw').value)||50)),nb=Math.min(60,Math.max(1,num($('#pb').value)||10)),chg=np!==S.pw||nb!==S.pb;S.eq=eq;S.hr=hr;S.hh=hh;S.hat=hat;S.bg=bg;S.pomo=po;S.pw=np;S.pb=nb;applyPomo();
    if(S.mode==='pomo'&&(!po||chg)){finish();if(!po)S.mode='free'}else if(S.mode!=='pomo'){S.phase=0;S.rem=POMO[0]}
    S.crs=Object.keys(GR).filter(g=>crs.has(g));S.subs=IDS.filter(i=>subs.has(i)&&crs.has(SUBJ[i].g));if(!S.subs.length)S.subs=IDS.filter(i=>crs.has(SUBJ[i].g)); /* nunca sin asignaturas */
    if(!S.subs.includes(S.sel)&&S.sel!=='otros'&&!S.run)S.sel=S.subs[0];if(!userGroups().includes(S.cg))S.cg='';S.color=col;if(cosSig()!==cs0)S.cosAt=Date.now();S.goalD=Math.min(24,num($('#gd').value)||3);S.goalW=Math.min(168,num($('#gw').value)||15);save(true);d.close();render();sync(true);toast('Guardado')};
}

/* ---------- Eventos ---------- */
document.addEventListener('click',e=>{
  const t=e.target,q=s=>t.closest(s);let x;
  if(MINI&&(q('[data-stk]')||q('#today-card')))return; /* en el notch no se abren diálogos grandes */
  if((x=q('#nav button')))return S.view=x.dataset.v,render();
  if((x=q('[data-sub]'))){if(S.run)return toast('Pausa el cronómetro para cambiar de asignatura');S.sel=x.dataset.sub;save();liveMark();return render()}
  if(q('#full')){const m=window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.notch;return m?m.postMessage('openFull'):window.open(location.pathname,'_blank')}
  if(q('#go')){initNotif(true);return toggle()}
  if(q('#fin'))return finishAsk();
  if((x=q('[data-ses]')))return sesDlg(x.dataset.ses);
  if(q('[data-rk]'))return rkOpen=!rkOpen,render();
  if((x=q('[data-mode]'))){if(S.run)return toast('Pausa el cronómetro para cambiar de modo');S.mode=x.dataset.mode;S.cur=0;S.phase=0;S.rem=POMO[0];save();liveMark();return render()}
  if((x=q('[data-range]')))return S.range=+x.dataset.range,save(),render();
    if((x=q('[data-wo]')))return wrapOff+=+x.dataset.wo,render();
  if(q('[data-wrep]'))return openStory();
  if((x=q('[data-gv]'))){S.gv=x.dataset.gv;render()}
  if((x=q('[data-rank]')))return S.rank=x.dataset.rank,render();
  if(q('[data-chart]'))return rkChart=!rkChart,rkgF=null,rkgSel='',render();
  if((x=q('[data-line]')))return rkgSel=rkgSel===x.dataset.line?'':x.dataset.line,render();
  if(q('[data-reg]'))return authDlg('reg');
  if(q('[data-open]')||q('#me'))return settings();
  if(q('[data-stk]'))return stkMenu(); /* Quiz Diario o Recompensas de racha (racha.js) */
  if(q('#today-card'))return openTodayAdjust();
});
let statTip=null;
/* Constancia: tocar/clic en una barra muestra el tiempo del día por asignatura */
let dayTip=null,dayTipK=null,dayTipT=0;
const hideDayTip=()=>{if(dayTip){dayTip.remove();dayTip=null;dayTipK=null}clearTimeout(dayTipT)};
function showDayTip(col){
  const cm=col.dataset.cmd,k=cm||col.dataset.wd,same=dayTipK===k;hideDayTip();if(same)return; /* cm: casilla de la racha comunitaria (solo las horas) */
  const v=S.hist[k]||{},rows=IDS.filter(i=>(v[i]||0)>0).sort((a,b)=>v[b]-v[a]),tot=day(k);
  const t=DF.wdlm.format(kd(k));
  dayTip=document.createElement('div');dayTipK=k;dayTip.className='stat-tooltip day-tip';
  dayTip.innerHTML=`<strong>${cap1(t)}</strong><b>${hm(cm?+col.dataset.sec:tot)}</b>`+(cm?'':rows.length?rows.map(i=>`<div class="dtr"><i style="background:${SUBJ[i].c}"></i><span>${esc(SUBJ[i].n)}</span><em>${hm(v[i])}</em></div>`).join(''):'<br><small>Sin estudio</small>');
  document.body.append(dayTip);
  const r=(col.querySelector(cm?'i':'.stat-bar')||col).getBoundingClientRect(),w=dayTip.offsetWidth,m=8;
  const cx=Math.min(innerWidth-m-w/2,Math.max(m+w/2,r.left+r.width/2));
  dayTip.style.left=cx+'px';dayTip.style.top=Math.max(m,r.top-8)+'px';
  dayTip.style.setProperty('--ax',(r.left+r.width/2-cx)+'px');
  dayTipT=setTimeout(hideDayTip,5000);
}
document.addEventListener('click',e=>{const c=e.target.closest('.week>div[data-wd],.cmchk>[data-cmd]');if(c)showDayTip(c);else hideDayTip()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideDayTip();else if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.week>div[data-wd],.cmchk>[data-cmd]')){e.preventDefault();showDayTip(e.target)}});
addEventListener('scroll',hideDayTip,{passive:true,capture:true});
addEventListener('resize',hideDayTip);
document.addEventListener('mouseover',e=>{
  if(!matchMedia('(hover:hover)').matches)return; /* en táctil el «mouseover» simulado dejaba el cuadro pegado */
  const sb=e.target.closest('.stat-bar');if(!sb||sb.closest('.week'))return;
  let title='',val=sb.dataset.val||'',sub='';
  if(sb.dataset.sub){title=SUBJ[sb.dataset.sub].n;sub=`${sb.dataset.pct}% del total`}
  else if(sb.dataset.hour){title=sb.dataset.hour;sub='Esta semana'}
  else if(sb.dataset.day){title=sb.dataset.day;sub=''}
  else if(sb.dataset.pct){sub=`${sb.dataset.pct}% de la meta`}
  statTip=document.createElement('div');statTip.className='stat-tooltip';
  statTip.innerHTML=`<strong>${title}</strong>${val}${sub?'<br><small>'+sub+'</small>':''}`;
  document.body.append(statTip);
  positionTip(sb);
},true);
document.addEventListener('mouseout',e=>{if(e.target.closest('.stat-bar')||e.target===statTip)return;if(statTip){statTip.remove();statTip=null}},true);
document.addEventListener('mousemove',e=>{if(statTip)positionTip(e.target.closest('.stat-bar')||statTip)});
function positionTip(el){
  if(!statTip||!el)return;
  const r=el.getBoundingClientRect();
  statTip.style.left=(r.left+r.width/2)+'px';
  statTip.style.top=(r.top-8)+'px';
}
document.addEventListener('change',e=>{const g=e.target.id;if(g==='qd'||g==='qw'){const mx=g==='qd'?24:168,v=Math.min(mx,Math.max(1,num(e.target.value)||1));g==='qd'?S.goalD=v:S.goalW=v;save(true);return render()}
  });
/* Atajos 1/2/3: cambiar entre Estudiar, Estadísticas y Comunidad (sin diálogos abiertos ni escribiendo en un campo) */
const navKey=e=>!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.repeat&&!$('#dlg').open&&!stOpen&&!e.target.closest('input,textarea,select,[contenteditable]');
document.addEventListener('keydown',e=>{
  const v={'1':'study','2':'stats','3':'group'}[e.key];
  if(!v||!navKey(e))return;
  e.preventDefault();
  if(S.view!==v){S.view=v;render()}
});
/* Flechas izq/der en Comunidad: Amigos, Ranking, Objetivo, Recap */
const grpKey=e=>!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.repeat&&!$('#dlg').open&&!stOpen&&!e.target.closest('input,textarea,select,[contenteditable]')&&S.view==='group';
document.addEventListener('keydown',e=>{
  if(!grpKey(e))return;
  if(e.key==='ArrowLeft'){e.preventDefault();const i=GV.findIndex(x=>x[0]===S.gv);if(i>0){S.gv=GV[i-1][0];render()}}
  else if(e.key==='ArrowRight'){e.preventDefault();const i=GV.findIndex(x=>x[0]===S.gv);if(i<GV.length-1){S.gv=GV[i+1][0];render()}}
});
/* Espacio: iniciar/pausar el cronómetro (solo en la vista Estudiar, sin diálogos abiertos ni escribiendo en un campo) */
const spaceOk=e=>e.code==='Space'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&S.view==='study'&&!$('#dlg').open&&!e.target.closest('input,textarea,select,[contenteditable]');
document.addEventListener('keydown',e=>{if(!spaceOk(e))return;e.preventDefault();if(!e.repeat)toggle()});
document.addEventListener('keyup',e=>{if(spaceOk(e))e.preventDefault()}); // evita que un botón enfocado también se "pulse" al soltar la barra
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)appOpenTime=Date.now();
  if(S.run){last=Date.now()-Math.min(Date.now()-last,864e5)}
});

setInterval(()=>{if(S.view==='group'&&!S.run)softRender()},15000); // refresca 'hace X min' aunque tu cronómetro esté parado
setInterval(()=>{if(document.hidden)return;document.querySelectorAll('.el[data-s]').forEach(e=>e.textContent=clock((sNow()-e.dataset.s)/1000))},1000);
/* Cerrar cualquier diálogo al pulsar en el fondo difuminado (fuera de la caja) */
(function(){
  const d=$('#dlg');let down=false;
  const out=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
  d.addEventListener('pointerdown',e=>{down=e.target===d&&out(e)});
  d.addEventListener('click',e=>{if(down&&e.target===d&&out(e))d.close();down=false});
})();
/* Arranque: primero se retoma el cronómetro si la app se cerró con él en marcha (core.js, runRestore), luego se conecta con la nube */
load();render();runRestore().catch(e=>console.warn('Cronómetro:',e)).finally(()=>{render();initFb()});initNotif();
