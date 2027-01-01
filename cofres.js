/* ---------- Cofres del podio ----------
   Solo se reparten en el ranking SEMANAL. Cada puesto del top 3 se lleva dos cofres a la vez:
   uno de sombreros (amatista / plata / bronce) y uno dorado de tarjetas de perfil. El ranking de hoy no da cofres.
   Los objetos de los cofres se añaden a HATS y BGS (core.js): own() mira si están en tu inventario (S.cof).
   r = rareza (0 común, 1 raro, 2 épico, 3 legendario) · a = animado. Dibujos de los sombreros: style.css · tarjetas: assets/cofres/. */
const COF_HATS=[{"id":"birrete","n":"Birrete de graduación","r":1,"a":false},{"id":"laurel","n":"Corona de laurel","r":3,"a":false},{"id":"mago","n":"Sombrero de mago","r":1,"a":false},{"id":"chef","n":"Gorro de cocinero","r":0,"a":false},{"id":"vikingo","n":"Casco vikingo","r":1,"a":false},{"id":"copapi","n":"Sombrero de copa π","r":1,"a":false},{"id":"gorra","n":"Gorra ∑","r":0,"a":false},{"id":"boina","n":"Boina","r":0,"a":false},{"id":"vaquero","n":"Sombrero vaquero","r":0,"a":false},{"id":"alien","n":"Antenas de alien","r":2,"a":true},{"id":"gato","n":"Orejas de gato","r":0,"a":false},{"id":"diablo","n":"Cuernos de diablillo","r":0,"a":false},{"id":"helice","n":"Gorro con hélice","r":2,"a":true},{"id":"flores","n":"Corona de flores","r":0,"a":false},{"id":"pirata","n":"Sombrero pirata","r":1,"a":false},{"id":"obra","n":"Casco de obra","r":0,"a":false},{"id":"cascos","n":"Auriculares","r":2,"a":true},{"id":"bombilla","n":"Bombilla de idea","r":2,"a":true},{"id":"fez","n":"Fez","r":0,"a":false},{"id":"bruja","n":"Sombrero de bruja","r":1,"a":false},{"id":"fiesta","n":"Gorro de fiesta","r":2,"a":true},{"id":"paja","n":"Sombrero de paja","r":0,"a":false},{"id":"tiara","n":"Tiara","r":1,"a":false},{"id":"espartano","n":"Casco espartano","r":3,"a":false},{"id":"conejo","n":"Orejas de conejo","r":0,"a":false},{"id":"seta","n":"Sombrero de seta","r":0,"a":false},{"id":"patito","n":"Patito de goma","r":2,"a":true},{"id":"cafe","n":"Taza de café ∫","r":2,"a":true},{"id":"atomo","n":"Átomo","r":3,"a":true},{"id":"raiz","n":"Raíz cuadrada","r":1,"a":false},{"id":"gorrogris","n":"Gorro de lana gris","r":0,"a":false},{"id":"beisbol","n":"Gorra de béisbol","r":0,"a":false},{"id":"pescador","n":"Sombrero de pescador","r":0,"a":false},{"id":"bandana","n":"Bandana","r":0,"a":false},{"id":"papel","n":"Barco de papel","r":0,"a":false},{"id":"oso","n":"Orejas de oso","r":0,"a":false},{"id":"hoja","n":"Hoja en la cabeza","r":0,"a":false},{"id":"dormir","n":"Gorro de dormir","r":0,"a":false},{"id":"salacot","n":"Salacot","r":0,"a":false},{"id":"zorro","n":"Orejas de zorro","r":0,"a":false},{"id":"cinta","n":"Cinta deportiva","r":0,"a":false},{"id":"lazo","n":"Lazo rosa","r":0,"a":false},{"id":"bombin","n":"Bombín","r":0,"a":false},{"id":"marinero","n":"Gorro de marinero","r":0,"a":false},{"id":"caballero","n":"Casco de caballero","r":1,"a":false},{"id":"detective","n":"Sombrero de detective","r":1,"a":false},{"id":"bufon","n":"Gorro de bufón","r":1,"a":false},{"id":"piloto","n":"Gorro de aviador","r":1,"a":false},{"id":"romano","n":"Casco romano","r":1,"a":false},{"id":"ushanka","n":"Gorro ruso","r":1,"a":false},{"id":"transportador","n":"Transportador","r":1,"a":false},{"id":"escuadra","n":"Escuadra y cartabón","r":1,"a":false},{"id":"estrellas","n":"Diadema de estrellas","r":1,"a":false},{"id":"mosquetero","n":"Sombrero de mosquetero","r":1,"a":false},{"id":"unicornio","n":"Cuerno de unicornio","r":1,"a":false},{"id":"rana","n":"Gorro de rana","r":1,"a":false},{"id":"lluvia","n":"Nube de lluvia","r":2,"a":true},{"id":"molinillo","n":"Molinillo de viento","r":2,"a":true},{"id":"corazones","n":"Corazones flotantes","r":2,"a":true},{"id":"pregunta","n":"Signo de interrogación","r":2,"a":true},{"id":"notas","n":"Notas musicales","r":2,"a":true},{"id":"burbujas","n":"Burbujas","r":2,"a":true},{"id":"pollito","n":"Pollito","r":2,"a":true},{"id":"buho","n":"Gorro de búho","r":2,"a":true},{"id":"fuego","n":"Corona de fuego","r":3,"a":true},{"id":"cosmico","n":"Halo cósmico","r":3,"a":true},{"id":"cristal","n":"Corona de cristal","r":3,"a":true},{"id":"saturno","n":"Anillo de Saturno","r":3,"a":true},{"id":"dragon","n":"Dragón bebé","r":3,"a":true},{"id":"tormenta","n":"Nube de tormenta","r":3,"a":true},{"id":"infinito","n":"Infinito luminoso","r":3,"a":true},{"id":"arcoiris","n":"Corona arcoíris","r":3,"a":true},{"id":"cerebro","n":"Cerebro brillante","r":3,"a":true},{"id":"fenix","n":"Cresta de fénix","r":3,"a":true},{"id":"constantes","n":"Constantes en órbita","r":3,"a":true},{"id":"diamante","n":"Diamante flotante","r":3,"a":true},{"id":"lunar","n":"Luna y estrellas","r":3,"a":true},{"id":"cohete","n":"Cohete","r":3,"a":true},{"id":"hielo","n":"Corona de hielo","r":3,"a":true},{"id":"rey","n":"Corona del rey matemático","r":3,"a":true},{"id":"gorroazul","n":"Gorro de lana azul","r":0,"a":false},{"id":"gorrorojo","n":"Gorro de lana rojo","r":0,"a":false},{"id":"gorraverde","n":"Gorra verde","r":0,"a":false},{"id":"gorranegra","n":"Gorra negra","r":0,"a":false},{"id":"visera","n":"Visera","r":0,"a":false},{"id":"diadema","n":"Diadema","r":0,"a":false},{"id":"pinza","n":"Pinza de pelo","r":0,"a":false},{"id":"flor","n":"Flor en el pelo","r":0,"a":false},{"id":"girasol","n":"Girasol","r":0,"a":false},{"id":"perro","n":"Orejas de perro","r":0,"a":false},{"id":"raton","n":"Orejas de ratón","r":0,"a":false},{"id":"panda","n":"Orejas de panda","r":0,"a":false},{"id":"toalla","n":"Turbante de toalla","r":0,"a":false},{"id":"sombrillita","n":"Sombrilla de cóctel","r":0,"a":false},{"id":"papelito","n":"Gorro de papel de periódico","r":0,"a":false},{"id":"cubo","n":"Cubo de playa","r":0,"a":false},{"id":"tapon","n":"Tapón de bolígrafo","r":0,"a":false},{"id":"regla","n":"Regla en la cabeza","r":0,"a":false},{"id":"lapices","n":"Lápices cruzados","r":0,"a":false},{"id":"goma","n":"Goma de borrar","r":0,"a":false}];
const COF_BGS=[{"id":"pizarra","n":"Pizarra","r":1,"a":false},{"id":"galaxia","n":"Galaxia (animado)","r":3,"a":true},{"id":"synthwave","n":"Atardecer retro (animado)","r":3,"a":true},{"id":"biblioteca","n":"Biblioteca (animado)","r":3,"a":true},{"id":"oceano","n":"Océano profundo (animado)","r":3,"a":true},{"id":"aurora","n":"Aurora boreal (animado)","r":3,"a":true},{"id":"fibonacci","n":"Espiral áurea (animado)","r":3,"a":true},{"id":"cerezos","n":"Cerezos en flor (animado)","r":3,"a":true},{"id":"ciudad","n":"Ciudad bajo la lluvia (animado)","r":3,"a":true},{"id":"grafica","n":"Gráficas de neón (animado)","r":3,"a":true},{"id":"cuaderno","n":"Cuaderno cuadriculado","r":1,"a":false},{"id":"playa","n":"Atardecer en la playa","r":1,"a":false},{"id":"montanas","n":"Montañas al amanecer","r":1,"a":false},{"id":"bosque","n":"Bosque de pinos","r":1,"a":false},{"id":"ecuaciones","n":"Lluvia de ecuaciones (animado)","r":2,"a":true},{"id":"lava","n":"Lámpara de lava (animado)","r":2,"a":true},{"id":"ondas","n":"Ondas senoidales (animado)","r":2,"a":true},{"id":"nieve","n":"Copos de nieve (animado)","r":2,"a":true},{"id":"agujero","n":"Agujero negro (animado)","r":3,"a":true},{"id":"rayos","n":"Tormenta eléctrica (animado)","r":3,"a":true},{"id":"matrix","n":"Código de fórmulas (animado)","r":3,"a":true},{"id":"caleido","n":"Caleidoscopio (animado)","r":3,"a":true},{"id":"volcan","n":"Volcán en erupción (animado)","r":3,"a":true},{"id":"farolillos","n":"Cielo de farolillos (animado)","r":3,"a":true},{"id":"fuegos","n":"Fuegos artificiales (animado)","r":3,"a":true},{"id":"desierto","n":"Desierto de noche (animado)","r":3,"a":true},{"id":"encantado","n":"Bosque encantado (animado)","r":3,"a":true},{"id":"arcade","n":"Arcade retro (animado)","r":3,"a":true},{"id":"islas","n":"Islas flotantes (animado)","r":3,"a":true},{"id":"engranajes","n":"Reloj de engranajes (animado)","r":3,"a":true},{"id":"noche","n":"Ciudad de noche","r":1,"a":false},{"id":"papelpautado","n":"Pentagrama","r":1,"a":false},{"id":"pizarraverde","n":"Pizarra verde","r":1,"a":false},{"id":"mar","n":"Mar en calma","r":1,"a":false},{"id":"trigo","n":"Campo de trigo","r":1,"a":false},{"id":"rosa","n":"Nubes de algodón","r":1,"a":false},{"id":"cuadros","n":"Cuadros escoceses","r":1,"a":false},{"id":"cielo","n":"Cielo con cometas","r":1,"a":false},{"id":"libreta","n":"Hoja de libreta","r":1,"a":false},{"id":"origami","n":"Grullas de papel","r":1,"a":false}];
const COF_RN=["Común","Raro","Épico","Legendario"];
COF_HATS.forEach(h=>HATS.push({id:h.id,n:h.n,cof:1,how:'Sale en los cofres de sombreros del podio semanal ('+COF_RN[h.r].toLowerCase()+')',own:()=>cofHas('h',h.id)}));
COF_BGS.forEach(b=>BGS.push({id:b.id,n:b.n,cof:1,how:'Sale en los cofres dorados del podio semanal ('+COF_RN[b.r].toLowerCase()+')',own:()=>cofHas('k',b.id)}));
/* Tarjetas exclusivas: no salen en ningún cofre (johnpork.js) */
const COF_EXC=[{id:'johnpork',n:'John Pork (edición limitada)',how:'Misión exclusiva de enero de 2027 (solo 3 personas)'}];
COF_EXC.forEach(b=>BGS.push({...b,own:()=>cofHas('k',b.id)}));

