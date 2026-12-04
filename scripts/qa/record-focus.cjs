process.env.MING_QA_FOCUS = "1";
const { launch, until, wait, press, assert } = require("./native-browser.cjs");
const { boot, at, mouse, down, up, click } = require("./native.cjs");
const { mkdirSync, writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a, 1920, 1080, 1, "focus-recording");
    await a.evaluate(
      `(()=>{garden.recordCursor=true;const stream=garden.app.canvas.captureStream(30);if(garden.sound.context){const out=garden.sound.context.createMediaStreamDestination();garden.sound.master.connect(out);out.stream.getAudioTracks().forEach(track=>stream.addTrack(track));}window.focusClip={chunks:[],recorder:new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:4000000})};focusClip.recorder.ondataavailable=e=>focusClip.chunks.push(e.data);focusClip.recorder.start();})()`,
    );
    const glide = async (x, y, ms = 450, held = false) => {
      const start = await a.evaluate("({...garden.pointer.world})");
      const count = Math.ceil(ms / 20);
      for (let i = 1; i <= count; i++) {
        const p = await at(
          a,
          start.x + ((x - start.x) * i) / count,
          start.y + ((y - start.y) * i) / count,
        );
        await mouse(a, "mouseMoved", p.x, p.y, held ? { buttons: 1 } : {});
        await wait(20);
      }
    };
    await wait(600);
    await glide(929, 356);
    await down(a, 929, 356);
    await glide(900, 387, 250, true);
    await glide(872, 356, 250, true);
    await up(a, 872, 356);
    await wait(350);
    await glide(590, 560);
    await down(a, 590, 560);
    await glide(632, 563, 450, true);
    await glide(590, 560, 450, true);
    await up(a, 590, 560);
    await wait(350);
    await glide(370, 140);
    await down(a, 370, 140);
    await glide(300, 150, 550, true);
    await up(a, 300, 150);
    await wait(700);
    await glide(304, 464);
    for (let i = 0; i < 3; i++) {
      await click(a, 304, 464);
      await wait(170);
    }
    await glide(236, 464, 250);
    await click(a, 236, 464);
    await wait(400);
    await glide(156, 509);
    await down(a, 156, 509);
    await glide(417, 410, 1000, true);
    await until(
      a,
      "garden.focus.cup>.45",
      "The recorded tea actually fills the cup",
    );
    await wait(500);
    await glide(156, 509, 900, true);
    await up(a, 156, 509);
    await wait(650);
    await glide(380, 469);
    await click(a, 380, 469);
    await wait(650);
    await glide(1030, 529);
    await click(a, 1030, 529);
    await until(
      a,
      'document.getElementById("journal").open',
      "Open the cultural note",
    );
    await wait(800);
    await press(a, "Escape", "Escape");
    await wait(900);
    await a.evaluate(
      `window.focusClipResult=new Promise(resolve=>{focusClip.recorder.onstop=()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(focusClip.chunks,{type:'video/webm'}));};focusClip.recorder.stop();})`,
    );
    const encoded = await a.evaluate("focusClipResult");
    mkdirSync("dist/media", { recursive: true });
    const bytes = Buffer.from(encoded, "base64");
    writeFileSync("dist/media/lodge-demo.webm", bytes);
    assert.ok(
      bytes.length < 20 * 1024 * 1024,
      "The demo video fits the registration attachment limit",
    );
    assert.equal(a.errors.length, 0);
    console.log({
      video: "dist/media/lodge-demo.webm",
      bytes: bytes.length,
      errors: a.errors,
    });
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
