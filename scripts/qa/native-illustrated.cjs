const { launch, until, wait, assert } = require("./native-browser.cjs");
const {
  boot,
  open,
  close,
  click,
  down,
  up,
  at,
  mouse,
} = require("./native.cjs");
const { writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a, 1440, 940, 1, "native-illustrated");
    assert.ok(
      await a.evaluate("MingIllustrated.ready&&MingWorldIllustrated.ready"),
    );
    await a.shot("native-illustrated-outdoor");
    // The illustration is still articulated geometry, not a baked scene image.
    await open(a, "lodge");
    const rest = await a.evaluate(
      `(()=>{const c=garden.objects.find(o=>o.kind==='cat');return{head:c.rig.head.y,tail:[...c.rig.tail.geometry.getBuffer('aPosition').data],paws:c.rig.paws.y}})()`,
    );
    await down(a, 590, 560);
    await until(
      a,
      `garden.objects.find(o=>o.kind==='cat').state.press.value>.8`,
      "Petting raises and turns the articulated cat head",
    );
    const p = await at(a, 645, 562);
    await mouse(a, "mouseMoved", p.x, p.y, { buttons: 1 });
    await until(
      a,
      `garden.objects.find(o=>o.kind==='cat').rig.head.rotation>.07`,
      "The head follows the hand through its spring reversal",
    );
    const pet = await a.evaluate(
      `(()=>{const c=garden.objects.find(o=>o.kind==='cat');return{head:c.rig.head.y,tail:[...c.rig.tail.geometry.getBuffer('aPosition').data],paws:c.rig.paws.y,rotation:c.rig.head.rotation}})()`,
    );
    assert.ok(pet.head < rest.head - 2);
    assert.ok(Math.abs(pet.rotation) > 0.02);
    assert.ok(
      pet.tail.some((v, i) => Math.abs(v - rest.tail[i]) > 0.1),
      "The tail mesh deforms while petting",
    );
    await a.shot("native-illustrated-cat");
    await up(a, 645, 562);
    await click(a, 900, 362);
    const phase = await a.evaluate(
      `garden.objects.find(o=>o.kind==='fan').state.phase`,
    );
    await until(
      a,
      `garden.objects.find(o=>o.kind==='fan').state.phase>${phase + 0.4}`,
      "The separate fan rotor spins",
    );
    await click(a, 390, 140);
    await until(
      a,
      `Math.abs(garden.objects.find(o=>o.kind==='lantern').rig.hanger.rotation)>.08`,
      "The lantern swings about its suspended hinge",
    );
    await a.shot("native-illustrated-lantern");
    const bites = await a.evaluate(`garden.roomState.bites||0`);
    await click(a, 330, 481);
    await until(
      a,
      `garden.roomState.bites===${bites + 1}`,
      "Cake receives one bite",
    );
    const bite = await a.evaluate(
      `(()=>{const c=garden.objects.find(o=>o.kind==='cake'),n=c.rig.pieces[Math.floor(${bites}/3)];return{scale:[n.scale.x,n.scale.y],mask:!!n.children[0].mask,bites:garden.roomState.bites}})()`,
    );
    assert.deepEqual(
      bite.scale,
      [1, 1],
      "A bite removes geometry rather than flattening a whole cake",
    );
    assert.ok(bite.mask);
    await a.shot("native-illustrated-bite");
    await close(a);
    await open(a, "lodge");
    assert.equal(
      await a.evaluate("garden.roomState.bites"),
      bites + 1,
      "Bites persist across room reentry",
    );
    await a.shot("native-illustrated-lodge");
    const report = {
      gpu: await a.evaluate("garden.gpu"),
      cat: {
        headMovement: pet.head - rest.head,
        rotation: pet.rotation,
        tailDeformed: true,
      },
      fan: "separate live rotor",
      lantern: "hinged with flexible tassel",
      cake: bite,
      errors: a.errors,
    };
    writeFileSync(
      "/tmp/ming-native-illustrated-report.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(report);
    assert.equal(a.errors.length, 0);
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
