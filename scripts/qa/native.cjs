const {
  launch,
  until,
  pointClick,
  wait,
  assert,
  press,
} = require("./native-browser.cjs");
const fs = require("node:fs");
const origin = process.env.MING_QA_ORIGIN || "http://127.0.0.1:8202";
const page = process.env.MING_QA_PAGE || "/native/index.html";
const percentile = (a, q) =>
  [...a].sort((x, y) => x - y)[
    Math.min(a.length - 1, Math.floor(a.length * q))
  ] || 0;
async function boot(
  a,
  width = 1440,
  height = 940,
  dpr = 1,
  room = "native-qa",
  capture = false,
) {
  await a.call("Runtime.enable");
  await a.call("Network.enable");
  await a.call("Page.enable");
  await a.call("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: dpr,
    mobile: false,
  });
  await a.call("Page.navigate", {
    url:
      origin +
      page +
      "?room=" +
      room +
      (process.env.MING_QA_FOCUS === "1" ? "" : "&mode=world"),
  });
  await until(a, "window.garden?.ready", "GPU startup");
  await pointClick(a, 'document.getElementById("enter")');
  await wait(150);
  if (!capture) await a.evaluate("document.exitPointerLock?.()");
  await wait(150);
}
async function mouse(a, type, x, y, extra = {}) {
  if (a.lastIsCaptured) {
    x = Math.round(x);
    y = Math.round(y);
  }
  await a.call("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    ...(type === "mouseMoved" ? {} : { button: "left", clickCount: 1 }),
    ...extra,
  });
  a.lastMouse = { x, y };
}
async function at(a, x, y) {
  const p = await a.evaluate(
    `(()=>{const target=garden.worldToScreen(${x},${y}),screen=garden.worldToScreen(garden.pointer.world.x,garden.pointer.world.y);return{target,screen,locked:!!document.pointerLockElement,virtual:!!garden.motion?.virtual,raw:{x:garden.motion?.rawX??garden.pointer.x,y:garden.motion?.rawY??garden.pointer.y}}})()`,
  );
  a.lastIsCaptured = p.locked;
  if (p.locked) {
    const raw = a.lastMouse || p.raw;
    return {
      x: raw.x + p.target.x - p.screen.x,
      y: raw.y + p.target.y - p.screen.y,
    };
  }
  return p.target;
}
async function down(a, x, y) {
  const p = await at(a, x, y);
  await mouse(a, "mouseMoved", p.x, p.y);
  if (
    process.env.MING_QA_FOCUS === "1" &&
    process.env.MING_REQUIRE_CAPTURE === "1"
  )
    await until(
      a,
      `Math.hypot(garden.pointer.world.x-${x},garden.pointer.world.y-${y})<2`,
      "The captured raw move is delivered before pressing",
    );
  await mouse(a, "mousePressed", p.x, p.y);
  return p;
}
async function up(a, x, y) {
  const p = await at(a, x, y);
  await mouse(a, "mouseReleased", p.x, p.y);
}
async function click(a, x, y) {
  await down(a, x, y);
  await up(a, x, y);
}
async function drag(a, from, to, steps = 24) {
  await down(a, ...from);
  for (let i = 1; i <= steps; i++) {
    const p = await at(
      a,
      from[0] + ((to[0] - from[0]) * i) / steps,
      from[1] + ((to[1] - from[1]) * i) / steps,
    );
    await mouse(a, "mouseMoved", p.x, p.y, { buttons: 1 });
    await wait(8);
  }
  await up(a, ...to);
}
async function open(a, id) {
  await a.evaluate(`garden.enterRoom('${id}',{x:600,y:530})`);
  await until(
    a,
    `garden.room==='walk:${id}'&&!garden.transition`,
    "enter " + id,
  );
}
async function close(a) {
  await a.evaluate("garden.leaveRoom()");
  await until(a, "!garden.room&&!garden.transition", "return to garden");
}
async function main() {
  const a = await launch();
  try {
    await boot(a);
    const gpu = await a.evaluate("garden.gpu");
    assert.ok(/Apple|ANGLE|NVIDIA|AMD|Intel|Mesa/i.test(gpu));
    // Event dispatch through Chrome, checking same-event pointer state rather than a target chase.
    let maxError = 0;
    for (let i = 0; i < 20; i++) {
      const x = 300 + i * 31,
        y = 380 + Math.sin(i) * 80;
      await mouse(a, "mouseMoved", x, y);
      const e = await a.evaluate(
        `Math.hypot(garden.pointer.world.x-garden.screenToWorld(${x},${y}).x,garden.pointer.world.y-garden.screenToWorld(${x},${y}).y)`,
      );
      maxError = Math.max(maxError, e);
    }
    assert.ok(maxError < 0.01, "pointer must update directly");
    await click(a, 380, 442);
    await wait(90);
    assert.ok(
      await a.evaluate(
        'Math.abs(garden.objects.find(o=>o.kind==="fan").state.speed)>7',
      ),
      "fan responds with angular momentum",
    );
    const before = await a.evaluate(
      'garden.objects.find(o=>o.kind==="fan").rig.rotor.rotation',
    );
    await wait(90);
    assert.notEqual(
      await a.evaluate(
        'garden.objects.find(o=>o.kind==="fan").rig.rotor.rotation',
      ),
      before,
    );
    await down(a, 235, 666);
    await wait(200);
    assert.ok(
      await a.evaluate(
        'garden.objects.find(o=>o.kind==="seesaw").rig.plank.rotation<-.12',
      ),
    );
    await up(a, 235, 666);
    await wait(100);
    assert.ok(
      await a.evaluate(
        'garden.objects.find(o=>o.kind==="seesaw").state.angle.velocity!==0',
      ),
      "release retains spring velocity",
    );
    await drag(a, [630, 635], [760, 594]);
    await wait(40);
    assert.ok(
      await a.evaluate(
        "Math.hypot(garden.ball.body.velocity.x,garden.ball.body.velocity.y)>1",
      ),
      "release throws real body",
    );
    await click(a, 682, 408);
    assert.equal(await a.evaluate("garden.drag?.type"), "carry");
    const grip = await a.evaluate("({...garden.drag.offset})");
    const p = await at(a, 600, 400);
    await mouse(a, "mouseMoved", p.x, p.y);
    await wait(30);
    assert.ok(
      await a.evaluate(
        `Math.hypot(garden.kettle.x-(600-(${grip.x})),garden.kettle.y-(400-(${grip.y})))<.1`,
      ),
    );
    await click(a, 600, 400);
    assert.equal(await a.evaluate("garden.drag"), null);
    await mouse(a, "mouseMoved", 720, 470);
    await mouse(a, "mousePressed", 720, 470, { button: "right" });
    await mouse(a, "mouseMoved", 790, 470, { buttons: 2 });
    assert.equal(await a.evaluate("garden.wheel?.selected"), 2);
    await mouse(a, "mouseReleased", 790, 470, { button: "right" });
    assert.equal(
      await a.evaluate("garden.cursorNode.expression?.kind"),
      "heart",
    );
    const outside = await a.evaluate(
      "({cx:garden.camera.x,cy:garden.camera.y,count:garden.objects.length})",
    );
    const rooms = [
      "lodge",
      "kiln",
      "pot",
      "timber",
      "drum",
      "library",
      "tower",
      "boat",
      "yard",
      "rubbing",
      "stars",
      "vault",
      "theater",
      "game",
    ];
    for (const id of rooms) {
      await open(a, id);
      await a.shot("native-room-" + id);
      if (id === "lodge") {
        for (let i = 0; i < 15; i++) await click(a, 330, 477);
        assert.ok(await a.evaluate("garden.roomState.bites===15"));
        await down(a, 602, 570);
        await wait(200);
        assert.ok(
          await a.evaluate(
            'garden.objects.find(o=>o.kind==="cat").state.press.value>.5',
          ),
        );
        await up(a, 602, 570);
      }
      if (id === "pot") {
        await click(a, 250, 650);
        await click(a, 300, 466);
        await click(a, 930, 375);
        await wait(600);
        assert.ok(
          await a.evaluate(
            "garden.roomState.heat>0&&garden.roomState.plum>0&&garden.roomState.peel>0",
          ),
        );
        await click(a, 935, 600);
        assert.ok(await a.evaluate('garden.profile.done.has("folk:pot")'));
      }
      if (id === "timber") {
        await drag(a, [340, 590], [650, 545]);
        assert.ok(await a.evaluate("garden.roomState.placed"));
        await click(a, 870, 589);
        await wait(500);
        assert.ok(await a.evaluate('garden.profile.done.has("walk:timber")'));
      }
      if (id === "library") {
        for (const [x, to] of [
          [350, 300],
          [600, 480],
          [850, 660],
        ])
          await drag(a, [x, 570], [to, 260]);
        assert.ok(await a.evaluate("garden.roomState.archived.size===3"));
      }
      if (id === "drum") {
        for (const [x, y] of [
          [330, 500],
          [830, 514],
          [605, 520],
        ])
          await click(a, x, y);
        assert.ok(await a.evaluate('garden.profile.done.has("walk:drum")'));
      }
      if (id === "stars") {
        await drag(a, [600, 380], [480, 275]);
        assert.ok(await a.evaluate('garden.profile.done.has("toy:star")'));
      }
      if (id === "vault") {
        await click(a, 230, 644);
        assert.ok(await a.evaluate("garden.roomState.holding"));
        for (const [x, y] of [
          [435, 260],
          [676, 403],
          [822, 531],
        ])
          await click(a, x, y);
        assert.ok(await a.evaluate("garden.roomState.found.size===3"));
        await click(a, 600, 460);
        await wait(600);
        assert.ok(
          await a.evaluate(
            "garden.roomState.open&&garden.roomState.opening.value>.6",
          ),
        );
      }
      if (id === "rubbing") {
        await down(a, 350, 315);
        for (let row = 0; row < 7; row++)
          for (let col = 0; col < 13; col++) {
            const p = await at(a, 350 + col * 40, 310 + row * 30);
            await mouse(a, "mouseMoved", p.x, p.y, { buttons: 1 });
          }
        await up(a, 830, 490);
        assert.ok(await a.evaluate("garden.roomState.cells.size>290"));
      }
      if (id === "theater") {
        assert.ok(
          !(await a.evaluate('garden.profile.done.has("toy:theater")')),
        );
        for (const [x, y] of [
          [365, 235],
          [805, 255],
          [650, 440],
        ]) {
          const start = await a.evaluate(
            '({x:garden.objects.find(o=>o.kind==="puppet").x,y:garden.objects.find(o=>o.kind==="puppet").y})',
          );
          await drag(a, [start.x, start.y], [x, y]);
        }
        assert.ok(await a.evaluate('garden.profile.done.has("toy:theater")'));
      }
      if (id === "game") {
        assert.ok(!(await a.evaluate('garden.profile.done.has("toy:game")')));
        for (let i = 0; i < 8; i++) {
          const index = await a.evaluate(
            "garden.roomState.finished?-1:garden.roomState.cells.findIndex(v=>!v)",
          );
          if (index < 0) break;
          await click(
            a,
            440 + (index % 3) * 160,
            287 + Math.floor(index / 3) * 116,
          );
          await wait(480);
        }
        assert.ok(await a.evaluate("garden.roomState.finished"));
      }
      await close(a);
    }
    assert.equal(
      await a.evaluate("garden.objects.length"),
      outside.count,
      "room nodes do not leak into world",
    );
    await a.evaluate('garden.travel("sacred")');
    const ship = await a.evaluate(
      '(()=>{const o=garden.objects.find(o=>o.id==="river-skiff");return{x:o.x,y:o.y}})()',
    );
    await click(a, ship.x, ship.y - 12);
    assert.ok(
      await a.evaluate(
        '!!garden.ride&&garden.objects.find(o=>o.id==="river-skiff").hidden',
      ),
    );
    await wait(200);
    await press(a, "e", "KeyE");
    await until(a, "!garden.ride", "jump from boat");
    assert.ok(
      await a.evaluate(
        '!document.body.classList.contains("riding")&&garden.objects.filter(o=>o.kind==="water-gate").every(o=>o.removed)',
      ),
    );
    // A far, negative coordinate must render terrain and release old tiles.
    await a.evaluate(
      "garden.camera.x=15000;garden.camera.y=11000;garden.pointer.world=garden.screenToWorld(720,520)",
    );
    await wait(200);
    assert.ok(await a.evaluate("garden.tiles.size>8&&garden.tiles.size<40"));
    await a.shot("native-infinite");
    await a.evaluate(
      'garden.travel("sacred");garden.frameTimes=[];garden.metrics.inputToFrame=[];garden.metrics.cpu=[]',
    );
    await wait(400);
    // Continuous real input and camera scrolling; no idle-only FPS claim.
    for (let i = 0; i < 240; i++) {
      const x = 720 + Math.sin(i * 0.09) * 390,
        y = 470 + Math.cos(i * 0.13) * 245;
      await mouse(a, "mouseMoved", x, y);
      if (i % 40 === 0)
        await a.call("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          x: 720,
          y: 470,
          deltaX: 90,
          deltaY: 0,
        });
      await wait(8);
    }
    const raw = await a.evaluate(
      "({frames:garden.frameTimes,input:garden.metrics.inputToFrame,cpu:garden.metrics.cpu,gpu:garden.gpu,objects:garden.objects.length,tiles:garden.tiles.size,dpr:devicePixelRatio})",
    );
    const report = {
      gpu,
      viewport: [1440, 940],
      maxPointerError: maxError,
      samples: raw.input.length,
      frameMs: {
        p50: percentile(raw.frames, 0.5),
        p95: percentile(raw.frames, 0.95),
        p99: percentile(raw.frames, 0.99),
        max: Math.max(...raw.frames),
      },
      inputToRenderSubmissionMs: {
        p50: percentile(raw.input, 0.5),
        p95: percentile(raw.input, 0.95),
      },
      cpuMs: { p50: percentile(raw.cpu, 0.5), p95: percentile(raw.cpu, 0.95) },
      longFramesOver50ms: raw.frames.filter((v) => v > 50).length,
      errors: a.errors,
    };
    fs.writeFileSync(
      "/tmp/ming-native-report.json",
      JSON.stringify(report, null, 2),
    );
    console.log(JSON.stringify(report, null, 2));
    assert.equal(a.errors.length, 0);
    assert.ok(report.frameMs.p95 < 18, "active frame p95");
    assert.ok(report.frameMs.p99 < 20, "active frame p99");
    assert.ok(report.inputToRenderSubmissionMs.p95 < 16, "active input p95");
    assert.ok(report.cpuMs.p95 < 8, "frame CPU budget");
    assert.equal(report.longFramesOver50ms, 0, "long frames");
    await a.shot("native-final");
  } catch (e) {
    console.error("Browser errors:", a.errors);
    throw e;
  } finally {
    a.close();
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { boot, mouse, at, click, down, up, drag, open, close };
