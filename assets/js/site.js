/* Whitenot flagship site v4 */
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

/* ---------- logo arc coords (15 dots) ---------- */
var ARC=[[10,30],[11,44.92],[13.96,53.37],[18.73,59.33],[25.06,63.49],[32.64,66.17],[41.1,67.61],[50,68],[58.9,67.61],[67.36,66.17],[74.94,63.49],[81.27,59.33],[86.04,53.37],[89,44.92],[90,30]];
function arcSVG(cls,r){
  var s='<svg class="'+cls+'" viewBox="4 22 92 52" aria-hidden="true">';
  ARC.forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r||3.6)+'" style="animation-delay:'+(i*45)+'ms"/>';});
  return s+'</svg>';
}

/* ---------- funnel ---------- */
var WHO={
  solo:{label:'Just me',sub:'One chair, your own time',min:1,max:1,def:1},
  friends:{label:'Friends or a date',sub:'2 to 3, side by side',min:2,max:3,def:2},
  team:{label:'My team',sub:'4 to 15 in one row',min:4,max:15,def:8},
  company:{label:'Company event',sub:'16 or more, in rounds',min:16,max:200,def:24}
};
function whoForSize(n){return n<=1?'solo':n<=3?'friends':n<=15?'team':'company';}
var OCC=['Team night','Birthday','Pre-wedding','Client thank-you','Just because'];
var TIMES=['Afternoon','Early evening','Late evening'];
var funnels=[];

