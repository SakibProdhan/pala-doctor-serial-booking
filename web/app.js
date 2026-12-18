const $ = selector => document.querySelector(selector);
const content = $('#content');
const modal = $('#dialog');
const bn = n => String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const html = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deskPage = () => location.hash.split('/')[0]==='#desk';
let patientLanguage = 'bn';
const english = () => !deskPage() && patientLanguage==='en';
function translate(key,values={}) {
  const message=patientCopy[key][english()?1:0];
  return message.replace(/{(\w+)}/g,(_,name)=>values[name]);
}
const number = n => english()?String(n):bn(n);
const doctorText = d => english()?(englishDoctors[d.id]||d):d;
let dates=Queue.week();
const time = min => number((Math.floor(min/60)%12||12)+':'+String(min%60).padStart(2,'0'));
const period = min => min<1080?'বিকেল':min<1140?'সন্ধ্যা':'রাত';
const clock = min => english()?time(min)+(min%1440<720?' am':' pm'):period(min)+' '+time(min);
const timeRange = min => english()?clock(min)+' – '+clock(min+15):clock(min)+' – '+time(min+15);
const home='#home';
let day='', deskDoctor='n', deskDate='', deskKey='', deskFilter='active', query='', toastTimer, renderId=0;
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
patientLanguage=load('pala-language','bn')==='en'?'en':'bn';
const ticketKey=local?'pala-week-tickets':'pala-week-http-tickets';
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
    const db=load('pala-week-db',null)||Queue.seed();
    const result=Queue.request(db,method,url,data);
    if(method!=='GET') save('pala-week-db',db);
    return result;
  };
  if(method!=='GET' && navigator.locks) return navigator.locks.request('pala-queue',perform);
  return perform();
}
const get=path=>api('GET',path);
const link=(to,text,kind='primary',symbol='')=>`<a class="btn ${kind}" href="#${to}">${symbol?icon(symbol):''}${text}</a>`;
const btn=(action,text,kind='primary',symbol='')=>`<button type="button" class="btn ${kind}" data-do="${action}">${symbol?icon(symbol):''}${text}</button>`;
const badge=s=>`<span class="badge ${s}">${translate(s)}</span>`;
const alertBox=(s,kind='warn')=>`<div class="alert ${kind}">${icon(kind==='good'?'check':'info')}<span>${s}</span></div>`;
const back=(to,label)=>link(to,label,'plain back','back');
const delayNote=s=>s.delay?alertBox(translate('late',{n:number(s.delay)})):'';
function visitDetails(d) {
  return `<div class="details"><span>${icon('clock')}${translate('open',{time:clock(d.start)})}</span><span>${translate('fee')} <b>৳${number(d.fee)}</b></span></div>`;
}
function notify(text) {
  $('#notice').textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#notice').textContent='',3200);
}
function languageSwitch() {
  return `<div class="language" role="group" aria-label="${translate('language')}">
    <button type="button" lang="bn" data-do="language:bn" aria-pressed="${!english()}">বাংলা</button>
    <button type="button" lang="en" data-do="language:en" aria-pressed="${english()}">English</button>
  </div>`;
}

function header(page) {
  const tickets=page==='mine'||page==='ticket';
  document.documentElement.lang=english()?'en':'bn';
  document.title=page==='desk'?'পালা · সহকারী প্যানেল':translate('title');
  $('.skip').textContent=translate('skip');
  $('footer span').textContent=translate('demo');
  $('footer button').textContent=translate('reset');
  if(page==='desk') {
    $('#top').innerHTML=`<div class="wrap top">
      <a href="#desk" class="brand">${logo}পালা</a>
      <span class="place">${icon('desk')}সহকারী প্যানেল</span>
    </div>`;
    return;
  }
  $('#top').innerHTML=`<div class="wrap top">
    <a href="#home" class="brand">${logo}${translate('brand')}</a>
    <nav aria-label="${translate('nav')}">
      <a href="#home" ${tickets?'':'aria-current="page"'}>${icon('doctor')}${translate('doctors')}</a>
      <a href="#mine" ${tickets?'aria-current="page"':''}>${icon('ticket')}${translate('mine')}</a>
    </nav>
    ${languageSwitch()}
  </div>`;
}

