(function(){
'use strict';
function sendBooking(payload){
  try{var all=JSON.parse(localStorage.getItem('wn_bookings')||'[]');all.push(payload);localStorage.setItem('wn_bookings',JSON.stringify(all));}catch(e){}
  if(window.WN_BOOKING_ENDPOINT){
    return fetch(window.WN_BOOKING_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(function(r){return r.ok;}).catch(function(){return false;});
  }
  return Promise.resolve(true);
}
window.sendBooking=sendBooking;
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var PKG={solo:{label:'Solo',min:1,max:1,def:1},friends:{label:'Friends',min:2,max:3,def:2},team:{label:'Team Night',min:4,max:14,def:8},full:{label:'Full Venue',min:15,max:15,def:15}};
function pkgFor(n){return n<=1?'solo':n<=3?'friends':n<=14?'team':'full';}
var S={pkg:null,size:0,date:'',time:'',occ:'',name:'',phone:'',email:''},subs=[];
function set(o,src){for(var k in o)S[k]=o[k];subs.forEach(function(f){f(src);});}
function sub(f){subs.push(f);}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- menu ---------- */
var menu=$('#menu'),lastFocus=null;
function openMenu(){if(!menu)return;lastFocus=document.activeElement;menu.classList.add('on');menu.removeAttribute('inert');document.body.classList.add('lock');$('[data-menu-close]',menu).focus();}
function closeMenu(){if(!menu||!menu.classList.contains('on'))return;menu.classList.remove('on');menu.setAttribute('inert','');document.body.classList.remove('lock');if(lastFocus)lastFocus.focus();}
$$('[data-menu-open]').forEach(function(b){b.addEventListener('click',openMenu);});
if(menu){$('[data-menu-close]',menu).addEventListener('click',closeMenu);$$('a',menu).forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('on');menu.setAttribute('inert','');document.body.classList.remove('lock');});});}

/* ---------- sheet ---------- */
var sheet=$('#sheet'),scrim=$('#scrim'),sheetFocus=null;
function openSheet(n){
  if(!sheet)return false;
  if(n){n=Math.max(1,Math.min(15,n));set({pkg:pkgFor(n),size:n});}
  closeMenu();sheetFocus=document.activeElement;
  sheet.classList.add('on');scrim.classList.add('on');sheet.removeAttribute('inert');document.body.classList.add('lock');
  setTimeout(function(){var f=$('.fn-step:not([hidden]) legend',sheet);$('[data-sheet-close]',sheet).focus({preventScroll:true});},60);
  return true;
}
function closeSheet(){if(!sheet||!sheet.classList.contains('on'))return;sheet.classList.remove('on');scrim.classList.remove('on');sheet.setAttribute('inert','');document.body.classList.remove('lock');if(sheetFocus)sheetFocus.focus({preventScroll:true});}
if(sheet){$('[data-sheet-close]',sheet).addEventListener('click',closeSheet);scrim.addEventListener('click',closeSheet);}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-reserve]');if(!t)return;
  var n=parseInt(t.getAttribute('data-size')||'0',10);
  if(t.hasAttribute('data-plan-reserve'))n=S.size||DEMO;
  if(openSheet(n)){e.preventDefault();}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeSheet();closeMenu();}});

