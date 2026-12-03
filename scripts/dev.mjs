import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createReadStream,readFileSync,readdirSync,statSync} from 'node:fs';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {roomRequest} from '../server/room.mjs';
const root=fileURLToPath(new URL('../dist',import.meta.url));
const db=new DatabaseSync(':memory:');
const migrations=new URL('../drizzle/',import.meta.url);
for(const file of readdirSync(migrations).filter(name=>name.endsWith('.sql')).sort()){
  db.exec(readFileSync(new URL(file,migrations),'utf8'));
}
const adapter={
  prepare(sql){return {bind:(...args)=>({sql,args})};},
  async batch(entries){return entries.map(({sql,args})=>({results:db.prepare(sql).all(...args)}));}
};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const port=Number(process.env.MING_PORT||8188);
const hostname=process.env.MING_HOST||'127.0.0.1';
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://'+req.headers.host);
    if(url.pathname==='/api/room'){
      const request=new Request(url,{method:req.method,headers:req.headers,
        ...(req.method==='POST'?{body:Readable.toWeb(req),duplex:'half'}:{})});
      const response=await roomRequest(request,adapter);
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));return;
    }
    const name=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
    const file=path.resolve(root,'.'+name);
    if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!statSync(file,{throwIfNoEntry:false})?.isFile()){
      res.writeHead(404);res.end('Not found');return;
    }
    res.writeHead(200,{'content-type':mime[path.extname(file)],'cache-control':'no-cache'});
    if(req.method==='HEAD')res.end();
    else createReadStream(file).pipe(res);
  }catch(error){console.error(error);res.writeHead(500);res.end('Server error');}
}).listen(port,hostname,()=>console.log('Local  http://'+hostname+':'+port));
