// Shared by the in-browser demo and the HTTP mock. All names are fictional.
const Queue = (() => {
  const doctors = [
    { id:'n', name:'ডা. নুসরাত জাহান', specialty:'মেডিসিন বিশেষজ্ঞ', search:'nusrat medicine', degree:'এমবিবিএস, এফসিপিএস', room:201, fee:600, start:960, cap:16 },
    { id:'r', name:'ডা. রাশেদ করিম', specialty:'শিশু বিশেষজ্ঞ', search:'rashed child baby', degree:'এমবিবিএস, এমডি', room:203, fee:500, start:1020, cap:14 },
    { id:'s', name:'ডা. সাদিয়া হক', specialty:'স্ত্রী ও প্রসূতি বিশেষজ্ঞ', search:'sadia gynae', degree:'এমবিবিএস, এফসিপিএস', room:205, fee:700, start:1080, cap:10 }
  ];
  const names = ['জাহিদ হাসান','রেণু বেগম','কামাল হোসেন','আসমা খাতুন','শাহিন আলী','নাজমা বেগম','রফিকুল ইসলাম','সালমা খাতুন','জসিম উদ্দিন','রোকেয়া বেগম'];
  const active = t => ['booked','confirmed','arrived'].includes(t.status);
  const toDigits = s => String(s).replace(/[০-৯]/g,c => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/[ -]/g,'');
  function seed() {
    const sessions = {};
    for (const day of [0,1]) {
      doctors.forEach((d,i) => {
        const key = d.id + day;
        const count = day ? [2,1,0][i] : [10,4,10][i];
        sessions[key] = { key, delay:0, rows:Array.from({length:count}, (_,index) => {
          const no = index+1;
          const status = key==='n0' && no<=6 ? (no===6?'serving':'done')
            : key==='n0' && no===7 ? 'arrived' : no%2 ? 'booked' : 'confirmed';
          return { id:key+'-'+no, no, name:names[(index+i*3)%names.length], phone:'0100000000'+index, status, who:'self' };
        }) };
      });
    }
    return sessions;
  }
  function summary(session) {
    const {key,rows,delay} = session;
    const doctor = doctors.find(d=>d.id===key[0]);
    const remaining = doctor.cap - rows.filter(t=>t.status!=='cancelled').length;
    const current = rows.find(t=>t.status==='serving');
    return { key, doctor, delay, remaining, current:current?.no || null, next:rows.length+1 };
  }
  // The scenario clock starts at 4:30 pm. Time advances with completed visits.
  const visitMinutes = 8;
  function ticket(session,t) {
    const info = summary(session);
    const ahead = session.rows.filter(r=>active(r) && r.no<t.no).length;
    const done = session.rows.filter(r=>r.status==='done').length;
    const start = info.key[1]==='1' ? info.doctor.start : Math.max(info.doctor.start,990);
    const elapsed = info.key==='n0' ? Math.max(0,done-5) : done;
    const eta = start + info.delay + (elapsed + ahead + Number(!!info.current))*visitMinutes;
    return { ...t, ...info, ahead, eta };
  }
  function fail(code,message) {
    throw Object.assign(new Error(message),{code});
  }
  function request(db,method,url,body={}) {
    const [scope,action,id] = url.split('/').filter(Boolean);
    if(scope!=='api') fail(404,'ঠিকানা পাওয়া যায়নি।');
    if(method==='GET' && action==='doctors') return doctors;
    if(method==='GET' && action==='availability') return Object.values(db).map(summary);
    if(method==='POST' && action==='reset') {
      Object.assign(db, seed());
      return true;
    }
    const key = action==='tickets' ? id?.split('-')[0] : id;
    if(!Object.hasOwn(db,key)) fail(404,'তালিকা পাওয়া যায়নি।');
    const session = db[key];
    const rows = session.rows;
    if(action==='sessions' && method==='GET') return {...summary(session), rows};
    if(action==='sessions' && method==='PATCH') {
      if(![0,15,30,60].includes(body.delay)) fail(400,'সঠিক সময় বেছে নিন।');
      session.delay=body.delay;
      return summary(session);
    }
    if(action==='bookings' && method==='POST') {
      const name=String(body.name||'').trim().replace(/\s+/g,' ');
      const phone=toDigits(body.phone||'');
      const who=body.who;
      if(!['desk','self','family'].includes(who) || name.length<2 || name.length>50)
        fail(400,'রোগীর পুরো নাম লিখুন।');
      if(!(who==='desk' && !phone) && !/^01[3-9]\d{8}$/.test(phone)) fail(400,'১১ সংখ্যার সঠিক মোবাইল নম্বর লিখুন।');
      if(phone && rows.some(r=>r.phone===phone && r.name.toLowerCase()===name.toLowerCase() && r.status!=='cancelled'))
        fail(409,'এই রোগীর সিরিয়াল আগেই নেওয়া হয়েছে।');
      const info = summary(session);
      if(info.remaining<=0) fail(409,'এই দিনের সব সিরিয়াল শেষ।');
      const t={ id:key+'-'+info.next, no:info.next, name, phone, who, status:who==='desk'?'arrived':'booked' };
      rows.push(t);
      return ticket(session,t);
    }
    if(action==='tickets') {
      const row=rows.find(r=>r.id===id);
      if(!row) fail(404,'সিরিয়াল খুঁজে পাওয়া যায়নি।');
      if(method==='GET') return ticket(session,row);
      if(method==='PATCH') {
        const allowed={
          booked:['confirmed','arrived','missed','cancelled'],
          confirmed:['arrived','missed','cancelled'], missed:['arrived','cancelled'],
          arrived:['serving','missed','cancelled'], serving:['done'], cancelled:[], done:[]
        };
        if(!allowed[row.status].includes(body.status)) fail(409,'অবস্থা বদলে গেছে। তালিকা আবার দেখুন।');
        if(body.status==='serving' && rows.some(t=>t.status==='serving')) fail(409,'আগের রোগী দেখা শেষ করুন।');
        row.status=body.status;
        return ticket(session,row);
      }
    }
    fail(404,'অনুরোধ পাওয়া যায়নি।');
  }
  return {seed,request,active,toDigits,visitMinutes};
})();
if(typeof module!=='undefined') module.exports=Queue;
