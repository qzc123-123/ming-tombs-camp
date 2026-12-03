const {launch,pointClick,press,until,move,keyHold,wait,assert}=require('./browser.cjs');
async function click(a,x,y){await move(a,x,y);for(const type of ['mousePressed','mouseReleased'])await a.call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x,y});}
async function focus(a,x,y){await a.evaluate(`tour.position={x:${x},y:${y}};tour.target={...tour.position};tour.pointer=null;tour.pendingInteraction=null;tour.anchorToPlayer()`);await wait(140);}
async function object(a,action){
 const at=await a.evaluate(`(()=>{const p=tour.landscape.visibleObjects.find(p=>p.action===${JSON.stringify(action)});if(!p)throw Error('Missing physical object');const o=tour.landscape.origin();for(const v of [.48,.6,.35,.72,.85])for(const u of [.5,.38,.62,.25,.75]){const local={x:p.x-o.x+(u-.5)*p.width,y:p.y-o.y-p.height*(1-v)};if(tour.landscape.hit(local)?.action===p.action)return{x:local.x*tour.camera.scale+tour.camera.x,y:local.y*tour.camera.scale+tour.camera.y};}throw Error('No opaque hit for '+p.action);})()`);
 assert.ok(at.x>0&&at.x<1440&&at.y>0&&at.y<940,JSON.stringify(at));await click(a,at.x,at.y);
}
async function folk(a,x,y){const p=await a.evaluate(`(()=>{const r=document.querySelector('.folk-view canvas').getBoundingClientRect(),s=Math.min(r.width/760,r.height/370);return{x:r.left+(r.width-760*s)/2+${x}*s,y:r.top+(r.height-370*s)/2+${y}*s}})()`);await click(a,p.x,p.y);}
async function main(){const a=await launch();const report=[];
 try{
  await a.load(1440,940);await pointClick(a,'document.querySelector("[data-cmd=enter]")');await wait(250);
  assert.ok(await a.evaluate('tour.ready&&!dialog.open&&profile.sound'));
  assert.ok(await a.evaluate('["notice","surveyCard","trailCard"].every(id=>getComputedStyle(byId(id)).display==="none")'));
  await a.shot('acceptance-outdoor');
  await object(a,'folk:lodge');
  const approach=await a.evaluate('({pending:!!tour.pendingInteraction,room:!!activities.current})');
  assert.ok(approach.pending&&!approach.room,JSON.stringify(approach));
  await until(a,'activities.current?.key==="folk:lodge"','walked to lodge door before entry');
  const outer=await a.evaluate('({...tour.position})');
  for(const [x,y] of [[181,249],[531,135],[400,255],[626,253]])await folk(a,x,y);
  await until(a,'profile.badges.has("驿舍小憩")','native cat fan cake and seat can be played');
  await a.shot('acceptance-lodge');await press(a,'Escape','Escape');
  assert.deepEqual(await a.evaluate('({...tour.position})'),outer);report.push('真实鼠标走近入口、驿舍四物件、原位返回');
  await focus(a,650,560);
  for(const id of ['qilin','lion','horse','camel','elephant','xiezhi']){
   const p=await a.evaluate(`tour.landscape.coreObjects.find(p=>p.id===${JSON.stringify(id+'-0')})`);
   await focus(a,688,p.y+20);
   await object(a,'observe:'+id+':0');await until(a,`tour.survey.selection?.pair.id===${JSON.stringify(id)}`,'first statue '+id);
   await object(a,'observe:'+id+':1');await until(a,`profile.done.has('stone:${id}')`,'opposite statue '+id);
  }
  assert.ok(await a.evaluate('profile.done.has("step:stone")'));report.push('六类石像生任意顺序、两侧配对');
  await focus(a,1230,820);await pointClick(a,'tour.props.windBell');await wait(120);
  assert.ok(await a.evaluate('Math.abs(tour.props.velocity)>.4&&tour.props.windPendant.getAttribute("transform").includes("186 73")'));report.push('风铎固定支点、受力回摆');
  await a.evaluate("visit('chang')");await focus(a,300,600);
  for(const index of [0,2,1,4])await pointClick(a,`tour.props.bells[${index}]`);
  assert.ok(await a.evaluate('profile.done.has("toy:music")'));report.push('场内五口编钟、乐句与摆动');
  await focus(a,295,878);await pointClick(a,'tour.setPieces.ball.el');await until(a,'tour.kickReady','cuju picked up near cursor');
  const pos=await a.evaluate('({...tour.position})');
  const goal=await a.evaluate('({x:field.goalX*tour.camera.scale+tour.camera.x,y:field.goalY*tour.camera.scale+tour.camera.y})');
  await click(a,goal.x,goal.y);await until(a,'profile.done.has("toy:ball")','physical cuju enters hanging goal');
  report.push('球体滚动、瞄准、进门与复位');
  await focus(a,1320,560);await pointClick(a,'tour.props.courtyard.can');
  for(let i=0;i<3;i++){const p=await a.evaluate(`gardenPots[${i}]`);await focus(a,p.x,p.y+32);const at=await a.evaluate(`(()=>{const b=tour.props.courtyard.pots[${i}].getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}})()`);await move(a,at.x,at.y);await a.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...at});await wait(1450);await a.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...at});}
  await until(a,'profile.done.has("toy:garden")','three plants grew through native watering');report.push('携水、三盆连续生长');
  await a.evaluate("visit('sacred')");await focus(a,-1200,-900);const before=await a.evaluate('tour.position.x');
  await keyHold(a,'a','KeyA',450);assert.ok(await a.evaluate('tour.position.x')<before-100);
  await a.shot('acceptance-wilderness');
  for(let i=0;i<10;i++)await focus(a,-1600-i*1731,-900-i*1373);
  assert.ok(await a.evaluate('tour.landscape.tiles.size<=30'));
  await focus(a,10000,-10000);await keyHold(a,'d','KeyD',420);assert.ok(await a.evaluate('tour.position.x>10100'));
  const opaque=await a.evaluate('(()=>{const c=tour.landscape.ctx,w=tour.landscape.canvas.width,h=tour.landscape.canvas.height;return [[0,0],[w-1,0],[0,h-1],[w-1,h-1]].every(([x,y])=>c.getImageData(x,y,1,1).data[3]===255)})()');assert.ok(opaque);
  await a.evaluate("visit('sacred')");await focus(a,2550,-700);await keyHold(a,'d','KeyD',1400);await until(a,'tour.scene==="chang"','continuous region entry');report.push('负坐标远行、万单位远行、连续换区、缓存有界');
  await a.call('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:2,mobile:false});await wait(300);
  assert.deepEqual(await a.evaluate('[tour.landscape.canvas.width,tour.landscape.canvas.height]'),[3840,2160]);
  await a.shot('acceptance-retina');report.push('1920 × 1080 双倍像素密度');
  assert.deepEqual(a.errors,[]);console.log(JSON.stringify({passed:report,errors:a.errors},null,2));
 }catch(e){console.log(await a.evaluate('({room:activities.current?.key,position:tour.position,pending:tour.pendingInteraction,selection:tour.survey?.selection?.pair.id,done:[...profile.done],errors:window.errors})'));throw e;}finally{a.close();}}
main().catch(e=>{console.error(e);process.exitCode=1});
