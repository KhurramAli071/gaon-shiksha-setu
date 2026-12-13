import http from 'node:http';
import {readFile} from 'node:fs/promises';
const files = {'/':'text/html','/index.html':'text/html','/app.js':'text/javascript','/content.js':'text/javascript','/style.css':'text/css','/mark.svg':'image/svg+xml','/village.jpg':'image/jpeg','/sw.js':'text/javascript'};
http.createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  if (!Object.hasOwn(files,path)) {res.writeHead(404);res.end();return;}
  try {
    const data = await readFile(new URL('./dist'+(path==='/'?'/index.html':path),import.meta.url));
    res.writeHead(200,{'Content-Type':files[path]});res.end(data);
  } catch {res.writeHead(500);res.end('Preview file unavailable');}
}).listen(4781,'127.0.0.1',()=>console.log('Local preview: http://127.0.0.1:4781/'));
