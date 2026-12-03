const { launch, wait, assert } = require("./native-browser.cjs");
const { boot, mouse, open, close } = require("./native.cjs");
const fs = require("node:fs");
const q = (a, p) =>
  [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
(async () => {
  const a = await launch();
  try {
    await boot(a, 1920, 1080, 2, "native-retina");
    await a.evaluate(
      "garden.frameTimes=[];garden.metrics.inputToFrame=[];garden.metrics.cpu=[]",
    );
    for (let i = 0; i < 220; i++) {
      await mouse(
        a,
        "mouseMoved",
        960 + Math.sin(i * 0.11) * 600,
        540 + Math.cos(i * 0.17) * 310,
      );
      if (i % 36 === 0)
        await a.call("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          x: 960,
          y: 540,
          deltaX: 450,
          deltaY: -120,
        });
      await wait(9);
    }
    const r = await a.evaluate(
      "({frames:garden.frameTimes,cpu:garden.metrics.cpu,input:garden.metrics.inputToFrame,tiles:garden.tiles.size,visibleTiles:[...garden.tiles.values()].filter(t=>t.visible).length,gpu:garden.gpu,pixels:[garden.app.canvas.width,garden.app.canvas.height]})",
    );
    const report = {
      gpu: r.gpu,
      viewport: [1920, 1080],
      canvasPixels: r.pixels,
      frameMs: {
        p50: q(r.frames, 0.5),
        p95: q(r.frames, 0.95),
        p99: q(r.frames, 0.99),
        max: Math.max(...r.frames),
      },
      inputToRenderSubmissionP95: q(r.input, 0.95),
      cpuP95: q(r.cpu, 0.95),
      longFramesOver50ms: r.frames.filter((n) => n > 50).length,
      tiles: r.tiles,
      visibleTiles: r.visibleTiles,
      errors: a.errors,
    };
    await a.evaluate('garden.travel("sacred")');
    await wait(100);
    await a.shot("native-retina");
    await open(a, "pot");
    await wait(200);
    await a.shot("native-retina-pot");
    await close(a);
    fs.writeFileSync(
      "/tmp/ming-native-retina-report.json",
      JSON.stringify(report, null, 2),
    );
    console.log(report);
    assert.equal(a.errors.length, 0);
    assert.ok(report.frameMs.p95 < 18, "4K active frame P95");
    assert.ok(report.frameMs.p99 < 20, "4K active frame P99");
    assert.ok(
      report.inputToRenderSubmissionP95 < 16,
      "4K input to submission P95",
    );
    assert.ok(report.cpuP95 < 8, "4K frame CPU budget");
    assert.equal(report.longFramesOver50ms, 0, "4K long frames");
    assert.equal(r.pixels[0], 3840);
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
