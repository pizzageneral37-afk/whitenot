/* Whitenot flagship site v5 */
(function(){
'use strict';
var d=document,root=d.documentElement;
root.classList.remove('no-js');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce) root.classList.add('reduce');

/* ---------- analytics no-op hooks ---------- */
function track(name,data){
  try{ if(typeof window.wnTrack==='function') window.wnTrack(name,data||{}); }catch(e){}
  try{ if(Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({event:name},data||{})); }catch(e){}
}

/* ---------- booking backend hook ---------- */
// Saves locally now. Set window.WN_BOOKING_ENDPOINT (e.g. a Formspree URL) to also POST it.
function sendBooking(payload){
  try{
    var all=JSON.parse(localStorage.getItem('wn_bookings')||'[]');
    all.push(payload); localStorage.setItem('wn_bookings',JSON.stringify(all));
  }catch(e){}
  if(window.WN_BOOKING_ENDPOINT){
    return fetch(window.WN_BOOKING_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)})
      .then(function(r){return r.ok;}).catch(function(){return false;});
  }
  return Promise.resolve(true);
}
window.sendBooking=sendBooking;

/* ---------- shared data ---------- */
var ARC=[[10,30],[11,44.92],[13.96,53.37],[18.73,59.33],[25.06,63.49],[32.64,66.17],[41.1,67.61],[50,68],[58.9,67.61],[67.36,66.17],[74.94,63.49],[81.27,59.33],[86.04,53.37],[89,44.92],[90,30]];
function arcSVG(cls,r){
  var s='<svg class="'+cls+'" viewBox="4 22 92 52" aria-hidden="true">';
  ARC.forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r||3.6)+'" style="animation-delay:'+(i*45)+'ms"/>';});
  return s+'</svg>';
}
var WHO={
  solo:{label:'Solo',sub:'1',min:1,max:1,def:1,quick:[]},
  friends:{label:'Friends',sub:'2–3',min:2,max:3,def:2,quick:[2,3]},
  team:{label:'Team',sub:'4–15',min:4,max:15,def:8,quick:[4,6,8,10,12,15]},
  company:{label:'Company',sub:'16+',min:16,max:200,def:24,quick:[16,20,30,45,60]}
};
function whoForSize(n){return n<=1?'solo':n<=3?'friends':n<=15?'team':'company';}
var OCC_SOCIAL=['Birthday','Pre-wedding','Date night','Just because'];
var OCC_WORK=['Team night','Quarter-end','New-joiner welcome','Client thank-you','Year-end','Birthday'];
var TIMES=['Afternoon','Early evening','Late evening'];
var funnels=[];
function todayISO(){var t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmtDate(iso){return iso?new Date(iso+'T12:00').toLocaleDateString('en-PH',{weekday:'short',day:'numeric',month:'short'}):'';}

/* ---------- funnel ---------- */
function buildFunnel(el,idx){
  var id='f'+idx;
  var st={step:1,who:el.getAttribute('data-preset')||'',size:0,occasion:'',date:'',flex:false,time:'',name:'',phone:'',email:'',company:''};
  var whoOpts=Object.keys(WHO).map(function(k){return '<label class="opt opt-who"><input type="radio" name="'+id+'who" value="'+k+'"><span><b>'+WHO[k].label+'</b><em>'+WHO[k].sub+'</em></span></label>';}).join('');
  var timeOpts=TIMES.map(function(o){return '<label class="opt"><input type="radio" name="'+id+'time" value="'+o+'"><span>'+o+'</span></label>';}).join('');
  var dots='';for(var i=0;i<15;i++)dots+='<i></i>';
  el.innerHTML=
  '<div class="f-head"><div><h2 class="f-title" id="'+id+'t">Reserve chairs</h2><span class="f-dots" aria-hidden="true">'+dots+'</span></div><span class="f-count" aria-live="polite">Step <b data-n>1</b> of 5</span></div>'+
  '<div class="f-bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'+
  '<form novalidate aria-labelledby="'+id+'t">'+
   '<fieldset class="f-step" data-s="1"><legend class="f-q">Who\'s coming?</legend><div class="f-opts">'+whoOpts+'</div><p class="err" data-err="who">Pick who\'s coming to continue.</p></fieldset>'+
   '<div class="f-step" data-s="2"><p class="f-q" id="'+id+'sz">How many?</p>'+
     '<div class="quick" data-quick role="group" aria-label="Quick pick group size"></div>'+
     '<div class="size-row"><button type="button" class="size-btn" data-dec aria-label="One less person">&minus;</button><div class="size-num" aria-live="polite" aria-labelledby="'+id+'sz"><span data-size>8</span><small data-sizel>people</small></div><button type="button" class="size-btn" data-inc aria-label="One more person">+</button>'+arcSVG('mini-arc')+'</div>'+
     '<p class="small muted" data-sizenote style="margin:0 0 12px"></p>'+
     '<fieldset><legend class="small muted" style="margin-bottom:8px">Occasion</legend><div class="chips" data-occ></div></fieldset></div>'+
   '<div class="f-step" data-s="3"><p class="f-q">When?</p>'+
     '<label class="field"><span>Date</span><input class="inp" type="date" name="date" min="'+todayISO()+'"></label>'+
     '<label class="check" style="margin:-2px 0 14px"><input type="checkbox" name="flex"> Flexible</label>'+
     '<fieldset><legend class="small muted" style="margin-bottom:8px">Time</legend><div class="chips">'+timeOpts+'</div></fieldset>'+
     '<p class="err" data-err="when">Pick a date (or flexible) and a time.</p></div>'+
   '<div class="f-step" data-s="4"><p class="f-q">Your details</p>'+
     '<label class="field"><span>Name</span><input class="inp" name="name" autocomplete="name" required><span class="err" data-err="name">Enter your name.</span></label>'+
     '<label class="field"><span>Mobile</span><span class="phone"><b>+63</b><input class="inp" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="917 123 4567" maxlength="13" required></span><span class="err" data-err="phone">Use a PH mobile, e.g. 917 123 4567.</span></label>'+
     '<div class="two"><label class="field"><span>Email (optional)</span><input class="inp" name="email" type="email" autocomplete="email"></label>'+
     '<label class="field" data-co><span>Company (optional)</span><input class="inp" name="company" autocomplete="organization"></label></div>'+
     '<span class="err" data-err="email">Check the email address.</span></div>'+
   '<div class="f-step" data-s="5"><p class="f-q">Confirm</p><dl class="review" data-review></dl>'+
     '<label class="check"><input type="checkbox" name="ok"> Text or email me about this request.</label><p class="err" data-err="ok">Tick to continue.</p></div>'+
   '<div class="f-nav"><button type="button" class="btn back" data-back hidden>Back</button><button type="submit" class="btn btn-led" data-next>Continue</button></div>'+
   '<p class="f-note" data-note>No payment to request.</p>'+
  '</form>'+
  '<div class="f-done" role="status" tabindex="-1">'+arcSVG('',4.2)+'<h3 data-dh>Request received.</h3><p data-dp></p><span class="ref" data-ref></span><br><button type="button" data-again>New request</button></div>';

  var form=el.querySelector('form'),steps=el.querySelectorAll('.f-step'),bars=el.querySelectorAll('.f-bar i'),hdots=el.querySelectorAll('.f-dots i');
  var nBtn=el.querySelector('[data-next]'),bBtn=el.querySelector('[data-back]'),nEl=el.querySelector('[data-n]');
  var q=function(s){return el.querySelector(s);};
  var E=function(n){return form.elements[n];};
  var lastLit=0;
  function emit(){
    var lit=st.who?Math.min(st.size||WHO[st.who].def,15):0;
    hdots.forEach(function(dd,i){var on=i<lit;if(dd.classList.contains('on')!==on){dd.style.transitionDelay=(Math.abs(i-lastLit)*28)+'ms';dd.classList.toggle('on',on);}});
    lastLit=lit;
    el.dispatchEvent(new CustomEvent('wn:state',{bubbles:true,detail:Object.assign({},st)}));
  }
  function err(k,on){var e=q('[data-err="'+k+'"]');if(e)e.classList.toggle('on',!!on);}
  function renderOcc(){
    var list=(st.who==='team'||st.who==='company')?OCC_WORK:OCC_SOCIAL;
    if(st.occasion&&list.indexOf(st.occasion)<0) list=list.concat([st.occasion]);
    var box=q('[data-occ]');
    if(box.getAttribute('data-for')===st.who+'|'+list.length){box.querySelectorAll('input').forEach(function(r){r.checked=r.value===st.occasion;});return;}
    box.setAttribute('data-for',st.who+'|'+list.length);
    box.innerHTML=list.map(function(o){return '<label class="opt"><input type="radio" name="'+id+'occ" value="'+esc(o)+'"'+(o===st.occasion?' checked':'')+'><span>'+esc(o)+'</span></label>';}).join('');
  }
  function renderSize(){
    var w=WHO[st.who]||WHO.team; if(!st.size) st.size=w.def;
    st.size=Math.max(w.min,Math.min(w.max,st.size));
    q('[data-size]').textContent=st.size;
    q('[data-sizel]').textContent=st.size===1?'person':'people';
    q('[data-dec]').disabled=st.size<=w.min; q('[data-inc]').disabled=st.size>=w.max;
    var lit=Math.min(st.size,15);
    el.querySelectorAll('.mini-arc circle').forEach(function(c,i){c.classList.toggle('on',i<lit);});
    var qb=q('[data-quick]');
    qb.innerHTML=w.quick.map(function(n){return '<button type="button" class="qk" data-qk="'+n+'" aria-pressed="'+(n===st.size)+'">'+n+'</button>';}).join('');
    qb.style.display=w.quick.length?'':'none';
    var note=st.who==='company'?'Rounds of up to 15.':st.who==='team'?(st.size===15?'The full row.':st.size+' chairs side by side.'):st.who==='friends'?'Side by side.':'Your own chair.';
    q('[data-sizenote]').textContent=note;
    renderOcc();
    emit();
  }
  function showStep(n,focus){
    st.step=n;
    steps.forEach(function(s){s.classList.toggle('on',+s.getAttribute('data-s')===n);});
    bars.forEach(function(b,i){b.classList.toggle('on',i<n);b.classList.toggle('now',i===n-1);});
    nEl.textContent=n; bBtn.hidden=n===1;
    el.setAttribute('data-step',n);
    nBtn.textContent=n===5?'Send request':'Continue';
    if(n===2) renderSize();
    if(n===4) q('[data-co]').style.display=(st.who==='team'||st.who==='company')?'':'none';
    if(n===5) renderReview();
    track('funnel_step_view',{step:n,funnel:id});
    emit();
    if(focus){var f=steps[n-1].querySelector('input:checked,input:not([type=hidden]),button');if(f)f.focus({preventScroll:true});}
  }
  function whenText(){return [fmtDate(st.date),st.flex?(st.date?'flexible':'Flexible dates'):'',st.time].filter(Boolean).join(', ');}
  function renderReview(){
    var rows=[['Who',WHO[st.who].label,1],['Group size',st.size+(st.size===1?' person':' people')+(st.occasion?', '+st.occasion:''),2],['When',whenText(),3],['Name',st.name,4],['Mobile','+63 '+st.phone,4]];
    if(st.email) rows.push(['Email',st.email,4]);
    if(st.company) rows.push(['Company',st.company,4]);
    q('[data-review]').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'<button type="button" data-goto="'+r[2]+'" aria-label="Edit '+r[0]+'">Edit</button></dd></div>';}).join('');
  }
  function normPhone(v){var x=v.replace(/\D/g,'');if(x.indexOf('63')===0&&x.length===12)x=x.slice(2);if(x.charAt(0)==='0')x=x.slice(1);return x;}
  function validate(n){
    if(n===1){var c=form.querySelector('input[name="'+id+'who"]:checked');err('who',!c);if(!c)return false;if(st.who!==c.value){st.who=c.value;st.size=0;}return true;}
    if(n===2){var o=form.querySelector('input[name="'+id+'occ"]:checked');st.occasion=o?o.value:'';return true;}
    if(n===3){st.date=E('date').value;st.flex=E('flex').checked;var t=form.querySelector('input[name="'+id+'time"]:checked');st.time=t?t.value:'';var ok=(st.date||st.flex)&&st.time&&(!st.date||st.date>=todayISO());err('when',!ok);return !!ok;}
    if(n===4){
      st.name=E('name').value.trim();st.email=E('email').value.trim();st.company=E('company').value.trim();
      var p=normPhone(E('phone').value),okN=st.name.length>1,okP=/^9\d{9}$/.test(p),okE=!st.email||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email);
      err('name',!okN);err('phone',!okP);err('email',!okE);
      E('name').setAttribute('aria-invalid',!okN);E('phone').setAttribute('aria-invalid',!okP);E('email').setAttribute('aria-invalid',!okE);
      q('.phone').classList.toggle('bad',!okP);
      if(okP){st.phone=p.slice(0,3)+' '+p.slice(3,6)+' '+p.slice(6);E('phone').value=st.phone;}
      var first=!okN?E('name'):!okP?E('phone'):!okE?E('email'):null; if(first)first.focus();
      return okN&&okP&&okE;
    }
    if(n===5){var ok5=E('ok').checked;err('ok',!ok5);return ok5;}
    return true;
  }
  var advT=null;
  function autoAdvance(from){clearTimeout(advT);el.classList.add('pick');advT=setTimeout(function(){el.classList.remove('pick');if(st.step===from&&validate(from))showStep(from+1,true);},reduce?0:180);}
  form.addEventListener('change',function(e){
    var t=e.target;
    if(t.name===id+'who'){err('who',false);if(st.who!==t.value){st.who=t.value;st.size=0;}emit();autoAdvance(1);}
    else if(t.name===id+'occ'){st.occasion=t.value;emit();}
    else if(t.name===id+'time'){st.time=t.value;err('when',false);emit();}
    else if(t.name==='date'||t.name==='flex'){st.date=E('date').value;st.flex=E('flex').checked;emit();}
  });
  form.addEventListener('click',function(e){var t=e.target;if(t.name===id+'who'&&t.checked&&st.step===1&&st.who===t.value){autoAdvance(1);}});
  form.addEventListener('input',function(e){if(e.target.name==='name'){st.name=e.target.value.trim();emit();}});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!validate(st.step))return;
    if(st.step<5){showStep(st.step+1,true);return;}
    var ref='WN-'+Date.now().toString(36).toUpperCase().slice(-6);
    var payload={ref:ref,who:st.who,size:st.size,occasion:st.occasion,date:st.date,flexible:st.flex,time:st.time,name:st.name,phone:'+63 '+st.phone,email:st.email,company:st.company,page:location.pathname,created:new Date().toISOString()};
    nBtn.disabled=true;
    sendBooking(payload).then(function(){
      track('funnel_complete',{funnel:id,who:st.who,size:st.size});
      form.style.display='none';el.querySelector('.f-head').style.display='none';el.querySelector('.f-bar').style.display='none';
      var dn=el.querySelector('.f-done');dn.classList.add('on');el.classList.add('done');
      q('[data-dh]').textContent='Request received, '+st.name.split(' ')[0]+'.';
      q('[data-dp]').textContent='We\'ll text +63 '+st.phone+' to confirm. Nothing is charged.';
      q('[data-ref]').textContent='Request '+ref;
      st.done=true;emit();
      dn.focus({preventScroll:true});
    });
  });
  bBtn.addEventListener('click',function(){if(st.step>1)showStep(st.step-1,true);});
  el.addEventListener('click',function(e){
    var g=e.target.closest('[data-goto]');if(g){showStep(+g.getAttribute('data-goto'),true);return;}
    var qk=e.target.closest('[data-qk]');
    if(qk){st.size=+qk.getAttribute('data-qk');renderSize();var b=q('[data-qk="'+st.size+'"]');if(b)b.classList.add('lit');autoAdvance(2);return;}
    if(e.target.closest('[data-dec]')){st.size--;renderSize();}
    if(e.target.closest('[data-inc]')){st.size++;renderSize();}
    if(e.target.closest('[data-again]')){reset();showStep(1,true);}
  });
  function reset(){form.reset();st={step:1,who:el.getAttribute('data-preset')||'',size:0,occasion:'',date:'',flex:false,time:'',name:'',phone:'',email:'',company:''};form.style.display='';el.querySelector('.f-head').style.display='';el.querySelector('.f-bar').style.display='';el.querySelector('.f-done').classList.remove('on');el.classList.remove('done');nBtn.disabled=false;if(st.who)setWho(st.who);}
  E('phone').addEventListener('input',function(){var p=normPhone(E('phone').value).slice(0,10);var f=p.length>6?p.slice(0,3)+' '+p.slice(3,6)+' '+p.slice(6):p.length>3?p.slice(0,3)+' '+p.slice(3):p;if(E('phone').value!==f)E('phone').value=f;});
  function setWho(w){var r=form.querySelector('input[name="'+id+'who"][value="'+w+'"]');if(r)r.checked=true;st.who=w;}
  if(st.who) setWho(st.who);
  showStep(1,false);
  var api={el:el,state:st,prefill:function(o){
    o=o||{};
    if(el.classList.contains('done'))reset();
    if(o.size){st.size=+o.size;st.who=o.who||whoForSize(st.size);}else if(o.who){st.who=o.who;st.size=0;}
    if(o.occasion)st.occasion=o.occasion;
    if(st.who){setWho(st.who);renderSize();}
    showStep(o.step||(o.size?3:st.who?2:1),false);
  },focus:function(){var s=steps[st.step-1];var f=s&&s.querySelector('input,button');if(f)f.focus({preventScroll:true});}};
  funnels.push(api);
  return api;
}
d.querySelectorAll('[data-funnel]').forEach(buildFunnel);

