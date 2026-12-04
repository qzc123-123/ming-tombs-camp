process.env.MING_QA_FOCUS = "1";
const { launch, until, wait, press, assert } = require("./native-browser.cjs");
const { boot, at, mouse, down, up, click } = require("./native.cjs");
const { mkdirSync, writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a, 1920, 1080, 1, "focus-recording");
    await a.evaluate(
      `(()=>{garden.recordCursor=true;const stream=garden.app.canvas.captureStream(30);if(garden.sound.context){const out=garden.sound.context.createMediaStreamDestination();garden.sound.master.connect(out);out.stream.getAudioTracks().forEach(track=>stream.addTrack(track));}window.focusClip={chunks:[],recorder:new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:2000000})};focusClip.recorder.ondataavailable=e=>focusClip.chunks.push(e.data);focusClip.recorder.start();})()`,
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
    await require("./story-flow.cjs").flow(a, true);
    await wait(1800);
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