/* ---------- funnel ---------- */
function tomorrow(){var d=new Date();d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fmtDate(v){if(!v)return '';var p=v.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString('en-PH',{weekday:'short',month:'short',day:'numeric'});}
function bindFunnel(root){
  var form=$('.fn',root),steps=$$('.fn-step',form),bars=$$('.fn-bar i',form),cnt=$('[data-stepnum]',form),next=$('[data-next]',form),back=$('[data-back]',form),err=$('.fn-err',form),done=$('.fn-done',root),step=1;
  var stepper=$('.stepper',form),out=$('output',stepper),dec=$('[data-dec]',stepper),inc=$('[data-inc]',stepper);
  $$('input[type=date]',form).forEach(function(i){i.min=tomorrow();});
  function sync(src){
    $$('[data-pkg]',form).forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-pkg')===S.pkg));});
    var p=S.pkg&&PKG[S.pkg];
    stepper.hidden=!p||p.min===p.max;
    if(p){out.textContent=S.size;dec.disabled=S.size<=p.min;inc.disabled=S.size>=p.max;}
    $$('[data-time]',form).forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-time')===S.time));});
    $$('[data-occ]',form).forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-occ')===S.occ));});
    if(src!==form)$$('[data-k]',form).forEach(function(i){var v=S[i.getAttribute('data-k')];if(i.value!==v)i.value=v;});
  }
  sub(sync);sync();
  function show(n,focus){
    step=n;steps.forEach(function(s,i){s.hidden=i!==n-1;});bars.forEach(function(b,i){b.classList.toggle('on',i<n);});
    cnt.textContent='Step '+n;back.hidden=n===1;next.textContent=n===5?'Send request':'Continue';err.textContent='';
    if(n===5){var r=$('.review',form);r.innerHTML='';[['Group',PKG[S.pkg].label],['Chairs',S.size],['Date',fmtDate(S.date)],['Time',S.time],['Occasion',S.occ],['Name',S.name],['Mobile','+63 '+S.phone]].concat(S.email?[['Email',S.email]]:[]).forEach(function(x){var d=document.createElement('div');d.innerHTML='<dt></dt><dd></dd>';d.firstChild.textContent=x[0];d.lastChild.textContent=x[1];r.appendChild(d);});}
    if(focus){var f=$('legend',steps[n-1]);f.setAttribute('tabindex','-1');f.focus({preventScroll:true});var top=root.getBoundingClientRect().top;if(!root.closest('.sheet')&&top<70)window.scrollBy({top:top-90,behavior:reduce?'auto':'smooth'});}
  }
  form.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||!form.contains(b))return;
    if(b.hasAttribute('data-pkg')){var k=b.getAttribute('data-pkg');set({pkg:k,size:PKG[k].def});}
    else if(b.hasAttribute('data-time'))set({time:b.getAttribute('data-time')});
    else if(b.hasAttribute('data-occ'))set({occ:b.getAttribute('data-occ')});
    else if(b===dec){set({size:S.size-1});}
    else if(b===inc){set({size:S.size+1});}
    else if(b===back&&step>1)show(step-1,true);
    else return;
    err.textContent='';
  });
  form.addEventListener('input',function(e){var k=e.target.getAttribute('data-k');if(!k)return;var o={};o[k]=k==='phone'?e.target.value.replace(/[^\d ]/g,''):e.target.value;set(o,form);});
  function bad(){
    if(step===1&&!S.pkg)return 'Pick who is coming.';
    if(step===2&&!S.date)return 'Choose a date.';
    if(step===2&&!S.time)return 'Choose a time.';
    if(step===3&&!S.occ)return 'Choose an occasion.';
    if(step===4){if(S.name.trim().length<2)return 'Add your name.';var d=S.phone.replace(/\D/g,'').replace(/^0/,'');if(!/^9\d{9}$/.test(d))return 'Add a mobile number like 917 123 4567.';if(S.email&&!/^\S+@\S+\.\S+$/.test(S.email))return 'Check the email address.';}
    return '';
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();var m=bad();if(m){err.textContent=m;return;}
    if(step<5){show(step+1,true);return;}
    next.disabled=true;
    var ref='WN-'+Math.random().toString(36).slice(2,7).toUpperCase();
    var payload={ref:ref,group:PKG[S.pkg].label,chairs:S.size,date:S.date,time:S.time,occasion:S.occ,name:S.name.trim(),phone:'+63'+S.phone.replace(/\D/g,'').replace(/^0/,''),email:S.email,page:location.pathname,created:new Date().toISOString()};
    sendBooking(payload).then(function(){
      next.disabled=false;form.hidden=true;done.hidden=false;
      $('[data-dname]',done).textContent=S.name.trim().split(' ')[0];
      $('[data-dphone]',done).textContent=S.phone;
      $('[data-dref]',done).textContent='Reference '+ref;
      done.focus({preventScroll:true});
    });
  });
  $('[data-restart]',done).addEventListener('click',function(){set({date:'',time:'',occ:''});done.hidden=true;form.hidden=false;show(1,true);});
  show(1,false);
}
$$('.fn-root').forEach(bindFunnel);