/* ---------- smooth scroll (Lenis, desktop pointers only) ---------- */
var lenis=null;
if(!reduce&&window.Lenis&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){
  lenis=new Lenis({duration:1.25,smoothWheel:true,wheelMultiplier:.9,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));}});
  if(window.gsap&&window.ScrollTrigger){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000);});gsap.ticker.lagSmoothing(0);}
  else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf);})(0);}
}
function scrollToEl(t,off){
  off=off||-96;
  if(lenis) lenis.scrollTo(t,{offset:off,duration:1.2});
  else{var y=t.getBoundingClientRect().top+window.pageYOffset+off;window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});}
}
d.addEventListener('click',function(e){
  var a=e.target.closest('a[href^="#"]');
  if(a&&!a.hasAttribute('data-book')){var h=a.getAttribute('href');if(h.length>1){var t=d.querySelector(h);if(t){e.preventDefault();scrollToEl(t,-72);}}}
});

/* ---------- book CTAs ---------- */
function book(o){
  var f=funnels[0];
  if(!f){location.href=(root.getAttribute('data-base')||'./')+'book/'+(o&&o.size?'?size='+o.size:'');return;}
  if(o&&(o.size||o.who||o.occasion)) f.prefill(o);
  if(sheetMode()){openSheet();return;}
  scrollToEl(f.el,window.innerWidth<600?-76:-110);
  setTimeout(function(){f.el.classList.remove('flash');void f.el.offsetWidth;f.el.classList.add('flash');f.focus();},reduce?0:900);
}
/* ---------- v9 mobile: native bottom-sheet booking + menu drawer ---------- */
var MQ=window.matchMedia('(max-width: 899.98px)'),bs=d.querySelector('[data-bsheet]'),bsBody=bs&&bs.querySelector('.bs-body'),bsPanel=bs&&bs.querySelector('.bs-panel');
var hf=(bs&&funnels[0])?funnels[0]:null,fHome=hf&&hf.el.parentNode,fMark=hf&&d.createComment('funnel-home'),bsOpen=false,bsLast=null;
if(hf)fHome.insertBefore(fMark,hf.el);
function sheetMode(){return !!(hf&&MQ.matches);}
function placeFunnel(){if(!hf)return;if(MQ.matches){if(hf.el.parentNode!==bsBody)bsBody.appendChild(hf.el);}else{if(bsOpen)closeSheet(true);if(hf.el.parentNode!==fHome)fHome.insertBefore(hf.el,fMark.nextSibling);}}
function openSheet(){if(!bs||bsOpen)return;bsOpen=true;bsLast=d.activeElement;closeMenu();bs.hidden=false;bsPanel.style.transform='';root.classList.add('bs-lock');void bs.offsetWidth;bs.classList.add('open');track('sheet_open',{});setTimeout(function(){if(bsOpen)hf.focus();},reduce?0:420);}
function closeSheet(now){if(!bsOpen)return;bsOpen=false;bs.classList.remove('open');root.classList.remove('bs-lock');bsPanel.style.transform='';var fin=function(){if(!bsOpen)bs.hidden=true;};if(now||reduce)fin();else setTimeout(fin,460);if(bsLast&&bsLast.focus)try{bsLast.focus({preventScroll:true});}catch(_){}}
if(bs){
  placeFunnel();
  if(MQ.addEventListener)MQ.addEventListener('change',placeFunnel);else if(MQ.addListener)MQ.addListener(placeFunnel);
  bs.addEventListener('click',function(e){if(e.target.closest('[data-bs-close]'))closeSheet();});
  var dr=bs.querySelector('[data-bs-drag]'),y0=null,dy=0;
  dr.addEventListener('pointerdown',function(e){if(e.target.closest('.bs-x'))return;y0=e.clientY;dy=0;bsPanel.style.transition='none';try{dr.setPointerCapture(e.pointerId);}catch(_){}});
  dr.addEventListener('pointermove',function(e){if(y0===null)return;dy=Math.max(0,e.clientY-y0);bsPanel.style.transform='translateY('+dy+'px)';});
  var up=function(){if(y0===null)return;y0=null;bsPanel.style.transition='';if(dy>90)closeSheet();else bsPanel.style.transform='';};
  dr.addEventListener('pointerup',up);dr.addEventListener('pointercancel',up);
}
var mn=d.querySelector('[data-mnav]'),mb=d.querySelector('[data-menu]');
function closeMenu(){if(!mn||mn.hidden)return;mn.classList.remove('open');mb.setAttribute('aria-expanded','false');root.classList.remove('mn-lock');setTimeout(function(){if(!mn.classList.contains('open'))mn.hidden=true;},reduce?0:360);}
function openMenu(){mn.hidden=false;void mn.offsetWidth;mn.classList.add('open');mb.setAttribute('aria-expanded','true');root.classList.add('mn-lock');var a=mn.querySelector('a');if(a)a.focus({preventScroll:true});}
if(mn&&mb){
  mb.addEventListener('click',function(){mn.hidden?openMenu():closeMenu();});
  mn.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';var t=h.charAt(0)==='#'&&d.querySelector(h);closeMenu();if(t){e.preventDefault();e.stopPropagation();setTimeout(function(){scrollToEl(t,-60);},reduce?0:200);}});
}
d.addEventListener('keydown',function(e){if(e.key==='Escape'){if(bsOpen)closeSheet();closeMenu();}});
window.WN={sheet:{open:function(){openSheet();},close:function(){closeSheet();},isOpen:function(){return bsOpen;}},prefill:function(o){if(funnels[0])funnels[0].prefill(o);},book:book};
d.addEventListener('click',function(e){
  var b=e.target.closest('[data-book]');if(!b)return;
  if(!funnels.length)return;
  e.preventDefault();
  var o={};if(b.getAttribute('data-size'))o.size=+b.getAttribute('data-size');if(b.getAttribute('data-who'))o.who=b.getAttribute('data-who');if(b.getAttribute('data-occasion'))o.occasion=b.getAttribute('data-occasion');
  book(o);
});
(function(){var p=new URLSearchParams(location.search);var s=+p.get('size'),w=p.get('who');if(funnels[0]&&(s||WHO[w]))funnels[0].prefill(s?{size:Math.min(200,Math.max(1,s))}:{who:w});})();

