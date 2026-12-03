const {launch,pointClick,press,until,move,keyHold,wait,assert}=require('./browser.cjs');
const element=(selector)=>`document.querySelector(${JSON.stringify(selector)})`;
const clue=id=>element('[data-clue="'+id+'"]');
const moveOver=async(browser,expression)=>{
  const at=await browser.evaluate(`(()=>{const b=${expression}.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  await move(browser,at.x,at.y);
};
async function enterVault(a,width,height){
  await a.load(width,height);
  await pointClick(a,element('[data-cmd=enter]'));
  await press(a,'m','KeyM');
  await until(a,'dialog.open&&!!document.querySelector("[data-cmd=\\\"scene:ding\\\"]")','map accessible on M');
  await pointClick(a,element('[data-cmd="scene:ding"]'));
  await until(a,'tour.scene==="ding"&&!dialog.open','map card reaches Dingling');
  await wait(220);
  const door=await a.evaluate('({x:795*tour.camera.scale+tour.camera.x,y:412*tour.camera.scale+tour.camera.y})');await move(a,door.x,door.y);for(const type of ['mousePressed','mouseReleased'])await a.call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...door});
  await until(a,'activities.current?.key==="walk:vault"&&!!document.querySelector(".lantern-stage")','world entrance opens dark corridor');
  assert.equal(await a.evaluate('document.activeElement.classList.contains("lantern-stage")'),true);
  await until(a,'document.querySelector(".lantern-base").naturalWidth===1536','full-size illustration loads');
  await wait(390);
}
async function illuminate(a,id){
  await moveOver(a,clue(id));
  await until(a,`!${clue(id)}.disabled`,'beam reveals '+id);
}
async function observe(a,id){
  await illuminate(a,id);
  await pointClick(a,clue(id));
  await until(a,`profile.done.has("lantern:${id}")`,'observation saved for '+id);
}
async function main(){
  const a=await launch();let b;
  try{
    await enterVault(a,1440,940);
    const outer=await a.evaluate('({position:{...tour.position},camera:{...tour.camera}})');
    assert.equal(await a.evaluate('!document.querySelector(".lantern-take").hidden&&[...document.querySelectorAll(".lantern-pin")].every(pin=>pin.disabled)'),true);
    await a.shot('desktop-vault-entry');
    await pointClick(a,element('.lantern-take'));
    await until(a,'document.querySelector(".holding-lantern")','lamp can be picked up with mouse');
    await moveOver(a,clue('model'));
    await wait(280);
    assert.equal(await a.evaluate(`${clue('model')}.disabled`),true);
    await observe(a,'arch');
    assert.match(await a.evaluate('document.querySelector(".lantern-count").textContent'),/1 \/ 3/);
    await observe(a,'arch');
    assert.match(await a.evaluate('document.querySelector(".lantern-count").textContent'),/1 \/ 3/);
    await observe(a,'knocker');
    await wait(360);
    await a.shot('desktop-vault-beam');
    await move(a,1320,230);
    await wait(350);
    assert.equal(await a.evaluate(`${clue('knocker')}.disabled`),true);
    await press(a,'Escape','Escape');
    await until(a,'!activities.current&&tour.scene==="ding"&&activityViewport.hidden','Esc restores the map');
    assert.deepEqual(await a.evaluate('({position:{...tour.position},camera:{...tour.camera}})'),outer);

    await enterVault(a,1440,940);
    assert.match(await a.evaluate('document.querySelector(".lantern-count").textContent'),/2 \/ 3/);
    await press(a,'e','KeyE');
    await until(a,'document.querySelector(".holding-lantern")','keyboard picks up lamp');
    await a.call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'});
    await until(a,'parseFloat(document.querySelector(".lantern-scene").style.getPropertyValue("--lamp-x"))>70','right arrow shifts the beam');
    await a.call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});
    await a.call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp'});
    await until(a,'parseFloat(document.querySelector(".lantern-scene").style.getPropertyValue("--lamp-y"))<60','up arrow shifts the beam');
    await a.call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp'});
    await until(a,`!${clue('brace')}.disabled`,'arrow keys steer the lamp to the brace');
    await press(a,'e','KeyE');
    await until(a,'profile.done.has("lantern:brace")','keyboard observes the model section');
    await illuminate(a,'model');
    await pointClick(a,clue('model'));
    await until(a,'!document.querySelector(".lantern-model").hidden','gate model opens after three observations');
    assert.equal(await a.evaluate("!profile.done.has('walk:vault')"),true);
    assert.equal(await a.evaluate('document.activeElement.classList.contains("lantern-lever")'),true);
    await press(a,'Enter','Enter');
    await until(a,'profile.done.has("walk:vault")&&document.querySelector(".lantern-diagram").classList.contains("latched")','closing the exhibit grants the stamp once');
    await wait(870);
    await a.shot('desktop-vault-model');
    await press(a,'Enter','Enter');
    assert.equal(await a.evaluate('!document.querySelector(".lantern-diagram").classList.contains("latched")'),true);
    assert.equal(await a.evaluate("profile.badges.has('持灯识券')"),true);
    await press(a,'Escape','Escape');
    assert.equal(await a.evaluate('activities.current?.key==="walk:vault"&&document.querySelector(".lantern-model").hidden'),true);

    if(!process.env.MING_PACK){
      b=await launch();await enterVault(b,1280,820);
      await pointClick(b,element('.lantern-take'));
      await illuminate(b,'arch');
      await until(a,'online.textContent.includes("同室 2")&&document.querySelector(".lantern-guest")','same-room lantern presence');
      const old=await a.evaluate('document.querySelector(".lantern-guest").style.left');
      await moveOver(b,clue('brace'));
      await until(a,`document.querySelector(".lantern-guest").style.left!==${JSON.stringify(old)}`,'peer light follows their mouse');
      await press(b,'2','Digit2');
      await until(b,'!byId("emotes").hidden','can open emote tray inside');
      await pointClick(b,element('[data-cmd="say:0"]'));
      await until(a,'document.querySelector(".lantern-guest .lantern-emote")?.textContent==="👋"','peer emote rendered near lantern');
      await press(b,'Escape','Escape');
      await until(a,'!document.querySelector(".lantern-guest")','return removes peer light');
      assert.deepEqual(b.errors,[]);
    }
    assert.deepEqual(a.errors,[]);
    console.log(process.env.MING_PACK?'Extracted offline archive passed lantern, keyboard, museum model, and saved progress.':'PC physical mouse and arrow controls verified floor entry, reveal and fade, repeat prevention, reload, model lock, latch and return. Two Chrome sessions shared moving light and emote.');
  }catch(error){
    console.log(await a.evaluate('({scene:tour.scene,room:activities.current?.key,beam:document.querySelector(".lantern-scene")?.getAttribute("style"),focus:document.activeElement?.className,disabled:[...document.querySelectorAll(".lantern-pin")].map(e=>[e.dataset.clue,e.disabled]),count:document.querySelector(".lantern-count")?.innerText})'));
    throw error;
  }finally{b?.close();a.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