function todayISO(){var t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

function buildFunnel(el,idx){
  var id='f'+idx;
  var st={step:1,who:el.getAttribute('data-preset')||'',size:0,occasion:'',date:'',flex:false,time:'',name:'',phone:'',email:'',company:''};
  var whoOpts=Object.keys(WHO).map(function(k){return '<label class="opt"><input type="radio" name="'+id+'who" value="'+k+'"><span><b>'+WHO[k].label+'</b><em>'+WHO[k].sub+'</em></span></label>';}).join('');
  var occOpts=OCC.map(function(o){return '<label class="opt"><input type="radio" name="'+id+'occ" value="'+o+'"><span>'+o+'</span></label>';}).join('');
  var timeOpts=TIMES.map(function(o){return '<label class="opt"><input type="radio" name="'+id+'time" value="'+o+'"><span>'+o+'</span></label>';}).join('');
  el.innerHTML=
  '<div class="f-head"><h2 class="f-title" id="'+id+'t">Request your slot</h2><span class="f-count" aria-live="polite">Step <b data-n>1</b> of 5</span></div>'+
  '<div class="f-bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'+
  '<form novalidate aria-labelledby="'+id+'t">'+
   '<fieldset class="f-step" data-s="1" style="border:0;padding:0;margin:0"><legend class="f-q">Who\'s coming?</legend><div class="f-opts">'+whoOpts+'</div><p class="err" data-err="who">Pick who\'s coming to continue.</p></fieldset>'+
   '<div class="f-step" data-s="2"><p class="f-q" id="'+id+'sz">How many people?</p>'+
     '<div class="size-row"><button type="button" class="size-btn" data-dec aria-label="One less person">&minus;</button><div class="size-num" aria-live="polite" aria-labelledby="'+id+'sz"><span data-size>8</span><small data-sizel>people</small></div><button type="button" class="size-btn" data-inc aria-label="One more person">+</button></div>'+
     arcSVG('mini-arc')+'<p class="small muted" data-sizenote style="margin:-6px 0 12px"></p>'+
     '<fieldset style="border:0;padding:0;margin:0"><legend class="small muted" style="margin-bottom:8px">What\'s the occasion? (optional)</legend><div class="chips">'+occOpts+'</div></fieldset></div>'+
   '<div class="f-step" data-s="3"><p class="f-q">When would you like to come?</p>'+
     '<label class="field"><span>Preferred date</span><input class="inp" type="date" name="date" min="'+todayISO()+'"></label>'+
     '<label class="check" style="margin:-2px 0 14px"><input type="checkbox" name="flex"> My dates are flexible</label>'+
     '<fieldset style="border:0;padding:0;margin:0"><legend class="small muted" style="margin-bottom:8px">Time of day</legend><div class="chips">'+timeOpts+'</div></fieldset>'+
     '<p class="err" data-err="when">Choose a date (or tick flexible) and a time of day.</p></div>'+
   '<div class="f-step" data-s="4"><p class="f-q">Where do we confirm?</p>'+
     '<label class="field"><span>Your name</span><input class="inp" name="name" autocomplete="name" required><span class="err" data-err="name">Enter your name.</span></label>'+
     '<label class="field"><span>Mobile number</span><span class="phone"><b>+63</b><input class="inp" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="917 123 4567" maxlength="13" required></span><span class="err" data-err="phone">Enter a PH mobile number: 10 digits starting with 9, for example 917 123 4567.</span></label>'+
     '<div class="two"><label class="field"><span>Email (optional)</span><input class="inp" name="email" type="email" autocomplete="email"></label>'+
     '<label class="field" data-co><span>Company (optional)</span><input class="inp" name="company" autocomplete="organization"></label></div>'+
     '<span class="err" data-err="email">Check the email address.</span></div>'+
   '<div class="f-step" data-s="5"><p class="f-q">Check your request</p><dl class="review" data-review></dl>'+
     '<label class="check"><input type="checkbox" name="ok"> Whitenot can text or email me about this request.</label><p class="err" data-err="ok">Tick the box so we can confirm your slot.</p></div>'+
   '<div class="f-nav"><button type="button" class="btn back" data-back hidden>Back</button><button type="submit" class="btn btn-led" data-next>Continue</button></div>'+
   '<p class="f-note" data-note>No payment needed. We confirm by text before anything is booked.</p>'+
  '</form>'+
  '<div class="f-done" role="status" tabindex="-1">'+arcSVG('',4.2)+'<h3 data-dh>Request received.</h3><p data-dp></p><span class="ref" data-ref></span><br><button type="button" data-again>Make another request</button></div>';

  var form=el.querySelector('form'),steps=el.querySelectorAll('.f-step'),bars=el.querySelectorAll('.f-bar i');
  var nBtn=el.querySelector('[data-next]'),bBtn=el.querySelector('[data-back]'),nEl=el.querySelector('[data-n]');
  var q=function(s){return el.querySelector(s);};
  var E=function(n){return form.elements[n];};
  function err(k,on){var e=q('[data-err="'+k+'"]');if(e)e.classList.toggle('on',!!on);}
  function renderSize(){
    var w=WHO[st.who]||WHO.team; if(!st.size) st.size=w.def;
    st.size=Math.max(w.min,Math.min(w.max,st.size));
    q('[data-size]').textContent=st.size;
    q('[data-sizel]').textContent=st.size===1?'person':'people';
    q('[data-dec]').disabled=st.size<=w.min; q('[data-inc]').disabled=st.size>=w.max;
    var lit=Math.min(st.size,15);
    el.querySelectorAll('.mini-arc circle').forEach(function(c,i){c.classList.toggle('on',i<lit);});
    var note=st.who==='company'?'Bigger groups whiten in rounds of up to 15, with the lounge open all night.':st.who==='team'?(st.size===15?'The full row. The hall is all yours.':st.size+' chairs side by side, plus the lounge and DJ.'):st.who==='friends'?'Chairs next to each other. Ask about the private lounge.':'Your own chair, your own playlist.';
    q('[data-sizenote]').textContent=note;
  }
  function showStep(n,focus){
    st.step=n;
    steps.forEach(function(s){s.classList.toggle('on',+s.getAttribute('data-s')===n);});
    bars.forEach(function(b,i){b.classList.toggle('on',i<n);});
    nEl.textContent=n; bBtn.hidden=n===1;
    nBtn.textContent=n===5?'Request my slot':'Continue';
    if(n===2) renderSize();
    if(n===4) q('[data-co]').style.display=(st.who==='team'||st.who==='company')?'':'none';
    if(n===5) renderReview();
    track('funnel_step_view',{step:n,funnel:id});
    if(focus){var f=steps[n-1].querySelector('input:not([type=hidden]),button');if(f)f.focus({preventScroll:true});}
  }
  function renderReview(){
    var rows=[['Who',WHO[st.who].label,1],['Group size',st.size+(st.size===1?' person':' people')+(st.occasion?', '+st.occasion:''),2],['When',(st.date?new Date(st.date+'T12:00').toLocaleDateString('en-PH',{weekday:'short',day:'numeric',month:'short'}):'')+(st.flex?(st.date?', flexible':'Flexible dates'):'')+' · '+st.time,3],['Name',st.name,4],['Mobile','+63 '+st.phone,4]];
    if(st.email) rows.push(['Email',st.email,4]);
    if(st.company) rows.push(['Company',st.company,4]);
    q('[data-review]').innerHTML=rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1]).replace(' · ',', ')+'<button type="button" data-goto="'+r[2]+'" aria-label="Edit '+r[0]+'">Edit</button></dd></div>';}).join('');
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
  form.addEventListener('change',function(e){
    if(e.target.name===id+'who'){err('who',false);if(st.who!==e.target.value){st.who=e.target.value;st.size=0;} setTimeout(function(){if(st.step===1)showStep(2,true);},180);}
  });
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
      var dn=el.querySelector('.f-done');dn.classList.add('on');
      q('[data-dh]').textContent='Request received, '+st.name.split(' ')[0]+'.';
      q('[data-dp]').textContent='We\'ll text +63 '+st.phone+' to confirm your '+(st.size>1?st.size+' chairs':'chair')+' before anything is booked. Nothing is charged today.';
      q('[data-ref]').textContent='Request '+ref;
      dn.focus({preventScroll:true});
    });
  });
  bBtn.addEventListener('click',function(){if(st.step>1)showStep(st.step-1,true);});
  el.addEventListener('click',function(e){
    var g=e.target.closest('[data-goto]');if(g){showStep(+g.getAttribute('data-goto'),true);return;}
    if(e.target.closest('[data-dec]')){st.size--;renderSize();}
    if(e.target.closest('[data-inc]')){st.size++;renderSize();}
    if(e.target.closest('[data-again]')){form.reset();st.step=1;st.who=el.getAttribute('data-preset')||'';st.size=0;form.style.display='';el.querySelector('.f-head').style.display='';el.querySelector('.f-bar').style.display='';el.querySelector('.f-done').classList.remove('on');nBtn.disabled=false;if(st.who)setWho(st.who);showStep(1,true);}
  });
  E('phone').addEventListener('input',function(){var p=normPhone(E('phone').value).slice(0,10);var f=p.length>6?p.slice(0,3)+' '+p.slice(3,6)+' '+p.slice(6):p.length>3?p.slice(0,3)+' '+p.slice(3):p;if(E('phone').value!==f)E('phone').value=f;});
  function setWho(w){var r=form.querySelector('input[name="'+id+'who"][value="'+w+'"]');if(r)r.checked=true;st.who=w;}
  if(st.who) setWho(st.who);
  showStep(1,false);
  var api={el:el,prefill:function(o){
    o=o||{};
    if(el.querySelector('.f-done.on'))el.querySelector('[data-again]').click();
    if(o.size){st.size=+o.size;st.who=o.who||whoForSize(st.size);}else if(o.who){st.who=o.who;st.size=0;}
    if(st.who){setWho(st.who);renderSize();}
    showStep(o.step||(o.size?3:st.who?2:1),false);
  },focus:function(){var s=steps[st.step-1];var f=s&&s.querySelector('input,button');if(f)f.focus({preventScroll:true});}};
  funnels.push(api);
  return api;
}
d.querySelectorAll('[data-funnel]').forEach(buildFunnel);