/* ---------- nav + floating mobile pill ---------- */
var nav=d.querySelector('.nav'),pill=d.querySelector('.float-book'),heroEl=d.querySelector('.hero,.c-hero'),fVisible=false;
if(pill&&funnels[0]&&'IntersectionObserver' in window){new IntersectionObserver(function(es){fVisible=es[0].isIntersecting;onScroll();},{threshold:0.15}).observe(funnels[0].el);}
var ctaVis=0;
if(pill&&'IntersectionObserver' in window){var ctaIO=new IntersectionObserver(function(es){es.forEach(function(en){ctaVis+=en.isIntersecting?1:(en.target.__v?-1:0);en.target.__v=en.isIntersecting;});ctaVis=Math.max(0,ctaVis);onScroll();},{threshold:0.01});d.querySelectorAll('main .btn[data-book],main a.btn[href*="book"]').forEach(function(b){if(!pill.contains(b))ctaIO.observe(b);});}
function onScroll(){
  var y=window.pageYOffset;
  if(nav)nav.classList.toggle('solid',y>40);
  if(pill){var past=heroEl?y>heroEl.offsetTop+heroEl.offsetHeight-120:y>600;var nearEnd=y+window.innerHeight>d.body.scrollHeight-180;pill.classList.toggle('show',past&&!fVisible&&!nearEnd&&!ctaVis);}
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- hero video (after load, keeps LCP on poster) ---------- */
var hv=d.querySelector('.hero-media video');
if(hv){
  var startVid=function(){
    if(reduce||(navigator.connection&&navigator.connection.saveData))return;
    var m=window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
    hv.src=hv.getAttribute(m?'data-src-m':'data-src');
    hv.load();
    var p=hv.play();if(p&&p.catch)p.catch(function(){});
    hv.addEventListener('playing',function(){hv.classList.add('on');},{once:true});
  };
  var vStarted=false,go=function(){if(vStarted)return;vStarted=true;startVid();};var arm=function(){setTimeout(go,2200);['pointerdown','scroll','keydown','touchstart'].forEach(function(ev){window.addEventListener(ev,go,{once:true,passive:true});});};if(d.readyState==='complete')arm();else window.addEventListener('load',arm);
}

/* ---------- v9 snap carousels (mobile story cards + packages) ---------- */
d.querySelectorAll('[data-snap]').forEach(function(sc){
  var items=[].slice.call(sc.children);if(items.length<2)return;
  var dots=d.createElement('div');dots.className='snap-dots';dots.setAttribute('aria-hidden','true');
  items.forEach(function(it,i){var b=d.createElement('i');if(!i)b.className='on';dots.appendChild(b);});
  sc.parentNode.insertBefore(dots,sc.nextSibling);
  var di=dots.children,cur=0,tk=false;
  function upd(){tk=false;var st=(items[1].offsetLeft-items[0].offsetLeft)||1,best=Math.max(0,Math.min(items.length-1,Math.round(sc.scrollLeft/st)));
    if(sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-4)best=items.length-1;
    if(best!==cur){di[cur].className='';di[best].className='on';cur=best;}
    items.forEach(function(it,i){it.classList.toggle('on',i===best);});}
  sc.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd);}},{passive:true});
});

