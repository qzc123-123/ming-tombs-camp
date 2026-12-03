const {launch,pointClick,press,until,move,wait,assert}=require('./browser.cjs');
async function click(a,x,y){await move(a,x,y);for(const type of ['mousePressed','mouseReleased'])await a.call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x,y});}
async function at(a,x,y,w,h,selector){return a.evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(),s=Math.min(r.width/${w},r.height/${h});return{x:r.x+(r.width-${w}*s)/2+${x}*s,y:r.y+(r.height-${h}*s)/2+${y}*s}})()`);}
async function main(){const a=await launch();const checks=[];try{
 await a.load(1440,940);await pointClick(a,'document.querySelector("[data-cmd=enter]")');
 for(const [room,points] of Object.entries({yard:[[130,185],[330,175],[518,252],[670,167]],kiln:[[161,215],[325,249],[477,160],[632,233]],tower:[[190,221],[190,221],[403,242],[599,153]],pot:[[115,265],[184,145],[590,145],[386,211],[386,211],[641,265]]})){
  await a.evaluate(`perform('folk:${room}')`);await wait(380);
  for(const [x,y] of points){const p=await at(a,x,y,760,370,'.folk-view canvas');await click(a,p.x,p.y);}
  const award={yard:'百戏游场',kiln:'灯下识材',tower:'望楼听风',pot:'灶间梅饮'}[room];await until(a,`profile.badges.has(${JSON.stringify(award)})`,'native '+room);checks.push(room);await press(a,'Escape','Escape');
 }
 for(const [room,order] of Object.entries({timber:[0,1,2],drum:[0,2,1],boat:[0,1,2],library:[1,2,0]})){
  await a.evaluate(`perform('walk:${room}')`);await wait(380);
  for(let i=0;i<order.length;i++){await pointClick(a,`document.querySelector("[data-index='${order[i]}']")`);await until(a,`document.querySelectorAll('.walk-beads .set').length===${i+1}`,'native room prop '+room);}
  assert.ok(await a.evaluate(`profile.done.has('walk:${room}')`));checks.push(room);await press(a,'Escape','Escape');
 }
 await a.evaluate("perform('toy:rub')");await wait(350);
 let start=await at(a,120,102,560,285,'.toy-view');await move(a,start.x,start.y);await a.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...start});
 for(const y of [103,136,169,202])for(let x=120;x<=440;x+=13){const p=await at(a,x,y,560,285,'.toy-view');await a.call('Input.dispatchMouseEvent',{type:'mouseMoved',buttons:1,...p});}
 await a.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...start});await until(a,'profile.done.has("toy:rub")','real rubbing drag');checks.push('rub');await press(a,'Escape','Escape');
 await a.evaluate("perform('toy:star')");await wait(350);const star=await a.evaluate('(()=>{const g=document.querySelector(".toy-view svg>g");return g?.getAttribute("transform")})()');
 const target=await a.evaluate('(()=>{const s=[...document.querySelectorAll(".toy-view svg>g")].find(g=>g.querySelector("path")?.getAttribute("d")?.startsWith("M0-9"));const m=s.getScreenCTM();return{x:m.e,y:m.f}})()');
 await click(a,target.x,target.y);await until(a,'profile.done.has("toy:star")','native star lens');checks.push('star');await press(a,'Escape','Escape');
 for(const station of await a.evaluate('Heritage.stations.map(({id,answer})=>({id,answer}))')){await a.evaluate(`study(${JSON.stringify(station.id)})`);await a.command('answer:'+station.id+':'+station.answer);}
 assert.equal(await a.evaluate('Heritage.stations.filter(s=>profile.done.has("study:"+s.id)).length'),13);checks.push('13 historical records');await a.command('close');
 for(const id of ['sacred','chang','ding']){await a.evaluate(`visit('${id}');document.querySelectorAll('.trinket').forEach(el=>el.click())`);}
 assert.equal(await a.evaluate('profile.coins.size'),17);
 await a.command('bag');for(const id of ['straw','leaf','lantern']){await a.command('buy:'+id);await a.command('bag');}assert.equal(await a.evaluate('balance()'),2);checks.push('17 collectibles and saved economy');await a.command('close');
 const progress=await a.evaluate('({done:[...profile.done].sort(),coins:profile.coins.size,worn:profile.worn,balance:balance()})');await a.load(1440,940);await pointClick(a,'document.querySelector("[data-cmd=enter]")');assert.deepEqual(await a.evaluate('({done:[...profile.done].sort(),coins:profile.coins.size,worn:profile.worn,balance:balance()})'),progress);
 const performance=await a.evaluate('new Promise(resolve=>{const frames=[];let previous=0;function sample(now){if(previous)frames.push(now-previous);previous=now;if(frames.length<90)requestAnimationFrame(sample);else{frames.sort((a,b)=>a-b);resolve({mean:frames.reduce((a,b)=>a+b,0)/frames.length,p95:frames[Math.floor(frames.length*.95)]})}}requestAnimationFrame(sample)})');
 assert.deepEqual(a.errors,[]);console.log(JSON.stringify({checks,performance,errors:a.errors},null,2));
 }finally{a.close()}}
main().catch(e=>{console.error(e);process.exitCode=1});
