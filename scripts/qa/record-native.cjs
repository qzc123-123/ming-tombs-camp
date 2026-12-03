const { launch, wait, assert } = require("./native-browser.cjs");
const { boot, mouse, at, click, down, up } = require("./native.cjs");
const { writeFileSync, mkdirSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a);
    await a.evaluate(
      `(()=>{garden.recordCursor=true;garden.cursorNode.visible=true;const stream=garden.app.canvas.captureStream(60);if(garden.sound.context){const audio=garden.sound.context.createMediaStreamDestination();garden.sound.master.connect(audio);audio.stream.getAudioTracks().forEach(t=>stream.addTrack(t));}window.clip={chunks:[],recorder:new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:12000000})};clip.recorder.ondataavailable=e=>clip.chunks.push(e.data);clip.recorder.start();})()`,
    );
    const glide = async (x, y, ms = 420, held = false) => {
      const p = await a.evaluate("({...garden.pointer.world})"),
        n = Math.ceil(ms / 16);
      for (let i = 1; i <= n; i++) {
        const q = await at(
          a,
          p.x + ((x - p.x) * i) / n,
          p.y + ((y - p.y) * i) / n,
        );
        await mouse(a, "mouseMoved", q.x, q.y, held ? { buttons: 1 } : {});
        await wait(16);
      }
    };
    await glide(380, 442);
    await click(a, 380, 442);
    await wait(550);
    for (const x of [382, 421, 460, 499, 538]) {
      await glide(x, 229, 100);
      await click(a, x, 229);
    }
    await wait(500);
    await glide(535, 514);
    await down(a, 535, 514);
    for (let i = 0; i < 6; i++) await glide(518 + (i % 2) * 30, 512, 120, true);
    await up(a, 548, 512);
    await wait(350);
    await glide(682, 408);
    await click(a, 682, 408);
    await glide(748, 373, 650);
    await wait(1200);
    await glide(614, 442, 650);
    await click(a, 614, 442);
    await wait(400);
    await glide(130, 527, 850);
    await click(a, 130, 527);
    await wait(900);
    assert.equal(await a.evaluate("garden.room"), "walk:lodge");
    for (let i = 0; i < 9; i++) {
      await glide(330, 477, 80);
      await click(a, 330, 477);
      await wait(70);
    }
    await glide(900, 362, 600);
    await click(a, 900, 362);
    await wait(600);
    const gesture = await at(a, 760, 500);
    await mouse(a, "mouseMoved", gesture.x, gesture.y);
    await mouse(a, "mousePressed", gesture.x, gesture.y, { button: "right" });
    await wait(120);
    await mouse(a, "mouseMoved", gesture.x + 70, gesture.y, { buttons: 2 });
    await wait(420);
    await a.shot("native-wheel");
    await mouse(a, "mouseReleased", gesture.x + 70, gesture.y, {
      button: "right",
    });
    await wait(450);
    await glide(1100, 683, 600);
    await click(a, 1100, 683);
    await wait(700);
    assert.equal(await a.evaluate("garden.room"), "");
    await glide(235, 666, 600);
    await down(a, 235, 666);
    await wait(500);
    await up(a, 235, 666);
    await wait(600);
    await a.evaluate(
      `window.clipResult=new Promise(resolve=>{clip.recorder.onstop=()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(clip.chunks,{type:'video/webm'}));};clip.recorder.stop();})`,
    );
    const data = await a.evaluate("clipResult");
    mkdirSync("docs/recordings", { recursive: true });
    writeFileSync(
      "docs/recordings/native-play.webm",
      Buffer.from(data, "base64"),
    );
    assert.equal(a.errors.length, 0);
    console.log(
      "Saved continuous interaction recording with procedural audio. The canvas capture uses a drawn copy of the hardware cursor.",
    );
  } finally {
    a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
