const $ = selector => document.querySelector(selector);
const content = $('#content');
const modal = $('#dialog');
const bn = n => String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const html = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dayName = key => key.endsWith('0')?'আজ, ১৮ ডিসেম্বর':'আগামীকাল, ১৯ ডিসেম্বর';
const time = min => bn((Math.floor(min/60)%12||12)+':'+String(min%60).padStart(2,'0'));
const period = min => min<1080?'বিকেল':min<1140?'সন্ধ্যা':'রাত';
const clock = min => period(min)+' '+time(min);
const labels = {booked:'সাড়া বাকি',confirmed:'আসবেন',arrived:'উপস্থিত',serving:'দেখছেন',missed:'ডাক মিস',done:'শেষ',cancelled:'বাতিল'};
const home='#home';
let day=0, deskKey='n0', deskFilter='active', query='', toastTimer, renderId=0;
const local = document.documentElement.dataset.api==='local';
let memory={};
function load(key,initial) {
  try { return JSON.parse(localStorage.getItem(key)) ?? initial; }
  catch { return memory[key] ?? initial; }
}
function save(key,value) {
  memory[key]=value;
  try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
}
const ticketKey=local?'pala-tickets':'pala-http-tickets';
let lastRendered='';
// Both modes have the same interface. Opening the HTML directly uses the local adapter.
async function api(method,path,data) {
  const url='/api/'+path;
  if(!local) {
    const res=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
    const result=await res.json();
    if(!res.ok) throw Object.assign(new Error(result.message),{code:res.status});
    return result;
  }
  const perform=()=>{
    const db=load('pala-db',null)||Queue.seed();
    const result=Queue.request(db,method,url,data);
    if(method!=='GET') save('pala-db',db);
    return result;
  };
  if(method!=='GET' && navigator.locks) return navigator.locks.request('pala-queue',perform);
  return perform();
}
const get=path=>api('GET',path);
const link=(to,text,kind='primary',symbol='')=>`<a class="btn ${kind}" href="#${to}">${symbol?icon(symbol):''}${text}</a>`;
const btn=(action,text,kind='primary',symbol='')=>`<button type="button" class="btn ${kind}" data-do="${action}">${symbol?icon(symbol):''}${text}</button>`;
const badge=s=>`<span class="badge ${s}">${labels[s]}</span>`;
const alertBox=(s,kind='warn')=>`<div class="alert ${kind}">${icon(kind==='good'?'check':'info')}<span>${s}</span></div>`;
const back=(to,label)=>link(to,label,'plain back','back');
const locationText='শাপলা ক্লিনিক, কুষ্টিয়া';
const delayNote=s=>s.delay?alertBox(`ডাক্তার ${bn(s.delay)} মিনিট দেরি করছেন। সময় বদলেছে।`):'';
function notify(text) {
  $('#notice').textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#notice').textContent='',3200);
}
function header(page) {
  const desk=page==='desk', tickets=page==='mine'||page==='ticket';
  $('#top').innerHTML=`<div class="wrap top">
  <a href="#home" class="brand">${logo}পালা</a>
  <nav aria-label="প্রধান মেনু">
    <a href="#home" ${!desk&&!tickets?'aria-current="page"':''}>${icon('doctor')}ডাক্তার</a>
    <a href="#mine" ${tickets?'aria-current="page"':''}>${icon('ticket')}আমার সিরিয়াল</a>
  </nav>
  <a class="role" href="#desk" ${desk?'aria-current="page"':''}>${icon('desk')}সহকারী<span> প্যানেল</span></a></div>`;
}
function days(selected,prefix) {
  return `<div class="switch" aria-label="দিন বেছে নিন">${[0,1].map(i=>
    `<button data-do="${prefix}:${i}" aria-pressed="${i===selected}">${i?'আগামীকাল':'আজ'}</button>`).join('')}</div>`;
}
function identity(d) {
  return `<div class="identity">${avatar(d.id)}<div><h2>${d.name}</h2><div class="specialty">${d.specialty}</div><small>${d.degree}</small></div></div>`;
}
function doctorCard(s) {
  const d=s.doctor;
  return `<article class="panel doctor" data-search="${d.name} ${d.specialty} ${d.search}">
    ${identity(d)}
    <div class="details"><span>${icon('clock')}${clock(d.start)} থেকে</span><span>ফি <b>৳${bn(d.fee)}</b></span></div>
    ${delayNote(s)}
    <div class="availability ${s.remaining?'':'empty'}">${icon('ticket')}${s.remaining?`${bn(s.remaining)}টি সিরিয়াল বাকি`:'সব সিরিয়াল শেষ'}</div>
    ${s.remaining?link('book/'+s.key,'সিরিয়াল নিন'):link('full/'+s.key,'অন্য দিন দেখুন','outline')}
  </article>`;
}
async function directory() {
  const [doctors,slots]=await Promise.all([get('doctors'),get('availability')]);
  const cards=doctors.map(d=>doctorCard(slots.find(s=>s.key===d.id+day))).join('');
  return `<div class="wrap">
    <section class="hero">
      <div><div class="place">${icon('pin')}${locationText}</div>
      <h1>ডাক্তারের সিরিয়াল নিন</h1>
      <p>নিজের বা পরিবারের জন্য বুক করুন। ঘরে বসেই দেখুন কতজন বাকি।</p></div>
      ${scene}
    </section>
    <div class="toolbar">
      <label class="search">${icon('search')}<input id="search" type="search" aria-label="ডাক্তার বা বিভাগ খুঁজুন" placeholder="ডাক্তারের নাম বা বিভাগ খুঁজুন" value="${html(query)}"></label>
      ${days(day,'day')}
    </div>
    <div class="list-title"><h2>ডাক্তারদের তালিকা</h2><span>${icon('calendar')}${dayName('x'+day)}</span></div>
    <div class="cards">${cards}</div>
    <section class="panel blank" id="no-match" hidden><h2>ডাক্তার খুঁজে পাওয়া যায়নি</h2>${btn('clear','সব ডাক্তার দেখুন','outline')}</section>
    </div>`;
}
function filterDoctors() {
  const cards=[...document.querySelectorAll('[data-search]')];
  cards.forEach(c=>c.hidden=!c.dataset.search.toLowerCase().includes(query.trim().toLowerCase()));
  $('#no-match').hidden=cards.some(c=>!c.hidden);
}
const fields=(desk=false)=>`<label>রোগীর নাম<input name="name" required minlength="2" maxlength="50" autocomplete="off" placeholder="রোগীর পুরো নাম"></label>
  <label>যোগাযোগের মোবাইল নম্বর${desk?' (ঐচ্ছিক)':''}<input name="phone" type="tel" inputmode="tel" maxlength="14" ${desk?'':'required'} placeholder="০১XXXXXXXXX"></label>
  <small>শুধু ডেমোর জন্য। আসল নাম বা নম্বর দেবেন না।</small>
  <div class="error" role="alert"></div>`;
