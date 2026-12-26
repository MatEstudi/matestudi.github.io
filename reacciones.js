/* ---------- Ánimos entre amigos ----------
   Botón 👏 junto al perfil de cada persona en Comunidad › Amigos (y en el tren). Un toque manda ánimos y otro los quita; una vez por persona y día, y se borran a las 4:00.
   Tabla reactions + funciones react_list y react_put (supabase/schema.sql, sección 17). Si aún no se ha ejecutado ese SQL, los botones no salen.
   Al reaccionar se manda un aviso por el canal de presencia; no lleva datos: solo hace que los demás vuelvan a leer la lista. */
let reOn=false,reOff=false,reAll=[],reBusy=0,reLoading=false,reAt=0,reT=0,rePop=null,rePopId='';
const reFor=id=>reAll.filter(r=>r.t===id);
const reMine=id=>reAll.find(r=>r.t===id&&r.f===fb.uid);
async function reactLoad(force){
  if(reOff||reLoading||reBusy||!fb.ok||!sb||(!force&&Date.now()-reAt<5000))return;
  reLoading=true;reAt=Date.now();
  try{
    const{data,error}=await sb.rpc('react_list');
    if(error){if(['PGRST202','42883','42P01'].includes(error.code)){reOff=true;console.warn('Reacciones: ejecuta la sección 17 de supabase/schema.sql para activarlas.');return}throw error}
    if(reBusy)return; /* has reaccionado mientras se leía: manda lo tuyo, y al terminar se vuelve a leer */
    reOn=true;
    reAll=(Array.isArray(data)?data:[]).filter(r=>r&&r.f&&r.t).map(r=>({f:String(r.f),t:String(r.t),n:String(r.n||'').slice(0,20)}));
    reNotify();rePaint();
  }catch(e){console.warn('Reacciones:',e.message||e)}
  finally{reLoading=false}
}
function rePaint(){if(S.view==='group'&&S.gv==='friends')softRender();if(rePopId)reFill()}
/* Aviso al recibir una (una vez por persona y día, aunque lo quite y lo vuelva a poner) */
function reNotify(){
  const key='ms_reac_'+fb.uid,d=dk();let o=null;try{o=JSON.parse(localStorage.getItem(key))}catch(e){}
  const seen=o&&o.d===d&&Array.isArray(o.f)?o.f:[],nw=reFor(fb.uid).filter(r=>!seen.includes(r.f));if(!nw.length)return;
  try{localStorage.setItem(key,JSON.stringify({d,f:[...seen,...nw.map(r=>r.f)]}))}catch(e){}
  const nm=nw.map(r=>r.n||'Alguien');
  toast(nm.length===1?`👏 ${nm[0]} te manda ánimos`:`👏 ${nm.length>3?nm.length+' personas':nm.slice(0,-1).join(', ')+' y '+nm[nm.length-1]} te mandan ánimos`,4500);
}
function reactHtml(m){
  if(!reOn)return '';
  const n=reFor(m.id).length,my=!!reMine(m.id);if(m.me&&!n)return '';
  return `<button type="button" class="rea${n?' has':''}${my?' mine':''}" data-rea="${esc(m.id)}"${m.me?'':` aria-pressed="${my}"`} aria-label="${m.me?'Ver quién te manda ánimos':(my?'Quitar los ánimos a ':'Mandar ánimos a ')+esc(m.nick)}${n?' ('+n+')':''}"><i>👏</i>${n?`<b>${n}</b>`:''}</button>`;
}
/* En tu propio perfil: quién te ha mandado ánimos hoy */
function reClose(){if(rePop)rePop.remove();rePop=null;rePopId=''}
function reFill(){
  if(!rePop)return;const L=reFor(rePopId);if(!L.length)return reClose();
  rePop.innerHTML=`<div class="reaw">👏 ${esc(L.map(r=>r.n||'Alguien').join(', '))}</div>`;
}
function reOpen(b){
  const id=b.dataset.rea,same=rePopId===id;reClose();if(same)return;
  rePopId=id;rePop=document.createElement('div');rePop.className='reap';rePop.setAttribute('role','status');document.body.appendChild(rePop);reFill();if(!rePop)return;
  const r=b.getBoundingClientRect(),w=rePop.offsetWidth,h=rePop.offsetHeight,top=r.top-h-8;
  rePop.style.left=Math.min(innerWidth-w-8,Math.max(8,r.left+r.width/2-w/2))+'px';
  rePop.style.top=(top<8?r.bottom+8:top)+'px';
}
async function reactPut(id){
  if(!fb.acct)return toast('Crea una cuenta para poder mandar ánimos');
  if(reBusy)return;
  const old=reMine(id);
  reBusy++;
  reAll=reAll.filter(r=>r!==old);if(!old)reAll.push({f:fb.uid,t:id,n:S.nick});
  render(); /* al momento, sin esperar a softRender */
  let ok=false;
  try{const{error}=await sb.rpc('react_put',{p_to:id,p_emo:old?null:0});if(error)throw error;ok=true}
  catch(x){console.warn('Ánimos:',x.message||x);reAll=reAll.filter(r=>!(r.f===fb.uid&&r.t===id));if(old)reAll.push(old);toast('No se pudieron enviar los ánimos. Inténtalo de nuevo.');rePaint()}
  reBusy--;
  if(ok){try{if(presCh)Promise.resolve(presCh.send({type:'broadcast',event:'react',payload:{}})).catch(()=>{})}catch(x){}reactLoad(true)}
}
function reactPing(){if(reT)return;reT=setTimeout(()=>{reT=0;reactLoad(true)},Math.max(300,3000-(Date.now()-reAt)))}
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;let x;
  if((x=t.closest('[data-rea]')))return x.dataset.rea===fb.uid?reOpen(x):reactPut(x.dataset.rea);
  if(!t.closest('.reap'))reClose();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')reClose()});
addEventListener('scroll',reClose,{passive:true,capture:true});addEventListener('resize',reClose);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reactLoad()});
