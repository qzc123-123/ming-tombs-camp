const { launch, until, wait, assert } = require("./native-browser.cjs");
const { boot, open, close, mouse, at } = require("./native.cjs");
const { writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a);
    await open(a, "yard");
    await wait(600);
    const start = await a.evaluate(
      '(()=>{const b=garden.objects.find(o=>o.action==="volley");return{x:b.x,y:b.y,z:b.state.z,landings:b.state.landings}})()',
    );
    let p = await at(a, start.x - 70, start.y - 15 - start.z);
    await mouse(a, "mouseMoved", p.x, p.y);
    await wait(70);
    const contact = await a.evaluate(
      '(()=>{const o=garden.objects.find(o=>o.action==="volley");return{x:o.x,y:o.y-15-o.state.z}})()',
    );
    p = await at(a, contact.x + 80, contact.y);
    await mouse(a, "mouseMoved", p.x, p.y);
    await until(
      a,
      'garden.objects.find(o=>o.action==="volley").state.vz>100',
      "A fast stroke strikes the ball even when the pointer ends beyond it",
    );
    await mouse(a, "mouseMoved", 100, 90);
    await wait(250);
    const airborne = await a.evaluate(
      '(()=>{const b=garden.objects.find(o=>o.action==="volley");return{x:b.x,z:b.state.z,rotation:b.rig.body.rotation,scale:b.rig.body.scale.x}})()',
    );
    assert.ok(
      airborne.x > start.x + 10,
      "Contact changes horizontal direction",
    );
    assert.ok(airborne.z > 50, "Ball travels through the air");
    assert.ok(Math.abs(airborne.rotation) > 0.1, "The spin is visible");
    await a.shot("native-volley-flight");
    await until(
      a,
      `garden.objects.find(o=>o.action==="volley").state.landings>${start.landings}`,
      "A physical landing occurs",
    );
    const landed = await a.evaluate(
      '(()=>{const b=garden.objects.find(o=>o.action==="volley");return{x:b.x,z:b.state.z,vz:b.state.vz,scale:[b.rig.body.scale.x,b.rig.body.scale.y],landings:b.state.landings}})()',
    );
    await a.shot("native-volley-landing");
    assert.ok(landed.vz > 0, "Landing retains upward rebound energy");
    assert.ok(landed.z < 35, "The observed rebound is near the floor");
    assert.ok(
      landed.scale[0] > 1 && landed.scale[1] < 1,
      "Impact compresses the ball",
    );
    await close(a);
    await open(a, "yard");
    await wait(1500);
    for (const [x, y] of [
      [450, 590],
      [450, 470],
    ]) {
      const point = await at(a, x, y);
      await mouse(a, "mouseMoved", point.x, point.y);
    }
    await wait(100);
    for (let i = 1; i <= 25; i++) {
      const point = await at(a, 450 + i * 2, 470);
      await mouse(a, "mouseMoved", point.x, point.y);
      await wait(30);
    }
    assert.ok(
      await a.evaluate('garden.objects.find(o=>o.action==="volley").state.z<1'),
      "Slow approach leaves the resting ball still",
    );
    const point = await at(a, 500, 470);
    await mouse(a, "mousePressed", point.x, point.y);
    await mouse(a, "mouseReleased", point.x, point.y);
    const clicked = await a.evaluate(
      '(()=>{const o=garden.objects.find(o=>o.action==="volley");return{vz:o.state.vz,vx:o.state.vx,z:o.state.z}})()',
    );
    assert.ok(
      clicked.vz > 300 && Object.values(clicked).every(Number.isFinite),
      "A stationary click starts a finite physical trajectory",
    );
    const report = { start, airborne, landed, clicked, errors: a.errors };
    writeFileSync(
      "/tmp/ming-native-volley-report.json",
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