/* ---------- floor plan ---------- */
var NS='http://www.w3.org/2000/svg',DEMO=4;
function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function txt(x,y,s,cls,parent,anchor){var t=el('text',{x:x,y:y,'class':cls,'text-anchor':anchor||'middle'},parent);t.textContent=s;return t;}
function door(x,y,r,rot,g){var d=el('g',{transform:'translate('+x+' '+y+') rotate('+rot+')'},g);el('line',{x1:0,y1:0,x2:r,y2:0,'class':'thin'},d);el('path',{d:'M'+r+' 0 A'+r+' '+r+' 0 0 1 0 '+r,'class':'faint','stroke-dasharray':'3 3'},d);}
function chair(g,x,y,rot,i){
  var c=el('g',{'class':'ch',transform:'translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+rot.toFixed(2)+')',tabindex:'0',role:'button','data-n':i+1,'aria-label':'Chair '+(i+1)},g);
  el('rect',{x:-26,y:-42,width:52,height:118,'class':'hit'},c);
  el('rect',{x:-17,y:-36,width:34,height:74,rx:9,'class':'seat'},c);
  el('rect',{x:-11,y:14,width:22,height:18,rx:5,'class':'back'},c);
  el('line',{x1:-11,y1:-8,x2:11,y2:-8,'class':'back'},c);
  var t=txt(0,60,String(i+1),'num',c);if(rot>45)t.setAttribute('transform','rotate(-90 0 60) translate(0 4)');
  return c;
}
function buildPlan(box){
  var wide=matchMedia('(min-width:640px)').matches;box.innerHTML='';
  var svg,g;
  if(wide){
    svg=el('svg',{viewBox:'0 0 1000 560',role:'group','aria-label':'Floor plan of the 15-chair row'},box);g=el('g',{},svg);
    el('rect',{x:20,y:20,width:960,height:520,'class':'wall'},g);
    el('line',{x1:60,y1:28,x2:940,y2:28,'class':'thin'},g);
    for(var m=60;m<=940;m+=55)el('line',{x1:m,y1:20,x2:m,y2:28,'class':'thin'},g);
    txt(500,52,'Windows, BGC skyline','lbl-s',g);
    for(var i=0;i<15;i++){var u=(i-7)/7,x=115+i*55,y=118+26*(1-u*u);chair(g,x,y,u*7,i);}
    el('line',{x1:115,y1:228,x2:885,y2:228,'class':'faint'},g);el('line',{x1:115,y1:222,x2:115,y2:234,'class':'faint'},g);el('line',{x1:885,y1:222,x2:885,y2:234,'class':'faint'},g);
    txt(500,250,'One row, fifteen chairs','lbl-s',g);
    el('path',{d:'M20 290 H420 M480 290 H980','class':'wall'},g);door(420,290,60,0,g);
    el('path',{d:'M590 290 V420 M590 480 V540 M780 290 V420 M780 480 V540','class':'wall'},g);
    door(590,420,60,90,g);door(780,420,60,90,g);
    el('rect',{x:60,y:330,width:200,height:44,rx:8,'class':'faint'},g);el('rect',{x:60,y:384,width:44,height:110,rx:8,'class':'faint'},g);el('circle',{cx:170,cy:440,r:30,'class':'faint'},g);
    el('rect',{x:330,y:470,width:200,height:34,rx:2,'class':'faint'},g);txt(430,492,'Bar','lbl-s',g);
    el('rect',{x:470,y:330,width:80,height:46,rx:2,'class':'faint'},g);txt(510,358,'DJ','lbl-s',g);
    txt(300,420,'Lounge','lbl',g);
    el('rect',{x:640,y:340,width:90,height:40,rx:4,'class':'faint'},g);txt(685,450,'Dentist','lbl',g);
    el('rect',{x:830,y:360,width:110,height:30,rx:2,'class':'faint'},g);txt(880,450,'Reception','lbl',g);
    el('path',{d:'M900 540 V520','class':'thin'},g);txt(880,532,'Entry','lbl-s',g);
  }else{
    svg=el('svg',{viewBox:'0 0 420 900',role:'group','aria-label':'Floor plan of the 15-chair row'},box);g=el('g',{},svg);
    el('rect',{x:10,y:10,width:400,height:880,'class':'wall'},g);
    el('line',{x1:402,y1:40,x2:402,y2:860,'class':'thin'},g);
    for(var m2=40;m2<=860;m2+=41)el('line',{x1:402,y1:m2,x2:410,y2:m2,'class':'thin'},g);
    txt(388,450,'Windows','lbl-s',g).setAttribute('transform','rotate(90 388 450)');
    for(var j=0;j<15;j++){var v=(j-7)/7,cy=72+j*54,cx=318-18*(1-v*v);chair(g,cx,cy,90+v*6,j);}
    el('path',{d:'M195 10 V330 M195 390 V890','class':'wall'},g);door(195,330,60,90,g);
    el('path',{d:'M10 230 H130 M10 450 H130','class':'wall'},g);door(130,230,60,0,g);door(130,450,60,0,g);
    el('rect',{x:30,y:40,width:28,height:110,rx:2,'class':'faint'},g);txt(105,190,'Reception','lbl',g);
    el('rect',{x:40,y:270,width:70,height:36,rx:4,'class':'faint'},g);txt(100,400,'Dentist','lbl',g);
    el('rect',{x:30,y:500,width:40,height:150,rx:8,'class':'faint'},g);el('circle',{cx:125,cy:580,r:26,'class':'faint'},g);
    el('rect',{x:30,y:780,width:34,height:90,rx:2,'class':'faint'},g);txt(47,770,'Bar','lbl-s',g);
    el('rect',{x:120,y:800,width:50,height:60,rx:2,'class':'faint'},g);txt(145,835,'DJ','lbl-s',g);
    txt(105,700,'Lounge','lbl',g);
    el('path',{d:'M10 60 H30','class':'thin'},g);
  }
  $$('.ch',svg).forEach(function(c){
    var n=+c.getAttribute('data-n');
    c.addEventListener('click',function(){set({pkg:pkgFor(n),size:n});});
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();set({pkg:pkgFor(n),size:n});}});
  });
  paintPlan();
}
var planBox=$('[data-plan]'),prevSize=-1;
function paintPlan(){
  if(!planBox)return;var n=S.size||DEMO;
  $$('.ch',planBox).forEach(function(c,i){var on=i<n;c.setAttribute('aria-pressed',String(on));c.style.transitionDelay='0ms';$$('.seat,.back,.num',c).forEach(function(s){s.style.transitionDelay=(reduce?0:Math.abs(i-(prevSize<n?0:n))*22)+'ms';});c.classList.toggle('on',on);});
  prevSize=n;
}
if(planBox){
  buildPlan(planBox);var mq=matchMedia('(min-width:640px)');(mq.addEventListener?mq.addEventListener('change',function(){buildPlan(planBox);}):mq.addListener(function(){buildPlan(planBox);}));
  var range=$('[data-range]'),ron=$('[data-ro-n]'),rop=$('[data-ro-pkg]'),ros=$('[data-ro-sub]'),rob=$('[data-plan-reserve]');
  range.addEventListener('input',function(){var n=+range.value;set({pkg:pkgFor(n),size:n});});
  $$('[data-pk]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-pk');set({pkg:k,size:PKG[k].def});});});
  sub(function(){
    var n=S.size||DEMO,pk=PKG[S.pkg||pkgFor(n)];paintPlan();
    range.value=n||1;range.setAttribute('aria-valuetext',n+' chairs');
    ron.textContent=n;rop.textContent=pk.label;
    ros.textContent=n===1?'Chair 1 is yours':'Chairs 1 to '+n+' are yours';
    rob.textContent='Reserve '+n+(n===1?' chair':' chairs');
    $$('[data-pk]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-pk')===(S.pkg||pkgFor(n))));});
  });
  set({});
}
/* book page row */
var dots=$('[data-rowdots]');
if(dots){var ds=$$('i',dots),dl=$('[data-rowlabel]');sub(function(){ds.forEach(function(d,i){d.classList.toggle('on',i<(S.size||0));});dl.textContent=S.size?(S.size+(S.size===1?' chair':' chairs')+', '+PKG[S.pkg].label):'No chairs yet';});
  var q=parseInt(new URLSearchParams(location.search).get('n')||'0',10);if(q>0&&q<=15)set({pkg:pkgFor(q),size:q});}

