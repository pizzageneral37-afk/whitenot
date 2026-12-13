/* Whitenot v11 */
(function(){
'use strict';
var SCRIPT=document.currentScript&&document.currentScript.src||location.href;
var STUDIO=new URL('../vendor/studio.min.js',SCRIPT).href;
function sendBooking(payload){
  try{var all=JSON.parse(localStorage.getItem('wn_bookings')||'[]');all.push(payload);localStorage.setItem('wn_bookings',JSON.stringify(all));}catch(e){}
  if(window.WN_BOOKING_ENDPOINT){return fetch(window.WN_BOOKING_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(function(r){return r.ok;}).catch(function(){return false;});}
  return Promise.resolve(true);
}
window.sendBooking=sendBooking;
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var PKG={solo:{label:'Solo',min:1,max:1,def:1},friends:{label:'Friends',min:2,max:3,def:3},team:{label:'Team Night',min:4,max:14,def:8},full:{label:'Full Venue',min:15,max:15,def:15}};
function pkgFor(n){return n<=1?'solo':n<=3?'friends':n<=14?'team':'full';}
var S={n:8,pkg:'team',date:'',time:'',name:'',phone:'',email:'',note:''},subs=[],studios=[];
function set(o){for(var k in o)S[k]=o[k];if('n' in o&&!('pkg' in o))S.pkg=pkgFor(S.n);subs.forEach(function(f){f();});}
function sub(f){subs.push(f);}
window.__wnState=S;

/* shared readouts */
sub(function(){
  $$('[data-n-out]').forEach(function(e){e.textContent=S.n;});
  $$('[data-pkg-out]').forEach(function(e){e.textContent=PKG[S.pkg].label;});
  $$('[data-n-range]').forEach(function(r){r.value=S.n;r.style.setProperty('--v',((S.n-1)/14*100)+'%');});
  $$('[data-preset]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.preset===S.n));});
  studios.forEach(function(s){s.set(S.n);});
});

/* menu */
var menu=$('#menu'),lastFocus=null;
function openMenu(){if(!menu)return;lastFocus=document.activeElement;menu.classList.add('on');menu.removeAttribute('inert');document.body.classList.add('lock');$('[data-menu-close]',menu).focus();}
function closeMenu(){if(!menu||!menu.classList.contains('on'))return;menu.classList.remove('on');menu.setAttribute('inert','');document.body.classList.remove('lock');lastFocus&&lastFocus.focus();}
$$('[data-menu-open]').forEach(function(b){b.addEventListener('click',openMenu);});
if(menu){$('[data-menu-close]',menu).addEventListener('click',closeMenu);$$('nav a, .btn',menu).forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('on');menu.setAttribute('inert','');document.body.classList.remove('lock');});});}

