/* ---------- Gráfica del ranking: horas acumuladas a lo largo del tiempo (Hoy / Semana / Total) ----------
   Se abre pulsando «🏆 Ranking». Datos:
   - Horas del día: S.tl (tramos de 15 min, los apunta core.js) y, de los demás, gs.tl de su perfil.
   - Días pasados: dl (últimos 45 días) y ww (últimas 9 semanas) de cada perfil.
   El último punto de cada línea coincide siempre con el tiempo que sale en el ranking. */
let rkChart=false,rkgD=null,rkgF=null,rkgSel='',rkgRange='';
const TL_SLOT=900,TL_DAYS=9,RKG_MAX=12,RKG_WIN=63,RKG_W=360,RKG_H=250,RKG_R=42,RKG_B=22,RKG_T=10,RKG_L=8;
const RKG_PAL=['#ef4444','#f97316','#eab308','#84cc16','#14b8a6','#0ea5e9','#6366f1','#a855f7','#ec4899','#78716c','#15803d','#1d4ed8'];

/* ----- registro por tramos: tl = {día:{dispositivo:{tramo:segundos}}} ----- */
const tlKeys=o=>Object.keys(o||{}).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-TL_DAYS);
function tlAdd(at,s,dev){
  const k=dk(lnow(at)),tl=S.tl||(S.tl={});
  if(!tl[k]){tl[k]={};Object.keys(tl).sort().slice(0,-TL_DAYS).forEach(x=>delete tl[x])}
  if(!tl[k])return; /* un día demasiado antiguo */
  const m=tl[k][dev]||(tl[k][dev]={}),d=lnow(at);
  let t=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();
  while(s>0){const i=Math.min(95,Math.floor(t/TL_SLOT)),u=i===95?s:Math.min(s,(i+1)*TL_SLOT-t);m[i]=Math.min(TL_SLOT,(m[i]||0)+u);s-=u;t+=u}
}
function tlClean(o){
  const r={};
  tlKeys(o).forEach(k=>{const day={};Object.keys(o[k]||{}).filter(d=>DEV_RE.test(d)).slice(0,30).forEach(d=>{const m={};
    Object.keys(o[k][d]||{}).forEach(i=>{const n=+i,v=num(o[k][d][i],TL_SLOT);if(Number.isInteger(n)&&n>=0&&n<96&&v)m[n]=v});day[d]=m});r[k]=day});
  return r;
}
function tlMerge(a,b){
  const x=a||{},y=b||{},r={};
  tlKeys({...x,...y}).forEach(k=>{r[k]=maxDev(x[k],y[k])});
  return r;
}
/* Los tramos de un día sumando todos los dispositivos: {tramo:segundos} */
function tlDay(k){
  const o={};Object.values((S.tl||{})[k]||{}).forEach(m=>{for(const i in m)o[i]=Math.min(TL_SLOT,(o[i]||0)+m[i])});return o;
}
/* Lo que se publica en el perfil: la semana en curso, en minutos («AAAA-MM-DD|tramo:min,…») */
function tlOut(){
  const a=dk(weekFri());
  return tlKeys(S.tl).filter(k=>k>=a).map(k=>k+'|'+Object.entries(tlDay(k)).map(([i,v])=>i+':'+Math.round(v/60)).filter(x=>!x.endsWith(':0')).join(','));
}

