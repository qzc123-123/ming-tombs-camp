const { launch, until, wait, assert, press } = require("./native-browser.cjs");
const { boot, open, close, mouse, at, click } = require("./native.cjs");
const { writeFileSync } = require("node:fs");
async function move(a, x, y) {
  const p = await at(a, x, y);
  await mouse(a, "mouseMoved", p.x, p.y);
}
(async () => {
  const a = await launch();
  try {
    const captured = process.env.MING_REQUIRE_CAPTURE === "1";
    await boot(a, 1440, 940, 1, "native-surfaces", captured);
    if (captured)
      assert.ok(
        await a.evaluate("!!document.pointerLockElement"),
        "Real pointer capture is required",
      );
    await a.evaluate("garden.recordCursor=true");
    await open(a, "yard");
    await click(a, 862, 441);
    const start = await a.evaluate("({...garden.pointer.world})");
    await until(
      a,
      `garden.motion.contact?.kind==='wheel'&&Math.hypot(garden.pointer.world.x-${start.x},garden.pointer.world.y-${start.y})>6`,
      "The rotating platform transports the player",
    );
    const wheel = await a.evaluate(
      '({pointer:{...garden.pointer.world},speed:garden.objects.find(o=>o.kind==="wheel").state.speed,contact:garden.motion.contact?.kind,screen:garden.worldToScreen(garden.pointer.world.x,garden.pointer.world.y),drawn:garden.cursorNode.visible})',
    );
    assert.equal(wheel.contact, "wheel");
    assert.ok(wheel.drawn, "The transported cursor is visible");
    assert.ok(
      Math.hypot(wheel.pointer.x - start.x, wheel.pointer.y - start.y) > 6,
      "The platform really transports the player",
    );
    assert.ok(
      ((wheel.pointer.x - 820) / 69) ** 2 +
        ((wheel.pointer.y - 441) / (69 * 0.37)) ** 2 <
        1.05,
      "The player stays on the spinning surface",
    );
    await a.shot("native-surface-wheel");
    await a.evaluate(
      `window.addEventListener('pointermove',e=>{window.surfaceInputBefore={p:{...garden.pointer.world},raw:{x:garden.motion.rawX,y:garden.motion.rawY},zoom:garden.camera.zoom};},{capture:true});window.addEventListener('pointermove',e=>{window.surfaceInputAfter={p:{...garden.pointer.world},raw:{x:e.clientX,y:e.clientY},dx:e.movementX,dy:e.movementY};});`,
    );
    const raw = await a.evaluate(
      "({x:garden.motion.rawX,y:garden.motion.rawY})",
    );
    const base = captured ? a.lastMouse : raw;
    await mouse(a, "mouseMoved", base.x + 9, base.y - 2);
    const input = await a.evaluate(
      "({before:surfaceInputBefore,after:surfaceInputAfter})",
    );
    const inputError = Math.hypot(
      input.after.p.x -
        input.before.p.x -
        (captured ? input.after.dx : input.after.raw.x - input.before.raw.x) /
          input.before.zoom,
      input.after.p.y -
        input.before.p.y -
        (captured ? input.after.dy : input.after.raw.y - input.before.raw.y) /
          input.before.zoom,
    );
    assert.ok(
      inputError < 0.01,
      "Transport adds no chase or delay to mouse input",
    );
    await move(a, 1050, 610);
    const left = await a.evaluate("({...garden.pointer.world})");
    await until(
      a,
      `!garden.motion.contact&&Math.hypot(garden.pointer.world.x-${left.x},garden.pointer.world.y-${left.y})>1`,
      "The player can leave with surface momentum",
    );
    const coast = await a.evaluate(
      "({p:{...garden.pointer.world},contact:garden.motion.contact?.kind,speed:Math.hypot(garden.motion.vx,garden.motion.vy)})",
    );
    assert.equal(coast.contact, undefined);
    const coastDistance = Math.hypot(coast.p.x - left.x, coast.p.y - left.y);
    assert.ok(
      coastDistance > 1 && coastDistance < 45,
      "Leaving retains a small, decaying surface velocity",
    );
    await close(a);
    await open(a, "yard");
    await move(a, 308, 524);
    const seatStart = await a.evaluate("({...garden.pointer.world})");
    await until(
      a,
      "garden.objects.find(o=>o.kind==='seesaw').state.angle.value<-.15",
      "Standing weight lowers the seat",
    );
    const down = await a.evaluate(
      '({angle:garden.objects.find(o=>o.kind==="seesaw").state.angle.value,p:{...garden.pointer.world},contact:garden.motion.contact?.kind})',
    );
    assert.ok(
      down.angle < -0.15 && down.p.y > seatStart.y + 10,
      "Standing on the left seat lowers it and carries the player",
    );
    assert.equal(down.contact, "seesaw");
    await a.shot("native-surface-seesaw");
    const right = await a.evaluate(
      '(()=>{const a=garden.objects.find(o=>o.kind==="seesaw").state.angle.value;return{x:385+77*Math.cos(a)+8*Math.sin(a),y:532+77*Math.sin(a)-8*Math.cos(a)}})()',
    );
    await move(a, right.x, right.y);
    await until(
      a,
      "garden.objects.find(o=>o.kind==='seesaw').state.angle.value>.15",
      "The opposite seat reverses the load",
    );
    const opposite = await a.evaluate(
      '({angle:garden.objects.find(o=>o.kind==="seesaw").state.angle.value,p:{...garden.pointer.world}})',
    );
    assert.ok(
      opposite.angle > 0.15 && opposite.p.y > right.y + 20,
      "Walking to the opposite seat reverses the load continuously",
    );
    await move(a, 1050, 610);
    await until(
      a,
      "Math.abs(garden.objects.find(o=>o.kind==='seesaw').state.angle.value)<.03&&!garden.motion.contact",
      "The unloaded seesaw returns to rest",
    );
    const returned = await a.evaluate(
      'garden.objects.find(o=>o.kind==="seesaw").state.angle.value',
    );
    assert.ok(
      Math.abs(returned) < 0.03,
      "The unloaded board returns naturally",
    );
    await press(a, "Escape", "Escape");
    await until(
      a,
      "!garden.room&&!garden.transition",
      "Exit from a moving surface",
    );
    assert.ok(
      await a.evaluate("Math.hypot(garden.motion.vx,garden.motion.vy)<.01"),
    );
    const report = {
      wheel,
      captured,
      start,
      inputError,
      coastDistance,
      seesaw: { down, opposite, returned },
      errors: a.errors,
    };
    writeFileSync(
      "/tmp/ming-native-surfaces-report.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(report);
    assert.equal(a.errors.length, 0);
  } finally {
    a.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