window.CHEST={
 /* cofres por tipo y puesto: colores de la madera, del metal y de la gema */
 d1:{o:'#1e0b4b',n:'Cofre de amatista',k:'d',w1:'#4c1d95',w2:'#2e1065',m1:'#e9d5ff',m2:'#a78bfa',m3:'#6d28d9',gem:'#f0abfc',spark:1},
 d2:{o:'#0f172a',n:'Cofre de plata',k:'d',w1:'#334155',w2:'#1e293b',m1:'#f8fafc',m2:'#cbd5e1',m3:'#64748b',gem:'#38bdf8'},
 d3:{o:'#2e1a0a',n:'Cofre de bronce',k:'d',w1:'#7c4a1e',w2:'#4a2a10',m1:'#fcd9b0',m2:'#d08a4d',m3:'#8a4b1c',gem:''},
 s1:{n:'Cofre dorado legendario',k:'s',w1:'#fff1a8',w2:'#e8a10c',m1:'#e0558a',m2:'#9f1239',m3:'#4c0519',gem:'#fb7185',o:'#7a3b05',crown:1,spark:1,dia:1},
 s2:{n:'Cofre dorado',k:'s',w1:'#fff1a8',w2:'#e8a10c',m1:'#6d8ff5',m2:'#1e3a8a',m3:'#0f1d4a',gem:'#7dd3fc',o:'#7a3b05',spark:1},
 s3:{n:'Cofre dorado sencillo',k:'s',w1:'#fde68a',w2:'#d58a0b',m1:'#a8754a',m2:'#5b3415',m3:'#2e1a0a',gem:'',o:'#6b3410'},
 /* probabilidades por rareza: común, raro, épico, legendario */
 odds:{d1:[0,60,32,8],d2:[55,35,9,1],d3:[75,22,3,0],s1:[0,0,75,25],s2:[0,55,38,7],s3:[0,75,23,2]},
 rar:[['Común','#94a3b8'],['Raro','#3b82f6'],['Épico','#a855f7'],['Legendario','#f59e0b']]
};
CHEST.svg=function(id,k){const c=CHEST[id],u=id+'-'+(k||(CHEST.n=(CHEST.n||0)+1)); /* k fijo (podio): el mismo dibujo da siempre el mismo html y no se repinta todo cada 15 s */ /* cada dibujo con sus propios id de degradado: el mismo cofre puede salir varias veces en la página */
 const band=(x)=>`<rect x="${x}" y="0" width="12" height="78" fill="url(#m${u})"/><rect x="${x+2}" y="8" width="3" height="3" rx="1.5" fill="${c.m3}"/><rect x="${x+2}" y="66" width="3" height="3" rx="1.5" fill="${c.m3}"/>`;
 const gem=c.gem?`<path d="M80 26l7 7-7 9-7-9z" fill="${c.gem}" stroke="#fff" stroke-width="1"/><path d="M80 26l3 7h-6z" fill="#fff" opacity=".7"/>`:`<circle cx="80" cy="34" r="4" fill="${c.m3}"/><rect x="78.5" y="34" width="3" height="7" fill="${c.m3}"/>`;
 const dia=c.dia?[30,130].map(x=>`<path d="M${x+6} 40l5 5-5 6-5-6z" fill="#e0f2fe" stroke="#fff" stroke-width=".8"/>`).join(''):'';
 const body=`<svg class="ch-body" viewBox="0 0 160 80"><defs><linearGradient id="w${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.w1}"/><stop offset="1" stop-color="${c.w2}"/></linearGradient>
  <linearGradient id="m${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.m1}"/><stop offset=".55" stop-color="${c.m2}"/><stop offset="1" stop-color="${c.m3}"/></linearGradient></defs>
  <rect x="8" y="0" width="144" height="78" rx="7" fill="url(#w${u})" stroke="${c.o}" stroke-width="3"/><path d="M14 6h60l-30 66H14z" fill="#fff" opacity="${c.k==='s'?.22:.08}"/>
  <path d="M8 26H152M8 52H152" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>
  ${band(24)}${band(124)}<rect x="8" y="0" width="144" height="7" fill="url(#m${u})"/><rect x="8" y="70" width="144" height="8" rx="3" fill="url(#m${u})"/>
  <rect x="66" y="-2" width="28" height="44" rx="6" fill="url(#m${u})" stroke="${c.o}" stroke-width="2"/>${gem}${dia}</svg>`;
 const lid=`<svg class="ch-lid" viewBox="0 0 160 60"><defs><linearGradient id="lw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.w1}"/><stop offset="1" stop-color="${c.w2}"/></linearGradient>
  <linearGradient id="lm${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.m1}"/><stop offset=".55" stop-color="${c.m2}"/><stop offset="1" stop-color="${c.m3}"/></linearGradient></defs>
  <path d="M8 60V30Q8 6 80 6Q152 6 152 30V60z" fill="url(#lw${u})" stroke="${c.o}" stroke-width="3"/><path d="M16 56V30Q18 14 60 11L40 56z" fill="#fff" opacity="${c.k==='s'?.25:.1}"/>
  <path d="M8 40Q80 30 152 40" stroke="#000" stroke-opacity=".15" stroke-width="1.5" fill="none"/>
  <path d="M24 60V22Q24 12 36 10V60zM124 10Q136 12 136 22V60h-12z" fill="url(#lm${u})"/>
  <path d="M8 60V52H152V60z" fill="url(#lm${u})"/><path d="M8 30Q8 6 80 6Q152 6 152 30" fill="none" stroke="url(#lm${u})" stroke-width="5"/>
  ${c.crown?`<path d="M58 12L55-8l12 9 13-17 13 17 12-9-3 20z" fill="url(#lw${u})" stroke="${c.o}" stroke-width="2" stroke-linejoin="round"/><circle cx="80" cy="2" r="3.2" fill="#f43f5e" stroke="#fff" stroke-width="1"/><circle cx="66" cy="5" r="2" fill="#7dd3fc"/><circle cx="94" cy="5" r="2" fill="#7dd3fc"/>`:''}</svg>`;
 return `<div class="chest c-${c.k}${c.spark?' spark':''}" data-c="${id}"><div class="ch-glow"></div><div class="ch-rays"></div>${lid}${body}<div class="ch-shadow"></div></div>`};


