const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '..', 'web', name), 'utf8');

// Load the same four browser scripts with a tiny stand-in for the page.
// This checks the rendered HTML. The real browser exercise is in START-HERE.md.
function screen() {
  const nodes = {'#top':{}, '#content':{}, '#dialog':{}, '.skip':{}, 'footer span':{}, 'footer button':{}, '#notice':{}};
  const storage = new Map();
  const context = vm.createContext({
    document:{documentElement:{dataset:{api:'local'}},querySelector:key=>nodes[key],addEventListener(){}},
    location:{hash:'#home'},window:{addEventListener(){}},setInterval(){},navigator:{},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
  });
  const scripts = Array.from(source('index.html').matchAll(/<script defer src="([^"]+)"/g),m=>source(m[1]));
  const run = code => vm.runInContext(code,context);
  const ready = run(scripts.join('\n'));
  return {nodes,run,ready,context,storage};
}

test('Switching languages keeps the patient portal separate and the desk reachable', async()=>{
  const {nodes,run,ready,context,storage}=screen();
  await ready;
  const header=()=>nodes['#top'].innerHTML;
  const body=()=>nodes['#content'].innerHTML;
  assert.match(header(),/language:bn" aria-pressed="true"/);
  assert.doesNotMatch(header(),/#desk|সহকারী/);
  assert.match(body(),/ডাক্তারের সিরিয়াল নিন/);
  await run("changeLanguage('en')");
  assert.equal(context.document.documentElement.lang,'en');
  assert.equal(JSON.parse(storage.get('pala-language')),'en');
  assert.match(header(),/language:en" aria-pressed="true"/);
  assert.doesNotMatch(header(),/#desk|সহকারী/);
  assert.match(body(),/Dr. Nusrat Jahan/);
  assert.match(body(),/Fully booked/);
  assert.match(await run("booking('s0')"),/Tomorrow, 19 Dec · 10 left/);
  assert.equal(run("errorText('রোগীর পুরো নাম লিখুন।')"),'Enter the patient’s full name.');
  context.location.hash='#desk';
  await run('render()');
  assert.match(header(),/সহকারী প্যানেল/);
  assert.match(body(),/সিরিয়াল ব্যবস্থাপনা/);
  assert.doesNotMatch(header(),/language:en|#mine/);
  assert.equal(context.document.documentElement.lang,'bn');
  context.location.hash='#home';
  await run('render()');
  assert.equal(context.document.documentElement.lang,'en');
});
test('The two languages share one booking, delay and cancellation', async()=>{
  const {run,ready}=screen();
  await ready;
  await run("api('POST','bookings/n0',{who:'family', name:'Demo Maya', phone:'০১৭০০০০০০০০'})");
  const view=()=>run("ticketView('n0-11')");
  assert.match(await view(),/সিরিয়াল<strong>১১/);
  await run("changeLanguage('en')");
  assert.match(await view(),/Serial<strong>11/);
  assert.match(await view(),/5:10 pm – 5:25 pm/);
  await run("api('PATCH','sessions/n0',{delay:30})");
  assert.match(await view(),/5:40 pm – 5:55 pm/);
  assert.match(await view(),/Demo Maya/);
  await run("api('PATCH','tickets/n0-11',{status:'cancelled'})");
  assert.match(await view(),/Booking cancelled/);
  await run("changeLanguage('bn')");
  assert.match(await view(),/সিরিয়াল বাতিল হয়েছে/);
});