/* ---------- lookbook ---------- */
$$('[data-look]').forEach(function(wrap){
  var track=$('.look',wrap),figs=$$('figure',track),c=$('.count',wrap);
  function idx(){var w=figs[0].getBoundingClientRect().width+14;return Math.max(0,Math.min(figs.length-1,Math.round(track.scrollLeft/w)));}
  var tick=false;track.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;c.textContent=(idx()+1)+' / '+figs.length;});},{passive:true});
  $$('[data-dir]',wrap).forEach(function(b){b.addEventListener('click',function(){var i=Math.max(0,Math.min(figs.length-1,idx()+(+b.getAttribute('data-dir'))));track.scrollTo({left:figs[i].offsetLeft-figs[0].offsetLeft,behavior:reduce?'auto':'smooth'});});});
});

/* ---------- corporate planner ---------- */
var pl=$('[data-planner]');
if(pl){
  var gR=$('[data-g]',pl),gN=$('[data-gn]',pl),title=$('[data-pt]',pl),sched=$('.sched',pl),note=$('[data-pnote]',pl),occ='Quarter-end',copied=$('.copied',pl),reqB=$('[data-req]',pl);
  function plan(){
    var g=+gR.value,rot=Math.ceil(g/15),chairs=Math.min(g,15);
    gN.textContent=g;gR.setAttribute('aria-valuetext',g+' guests');
    title.textContent=occ+' for '+g;
    var rows=[['0:00','Arrive. Drinks and the DJ in the lounge']];
    rows.push(['0:15','Dentist checks, a few guests at a time']);
    if(rot===1){rows.push(['0:30','Everyone whitens together in the row']);rows.push(['1:30','Photos and music']);rows.push(['2:00','Wrap up']);}
    else{var t=30;for(var r=1;r<=rot;r++){rows.push([Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),'Group '+r+' whitens, the rest stay in the lounge']);t+=60;}rows.push([Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),'Group photo and music']);t+=30;rows.push([Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),'Wrap up']);}
    sched.innerHTML='';rows.forEach(function(x){var li=document.createElement('li');li.innerHTML='<time></time><span></span>';li.firstChild.textContent=x[0];li.lastChild.textContent=x[1];sched.appendChild(li);});
    note.textContent=rot===1?chairs+' chairs, one session. Sample plan.':'All 15 chairs in '+rot+' rounds. Sample plan.';
    reqB.setAttribute('data-size',chairs);
    pl._brief='Whitenot team night\nOccasion: '+occ+'\nGuests: '+g+'\nChairs: '+chairs+(rot>1?' ('+rot+' rounds)':'')+'\n'+rows.map(function(x){return x[0]+'  '+x[1];}).join('\n')+'\nPricing: at launch\nContact: hello@whitenot.example';
  }
  gR.addEventListener('input',plan);
  $$('[data-occ-p]',pl).forEach(function(b){b.addEventListener('click',function(){occ=b.getAttribute('data-occ-p');$$('[data-occ-p]',pl).forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});plan();});});
  $('[data-copy]',pl).addEventListener('click',function(){
    var t=pl._brief,ok=function(){copied.textContent='Brief copied. Paste it into your email.';};
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,fb);else fb();
    function fb(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){copied.textContent='Copy failed. Select the plan and copy it by hand.';}a.remove();}
  });
  reqB.addEventListener('click',function(){set({occ:'Team night'});});
  plan();
}
})();