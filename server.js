const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'docs');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
http.createServer((q,r)=>{
  let f=path.join(root,q.url.split('?')[0]);
  if(!f.startsWith(root)){r.writeHead(403);return r.end();}
  if(f.endsWith(path.sep)||f===root)f=path.join(f,'index.html');
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':types[path.extname(f)]||'text/plain'});r.end(e?'Not found':d);});
}).listen(3000,()=>console.log('Open http://localhost:3000'));
