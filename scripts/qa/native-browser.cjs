const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const origin = process.env.MING_QA_ORIGIN || "http://127.0.0.1:8202";
async function launch() {
  const profile = mkdtempSync(tmpdir() + "/ming-browser-");
  const browser = spawn(
    process.env.MING_CHROME ||
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    [
      ...(process.env.MING_HEADFUL === "1" ? [] : ["--headless=new"]),
      ...(process.env.MING_SWIFTSHADER === "1"
        ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
        : []),
      ...(process.env.MING_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
      "--no-first-run",
      "--no-default-browser-check",
      "--password-store=basic",
      "--use-mock-keychain",
      "--disable-backgrounding-occluded-windows",
      "--remote-debugging-port=0",
      "--user-data-dir=" + profile,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let startupLog = "",
    launchError = null;
  browser.stderr.setEncoding("utf8");
  browser.stderr.on("data", (chunk) => {
    startupLog = (startupLog + chunk).slice(-4000);
  });
  browser.on("error", (error) => {
    launchError = error;
  });
  let port;
  for (let i = 0; i < 300 && !port; i++) {
    if (launchError || browser.exitCode !== null) break;
    await wait(100);
    try {
      port = readFileSync(profile + "/DevToolsActivePort", "utf8").split(
        "\n",
      )[0];
    } catch {}
  }
  if (!port) {
    browser.kill("SIGKILL");
    browser.stderr.destroy();
    throw Error(
      "Chrome did not launch: " + (launchError?.message || startupLog),
    );
  }
  const [page] = await (
    await fetch("http://127.0.0.1:" + port + "/json/list")
  ).json();
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    socket.onopen = r;
    socket.onerror = j;
  });
  let sequence = 0;
  const queue = new Map(),
    errors = [];
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      const cb = queue.get(m.id);
      queue.delete(m.id);
      cb?.(m);
    } else if (m.method === "Runtime.exceptionThrown")
      errors.push(
        m.params.exceptionDetails.exception?.description ||
          m.params.exceptionDetails.text,
      );
    else if (
      m.method === "Network.responseReceived" &&
      m.params.response.status >= 400
    )
      errors.push(m.params.response.status + " " + m.params.response.url);
  };
  const call = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++sequence;
      const timeout = setTimeout(() => {
        queue.delete(id);
        rej(Error("CDP " + method + " did not respond within 20000ms"));
      }, 20000);
      queue.set(id, (m) => {
        clearTimeout(timeout);
        m.error ? rej(Error(m.error.message)) : res(m.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const r = await call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails)
      throw Error(
        r.exceptionDetails.exception?.description || r.exceptionDetails.text,
      );
    return r.result.value;
  };
  const command = async (cmd) =>
    evaluate("document.querySelector('[data-cmd=\"" + cmd + "\"]').click()");
  const shot = async (name) =>
    writeFileSync(
      "/tmp/ming-" + name + ".png",
      Buffer.from(
        (
          await call("Page.captureScreenshot", {
            format: "png",
            captureBeyondViewport: false,
          })
        ).data,
        "base64",
      ),
    );
  const load = async (width, height, mobile = false) => {
    await call("Runtime.enable");
    await call("Network.enable");
    await call("Page.enable");
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
    if (mobile)
      await call("Emulation.setTouchEmulationEnabled", { enabled: true });
    const url = process.env.MING_PACK
      ? require("node:url").pathToFileURL(
          process.env.MING_PACK + "/dist/index.html",
        ).href
      : origin + "/" + (process.env.MING_QA_QUERY || "?room=endless-qa");
    await call("Page.navigate", { url });
    for (let i = 0; i < 400; i++) {
      await wait(75);
      if (
        await evaluate(
          '!!document.querySelector("#panel.welcome[open]")&&!document.querySelector("[data-cmd=enter]").disabled',
        )
      )
        return;
    }
    throw Error("Welcome did not load: " + errors.join("\n"));
  };
  return {
    browser,
    call,
    evaluate,
    command,
    shot,
    load,
    errors,
    close() {
      socket.close();
      browser.kill();
      browser.stderr.destroy();
      const deadline = setTimeout(() => browser.kill("SIGKILL"), 1500);
      deadline.unref();
      browser.once("exit", () => clearTimeout(deadline));
    },
  };
}

async function pointClick(browser, where) {
  const at = await browser.evaluate(
    `(()=>{const e=${where};if(!e)throw Error('missing target');const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`,
  );
  await browser.call("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
  browser.lastMouse = { ...at };
  for (const type of ["mousePressed", "mouseReleased"]) {
    await browser.call("Input.dispatchMouseEvent", {
      type,
      button: "left",
      clickCount: 1,
      ...at,
    });
  }
  return at;
}
async function press(browser, key, code) {
  const extra =
    key === "Enter"
      ? {
          windowsVirtualKeyCode: 13,
          nativeVirtualKeyCode: 13,
          text: "\r",
          unmodifiedText: "\r",
        }
      : key === "Escape"
        ? { windowsVirtualKeyCode: 27 }
        : {};
  await browser.call("Input.dispatchKeyEvent", {
    type: "keyDown",
    key,
    code,
    ...extra,
  });
  await browser.call("Input.dispatchKeyEvent", {
    type: "keyUp",
    key,
    code,
    ...extra,
  });
}
async function until(browser, expr, msg) {
  const deadline = Date.now() + Number(process.env.MING_QA_TIMEOUT_MS || 8000);
  while (Date.now() < deadline) {
    if (await browser.evaluate(expr)) return;
    await wait(80);
  }
  throw Error(msg);
}
async function start(browser, width, height) {
  await browser.load(width, height);
  await browser.command("enter");
  await wait(500);
}
async function move(browser, x, y) {
  return browser.call("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
}
async function keyHold(browser, key, code, ms) {
  await browser.call("Input.dispatchKeyEvent", { type: "keyDown", key, code });
  await wait(ms);
  await browser.call("Input.dispatchKeyEvent", { type: "keyUp", key, code });
}
async function shore(browser, atX) {
  await browser.call("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    x: atX,
    y: 390,
    deltaX: 900,
    deltaY: -300,
  });
  await wait(200);
}
module.exports = {
  launch,
  pointClick,
  press,
  until,
  start,
  move,
  keyHold,
  wait,
  assert,
};