/* ----- datos de cada persona ----- */
function rkgSrc(m){
  if(m.me){
    const days={},h=S.hist;Object.keys(h).forEach(k=>{days[k]=(h[k]&&h[k].t)||0});
    return {slots:tlDay,days,extra:0,pub:Date.now()};
  }
  const u=fb.users[m.id]||{},gs=Object.values(u.gs||{}),tl={},days={};
  const raw=(gs.find(x=>x&&Array.isArray(x.tl))||{}).tl||[];
  raw.slice(0,TL_DAYS).forEach(x=>{const[k,l]=String(x).split('|');const o=tl[k]={};String(l||'').split(',').forEach(p=>{const[i,v]=p.split(':').map(Number);if(i>=0&&i<96&&v>0)o[i]=Math.min(TL_SLOT,v*60)})});
  (Array.isArray(u.ww)?u.ww:[]).forEach(w=>{if(!w||!/^\d{4}-\d{2}-\d{2}$/.test(w.k)||!Array.isArray(w.d))return;const x=kd(w.k);for(let i=0;i<w.d.length;i++){const s=num(w.d[i],86400);if(s)days[dk(x)]=s;x.setDate(x.getDate()+1)}});
  const dl=parseDl((gs.find(x=>x&&x.dl)||{}).dl);
  Object.keys(dl).forEach(k=>{days[k]=Math.max(days[k]||0,dl[k]*60)});
  const today=u.todayDateKey===dk()?num(u.todaySeconds,86400):0;
  if(today)days[dk()]=today;
  return {slots:k=>tl[k]||{},days,extra:Math.max(0,m.daily-today),pub:Math.min(Date.now(),u.updatedAt||Date.now())};
}
const dayT=k=>kd(k).getTime()+DAY_OFF; /* las 4:00 con las que empieza el día k */
const rkgKeyList=(first,now)=>{const keys=[],d=new Date(first);for(;d.getTime()<=now;d.setDate(d.getDate()+1))keys.push(dk(lnow(d.getTime())));return keys};
/* Puntos [instante, segundos acumulados]. unk = hasta cuándo no se sabe a qué hora estudió (línea discontinua) */
function rkgKnots(m,range,now,first,src,keys,keyEnds){
  src=src||rkgSrc(m);const total=m[range],pv=Math.max(0,total-src.extra),P=[];let unk=0,last=0,begin=0;
  const add=(t,v)=>{last=Math.max(last,Math.min(t,now));P.push([last,v])};
  const slotsOf=(k,from,to)=>Object.entries(src.slots(k)).map(([i,v])=>[+i,v]).filter(([i])=>i>=from&&i<to).sort((a,b)=>a[0]-b[0]);
  const sum=a=>a.reduce((x,y)=>x+y[1],0);
  const walk=(k,list,cum,f)=>{list.forEach(([i,v])=>{const t=dayT(k)+i*TL_SLOT*1000,end=Math.max(t,Math.min(t+TL_SLOT*1000,src.pub));
    add(t,cum);cum+=v*f;add(end,cum)});return cum};
  if(range==='daily'){
    const k=dk(),L=slotsOf(k,0,96),s=sum(L),f=s>pv?pv/s:1,miss=pv-s*f;
    begin=L.length?dayT(k)+L[0][0]*TL_SLOT*1000:0;
    if(miss>=300)unk=begin||now;
    add(begin||now,miss);walk(k,L,miss,f);
  }else if(range==='weekly'){
    const s0=weekFri(),list=[];
    for(let i=0;i<8;i++){const k=dk(addD(s0,i));if(dayT(k)>now)break;
      const L=slotsOf(k,i===0?CUT/15:0,i===7?CUT/15:96);list.push({k,L,d:i===0?0:src.days[k]||0,i})}
    const rest=list.reduce((a,x)=>a+x.d,0),f=rest>pv?pv/rest:1;
    list.forEach(x=>{x.d=x.i===0?Math.max(0,pv-rest*f):x.d*f});
    let cum=0;add(first,0);
    list.forEach(x=>{const s=sum(x.L),g=s>x.d?x.d/s:1,a=x.i===0?first:dayT(x.k);
      add(a,cum);walk(x.k,x.L,cum,g);cum+=x.d;add(Math.min(dayT(x.k)+864e5,Math.max(src.pub,a)),cum)});
  }else{
    const ks=keys||rkgKeyList(first,now);
    const s=ks.reduce((a,k)=>a+(src.days[k]||0),0),f=s>pv?pv/s:1;
    let cum=pv-s*f;add(first,cum);
    ks.forEach((k,i)=>{cum+=(src.days[k]||0)*f;add(keyEnds?keyEnds[i]:dayT(k)+864e5,cum)});
  }
  if(src.extra){add(now-src.extra*1000,pv)}
  add(now,total);
  return {P,unk,begin};
}
function rkgAt(P,t){
  if(t<=P[0][0])return P[0][1];
  let lo=0,hi=P.length-1;
  while(lo<hi){const mid=(lo+hi+1)>>1;if(P[mid][0]<=t)lo=mid;else hi=mid-1}
  const a=P[lo],b=P[lo+1];return !b?a[1]:a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1);
}
function rkgData(ms,range){
  const now=Date.now();
  let top=ms.filter(m=>m[range]>0).sort((a,b)=>b[range]-a[range]);
  if(top.length>RKG_MAX){const me=top.slice(RKG_MAX).find(m=>m.me);top=top.slice(0,me?RKG_MAX-1:RKG_MAX);if(me)top.push(me)}
  if(!top.length)return null;
  let first=0;
  const srcs=new Map();
  if(range==='weekly')first=weekFri().getTime()+CUT*6e4+DAY_OFF;
  if(range==='total'){
    const min=dayT(dk(addD(lnow(now),1-RKG_WIN)));let old=now;
    top.forEach(m=>{const src=rkgSrc(m);srcs.set(m,src);Object.entries(src.days).forEach(([k,v])=>{if(v>0&&dayT(k)<old)old=dayT(k)})});
    first=Math.max(min,Math.min(old,dayT(dk())-864e5));
  }
  const keyList=range==='total'?rkgKeyList(first,now):null,keyEnds=keyList&&keyList.map(k=>dayT(k)+864e5);
  const used=new Set(),rows=top.map(m=>{
    const color=[m.color,...RKG_PAL].find(c=>!used.has(c))||m.color;used.add(color);
    return {m,color,...rkgKnots(m,range,now,first,srcs.get(m),keyList,keyEnds)};
  });
  let x0=first;
  if(range==='daily'){
    const b=rows.map(r=>r.begin).filter(Boolean),d=new Date(b.length?Math.min(...b):dayT(dk()));d.setMinutes(0,0,0);
    x0=Math.min(d.getTime(),now-36e5);
    rows.forEach(r=>{r.P.unshift([x0,0]);if(!r.unk&&r.begin)r.P.splice(1,0,[r.begin,0])});
  }
  const span=now-x0,n=Math.max(8,Math.min(32,Math.round(range==='daily'?span/18e5:range==='weekly'?span/216e5:span/864e5)));
  const ts=[...Array(n+1)].map((_,j)=>x0+span*j/n);
  rows.forEach(r=>{r.v=ts.map(t=>rkgAt(r.P,t));r.v[n]=r.m[range];r.iu=r.unk?Math.max(1,ts.findIndex(t=>t>=r.unk)):0;if(r.iu<0)r.iu=n});
  return {rows,ts,n,range,x0,x1:now};
}

