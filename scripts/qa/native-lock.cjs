const {
  launch,
  until,
  wait,
  press,
  assert,
  pointClick,
} = require("./native-browser.cjs");
const { boot, mouse, open, close } = require("./native.cjs");
const { writeFileSync } = require("node:fs");
const reportPath =
  process.env.MING_CAPTURE_REPORT || "/tmp/ming-native-capture-report.json";

(async () => {
  let a;
  const report = {
    platform: process.platform,
    headful: process.env.MING_HEADFUL === "1",
    required: process.env.MING_REQUIRE_CAPTURE === "1",
    relativeInput: "unverified",
    captureRelease: "unverified",
    captureReentry: "unverified",
    journalReturn: "unverified",
    roomBounds: "unverified",
    resize: "unverified",
  };
  try {
    a = await launch();
    console.log("[capture] Browser started");
    report.browser = await a.call("Browser.getVersion");
    console.log("[capture] Entering garden");
    await boot(a, 1440, 940, 1, "native-lock", true);
    await wait(300);
    const capture = await a.evaluate("!!document.pointerLockElement");
    report.captured = capture;
    report.gpu = await a.evaluate("garden.gpu");
    report.reason = capture ? null : await a.evaluate("garden.captureFailure");
    console.log("[capture] Acquired:", capture, report.reason);
    if (report.required)
      assert.ok(capture, "Capture is required: " + report.reason);
    if (capture) {
      console.log("[capture] Checking relative movement");
      await a.evaluate(
        'window.rawMoves=[];window.addEventListener("pointermove",e=>rawMoves.push({dx:e.movementX,dy:e.movementY,trusted:e.isTrusted}));',
      );
      await mouse(a, "mouseMoved", 720, 470);
      const before = await a.evaluate("({...garden.pointer.world})");
      await mouse(a, "mouseMoved", 800, 500);
      const after = await a.evaluate("({...garden.pointer.world})");
      report.motion = {
        before,
        after,
        event: await a.evaluate("rawMoves.at(-1)"),
      };
      assert.ok(
        Math.abs(after.x - before.x - 80) < 0.01 &&
          Math.abs(after.y - before.y - 30) < 0.01,
        "Locked input follows raw deltas",
      );
      assert.equal(report.motion.event.trusted, true);
      report.relativeInput = "passed";
    }
    await open(a, "lodge");
    console.log("[capture] Entered lodge");
    if (capture) {
      await mouse(a, "mouseMoved", 4000, 4000);
      assert.ok(
        await a.evaluate(
          "garden.pointer.x<innerWidth&&garden.pointer.y<innerHeight",
        ),
        "Room pointer remains inside viewport",
      );
      report.roomBounds = "passed";
      await a.shot("native-captured");
    }
    await a.call("Emulation.setDeviceMetricsOverride", {
      width: 1100,
      height: 750,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await until(
      a,
      "innerWidth===1100&&innerHeight===750&&garden.camera.zoom<1&&Math.abs(garden.worldToScreen(600,380).x-550)<1&&garden.app.canvas.width===2200&&garden.app.canvas.height===1500",
      "Resize keeps scene centered",
    );
    report.resizedViewport = await a.evaluate(
      "({width:innerWidth,height:innerHeight,pixels:[garden.app.canvas.width,garden.app.canvas.height],resolution:garden.app.renderer.resolution,camera:{...garden.camera}})",
    );
    report.resize = "passed";
    await a.shot("native-captured-resized");
    await close(a);
    console.log("[capture] Returned outside");
    if (capture) {
      const beforePanel = await a.evaluate("({...garden.pointer.world})");
      await press(a, "m", "KeyM");
      await until(
        a,
        'document.getElementById("journal").open&&!document.pointerLockElement',
        "Journal releases capture for UI input",
      );
      await pointClick(a, 'document.querySelector("#journal .close")');
      await until(
        a,
        '!document.getElementById("journal").open&&!!document.pointerLockElement',
        "Closing the journal restores capture",
      );
      const afterPanel = await a.evaluate("({...garden.pointer.world})");
      assert.ok(
        Math.hypot(afterPanel.x - beforePanel.x, afterPanel.y - beforePanel.y) <
          0.1,
        "Journal returns to the same world position",
      );
      report.journalReturn = "passed";
      console.log("[capture] Journal returned to captured world position");
    }
    await press(a, "Escape", "Escape");
    if (capture) {
      await until(a, "!document.pointerLockElement", "Escape releases capture");
      report.captureRelease = "passed";
      console.log("[capture] Escape released capture");
      await wait(1100);
      await press(a, "l", "KeyL");
      await until(a, "!!document.pointerLockElement", "L re-enters capture");
      report.captureReentry = "passed";
      console.log("[capture] L restored capture");
      await press(a, "Escape", "Escape");
      await until(
        a,
        "!document.pointerLockElement",
        "Second escape releases capture",
      );
    }
    await wait(100);
    assert.ok(await a.evaluate("garden.cursorNode.visible===false"));
    assert.equal(a.errors.length, 0);
    report.errors = a.errors;
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.failure = error.message;
    report.errors = a ? a.errors : [];
    if (a)
      report.stateAtFailure = await a
        .evaluate(
          "({focused:document.hasFocus(),visibility:document.visibilityState,captured:!!document.pointerLockElement,entered:window.garden?.entered,frames:window.garden?.metrics?.frames,reason:window.garden?.captureFailure,viewport:{width:innerWidth,height:innerHeight},camera:{...window.garden?.camera}})",
        )
        .catch((e) => ({ failure: e.message }));
    if (a) await a.shot("native-capture-failure").catch(() => {});
    throw error;
  } finally {
    writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
    if (a) {
      await a.evaluate("document.exitPointerLock?.()").catch(() => {});
      a.close();
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