/* ---------- smooth scroll (Lenis) ---------- */
var lenis=null;
if(!reduce&&window.Lenis&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){
  lenis=new Lenis({duration:1.1,smoothWheel:true,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));}});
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
window.WN={prefill:function(o){if(funnels[0])funnels[0].prefill(o);},book:book};
function book(o){
  var f=funnels[0];
  if(!f){location.href=(root.getAttribute('data-base')||'./')+'book/'+(o&&o.size?'?size='+o.size:'');return;}
  if(o&&(o.size||o.who)) f.prefill(o);
  scrollToEl(f.el,window.innerWidth<600?-80:-110);
  setTimeout(function(){f.el.classList.remove('flash');void f.el.offsetWidth;f.el.classList.add('flash');f.focus();},reduce?0:900);
}
d.addEventListener('click',function(e){
  var b=e.target.closest('[data-book]');if(!b)return;
  if(!funnels.length)return; // links go to /book/
  e.preventDefault();
  var o={};if(b.getAttribute('data-size'))o.size=+b.getAttribute('data-size');if(b.getAttribute('data-who'))o.who=b.getAttribute('data-who');
  book(o);
});

/* url prefill (/book/?size=8 or ?who=team) */
(function(){var p=new URLSearchParams(location.search);var s=+p.get('size'),w=p.get('who');if(funnels[0]&&(s||WHO[w]))funnels[0].prefill(s?{size:Math.min(200,Math.max(1,s))}:{who:w});})();

