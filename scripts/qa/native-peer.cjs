const { launch, until, wait, press, assert } = require("./native-browser.cjs");
const { boot, mouse, click, open, down, up, at } = require("./native.cjs");
(async () => {
  const a = await launch();
  let b;
  try {
    const room = "native-peer-" + Date.now();
    await boot(a, 1440, 940, 1, room);
    b = await launch();
    await boot(b, 1280, 820, 1, room);
    await until(a, "garden.peers.size===1", "first peer");
    await until(b, "garden.peers.size===1", "second peer");
    await press(a, "2", "Digit2");
    await until(
      b,
      '[...garden.peers.values()].some(p=>p.node.expression?.kind==="wave")',
      "remote wave",
    );
    await click(a, 380, 442);
    await until(
      b,
      'garden.objects.find(o=>o.kind==="fan").state.speed>5',
      "remote fan impulse",
    );
    await down(a, 718, 563);
    const plant = await at(a, 774, 510);
    await mouse(a, "mouseMoved", plant.x, plant.y, { buttons: 1 });
    await wait(950);
    await up(a, 774, 510);
    await until(
      b,
      "garden.objects.find(o=>o.plant===0).state.level>0",
      "shared plant",
    );
    await mouse(a, "mouseMoved", 840, 410);
    const sent = await a.evaluate("({...garden.pointer.world})");
    await until(
      b,
      `(()=>{const p=[...garden.peers.values()][0];return p&&Math.hypot(p.x-${sent.x},p.y-${sent.y})<3})()`,
      "Remote cursor reaches the transmitted position",
    );
    assert.ok(
      await b.evaluate("[...garden.peers.values()][0].samples.length>=2"),
      "buffered remote positions",
    );
    await open(a, "lodge");
    await open(b, "lodge");
    await until(a, "garden.peers.size===1", "peer enters lodge");
    await click(a, 900, 362);
    await until(
      b,
      'garden.objects.find(o=>o.kind==="fan").state.speed>5',
      "shared room rig",
    );
    await open(a, "yard");
    await open(b, "yard");
    await until(a, "garden.peers.size===1", "peer enters the play yard");
    await wait(600);
    const ball = await a.evaluate(
      '(()=>{const o=garden.objects.find(o=>o.action==="volley");return{x:o.x-12,y:o.y-15-o.state.z}})()',
    );
    await click(a, ball.x, ball.y);
    await until(
      b,
      '(()=>{const o=garden.objects.find(o=>o.action==="volley");return o.state.vz>100&&Math.abs(o.state.spin)>0.1})()',
      "A shared strike sends the other browser's ball into flight",
    );
    const report = {
      expressions: "passed",
      sharedVolley: "passed",
      first: await a.evaluate(
        "({host:garden.net.host,peers:garden.peers.size,events:garden.remoteEvents})",
      ),
      second: await b.evaluate(
        "({host:garden.net.host,peers:garden.peers.size,events:garden.remoteEvents})",
      ),
      errors: [...a.errors, ...b.errors],
    };
    const host = report.first.host ? a : b,
      guest = host === a ? b : a;
    host.close();
    if (host === b) b = null;
    for (let i = 0; i < 120; i++) {
      if (await guest.evaluate("garden.net.host&&garden.net.peer.open")) break;
      await wait(150);
    }
    assert.ok(
      await guest.evaluate("garden.net.host&&garden.net.peer.open"),
      "host recovery",
    );
    report.hostRecovery = true;
    report.sharedPlantRetained = await guest.evaluate(
      'garden.net.records.get("plant:0").level>0',
    );
    assert.ok(report.sharedPlantRetained);
    assert.equal(report.errors.length, 0);
    require("node:fs").writeFileSync(
      "/tmp/ming-native-peer-report.json",
      JSON.stringify(report, null, 2),
    );
    console.log(report);
  } finally {
    b?.close();
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