/* ---------- compare slider with demo nudge ---------- */
d.querySelectorAll('[data-compare]').forEach(function(c){
  var r=c.querySelector('input[type=range]'),touched=false;
  function set(v){c.style.setProperty('--pos',v+'%');}
  r.addEventListener('input',function(){touched=true;c.classList.add('used');set(r.value);});
  set(r.value);
  /* touch: drag anywhere horizontally, page still scrolls vertically (touch-action:pan-y) */
  if(window.PointerEvent){
    var drag=false;
    var mv=function(e){var b=c.getBoundingClientRect();var v=Math.max(0,Math.min(100,(e.clientX-b.left)/b.width*100));r.value=v;touched=true;c.classList.add('used');set(v);};
    c.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;drag=true;mv(e);},{passive:true});
    c.addEventListener('pointermove',function(e){if(drag&&e.pointerType!=='mouse')mv(e);},{passive:true});
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){c.addEventListener(ev,function(){drag=false;},{passive:true});});
  }
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){io.disconnect();
      var keys=[[0,50],[.32,26],[.7,74],[1,50]],t0=null,D=2400;
      function ease(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;}
      function step(ts){if(touched)return;if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/D),v=50;
        for(var i=1;i<keys.length;i++){if(k<=keys[i][0]){var a=keys[i-1],b=keys[i],u=ease((k-a[0])/(b[0]-a[0]));v=a[1]+(b[1]-a[1])*u;break;}}
        set(v);r.value=v;if(k<1)requestAnimationFrame(step);}
      setTimeout(function(){requestAnimationFrame(step);},350);}});},{threshold:.5});
    io.observe(c);
  }
});

