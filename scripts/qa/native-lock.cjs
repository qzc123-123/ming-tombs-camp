const { launch, until, wait, press, assert } = require("./native-browser.cjs");
const { boot, mouse, open, close } = require("./native.cjs");
(async () => {
  const a = await launch();
  try {
    await boot(a, 1440, 940, 1, "native-lock", true);
    await wait(300);
    const capture = await a.evaluate("!!document.pointerLockElement");
    if (capture) {
      await mouse(a, "mouseMoved", 720, 470);
      const before = await a.evaluate("({...garden.pointer.world})");
      await mouse(a, "mouseMoved", 800, 500);
      const after = await a.evaluate("({...garden.pointer.world})");
      assert.ok(
        Math.abs(after.x - before.x - 80) < 0.01 &&
          Math.abs(after.y - before.y - 30) < 0.01,
        "locked input follows raw deltas",
      );
    }
    await open(a, "lodge");
    if (capture) {
      await mouse(a, "mouseMoved", 4000, 4000);
      assert.ok(
        await a.evaluate(
          "garden.pointer.x<innerWidth&&garden.pointer.y<innerHeight",
        ),
        "room pointer stays reachable",
      );
    }
    await a.call("Emulation.setDeviceMetricsOverride", {
      width: 1100,
      height: 750,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await wait(200);
    assert.ok(
      await a.evaluate(
        "garden.camera.zoom<1&&garden.worldToScreen(600,380).x>500&&garden.worldToScreen(600,380).x<600",
      ),
      "resize keeps scene centered",
    );
    await close(a);
    await press(a, "Escape", "Escape");
    await a.evaluate("document.exitPointerLock?.()");
    await wait(100);
    assert.ok(await a.evaluate("garden.cursorNode.visible===false"));
    assert.equal(a.errors.length, 0);
    console.log({
      relativeInput: capture ? "passed" : "unverified",
      reason: capture ? null : await a.evaluate("garden.captureFailure"),
      resize: "passed",
      fallback: "passed by native.cjs",
    });
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
