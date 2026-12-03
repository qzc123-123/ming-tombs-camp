const {launch,pointClick,press,until,move,keyHold,wait,assert}=require('./browser.cjs');
process.env.MING_QA_QUERY='?room=page-net-qa&rtc=1';
async function opened(a,w,h){
  await a.load(w,h);await pointClick(a,'document.querySelector("[data-cmd=enter]")');await wait(400);
  await a.evaluate("visit('chang')");
}
async function main(){
  const a=await launch();let b;
  try{
    await opened(a,1440,940);b=await launch();await opened(b,1280,820);
    for(let i=0;i<100;i++){
      if(await a.evaluate('tour.remote.size===1&&pageRoom?.players.size===2'))break;
      if(await b.evaluate('tour.remote.size===1&&pageRoom?.players.size===2'))break;
      await wait(250);
    }
    console.log('state',await a.evaluate('({host:pageRoom.host,con:pageRoom.connections.size,peer:pageRoom.peer.open,status:online.innerText,remote:tour.remote.size})'),await b.evaluate('({host:pageRoom.host,con:pageRoom.connections.size,peer:pageRoom.peer.open,status:online.innerText,remote:tour.remote.size})'));
    assert.ok(await a.evaluate('tour.remote.size===1'));
    assert.ok(await b.evaluate('tour.remote.size===1'));
    await a.evaluate('window.notes=[];const strike=tour.props.strike.bind(tour.props);tour.props.strike=(...args)=>{notes.push(args);return strike(...args)}');
    await b.evaluate('tour.props.bells[2].click()');
    await until(a,'notes.some(([index,local])=>index===2&&!local)','peer played live bell');
    await a.evaluate('tour.props.courtyard.pots[0].click()');
    await until(b,'tour.props.courtyard.pots[0].dataset.level==="1"','garden state synced');
    await a.evaluate("visit('sacred');tour.position={x:-1000,y:-1200};tour.target={...tour.position};tour.anchorToPlayer()");
    await b.evaluate("visit('sacred');tour.position={x:-1100,y:-1200};tour.target={...tour.position};tour.anchorToPlayer()");
    await until(b,'[...tour.remote.values()].some(p=>p.tx===-1000)','negative-coordinate avatar sync');
    await keyHold(a,'a','KeyA',350);
    await until(b,'[...tour.remote.values()].some(p=>p.tx< -1050)','moving outside the origin sync');
    const host=await a.evaluate('pageRoom.host')?a:b;
    const guest=host===a?b:a;
    host.close();if(host===b)b=null;
    for(let i=0;i<100;i++){if(await guest.evaluate('pageRoom.host&&pageRoom.peer.open'))break;await wait(160);}
    assert.ok(await guest.evaluate('pageRoom.host&&pageRoom.peer.open'));
    assert.equal(await guest.evaluate('pageRoom.records.get("plant:0")?.level'),1);
    console.log('Live WebRTC passed location outside the origin, notes, garden state, and host recovery after a browser closes.');
  }catch(error){
    console.error(error);
    throw error;
  }finally{b?.close();a.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