/* ---------- chair row (full + mini) ---------- */
var MODES={
  solo:{name:'Solo',desc:'Your chair, your playlist.',flow:['Check-in','Dentist check','Your chair','Aftercare tips']},
  friends:{name:'Friends',desc:'Side by side.',flow:['Lounge drinks','Dentist check','Side by side','Photo together']},
  team:{name:'Team Night',desc:'Lounge, DJ, then the row lights up.',flow:['Lounge and DJ','Dentist checks','The row lights up','Group photo']},
  full:{name:'Full Hall Buyout',desc:'All 15 chairs. The whole venue.',flow:['Venue is yours','DJ set','Checks in small groups','Full-row photo']}
};
function modeFor(v){return v<=1?'solo':v<=3?'friends':v<15?'team':'full';}
function chairRowSVG(mini){
  var W=1500,H=mini?330:460,base=mini?250:320,svg='<svg class="row-svg'+(mini?' mini':'')+'" viewBox="0 0 '+W+' '+H+'" '+(mini?'aria-hidden="true"':'role="group" aria-label="Row of 15 whitening chairs"')+'><defs>'+
   '<radialGradient id="ug'+(mini?'m':'')+'"><stop offset="0" stop-color="#7FB2FF" stop-opacity="1"/><stop offset=".4" stop-color="#2563EB" stop-opacity=".6"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient>'+
   '<linearGradient id="beam'+(mini?'m':'')+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DB8FF" stop-opacity=".55"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></linearGradient>'+
   '<radialGradient id="floor'+(mini?'m':'')+'" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2563EB" stop-opacity=".55"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient></defs>'+
   '<line class="ceil" x1="20" y1="8" x2="1480" y2="8"/>'+
   '<ellipse class="row-floor" cx="750" cy="'+(base+72)+'" rx="760" ry="70" fill="url(#floor'+(mini?'m':'')+')"/>';
  for(var i=0;i<15;i++){
    var k=(i-7)/7,x=58+i*98.857,y=base+62*(1-k*k),s=.8+.2*(1-k*k);
    svg+='<g class="chair" data-i="'+(i+1)+'"'+(mini?'':' tabindex="0" role="button" aria-label="Light up to chair '+(i+1)+'"')+' transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')">'+
     '<path class="beam" d="M-10 '+(-y+8)+' L10 '+(-y+8)+' L58 10 L-58 10 Z" fill="url(#beam'+(mini?'m':'')+')"/>'+
     '<g transform="scale('+s.toFixed(3)+')">'+
     '<ellipse class="under" cx="0" cy="8" rx="74" ry="18" fill="url(#ug'+(mini?'m':'')+')"/>'+
     '<ellipse class="ring" cx="0" cy="8" rx="60" ry="14"/>'+
     '<rect class="hit" x="-50" y="-210" width="100" height="240"/>'+
     '<rect class="body" x="-24" y="-12" width="48" height="12" rx="4"/>'+
     '<rect class="body" x="-36" y="-52" width="72" height="42" rx="14"/>'+
     '<rect class="body" x="-45" y="-82" width="14" height="56" rx="7"/><rect class="body" x="31" y="-82" width="14" height="56" rx="7"/>'+
     '<rect class="body" x="-31" y="-150" width="62" height="104" rx="24"/>'+
     '<path class="seam" d="M-18 -128 V-64 M18 -128 V-64 M-22 -40 H22"/>'+
     '<rect class="body" x="-19" y="-172" width="38" height="24" rx="11"/>'+
     '<rect class="strip" x="-30" y="-2" width="60" height="3" rx="1.5"/>'+
     '<circle class="bead" cx="0" cy="-194" r="6"/>'+
     (mini?'':'<text class="num" x="0" y="44">'+(i+1)+'</text>')+'</g></g>';
  }
  return svg+'</svg>';
}
function rowController(stage){
  var chairs=stage.querySelectorAll('.chair'),n=0;
  return function(v){
    v=Math.max(0,Math.min(15,v|0));
    var from=n;
    chairs.forEach(function(c,i){
      var on=i<v;
      if(c.classList.contains('on')!==on){
        var dist=on?(i-from):(from-1-i);
        c.style.setProperty('--d',(reduce?0:Math.max(0,dist)*45)+'ms');
        c.classList.toggle('on',on);
        if(on&&!reduce){c.classList.remove('ign');void c.getBBox();setTimeout(function(){c.classList.add('ign');},Math.max(0,dist)*45);}
      }
    });
    stage.style.setProperty('--floor',(.12+.88*v/15).toFixed(2));
    n=v;
  };
}
d.querySelectorAll('[data-chairs]').forEach(function(sec){
  var stage=sec.querySelector('.row-stage'),slider=sec.querySelector('.slider'),cnt=sec.querySelector('[data-count]'),cl=sec.querySelector('[data-countl]');
  var modeB=sec.querySelector('[data-mode]'),modeP=sec.querySelector('[data-modep]'),flowEl=sec.querySelector('[data-rowflow]'),cta=sec.querySelector('[data-rowbook]'),presets=sec.querySelectorAll('[data-preset-n]');
  stage.innerHTML=chairRowSVG(false);
  var light=rowController(stage),chairs=stage.querySelectorAll('.chair'),cur=0;
  function set(v,fromUser){
    v=Math.max(1,Math.min(15,v|0));
    light(v);
    slider.value=v;slider.style.setProperty('--fill',((v-1)/14*100)+'%');
    slider.setAttribute('aria-valuetext',v+(v===1?' chair':' chairs'));
    cnt.textContent=v;cl.textContent=v===1?'chair':'chairs';
    var m=MODES[modeFor(v)];
    if(modeB.textContent!==m.name){modeB.textContent=m.name;flowEl.innerHTML=m.flow.map(function(f,i){return '<li style="--i:'+i+'">'+f+'</li>';}).join('');}
    modeP.textContent=m.desc;
    cta.textContent=v===1?'Reserve 1 chair':v===15?'Reserve all 15 chairs':'Reserve '+v+' chairs';
    cta.setAttribute('data-size',v);
    presets.forEach(function(p){p.setAttribute('aria-pressed',String(+p.getAttribute('data-preset-n')===v));});
    if(stage.scrollWidth>stage.clientWidth+4){var sv=stage.querySelector('svg'),cx=(58+(v-1)*98.857)/1500*sv.getBoundingClientRect().width;stage.scrollTo({left:Math.max(0,cx-stage.clientWidth/2),behavior:reduce||!fromUser?'auto':'smooth'});}
    cur=v;sec.wnN=v;
    sec.dispatchEvent(new CustomEvent('wn:chairs',{detail:{n:v,user:!!fromUser}}));
  }
  sec.wnSet=set;
  slider.addEventListener('input',function(){set(+slider.value,true);});
  chairs.forEach(function(c){
    c.addEventListener('click',function(){set(+c.getAttribute('data-i'),true);});
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();set(+c.getAttribute('data-i'),true);}});
  });
  presets.forEach(function(p){p.addEventListener('click',function(){set(+p.getAttribute('data-preset-n'),true);});});
  set(1);
  if(reduce){set(8);}
  else if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){io.disconnect();setTimeout(function(){set(8,true);},250);}});},{threshold:.45});
    io.observe(stage);
  } else set(8);
});

