/* ---------- Avisos: nueva versión, anuncios y encuestas ----------
   Una sola tarjeta a la vez, abajo de la pantalla. No bloquea la app ni para el cronómetro, y espera si hay un cofre, un diálogo o el Recap abiertos.
   Los anuncios y encuestas se crean en admin.html (tablas anns y ann_replies, supabase/schema.sql sección 16). */
const AVI={
  up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4M4 4v4h4M4 13a8 8 0 0 0 14.3 4M20 20v-4h-4"/></svg>',
  msg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4a1 1 0 0 0 1 1h3l8 4V5L8 9H5a1 1 0 0 0-1 1zM19 9.5a4 4 0 0 1 0 5M8 15l1 5h3l-1-4"/></svg>',
  poll:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>'};
let aviEl=null,aviNew=null,aviLater=0,aviBusy=false;
const aviFree=()=>!aviEl&&!document.hidden&&!stOpen&&!document.getElementById('ms-intro')&&!document.querySelector('.cx-ov,dialog[open]');
function aviShow(cls,html){
  const d=document.createElement('section');d.className='avz '+cls;d.setAttribute('role','region');d.setAttribute('aria-live','polite');d.setAttribute('aria-labelledby','avz-t');
  d.innerHTML=html;document.body.appendChild(d);aviEl=d;return d}
function aviClose(){const d=aviEl;if(!d)return;aviEl=null;d.classList.add('out');setTimeout(()=>d.remove(),230);setTimeout(aviNext,900)}
const aviHead=(i,k,t)=>`<div class="avz-h"><span class="avz-i">${AVI[i]}</span><div><small>${k}</small><h2 id="avz-t">${esc(t)}</h2></div></div>`;
function aviNext(){
  if(!aviFree())return;
  if(aviNew&&Date.now()>aviLater)return aviUpdate();
  const a=!document.documentElement.classList.contains('mini')&&annNext();if(a)annShow(a);
}

/* ---------- Nueva versión ----------
   Antes se miraba si cambiaba sw.js, pero ese archivo está vacío y nunca cambia, así que el aviso no salía al publicar cambios.
   Ahora se lee index.html de la web y se compara con el que está abierto: el número de versión y los ?v= de cada archivo.
   Solo se avisa cuando el index.html nuevo ya está publicado, así que al recargar siempre entra la versión nueva. */
const verOf=d=>[(d.querySelector('meta[name=app-version]')||{}).content||'',...[...d.querySelectorAll('script[src*="?v="],link[href*="?v="]')].map(e=>e.getAttribute('src')||e.getAttribute('href'))].join('|');
let verAt=0;
async function verCheck(){
  if(aviNew||document.hidden||Date.now()-verAt<4*60e3||!/^https?:$/.test(location.protocol))return;
  verAt=Date.now();
  try{
    const r=await fetch(location.pathname,{cache:'no-store'});if(!r.ok)return;
    const d=new DOMParser().parseFromString(await r.text(),'text/html');
    if(!d.getElementById('main')||!d.querySelector('meta[name=app-version]'))return; /* no es la app (portal de una wifi, página de error…) */
    const v=verOf(d);if(v===verOf(document))return; /* se mira aquí y no al arrancar: entonces aún faltan scripts por leer */
    let tried='';try{tried=sessionStorage.getItem('ms_upd')||''}catch(e){}
    if(tried===v)return; /* ya se recargó para esta versión y la caché aún sirve la anterior: no se insiste en bucle */
    aviNew={v,list:String((d.querySelector('meta[name=novedades]')||{}).content||'').split('|').map(x=>x.trim()).filter(Boolean).slice(0,5)};
    aviNext();
  }catch(e){} /* sin conexión: se vuelve a mirar luego */
}
function aviUpdate(){
  const run=!!S.run,d=aviShow('upd',`${aviHead('up','Actualización lista','Hay una versión nueva')}
  ${aviNew.list.length?`<ul>${aviNew.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>Actualiza para tener las últimas mejoras y correcciones.</p>'}
  <div class="avz-n">${run?'Tu cronómetro sigue en marcha después de actualizar.':'Tarda un segundo y tu progreso se guarda antes.'}</div>
  <div class="avz-b"><button type="button" data-a="no">Más tarde</button><button type="button" class="p" data-a="ok">Actualizar</button></div>`);
  d.querySelector('[data-a=no]').onclick=()=>{aviLater=Date.now()+2*36e5;aviClose()};
  d.querySelector('[data-a=ok]').onclick=async e=>{
    e.target.textContent='Actualizando…';d.querySelectorAll('button').forEach(b=>b.disabled=true);d.querySelector('.avz-i').classList.add('spin');
    try{sessionStorage.setItem('ms_upd',aviNew.v)}catch(x){}
    save(true);
    try{await Promise.race([Promise.resolve(syncProgress(true)),new Promise(r=>setTimeout(r,2500))])}catch(x){}
    location.reload()};
}

/* ---------- Anuncios y encuestas ----------
   Lo leído o votado se guarda en la cuenta (ann_replies): no vuelve a salir en otro dispositivo. Sin conexión, se guarda aquí y se reintenta. */
const ANN_K='ms_avisos';let anns=[],annAt=0,annOff=false;
const annMem=()=>{try{const o=JSON.parse(localStorage.getItem(ANN_K));return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const annSet=(id,v)=>{const o=annMem();o[id]=v;const k=Object.keys(o).sort((a,b)=>a-b);while(k.length>60)delete o[k.shift()];try{localStorage.setItem(ANN_K,JSON.stringify(o))}catch(e){}};
/* memoria local por aviso: 1 = hecho · {t,n} = encuesta aplazada hasta t (n veces) */
const annNext=()=>{const m=annMem(),now=Date.now();return anns.find(a=>{const x=m[a.id];
  return !a.done&&x!==1&&!(x&&x.t>now)&&(!a.ends_at||Date.parse(a.ends_at)>now)})};
async function annLoad(){
  if(annOff||aviBusy||document.hidden||!fb.ok||!sb||Date.now()-annAt<3*60e3)return;
  annAt=Date.now();aviBusy=true;
  try{
    const{data,error}=await sb.rpc('ann_list');
    if(error){if(['PGRST202','42883','42P01'].includes(error.code))annOff=true;throw error}
    anns=(Array.isArray(data)?data:[]).filter(a=>a&&a.id&&a.title);
    const m=annMem();anns.forEach(a=>{if(!a.done&&a.kind==='msg'&&m[a.id]===1)annSend(a.id,null)}); /* leído sin conexión: se apunta ahora */
  }catch(e){console.warn('Anuncios:',e.message||e)}
  finally{aviBusy=false}
  /* si el anuncio abierto se ha retirado mientras tanto, se quita */
  if(aviEl&&aviEl.dataset.ann&&!anns.some(a=>a.id===+aviEl.dataset.ann))aviClose();
  aviNext();
}
async function annSend(id,opt){
  try{const{data,error}=await sb.rpc('ann_reply',{p_id:id,p_opt:opt});if(error)throw error;return data||'ok'}catch(e){console.warn('Anuncios:',e.message||e);return ''}}
function annShow(a){
  const poll=a.kind==='poll',opts=Array.isArray(a.options)?a.options:[];
  const d=aviShow(poll?'poll':'msg',`${aviHead(poll?'poll':'msg',poll?'Encuesta':'Anuncio',a.title)}
  ${a.body?`<p>${esc(a.body)}</p>`:''}
  ${poll&&fb.acct?`<fieldset><legend>Elige una opción</legend>${opts.map((o,i)=>`<label><input type="radio" name="avzo" value="${i}"><span>${esc(o)}</span></label>`).join('')}</fieldset>`:''}
  ${poll&&!fb.acct?'<div class="avz-n">Para votar necesitas una cuenta: así cada persona vota una sola vez.</div>':''}
  <div class="avz-b">${poll?`<button type="button" data-a="no">Ahora no</button>${fb.acct?'<button type="button" class="p" data-a="vote" disabled>Votar</button>':'<button type="button" class="p" data-a="reg">Crear cuenta</button>'}`:'<button type="button" class="p" data-a="ok">Entendido</button>'}</div>`);
  d.dataset.ann=a.id;
  const q=s=>d.querySelector(s),done=()=>{a.done=true;annSet(a.id,1)};
  /* «Ahora no»: se vuelve a preguntar una vez al día siguiente; a la segunda ya no sale más */
  const later=()=>{const x=annMem()[a.id],n=((x&&x.n)||0)+1;if(n>1){done();if(fb.acct)annSend(a.id,null)}else annSet(a.id,{t:Date.now()+20*36e5,n});aviClose()};
  if(!poll){q('[data-a=ok]').onclick=()=>{done();annSend(a.id,null);aviClose()};return}
  q('[data-a=no]').onclick=later;
  if(!fb.acct){q('[data-a=reg]').onclick=()=>{annSet(a.id,{t:Date.now()+36e5,n:0});aviClose();authDlg('reg')};return}
  const v=q('[data-a=vote]');
  d.addEventListener('change',()=>{v.disabled=false});
  v.onclick=async()=>{
    const c=q('input:checked');if(!c)return;
    v.disabled=true;v.textContent='Enviando…';const r=await annSend(a.id,+c.value);
    if(!r){v.disabled=false;v.textContent='Reintentar';return toast('No se pudo enviar tu voto. Comprueba la conexión.')}
    done();aviClose();
    toast(r==='closed'?'La encuesta ya está cerrada':r==='already'?'Ya habías votado en esta encuesta':'¡Gracias por votar!')};
}
const aviTick=()=>{verCheck();annLoad();aviNext()};
setInterval(aviTick,30e3);setTimeout(aviTick,6000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(aviTick,1500)});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(e=>console.log('SW:',e.message)));
