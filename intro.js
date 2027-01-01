/* ---------- Intro cinematográfica (pantalla de entrada) ----------
   Se carga en <head>, antes de pintar nada, por dos motivos:
   · decidir si se enseña sin parpadeos: añade html.ms-intro antes de que exista el <body>
     (style.css solo muestra #ms-intro con esa clase);
   · no depender de ningún otro script: aunque el CDN de Supabase tarde, la intro y el botón «Saltar» funcionan.
   No retrasa la carga: no espera a ningún recurso y el resto de scripts se siguen descargando en paralelo.

   No sale: con «reducir movimiento», en la vista mini (?view=mini), si la pestaña se abre en segundo plano,
   ni si ya se vio en esta pestaña (sessionStorage): recargar o volver a la página no la repite.

   Tiempos (cuentan desde el primer fotograma pintado):
   · la salida empieza a los MIN ms si la página ya está montada (DOMContentLoaded = app.js ya hizo render());
     si aún no lo está, en cuanto lo esté, y como muy tarde a los MAX ms;
   · OUT = lo que dura la salida (cuadra con las transiciones de style.css) → total normal ≈ MIN + OUT ≈ 2,2 s.
   «Saltar», Esc, cualquier tecla o tocar la pantalla: salida rápida (SKIP ms). */
(function(){
  const R=document.documentElement,KEY='ms_intro',BG='#0b0e1c',
      MIN=1450,MAX=4000,OUT=750,SKIP=240,SAFE=8000;
  let show=true;
  try{
    show=!R.classList.contains('mini')&&document.visibilityState!=='hidden'&&
      !matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem(KEY);
  }catch(e){} /* sin sessionStorage (algunos modos privados): se enseña igualmente */
  if(!show){document.addEventListener('DOMContentLoaded',rm);return}
  try{sessionStorage.setItem(KEY,'1')}catch(e){}

  R.classList.add('ms-intro');
  const timers=[];let ready=false,minOk=false,going=false,gone=false;
  function at(ms,f){timers.push(setTimeout(f,ms))}
  at(SAFE,done); /* red de seguridad: pase lo que pase, a los 8 s ya no está */

  /* Barra del navegador / estado del móvil oscura mientras dura (se restaura al acabar) */
  const metas=[].map.call(document.querySelectorAll('meta[name="theme-color"]'),function(m){const c=m.content;m.content=BG;return [m,c]});

  function rm(){const el=document.getElementById('ms-intro');if(el)el.remove();return el}
  function leave(fast){
    if(going)return;going=true;
    R.classList.add(fast?'ms-intro-skip':'ms-intro-out');
    at(fast?SKIP:OUT,done);
  }
  function done(){
    if(gone)return;gone=going=true;
    timers.forEach(clearTimeout);
    if(!rm())document.addEventListener('DOMContentLoaded',rm); /* aún no se había leído el <body> */
    R.classList.remove('ms-intro','ms-intro-out','ms-intro-skip');
    metas.forEach(function(x){x[0].content=x[1]});
    removeEventListener('keydown',onKey,true);
    removeEventListener('wheel',noScroll,true);
    removeEventListener('touchmove',noScroll,true);
    document.removeEventListener('click',onClick,true);
    document.removeEventListener('visibilitychange',onVis);
    document.removeEventListener('animationstart',onAnim,true);
  }
  /* Mientras se ve la intro, las teclas no llegan a la app (si no, Espacio arrancaría el cronómetro y 1/2/3 cambiarían de vista
     por detrás sin que se vea): cualquier tecla la salta. Tab se deja pasar: el primer Tab enfoca «Saltar». */
  function onKey(e){
    if(going||e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|Control|Alt|AltGraph|Meta|CapsLock|Fn|OS)$/.test(e.key))return;
    e.preventDefault();e.stopPropagation();leave(true);
  }
  function onClick(e){if(!going&&e.target.closest&&e.target.closest('#ms-intro'))leave(true)}
  function noScroll(e){if(!going&&e.cancelable)e.preventDefault()} /* sin tocar el overflow de html/body: no hay salto de la barra de scroll */
  function onVis(){if(document.hidden)done()} /* si cambias de pestaña a mitad, al volver ya está la app */

  addEventListener('keydown',onKey,true);
  addEventListener('wheel',noScroll,{capture:true,passive:false});
  addEventListener('touchmove',noScroll,{capture:true,passive:false});
  document.addEventListener('click',onClick,true);
  document.addEventListener('visibilitychange',onVis);
  document.addEventListener('DOMContentLoaded',function(){ready=true;if(minOk)leave(false)});
  /* El reloj empieza cuando la animación CSS arranca de verdad (primer fotograma pintado, que puede llegar
     bastante después de este script si style.css tarda); si por lo que sea el evento no llega, 1 s después del primer rAF. */
  let started=false;
  function start(){
    if(started)return;started=true;
    document.removeEventListener('animationstart',onAnim,true);
    at(MIN,function(){minOk=true;if(ready)leave(false)});
    at(MAX,function(){leave(false)});
  }
  function onAnim(e){if(e.animationName==='msi-glow')start()}
  document.addEventListener('animationstart',onAnim,true);
  requestAnimationFrame(function(){at(1000,start)});
})();