/* ---------- VIP book page: live summary ---------- */
d.querySelectorAll('[data-vip]').forEach(function(v){
  var stage=v.querySelector('.vip-row'),bar=d.querySelector('[data-vipbar]');
  if(stage){stage.innerHTML=chairRowSVG(true);}
  var light=stage?rowController(stage):function(){};
  var f=d.querySelector('[data-funnel]');if(!f)return;
  var F=function(k){return v.querySelector('[data-v="'+k+'"]');};
  f.addEventListener('wn:state',function(e){
    var s=e.detail,lit=s.who?Math.min(s.size||WHO[s.who].def,15):0;
    light(lit);
    if(stage&&stage.wnN!==lit){stage.wnN=lit;stage.dispatchEvent(new CustomEvent('wn:chairs',{detail:{n:lit,user:true}}));}
    var m=s.who?MODES[modeFor(Math.min(s.size||WHO[s.who].def,15))]:null;
    var setv=function(k,val){var x=F(k);if(!x)return;x.textContent=val||'Not set yet';x.classList.toggle('empty',!val);};
    setv('mode',m?(s.who==='company'?'Company event':m.name):'');
    setv('size',s.who?(s.size||WHO[s.who].def)+((s.size||WHO[s.who].def)===1?' person':' people'):'');
    setv('occasion',s.occasion);
    setv('when',[fmtDate(s.date),s.flex?'flexible':'',s.time].filter(Boolean).join(', '));
    setv('name',s.name);
    v.querySelectorAll('.vip-steps li').forEach(function(li,i){li.classList.toggle('on',i<s.step);li.classList.toggle('now',i===s.step-1&&!s.done);});
    v.classList.toggle('done',!!s.done);
    if(bar){
      bar.querySelector('[data-b="t"]').textContent=s.done?'Request sent':m?((s.who==='company'?'Company event':m.name)+', '+(s.size||WHO[s.who].def)+(s.size===1?' person':' people')+(s.date?', '+fmtDate(s.date):'')):'Who\'s coming?';
      bar.querySelectorAll('i').forEach(function(dd,i){dd.classList.toggle('on',i<lit);});
      bar.querySelector('[data-b="s"]').textContent='Step '+s.step+' of 5';
    }
  });
  funnels[0]&&funnels[0].el.dispatchEvent(new Event('noop'));
  // initial paint
  var s0=funnels[0].state;f.dispatchEvent(new CustomEvent('wn:state',{detail:s0}));
});

