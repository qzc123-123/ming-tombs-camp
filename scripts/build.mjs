import {readdir, mkdir, readFile, writeFile} from 'node:fs/promises';
const dist=new URL('../dist/',import.meta.url);
const server=new URL('server/',dist);
const manifest=new URL('.openai/',dist);
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const files=new Map();
async function collect(folder,prefix=''){
  for(const entry of (await readdir(folder,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
    if(entry.name.startsWith('.')||(!prefix&&entry.name==='server'))continue;
    const child=new URL(entry.name+(entry.isDirectory()?'/':''),folder);
    if(entry.isDirectory()){await collect(child,prefix+entry.name+'/');continue;}
    const type=MIME[entry.name.slice(entry.name.lastIndexOf('.'))];
    if(type)files.set('/'+prefix+entry.name,[type,(await readFile(child)).toString('base64')]);
  }
}
await collect(dist);
await mkdir(server,{recursive:true});
await mkdir(manifest,{recursive:true});
await writeFile(new URL('hosting.json',manifest),await readFile(new URL('../.openai/hosting.json',import.meta.url)));
const room=await readFile(new URL('../server/room.mjs',import.meta.url),'utf8');
await writeFile(new URL('index.js',server),room+'\nconst files = '+JSON.stringify(Object.fromEntries(files))+
  `;\nexport default { async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname==='/api/room')return roomRequest(request,env.DB);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const file=Object.hasOwn(files,url.pathname)?files[url.pathname]:url.pathname==='/'?files['/index.html']:null;
  if(!file)return new Response('Not found',{status:404});
  const [type,encoded]=file;
  const bytes=request.method==='HEAD'?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  return new Response(bytes,{headers:{'content-type':type,'x-content-type-options':'nosniff',
    'cache-control':type.startsWith('image/')?'public,max-age=3600':'no-cache'}});
}};\n`);
console.log('Worker built with '+files.size+' game assets.');
