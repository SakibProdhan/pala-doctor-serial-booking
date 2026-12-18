// Optional multi-tab HTTP mock. Use fictional data only. No external dependencies.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const Queue = require('./web/queue.js');
const db = Queue.seed();
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff':'font/woff','.svg':'image/svg+xml','.txt':'text/plain'};
const server=http.createServer(async(req,res)=>{
  const url = new URL(req.url,'http://localhost').pathname;
  res.setHeader('Cache-Control','no-store');
  if(url.startsWith('/api/')) {
    res.setHeader('Content-Type','application/json; charset=utf-8');
    try {
      req.setEncoding('utf8');
      let raw='';
      for await(const chunk of req) {
        raw+=chunk.toString();
        if(raw.length>4096) throw new Error('Request too long');
      }
      const data=Queue.request(db,req.method,url,raw?JSON.parse(raw):{});
      res.end(JSON.stringify(data));
    } catch(e) {
      res.statusCode=Number.isInteger(e.code)?e.code:400;
      res.end(JSON.stringify({message:e.message}));
    }
    return;
  }
  const file=url==='/'?'index.html':url.slice(1);
  const type=types[path.extname(file)];
  if(!type || !/^[a-zA-Z0-9_.-]+$/.test(file)) {res.writeHead(404).end();return;}
  fs.readFile(path.join(__dirname,'web',file),(err,bytes)=>{
    if(err) {res.writeHead(404).end();return;}
    res.setHeader('Content-Type',type);
    if(file==='index.html') bytes=bytes.toString().replace('data-api="local"','data-api="http"');
    res.end(bytes);
  });
});
if(require.main===module) server.listen(3000,'127.0.0.1',()=>console.log('Pala  http://127.0.0.1:3000'));
module.exports=server;