/* booking flow */
function Flow(root){
  var steps=$$('.step',root),bars=$$('.prog i',root),cur=1;
  function go(k,noFocus){cur=k;steps.forEach(function(s){s.classList.toggle('on',+s.dataset.step===k);});bars.forEach(function(b,i){b.classList.toggle('on',i<Math.min(k,4));});
    $('.prog',root).style.visibility=k===5?'hidden':'visible';
    if(!noFocus){var st=$('.step.on',root),f=k===5?st:$('h2',st);if(f){f.setAttribute('tabindex','-1');f.focus({preventScroll:true});}}
    root.dispatchEvent(new CustomEvent('step',{detail:k}));}
  function paint(){
    $$('[data-pkg]',root).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.pkg===S.pkg));});
    $$('[data-time]',root).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.time===S.time));});
    var d=$('[data-date]',root);if(d&&d.value!==S.date)d.value=S.date;
  }
  sub(paint);
  $$('[data-pkg]',root).forEach(function(b){b.addEventListener('click',function(){var p=PKG[b.dataset.pkg];set({pkg:b.dataset.pkg,n:p.def});setTimeout(function(){go(p.min===p.max?3:2);},reduce?0:220);});});
  $('[data-dec]',root).addEventListener('click',function(){set({n:Math.max(1,S.n-1)});});
  $('[data-inc]',root).addEventListener('click',function(){set({n:Math.min(15,S.n+1)});});
  var date=$('[data-date]',root),t=new Date();date.min=new Date(t.getTime()-t.getTimezoneOffset()*6e4).toISOString().slice(0,10);
  date.addEventListener('change',function(){S.date=date.value;$('[data-err3]',root).textContent='';if(S.date&&S.time)setTimeout(function(){go(4);},reduce?0:260);});
  $$('[data-time]',root).forEach(function(b){b.addEventListener('click',function(){set({time:b.dataset.time});$('[data-err3]',root).textContent='';if(S.date)setTimeout(function(){go(4);},reduce?0:260);});});
  $$('[data-prev]',root).forEach(function(b){b.addEventListener('click',function(){go(cur===3&&PKG[S.pkg].min===PKG[S.pkg].max?1:cur-1);});});
  $$('[data-next]',root).forEach(function(b){b.addEventListener('click',function(){
    if(cur===3){S.date=date.value;if(!S.date||!S.time){$('[data-err3]',root).textContent=!S.date?'Pick a date.':'Pick a time.';return;}}
    go(cur+1);});});
  var phone=$('[data-phone]',root);
  phone.addEventListener('input',function(){var v=phone.value.replace(/\D/g,'').replace(/^63/,'').replace(/^0/,'').slice(0,10);phone.value=v.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/,function(m,a,b,c){return [a,b,c].filter(Boolean).join(' ');});});
  $('[data-send]',root).addEventListener('click',function(){
    var name=$('[data-name]',root).value.trim(),ph=phone.value.replace(/\D/g,''),em=$('[data-email]',root).value.trim(),e=$('[data-err4]',root);
    if(name.length<2){e.textContent='Add your name.';return;}
    if(!/^9\d{9}$/.test(ph)){e.textContent='Add a PH mobile number, like 917 123 4567.';return;}
    if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){e.textContent='Check your email address.';return;}
    e.textContent='';var btn=this;btn.disabled=true;
    var ref='WN-'+Math.random().toString(36).slice(2,7).toUpperCase();
    set({name:name,phone:'+63'+ph,email:em});
    var payload={ref:ref,pkg:S.pkg,chairs:S.n,date:S.date,time:S.time,name:name,phone:'+63'+ph,email:em,note:S.note||'',page:location.pathname,at:new Date().toISOString()};
    sendBooking(payload).then(function(){btn.disabled=false;
      $('[data-s-n]',root).textContent=S.n+' · '+PKG[S.pkg].label;
      $('[data-s-d]',root).textContent=S.date+' · '+S.time;
      $('[data-s-ref]',root).textContent=ref;go(5);});
  });
  $('[data-restart]',root).addEventListener('click',function(){set({date:'',time:'',note:''});go(1);});
  paint();
  return {go:go,get step(){return cur;}};
}
var flows={};$$('[data-flow]').forEach(function(f){flows[f.id]=Flow(f);});