/* ---------- corporate planner ---------- */
d.querySelectorAll('[data-planner]').forEach(function(pl){
  var sl=pl.querySelector('[data-psize]'),out=pl.querySelector('[data-pout]'),cnt=pl.querySelector('[data-pcount]'),copyBtn=pl.querySelector('[data-copy]'),reqBtn=pl.querySelector('[data-preq]'),status=pl.querySelector('[data-copystatus]');
  var occ='Quarter-end';
  var LINES={
    'Quarter-end':'Toast the quarter.',
    'New-joiner welcome':'Welcome the new faces.',
    'Client thank-you':'A thank-you toast.',
    "Women's month":'A toast to the women.',
    'Year-end':'Year-end toast.',
    'Birthday':'A birthday toast.'
  };
  function plan(){
    var n=+sl.value,big=n>15;
    var label=big?n+' people':n+' people';
    cnt.textContent=big&&n>=40?'40+':n;
    sl.style.setProperty('--fill',((n-4)/(40-4)*100)+'%');
    sl.setAttribute('aria-valuetext',n+' people');
    var it=[
      ['0:00','Arrive','Check-in. Forms done ahead.'],
      ['0:15','Lounge and DJ',LINES[occ]],
      ['0:30','Dentist checks','Everyone, in small groups.'],
      ['0:50',big?'Whitening in rounds':'The row lights up',big?'Up to 15 per round.':n+' chairs, side by side.'],
      ['1:40','Group photo','The whole team, one frame.'],
      ['2:00','Home','Aftercare tips.']
    ];
    var inc=['Private lounge','DJ','Dentist check for all','Whitening side by side','Drinks and fruit','A host'];
    var hr=['One booking, one invoice (at launch)','Licensed dentist on site','No icebreakers','Non-whiteners still join','No alcohol needed'];
    out.querySelector('[data-psum]').textContent=occ+' for '+label+(big?', in rounds of up to 15':'');
    out.querySelector('[data-pit]').innerHTML=it.map(function(r){return '<li><time>'+r[0]+'</time><div><b>'+r[1]+'</b><span>'+esc(r[2])+'</span></div></li>';}).join('');
    out.querySelector('[data-pinc]').innerHTML=inc.map(function(x){return '<li>'+x+'</li>';}).join('');
    out.querySelector('[data-phr]').innerHTML=hr.map(function(x){return '<li>'+esc(x)+'</li>';}).join('');
    var txt='Whitenot team night plan\n'+occ+' for '+label+(big?', in rounds of up to 15':'')+'\nWhere: Whitenot, BGC, Taguig (exact address at launch)\n\nSample evening (about 2 hours, final timing set with the host and dentist):\n'+
      it.map(function(r){return '- '+r[0]+' '+r[1]+': '+r[2];}).join('\n')+'\n\nIncluded:\n'+inc.map(function(x){return '- '+x;}).join('\n')+'\n\nFor HR:\n'+hr.map(function(x){return '- '+x;}).join('\n')+'\n\nPricing: shared at launch.\nRequest a date: '+location.origin+location.pathname;
    pl.setAttribute('data-text',txt);
    reqBtn.setAttribute('data-size',Math.min(n,200));reqBtn.setAttribute('data-occasion',occ);
    reqBtn.textContent='Request team night';reqBtn.setAttribute('aria-label','Request team night for '+n);
    out.classList.remove('swap');void out.offsetWidth;out.classList.add('swap');
  }
  sl.addEventListener('input',plan);
  pl.querySelectorAll('[data-pocc]').forEach(function(b){b.addEventListener('click',function(){occ=b.getAttribute('data-pocc');pl.querySelectorAll('[data-pocc]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});plan();});});
  pl.querySelectorAll('[data-pn]').forEach(function(b){b.addEventListener('click',function(){sl.value=b.getAttribute('data-pn');plan();});});
  copyBtn.addEventListener('click',function(){
    var t=pl.getAttribute('data-text');
    function ok(){copyBtn.classList.add('ok');copyBtn.querySelector('span').textContent='Copied';status.textContent='Plan copied to clipboard';setTimeout(function(){copyBtn.classList.remove('ok');copyBtn.querySelector('span').textContent='Copy HR summary';},2600);track('planner_copy',{});}
    function fb(){var ta=d.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';d.body.appendChild(ta);ta.select();try{d.execCommand('copy');ok();}catch(e){}d.body.removeChild(ta);}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb();
  });
  plan();
});

/* ---------- GSAP motion ---------- */
if(window.gsap&&!reduce){
  var G=window.gsap; if(window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  var lines=d.querySelectorAll('.hero h1 .ln>span, .c-hero h1 .ln>span, .vip h1 .ln>span');
  if(lines.length){
    var tl=G.timeline({defaults:{ease:'expo.out'}});
    var Q=function(sel){return Array.prototype.slice.call(d.querySelectorAll(sel));};
    tl.from(lines,{yPercent:112,duration:1.5,stagger:.12});
    if(Q('.eyebrow').length) tl.from(Q('.eyebrow'),{opacity:0,y:8,duration:1.2,ease:'power3.out'},.05);
    var sub=Q('.sub7, .scroll-cue');
    if(sub.length) tl.from(sub,{opacity:0,y:14,duration:1.2,stagger:.1,ease:'power3.out'},.55);
    if(Q('.hero [data-funnel], .c-hero [data-funnel]').length) tl.from(Q('.hero [data-funnel], .c-hero [data-funnel]'),{opacity:0,y:26,duration:1.4,ease:'power3.out'},.4);
  }
  var mqTrack=d.querySelector('.mq-track');
  if(mqTrack){
    var mq=G.to(mqTrack,{xPercent:-50,duration:38,ease:'none',repeat:-1});
    if(lenis){var tsTo=G.quickTo(mq,'timeScale',{duration:.6,ease:'power2.out'});lenis.on('scroll',function(l){var v=Math.min(6,1+Math.abs(l.velocity)/6);tsTo(l.direction<0?-v:v);});}
  }
  if(window.ScrollTrigger){
    // chapter showcase: text chapters scroll, media frame crossfades
    var chaps=d.querySelectorAll('.chapter'),frames=d.querySelectorAll('.cf-frame'),rail=d.querySelectorAll('.cf-rail i');
    function activate(i){frames.forEach(function(f,j){f.classList.toggle('on',j===i);});chaps.forEach(function(c,j){c.classList.toggle('on',j===i);});rail.forEach(function(r,j){r.classList.toggle('on',j<=i);});}
    if(chaps.length&&window.innerWidth>900){
      chaps.forEach(function(c,i){ScrollTrigger.create({trigger:c,start:'top 55%',end:'bottom 55%',onToggle:function(s){if(s.isActive)activate(i);}});});
    }
    var il=d.querySelector('.interlude');
    if(il){var ilm=il.querySelector('.il-media');
      G.timeline({scrollTrigger:{trigger:il,start:'top top',end:'bottom bottom',scrub:.6}})
       .fromTo(ilm,{'--il-y':'18%','--il-x':'22%','--il-r':'32px','--il-s':1.18},{'--il-y':'0%','--il-x':'0%','--il-r':'0px','--il-s':1,ease:'none',duration:1})
       .from(il.querySelector('.il-text'),{opacity:0,y:60,duration:.5,ease:'none'},.35);
    }
    /* staggered micro-reveals */
    var rv=Q('main section:not(.hero):not(.c-hero):not(.vip) .d2, .versus .lede, .chairs .lede, .flow-head .lede, .safety .lede, .packs .lede, .pl-ctrl .lede, .pk, .hr-list li, .steps4 li, .points li, .contrast ul li');
    if(rv.length){
      G.set(rv,{opacity:0,y:26});
      ScrollTrigger.batch(rv,{start:'top 90%',once:true,onEnter:function(b){G.to(b,{opacity:1,y:0,duration:1.15,ease:'power3.out',stagger:.07,overwrite:true});}});
    }
    var hm=d.querySelector('.hero-media');
    if(hm) G.to(hm,{yPercent:12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.8}});
    var fb=d.querySelector('.final-bg');
    if(fb) G.fromTo(fb,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:'.final',start:'top bottom',end:'bottom top',scrub:true}});
    var cb=d.querySelector('.c-hero .bg img');
    if(cb) G.to(cb,{yPercent:8,scale:1.05,ease:'none',scrollTrigger:{trigger:'.c-hero',start:'top top',end:'bottom top',scrub:true}});
    window.addEventListener('load',function(){ScrollTrigger.refresh();});
  }
} else {
  root.classList.add('no-gsap');
}
})();