/* ---------- nav ---------- */
var nav=d.querySelector('.nav');
function navState(){if(nav)nav.classList.toggle('solid',window.pageYOffset>40);}
window.addEventListener('scroll',navState,{passive:true});navState();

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
  if(d.readyState==='complete')setTimeout(startVid,300);else window.addEventListener('load',function(){setTimeout(startVid,300);});
}

/* ---------- compare slider ---------- */
d.querySelectorAll('[data-compare]').forEach(function(c){
  var r=c.querySelector('input[type=range]');
  function set(v){c.style.setProperty('--pos',v+'%');}
  r.addEventListener('input',function(){set(r.value);});
  set(r.value);
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){io.disconnect();
      var t0=null,from=50;function step(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1800);var v=from+Math.sin(k*Math.PI*2)*-18*(1-k);set(v);r.value=v;if(k<1)requestAnimationFrame(step);else{set(50);r.value=50;}}requestAnimationFrame(step);}});},{threshold:.55});
    io.observe(c);
  }
});

/* ---------- 15 chairs ---------- */
d.querySelectorAll('[data-chairs]').forEach(function(sec){
  var stage=sec.querySelector('.row-stage'),slider=sec.querySelector('.slider'),cnt=sec.querySelector('[data-count]'),cl=sec.querySelector('[data-countl]');
  var modeB=sec.querySelector('[data-mode]'),modeP=sec.querySelector('[data-modep]'),cta=sec.querySelector('[data-rowbook]'),presets=sec.querySelectorAll('[data-preset-n]');
  var W=1500,H=430,svg='<svg class="row-svg" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Row of 15 whitening chairs"><defs>'+
   '<radialGradient id="ug"><stop offset="0" stop-color="#5B9BFF" stop-opacity=".95"/><stop offset=".45" stop-color="#2563EB" stop-opacity=".55"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="floor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2563EB" stop-opacity=".55"/><stop offset="1" stop-color="#2563EB" stop-opacity="0"/></radialGradient></defs>'+
   '<ellipse class="row-floor" cx="750" cy="372" rx="760" ry="70"/>';
  for(var i=0;i<15;i++){
    var k=(i-7)/7,x=58+i*98.857,y=300+62*(1-k*k),s=.78+.22*(1-k*k);
    svg+='<g class="chair" data-i="'+(i+1)+'" tabindex="0" role="button" aria-label="Light up to chair '+(i+1)+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+s.toFixed(3)+')">'+
     '<ellipse class="under" cx="0" cy="8" rx="70" ry="18"/>'+
     '<rect class="hit" x="-48" y="-200" width="96" height="230"/>'+
     '<rect class="body" x="-24" y="-12" width="48" height="12" rx="4"/>'+
     '<rect class="body" x="-36" y="-52" width="72" height="42" rx="14"/>'+
     '<rect class="body" x="-45" y="-82" width="14" height="56" rx="7"/><rect class="body" x="31" y="-82" width="14" height="56" rx="7"/>'+
     '<rect class="body" x="-31" y="-150" width="62" height="104" rx="24"/>'+
     '<path class="seam" d="M-18 -128 V-64 M18 -128 V-64 M-22 -40 H22"/>'+
     '<rect class="body" x="-19" y="-172" width="38" height="24" rx="11"/>'+
     '<circle class="bead" cx="0" cy="-192" r="6"/>'+
     '<text class="num" x="0" y="40">'+(i+1)+'</text></g>';
  }
  stage.innerHTML=svg+'</svg>';
  var chairs=stage.querySelectorAll('.chair'),n=0;
  var MODES={
    solo:['Solo','One chair, your own playlist, an hour that\'s just for you.'],
    friends:['Friends or a date','Chairs side by side. Catch up while you whiten. Groups up to 5 can take the private lounge.'],
    team:['Team night','The lounge, the DJ, a dentist check for everyone, then the row lights up for your team.'],
    full:['The full row','All 15 chairs. The hall is yours for the night.']
  };
  function set(v,fromUser){
    v=Math.max(1,Math.min(15,v|0));
    chairs.forEach(function(c,i){c.classList.toggle('on',i<v);});
    slider.value=v;slider.style.setProperty('--fill',((v-1)/14*100)+'%');
    slider.setAttribute('aria-valuetext',v+(v===1?' chair':' chairs'));
    cnt.textContent=v;cl.textContent=v===1?'chair':'chairs';
    var m=v===1?'solo':v<=3?'friends':v<15?'team':'full';
    modeB.textContent=MODES[m][0];modeP.textContent=MODES[m][1];
    cta.textContent=v===1?'Book this chair':'Book these '+v+' chairs';
    cta.setAttribute('data-size',v);
    presets.forEach(function(p){p.setAttribute('aria-pressed',String(+p.getAttribute('data-preset-n')===v));});
    stage.style.setProperty('--floor',(.15+.85*v/15).toFixed(2));
    if(stage.scrollWidth>stage.clientWidth+4){var sv=stage.querySelector('svg'),cx=(58+(v-1)*98.857)/1500*sv.getBoundingClientRect().width;stage.scrollTo({left:Math.max(0,cx-stage.clientWidth/2),behavior:reduce||!fromUser?'auto':'smooth'});}
    n=v;
  }
  slider.addEventListener('input',function(){set(+slider.value,true);});
  chairs.forEach(function(c){
    c.addEventListener('click',function(){set(+c.getAttribute('data-i'),true);});
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();set(+c.getAttribute('data-i'),true);}});
  });
  presets.forEach(function(p){p.addEventListener('click',function(){set(+p.getAttribute('data-preset-n'),true);});});
  set(1);
  // orchestrated moment: the row lights up to 8 when it enters
  if(reduce){set(8);}
  else if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){io.disconnect();var v=1;var t=setInterval(function(){v++;set(v,true);if(v>=8)clearInterval(t);},110);}});},{threshold:.45});
    io.observe(stage);
  } else set(8);
});

