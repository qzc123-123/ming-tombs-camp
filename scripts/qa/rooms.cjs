const {launch,pointClick,press,until,move,keyHold,wait,assert}=require('./browser.cjs');
async function entrance(browser){
  await browser.command('enter');
  await browser.command('map');
  await browser.command('scene:chang');
  await wait(475);
  const at=await browser.evaluate('({x:795*tour.camera.scale+tour.camera.x,y:305*tour.camera.scale+tour.camera.y})');await move(browser,at.x,at.y);for(const type of ['mousePressed','mouseReleased'])await browser.call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...at});
  await until(browser,"activities.current?.key==='walk:timber'","room should open from true pointer click");
}
async function main(){
  const a=await launch();let b;
  try{
    await a.load(1440,940);await entrance(a);
    const original=await a.evaluate('JSON.stringify({scene:tour.scene,x:tour.position.x,y:tour.position.y,camera:tour.camera})');
    await until(a,'!dialog.open&&world.inert&&!!activities.current?.spatial','interactive stage unavailable');
    await wait(450);await a.shot('desktop-timber-room');
    const start=await a.evaluate('JSON.stringify(activities.current.spatial.position())');
    const p=await a.evaluate(`(()=>{const s=document.querySelector('.walk-stage>svg'),m=s.getScreenCTM(), p=s.createSVGPoint();p.x=410;p.y=260;const t=p.matrixTransform(m);return {x:t.x,y:t.y}})()`);
    await a.call('Input.dispatchMouseEvent',{x:p.x,y:p.y,type:'mouseMoved'});
    await until(a,'Math.abs(activities.current.spatial.position().x-410)<3','room cursor follows mouse continuously');
    assert.notEqual(await a.evaluate('JSON.stringify(activities.current.spatial.position())'),start);
    const prop=i=>`document.querySelector(".activity-space:not([hidden]) [data-index='${i}']")`;
    for(const i of [0,1,2]){
      await pointClick(a,prop(i));
      await until(a,`document.querySelectorAll('.walk-beads .set').length===${i+1}`,'ordered room step');
    }
    assert.equal(await a.evaluate("profile.done.has('walk:timber')&&!!document.querySelector('.placed-column')"),true);
    await a.shot('desktop-timber-join');
    b=await launch();await b.load(1280,820);await entrance(b);
    await until(a,"document.querySelectorAll('.walk-peer').length===1&&online.textContent.includes('同室 2')","cross browser room peers");
    const pmove=await b.evaluate(`(()=>{const s=document.querySelector('.walk-stage>svg'),m=s.getScreenCTM(),p=s.createSVGPoint();p.x=416;p.y=268;const t=p.matrixTransform(m);return {x:t.x,y:t.y}})()`);
    await b.call('Input.dispatchMouseEvent',{type:'mouseMoved',x:pmove.x,y:pmove.y});
    await until(a,"document.querySelector('.walk-peer')?.transform.baseVal.getItem(0).matrix.e>390","peer coordinates should update");
    await b.evaluate("perform('say:0')");
    await until(a,"document.querySelector('.walk-peer .walk-emote:not([hidden])')?.textContent==='👋'","peer room emote");
    await a.shot('desktop-timber-peers');
    await press(b,'Escape','Escape');
    await until(a,"!document.querySelector('.walk-peer')","peer should leave room immediately after sync");
    await until(b,"!activities.current&&online.textContent.includes('同图 1')","outdoor view hides indoor visitors");
    await a.evaluate("window.originalRoom=activities.current.node");
    await pointClick(a,prop(3));
    await until(a,"activities.current?.key==='toy:rub'","room toy opens directly");
    assert.equal(await a.evaluate('originalRoom.hidden&&!dialog.open'),true);
    const beforeChildBack=await a.evaluate("JSON.stringify(activities.stack[0].spatial.position())");
    await wait(450);await a.shot('desktop-room-rubbing');
    await press(a,'Escape','Escape');
    assert.equal(await a.evaluate("activities.current.node===originalRoom&&!originalRoom.hidden"),true);
    assert.equal(await a.evaluate("JSON.stringify(activities.current.spatial.position())"),beforeChildBack);
    await pointClick(a,prop(4));
    await until(a,"dialog.open&&content.textContent.includes('裕陵')","historical record opens as paper overlay");
    const beforeRecordBack=await a.evaluate("JSON.stringify(activities.current.spatial.position())");
    await press(a,'Escape','Escape');
    await until(a,"!dialog.open&&activities.current.node===originalRoom","history returns to same room");
    assert.equal(await a.evaluate("JSON.stringify(activities.current.spatial.position())"),beforeRecordBack);
    await pointClick(a,prop(5));
    await until(a,"!activities.current&&!world.inert","threshold exits to outdoor");
    assert.equal(await a.evaluate('JSON.stringify({scene:tour.scene,x:tour.position.x,y:tour.position.y,camera:tour.camera})'),original);
    assert.deepEqual(a.errors,[]);assert.deepEqual(b.errors,[]);
    console.log('PC optical-scale room, physical door and exit, pointer tracking, 3 timber steps, same-room two-browser presence and emote, toy and historical return, outdoor position and camera all passed.');
  }finally{b?.close();a.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