/* sheet */
var sheet=$('#sheet'),sheetFocus=null;
function openSheet(o){
  o=o||{};
  if(!sheet){var fl=$('#flow');if(fl){fl.scrollIntoView({behavior:reduce?'auto':'smooth'});}return;}
  if(o.n)set({n:o.n,pkg:o.pkg||pkgFor(o.n)});if(o.note!=null)S.note=o.note;
  sheetFocus=document.activeElement;sheet.classList.add('on');sheet.setAttribute('aria-hidden','false');document.body.classList.add('lock');
  flows.sf.go(o.step||1,true);setTimeout(function(){var h=$('.step.on h2',sheet)||$('.x',sheet);h.setAttribute('tabindex','-1');h.focus({preventScroll:true});},60);
}
function closeSheet(){if(!sheet||!sheet.classList.contains('on'))return;sheet.classList.remove('on');sheet.setAttribute('aria-hidden','true');document.body.classList.remove('lock');sheetFocus&&sheetFocus.focus({preventScroll:true});}
window.openBooking=openSheet;
if(sheet){$$('[data-close]',sheet).forEach(function(b){b.addEventListener('click',closeSheet);});
  var panel=$('.panel',sheet),y0=null;
  panel.addEventListener('touchstart',function(e){if($('.p-bd',sheet).scrollTop>0)return;y0=e.touches[0].clientY;},{passive:true});
  panel.addEventListener('touchmove',function(e){if(y0==null)return;var dy=e.touches[0].clientY-y0;if(dy>0&&innerWidth<900){panel.style.transition='none';panel.style.transform='translateY('+dy+'px)';}},{passive:true});
  panel.addEventListener('touchend',function(e){if(y0==null)return;var dy=e.changedTouches[0].clientY-y0;y0=null;panel.style.transition='';panel.style.transform='';if(dy>110&&innerWidth<900)closeSheet();});
}
addEventListener('keydown',function(e){if(e.key==='Escape'){closeSheet();closeMenu();}
  if(e.key==='Tab'&&sheet&&sheet.classList.contains('on')){var f=$$('button:not([disabled]),input,a[href]',$('.panel',sheet)).filter(function(x){return x.offsetParent;});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
$$('[data-book]').forEach(function(b){b.addEventListener('click',function(){openSheet({step:1});});});
$$('[data-book-n]').forEach(function(b){b.addEventListener('click',function(){openSheet({n:S.n,step:3});});});

/* tiers */
$$('[data-tier]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.tier,p=PKG[k];openSheet({n:p.def,pkg:k,step:p.min===p.max?3:2});});});
/* picker */
$$('[data-n-range]').forEach(function(r){r.addEventListener('input',function(){set({n:+r.value});});});
$$('[data-preset]').forEach(function(b){b.addEventListener('click',function(){set({n:+b.dataset.preset});});});

/* hero film: load the right video after first paint, Apple-style scale on scroll */
var film=$('[data-film]');
if(film){
  var v=$('video',film);
  if(v){var start=function(){v.src=innerWidth<700?v.dataset.srcM:v.dataset.srcD;v.preload='auto';var p=v.play();p&&p.catch(function(){});v.addEventListener('playing',function(){v.style.opacity='1';},{once:true});};
    v.style.opacity='0';v.style.transition='opacity .8s';
    if(!reduce){if(document.readyState==='complete')setTimeout(start,300);else addEventListener('load',function(){setTimeout(start,300);});}
    new IntersectionObserver(function(es){if(!v.src)return;es[0].isIntersecting?v.play().catch(function(){}):v.pause();}).observe(film);}
  if(!reduce){var tick=false,upd=function(){tick=false;var r=film.getBoundingClientRect(),h=innerHeight,p=Math.min(1,Math.max(0,(h-r.top)/(h*0.9)));film.style.setProperty('--fs',(0.94+0.06*p).toFixed(4));};
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});upd();}
}

/* lookbook dots */
var look=$('[data-look]'),dots=$('[data-dots]');
if(look&&dots){var cards=$$('.card',look);dots.innerHTML=cards.map(function(){return '<i></i>';}).join('');var ds=$$('i',dots);
  var mark=function(){var c=look.scrollLeft+look.clientWidth/2,best=0,bd=1e9;cards.forEach(function(k,i){var m=k.offsetLeft+k.offsetWidth/2,d=Math.abs(m-c);if(d<bd){bd=d;best=i;}});ds.forEach(function(d,i){d.classList.toggle('on',i===best);});};
  look.addEventListener('scroll',function(){requestAnimationFrame(mark);},{passive:true});mark();}

/* corporate planner */
var pl=$('[data-planner]');
if(pl){
  var G={g:24,occ:'Team building'};
  var plan=function(){var g=G.g,rounds=Math.ceil(g/15),hours=1+rounds,rows=[['Arrival and lounge','30 min'],['Dentist checks','as you arrive']];
    for(var i=1;i<=rounds;i++){var inR=i<rounds?15:g-15*(rounds-1);rows.push([(rounds>1?'Round '+i:'Whitening')+' · '+inR+' chairs','about 1 hr']);}
    rows.push(['Group photo','10 min']);
    return {g:g,rounds:rounds,hours:hours,rows:rows};};
  var paintP=function(){var p=plan();$('[data-g-out]',pl).textContent=p.g;var r=$('[data-g-range]',pl);r.value=p.g;r.style.setProperty('--v',((p.g-4)/36*100)+'%');
    $('[data-r-out]',pl).textContent=p.rounds===1?'1 round':p.rounds+' rounds';$('[data-h-out]',pl).textContent='about '+p.hours+' hours';
    $('[data-sched]',pl).innerHTML=p.rows.map(function(x){return '<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>';}).join('');
    $$('[data-occ]',pl).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.occ===G.occ));});};
  $('[data-g-range]',pl).addEventListener('input',function(){G.g=+this.value;paintP();});
  $$('[data-occ]',pl).forEach(function(b){b.addEventListener('click',function(){G.occ=b.dataset.occ;paintP();});});
  var brief=function(){var p=plan();return ['Whitenot team night, BGC','Occasion: '+G.occ,'Guests: '+p.g,'Format: '+(p.rounds===1?'1 round':p.rounds+' rounds')+' on 15 chairs, about '+p.hours+' hours','Includes: licensed dentist check, live DJ, calamansi bar, group photo','Pricing at launch. Contact: hello@whitenot.example'].join('\n');};
  window.__wnBrief=brief;
  $('[data-copy]',pl).addEventListener('click',function(){var b=this,txt=brief(),ok=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy HR brief';},1800);};
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(ok,function(){fb();});}else fb();
    function fb(){var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}ta.remove();ok();}});
  $$('[data-req]').forEach(function(b){b.addEventListener('click',function(){var p=plan();openSheet({n:Math.min(15,p.g),pkg:p.g>=15?'full':'team',step:3,note:G.occ+', '+p.g+' guests, '+p.rounds+' round(s)'});});});
  paintP();
}