async function booking(key) {
  const slots=await get('availability'), s=slots.find(slot=>slot.key===key);
  if(!s) return directory();
  day=Number(key[1]);
  const d=s.doctor, other=slots.find(x=>x.doctor.id===d.id&&x.key!==key);
  const name=`<div class="panel booking-summary">${identity(d)}
    <div class="details"><span>${icon('clock')}${clock(d.start)} থেকে</span><span>ফি <b>৳${bn(d.fee)}</b></span></div>
    <p class="place">${icon('pin')}${locationText} · কক্ষ ${bn(d.room)}</p>
    ${delayNote(s)}</div>`;
  if(!s.remaining) return `<div class="narrow">${back('home','ডাক্তারদের তালিকা')}${name}
    <section class="panel blank"><h1>সব সিরিয়াল শেষ</h1><p>${dayName(key)} আর কোনো সিরিয়াল নেই।</p>
    ${other.remaining?link('book/'+other.key,dayName(other.key)+' · '+bn(other.remaining)+'টি বাকি'):''}
    ${link('home','অন্য ডাক্তার দেখুন','outline')}</section></div>`;
  return `<div class="narrow">${back('home','ডাক্তারদের তালিকা')}
    <h1>সিরিয়াল নিন</h1>
    ${name}
    <form class="panel form" id="booking" data-key="${key}" novalidate>
      <div class="date-line">${icon('calendar')}<b>${dayName(key)}</b><span>পরবর্তী সিরিয়াল <b>${bn(s.next)}</b></span></div>
      <fieldset><legend>কার জন্য সিরিয়াল?</legend>
        <div class="options"><label><input type="radio" name="who" value="self" checked>নিজের জন্য</label>
        <label><input type="radio" name="who" value="family">অন্যের জন্য</label></div>
      </fieldset>
      <small id="family-tip" hidden>রোগীর নাম ও আপনার নিজের মোবাইল নম্বর দিন।</small>
      ${fields()}
      <button class="btn primary" type="submit">সিরিয়াল নিশ্চিত করুন</button>
    </form></div>`;
}
async function myBookings() {
  const ids=load(ticketKey,[]);
  const data=await Promise.all(ids.map(id=>get('tickets/'+id).catch(e=>{if(e.code!==404) throw e;})));
  const tickets=data.filter(Boolean);
  return `<div class="narrow"><h1>আমার সিরিয়াল</h1><p>এই ডিভাইস থেকে নেওয়া সিরিয়াল</p>
  ${tickets.map(t=>`<a class="panel mine" href="#ticket/${t.id}"><div><div class="row"><h2>${html(t.name)}</h2>${badge(t.status)}</div>
  <p>${t.doctor.name} · ${dayName(t.key)}</p>${delayNoteForTicket(t)}</div><strong>${bn(t.no)}</strong></a>`).join('')||
    `<div class="panel blank">${icon('ticket')}<h2>এখনো কোনো সিরিয়াল নেননি</h2></div>`}
  ${link('home','নতুন সিরিয়াল নিন','outline','plus')}</div>`;
}
const delayNoteForTicket=t=>Queue.active(t)?delayNote(t):'';
async function ticketView(id) {
  const t=await get('tickets/'+id), d=t.doctor;
  const active=Queue.active(t);
  const cancelled=t.status==='cancelled';
  const text={
    cancelled:'এই সিরিয়ালটি আর কার্যকর নেই। চাইলে নতুন সিরিয়াল নিতে পারেন।',
    missed:'আপনার ডাক মিস হয়েছে। চেম্বারে পৌঁছে সহকারীর সঙ্গে কথা বলুন।',
    serving:'আপনার পালা। এখনই কক্ষে যান।',
    done:'ডাক্তার দেখা শেষ হয়েছে।',
    arrived:'আপনি উপস্থিত আছেন। নাম ডাকা পর্যন্ত অপেক্ষা করুন।',
    confirmed:'আপনি আসবেন বলে জানিয়েছেন। পৌঁছে সহকারীকে সিরিয়াল দেখান।'
  };
  const heading={booked:'সিরিয়াল নেওয়া হয়েছে',cancelled:'সিরিয়াল বাতিল হয়েছে',done:'ভিজিট শেষ',serving:'আপনার পালা',missed:'ডাক মিস হয়েছে'};
  return `<div class="narrow">${back('mine','আমার সিরিয়াল')}
    <div class="row"><h1>${heading[t.status]||'আপনার সিরিয়াল'}</h1>${btn('refresh','আপডেট','plain compact','refresh')}</div>
    ${delayNoteForTicket(t)}
    <section class="pass ${cancelled?'void':''}">
    <div class="patient"><div><span>${dayName(t.key)}</span><h2>${html(t.name)}</h2></div><div>সিরিয়াল<strong>${bn(t.no)}</strong></div></div>
    ${active?`<div class="progress"><span>এখন দেখছেন <b>${t.current?bn(t.current):'—'}</b></span><span>আগে আছেন <b>${bn(t.ahead)} জন</b></span></div>`:''}
    </section>
    <div class="panel visit">
    ${active?`<div class="estimate"><span>${icon('clock')}সম্ভাব্য সময়</span><h2>${clock(t.eta)} – ${time(t.eta+15)}</h2>
    <p>${t.status==='arrived'?'সময় পরিবর্তন হতে পারে।':`${clock(t.eta-15)} এর মধ্যে পৌঁছানোর চেষ্টা করুন।`}</p></div>`:''}
    <b>${d.name}</b><p>${locationText} · কক্ষ ${bn(d.room)}</p>
    </div>
    ${t.status==='booked'?`<p>আপনি কি আসবেন? আসতে না পারলে সিরিয়ালটি ছেড়ে দিন।</p>${btn('status:'+id+':confirmed','হ্যাঁ, আসব','primary wide','check')}`:alertBox(text[t.status],cancelled||t.status==='missed'?'warn':'good')}
    ${['booked','confirmed','missed'].includes(t.status)?btn('cancel:'+id,'সিরিয়াল বাতিল করুন','plain danger wide'):''}
    ${cancelled||t.status==='done'?link('home','নতুন সিরিয়াল নিন','primary wide'):''}
    ${active?'<small class="note">অপেক্ষার সংখ্যা ও সম্ভাব্য সময় প্রতি ১০ সেকেন্ডে আপডেট হয়।</small>':''}</div>`;
}
function rowActions(t,isBusy) {
  const action=(status,label,kind='outline')=>btn('status:'+t.id+':'+status,label,kind+' compact');
  const cancel=btn('cancel:'+t.id,'বাতিল','plain danger compact');
  switch(t.status) {
    case 'booked':
    case 'confirmed': return action('arrived','উপস্থিত')+action('missed','ডাক মিস','plain')+cancel;
    case 'arrived': return (isBusy?'':action('serving','ডাকুন','primary'))+action('missed','ডাক মিস','plain')+cancel;
    case 'missed':return action('arrived','ফিরেছেন')+cancel;
    case 'serving':return action('done','দেখা শেষ','primary');
    default:return '—';
  }
}
async function assistant() {
  const [s,doctors]=await Promise.all([get('sessions/'+deskKey),get('doctors')]);
  const live=s.rows.find(t=>t.status==='serving');
  const filters={active:'অপেক্ষায়',booked:'সাড়া বাকি',missed:'ডাক মিস',all:'সব'};
  const visible=s.rows.filter(t=>deskFilter==='active'?Queue.active(t):deskFilter==='all'||t.status===deskFilter);
  const count=status=>s.rows.filter(t=>t.status===status).length;
  return `<div class="wrap">
    <div class="row desk-title"><div><div class="place">${icon('pin')}${locationText}</div><h1>সিরিয়াল ব্যবস্থাপনা</h1></div>
    ${s.remaining?btn('walk','নতুন রোগী যোগ করুন','primary','plus'):alertBox('সব সিরিয়াল শেষ')}</div>
    <div class="row desk-controls"><select aria-label="ডাক্তার" id="choose-doc">${doctors.map(d=>`<option value="${d.id}" ${d.id===deskKey[0]?'selected':''}>${d.name}</option>`).join('')}</select>
    ${days(Number(deskKey[1]),'deskday')}
    ${btn('delay',s.delay?bn(s.delay)+' মিনিট দেরি':'দেরি জানাবেন','outline','clock')}</div>
    <div class="stats">
      <div class="now"><div>এখন দেখছেন</div><strong>${live?bn(live.no):'—'}</strong>
      <span>${live?html(live.name):'রোগী ডাকুন'}</span>${live?btn('status:'+live.id+':done','দেখা শেষ','white compact','check'):''}</div>
      <div><span>অপেক্ষায়</span><strong>${bn(s.rows.filter(Queue.active).length)}</strong></div>
      <div><span>উপস্থিত</span><strong>${bn(count('arrived'))}</strong></div>
      <div><span>সিরিয়াল বাকি</span><strong>${bn(s.remaining)}</strong></div>
    </div>
    ${delayNote(s)}
    <section class="panel queue">
    <div class="row"><h2>রোগীর তালিকা</h2>${btn('refresh','আপডেট','plain compact','refresh')}</div>
    <div class="filters">${Object.entries(filters).map(([v,label])=>`<button aria-pressed="${deskFilter===v}" data-do="filter:${v}">${label}${v==='booked'?' ('+bn(count(v))+')':''}</button>`).join('')}</div>
    <table><thead><tr><th>সিরিয়াল</th><th>রোগীর নাম</th><th>অবস্থা</th><th>করণীয়</th></tr></thead>
    <tbody>${visible.map(t=>`<tr><td><strong>${bn(t.no)}</strong></td><td>${html(t.name)}
      <small>${t.phone?bn(html(t.phone)):'নম্বর নেই'}${t.who==='desk'?' · সরাসরি':t.who==='family'?' · পরিবার':''}</small></td>
      <td>${badge(t.status)}</td><td><div class="actions">${rowActions(t,!!live)}</div></td></tr>`).join('')}</tbody></table>
    ${visible.length?'':'<p class="blank">এই তালিকায় কোনো রোগী নেই।</p>'}</section>
    <p class="note">সাড়া বাকি থাকলে ফোন করে জেনে নিন। নিশ্চিত না করলে সিরিয়াল নিজে থেকে বাতিল হবে না।</p>
    </div>`;
}
function showDialog(title,body) {
  modal.innerHTML=`<div class="row"><h2 id="dialog-title">${title}</h2><button class="plain" aria-label="বন্ধ করুন" data-do="close">${icon('close')}</button></div>${body}`;
  modal.showModal();
}
function closeDialog(){ if(modal.open) modal.close(); }
const route=()=>location.hash.slice(1).split('/');
function report(e) {
  const message=e.code?e.message:'সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন।';
  const error=$(modal.open?'dialog .error':'#booking .error');
  if(error) {error.textContent=message;error.scrollIntoView({block:'nearest'});}
  else notify(message);
}
async function render(quiet=false) {
  const [page,id]=route();

  const current=++renderId;
  const previous=location.hash;
  if(!quiet) {closeDialog(); header(page);}
  try {
    const view=await (page==='desk'?assistant():page==='mine'?myBookings():page==='ticket'?ticketView(id):
      page==='book'||page==='full'?booking(id):directory());
    if(current!==renderId || previous!==location.hash || (quiet && modal.open)) return;
    if(!quiet && document.activeElement?.dataset.do==='refresh') notify('তথ্য আপডেট হয়েছে');
    if(quiet && view===lastRendered) return;
    const focused=document.activeElement;
    const focusedAction=focused?.dataset.do;
    content.innerHTML=view;
    lastRendered=view;
    if($('#search')) filterDoctors();
    if(quiet && focusedAction) [...content.querySelectorAll('[data-do]')].find(b=>b.dataset.do===focusedAction)?.focus({preventScroll:true});
  } catch(e) {
    if(current!==renderId) return;
    if(quiet) return report(e);
    lastRendered='';
    content.innerHTML=`<div class="narrow panel blank"><h1>${e.code===404?'সিরিয়াল পাওয়া যায়নি':'তথ্য আনা যায়নি'}</h1>${btn('refresh','আবার চেষ্টা করুন')}${link('home','ডাক্তারদের তালিকা','outline')}</div>`;
  }
}
async function handle(action) {
  const [kind,id,status]=action.split(':');
  if(kind==='close') return closeDialog();
  if(kind==='day') day=Number(id);
  if(kind==='deskday'){deskKey=deskKey[0]+id;deskFilter='active';}
  if(kind==='filter') deskFilter=id;
  if(kind==='clear') query='';
  if(kind==='reset') return showDialog('ডেমো রিসেট করবেন?',`<p>ডেমোর সব নতুন সিরিয়াল মুছে যাবে।</p>${btn('close','ফিরে যান','outline wide')}${btn('erase','হ্যাঁ, রিসেট করুন','danger plain wide')}`);
  if(kind==='erase') {
    await api('POST','reset',{});
    save(ticketKey,[]); day=0; query=''; deskKey='n0';deskFilter='active';
    closeDialog();
    if(location.hash!==home) {location.hash=home;return;}
  }
  if(kind==='walk') return showDialog('সরাসরি আসা রোগী',`<form id="walk" class="form" data-key="${deskKey}" novalidate>
    <p>${dayName(deskKey)} · ${html($('#choose-doc').selectedOptions[0].text)}</p>
    <input type="hidden" name="who" value="desk">${fields(true)}
    <button class="btn primary" type="submit">তালিকায় যোগ করুন</button></form>`);
  if(kind==='delay') return showDialog('ডাক্তার কতক্ষণ দেরি করবেন?',`<p>রোগীর সিরিয়ালে নতুন সম্ভাব্য সময় দেখা যাবে।</p>
    <div class="delay-options">${[15,30,60,0].map(n=>btn('setdelay:'+n,n?bn(n)+' মিনিট':'দেরি নেই','outline')).join('')}</div>`);
  if(kind==='setdelay') {
    await api('PATCH','sessions/'+deskKey,{delay:Number(id)});
    notify('সময় আপডেট হয়েছে');
  }
  if(kind==='cancel') {
    const t=await get('tickets/'+id);
    return showDialog('সিরিয়াল বাতিল করবেন?',`<p>${html(t.name)} · সিরিয়াল ${bn(t.no)}<br>${t.doctor.name} · ${dayName(t.key)}</p>
    <p>বাতিল করলে জায়গাটি অন্য কেউ নিতে পারবেন।</p>${btn('close','সিরিয়াল রাখুন','outline wide')}${btn('status:'+id+':cancelled','হ্যাঁ, বাতিল করুন','destructive wide')}`);
  }
  if(kind==='status') {
    await api('PATCH','tickets/'+id,{status});
    if(location.hash==='#desk') notify('তালিকা আপডেট হয়েছে');
  }

  await render();
}
document.addEventListener('click',async e=>{
  if(e.target.closest('.skip')) {e.preventDefault();content.focus();return;}
  const button=e.target.closest('[data-do]');
  if(!button) return;
  button.disabled=true;
  try {await handle(button.dataset.do);}
  catch(error){report(error);}
  finally {button.disabled=false;}
});
document.addEventListener('input',e=>{
  if(e.target.id==='search'){query=e.target.value;filterDoctors();}
});
document.addEventListener('change',e=>{
  if(e.target.name==='who') $('#family-tip').hidden=e.target.value!=='family';
  if(e.target.id==='choose-doc') {deskKey=e.target.value+deskKey[1];deskFilter='active';render();}
});
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.target;
  const button=form.querySelector('button[type=submit]');
  if(button.disabled) return;
  const data=Object.fromEntries(new FormData(form));
  const key=form.dataset.key;
  button.disabled=true;
  try {
    const ticket=await api('POST','bookings/'+key,data);
    if(form.id==='walk') {
      deskFilter='active';await render();
      notify('সিরিয়াল '+bn(ticket.no)+' যোগ হয়েছে');
    } else {
      const ids=load(ticketKey,[]).filter(x=>x!==ticket.id);
      save(ticketKey,[ticket.id,...ids]);
      deskKey=key;
      location.hash='ticket/'+ticket.id;
    }
  } catch(error){
    if(error.code===409 && error.message.includes('সব সিরিয়াল শেষ')) {await render();notify(error.message);}
    else report(error);
  } finally {button.disabled=false;}
});
window.addEventListener('hashchange',async()=>{

  await render();window.scrollTo(0,0);content.focus({preventScroll:true});
});
function refreshLive(){
  if(document.hidden || modal.open || document.activeElement.tagName==='SELECT') return;
  if(['ticket','mine','desk'].includes(route()[0])) render(true);
}
setInterval(refreshLive,10000);
window.addEventListener('storage',refreshLive);
window.addEventListener('focus',refreshLive);
render();
