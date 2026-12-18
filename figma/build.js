// Rebuild the plugin and SVG backups from the same source, using only Node.
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const source=read('../web/art.js')+'\n'+read('screens.js');
const {plans,components}=vm.runInNewContext(source+'\n;({plans,components})');
const out=process.argv[2]||path.join(__dirname,'export');
fs.mkdirSync(path.join(out,'svg'),{recursive:true});
const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function text(s,x,y,size,color,bold,anchor){
  return `<text x="${x}" y="${y+size}" font-family="Noto Sans Bengali,Arial,sans-serif" font-size="${size}" font-weight="${bold?700:400}" fill="${color}" text-anchor="${anchor||'start'}">${safe(s)}</text>`;
}
function rect(x,y,w,h,r,fill,stroke,opacity=1){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke||'none'}" opacity="${opacity}"/>`;
}
let links=0;
function layer(a,p){
  const {x,y,w,h}=a;
  if(x<0 || y<0 || x+(w||0)>p.w || y+(h||0)>p.h) throw Error('Out of bounds in '+p.name+' '+JSON.stringify(a));
  if(a.kind==='box') return rect(x,y,w,h,a.r,a.color,a.stroke,a.opacity);
  if(a.kind==='text')return text(a.label,x,y,a.size,a.color,a.bold,{left:'start',right:'end',center:'middle'}[a.align]);
  if(a.kind==='svg'){
    // Use a group transform rather than nested SVG viewports in the backup files.
    const vb=a.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const g=a.svg.replace(/<svg /,'<g ').replace('</svg>','</g>').replace(/ (width|height|viewBox|xmlns)="[^"]*"/g,(v,i,offset)=>offset<a.svg.indexOf('>')? '':v);
    return `<g transform="translate(${x},${y}) scale(${w/Number(vb[1])},${h/Number(vb[2])})">${g}</g>`;
  }
  if(a.kind==='hit'){
    if(!plans[a.dest])throw Error('Missing link '+a.dest);
    if(a.dest!==p.id) links++;
    return '';
  }
  const c=components[a.style], field=a.style==='Field';
  const size=h===38?15:16;
  return rect(x,y,w,h,11,c[2],c[2]==='#ffffff'?'#a1bfbb':null)+text(a.label,x+(field?14:w/2),y+(h-size)/2-2,size,c[3],!field,field?'start':'middle');
}
for(const p of Object.values(plans)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><title>${safe(p.name)}</title><rect width="100%" height="100%" fill="#f5f9f9"/>${p.layers.map(a=>layer(a,p)).join('\n')}</svg>`;
  fs.writeFileSync(path.join(out,'svg',p.name.split(' ')[0]+'-'+p.id+'.svg'),svg);
}
const visited=new Set();
function visit(id){
  if(visited.has(id))return;
  visited.add(id);
  plans[id].layers.filter(l=>l.kind==='hit').forEach(l=>visit(l.dest));
}
visit('flow');
for(const key of Object.keys(plans)) if(!visited.has(key)) throw Error('Unreachable page '+key);
const code='// Pala • compiled Figma plugin\nconst plans='+JSON.stringify(plans)+';\nconst components='+JSON.stringify(components)+';\nconst bg="#f5f9f9",paper="#ffffff",line="#d9e5e5",teal="#006958";\n'+read('native.js');
new vm.Script(code);
fs.writeFileSync(path.join(out,'code.js'),code);
console.log(Object.keys(plans).length+' reachable frames, '+Object.keys(components).length+' components, '+links+' navigation links');