/* ----- dibujo ----- */
const rkgX=(D,t)=>RKG_L+(RKG_W-RKG_L-RKG_R)*(t-D.x0)/(D.x1-D.x0);
/* Curva monótona (no inventa subidas ni bajadas): recta donde se estudia seguido, redondeada al parar */
function rkgPath(p,a,b){
  const d=i=>(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]),tg=i=>{if(i===0)return d(0);if(i===p.length-1)return d(i-1);const u=d(i-1),v=d(i);return u*v<=0?0:2*u*v/(u+v)};
  let s=`M${p[a][0].toFixed(1)} ${p[a][1].toFixed(1)}`;
  for(let i=a;i<b;i++){const h=(p[i+1][0]-p[i][0])/3;s+=`C${(p[i][0]+h).toFixed(1)} ${(p[i][1]+tg(i)*h).toFixed(1)} ${(p[i+1][0]-h).toFixed(1)} ${(p[i+1][1]-tg(i+1)*h).toFixed(1)} ${p[i+1][0].toFixed(1)} ${p[i+1][1].toFixed(1)}`}
  return s;
}
function rkgLabel(t,range,full){
  const d=new Date(t),hr=d.toLocaleTimeString('es',{hour:'numeric',minute:'2-digit'}),dy=d.toLocaleDateString('es',{weekday:'short',day:'numeric'});
  if(range==='daily')return hr;
  if(range==='weekly')return full?dy+', '+hr:dy;
  return lnow(t).toLocaleDateString('es',{day:'numeric',month:'short'});
}
const rkgIdx=D=>rkgF==null?D.n:Math.max(0,Math.min(D.n,Math.round(rkgF*D.n)));
function rkgLegend(D){
  const j=rkgIdx(D),L=[...D.rows].sort((a,b)=>b.v[j]-a.v[j]),lead=L[0].v[j];
  return `<div class="rkg-when">${j===D.n?'Ahora':esc(rkgLabel(D.ts[j],D.range,true))}</div>`+L.map((r,i)=>{const gap=lead-r.v[j];
    return `<button type="button" class="rkg-row${rkgSel===r.m.id?' on':''}" data-line="${esc(r.m.id)}" aria-pressed="${rkgSel===r.m.id}"><i style="background:${r.color}"></i><span>${esc(r.m.nick)}${r.m.me?' (tú)':''}</span><small>${i&&gap>=60?'a '+hm(gap):''}</small><b>${hm(r.v[j])}</b></button>`}).join('');
}
function rkgSvg(D){
  const max=Math.max(...D.rows.map(r=>r.m[D.range]),60);
  const step=[900,1800,3600,7200,10800,18000,36000,72000,180000,360000,900000,1800000,3600000].find(s=>max/s<=4)||7200000;
  const top=Math.ceil(max/step)*step,y=v=>RKG_T+(RKG_H-RKG_T-RKG_B)*(1-v/top),xr=RKG_W-RKG_R;
  let g='';
  for(let v=0;v<=top;v+=step)g+=`<path class="rkg-grid" d="M${RKG_L} ${y(v).toFixed(1)}H${xr}"/><text x="${xr+8}" y="${(y(v)+3.5).toFixed(1)}">${v%3600?(v<3600?v/60+' min':(v/3600).toLocaleString('es')+' h'):v/3600+' h'}</text>`;
  for(let i=0;i<=3;i++){const t=D.x0+(D.x1-D.x0)*i/3,x=rkgX(D,t).toFixed(1);
    g+=`<path class="rkg-grid" d="M${x} ${RKG_T}V${RKG_H-RKG_B}"/><text x="${x}" y="${RKG_H-6}" text-anchor="${i===0?'start':i===3?'end':'middle'}">${esc(rkgLabel(t,D.range))}</text>`}
  /* primero las de abajo, para que la líder quede encima */
  const lines=[...D.rows].reverse().map(r=>{
    const p=D.ts.map((t,j)=>[rkgX(D,t),y(r.v[j])]),iu=r.iu;
    let s=`<g data-id="${esc(r.m.id)}" class="rkg-ln${rkgSel===r.m.id?' on':''}" style="color:${r.color}">`;
    if(iu)s+=`<path class="unk" d="${rkgPath(p,0,iu)}"/>`;
    if(iu<D.n)s+=`<path d="${rkgPath(p,iu,D.n)}"/>`;
    p.forEach(([x,yy],j)=>{if(j>=iu)s+=`<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${j===D.n?4.2:3.2}"${j&&r.v[j]-r.v[j-1]<60?' class="flat"':''}/>`});
    return s+'</g>';
  }).join('');
  const cx=rkgX(D,D.ts[rkgIdx(D)]).toFixed(1);
  return `<svg class="rkg-svg${rkgSel?' sel':''}" viewBox="0 0 ${RKG_W} ${RKG_H}" role="img" aria-label="Gráfica de horas de estudio acumuladas">${g}<path class="rkg-cur" d="M${cx} ${RKG_T}V${RKG_H-RKG_B}"${rkgF==null?' style="display:none"':''}/>${lines}</svg>`;
}
function rkgHtml(ms){
  if(!rkChart){rkgD=null;return ''}
  if(rkgRange!==S.rank){rkgRange=S.rank;rkgF=null}
  const D=rkgD=rkgData(ms,S.rank);
  if(!D)return `<div class="card rkg" id="rkg"><p class="rkg-note">Todavía no hay tiempo de estudio ${S.rank==='daily'?'hoy':S.rank==='weekly'?'esta semana':''}. La gráfica aparecerá en cuanto alguien empiece.</p></div>`;
  const note=(D.rows.some(r=>r.iu)?'Línea discontinua: no se sabe a qué hora fue ese tiempo. ':'')+(D.range==='total'?'Cada línea empieza en las horas que ya se llevaban. ':'')+'Desliza sobre la gráfica para ver otro momento; toca un nombre para destacarlo.';
  return `<div class="card rkg" id="rkg">${rkgSvg(D)}<div class="rkg-leg">${rkgLegend(D)}</div><p class="rkg-note">${note}</p></div>`;
}