async function changeLanguage(next) {
  if(deskPage() || !['bn','en'].includes(next) || patientLanguage===next) return;
  patientLanguage=next;
  save('pala-language',next);
  $('#notice').textContent='';
  await render();
  $(`[data-do="language:${next}"]`)?.focus({preventScroll:true});
}

// Copy the unsent fields only for a redraw of the same doctor's booking form.
function replaceView(view) {
  const old=$('#booking');
  const draft=old && Object.fromEntries(new FormData(old));
  const error=old?.querySelector('.error').dataset.message;
  content.innerHTML=view;
  const form=$('#booking');
  if(!form || !draft || form.dataset.key[0]!==old.dataset.key[0]) return;
  for(const key of ['name','phone','who']) form.elements.namedItem(key).value=draft[key];
  $('#family-tip').hidden=draft.who!=='family';
  if(error!==undefined && form.dataset.key===old.dataset.key) showError(form.querySelector('.error'),error);
}
// Build the picker from the API's seven clinic dates. Never parse a translated label.
const weekdays = {
  bn:['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'],
  en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
};
const months = {
  bn:['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
  en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
};
function dateParts(iso) {
  const d=new Date(iso+'T00:00:00Z');
  const locale=english()?'en':'bn';
  const weekday=weekdays[locale][d.getUTCDay()];
  const date=number(d.getUTCDate())+' '+months[locale][d.getUTCMonth()];
  const relative=iso===dates[0]?translate('today'):iso===dates[1]?translate('tomorrow'):'';
  return {weekday,date,relative,year:number(d.getUTCFullYear())};
}
function dayName(iso) {
  const {weekday,date,relative}=dateParts(iso);
  return (relative||weekday)+', '+date;
}
function updateDates(slots) {
  dates=[...new Set(slots.map(s=>s.date))].sort();
}
function dateField(selected,mode) {
  const label=translate(mode==='desk'?'deskDate':'bookingDate');
  return `<button type="button" class="date-field" id="pick-date" data-do="calendar:${mode}" aria-haspopup="dialog">
    ${icon('calendar')}<span><small>${label}</small><b>${dayName(selected)}</b></span>
    <svg class="icon down" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 9 7 7 7-7"/></svg>
  </button>`;
}
function dateChoices(slots,mode,current,doctor) {
  const forDoctor=mode==='book';
  return `<div class="date-choices">${dates.map(iso=>{
    const session=slots.find(s=>s.date===iso&&s.doctor.id===doctor);
    const unavailable=forDoctor && !session?.remaining;
    const {weekday,date,relative,year}=dateParts(iso);
    const selected=current===iso;
    const extra=forDoctor?(unavailable?translate('full'):translate('left',{n:number(session.remaining)})):relative;
    return `<button type="button" class="day-option" data-do="pick:${mode}:${iso}"
       aria-pressed="${selected}" ${unavailable?'disabled':''}>
       <span class="weekday">${weekday}</span>
       <time datetime="${iso}">${date}<span class="sr-only"> ${year}</span></time>
       <span class="day-extra">${extra}</span>
       <span class="day-mark">${selected?icon('check'):''}</span>
    </button>`;
  }).join('')}</div>`;
}
async function openDates(mode) {
  const page=location.hash;
  const slots=await get('availability');
  if(page!==location.hash) return;
  updateDates(slots);
  const current=mode==='desk'?deskDate:day;
  const doctor=mode==='book'?route()[1]?.[0]:deskDoctor;
  const start=dateParts(dates[0]), end=dateParts(dates.at(-1));
  const range=start.date+(start.year===end.year?'':' '+start.year)+' – '+end.date+' '+end.year;
  showDialog(translate('day'),`<div class="calendar-body">
    <p>${icon('calendar')}${range}</p>
    ${dateChoices(slots,mode,current,doctor)}
  </div>`);
  const selected=modal.querySelector('.day-option[aria-pressed="true"]:enabled');
  (selected||modal.querySelector('.day-option:enabled'))?.focus({preventScroll:true});
}
async function pickDate(mode,iso) {
  if(!dates.includes(iso)) return;
  closeDialog();
  if(mode==='desk') {
    deskDate=iso;
    deskFilter='active';
  } else {
    day=iso;
    if(mode==='book') {
      const key=Queue.sessionKey(route()[1][0],iso);
      history.replaceState(null,'','#book/'+key);
    }
  }
  await render();
  $('#pick-date')?.focus({preventScroll:true});
}

function identity(doctor) {
  const d=doctorText(doctor);
  return `<div class="identity">${avatar(doctor.id)}<div><h2>${d.name}</h2><div class="specialty">${d.specialty}</div><small>${d.degree}</small></div></div>`;
}
function doctorCard(s) {
  const d=s.doctor;
  return `<article class="panel doctor" data-search="${html([d.name,d.specialty,d.search,englishDoctors[d.id]?.name,englishDoctors[d.id]?.specialty].join(' '))}">
    ${identity(d)}
    ${visitDetails(d)}
    ${delayNote(s)}
    <div class="availability ${s.remaining?'':'empty'}">${icon('ticket')}${s.remaining?translate('left',{n:number(s.remaining)}):translate('full')}</div>
    ${s.remaining?link('book/'+s.key,translate('book')):link('full/'+s.key,translate('differentDay'),'outline')}
  </article>`;
}
async function directory() {
  const [doctors,slots]=await Promise.all([get('doctors'),get('availability')]);
  updateDates(slots);
  if(!dates.includes(day)) day=dates[0];
  const cards=doctors.map(d=>doctorCard(slots.find(s=>s.doctor.id===d.id && s.date===day))).join('');
  return `<div class="wrap">
    <section class="hero">
      <div><div class="place">${icon('pin')}${translate('clinic')}</div>
      <h1>${translate('hero')}</h1>
      <p>${translate('intro')}</p></div>
      ${scene}
    </section>
    <div class="toolbar">
      <label class="search">${icon('search')}<input id="search" type="search" aria-label="${translate('find')}" placeholder="${translate('find')}" value="${html(query)}"></label>
      ${dateField(day,'list')}
    </div>
    <div class="list-title"><h2>${translate('all')}</h2><span>${dateParts(day).weekday} · ${dateParts(day).date}</span></div>
    <div class="cards">${cards}</div>
    <section class="panel blank" id="no-match" hidden><h2>${translate('none')}</h2>${btn('clear',translate('showAll'),'outline')}</section>
    </div>`;
}
function filterDoctors() {
  const cards=[...document.querySelectorAll('[data-search]')];
  cards.forEach(c=>c.hidden=!c.dataset.search.toLowerCase().includes(query.trim().toLowerCase()));
  $('#no-match').hidden=cards.some(c=>!c.hidden);
}
const fields=(desk=false)=>`<label>${translate('patient')}<input name="name" required minlength="2" maxlength="50" autocomplete="off" placeholder="${translate('fullName')}"></label>
  <label>${translate('phone')}${desk?' (ঐচ্ছিক)':''}<input name="phone" type="tel" inputmode="tel" maxlength="14" ${desk?'':'required'} placeholder="${translate('example')}"></label>
  <small>${translate('fictional')}</small>
  <div class="error" role="alert"></div>`;
async function booking(key) {
  const slots=await get('availability'), s=slots.find(slot=>slot.key===key);
  if(!s) return directory();
  updateDates(slots);
  day=s.date;
  const d=s.doctor;
  const alternatives=slots.filter(x=>x.doctor.id===d.id && x.remaining && x.key!==key);
  const other=alternatives.find(x=>x.date>day)||alternatives[0];
  const name=`<div class="panel booking-summary">${identity(d)}
    ${visitDetails(d)}
    <p class="place">${icon('pin')}${translate('clinic')} · ${translate('room')} ${number(d.room)}</p>
    ${delayNote(s)}</div>`;
  if(!s.remaining) return `<div class="narrow">${back('home',translate('all'))}${name}
    ${dateField(day,'book')}
    <section class="panel blank"><h1>${translate('full')}</h1><p>${translate('unavailable',{date:dayName(day)})}</p>
    ${other?link('book/'+other.key,dayName(other.date)+' · '+translate('left',{n:number(other.remaining)})):''}
    ${link('home',translate('differentDoctor'),'outline')}</section></div>`;
  return `<div class="narrow">${back('home',translate('all'))}
    <h1>${translate('book')}</h1>
    ${name}
    <form class="panel form" id="booking" data-key="${key}" novalidate>
      <div class="date-line">${dateField(day,'book')}<span>${translate('next')} <b>${number(s.next)}</b></span></div>
      <fieldset><legend>${translate('who')}</legend>
        <div class="options"><label><input type="radio" name="who" value="self" checked>${translate('self')}</label>
        <label><input type="radio" name="who" value="family">${translate('family')}</label></div>
      </fieldset>
      <small id="family-tip" hidden>${translate('tip')}</small>
      ${fields()}
      <button class="btn primary" type="submit">${translate('submit')}</button>
    </form></div>`;
}
async function myBookings() {
  const ids=load(ticketKey,[]);
  const data=await Promise.all(ids.map(id=>get('tickets/'+id).catch(e=>{if(e.code!==404) throw e;})));
  const tickets=data.filter(Boolean);
  return `<div class="narrow"><h1>${translate('mine')}</h1><p>${translate('onDevice')}</p>
  ${tickets.map(t=>`<a class="panel mine" href="#ticket/${t.id}"><div><div class="row"><h2>${html(t.name)}</h2>${badge(t.status)}</div>
  <p>${doctorText(t.doctor).name} · ${dayName(t.date)}</p>${delayNoteForTicket(t)}</div><strong>${number(t.no)}</strong></a>`).join('')||
    `<div class="panel blank">${icon('ticket')}<h2>${translate('empty')}</h2></div>`}
  ${link('home',translate('new'),'outline','plus')}</div>`;
}
const delayNoteForTicket=t=>Queue.active(t)?delayNote(t):'';
async function ticketView(id) {
  const t=await get('tickets/'+id), d=t.doctor;
  const active=Queue.active(t);
  const cancelled=t.status==='cancelled';
  const heading=patientCopy['title_'+t.status]?translate('title_'+t.status):translate('ticket');
  return `<div class="narrow">${back('mine',translate('mine'))}
    <div class="row"><h1>${heading}</h1>${btn('refresh',translate('refresh'),'plain compact','refresh')}</div>
    ${delayNoteForTicket(t)}
    <section class="pass ${cancelled?'void':''}">
    <div class="patient"><div><span>${dayName(t.date)}</span><h2>${html(t.name)}</h2></div><div>${translate('serial')}<strong>${number(t.no)}</strong></div></div>
    ${active?`<div class="progress"><span>${translate('current')} <b>${t.current?number(t.current):'—'}</b></span><span>${translate('ahead')} <b>${translate('count',{n:number(t.ahead)})}</b></span></div>`:''}
    </section>
    <div class="panel visit">
    ${active?`<div class="estimate"><span>${icon('clock')}${translate('estimate')}</span><h2>${timeRange(t.eta)}</h2>
    <p>${t.status==='arrived'?translate('mayChange'):translate('arriveBy',{time:clock(t.eta-15)})}</p></div>`:''}
    <b>${doctorText(d).name}</b><p>${translate('clinic')} · ${translate('room')} ${number(d.room)}</p>
    </div>
    ${t.status==='booked'?`<p>${translate('willYouCome')}</p>${btn('status:'+id+':confirmed',translate('yes'),'primary wide','check')}`:alertBox(translate('msg_'+t.status),cancelled||t.status==='missed'?'warn':'good')}
    ${['booked','confirmed','missed'].includes(t.status)?btn('cancel:'+id,translate('cancel'),'plain danger wide'):''}
    ${cancelled||t.status==='done'?link('home',translate('new'),'primary wide'):''}
    ${active?`<small class="note">${translate('automatic')}</small>`:''}</div>`;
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
  const [slots,doctors]=await Promise.all([get('availability'),get('doctors')]);
  updateDates(slots);
  if(!dates.includes(deskDate)) deskDate=dates[0];
  deskKey=Queue.sessionKey(deskDoctor,deskDate);
  const s=await get('sessions/'+deskKey);
  const live=s.rows.find(t=>t.status==='serving');
  const filters={active:'অপেক্ষায়',booked:'সাড়া বাকি',missed:'ডাক মিস',all:'সব'};
  const visible=s.rows.filter(t=>deskFilter==='active'?Queue.active(t):deskFilter==='all'||t.status===deskFilter);
  const count=status=>s.rows.filter(t=>t.status===status).length;
  return `<div class="wrap">
    <div class="row desk-title"><div><div class="place">${icon('pin')}${translate('clinic')}</div><h1>সিরিয়াল ব্যবস্থাপনা</h1></div>
    ${s.remaining?btn('walk','নতুন রোগী যোগ করুন','primary','plus'):alertBox('সব সিরিয়াল শেষ')}</div>
    <div class="row desk-controls"><select aria-label="ডাক্তার" id="choose-doc">${doctors.map(d=>`<option value="${d.id}" ${d.id===deskDoctor?'selected':''}>${d.name}</option>`).join('')}</select>
    ${dateField(deskDate,'desk')}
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
    <div class="row"><h2>রোগীর তালিকা</h2>${btn('refresh',translate('refresh'),'plain compact','refresh')}</div>
    <div class="filters">${Object.entries(filters).map(([v,label])=>`<button aria-pressed="${deskFilter===v}" data-do="filter:${v}">${label}${v==='booked'?' ('+bn(count(v))+')':''}</button>`).join('')}</div>
    <table><thead><tr><th>সিরিয়াল</th><th>রোগীর নাম</th><th>অবস্থা</th><th>করণীয়</th></tr></thead>
    <tbody>${visible.map(t=>`<tr><td><strong>${number(t.no)}</strong></td><td>${html(t.name)}
      <small>${t.phone?bn(html(t.phone)):'নম্বর নেই'}${t.who==='desk'?' · সরাসরি':t.who==='family'?' · পরিবার':''}</small></td>
      <td>${badge(t.status)}</td><td><div class="actions">${rowActions(t,!!live)}</div></td></tr>`).join('')}</tbody></table>
    ${visible.length?'':'<p class="blank">এই তালিকায় কোনো রোগী নেই।</p>'}</section>
    <p class="note">সাড়া বাকি থাকলে ফোন করে জেনে নিন। নিশ্চিত না করলে সিরিয়াল নিজে থেকে বাতিল হবে না।</p>
    </div>`;
}
function showDialog(title,body) {
  modal.innerHTML=`<div class="row"><h2 id="dialog-title">${title}</h2><button class="plain" aria-label="${translate('close')}" data-do="close">${icon('close')}</button></div>${body}`;
  modal.showModal();
}
function closeDialog(){ if(modal.open) modal.close(); }
const route=()=>location.hash.slice(1).split('/');
function errorText(message) {
  if(!message) return translate('offline');
  return english()?(englishErrors[message]||translate('failed')):message;
}
function showError(element,message) {
  element.dataset.message=message;
  element.textContent=errorText(message);
}
function report(e) {
  const message=e.code?e.message:'';
  const error=$(modal.open?'dialog .error':'#booking .error');
  if(error) {showError(error,message);error.scrollIntoView({block:'nearest'});}
  else notify(errorText(message));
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
    if(!quiet && document.activeElement?.dataset.do==='refresh') notify(translate('updated'));
    if(quiet && view===lastRendered) return;
    const focused=document.activeElement;
    const focusedAction=focused?.dataset.do;
    replaceView(view);
    lastRendered=view;
    if($('#search')) filterDoctors();
    if(quiet && focusedAction) [...content.querySelectorAll('[data-do]')].find(b=>b.dataset.do===focusedAction)?.focus({preventScroll:true});
  } catch(e) {
    if(current!==renderId) return;
    if(quiet) return report(e);
    lastRendered='';
    content.innerHTML=`<div class="narrow panel blank"><h1>${e.code===404?translate('missing'):translate('failed')}</h1>${btn('refresh',translate('retry'))}${deskPage()?'':link('home',translate('all'),'outline')}</div>`;
  }
}
async function handle(action) {
  const [kind,id,status]=action.split(':');
  if(kind==='language') return changeLanguage(id);
  if(kind==='close') return closeDialog();
  if(kind==='calendar') return openDates(id);
  if(kind==='pick') return pickDate(id,status);
  if(kind==='filter') deskFilter=id;
  if(kind==='clear') query='';
  if(kind==='reset') return showDialog(translate('resetTitle'),`<p>${translate('erase')}</p>${btn('close',translate('back'),'outline wide')}${btn('erase',translate('yesReset'),'danger plain wide')}`);
  if(kind==='erase') {
    await api('POST','reset',{});
    save(ticketKey,[]); day=''; query=''; deskDate='';deskDoctor='n';deskKey='';deskFilter='active';
    closeDialog();
    if(!deskPage() && location.hash!==home) {location.hash=home;return;}
  }
  if(kind==='walk') return showDialog('সরাসরি আসা রোগী',`<form id="walk" class="form" data-key="${deskKey}" novalidate>
    <p>${dayName(deskDate)} · ${html($('#choose-doc').selectedOptions[0].text)}</p>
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
    return showDialog(translate('cancelTitle'),`<p>${html(t.name)} · ${translate('serial')} ${number(t.no)}<br>${doctorText(t.doctor).name} · ${dayName(t.date)}</p>
    <p>${translate('release')}</p>${btn('close',translate('keep'),'outline wide')}${btn('status:'+id+':cancelled',translate('yesCancel'),'destructive wide')}`);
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
  // The dialog remembers the trigger for keyboard focus on close.
  if(button.dataset.do.startsWith('calendar:')) {
    try {await handle(button.dataset.do);} catch(error) {report(error);}
    return;
  }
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
  if(e.target.id==='choose-doc') {deskDoctor=e.target.value;deskFilter='active';render();}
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
      deskDoctor=key[0];deskDate=ticket.date;
      location.hash='ticket/'+ticket.id;
    }
  } catch(error){
    if(error.code===404 || (error.code===409 && error.message.includes('সব সিরিয়াল শেষ'))) {await render();notify(errorText(error.message));}
    else report(error);
  } finally {button.disabled=false;}
});
window.addEventListener('hashchange',async()=>{

  await render();window.scrollTo(0,0);content.focus({preventScroll:true});
});
function refreshLive(){
  if(document.hidden || modal.open || document.activeElement.tagName==='SELECT') return;
  const midnight=dates[0]!==Queue.today();
  if(midnight) dates=Queue.week();
  if(['ticket','mine','desk'].includes(route()[0])) render(true);
  else if(midnight && ($('#search') || ['book','full'].includes(route()[0]))) render();
}
setInterval(refreshLive,10000);
window.addEventListener('storage',refreshLive);
window.addEventListener('focus',refreshLive);
render();
