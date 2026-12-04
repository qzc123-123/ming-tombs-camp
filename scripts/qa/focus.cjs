process.env.MING_QA_FOCUS = "1";
const { launch, until, wait, assert, press } = require("./native-browser.cjs");
const { boot, mouse, at, click, down, up } = require("./native.cjs");
const { writeFileSync } = require("node:fs");
const q = (a, p) =>
  [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
async function move(a, x, y, held = false) {
  const p = await at(a, x, y);
  await mouse(a, "mouseMoved", p.x, p.y, held ? { buttons: 1 } : {});
}
async function pose(a) {
  return a.evaluate(
    `(()=>{const o=garden.focus.kettle,d=garden.drag;if(d?.o!==o)return null;const p=o.rig.body.toGlobal(new PIXI.Point(d.grab.x,d.grab.y-37));return{error:Math.hypot(p.x-garden.pointer.x,p.y-garden.pointer.y),x:o.x,y:o.y,angle:o.rig.body.rotation}})()`,
  );
}
(async () => {
  const a = await launch();
  try {
    const started = Date.now();
    await boot(a, 1600, 1000, 1, "focus-acceptance");
    const requireCapture = process.env.MING_REQUIRE_CAPTURE === "1";
    if (requireCapture) {
      await press(a, "l", "KeyL");
      await until(
        a,
        "!!document.pointerLockElement",
        "Optional pointer capture is really acquired",
      );
      // Pointer Lock recenters Chrome's native mouse. Establish the CDP mouse
      // coordinate after that warp before using the relative-coordinate driver.
      a.lastIsCaptured = true;
      await mouse(a, "mouseMoved", 800, 500);
      await wait(100);
      const before = await a.evaluate(
        "({...garden.pointer.world,zoom:garden.camera.zoom})",
      );
      await mouse(a, "mouseMoved", 810, 507);
      const after = await a.evaluate("({...garden.pointer.world})");
      assert.ok(
        Math.hypot(
          after.x - before.x - 10 / before.zoom,
          after.y - before.y - 7 / before.zoom,
        ) < 0.02,
        "Captured raw input follows the actual relative delta",
      );
    }
    assert.ok(
      await a.evaluate(
        'garden.focused&&garden.room==="walk:lodge"&&!garden.worldStack',
      ),
    );
    assert.ok(await a.evaluate("!window.MingWorldData&&garden.tiles.size===0"));
    assert.ok(
      await a.evaluate(
        'document.getElementById("book").hidden&&!document.getElementById("roomBack")',
      ),
    );
    const bootMs = Date.now() - started;
    await a.shot("focus-idle");
    // Select a particular pastry rather than advancing the first one in the plate.
    await a.evaluate(
      `window.focusPressTrace=[];document.getElementById('garden').addEventListener('pointerdown',e=>focusPressTrace.push({trusted:e.isTrusted,button:e.button,target:e.target.id,p:{...garden.pointer.world},hit:garden.hit(garden.pointer.world)?.o.kind,part:garden.hit(garden.pointer.world)?.part,locked:!!document.pointerLockElement}),true);`,
    );
    await click(a, 304, 464);
    if (requireCapture)
      console.log("[capture press]", await a.evaluate("focusPressTrace"));
    assert.deepEqual(await a.evaluate("garden.focus.cake"), [0, 0, 0, 0, 1]);
    await click(a, 304, 464);
    await click(a, 304, 464);
    assert.equal(
      await a.evaluate("garden.focus.cakes.rig.pieces[4].visible"),
      false,
    );
    await click(a, 236, 464);
    assert.deepEqual(await a.evaluate("garden.focus.cake"), [1, 0, 0, 0, 3]);
    await a.shot("focus-cake");
    // The cat transitions through touch and release, including fast re-touch.
    await down(a, 590, 560);
    await until(
      a,
      "garden.focus.cat.state.press.value>.8",
      "The cat responds to petting",
    );
    const catHead = await a.evaluate("garden.focus.cat.rig.head.y");
    await up(a, 590, 560);
    await wait(35);
    await down(a, 632, 563);
    await wait(90);
    await up(a, 632, 563);
    assert.ok(catHead < -39);
    await a.shot("focus-cat");
    await until(
      a,
      "garden.focus.cat.state.press.value<.1",
      "The cat eases back to rest",
    );
    // Rapid, reversed fan strokes and a release retain motion.
    await down(a, 929, 356);
    await move(a, 900, 387, true);
    await move(a, 872, 356, true);
    await up(a, 872, 356);
    const fan = await a.evaluate(
      "({speed:garden.focus.fan.state.speed,phase:garden.focus.fan.state.phase})",
    );
    assert.ok(Math.abs(fan.speed) > 3);
    await until(
      a,
      `Math.abs(garden.focus.fan.state.phase-${fan.phase})>.2&&Math.abs(garden.focus.fan.state.speed)<${Math.abs(fan.speed)}`,
      "The released rotor advances and slows",
    );
    const fanAfter = await a.evaluate(
      "({speed:garden.focus.fan.state.speed,phase:garden.focus.fan.state.phase})",
    );
    assert.ok(
      Math.abs(fanAfter.speed) < Math.abs(fan.speed) &&
        Math.abs(fanAfter.phase - fan.phase) > 0.2,
    );
    // Catch the lantern, pull it sideways, then let its real hinge swing freely.
    await down(a, 370, 140);
    await move(a, 300, 150, true);
    await until(
      a,
      "garden.focus.lampMotion.value>.35",
      "Pulling changes the lantern angle",
    );
    await up(a, 300, 150);
    const lamp = await a.evaluate("garden.focus.lampMotion.value");
    await until(
      a,
      "garden.focus.lampMotion.value<-.02",
      "Released lantern crosses its rest position",
    );
    await a.shot("focus-lamp");
    // The handle stays attached to the mouse at input time and throughout lift/tilt.
    await down(a, 156, 509);
    await until(
      a,
      "garden.drag?.o===garden.focus.kettle",
      "The kettle can be picked up",
    );
    let grabError = 0;
    for (let i = 0; i < 24; i++) {
      await move(
        a,
        156 + ((417 - 156) * (i + 1)) / 24,
        509 + ((410 - 509) * (i + 1)) / 24,
        true,
      );
      const p = await pose(a);
      grabError = Math.max(grabError, p?.error ?? 1e6);
      await wait(7);
    }
    assert.ok(grabError < 0.02, `Grab error ${grabError}`);
    await until(a, "garden.focus.cup>.26", "Tea lands in the cup");
    const tea = await a.evaluate(
      "({cup:garden.focus.cup,drops:garden.focus.drops.length,angle:garden.focus.kettle.rig.body.rotation})",
    );
    assert.ok(tea.drops > 0 && tea.angle < -0.3);
    await a.shot("focus-tea");
    await move(a, 650, 430, true);
    const beforeTail = await a.evaluate("garden.focus.cup");
    await until(
      a,
      `garden.focus.cup>${beforeTail}`,
      "Emitted tea keeps falling after the pour stops",
    );
    await until(
      a,
      "garden.focus.drops.length===0",
      "The last emitted drops finish their flight",
    );
    const afterTail = await a.evaluate("garden.focus.cup");
    assert.ok(
      afterTail > beforeTail,
      "Already emitted drops keep falling after the pour stops",
    );
    const dropped = await pose(a);
    await up(a, 650, 430);
    await until(
      a,
      "!garden.drag&&!garden.focus.kettle.state.returning",
      "The freely placed kettle settles",
    );
    const placed = await a.evaluate(
      "({x:garden.focus.kettle.x,y:garden.focus.kettle.y})",
    );
    assert.ok(
      placed.x > 500,
      "A kettle can be placed away from its original stand",
    );
    const cupBefore = await a.evaluate("garden.focus.cup");
    await click(a, 380, 469);
    assert.ok(
      await a.evaluate(`garden.focus.cup<${cupBefore}`),
      "The filled cup can be drunk",
    );
    // Rapid re-grab during settling must preserve the local grab point too.
    const k = await a.evaluate(
      "({x:garden.focus.kettle.x,y:garden.focus.kettle.y})",
    );
    await down(a, k.x + 6, k.y - 65);
    await move(a, k.x + 50, k.y - 100, true);
    await up(a, k.x + 50, k.y - 100);
    await wait(45);
    const catching = await a.evaluate(
      "(()=>{const o=garden.focus.kettle;return{x:o.x,y:o.y}})()",
    );
    await down(a, catching.x + 8, catching.y - 28);
    await move(a, 590, 470, true);
    const recatch = await pose(a);
    assert.ok(recatch && recatch.error < 0.02);
    await up(a, 590, 470);
    await until(a, "!garden.drag", "Release after a second grab");
    // Sitting is temporary: movement returns the native mouse immediately.
    await click(a, 870, 580);
    assert.ok(await a.evaluate("garden.focus.seated"));
    await move(a, 970, 580);
    await until(a, "!garden.focus.seated", "Moving stands up");
    // The only book opens a short cultural note, without travel/quest navigation.
    await click(a, 1030, 529);
    await until(a, 'document.getElementById("journal").open', "The book opens");
    assert.equal(
      await a.evaluate(
        'document.querySelectorAll("[data-travel],[data-answer],[data-page]").length',
      ),
      0,
    );
    await press(a, "Escape", "Escape");
    await until(
      a,
      '!document.getElementById("journal").open',
      "The book closes",
    );
    await press(a, "Escape", "Escape");
    assert.equal(await a.evaluate("garden.room"), "walk:lodge");
    // Scrolling cannot accidentally displace this single canvas.
    const camera = await a.evaluate("({...garden.camera})");
    await a.call("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      x: 800,
      y: 500,
      deltaX: 500,
      deltaY: 500,
    });
    await wait(80);
    assert.deepEqual(await a.evaluate("({...garden.camera})"), camera);
    // Wide PC and fractional / Retina displays remain filled and hit positions match.
    const displays = [];
    for (const [w, h, dpr] of [
      [1920, 1080, 2],
      [1440, 900, 1.25],
      [2560, 1080, 1],
      [1100, 750, 3],
    ]) {
      await a.call("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: dpr,
        mobile: false,
      });
      await until(
        a,
        `garden.app.canvas.width===${w * dpr}&&garden.app.canvas.height===${h * dpr}`,
        "Native canvas pixel density",
      );
      const display = await a.evaluate(
        "({dpr:devicePixelRatio,pixels:[garden.app.canvas.width,garden.app.canvas.height],view:[innerWidth,innerHeight],bounds:garden.focusBackground.getBounds(),center:garden.worldToScreen(600,380)})",
      );
      assert.ok(
        display.bounds.minX <= 0.1 &&
          display.bounds.minY <= 0.1 &&
          display.bounds.maxX >= w - 0.1 &&
          display.bounds.maxY >= h - 0.1,
        "Artwork covers the viewport without a mirrored strip",
      );
      assert.ok(
        Math.hypot(display.center.x - w / 2, display.center.y - h / 2) < 0.01,
      );
      displays.push(display);
      await click(a, 270, 464);
      await a.shot(`focus-display-${dpr}`);
    }
    await a.call("Emulation.setDeviceMetricsOverride", {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await until(
      a,
      "garden.app.canvas.width===3840&&garden.app.canvas.height===2160&&garden.viewport.w===1920&&garden.viewport.h===1080&&garden.app.renderer.resolution===2",
      "The 4K viewport is applied before the input window",
    );
    const heldKettle = await a.evaluate(
      "({x:garden.focus.kettle.x+8,y:garden.focus.kettle.y-28})",
    );
    await down(a, heldKettle.x, heldKettle.y);
    await until(
      a,
      "garden.drag?.o===garden.focus.kettle",
      "Continuous manipulation performance window",
    );
    await a.evaluate(
      "garden.frameTimes=[];garden.metrics.inputToFrame=[];garden.metrics.cpu=[];garden.metrics.inputCpu=[];garden.metrics.dispatchDelay=[]",
    );
    const performanceSamples = process.env.MING_SWIFTSHADER === "1" ? 40 : 300;
    for (let i = 0; i < performanceSamples; i++) {
      await mouse(
        a,
        "mouseMoved",
        960 + Math.sin(i * 0.13) * 720,
        540 + Math.cos(i * 0.17) * 350,
        { buttons: 1 },
      );
      await wait(11);
    }
    const stats = await a.evaluate(
      '({frames:garden.frameTimes,cpu:garden.metrics.cpu,input:garden.metrics.inputToFrame,inputCpu:garden.metrics.inputCpu,dispatch:garden.metrics.dispatchDelay,gpu:garden.gpu,resources:performance.getEntriesByType("resource").filter(e=>e.name.includes("world-art-data")).length})',
    );
    const report = {
      scope: "one tea lodge canvas",
      realCaptureVerified: requireCapture,
      gpu: stats.gpu,
      bootMs,
      grabError,
      recatchError: recatch.error,
      food: "chosen pastry; actual bite masks",
      cat: "pet, release, retouch",
      fan: { before: fan, after: fanAfter },
      lamp,
      tea: { ...tea, tailAdded: afterTail - beforeTail, placed },
      displays,
      worldAtlasRequests: stats.resources,
      frameMs: {
        p95: q(stats.frames, 0.95),
        p99: q(stats.frames, 0.99),
        max: Math.max(...stats.frames),
      },
      inputP95: q(stats.input, 0.95),
      cpuP95: q(stats.cpu, 0.95),
      immediateSubmissionCpuP95: q(stats.inputCpu, 0.95),
      dispatchP95: q(stats.dispatch, 0.95),
      performanceWindow:
        "Continuous held kettle movement, with bounded input-time submission",
      longFrames: stats.frames.filter((n) => n > 50).length,
      errors: a.errors,
    };
    writeFileSync(
      "/tmp/ming-focus-report.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(report);
    assert.equal(a.errors.length, 0);
    assert.equal(stats.resources, 0);
    if (process.env.MING_SWIFTSHADER !== "1") {
      assert.ok(report.frameMs.p95 < 18 && report.frameMs.p99 < 20);
      assert.ok(report.inputP95 < 16 && report.cpuP95 < 8);
      assert.equal(report.longFrames, 0);
    }
    await a.shot("focus-final");
  } catch (e) {
    console.error("Browser errors:", a.errors);
    try {
      await a.shot("focus-failure");
      console.error(
        await a.evaluate(
          "({drag:garden.drag?.type,cup:garden.focus?.cup,pointer:garden.pointer.world,errors:window.onerror})",
        ),
      );
    } catch {}
    throw e;
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
