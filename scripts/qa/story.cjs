process.env.MING_QA_FOCUS = "1";
const { launch, assert } = require("./native-browser.cjs");
const { boot } = require("./native.cjs");
const { capture, flow } = require("./story-flow.cjs");
const { writeFileSync } = require("node:fs");
(async () => {
  const a = await launch();
  try {
    await boot(a, 1600, 1000, 1, "story-acceptance");
    const realCaptureVerified = await capture(a);
    await a.shot("story-idle");
    const result = await flow(a);
    assert.equal(a.errors.length, 0);
    const report = {
      scope: "One fictional story across lodge and forecourt",
      realCaptureVerified,
      ...result,
      errors: a.errors,
    };
    writeFileSync(
      "/tmp/ming-story-report.json",
      JSON.stringify(report, null, 2),
    );
    console.log(report);
  } catch (e) {
    await a.shot("story-failure");
    console.error(a.errors);
    throw e;
  } finally {
    await a.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
