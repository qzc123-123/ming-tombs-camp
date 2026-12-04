const { until, wait, press, assert } = require("./native-browser.cjs");
const { boot, mouse, at, down, up, click } = require("./native.cjs");
async function glide(a, x, y, held = false, ms = 250) {
  const p = await a.evaluate("({...garden.pointer.world})"),
    steps = Math.ceil(ms / 20);
  for (let i = 1; i <= steps; i++) {
    const q = await at(
      a,
      p.x + ((x - p.x) * i) / steps,
      p.y + ((y - p.y) * i) / steps,
    );
    await mouse(a, "mouseMoved", q.x, q.y, held ? { buttons: 1 } : {});
    await wait(20);
  }
}
async function capture(a) {
  if (process.env.MING_REQUIRE_CAPTURE !== "1") return false;
  if (await a.evaluate("!!document.pointerLockElement")) return true;
  await press(a, "l", "KeyL");
  await until(a, "!!document.pointerLockElement", "Real pointer capture");
  a.lastIsCaptured = true;
  await mouse(a, "mouseMoved", 800, 500);
  await wait(100);
  return true;
}
async function go(a, area) {
  const o = await a.evaluate(
    `(()=>{const o=garden.story.${area === "court" ? "door" : "returnDoor"};return{x:o.x,y:o.y-70}})()`,
  );
  await click(a, o.x, o.y);
  await until(
    a,
    `garden.story.area==='${area}'&&!garden.transition`,
    "Travel to " + area,
  );
}
async function dragObject(a, key, x, y, ms = 350) {
  const o = await a.evaluate(
      `(()=>{const o=garden.story.${key};return{x:o.x,y:o.y}})()`,
    ),
    dy = key === "lantern" ? -60 : -20;
  await down(a, o.x, o.y + dy);
  assert.equal(
    await a.evaluate("garden.drag?.type"),
    "storycarry",
    "Story object is actually held",
  );
  await glide(a, x, y + dy, true, ms);
  await up(a, x, y + dy);
}
async function flow(a, record = false) {
  await click(a, 1030, 529);
  await until(
    a,
    'document.getElementById("journal").open',
    "Read keeper letter",
  );
  assert.ok(
    (await a.evaluate('document.getElementById("pages").textContent')).includes(
      "猫儿又压着灯纸",
    ),
  );
  if (record) await wait(1500);
  await press(a, "Escape", "Escape");
  await capture(a);
  await down(a, 590, 560);
  await glide(a, 632, 563, true, 400);
  await until(a, "garden.story.found", "Cat reveals the paper");
  await up(a, 632, 563);
  await until(a, "!garden.story.paper.returning", "Paper finishes sliding out");
  await a.shot("story-cat");
  const cat = await a.evaluate(
    "garden.focus.cat.rig.ears.map(n=>({x:n.x,y:n.y,parent:n.parent===garden.focus.cat.rig.head}))",
  );
  assert.ok(cat.every((n) => n.parent && n.y === -6));
  // A missed drop is recoverable rather than losing the only story item.
  await dragObject(a, "paper", 810, 620);
  await until(a, "!garden.story.paper.returning", "Paper returns within reach");
  assert.equal(await a.evaluate("garden.story.wrapped"), false);
  await dragObject(a, "paper", 480, 552);
  await until(
    a,
    "garden.story.wrapped",
    "Paper is actually fitted to the lantern",
  );
  const o = await a.evaluate(
    "({x:garden.story.lantern.x,y:garden.story.lantern.y})",
  );
  await down(a, o.x, o.y - 60);
  await glide(a, 150, 480, true, 600);
  await until(a, "garden.story.lit", "The stove actually lights the lantern");
  await a.shot("story-light");
  const door = await a.evaluate(
    "({...garden.story.door, node:undefined,rig:undefined})",
  );
  await glide(a, door.x, door.y - 60, true, 600);
  await up(a, door.x, door.y - 60);
  await until(
    a,
    "garden.story.area==='court'&&!garden.transition",
    "Carry lantern through the doorway",
  );
  const hook = await a.evaluate("({...garden.story.hook})");
  await dragObject(a, "lantern", hook.x, hook.y + 114, 900);
  await until(a, "garden.story.hung", "Lantern handle meets the hook");
  await a.shot("story-court");
  assert.equal(
    await a.evaluate("garden.story.arrival"),
    0,
    "A lamp alone does not finish the story",
  );
  const align = await a.evaluate(
    "Math.hypot(garden.story.lantern.x-garden.story.hook.x,garden.story.lantern.y-114-garden.story.hook.y)",
  );
  assert.ok(
    align < 0.01,
    "Lantern handle is physically attached to the painted hook",
  );
  await go(a, "lodge");
  await down(a, 156, 509);
  await glide(a, 417, 410, true, 650);
  await until(a, "garden.focus.cup>.3", "Tea reaches the actual cup");
  await a.shot("story-tea");
  await glide(a, 156, 509, true, 600);
  await up(a, 156, 509);
  await until(
    a,
    "garden.story.complete",
    "Keeper returns after both lamp and tea are ready",
  );
  await a.shot("story-ending");
  await click(a, 1030, 529);
  await until(
    a,
    'document.getElementById("journal").open',
    "Read the returned letter",
  );
  const text = await a.evaluate('document.getElementById("pages").textContent');
  assert.ok(text.includes("多谢你替我留住这一点光"));
  assert.ok(text.includes("虚构"));
  if (record) await wait(1800);
  await a.shot("story-letter");
  await press(a, "Escape", "Escape");
  await go(a, "court");
  assert.ok(
    await a.evaluate(
      "garden.story.hung&&garden.story.lit&&garden.story.complete",
    ),
  );
  return {
    earRoots: cat,
    hookAlignment: align,
    complete: true,
    endingRead: await a.evaluate("garden.story.seenEnding"),
  };
}
module.exports = { glide, capture, go, dragObject, flow };