/* ---------- GSAP motion ---------- */
if(window.gsap&&!reduce){
  var G=window.gsap; if(window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  // hero intro
  var lines=d.querySelectorAll('.hero h1 .ln>span');
  if(lines.length){
    var tl=G.timeline({defaults:{ease:'expo.out'}});
    tl.from(lines,{yPercent:110,duration:1.1,stagger:.09})
      .from('.hero .live',{opacity:0,y:10,duration:.6},.1)
      .from('.hero .lede, .hero-ctas, .hero-foot',{opacity:0,y:16,duration:.8,stagger:.08},.45)
      .from('.hero [data-funnel]',{opacity:0,y:30,scale:.98,duration:1},.35);
  }
  // marquee driven by scroll velocity
  var mqTrack=d.querySelector('.mq-track');
  if(mqTrack){
    var mq=G.to(mqTrack,{xPercent:-50,duration:38,ease:'none',repeat:-1});
    if(lenis){var tsTo=G.quickTo(mq,'timeScale',{duration:.6,ease:'power2.out'});lenis.on('scroll',function(l){var v=Math.min(6,1+Math.abs(l.velocity)/6);tsTo(l.direction<0?-v:v);});}
  }
  if(window.ScrollTrigger){
    // flow: active step follows the photos
    var stepsLi=d.querySelectorAll('.flow-steps li');
    d.querySelectorAll('.flow-pic').forEach(function(p,i){
      ScrollTrigger.create({trigger:p,start:'top 60%',end:'bottom 40%',onToggle:function(s){if(s.isActive)stepsLi.forEach(function(li,j){li.classList.toggle('on',j===i);});}});
      var img=p.querySelector('img');
      if(img&&window.innerWidth>900) G.fromTo(img,{yPercent:-8},{yPercent:0,ease:'none',scrollTrigger:{trigger:p,start:'top bottom',end:'bottom top',scrub:true}});
    });
    var il=d.querySelector('.interlude');
    if(il){var ilm=il.querySelector('.il-media');
      G.timeline({scrollTrigger:{trigger:il,start:'top top',end:'bottom bottom',scrub:.6}})
       .fromTo(ilm,{'--il-y':'18%','--il-x':'22%','--il-r':'32px','--il-s':1.18},{'--il-y':'0%','--il-x':'0%','--il-r':'0px','--il-s':1,ease:'none',duration:1})
       .from(il.querySelector('.il-text'),{opacity:0,y:60,duration:.5,ease:'none'},.35);
    }
    var fb=d.querySelector('.final-bg');
    if(fb) G.fromTo(fb,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:'.final',start:'top bottom',end:'bottom top',scrub:true}});
    var cb=d.querySelector('.c-hero .bg img');
    if(cb) G.to(cb,{yPercent:8,scale:1.05,ease:'none',scrollTrigger:{trigger:'.c-hero',start:'top top',end:'bottom top',scrub:true}});
    window.addEventListener('load',function(){ScrollTrigger.refresh();});
  }
} else {
  root.classList.add('no-gsap');
  d.querySelectorAll('.flow-steps li').forEach(function(li){li.classList.add('on');});
}
})();
