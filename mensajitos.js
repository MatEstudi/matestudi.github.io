/* Mensajitos navideños del 23, 24 y 25 de diciembre de 2026.
   Para quitarlos después del día 25: borra este archivo y su <script> en index.html. */
(function(){
  var MSGS={
    '2026-12-23':{e:'📚',t:'Acaban las clases... ¡y empieza el estudio! 📖'},
    '2026-12-24':{e:'🎄',t:'Feliz Nochebuena amores 😘'},
    '2026-12-25':{e:'🎁',t:'Feliz Navidad! 🌟'}
  };
  var d=new Date(),today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var msg=MSGS[today];
  if(!msg)return;
  var SEEN='ms_mensajito_dia';
  try{if(localStorage.getItem(SEEN)===today)return}catch(e){}

  function show(){
    var style=document.createElement('style');
    style.textContent=
      'dialog#mensajito{position:fixed;width:min(360px,88vw);max-height:min(86vh,86dvh);margin:auto;padding:30px 24px 22px;border:1px solid rgba(255,255,255,.8);border-radius:30px;overflow:hidden;text-align:center;color:#3b1220;'+
        'background:radial-gradient(120px 120px at 12% 6%,rgba(255,255,255,.95),transparent 70%),radial-gradient(150px 150px at 94% 4%,rgba(253,224,71,.65),transparent 70%),radial-gradient(130px 130px at 5% 96%,rgba(187,247,208,.7),transparent 70%),linear-gradient(155deg,#fff1f2,#ffe4e6 48%,#ecfdf5);'+
        'box-shadow:0 26px 80px -20px rgba(190,18,60,.5),0 0 0 7px rgba(255,255,255,.3) inset;opacity:1;transform:none;transition:none;overscroll-behavior:contain}'+
      'dialog#mensajito[open]{animation:msgIn .5s cubic-bezier(.2,1.35,.4,1) both}'+
      'dialog#mensajito::backdrop{background:rgba(10,8,30,.5);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);transition:none}'+
      'dialog#mensajito::before{content:"✦";position:absolute;top:14px;left:18px;color:#f59e0b;font-size:18px;animation:msgTwinkle 1.6s ease-in-out infinite}'+
      'dialog#mensajito::after{content:"✦";position:absolute;top:20px;right:20px;color:#f43f5e;font-size:14px;animation:msgTwinkle 1.6s .5s ease-in-out infinite}'+
      '.msg-emoji{display:inline-block;font-size:56px;line-height:1;filter:drop-shadow(0 8px 12px rgba(190,18,60,.22));animation:msgBounce 1.8s ease-in-out infinite}'+
      '.msg-title{margin:16px 0 0;font:700 23px/1.25 var(--f1);color:#7f1d1d;letter-spacing:-.01em}'+
      '.msg-btn{margin-top:24px;padding:12px 30px;border-radius:99px;background:linear-gradient(135deg,#e11d48,#f97316);color:#fff;font:600 15px var(--f2);box-shadow:0 10px 24px -10px rgba(225,29,72,.75);transition:transform .15s,filter .15s}'+
      '.msg-btn:hover{filter:brightness(1.06)}.msg-btn:active{transform:scale(.96)}'+
      '@keyframes msgIn{from{opacity:0;transform:translateY(18px) scale(.85)}to{opacity:1;transform:none}}'+
      '@keyframes msgBounce{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(4deg)}}'+
      '@keyframes msgTwinkle{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}'+
      '@media (prefers-reduced-motion:reduce){dialog#mensajito[open],.msg-emoji,dialog#mensajito::before,dialog#mensajito::after{animation:none}}';
    document.head.appendChild(style);

    var dlg=document.createElement('dialog');
    dlg.id='mensajito';
    dlg.setAttribute('aria-labelledby','msg-title');
    var emo=document.createElement('div');
    emo.className='msg-emoji';emo.setAttribute('aria-hidden','true');emo.textContent=msg.e;
    var title=document.createElement('h2');
    title.className='msg-title';title.id='msg-title';title.textContent=msg.t;
    var btn=document.createElement('button');
    btn.type='button';btn.className='msg-btn';btn.textContent='¡Genial! ✨';
    dlg.append(emo,title,btn);
    dlg.addEventListener('click',function(e){
      if(e.target!==dlg)return;
      var r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
    });
    dlg.addEventListener('close',function(){dlg.remove()});
    btn.addEventListener('click',function(){dlg.close()});
    document.body.appendChild(dlg);
    try{localStorage.setItem(SEEN,today)}catch(e){}
    try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}
  }

  var done=false,timer=null;
  function check(){
    if(done)return;
    clearTimeout(timer);
    if(document.visibilityState==='hidden')return;
    if(document.getElementById('ms-intro')){timer=setTimeout(check,120);return}
    done=true;
    document.removeEventListener('visibilitychange',onVis);
    show();
  }
  function onVis(){if(document.visibilityState==='visible')check()}
  document.addEventListener('visibilitychange',onVis);
  check();
})();
