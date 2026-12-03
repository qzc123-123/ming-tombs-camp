const { launch, until, assert } = require("./native-browser.cjs");
const { boot, open, close } = require("./native.cjs");
const { writeFileSync } = require("node:fs");

(async () => {
  const a = await launch();
  const samples = [];
  try {
    await boot(a, 1440, 940, 1, "native-display");
    await open(a, "lodge");
    const before = await a.evaluate("({...garden.camera})");
    for (const density of [2, 1.25, 3, 1]) {
      await a.call("Emulation.setDeviceMetricsOverride", {
        width: 1100,
        height: 750,
        deviceScaleFactor: density,
        mobile: false,
      });
      const pixels = [Math.round(1100 * density), Math.round(750 * density)];
      await until(
        a,
        `garden.app.canvas.width===${pixels[0]}&&garden.app.canvas.height===${pixels[1]}&&garden.app.renderer.resolution===${density}`,
        `Canvas matches the physical screen at ${density}x`,
      );
      const sample = await a.evaluate(
        "({density:devicePixelRatio,pixels:[garden.app.canvas.width,garden.app.canvas.height],camera:{...garden.camera},center:garden.worldToScreen(600,380)})",
      );
      samples.push(sample);
      assert.ok(
        Math.hypot(sample.center.x - 550, sample.center.y - 375) < 0.01,
      );
      if (samples.length > 1)
        assert.deepEqual(sample.camera, samples[0].camera);
      if (density === 3) await a.shot("native-display-3x");
    }
    await close(a);
    const outside = await a.evaluate("({...garden.camera})");
    assert.equal(outside.zoom, 1);
    assert.equal(before.zoom > 1, true);
    assert.equal(a.errors.length, 0);
    const report = {
      gpu: await a.evaluate("garden.gpu"),
      samples,
      outside,
      errors: a.errors,
    };
    writeFileSync(
      "/tmp/ming-native-display-report.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(report);
  } finally {
    a.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
