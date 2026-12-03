// Visual study of the user's public reference. No original assets are
// imported into the game or packaged into this repository's runtime.
const { launch, pointClick, wait } = require("./native-browser.cjs");
const { writeFileSync } = require("node:fs");
const report = {
  url: "https://neal.fun/cursor-camp/",
  entered: false,
  fullyRendered: false,
  failedResources: [],
};
(async () => {
  const a = await launch();
  try {
    await a.call("Runtime.enable");
    await a.call("Network.enable");
    await a.call("Page.enable");
    await a.call("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await a.call("Page.navigate", { url: report.url });
    let ready = false;
    for (let i = 0; i < 60; i++) {
      ready = await a.evaluate(
        '!!document.querySelector(".game-container")?.__vue__&&[...document.querySelectorAll("button")].some(e=>e.innerText.trim()==="Enter"&&!e.disabled)',
      );
      if (ready) break;
      await wait(500);
    }
    report.hydrated = ready;
    if (ready) {
      await pointClick(
        a,
        '[...document.querySelectorAll("button")].find(e=>e.innerText.trim()==="Enter")',
      );
      report.entered = await a.evaluate(
        '!document.querySelector(".container").__vue__.showWelcome',
      );
      for (let i = 0; i < 40; i++) {
        const state = await a.evaluate(
          '(()=>{const g=document.querySelector(".game-container").__vue__;return{map:g.currentMapId,images:g.imagesLoaded,mapImages:g.mapImagesLoaded,dynamic:g.dynamicObjectsReady,captured:!!document.pointerLockElement,objects:Object.keys(g.dynamicObjects||{}).length,cursor:g.cursor}})()',
        );
        report.state = state;
        if (state.images && state.mapImages && state.dynamic) {
          report.fullyRendered = true;
          break;
        }
        await wait(500);
      }
      await a.shot("reference-entry");
      if (report.fullyRendered && report.state.captured) {
        // Real browser input only; keep the public client responsible for motion.
        for (let i = 0; i < 18; i++) {
          await a.call("Input.dispatchMouseEvent", {
            type: "mouseMoved",
            x: 640 + (i + 1) * 24,
            y: 400 + (i % 5) * 12,
          });
          await wait(45);
        }
        await wait(400);
        await a.shot("reference-motion");
        report.afterMotion = await a.evaluate(
          '(()=>{const g=document.querySelector(".game-container").__vue__;return{cursor:g.cursor,map:g.currentMapId,camera:{x:g.cameraX,y:g.cameraY}}})()',
        );
      }
    } else await a.shot("reference-unavailable");
    report.page = await a.evaluate(
      '({title:document.title,canvases:document.querySelectorAll("canvas").length,text:document.body.innerText.slice(0,180)})',
    );
    report.failedResources = await a.evaluate(
      'performance.getEntriesByType("resource").filter(r=>r.responseStatus>=400).map(r=>({path:new URL(r.name).pathname,status:r.responseStatus})).filter(r=>r.path.includes("cursor-camp"))',
    );
    report.runtimeErrors = a.errors.slice(0, 20);
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.failure = error.message;
    console.error(error);
  } finally {
    writeFileSync(
      "/tmp/ming-reference-render.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    await a.evaluate("document.exitPointerLock?.()").catch(() => {});
    a.close();
  }
})().catch((error) => {
  report.failure = error.message;
  writeFileSync(
    "/tmp/ming-reference-render.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.error(error);
  process.exitCode = 1;
});