/* ----- interacción (sin repintar toda la vista) ----- */
function rkgPoint(e){
  const svg=e.target.closest&&e.target.closest('.rkg-svg');if(!svg||!rkgD)return;
  const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*RKG_W;
  rkgF=Math.max(0,Math.min(1,(x-RKG_L)/(RKG_W-RKG_L-RKG_R)));
  const j=rkgIdx(rkgD);rkgF=j===rkgD.n?null:j/rkgD.n;
  if(svg._rgkJ!==j){
    svg._rgkJ=j;
    const cur=svg.querySelector('.rkg-cur'),cx=rkgX(rkgD,rkgD.ts[j]).toFixed(1);
    cur.style.display='';cur.setAttribute('d',`M${cx} ${RKG_T}V${RKG_H-RKG_B}`);
    svg.parentNode.querySelector('.rkg-leg').innerHTML=rkgLegend(rkgD);
  }
  holdUI(1500);
}
document.addEventListener('pointerdown',rkgPoint);
/* pointermove se coalesce con rAF: como mucho un repunte por frame, con el último evento */
let rkgMv=0,rkgMvEv=null;
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'&&!e.buttons)return;
  rkgMvEv=e;
  if(rkgMv)return;
  rkgMv=requestAnimationFrame(()=>{rkgMv=0;const ev=rkgMvEv;rkgMvEv=null;if(ev)rkgPoint(ev)});
});
