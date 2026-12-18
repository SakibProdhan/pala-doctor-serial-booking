const {test}=require('node:test');
const assert=require('node:assert/strict');
const Q=require('../web/queue.js');
const patient={name:'Demo Maya',phone:'01700000000',who:'family'};

test('The window starts at midnight in Bangladesh and crosses years and leap days',()=>{
  assert.equal(Q.today(new Date('2026-12-31T17:59:59Z')),'2026-12-31');
  assert.equal(Q.today(new Date('2026-12-31T18:00:00Z')),'2027-01-01');
  assert.deepEqual(Q.week('2026-12-29'),['2026-12-29','2026-12-30','2026-12-31',
    '2027-01-01','2027-01-02','2027-01-03','2027-01-04']);
  assert.equal(Q.week('2028-02-28')[1],'2028-02-29');
});
test('The API rejects yesterday and day eight, and accepts day seven',()=>{
  const first='2026-12-18',db=Q.seed(first);
  const slots=Q.request(db,'GET','/api/availability',{},first);
  assert.equal(slots.length,21);
  assert.deepEqual([...new Set(slots.map(s=>s.date))],Q.week(first));
  const book=key=>Q.request(db,'POST','/api/bookings/'+key,patient,first);
  for(const key of ['n20261217','n20261225','n20261340','n0']) assert.throws(()=>book(key),{code:404});
  assert.equal(book('n20261224').date,'2026-12-24');
});
test('Booking, delay and cancellation affect only the chosen date and doctor',()=>{
  const first='2026-12-18',db=Q.seed(first);
  const call=(method,path,data={})=>Q.request(db,method,'/api/'+path,data,first);
  const seats=key=>call('GET','sessions/'+key).remaining;
  const before=seats('n20261224'),otherDoctor=seats('r20261224'),today=seats('n20261218');
  const t=call('POST','bookings/n20261224',patient);
  assert.equal(seats('n20261224'),before-1);
  assert.equal(seats('n20261218'),today);
  assert.equal(seats('r20261224'),otherDoctor);
  assert.equal(call('GET','sessions/n20261224').rows.at(-1).id,t.id);
  assert.equal(t.eta,960+2*8);
  call('PATCH','sessions/n20261224',{delay:30});
  assert.equal(call('GET','tickets/'+t.id).eta,t.eta+30);
  assert.equal(call('GET','sessions/n20261218').delay,0);
  call('PATCH','tickets/'+t.id,{status:'cancelled'});
  assert.equal(seats('n20261224'),before);
});
test('At midnight a surviving reservation keeps its absolute date and serial',()=>{
  const first='2026-12-18',db=Q.seed(first);
  const booked=Q.request(db,'POST','/api/bookings/n20261219',patient,first);
  const result=Q.request(db,'GET','/api/tickets/'+booked.id,{},'2026-12-19');
  assert.equal(result.no,booked.no);
  assert.equal(result.name,booked.name);
  assert.equal(result.date,'2026-12-19');
  assert.equal(Object.keys(db).length,21);
  assert.ok(db.n20261225);
  assert.ok(!db.n20261218);
});
