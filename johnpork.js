/* ---------- Misión exclusiva «John Pork» ----------
   Botón al lado de tu perfil. Quien estudia 6 h entre el 1 y el 3 de enero se lleva su tarjeta de perfil; solo hay 3 en toda la app.
   Las plazas las reparte el servidor (johnpork_state / johnpork_claim, supabase/schema.sql sección 18): sin ese SQL o sin conexión NO se da ninguna.
   Al llegar a las 6 h se pide sola, aunque no tengas la misión abierta. La tarjeta se guarda en tu inventario (S.cof.k), como las de los cofres.
   Cuando pasa la fecha, el botón desaparece solo; quien ganó la tarjeta la conserva en «Cosméticos». */
const JPK={id:'johnpork',secs:6*3600,max:3,days:['2027-01-01','2027-01-02','2027-01-03'],end:Date.parse('2027-01-04T00:00:00+01:00')}; /* días de la app: de 4:00 a 4:00 */
let jp={st:'load',mine:0,who:[]},jpAt=0,jpBusy=false,jpWait=0,jpTold=false;
const jpSecs=()=>JPK.days.reduce((a,k)=>a+day(k),0),jpOver=()=>sNow()>=JPK.end,jpHas=()=>jp.mine>0||cofHas('k',JPK.id),jpLeft=()=>Math.max(0,JPK.max-jp.who.length);
const jpOpen=()=>$('#dlg').open&&$('#dlg').classList.contains('jpdlg');
const JPTEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg>';

/* ---------- Servidor ---------- */
const jpGone=e=>e&&['PGRST202','42883','42P01'].includes(e.code); /* aún no se ha ejecutado el SQL */
async function jpLoad(){
  if(!fb.ok||!sb||jpBusy)return;
  jpBusy=true;jpAt=Date.now();
  try{const{data,error}=await sb.rpc('johnpork_state');if(error)throw error;
    jp={st:'ok',mine:num(data&&data.mine,JPK.max),who:Array.isArray(data&&data.who)?data.who:[]};if(jp.mine)jpGive()}
  catch(e){jp.st=jpGone(e)?'off':'err';console.warn('Misión John Pork:',e.message||e)}
  finally{jpBusy=false}
  jpPaint();
}
/* Mete la tarjeta en el inventario (también si se ganó en otro dispositivo) */
function jpGive(){if(cofHas('k',JPK.id)||(fb.acct&&!fb.pulled))return;S.cof.k.push(JPK.id);save(true);render();sync(true)}
async function jpClaim(){
  if(jpBusy||jp.st!=='ok'||jpHas()||!jpLeft()||jpOver()||!fb.acct||!fb.pulled||Date.now()<jpWait||jpSecs()<JPK.secs)return;
  jpBusy=true;jpWait=Date.now()+30e3;jpPaint();
  let won=false;
  try{
    if(await syncProgress(true)===false)throw new Error('sin guardar el progreso'); /* el servidor mira las horas guardadas en la nube */
    const{data,error}=await sb.rpc('johnpork_claim');if(error)throw error;
    if(data.r==='ok'||data.r==='mine'){jp.mine=data.slot;won=data.r==='ok'}
  }catch(e){if(jpGone(e))jp.st='off';console.warn('Misión John Pork:',e.message||e)}
  finally{jpBusy=false}
  if(jp.mine)jpGive();
  await jpLoad();
  if(won)jpWon();
}
function jpWon(){
  const free=!document.documentElement.classList.contains('mini')&&!document.querySelector('.cx-ov')&&(!$('#dlg').open||jpOpen());
  toast(`📞 ¡Misión cumplida! La tarjeta de John Pork es tuya (n.º ${jp.mine} de ${JPK.max})`,6000);
  if(!free)return;
  jpDlg();const s=$('#dlg .jp-card');if(s)CHEST.confetti(s,60);
}