CHEST.confetti=(el,n=40)=>{const c=['#fbbf24','#f472b6','#60a5fa','#34d399','#a78bfa','#f87171','#fff'];let s='';for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=70+Math.random()*130;s+=`<b style="--x:${(Math.cos(a)*v).toFixed(0)}px;--y:${(Math.sin(a)*v-70).toFixed(0)}px;--r:${(Math.random()*900-450).toFixed(0)}deg;background:${c[i%7]};animation-delay:${(Math.random()*.15).toFixed(2)}s"></b>`}
 const d=document.createElement('div');d.className='cx-cf';d.innerHTML=s;el.appendChild(d);setTimeout(()=>d.remove(),2600)};
/* Ventana del cofre: felicitación → «Reclamar y abrir» → tiembla, se abre y sale el premio.
   o={id:'d1'…'s3',place,per:'AAAA-MM-DD',who:{nick,color},roll:()=>premio|null,done} */
CHEST.show=function(o){
 const c=CHEST[o.id],od=CHEST.odds[o.id],daily=c.k==='d',pl=['','1.º','2.º','3.º'][o.place],md=['','🥇','🥈','🥉'][o.place];
 const y=lnow();y.setDate(y.getDate()-1);const f=new Date(o.per+'T12:00'),fd=f.toLocaleDateString('es-ES',{day:'numeric',month:'long'});
 const wk=!daily||o.wk; /* daily = trae un sombrero. Un cofre de sombreros sin wk es uno diario de los de antes, que seguía sin abrir */
 const ws=new Date(f);if(daily)ws.setDate(ws.getDate()-7);
 const when=wk?'Has acabado la semana del '+ws.toLocaleDateString('es-ES',{day:'numeric',month:'long'}):o.per===dk(y)?'Ayer acabaste':'El '+fd+' acabaste';
 const ov=document.createElement('div');ov.className='cx-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 ov.innerHTML=`<div class="cx k-${c.k}"><div class="cx-flash"></div>
  <span class="cx-md cx-hide">${o.tag||md+' '+(wk?'Podio de la semana':'Podio del día')}</span>
  <h2 class="cx-hide">¡Enhorabuena, ${esc(o.who.nick)}!</h2>
  <p class="cx-sub cx-hide">${o.sub||`${when} <b>${pl}</b> en el ranking${wk?'':' diario'}. ${o.more?`Te llevas <b>dos cofres</b>: ${daily?'este, con un sombrero, y otro':'este, con una tarjeta de perfil, y otro'} después.`:`Te has ganado un cofre${daily?' de sombreros':' dorado'}.`}`}</p>
  <div class="cx-stage">${CHEST.svg(o.id).replace('class="chest','class="chest idle')}<div class="cx-item"></div></div>
  <div class="cx-hide cx-btm"><p class="cx-cn">${c.n} · ${daily?'trae un sombrero':'trae una tarjeta de perfil'}</p>
   <div class="cx-od">${od.map((p,i)=>p?`<i style="width:${p}%;background:${CHEST.rar[i][1]}"></i>`:'').join('')}</div>
   <div class="cx-ol">${od.map((p,i)=>p?`<span><b style="background:${CHEST.rar[i][1]}"></b>${CHEST.rar[i][0]} ${p}%</span>`:'').join('')}</div>
   <button type="button" class="cx-btn" data-cx="open">Reclamar y abrir el cofre</button></div>
  <div class="cx-res"></div></div>`;
 document.body.appendChild(ov);
 const cx=ov.querySelector('.cx'),ch=ov.querySelector('.chest'),it=ov.querySelector('.cx-item'),res=ov.querySelector('.cx-res'),bt=ov.querySelector('[data-cx=open]');
 const close=()=>{ov.remove();o.done&&o.done()};bt.focus();
 const reveal=r=>{ch.classList.remove('shake');ch.classList.add('open');
   if(r&&r.dup&&!r.id){res.innerHTML='<h3>Cofre ya abierto</h3><p>Ya abriste este cofre en otro dispositivo.</p><button type="button" class="cx-btn" data-cx="close">Vale</button>';
    cx.classList.add('revealed');res.querySelector('[data-cx=close]').onclick=close;return}
   if(!r){res.innerHTML='<h3>¡Ya lo tienes todo!</h3><p>Has conseguido todos los objetos de este cofre.</p><button type="button" class="cx-btn" data-cx="close">Genial</button>';
    cx.classList.add('revealed');res.querySelector('[data-cx=close]').onclick=close;return}
   const nm=bb(o.who.nick);cx.style.setProperty('--rc',CHEST.rar[r.rar][1]);
   it.innerHTML=r.type==='hat'?`<div class="av" data-hat="${r.id}" style="background:${o.who.color}">${nm}</div>`
    :`<div class="cx-card" data-pbg="${r.id}"><div class="av" style="background:${o.who.color}">${nm}</div><b>${esc(o.who.nick)}</b></div>`;
   res.innerHTML=r.dup
    ?`<span class="cx-rar">${CHEST.rar[r.rar][0]}</span><h3>Cofre ya abierto</h3><p>Lo abriste en otro dispositivo y te tocó: ${r.name}${r.anim?' · animado':''}</p>
    <button type="button" class="cx-btn" data-cx="close">Vale</button>`
    :`<span class="cx-rar">${CHEST.rar[r.rar][0]}</span><h3>${r.type==='hat'?'¡Nuevo sombrero!':'¡Nueva tarjeta de perfil!'}</h3><p>${r.name}${r.anim?' · animado':''}</p>
    <button type="button" class="cx-btn" data-cx="equip">${r.type==='hat'?'Ponérmelo ahora':'Usarla ahora'}</button><button type="button" class="cx-btn ghost2" data-cx="close">Más tarde</button>`;
   cx.classList.add('revealed');if(!r.dup)CHEST.confetti(cx.querySelector('.cx-stage'),r.rar>=2?60:36);
   res.querySelector('[data-cx=close]').onclick=close;const eq=res.querySelector('[data-cx=equip]');if(eq)eq.onclick=()=>{close();cofEquip(r)}};
 /* El premio se confirma en el servidor antes de abrir (o.roll puede devolver una promesa). Sin conexión, el cofre se queda cerrado y se puede reintentar. */
 const go=()=>{bt.onclick=null;
  cx.classList.add('opening');ch.classList.remove('idle');ch.classList.add('shake');
  Promise.all([Promise.resolve().then(o.roll).catch(()=>({err:1})),new Promise(f=>setTimeout(f,950))]).then(([r])=>{
   if(r&&r.err){ch.classList.remove('shake');ch.classList.add('idle');cx.classList.remove('opening');
    bt.textContent='Sin conexión · Reintentar';bt.onclick=go;
    if(!ov.querySelector('[data-cx=later]')){const l=document.createElement('button');l.type='button';l.className='cx-btn ghost2';l.dataset.cx='later';l.textContent='Más tarde';
     l.onclick=()=>{cofHold=Date.now()+5*60e3;ov.remove()};bt.after(l)}
    return}
   reveal(r)})};
 bt.onclick=go;
 return ov};

/* ---------- Inventario de cofres: S.cof = {h:[sombreros], k:[tarjetas], q:[cofres sin abrir], c:{d:día revisado, w:semana revisada}, o:[cofres ya abiertos]} ---------- */
const COF_KEY=/^[a-z0-9-]{1,20}$/,COF_PER=/^[dw]:\d{4}-\d{2}-\d{2}$/;
const cofHas=(t,id)=>!!(S.cof&&Array.isArray(S.cof[t])&&S.cof[t].includes(id));
function cofClean(v){
  const o=v&&typeof v==='object'?v:{},ids=(a,ok)=>[...new Set((Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&ok(x)))];
  const q=(Array.isArray(o.q)?o.q:[]).filter(x=>x&&CHEST[x.id]&&COF_PER.test(x.per)&&(x.per[0]==='d')===(x.id[0]==='d')).map(x=>({id:x.id,per:x.per,...(x.w?{w:1}:{})})).slice(0,10);
  return {h:ids(o.h,x=>COF_HATS.some(h=>h.id===x)),k:ids(o.k,x=>COF_BGS.some(b=>b.id===x)||COF_EXC.some(b=>b.id===x)),q,o:ids(o.o,x=>COF_PER.test(x)).sort().slice(-80),
    c:{d:/^\d{4}-\d{2}-\d{2}$/.test(o.c&&o.c.d)?o.c.d:'',w:/^\d{4}-\d{2}-\d{2}$/.test(o.c&&o.c.w)?o.c.w:''}};
}
/* Dos dispositivos: se suman los objetos; un cofre abierto en cualquiera de los dos ya no vuelve a la cola */
function cofMerge(a,b){
  const x=cofClean(a),y=cofClean(b),o=[...new Set([...x.o,...y.o])].sort().slice(-80),seen=new Set();
  const q=[...x.q,...y.q].filter(c=>!o.includes(c.per)&&!seen.has(c.per)&&seen.add(c.per));
  return {h:[...new Set([...x.h,...y.h])],k:[...new Set([...x.k,...y.k])],q,o,c:{d:x.c.d>y.c.d?x.c.d:y.c.d,w:x.c.w>y.c.w?x.c.w:y.c.w}};
}

/* ---------- Quién ha quedado en el podio: con el registro diario (dl, minutos por día) que publica cada perfil ----------
   Cuentan los 7 días de la semana del ranking que acaba de cerrarse. Mínimo para optar a los cofres: 3 h en la semana. Con pocos participantes no se reparten todos los puestos:
   2 personas → solo el 1.º · 3 personas → 1.º y 2.º · 4 o más → el top 3. */
const COF_MIN=180;
let cofBusy=false,cofFetched=0;
function cofPlace(keys){
  const ms=members().map(m=>({me:m.me,t:keys.reduce((a,k)=>a+((m.dl&&m.dl[k])||0),0)})).filter(m=>m.t>=COF_MIN).sort((a,b)=>b.t-a.t);
  const i=ms.findIndex(m=>m.me),room=Math.min(3,ms.length-1);
  return i>=0&&i<room?i+1:0;
}
function cofCheck(){
  if(document.hidden)return; /* con la pestaña en segundo plano no se consulta la nube ni se enseña nada; al volver, el listener de abajo lo relanza */
  if(cofBusy||!S.nick||!fb.ok||!S.cof)return;
  if(fb.acct&&!fb.pulled)return; /* espera a traer de la nube lo que ya se abrió en otros dispositivos */
  const end=dk(weekFri()),ws=weekFri();ws.setDate(ws.getDate()-7);const wk=dk(ws),wkeys=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return dk(d)});
  if(S.cof.c.w===wk)return cofShowNext();
  /* hacen falta los perfiles de los demás (normalmente solo se leen con Comunidad abierta) */
  if(!Object.keys(fb.users||{}).length||Date.now()-cofFetched>10*60e3){
    if(Date.now()-cofFetched<60e3)return;
    cofBusy=true;cofFetched=Date.now();Promise.resolve(fetchUsers()).finally(()=>{cofBusy=false;setTimeout(cofCheck,500)});return}
  /* Los dos cofres del puesto: d1-d3 (sombrero) con per 'd:viernes en que se cierra la semana' y s1-s3 (tarjeta) con per 'w:viernes en que empezó'.
     Así cada uno tiene su propia clave en chest_claims y vale el mismo SQL de siempre. */
  const p=cofPlace(wkeys),add=(ch,per)=>{if(p&&!S.cof.o.includes(per)&&!S.cof.q.some(c=>c.per===per))S.cof.q.push({id:ch+p,per,w:1})};
  add('d','d:'+end);add('s','w:'+wk);S.cof.c.w=wk;
  save(true);syncProgress(true);cofShowNext();
}
setInterval(cofCheck,20e3);setTimeout(cofCheck,4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(cofCheck,800)}); /* al volver a la pestaña: repartir/enseñar lo que quedó encolado */

/* ---------- Sorteo: rareza según el cofre, y dentro de ella algo que aún no tengas (si ya lo tienes todo, sube de rareza) ---------- */
const cofItem=(daily,x)=>({type:daily?'hat':'card',id:x.id,name:x.n.replace(/ \(animado\)$/,''),rar:x.r,anim:!!x.a});
function cofRoll(id){
  const od=CHEST.odds[id],daily=id[0]==='d',pool=daily?COF_HATS:COF_BGS,t=daily?'h':'k';
  let r=Math.random()*100,tier=0;for(let i=0;i<4;i++){if(r<od[i]){tier=i;break}r-=od[i];tier=i}
  const order=[tier,...[1,2,3].map(n=>tier+n).filter(n=>n<4),...[1,2,3].map(n=>tier-n).filter(n=>n>=0)];
  for(const tr of order){const free=pool.filter(x=>x.r===tr&&!cofHas(t,x.id));if(free.length)return cofItem(daily,free[Math.floor(Math.random()*free.length)])}
  return null;
}
/* ---------- Reclamo en el servidor (tabla chest_claims, clave única uid + per) ----------
   Así un cofre solo se abre una vez aunque tengas la app abierta en varios móviles u ordenadores:
   el primero que lo reclama se queda el premio; los demás reciben «ya abierto» y el mismo objeto. */
let cofHold=0,cofNoSql=false;
const cofGone=e=>e&&(e.code==='42P01'||e.code==='PGRST205'); /* aún no se ha ejecutado el SQL de chest_claims */
async function cofClaim(c,r){
  if(cofNoSql)return {ok:true};
  if(!fb.ok||!sb||!fb.uid)return {err:1};
  try{
    const{error}=await sb.from('chest_claims').insert({uid:fb.uid,per:c.per,chest:c.id,item:r?r.id:null});
    if(!error)return {ok:true};
    if(cofGone(error)){cofNoSql=true;console.warn('Cofres: falta la tabla chest_claims (ejecuta supabase/schema.sql). Sin ella se puede abrir un cofre en varios dispositivos.');return {ok:true}}
    if(error.code!=='23505')throw error;
    const{data,error:e2}=await sb.from('chest_claims').select('item').eq('uid',fb.uid).eq('per',c.per).maybeSingle();
    if(e2)throw e2;
    return {dup:true,item:data?data.item:null};
  }catch(e){console.warn('Cofres:',e.message||e);return {err:1}}
}
/* Mete en el inventario el objeto que salió en otro dispositivo y quita el cofre de la cola */
function cofTake(c,item){
  const daily=c.id[0]==='d',t=daily?'h':'k',x=item&&(daily?COF_HATS:COF_BGS).find(p=>p.id===item);
  if(x&&!cofHas(t,x.id))S.cof[t].push(x.id);
  S.cof.q=S.cof.q.filter(q=>q.per!==c.per);if(!S.cof.o.includes(c.per))S.cof.o=[...S.cof.o,c.per].sort().slice(-80);
  save(true);syncProgress(true);
  return x?{...cofItem(daily,x),dup:true}:{dup:true};
}
function cofEquip(r){
  if(r.type==='hat')S.hat=r.id;else S.bg=r.id;
  S.cosAt=Date.now();
  save(true);render();sync(true);
  toast(r.type==='hat'?`🎩 Te has puesto: ${r.name}`:`🖼️ Tarjeta cambiada: ${r.name}`);
}
let cofPeek=false;
let cofMiniTold=false;
async function cofShowNext(){
  /* En la vista mini (panel del notch, ?view=mini) la ventana del cofre no cabe y no se podía cerrar ni pulsar «Reclamar»:
     ahí no se enseña. El cofre sigue esperando y sale al abrir MatEstudi completo (botón ⤢). */
  if(document.documentElement.classList.contains('mini')){if(S.cof&&S.cof.q.length&&!cofMiniTold){cofMiniTold=true;toast('🎁 Tienes un cofre esperando: ábrelo en MatEstudi completo (⤢)',5000)}return}
  if(document.hidden||cofPeek||Date.now()<cofHold||!S.cof||!S.cof.q.length||document.querySelector('.cx-ov')||($('#dlg')&&$('#dlg').open))return;
  const c=S.cof.q[0],daily=c.id[0]==='d';
  /* ¿ya se abrió en otro dispositivo? entonces no se vuelve a enseñar */
  if(!cofNoSql&&fb.ok&&sb&&fb.uid){
    cofPeek=true;let row=null,bad=false;
    try{const{data,error}=await sb.from('chest_claims').select('item').eq('uid',fb.uid).eq('per',c.per).maybeSingle();
      if(error){if(cofGone(error))cofNoSql=true;else bad=true}else row=data}catch(e){bad=true}
    cofPeek=false;
    if(bad){cofHold=Date.now()+60e3;return}
    if(row){const r=cofTake(c,row.item);if(r.id)toast(`Ese cofre ya lo abriste en otro dispositivo (${r.name})`);return setTimeout(cofShowNext,600)}
    if(S.cof.q[0]!==c||document.querySelector('.cx-ov')||($('#dlg')&&$('#dlg').open))return;
  }
  const more=!!c.w&&S.cof.q.some(x=>x!==c&&x.w&&x.id[1]===c.id[1]&&x.id[0]!==c.id[0]); /* queda el otro cofre de la pareja */
  CHEST.show({id:c.id,place:+c.id[1],per:c.per.slice(2),wk:!!c.w,more,who:{nick:S.nick,color:S.color},
    roll:async()=>{
      if(!S.cof.q.some(x=>x.per===c.per)&&S.cof.o.includes(c.per))return {dup:true}; /* abierto en otra pestaña mientras tanto */
      const r=cofRoll(c.id),cl=await cofClaim(c,r);
      if(cl.err)return cl;
      if(cl.dup)return cofTake(c,cl.item);
      if(r&&!cofHas(daily?'h':'k',r.id))S.cof[daily?'h':'k'].push(r.id);
      S.cof.q=S.cof.q.filter(x=>x.per!==c.per);S.cof.o=[...S.cof.o,c.per].sort().slice(-80);save(true);syncProgress(true);return r},
    done:()=>setTimeout(cofShowNext,600)});
}

/* ---------- Cofres en el podio: los dos de cada puesto, debajo de su escalón (solo en Semana, ranking del grupo) ---------- */
let cofSel=null;
const cofMini=p=>S.rank!=='weekly'?'':`<div class="pd-chs">${['d'+p,'s'+p].map(id=>`<button type="button" class="pd-ch${cofSel===id?' on':''}" data-chest="${id}" aria-pressed="${cofSel===id}" aria-label="${CHEST[id].n}, puesto ${p}: ver qué puede tocar">${CHEST.svg(id,'pd')}</button>`).join('')}</div>`;
const cofInfo=()=>{if(S.rank!=='weekly')return '';const id=cofSel;if(!id)return '<p class="pd-hint">El top 3 de la semana se lleva <b>dos cofres</b>: uno de sombreros y uno dorado. Se reparten el viernes a las 14:00 (mínimo 3 h).</p>';const c=CHEST[id],od=CHEST.odds[id];
  return `<div class="pd-ci k-${c.k}"><div class="pd-cih"><b>${c.n}</b><span>${c.k==='d'?'Trae un sombrero':'Trae una tarjeta de perfil'}</span></div>
  <div class="cx-od">${od.map((p,i)=>p?`<i style="width:${p}%;background:${CHEST.rar[i][1]}"></i>`:'').join('')}</div>
  <div class="cx-ol">${od.map((p,i)=>p?`<span><b style="background:${CHEST.rar[i][1]}"></b>${CHEST.rar[i][0]} ${p}%</span>`:'').join('')}</div></div>`};
document.addEventListener('click',e=>{const b=e.target.closest('.pd-ch');if(!b)return;const id=b.dataset.chest;cofSel=cofSel===id?null:id;render()});
