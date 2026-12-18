// Exercise Figma drawing calls with a minimal local test double.
// This checks references and counts. The Figma application is required for visual QA.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
test('The Figma plan creates components and routes to existing frames',async()=>{
  const frames=[], components=[], links=[], children=[];
  const node=()=>({
    width:1,height:1,children:[],
    appendChild(n){this.children.push(n);},
    resize(w,h){this.width=w;this.height=h;},
    setReactionsAsync(r){links.push(r[0].actions[0].destinationId);},
    createInstance(){const n=node();n.findOne=()=>({});return n;}
  });
  let message;
  const figma={
    currentPage:{children},viewport:{scrollAndZoomIntoView(){}},
    listAvailableFontsAsync:async()=>['Inter','Noto Sans Bengali'].flatMap(family=>['Regular','Bold'].map(style=>({fontName:{family,style}}))),
    loadFontAsync:async()=>{},
    createFrame(){const n=node();n.id='f'+frames.length;frames.push(n);return n;},
    createComponent(){const n=node();components.push(n);return n;},
    createText:node,createRectangle:node,
    createNodeFromSvg(svg){
      assert.equal((svg.match(/xmlns=/g)||[]).length,1);
      return node();
    },
    closePlugin(s){message=s;}
  };
  await vm.runInNewContext(fs.readFileSync(require.resolve('../figma/export/code.js'),'utf8'),{figma,console});
  assert.match(message,/26 frames/);
  assert.equal(frames.length,26);assert.equal(components.length,10);
  assert.ok(links.length>100 && links.every(id=>frames.some(f=>f.id===id)));
});

