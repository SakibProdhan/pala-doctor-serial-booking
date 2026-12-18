// Render the plans on the current Figma Design page. No network or external data.
async function draw(){
  const fonts=await figma.listAvailableFontsAsync();
  function fontFor(family,style){
    const found=fonts.find(f=>f.fontName.family===family && f.fontName.style===style);
    return found ? found.fontName : null;
  }
  const en=fontFor('Inter','Regular'), enBold=fontFor('Inter','Bold')||en;
  const bn=fontFor('Noto Sans Bengali','Regular')||fontFor('Hind Siliguri','Regular')||en;
  const bnBold=fontFor(bn.family,'Bold')||bn;
  await Promise.all([en,enBold,bn,bnBold].map(f=>figma.loadFontAsync(f)));
  function paint(hex){
    const n=parseInt(hex.slice(1),16);
    return [{type:'SOLID',color:{r:(n>>16)/255,g:((n>>8)&255)/255,b:(n&255)/255}}];
  }
  const frames={},masters={},links=[];
  const offset=figma.currentPage.children.reduce((m,n)=>Math.max(m,n.x+n.width+180),0);
  function place(parent,node,x,y){
    parent.appendChild(node);
    node.x=x;node.y=y;
    return node;
  }
  function label(parent,s,x,y,size,color,bold,align){
    const n=figma.createText();
    const isBangla=/[\u0980-\u09ff]/.test(s);
    n.fontName=isBangla?(bold?bnBold:bn):(bold?enBold:en);
    n.fontSize=size;n.lineHeight={unit:'PIXELS',value:size*1.35};
    n.characters=s;n.name=s;n.fills=paint(color);
    const dx=align==='center'?n.width/2:align==='right'?n.width:0;
    return place(parent,n,x-dx,y);
  }
  for(const key of Object.keys(plans)){
    const p=plans[key], f=figma.createFrame();
    f.name=p.name;f.resize(p.w,p.h);f.x=offset+p.x;f.y=p.y;f.fills=paint(bg);f.clipsContent=true;
    frames[key]=f;
  }
  for(const a of plans.kit.layers.filter(a=>a.kind==='master')){
    const c=components[a.style],m=figma.createComponent();
    m.name='Pala / '+a.style;m.resize(c[0],c[1]);m.fills=paint(c[2]);m.cornerRadius=11;
    if(c[2]===paper)m.strokes=paint(a.style==='Field'?line:'#7da9a2');
    m.layoutMode='HORIZONTAL';m.primaryAxisSizingMode='FIXED';m.counterAxisSizingMode='FIXED';
    m.primaryAxisAlignItems=a.style==='Field'?'MIN':'CENTER';m.counterAxisAlignItems='CENTER';
    m.paddingLeft=a.style==='Field'?14:0;
    const n=label(m,c[4],0,0,c[1]===38?15:16,c[3],a.style!=='Field','left');
    n.name='Label';masters[a.style]=m;
    place(frames.kit,m,a.x,a.y);
  }
  for(const key of Object.keys(plans)){
    const f=frames[key];
    for(const a of plans[key].layers){
      if(a.kind==='master')continue;
      if(a.kind==='text'){
        label(f,a.label,a.x,a.y,a.size,a.color,a.bold,a.align);
      }else if(a.kind==='svg'){
        const svg=a.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ xmlns="http:\/\/www.w3.org\/2000\/svg"(?=.* xmlns=)/,'');
        const root=svg.replace(/<svg[^>]*>/,tag=>tag.replace(/ (width|height)="[^"]*"/g,'').replace('<svg ','<svg width="'+a.w+'" height="'+a.h+'" '));
        const node=figma.createNodeFromSvg(root);
        node.name=a.name;node.resize(a.w,a.h);place(f,node,a.x,a.y);
      }else if(a.kind==='instance'){
        const instance=masters[a.style].createInstance();
        instance.resize(a.w,a.h);place(f,instance,a.x,a.y);
        instance.findOne(n=>n.type==='TEXT').characters=a.label;
      }else if(a.kind==='box'){
        const box=figma.createRectangle();box.name=a.name;box.resize(a.w,a.h);
        box.cornerRadius=a.r;box.fills=paint(a.color);
        if(a.stroke)box.strokes=paint(a.stroke);
        if(a.opacity) box.opacity=a.opacity;
        place(f,box,a.x,a.y);
      }else if(a.kind==='hit' && a.dest!==key){
        const hotspot=figma.createRectangle();hotspot.name='Tap / '+a.dest;
        hotspot.resize(a.w,a.h);hotspot.fills=paint(teal);hotspot.opacity=0.001;
        place(f,hotspot,a.x,a.y);links.push([hotspot,a.dest]);
      }
    }
  }
  let warnings=0;
  for(const pair of links){
    try{
      await pair[0].setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{
        type:'NODE',destinationId:frames[pair[1]].id,navigation:'NAVIGATE',transition:null,preserveScrollPosition:false
      }]}]);
    }catch(e){ warnings++;console.warn(e.message); }
  }
  figma.currentPage.selection=[frames.flow];
  figma.viewport.scrollAndZoomIntoView([frames.flow,frames.kit]);
  figma.closePlugin('Pala • '+Object.keys(plans).length+' frames • '+(links.length-warnings)+' links'+(warnings?' • Check '+warnings+' links':'')+(bn.family==='Inter'?' • Check Bangla font':''));
}
draw().catch(e=>{console.error(e);figma.closePlugin('Pala stopped • '+e.message);});