/* 3D studio: lazy, visibility gated, safe fallback */
function glOK(){try{var c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return false;var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return true;}catch(e){return false;}}
var stages=$$('[data-studio]');
if(stages.length){
  var boot=function(st){if(st.__b)return;st.__b=1;if(!glOK()){document.documentElement.classList.add('no-gl');return;}
    import(STUDIO).then(function(m){var s=m.mountStudio(st,{n:S.n,reduce:reduce,compact:!!st.closest('.bk-top'),onPick:function(n){set({n:n});}});studios.push(s);s.set(S.n);})
    .catch(function(e){(window.__wnErr=window.__wnErr||[]).push(String(e));document.documentElement.classList.add('no-gl');});};
  /* the poster is a real render of the studio, so WebGL only spins up once the visitor engages (keeps first load light) */
  var engaged=false,armed=[];
  var engage=function(){if(engaged)return;engaged=true;armed.forEach(function(f){f();});};
  ['pointerdown','touchstart','keydown','wheel','scroll','pointermove'].forEach(function(ev){addEventListener(ev,engage,{passive:true,once:true});});
  stages.forEach(function(st){
    armed.push(function(){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();boot(st);}},{rootMargin:'400px 0px'}).observe(st);});
  });
}
/* v14 hero quick form */
var qf=$('[data-qf]');
if(qf){var qn=3,qErr=$('[data-qf-err]',qf),qName=$('[data-qf-name]',qf),qC=$('[data-qf-contact]',qf),last=null;
  var qPaint=function(){$$('[data-qn]',qf).forEach(function(b){b.setAttribute('aria-checked',String(+b.dataset.qn===qn));});};
  $$('[data-qn]',qf).forEach(function(b){b.addEventListener('click',function(){qn=+b.dataset.qn;qPaint();});});
  var okEls=function(on){$('[data-qf-ok]',qf).setAttribute('aria-hidden',String(!on));$$('[data-qf-ok] button,[data-qf-ok] .qf-t',qf).forEach(function(x){x.tabIndex=on?0:-1;});$$('[data-qf-in] button,[data-qf-in] input,[data-qf-in] a',qf).forEach(function(x){x.tabIndex=on?-1:0;});};
  [qName,qC].forEach(function(x){x.addEventListener('input',function(){x.removeAttribute('aria-invalid');qErr.textContent='';});});
  qf.addEventListener('submit',function(ev){ev.preventDefault();
    var name=qName.value.trim(),c=qC.value.trim(),em='',ph='';
    if(name.length<2){qName.setAttribute('aria-invalid','true');qErr.textContent='Add your name.';qName.focus();return;}
    if(c.indexOf('@')>-1){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)){qC.setAttribute('aria-invalid','true');qErr.textContent='Check your email address.';qC.focus();return;}em=c;}
    else{var d=c.replace(/\D/g,'').replace(/^63/,'').replace(/^0/,'');if(!/^9\d{9}$/.test(d)){qC.setAttribute('aria-invalid','true');qErr.textContent=c?'Use a PH mobile like 0917 123 4567, or an email.':'Add a phone or email.';qC.focus();return;}ph='+63'+d;}
    qErr.textContent='';var pkg=pkgFor(qn),ref='WN-'+Math.random().toString(36).slice(2,7).toUpperCase();
    set({n:qn,pkg:pkg,name:name,phone:ph,email:em});
    last={n:qn,pkg:pkg,name:name,ph:ph,em:em};
    var payload={ref:ref,pkg:pkg,chairs:qn,date:'',time:'',name:name,phone:ph,email:em,note:'',page:location.pathname,at:new Date().toISOString(),source:'hero-quick-form'};
    sendBooking(payload).then(function(){$('[data-qf-n]',qf).textContent=qn===1?'1 chair':qn+' chairs';qf.classList.add('done');okEls(true);$('.qf-t',qf).focus({preventScroll:true});});
  });
  $('[data-qf-date]',qf).addEventListener('click',function(){if(!last)return;
    if(sheet){var n=$('[data-name]',sheet),p=$('[data-phone]',sheet),e=$('[data-email]',sheet);if(n)n.value=last.name;if(p&&last.ph){var d=last.ph.slice(3);p.value=d.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3');}if(e)e.value=last.em;}
    openSheet({n:last.n,pkg:last.pkg,step:3});});
  $('[data-qf-done]',qf).addEventListener('click',function(){qf.classList.remove('done');okEls(false);qName.value='';qC.value='';qName.focus({preventScroll:true});});
  okEls(false);qPaint();
}
/* /book/: flow step changes keep the 3D bar in view on phones */
set({n:S.n});
})();
