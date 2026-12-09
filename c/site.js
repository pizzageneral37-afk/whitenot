(()=>{const d=document,b=d.body,n=d.querySelector('.nav'),t=d.querySelector('.nav-toggle');
const s=()=>n&&n.classList.toggle('scrolled',scrollY>8);s();addEventListener('scroll',s,{passive:true});
t&&t.addEventListener('click',()=>{const o=b.classList.toggle('menu-open');t.setAttribute('aria-expanded',o)});
d.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>{b.classList.remove('menu-open');t&&t.setAttribute('aria-expanded','false')}));
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});d.querySelectorAll('.rv').forEach(el=>io.observe(el))}else d.querySelectorAll('.rv').forEach(el=>el.classList.add('in'));
d.querySelectorAll('form[data-ok]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const m=f.querySelector('.form-msg');let bad=null;f.querySelectorAll('[required]').forEach(i=>{const ok=i.value.trim()&&(i.type!=='email'||/.+@.+\..+/.test(i.value));i.closest('.field').classList.toggle('err',!ok);if(!ok&&!bad)bad=i});if(bad){m.textContent='Please fill in the highlighted fields so we can reach you.';m.className='form-msg bad';bad.focus();return}m.textContent=f.dataset.ok;m.className='form-msg good';f.querySelectorAll('input,select,textarea,button').forEach(i=>i.disabled=true)}));
const y=d.getElementById('yr');y&&(y.textContent=new Date().getFullYear())})();
(()=>{
const KEY='whitenot_booking_requests_v1',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Analytics hooks (no-ops). */
window.funnel_step_view=window.funnel_step_view||function(step,name){};
window.funnel_complete=window.funnel_complete||function(payload){};
/* The ONE place to wire a real backend. Must resolve on success and throw on failure. */
async function sendBooking(payload){
 try{const l=JSON.parse(localStorage.getItem(KEY)||'[]');l.push(payload);localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}
 return {ok:true,id:payload.id};
}
window.sendBooking=sendBooking;
const WHO={solo:'Just me',friends:'Me and friends',team:'My team or company',occasion:'A special occasion'};
const SIZE={'1':'Just me','2-3':'2 to 3 guests','4-8':'4 to 8 guests','9-15':'9 to 15 guests','15+':'More than 15 (we plan it with you)'};
const SLOT={afternoon:'Afternoon',evening:'Evening',late:'Late evening',flexible:'Flexible'};
const WEEK={'this-week':'This week','next-week':'Next week'};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function normMobile(v){let d=String(v).replace(/\D/g,'');if(d.startsWith('63'))d=d.slice(2);else if(d.startsWith('0'))d=d.slice(1);return /^9\d{9}$/.test(d)?'+63'+d:null}
document.querySelectorAll('.fn').forEach(root=>{
 const $=(s,c=root)=>c.querySelector(s),$$=(s,c=root)=>[...c.querySelectorAll(s)];
 const S={who:'',occasion:'',size:'',dateMode:'',dateISO:'',dateLabel:'',slot:'',name:'',mobile:'',email:'',company:'',note:''};
 const form=$('form[data-step=you]');let cur='who',touched=false,sent=false;
 const today=new Date();today.setHours(0,0,0,0);const max=new Date(today);max.setDate(max.getDate()+60);let view=new Date(today.getFullYear(),today.getMonth(),1);
 const order=()=>S.who==='solo'?['who','when','you','review']:['who','size','when','you','review'];
 function press(group,v){$$('[data-v]',group).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))}
 function show(name,dir){
  cur=name;root.classList.toggle('is-back',dir==='back');
  $$('.fn-step').forEach(s=>s.classList.toggle('on',s.dataset.step===name));
  const o=order(),i=o.indexOf(name),done=name==='done';
  $('.fn-prog').style.visibility=done?'hidden':'visible';$('.fn-top').style.visibility=done?'hidden':'visible';
  if(!done){const n=o.length;$('.fn-prog i').style.width=((i+1)/n*100)+'%';$('.fn-prog').setAttribute('aria-valuenow',i+1);$('.fn-prog').setAttribute('aria-valuemax',n);$('.fn-count').textContent='Step '+(i+1)+' of '+n;$('.fn-back').hidden=i===0;$('.fn-title').hidden=i!==0}
  if(touched){const q=$('.fn-step.on .fn-q');q&&q.focus({preventScroll:true});const r=root.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)root.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
  window.funnel_step_view(name==='done'?6:i+1,name,{who:S.who});
 }
 function go(dir){const o=order(),i=o.indexOf(cur);const n=dir==='back'?o[i-1]:o[i+1];if(n)show(n,dir)}
 function advance(){touched=true;setTimeout(()=>go('next'),230)}
 $$('.fn-step[data-step=who] .fn-opt').forEach(b=>b.addEventListener('click',()=>{S.who=b.dataset.v;S.size=S.who==='solo'?'1':(S.size==='1'?'':S.size);press($('.fn-opts'),S.who);$('.fn-co').hidden=S.who!=='team';$('.fn-oc').hidden=S.who!=='occasion';advance()}));
 $$('.fn-size').forEach(b=>b.addEventListener('click',()=>{S.size=b.dataset.v;press($('.fn-sizes'),S.size);advance()}));
 if(!S.size)press($('.fn-sizes'),'');
 const calBox=$('.fn-cal'),dateChips=$('[data-g=date]'),slotChips=$('[data-g=slot]'),cont=$('.fn-step[data-step=when] [data-act=next]');
 function chk(){cont.disabled=!(S.dateMode&&S.slot)}
 function drawCal(){
  $('.fn-cm').textContent=view.toLocaleDateString('en-PH',{month:'long',year:'numeric'});
  const y=view.getFullYear(),m=view.getMonth(),dim=new Date(y,m+1,0).getDate();let h='';for(let k=0;k<view.getDay();k++)h+='<span></span>';
  for(let d=1;d<=dim;d++){const dt=new Date(y,m,d),ok=dt>=today&&dt<=max,v=iso(dt);h+='<button type="button" class="fn-day" data-d="'+v+'" aria-pressed="'+(S.dateISO===v)+'" aria-label="'+dt.toLocaleDateString('en-PH',{weekday:'long',day:'numeric',month:'long'})+'"'+(ok?'':' disabled')+'>'+d+'</button>'}
  $('.fn-cal-g').innerHTML=h;
  $('[data-cal="-1"]').disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);$('[data-cal="1"]').disabled=new Date(y,m+1,1)>max;
 }
 $$('[data-cal]').forEach(b=>b.addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()+Number(b.dataset.cal),1);drawCal()}));
 $('.fn-cal-g').addEventListener('click',e=>{const b=e.target.closest('.fn-day');if(!b||b.disabled)return;const d=new Date(b.dataset.d+'T00:00:00');S.dateMode='date';S.dateISO=b.dataset.d;S.dateLabel=d.toLocaleDateString('en-PH',{weekday:'short',day:'numeric',month:'short'});
  const pick=$('[data-v=date]',dateChips);pick.textContent=S.dateLabel;press(dateChips,'date');calBox.hidden=true;chk()});
 $$('.fn-chip',dateChips).forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.v;const pick=$('[data-v=date]',dateChips);
  if(v==='date'){calBox.hidden=!calBox.hidden||false;if(!calBox.hidden)drawCal();if(S.dateMode!=='date'){S.dateMode='';press(dateChips,'')}else press(dateChips,'date');chk();return}
  S.dateMode=v;S.dateISO='';S.dateLabel=WEEK[v];pick.textContent='Pick a date';press(dateChips,v);calBox.hidden=true;chk()}));
 $$('.fn-chip',slotChips).forEach(b=>b.addEventListener('click',()=>{S.slot=b.dataset.v;press(slotChips,S.slot);chk()}));
 cont.addEventListener('click',()=>{touched=true;if(!(S.dateMode&&S.slot))return;go('next')});
 /* details */
 const err=(n,t)=>{const e=$('[data-for='+n+']',form);if(e)e.textContent=t||'';const f=e&&e.closest('.fn-f');f&&f.classList.toggle('bad',!!t)};
 function validate(){
  const v=n=>form.elements[n].value.trim();let ok=true,first=null;
  const set=(n,t)=>{err(n,t);if(t){ok=false;first=first||form.elements[n]}};
  set('name',v('name').length<2?'Add your name so we know who to look for.':'');
  const mob=normMobile(v('mobile'));set('mobile',mob?'':'Use a PH mobile, like 917 123 4567.');
  set('email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))?'':'Add a valid email, like name@company.com.');
  set('company',S.who==='team'&&v('company').length<2?'Add your company name.':'');
  if(first)first.focus();return ok?mob:null;
 }
 form.addEventListener('submit',e=>{e.preventDefault();touched=true;const mob=validate();if(!mob)return;S.name=form.elements.name.value.trim();S.mobile=mob;S.email=form.elements.email.value.trim();S.company=S.who==='team'?form.elements.company.value.trim():'';S.occasion=S.who==='occasion'?form.elements.occasion.value:'';S.note=form.elements.note.value.trim();summary();go('next')});
 form.addEventListener('input',e=>{const n=e.target.name;if(n)err(n,'')});
 function summary(){
  const rows=[['Who',WHO[S.who],'who'],['Group',SIZE[S.size]||S.size,S.who==='solo'?'who':'size'],['Day',S.dateLabel,'when'],['Time',SLOT[S.slot]+' (preferred)','when'],['Name',S.name,'you'],['Mobile',S.mobile,'you'],['Email',S.email,'you']];
  if(S.company)rows.push(['Company',S.company,'you']);if(S.occasion)rows.push(['Occasion',S.occasion,'you']);if(S.note)rows.push(['Note',S.note,'you']);
  const dl=$('.fn-sum');dl.textContent='';rows.forEach(r=>{const d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd'),c=document.createElement('button');a.textContent=r[0];b.textContent=r[1];c.type='button';c.textContent='Edit';c.setAttribute('aria-label','Edit '+r[0]);c.addEventListener('click',()=>{touched=true;show(r[2],'back')});d.append(a,b,c);dl.append(d)});
 }
 $('[data-act=send]').addEventListener('click',async e=>{
  if(sent)return;const btn=e.currentTarget;sent=true;btn.disabled=true;btn.textContent='Sending\u2026';$('.fn-e-send').textContent='';
  const q=new URLSearchParams(location.search),utm={};q.forEach((v,k)=>{if(/^utm_/.test(k))utm[k]=v});
  const payload={id:'WN-'+Math.random().toString(36).slice(2,7).toUpperCase(),createdAt:new Date().toISOString(),status:'requested',who:S.who,groupSize:S.size,occasion:S.occasion||null,dateMode:S.dateMode,preferredDate:S.dateISO||null,preferredDateLabel:S.dateLabel,preferredSlot:S.slot,name:S.name,mobile:S.mobile,email:S.email,company:S.company||null,note:S.note||null,site:root.dataset.site,page:location.pathname,utm};
  try{await sendBooking(payload);const f=S.name.split(' ')[0];$('.fn-step[data-step=done] .fn-q').textContent='You\u2019re in line, '+f+'.';$('.fn-ref').textContent='Request '+payload.id+'. '+S.dateLabel+', '+SLOT[S.slot].toLowerCase()+' (preferred).';window.funnel_complete(payload);touched=true;show('done')}
  catch(x){sent=false;btn.disabled=false;btn.textContent='Request my slot';$('.fn-e-send').textContent='That did not go through. Please try again, or email hello@whitenot.example.'}
  });
 root.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;if(a.dataset.act==='back'){touched=true;go('back')}
  if(a.dataset.act==='reset'){Object.keys(S).forEach(k=>S[k]='');sent=false;form.reset();$$('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));$('[data-v=date]',dateChips).textContent='Pick a date';calBox.hidden=true;cont.disabled=true;const sb=$('[data-act=send]');sb.disabled=false;sb.textContent='Request my slot';$('.fn-co').hidden=true;$('.fn-oc').hidden=true;touched=true;show('who','back')}});
 show('who');touched=false;
});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#funnel"]');if(!a)return;const f=document.getElementById('funnel');if(!f)return;e.preventDefault();
 f.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(()=>{const t=f.querySelector('.fn-step.on .fn-opt,.fn-step.on .fn-chip,.fn-step.on input')||f;t.focus({preventScroll:true})},reduce?0:450);
 f.classList.remove('ping');void f.offsetWidth;f.classList.add('ping');history.replaceState(null,'','#funnel')});
})();