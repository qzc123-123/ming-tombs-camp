const { launch, until, wait, assert } = require("./native-browser.cjs");
const { boot, click, down, up, mouse, at, open } = require("./native.cjs");
const { writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a);
    await click(a, 774, 510);
    assert.equal(
      await a.evaluate("garden.objects.find(o=>o.plant===0).state.level"),
      0,
      "Touching a plant does not grow it",
    );
    await down(a, 718, 563);
    let p = await at(a, 774, 510);
    await mouse(a, "mouseMoved", p.x, p.y, { buttons: 1 });
    await until(
      a,
      "garden.objects.find(o=>o.plant===0).state.level>0",
      "Water droplets reach the flower",
    );
    await a.shot("native-water-garden");
    await up(a, 774, 510);
    await open(a, "kiln");
    await click(a, 760, 550);
    assert.equal(
      await a.evaluate("garden.roomState.steam"),
      0,
      "Touching a stone does not produce steam",
    );
    const heat = await a.evaluate("garden.roomState.heat");
    await down(a, 938, 595);
    p = await at(a, 760, 550);
    await mouse(a, "mouseMoved", p.x, p.y, { buttons: 1 });
    await until(
      a,
      "garden.roomState.steam>.15",
      "Water on hot stones produces steam",
    );
    await wait(250);
    const wet = await a.evaluate(
      '({heat:garden.roomState.heat,steam:garden.roomState.steam,water:garden.particles.filter(p=>p.type==="water").length,vapor:garden.particles.filter(p=>p.type==="steam").length})',
    );
    assert.ok(wet.heat < heat, "Evaporation cools the stones");
    assert.ok(wet.water > 0 && wet.vapor > 0, "Pouring and vapor coexist");
    await a.shot("native-water-steam");
    await up(a, 760, 550);
    await wait(450);
    assert.equal(
      await a.evaluate('garden.particles.filter(p=>p.type==="water").length'),
      0,
      "Water stops after release",
    );
    const fuel = await a.evaluate("garden.roomState.fuel");
    await click(a, 977, 460);
    assert.ok(
      await a.evaluate(`garden.roomState.fuel>${fuel}+0.2`),
      "Fuel actually heats the exhibit",
    );
    const report = { beforeHeat: heat, wet, errors: a.errors };
    writeFileSync(
      "/tmp/ming-native-water-report.json",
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
