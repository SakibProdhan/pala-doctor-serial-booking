const test=require('node:test');
const assert=require('node:assert/strict');
const Q=require('../web/queue.js');
const [today,tomorrow]=Q.week();
const n0=Q.sessionKey('n',today), r0=Q.sessionKey('r',today), s0=Q.sessionKey('s',today);
const n1=Q.sessionKey('n',tomorrow), r1=Q.sessionKey('r',tomorrow);
const input={name:'Demo Patient',phone:'০১৭০০০০০০০০',who:'family'};
const book=(db,key,body=input)=>Q.request(db,'POST','/api/bookings/'+key,body);
const change=(db,id,status)=>Q.request(db,'PATCH','/api/tickets/'+id,{status});
test('A caregiver can book for different patients. Duplicates fail.',()=>{
  const db=Q.seed();
  const t=book(db,n0);
  assert.deepEqual([t.no,t.ahead,t.phone],[11,4,'01700000000']);
  assert.throws(()=>book(db,n0),{code:409});
  assert.equal(book(db,n0,{...input,name:'Other'}).no,12);
  assert.throws(()=>book(db,n1,{...input,phone:'22'}),{code:400});
});
test('A full session can release a place without renumbering',()=>{
  const db=Q.seed();
  assert.throws(()=>book(db,s0),{code:409});
  change(db,s0+'-2','cancelled');
  assert.equal(book(db,s0).no,11);
  assert.throws(()=>change(db,s0+'-2','arrived'),{code:409});
  assert.throws(()=>book(db,s0,{...input,name:'Other'}),{code:409});
});
test('ETA responds to delays and missed turns, with recovery',()=>{
  const db=Q.seed(), t=book(db,n0);
  Q.request(db,'PATCH','/api/sessions/'+n0,{delay:30});
  change(db,n0+'-9','missed');
  const updated=change(db,t.id,'confirmed');
  assert.equal(updated.eta,t.eta+30-Q.visitMinutes);
  change(db,n0+'-9','arrived');
  assert.equal(change(db,t.id,'arrived').ahead,4);
  assert.throws(()=>change(db,t.id,'serving'),{code:409});
  change(db,n0+'-6','done');
  assert.equal(change(db,n0+'-7','serving').current,7);
});
test('A walk-in without a phone is checked in immediately',()=>{
  const db=Q.seed();
  assert.equal(book(db,r0,{name:'Walk In',who:'desk'}).status,'arrived');
  assert.equal(Q.request(db,'GET','/api/sessions/'+r1).rows.length,1);
});
