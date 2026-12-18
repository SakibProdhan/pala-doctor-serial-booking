// A small layout vocabulary. Both SVG exports and native Figma layers use these plans.
const ink='#132f3a',muted='#4d656e',teal='#006958',mint='#def4eb',line='#d9e5e5',paper='#ffffff',bg='#f5f9f9',red='#ad332e',amber='#894000',cream='#fff0d7';
const plans={}, components={
  Primary:[318,52,teal,paper,'সিরিয়াল নিন'],Secondary:[318,52,paper,teal,'অন্য দিন দেখুন'],
  Danger:[318,52,red,paper,'বাতিল করুন'],Field:[318,52,paper,ink,'রোগীর নাম'],
  Delay:[318,52,cream,amber,'ডাক্তার ৩০ মিনিট দেরি করছেন'],
  Confirmed:[318,52,mint,teal,'আপনি আসবেন বলে জানিয়েছেন'],
  Waiting:[110,38,cream,amber,'সাড়া বাকি'],Arrived:[110,38,mint,teal,'উপস্থিত'],
  Coming:[110,38,'#e6f0ff','#2a548f','আসবেন'],Cancelled:[110,38,'#feeae7',red,'বাতিল']
};
let page;
function screen(id,name,x,y,w=390,h=844){
  page=plans[id]={id,name,x,y,w,h,layers:[]};
}
function box(x,y,w,h,color=paper,r=14,stroke=line,name='Surface'){
  page.layers.push({kind:'box',x,y,w,h,color,r,stroke,name});
}
function txt(label,x,y,size=17,color=ink,bold=false,align='left'){
  page.layers.push({kind:'text',x,y,label,size,color,bold,align});
}
function graphic(svg,x,y,w,h,name){
  page.layers.push({kind:'svg',x,y,w,h,svg:svg.replace(/class="[^"]*"/g,'').replace(/aria-hidden="true"/g,''),name});
}
function hit(dest,x,y,w,h){
  page.layers.push({kind:'hit',dest,x,y,w,h});
}
function ui(style,label,x,y,w,dest){
  const c=components[style];
  page.layers.push({kind:'instance',style,label,x,y,w:w||c[0],h:c[1]});
  if(dest) hit(dest,x,y,w||c[0],c[1]);
}
function symbol(id,x,y,size=20,color=teal){
  graphic(icon(id).replace('currentColor',color),x,y,size,size,id);
}
function logoAt(x,y){
  graphic(logo,x,y,36,36,'Pala mark');
  txt('পালা',x+46,y+2,25,teal,true);
  hit('home',x,y,110,42);
}
function mobile(id,name,col,row=0){
  screen(id,name,col*464,900+row*954);
  box(0,0,390,72,paper,0,null,'Header');
  logoAt(20,18);
  symbol('desk',258,25);
  txt('সহকারী প্যানেল',286,24,15,teal,true);
  hit('desk',250,10,130,52);
}
function intro(title,back='home',caption='ডাক্তারদের তালিকা'){
  symbol('back',17,92);
  txt(caption,44,90,16,teal,true);
  hit(back,16,76,210,44);
  txt(title,20,133,26,ink,true);
}
function card(id,y,name,specialty,degree,cost,when,left,dest) {
  box(18,y,354,194);
  graphic(avatar(id),34,y+16,68,68,'Doctor portrait');
  txt(name,116,y+14,20,ink,true);
  txt(specialty,116,y+43,16,teal,true);
  txt(degree,116,y+66,14,muted);
  box(34,y+96,322,1,line,0,null);
  symbol('clock',34,y+107);
  txt(when,62,y+106,16);txt('ফি  ৳'+cost,353,y+106,16,ink,true,'right');
  txt(left,34,y+148,16,dest==='full'?amber:teal,true);
  ui(dest==='full'?'Secondary':'Primary',dest==='full'?'অন্য দিন দেখুন':'সিরিয়াল নিন',208,y+134,148,dest);
}
mobile('home','P01 · Choose a doctor',0);
box(18,88,354,148,mint,18,null);graphic(scene,216,174,156,62,'Chamber illustration');
symbol('pin',34,105,18);txt('শাপলা ক্লিনিক, কুষ্টিয়া',60,103,15,teal,true);
txt('ডাক্তারের সিরিয়াল নিন',34,137,26,ink,true);
txt('নিজের বা পরিবারের জন্য',34,179,15,muted);txt('ঘরে বসেই বুক করুন।',34,201,15,muted);
box(18,252,354,52);symbol('search',34,267);txt('ডাক্তারের নাম বা বিভাগ খুঁজুন',66,267,16,muted);
txt('আজ, ১৮ ডিসেম্বর',20,329,18,ink,true);
symbol('ticket',234,329);txt('আমার সিরিয়াল',262,328,16,teal,true);hit('list',226,312,148,46);
card('n',368,'ডা. নুসরাত জাহান','মেডিসিন বিশেষজ্ঞ','এমবিবিএস, এফসিপিএস','৬০০','বিকেল ৪:০০ থেকে','৬টি সিরিয়াল বাকি','self');
card('s',580,'ডা. সাদিয়া হক','স্ত্রী ও প্রসূতি বিশেষজ্ঞ','এমবিবিএস, এফসিপিএস','৭০০','সন্ধ্যা ৬:০০ থেকে','সব সিরিয়াল শেষ','full');
function bookingScreen(family){
  mobile(family?'family':'self',family?'P03 · Book for a parent':'P02 · Choose the patient',family?2:1);
  intro('সিরিয়াল নিন');
  box(18,184,354,142);
  graphic(avatar('n'),34,200,62,62,'Doctor portrait');
  txt('ডা. নুসরাত জাহান',110,201,20,ink,true);
  txt('মেডিসিন বিশেষজ্ঞ  ·  ৳৬০০',110,232,16,teal);
  txt('আজ, ১৮ ডিসেম্বর',34,283,16,muted);
  txt('পরবর্তী সিরিয়াল  ১১',354,282,16,teal,true,'right');
  box(18,342,354,456);
  txt('কার জন্য সিরিয়াল?',36,364,17,ink,true);
  for(const i of [0,1]){
    const x=36+164*i, chosen=family===Boolean(i);
    box(x,402,154,50,chosen?mint:paper,12,chosen?teal:line);
    if(chosen) symbol('check',x+12,417);
    txt(i?'অন্যের জন্য':'নিজের জন্য',x+77+(chosen?10:0),416,16,chosen?teal:ink,true,'center');
    hit(i?'family':'self',x,402,154,50);
  }
  txt(family?'রোগীর নাম ও আপনার মোবাইল নম্বর দিন।':'আপনার নাম ও মোবাইল নম্বর দিন।',36,466,15,muted);
  txt('রোগীর নাম',36,508,16,ink,true);
  ui('Field',family?'মায়া বেগম':'আরিফ হাসান',36,536);
  txt('যোগাযোগের মোবাইল নম্বর',36,609,16,ink,true);
  ui('Field','০১৭০০০০০০০০',36,637);
  ui('Primary','সিরিয়াল নিশ্চিত করুন',36,721,318,family?'ticket':'own');
}
bookingScreen(false);bookingScreen(true);
function pass(id,name,col,row,mode) {
  const late=mode==='late', yes=mode==='yes'||late, own=mode==='own'||mode==='ownYes';
  mobile(id,name,col,row);intro(yes||mode==='ownYes'?'আপনার সিরিয়াল':'সিরিয়াল নেওয়া হয়েছে','list','আমার সিরিয়াল');
  if(late) ui('Delay','ডাক্তার ৩০ মিনিট দেরি করছেন',18,180,354);
  const y=late?246:184;
  box(18,y,354,170,teal,18,null);
  txt('আজ, ১৮ ডিসেম্বর',38,y+24,16,paper);
  txt(own?'আরিফ হাসান':'মায়া বেগম',38,y+54,23,paper,true);
  txt('সিরিয়াল',308,y+15,15,paper,false,'center');
  txt('১১',308,y+36,46,paper,true,'center');
  for(let i=0;i<28;i++) box(31+i*12,y+104,7,1,mint,0,null);
  txt('এখন দেখছেন  ৬',38,y+126,17,paper,true);
  txt('আগে আছেন  ৪ জন',352,y+126,17,paper,true,'right');
  box(18,y+186,354,184);
  symbol('clock',36,y+204);txt('সম্ভাব্য সময়',64,y+203,16,teal,true);
  txt(late?'বিকেল ৫:৪০ – ৫:৫৫':'বিকেল ৫:১০ – ৫:২৫',36,y+234,24,teal,true);
  txt(late?'বিকেল ৫:২৫ এর মধ্যে পৌঁছানোর চেষ্টা করুন।':'বিকেল ৪:৫৫ এর মধ্যে পৌঁছানোর চেষ্টা করুন।',36,y+272,15,muted);
  txt('ডা. নুসরাত জাহান',36,y+306,17,ink,true);
  txt('শাপলা ক্লিনিক, কুষ্টিয়া · কক্ষ ২০১',36,y+334,15,muted);
  if(yes||mode==='ownYes') ui('Confirmed','আপনি আসবেন বলে জানিয়েছেন',18,y+390,354);
  else ui('Primary','হ্যাঁ, আসব',18,y+390,354,own?'ownYes':'confirmed');
  ui('Secondary','সিরিয়াল বাতিল করুন',18,y+456,354,own?'cancelOwn':'cancel');
  if(id==='confirmed') {txt('দেরির আপডেট দেখুন',195,740,16,teal,true,'center');hit('late',40,730,310,48);}
}
pass('ticket','P04 · Family ticket',3,0,'no');
pass('confirmed','P05 · Attendance confirmed',4,0,'yes');
pass('late','P06 · Doctor delayed',5,0,'late');
mobile('list','P07 · Saved tickets',0,1);
txt('আমার সিরিয়াল',20,106,26,ink,true);txt('এই ডিভাইস থেকে নেওয়া সিরিয়াল',20,150,16,muted);
box(18,201,354,162);txt('মায়া বেগম',36,222,22,ink,true);
txt('ডা. নুসরাত জাহান',36,260,17);txt('আজ, ১৮ ডিসেম্বর',36,295,16,muted);
txt('১১',339,246,40,teal,true,'right');hit('ticket',18,201,354,162);
ui('Secondary','নতুন সিরিয়াল নিন',18,389,354,'home');
mobile('full','P08 · No serials left',1,1);intro('সব সিরিয়াল শেষ');
box(18,192,354,298);
graphic(avatar('s'),36,214,68,68,'Doctor portrait');txt('ডা. সাদিয়া হক',118,216,20,ink,true);
txt('স্ত্রী ও প্রসূতি বিশেষজ্ঞ',118,251,16,teal);
txt('আজ, ১৮ ডিসেম্বর আর কোনো সিরিয়াল নেই।',36,302,16,amber);
ui('Primary','আগামীকাল দেখুন',36,350,318,'tomorrow');ui('Secondary','অন্য ডাক্তার দেখুন',36,416,318,'home');
mobile('tomorrow','P09 · Next available session',2,1);intro('আগামীকাল, ১৯ ডিসেম্বর');
card('s',204,'ডা. সাদিয়া হক','স্ত্রী ও প্রসূতি বিশেষজ্ঞ','এমবিবিএস, এফসিপিএস','৭০০','সন্ধ্যা ৬:০০ থেকে','১০টি সিরিয়াল বাকি','tomorrowForm');
for(const own of [false,true]) {
  mobile(own?'cancelOwn':'cancel',own?'P14 · Release personal ticket':'P10 · Release family ticket',own?2:3,own?2:1);
  intro('সিরিয়াল বাতিল করবেন?',own?'ownYes':'confirmed','সিরিয়ালে ফিরুন');
  box(18,193,354,314);
  txt((own?'আরিফ হাসান':'মায়া বেগম')+' · সিরিয়াল ১১',36,219,20,ink,true);
  txt('ডা. নুসরাত জাহান · আজ, ১৮ ডিসেম্বর',36,258,16,muted);
  txt('জায়গাটি অন্য কেউ নিতে পারবেন।',36,304,16,amber);
  ui('Secondary','সিরিয়াল রাখুন',36,358,318,own?'ownYes':'confirmed');
  ui('Danger','হ্যাঁ, বাতিল করুন',36,426,318,'cancelled');
}
mobile('cancelled','P11 · Booking cancelled',4,1);intro('সিরিয়াল বাতিল হয়েছে','home','ডাক্তারদের তালিকা');
box(18,196,354,186);ui('Cancelled','বাতিল',36,218);
txt('সিরিয়াল ১১ আর কার্যকর নেই।',36,278,20,ink,true);
txt('প্রয়োজনে আবার সিরিয়াল নিতে পারবেন।',36,324,16,muted);
ui('Primary','নতুন সিরিয়াল নিন',18,410,354,'home');
pass('own','P12 · Personal ticket',0,2,'own');pass('ownYes','P13 · Personal confirmation',1,2,'ownYes');
mobile('tomorrowForm','P15 · Tomorrow booking',3,2);intro('সিরিয়াল নিন','tomorrow','আগের ধাপ');
box(18,182,354,480);txt('ডা. সাদিয়া হক',36,212,21,ink,true);txt('১৯ ডিসেম্বর · সন্ধ্যা ৬:০০ থেকে',36,250,17,teal);
txt('রোগীর নাম',36,314,16,ink,true);ui('Field','মায়া বেগম',36,350);
txt('যোগাযোগের মোবাইল নম্বর',36,430,16,ink,true);ui('Field','০১৭০০০০০০০০',36,464);
ui('Primary','সিরিয়াল নিশ্চিত করুন',36,568,318,'tomorrowPass');
mobile('tomorrowPass','P16 · Tomorrow ticket',4,2);intro('সিরিয়াল নেওয়া হয়েছে');
box(18,196,354,160,teal,16,null);txt('মায়া বেগম',36,228,22,paper,true);txt('ডা. সাদিয়া হক',36,268,17,paper);
txt('সিরিয়াল',310,220,16,paper,false,'center');txt('১',310,252,44,paper,true,'center');
txt('১৯ ডিসেম্বর · সন্ধ্যা ৬:০০ – ৬:১৫',20,390,21,teal,true);
ui('Secondary','ডাক্তারদের তালিকা',18,456,354,'home');

function desk(id,name,col,row,mode) {
  const added=mode==='added', delayed=mode==='late', done=mode==='done', called=mode==='called';
  screen(id,name,col*1112,3800+row*900,1024,820);
  box(0,0,1024,76,paper,0,null);logoAt(36,20);
  txt('শাপলা ক্লিনিক, কুষ্টিয়া',514,28,17,muted,true,'center');
  symbol('ticket',810,28);txt('রোগীর সিরিয়াল',840,26,17,teal,true);
  hit(delayed?'late':'confirmed',801,16,190,48);
  txt('সিরিয়াল ব্যবস্থাপনা',36,104,29,ink,true);
  ui('Primary','নতুন রোগী যোগ করুন',760,98,228,'walk');
  ui('Field','ডা. নুসরাত জাহান',36,176,300);
  txt('আজ, ১৮ ডিসেম্বর',368,190,18,muted,true);
  ui('Secondary',delayed?'৩০ মিনিট দেরি':'দেরি জানাবেন',790,176,198,'delay');
  box(36,254,394,118,teal,16,null);
  txt('এখন দেখছেন',56,272,16,paper);
  txt(done?'—':called?'৭    রফিকুল ইসলাম':'৬    নাজমা বেগম',56,312,22,paper,true);
  if(!done)ui('Secondary',called?'তালিকা দেখুন':'দেখা শেষ',284,286,128,called?'desk':'done');
  const stats=[['অপেক্ষায়',added?'৬':called?'৪':'৫'],['উপস্থিত',added?'২':called?'০':'১'],['সিরিয়াল বাকি',added?'৪':'৫']];
  stats.forEach(([label,n],i)=>{
    const x=446+i*186;box(x,254,170,118);txt(label,x+18,275,16,muted);txt(n,x+18,308,32,ink,true);
  });
  box(36,395,952,390);
  txt('রোগীর তালিকা',56,413,21,ink,true);
  if(delayed) {txt('ডাক্তার ৩০ মিনিট দেরি করছেন',966,415,17,amber,true,'right');hit('late',622,402,350,46);}
  else {txt('আজকের তালিকা',964,415,16,teal,true,'right');hit('desk',786,403,192,44);}
  box(37,460,950,44,bg,0,null);
  ['সিরিয়াল','রোগীর নাম','অবস্থা','করণীয়'].forEach((s,i)=>txt(s,[58,170,494,746][i],474,15,muted,true));
  const rows=[['৭','রফিকুল ইসলাম','Arrived','উপস্থিত'],['৮','সালমা খাতুন','Coming','আসবেন'],['৯','জসিম উদ্দিন','Waiting','সাড়া বাকি'],['১০','রোকেয়া বেগম','Coming','আসবেন'],['১১','মায়া বেগম · পরিবার','Coming','আসবেন']];
  if(added)rows.push(['১২','জয় দাস · সরাসরি','Arrived','উপস্থিত']);
  if(called)rows.shift();
  rows.forEach(([n,patient,style,label],i)=>{
    const y=505+i*(added?46:55);
    txt(n,64,y+12,18,ink,true);txt(patient,170,y+12,17,ink,true);
    ui(style,label,494,y+4);
    txt(done&&i===0?'ডাকুন':style==='Arrived'?'ডাক মিস':'উপস্থিত',746,y+12,16,teal,true);
    txt('বাতিল',894,y+12,16,red,true);
    if(done&&i===0)hit('called',718,y,120,44);
    if(n==='১১')hit('deskCancel',866,y,102,44);
    box(56,y+(added?45:54),908,1,line,0,null);
  });
  if(mode==='delay'||mode==='walk'||mode==='cancel'){
    box(0,0,1024,820,ink,0,null,'Scrim');page.layers[page.layers.length-1].opacity=.42;
    box(286,194,452,432);
    symbol('close',686,221);hit('desk',665,204,56,52);
    if(mode==='delay'){
      txt('ডাক্তার কতক্ষণ দেরি করবেন?',315,225,21,ink,true);
      txt('রোগী নতুন সম্ভাব্য সময় দেখতে পাবেন।',315,274,16,muted);
      ui('Primary','৩০ মিনিট',315,340,390,'delayed');
      ui('Secondary','দেরি নেই',315,414,390,'desk');
      ui('Secondary','ফিরে যান',315,488,390,'desk');
    } else if(mode==='walk'){
      txt('সরাসরি আসা রোগী',315,225,21,ink,true);
      txt('রোগীর নাম',315,302,16,ink,true);ui('Field','জয় দাস',315,336,390);
      txt('মোবাইল নম্বর (ঐচ্ছিক)',315,420,16,ink,true);ui('Field','নম্বর নেই',315,452,390);
      ui('Primary','তালিকায় যোগ করুন',315,538,390,'added');
    } else {
      txt('সিরিয়াল বাতিল করবেন?',315,225,21,ink,true);
      txt('মায়া বেগম · সিরিয়াল ১১',315,320,20,ink,true);
      txt('এই জায়গাটি অন্য কেউ নিতে পারবেন।',315,366,17,muted);
      ui('Secondary','সিরিয়াল রাখুন',315,430,390,'desk');
      ui('Danger','হ্যাঁ, বাতিল করুন',315,506,390,'cancelled');
    }
  }
}
desk('desk','A01 · Queue overview',0,0,'start');
desk('delay','A02 · Delay announcement',1,0,'delay');
desk('delayed','A03 · Updated queue',2,0,'late');
desk('walk','A04 · Walk-in form',0,1,'walk');
desk('added','A05 · Walk-in checked in',1,1,'added');
desk('deskCancel','A06 · Confirm release',2,1,'cancel');
desk('done','A07 · Ready for next patient',0,2,'done');
desk('called','A08 · Call serial seven',1,2,'called');

screen('flow','00 · Start here / User flows',0,0,1380,790);
logoAt(42,36);
txt('Doctor serial booking',46,111,34,ink,true);
txt('One chamber in Kushtia  /  Patient and assistant journeys',46,170,19,muted);
const routes=[
  ['Patient or caregiver',['Find doctor','Check availability','Self or family','Get ticket','Confirm attendance'],['home','home','family','ticket','confirmed']],
  ['Full session',['No serials left','Choose next day','Enter details','Book tomorrow'],['full','tomorrow','tomorrowForm','tomorrowPass']],
  ['Assistant',['Review queue','Set delay','Update estimate','View ticket','Release if needed'],['desk','delay','delayed','late','cancel']],
  ['In the chamber',['Add walk-in','Check in','Finish current visit','Call next arrival'],['walk','added','done','called']]
];
routes.forEach(([title,nodes,dests],i)=>{
  const y=240+i*128;
  txt(title,46,y,18,ink,true);
  nodes.forEach((s,j)=>{
    const x=46+260*j;
    box(x,y+37,218,60,j===0?teal:paper,12,j===0?null:line);
    txt(s,x+109,y+56,16,j===0?paper:teal,true,'center');hit(dests[j],x,y+37,218,60);
    if(j<nodes.length-1)graphic('<svg viewBox="0 0 34 16"><path d="M1 8h30m-7-6 7 6-7 6" fill="none" stroke="#60807a" stroke-width="2"/></svg>',x+222,y+59,34,16,'Next');
  });
});
ui('Secondary','Design system',1102,58,232,'kit');

screen('kit','01 · Foundations and reusable components',1460,0,1260,790);
txt('Design system',40,42,32,ink,true);txt('Noto Sans Bengali  /  Inter     •     Spacing  4   8   12   16   24   32',40,100,18,muted);
const swatches=[['Action',teal],['Ink',ink],['Muted',muted],['Mint',mint],['Warning',amber],['Danger',red]];
swatches.forEach(([name,color],i)=>{
  const x=40+198*i;box(x,164,180,70,color,12,null);txt(name,x,246,17,ink,true);txt(color,x,275,15,muted);
});
txt('Typography',40,342,19,ink,true);
txt('ডাক্তারের সিরিয়াল নিন',40,404,28,ink,true);
txt('মায়া বেগম  ·  ২০',40,470,20,ink,true);
txt('আগে আছেন ৪ জন  ·  ১৭',40,518,17,muted);
txt('সিরিয়াল  ·  ৪৬',40,571,46,teal,true);
txt('Controls  /  52 px',484,342,19,ink,true);
txt('Status  /  label + colour',880,342,19,ink,true);
Object.keys(components).forEach((style,i)=>{
  const c=components[style], x=i<6?484:880,y=393+(i<6?i:i-6)*63;
  page.layers.push({kind:'master',style,label:c[4],x,y,w:c[0],h:c[1]});
});
ui('Secondary','User flows',40,694,260,'flow');
