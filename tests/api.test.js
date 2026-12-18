const test=require('node:test');
const assert=require('node:assert/strict');
const {Readable}=require('node:stream');
const server=require('../server.js');
const Q=require('../web/queue.js');
const today=Q.today();
const n0=Q.sessionKey('n',today);
// Exercise the real request handler without opening a network port.
function request(method,url,body){
  return new Promise(resolve=>{
    const req=Readable.from(body?[Buffer.from(JSON.stringify(body))]:[]);
    Object.assign(req,{method,url});
    const res={statusCode:200,setHeader(){},end(data){resolve({status:res.statusCode,data:JSON.parse(data)});}};
    server.emit('request',req,res);
  });
}
test('An HTTP reservation, follow-up and cancellation change the same availability',async()=>{
  const doctors=await request('GET','/api/doctors');
  assert.equal(doctors.data.length,3);
  const seats=async()=>(await request('GET','/api/availability')).data.find(x=>x.key===n0).remaining;
  const before=await seats();
  const body={who:'family',name:'মায়া বেগম',phone:'০১৭০০০০০০০০'};
  const {data:t}=await request('POST','/api/bookings/'+n0,body);
  assert.equal(t.name,body.name);
  assert.equal(await seats(),before-1);
  const path='/api/tickets/'+t.id;
  assert.equal((await request('PATCH',path,{status:'confirmed'})).data.status,'confirmed');
  await request('PATCH','/api/sessions/'+n0,{delay:30});
  assert.equal((await request('GET',path)).data.eta,t.eta+30);
  await request('PATCH',path,{status:'cancelled'});
  assert.equal(await seats(),before);
  assert.equal((await request('PATCH',path,{status:'arrived'})).status,409);
});