/* ---------- Botón de la cabecera ---------- */
function jpBtn(){
  const b=$('#jpb');if(!b)return;
  const hide=jpOver();if(b.hidden!==hide)b.hidden=hide;if(hide)return;
  const has=jpHas(),ok=jp.st==='ok',l=jpLeft(),t=has?'Conseguida':!ok?'Solo 3':l?(l===1?'Queda 1':`Quedan ${l}`):'Agotada',n=has?'✓':ok?String(l):'3';
  const sig=t+n;if(b.dataset.s===sig)return;b.dataset.s=sig;
  b.classList.toggle('done',has||(ok&&!l));b.querySelector('em').textContent=n;b.title='Misión exclusiva · '+t;
  b.setAttribute('aria-label',`Misión exclusiva: tarjeta de John Pork. ${t}`);
}

/* ---------- Pantalla de la misión ---------- */
function jpLeftTxt(){const s=Math.max(0,Math.floor((JPK.end-sNow())/1000)),d=Math.floor(s/86400),p=n=>String(n).padStart(2,'0');
  return `${d?d+' d ':''}${p(Math.floor(s%86400/3600))}:${p(Math.floor(s%3600/60))}:${p(s%60)}`}
/* mode: qué se enseña. Lo que cambia cada segundo (tiempo y horas) se actualiza aparte, sin repintar */
const jpMode=()=>jpHas()?'mine':jpOver()?'over':jp.st==='ok'&&!jpLeft()?'full':!fb.ok||!fb.acct?'anon':jpSecs()>=JPK.secs?'claim':'go';
const jpSig=()=>[jpMode(),jp.st,jp.mine,jpBusy,bgOf(),jp.who.map(w=>w.s+w.n).join()].join('|');
function jpHtml(){
  const m=jpMode(),worn=bgOf()===JPK.id;
  const H={mine:['Esta llamada era para ti',jp.mine?`Tienes la tarjeta <b>n.º ${jp.mine} de ${JPK.max}</b>. No habrá más.`:'La tarjeta de John Pork es tuya. No habrá más.'],
    full:['John Pork ya no coge llamadas',`Las ${JPK.max} tarjetas ya tienen dueño.`],
    over:['Llamada perdida','La misión terminó el 3 de enero.'],
    claim:['¡6 horas hechas!',jp.st==='ok'?'Estamos reservando tu plaza.':'Tu plaza aún no está reservada.'],
    go:['John Pork te está llamando','Estudia 6 horas antes de que cuelgue y su tarjeta de perfil es tuya.']};H.anon=H.go;
  const slots=[1,2,3].map(n=>{const w=jp.who.find(x=>x.s===n),me=jp.mine===n;
    return `<li class="${w||me?'tk':''}${me?' me':''}"><span>N.º ${n}</span><b>${me?'Tú':w?esc(w.n||'Ocupada'):jp.st==='ok'?'Libre':'—'}</b></li>`}).join('');
  const note=m==='anon'?'Necesitas una cuenta: así cada plaza es de una sola persona.'
    :jp.st==='off'?'La misión aún no está activada en el servidor. Tus horas cuentan igualmente.'
    :jp.st==='err'?'Sin conexión: no se puede ver cuántas plazas quedan. Lo volvemos a intentar solos.'
    :m==='claim'?'Si se corta la conexión, lo volvemos a intentar solos. No cierres la app.'
    :m==='go'?'Cuenta todo lo que estudies desde el 1 de enero a las 4:00. Si otras 3 personas llegan antes, se acaba.':'';
  const act=m==='mine'?`<button type="button" class="jp-wide" data-jp="${worn?'x':'eq'}">${worn?'Ya la llevas puesta':'Usarla ahora'}</button>`
    :m==='anon'?'<button type="button" class="jp-wide" data-jp="reg">Crear cuenta</button>'
    :m==='go'?`<button type="button" class="jp-c no" data-jp="x"><i>${JPTEL}</i>Ahora no</button><button type="button" class="jp-c si" data-jp="go"><i>${JPTEL}</i>${S.run?'Seguir estudiando':'Ir a estudiar'}</button>`
    :'<button type="button" class="jp-wide" data-jp="x">Cerrar</button>';
  return `<button type="button" class="dx" data-jp="x" aria-label="Cerrar">✕</button>
  <div class="jp-lim"><span>Exclusivo</span><span>Solo ${JPK.max} personas</span></div>
  <h2>${H[m][0]}</h2><p class="jp-sub">${H[m][1]}</p>
  <div class="jp-card"><div class="jp-in" data-pbg="${JPK.id}"></div><em>Edición limitada</em></div>
  <ul class="jp-sl" aria-label="Las ${JPK.max} tarjetas que existen">${slots}</ul>
  ${['go','anon','claim'].includes(m)?`<div class="jp-pg"><div><b id="jp-h"></b><span>de 6 h</span></div><div class="jp-bar" role="progressbar" aria-label="Horas de la misión" aria-valuemin="0" aria-valuemax="360">${'<i><u></u></i>'.repeat(6)}</div></div>
  <div class="jp-t"><span>Caduca el 03/01 a las 23:59</span><b id="jp-t"></b></div>`:''}
  ${note?`<p class="jp-n">${note}</p>`:''}
  <div class="jp-act">${act}</div>`;
}
function jpLive(){
  const t=$('#jp-t'),h=$('#jp-h');if(!t||!h)return;const s=Math.min(JPK.secs,jpSecs()),b=$('#dlg .jp-bar');
  t.textContent=jpLeftTxt();h.textContent=hm(s);b.setAttribute('aria-valuenow',Math.floor(s/60));
  b.querySelectorAll('u').forEach((u,i)=>{u.style.width=Math.min(100,Math.max(0,(s-i*3600)/36))+'%'});
}
let jpDrawn='';
function jpDraw(){const d=$('#dlg'),y=d.scrollTop;jpDrawn=jpSig();d.innerHTML=jpHtml();d.scrollTop=y;jpLive()}
function jpPaint(){jpBtn();if(!jpOpen())return;if(jpSig()!==jpDrawn)jpDraw();else jpLive()}
function jpDlg(){
  const d=$('#dlg');d.onkeydown=null;d.classList.remove('rwdlg');d.classList.add('jpdlg');
  d.addEventListener('close',()=>d.classList.remove('jpdlg'),{once:true});
  jpDraw();
  d.onclick=e=>{const b=e.target.closest('[data-jp]');if(!b||!jpOpen())return;const a=b.dataset.jp;
    if(a==='reg'){d.classList.remove('jpdlg');return authDlg('reg')}
    if(a==='eq'){cofEquip({type:'card',id:JPK.id,name:'John Pork'});return jpPaint()}
    d.close();if(a==='go'&&S.view!=='study'){S.view='study';render()}};
  d.open||d.showModal();
  if(Date.now()-jpAt>5e3)jpLoad();
}
document.addEventListener('click',e=>{if(e.target.closest('#jpb'))jpDlg()});
setInterval(()=>{
  if(!fb.ok&&!jpOpen())return jpBtn();
  if(!jpOver()||jpOpen()){
    const every=jpOpen()?20e3:jp.st==='ok'||jp.st==='off'?300e3:30e3; /* plazas libres: cada 20 s con la misión abierta; si no, cada 5 min */
    if(Date.now()-jpAt>every&&(!document.hidden||jpSecs()>=JPK.secs))jpLoad();
    jpClaim()}
  /* pasada la fecha solo hace falta saber una vez si la tarjeta es tuya (la ganaste en otro dispositivo) */
  else if(!jpTold&&fb.acct&&fb.pulled){jpTold=true;jpLoad()}
  if(jp.mine)jpGive();
  if(!document.hidden)jpPaint();
},1000);
