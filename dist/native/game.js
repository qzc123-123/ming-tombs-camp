(() => {
  "use strict";
  const { Container, Graphics } = PIXI,
    { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter,
    A = MingArt;
  const $ = (id) => document.getElementById(id),
    TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;
  const hash = (x, y, n = 0) => {
    let a =
      Math.imul(x, 374761393) ^
      Math.imul(y, 668265263) ^
      Math.imul(n + 17, 1274126177);
    a = Math.imul(a ^ (a >>> 13), 1274126177);
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  };
  const origins = {
    sacred: { x: 0, y: 0 },
    chang: { x: 3072, y: -1536 },
    ding: { x: 6144, y: -512 },
  };
  function spring(o, target, dt, k = 155, d = 16) {
    const a = d / 2,
      w = Math.sqrt(Math.max(0.001, k - a * a)),
      x = o.value - target,
      e = Math.exp(-a * dt),
      sn = Math.sin(w * dt),
      cs = Math.cos(w * dt),
      b = (o.velocity + a * x) / w;
    o.value = target + e * (x * cs + b * sn);
    o.velocity = e * (o.velocity * cs - (a * b + x * w) * sn);
    return o.value;
  }
  const oscillator = (value = 0) => ({ value, velocity: 0 });
  const old = (() => {
    try {
      return JSON.parse(localStorage.getItem("cursor-atlas-progress-v1")) || {};
    } catch {
      return {};
    }
  })();
  const profile = {
    coins: new Set(old.coins || []),
    done: new Set(old.done || []),
    badges: new Set(old.badges || []),
    owned: new Set(old.owned || []),
    worn: old.worn || "",
    trailBest: old.trailBest || 0,
    sound: old.sound !== false,
  };
  const hats = {
    straw: { name: "竹笠", price: 5 },
    leaf: { name: "松枝冠", price: 5 },
    lantern: { name: "琉璃小灯", price: 5 },
    petal: { name: "海棠簪", price: 0 },
  };
  function save() {
    try {
      localStorage.setItem(
        "cursor-atlas-progress-v1",
        JSON.stringify({
          ...profile,
          coins: [...profile.coins],
          done: [...profile.done],
          badges: [...profile.badges],
          owned: [...profile.owned],
        }),
      );
    } catch {}
  }
  class Garden {
    constructor() {
      this.app = new PIXI.Application();
      this.focused =
        new URLSearchParams(location.search).get("mode") !== "world";
      this.ready = false;
      this.clock = 0;
      this.frameTimes = [];
      this.metrics = {
        frames: 0,
        inputSamples: 0,
        maxPointerError: 0,
        inputToFrame: [],
        inputCpu: [],
        dispatchDelay: [],
        cpu: [],
        longFrames: 0,
        physicsSteps: 0,
      };
      this.camera = { x: 0, y: 0, vx: 0, vy: 0, zoom: 1 };
      this.pointer = {
        x: innerWidth / 2,
        y: innerHeight * 0.62,
        world: { x: 600, y: 530 },
        vx: 0,
        vy: 0,
        last: 0,
        down: false,
      };
      this.objects = [];
      this.interactives = [];
      this.tiles = new Map();
      this.particles = [];
      this.keys = new Set();
      this.drag = null;
      this.room = "";
      this.entered = false;
      this.owner = "";
      this.viewport = {
        w: innerWidth,
        h: innerHeight,
        resolution: devicePixelRatio || 1,
      };
      this.physics = Engine.create({
        gravity: { x: 0, y: 0, scale: 0.001 },
        enableSleeping: true,
      });
      this.physics.positionIterations = 6;
      this.physics.velocityIterations = 4;
      this.accumulator = 0;
      this.sound = new GameSoundscape({ riverBank: (y) => this.riverX(y) });
      this.lastSound = new Map();
      this.sequence = 0;
      this.remoteEvents = 0;
      this.playerId = Array.from(
        crypto.getRandomValues(new Uint8Array(9)),
        (n) => n.toString(16).padStart(2, "0"),
      ).join("");
      this.peers = new Map();
    }
    capturePointer() {
      try {
        $("garden")
          .requestPointerLock?.()
          ?.catch?.((error) => {
            this.captureFailure = error.name + ": " + error.message;
          });
      } catch (error) {
        this.captureFailure = error.name + ": " + error.message;
      }
    }
    startBoat() {
      if (window.MingExtras) MingExtras.startBoat(this);
    }
    stopBoat() {
      if (!this.ride) return;
      this.ride.o.removed = true;
      for (const gate of this.ride.gates) gate.removed = true;
      if (this.ride.launch) this.ride.launch.hidden = false;
      this.ride = null;
      document.body.classList.remove("riding");
    }
    async init() {
      await this.app.init({
        width: innerWidth,
        height: innerHeight,
        resolution: devicePixelRatio || 1,
        autoDensity: true,
        antialias: true,
        background: "#a3bf80",
        autoStart: false,
        eventFeatures: {
          move: false,
          globalMove: false,
          click: false,
          wheel: false,
        },
        preference: "webgl",
        powerPreference: "high-performance",
      });
      this.app.stage.eventMode = "none";
      await MingIllustrated.load();
      if (this.focused) await MingStory.load();
      if (!this.focused) await MingWorldIllustrated.load();
      $("garden").append(this.app.canvas);
      this.world = new Container({ isRenderGroup: true });
      this.ground = new Container();
      this.depth = new Container();
      this.depth.sortableChildren = true;
      this.air = new Container();
      this.world.addChild(this.ground, this.depth, this.air);
      this.app.stage.addChild(this.world);
      this.effects = new Graphics();
      this.air.addChild(this.effects);
      this.cursorNode = this.makeCursor(profile.worn);
      this.app.stage.addChild(this.cursorNode);
      this.cursorNode.visible = false;
      if (this.focused) MingFocus.mount(this);
      else {
        this.mountWorld();
        if (window.MingExtras) MingExtras.mount(this);
        MingDetails.mount(this);
        this.camera.x = innerWidth / 2 - 600;
        this.camera.y = innerHeight * 0.62 - 530;
      }
      this.bind();
      this.world.position.set(this.camera.x, this.camera.y);
      this.updateTiles();
      this.app.renderer.render(this.app.stage);
      this.ready = true;
      this.profile = profile;
      $("enter").disabled = false;
      const gl = this.app.renderer.gl;
      this.gpu = gl
        ? (() => {
            const ext = gl.getExtension("WEBGL_debug_renderer_info");
            return gl.getParameter(
              ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
            );
          })()
        : "webgpu";
      this.previous = performance.now();
      requestAnimationFrame((t) => this.frame(t));
    }
    makeCursor(hat = "") {
      const c = new Container();
      c.addChild(
        A.piece(
          "native-cursor",
          A.path(
            "M1 0L23 15L13 17L18 27L13 30L8 19L2 26Z",
            "#fffbea",
            "#3f4836",
            1.7,
          ),
        ),
      );
      this.decorateCursor(c, hat);
      return c;
    }
    decorateCursor(c, id) {
      if (c.hat) c.hat.destroy();
      c.hat = null;
      if (!Object.hasOwn(hats, id)) return;
      const shapes = {
        straw:
          A.path("M-11 4L1-9 18 9Q3 13-11 4Z", "#e2bb70", "#715a37", 1.3) +
          A.path("M-5 3l8-7m0 10 3-7m2 8 1-4", "none", "#b08a4f", 1),
        leaf: A.path(
          "M-9 6Q2-11 16 3M-5 2q-8-12-12-8q-1 8 12 8m6-3q-4-13-9-10q-4 7 9 10m5 0q5-15 11-9q0 9-11 9",
          "none",
          "#648a43",
          3,
        ),
        lantern:
          A.path("M24 10q5 4 3 12", "none", "#816a42", 1) +
          A.ell(28, 27, 8, 10, "#d88e49", "#735237", 1.2) +
          A.path(
            "M27 18v17m-5-14q-2 8 2 12m8-12q2 8-2 12m-5 3h5m-2 0v5",
            "none",
            "#a8653d",
            1,
          ),
        petal:
          Array.from({ length: 5 }, (_, i) =>
            A.ell(
              Math.sin(i * Math.PI * 0.4) * 5,
              -1 - Math.cos(i * Math.PI * 0.4) * 5,
              4,
              4,
              "#efb0a7",
              "#a36b58",
              0.8,
            ),
          ).join("") + A.ell(0, -1, 2.5, 2.5, "#edd170"),
      };
      c.hat = A.piece("cursor-hat-" + id, shapes[id]);
      c.addChild(c.hat);
    }
    origin() {
      return origins[this.scene()];
    }
    scene() {
      if (this.room && this.outside) return this.outside.scene;
      const p = this.pointer.world;
      return Object.keys(origins).reduce(
        (best, id) =>
          Math.hypot(p.x - origins[id].x - 600, p.y - origins[id].y - 520) <
          Math.hypot(p.x - origins[best].x - 600, p.y - origins[best].y - 520)
            ? id
            : best,
        "sacred",
      );
    }
    screenToWorld(x, y) {
      return {
        x: (x - this.camera.x) / this.camera.zoom,
        y: (y - this.camera.y) / this.camera.zoom,
      };
    }
    worldToScreen(x, y) {
      return {
        x: x * this.camera.zoom + this.camera.x,
        y: y * this.camera.zoom + this.camera.y,
      };
    }
    cue(kind, x, y, detail) {
      this.sound.listener = this.pointer.world;
      if (kind === "wood") {
        this.sound.note(180, 0.13, 0.22, { x, y, voice: "wood" });
        return;
      }
      if (kind === "drum") {
        this.sound.note(detail || 150, 0.3, 0.52, { x, y, voice: "wood" });
        this.sound.noiseHit("paddle", x, y, 0.18);
        return;
      }
      this.sound.cue(kind, x, y, detail);
    }
    note(hz = 330, x = this.pointer.world.x, y = this.pointer.world.y) {
      this.sound.listener = this.pointer.world;
      this.sound.cue("chime", x, y, hz);
    }
    award(id, name) {
      if (profile.done.has(id)) return;
      profile.done.add(id);
      if (name) profile.badges.add(name);
      save();
      this.burst(this.pointer.world.x, this.pointer.world.y, 0xe3ca73, 7);
    }
    add(kind, x, y, options = {}) {
      const factory =
        (MingIllustrated.ready && MingIllustrated[kind]) || A[kind];
      const node = factory ? factory(options.variant) : A.rocks();
      node.position.set(x, y);
      node.zIndex = y;
      this.depth.addChild(node);
      const o = {
        kind,
        x,
        y,
        node,
        rig: node.rig,
        id: options.id || kind + "-" + this.objects.length,
        state: {
          angle: oscillator(),
          secondary: oscillator(),
          press: oscillator(),
          speed: 0,
          phase: 0,
          heat: 0,
          level: 0,
        },
        ...options,
      };
      this.objects.push(o);
      if (options.interactive !== false) {
        this.interactives.push(o);
        node.interactiveChildren = false;
        node.eventMode = "none";
      }
      return o;
    }
    mountWorld() {
      this.add("building", 180, 230, { variant: "paifang", action: "arch" });
      this.add("pavilion", 830, 280, { action: "rubbing" });
      this.add("building", 980, 200, { variant: "gate", action: "chang" });
      this.add("tree", -20, 265, { variant: "pine", interactive: false });
      this.add("tree", 997, 775, { variant: "willow", interactive: false });
      this.add("tree", 760, 945, { variant: "plum", interactive: false });
      this.add("chimes", 460, 310, { action: "chimes" });
      this.add("windbell", 865, 600, { action: "windbell" });
      this.add("fan", 270, 485, { action: "fan" });
      this.add("cat", 535, 535, { action: "cat" });
      this.add("seesaw", 305, 710, { action: "seesaw" });
      this.add("wheel", 555, 775, { action: "wheel" });
      this.stove = this.add("stove", 748, 402, { action: "stove" });
      this.kettle = this.add("kettle", 682, 432, { action: "kettle" });
      this.can = this.add("can", 710, 585, { action: "can" });
      ["#dfaaa4", "#e2bd69", "#c8a4bc"].forEach((color, i) =>
        this.add("flower", 774 + i * 75, 533 + (i % 2) * 6, {
          variant: color,
          action: "flower",
          plant: i,
        }),
      );
      this.ball = this.add("ball", 630, 650, { action: "ball" });
      this.ball.body = Bodies.circle(630, 635, 17, {
        restitution: 0.87,
        frictionAir: 0.009,
        friction: 0.02,
        density: 0.001,
        collisionFilter: { category: 1, mask: 3 },
      });
      Composite.add(this.physics.world, this.ball.body);
      this.goal = { x: 830, y: 730 };
      this.addGoal(830, 730);
      for (let i = 0; i < 3; i++) {
        this.add("rocks", 100 + i * 390, 810 + (i % 2) * 70, {
          interactive: false,
        });
        this.add("grass", 980 - i * 365, 355 + i * 205, { interactive: false });
      }
      const chang = origins.chang;
      this.add("building", chang.x + 740, chang.y + 355, {
        variant: "hall",
        action: "timber",
      });
      this.add("building", chang.x + 250, chang.y + 500, {
        variant: "workshop",
        action: "kiln",
      });
      this.add("pavilion", chang.x + 1190, chang.y + 790, {
        action: "theater",
      });
      this.add("tree", chang.x + 485, chang.y + 700, {
        variant: "plum",
        interactive: false,
      });
      this.add("tree", chang.x + 100, chang.y + 300, {
        variant: "pine",
        interactive: false,
      });
      this.add("tree", chang.x + 1380, chang.y + 500, {
        variant: "willow",
        interactive: false,
      });
      const ding = origins.ding;
      this.add("building", ding.x + 720, ding.y + 470, {
        variant: "hall",
        action: "vault",
      });
      this.add("building", ding.x + 280, ding.y + 800, {
        variant: "workshop",
        action: "library",
      });
      this.add("pavilion", ding.x + 1220, ding.y + 540, { action: "stars" });
      this.add("tree", ding.x + 105, ding.y + 490, {
        variant: "pine",
        interactive: false,
      });
      this.add("tree", ding.x + 1120, ding.y + 840, {
        variant: "plum",
        interactive: false,
      });
      const coinLocations = {
        sacred: [
          [333, 310],
          [420, 478],
          [790, 380],
          [740, 665],
          [945, 730],
          [1100, 485],
          [180, 600],
        ],
        chang: [
          [400, 600],
          [620, 450],
          [900, 500],
          [1140, 550],
          [980, 800],
          [200, 800],
        ],
        ding: [
          [440, 650],
          [990, 500],
          [1200, 780],
          [730, 710],
        ],
      };
      for (const [scene, points] of Object.entries(coinLocations))
        points.forEach(([x, y], i) => {
          const id = scene + "-" + i;
          if (profile.coins.has(id)) return;
          const node = new Graphics()
            .circle(0, 0, 6)
            .fill(0xd4bc6a)
            .stroke({ color: 0x827447, width: 1.2 })
            .rect(-1.8, -1.8, 3.6, 3.6)
            .fill(0x9bae75);
          node.position.set(origins[scene].x + x, origins[scene].y + y);
          this.depth.addChild(node);
          node.zIndex = node.y;
          this.objects.push({ kind: "coin", id, x: node.x, y: node.y, node });
        });
    }
    addGoal(x, y) {
      const c = new Container();
      c.position.set(x, y);
      c.zIndex = y + 40;
      c.addChild(
        A.piece(
          "cuju-goal",
          A.path("M-48 45V-95H48V45", "none", "#876849", 8) +
            A.path("M-48 44V-95H48V44", "none", "#b78c53", 4) +
            A.path("M0-95v24", "none", "#9d8051", 2) +
            A.ell(0, -44, 27, 27, "none", "#d1b376", 4) +
            A.ell(0, -44, 23, 23, "none", "#8e784a", 1) +
            A.path(
              "M-54-88l12-3m-12-2 12-3m84 8 12-3m-12-2 12-3",
              "none",
              "#d7c28b",
              1,
            ),
        ),
      );
      this.depth.addChild(c);
    }
    riverX(y) {
      return 1190 + Math.sin(y / 500) * 85 + Math.sin(y / 1700) * 110;
    }
    tile(cx, cy) {
      const key = cx + "," + cy;
      if (this.tiles.has(key)) return this.tiles.get(key);
      const c = new Container();
      c.position.set(cx * 768, cy * 768);
      const g = new Graphics();
      g.rect(0, 0, 768, 768).fill(0x92b955);
      for (let i = 0; i < 65; i++) {
        const x = hash(cx, cy, i + 10) * 768,
          y = hash(cx, cy, i + 100) * 768;
        g.moveTo(x - 3, y)
          .quadraticCurveTo(x - 2, y - 5, x - 4, y - 7)
          .moveTo(x, y)
          .quadraticCurveTo(x + 1, y - 5, x + 5, y - 6)
          .stroke({
            color: i % 3 ? 0x6b9442 : 0xc5d87c,
            width: 1.25,
            alpha: 0.65,
          });
      }
      for (let i = 0; i < 20; i++) {
        const x = hash(cx, cy, i + 200) * 768,
          y = hash(cx, cy, i + 300) * 768;
        g.ellipse(
          x,
          y,
          13 + hash(cx, cy, i + 400) * 50,
          5 + hash(cx, cy, i + 500) * 13,
        ).fill({ color: 0xb9cf70, alpha: 0.2 });
      }
      c.addChild(g);
      const road = new Graphics();
      const wx = cx * 768,
        wy = cy * 768;
      const ry = (x) =>
        450 -
        1450 * Math.exp(-(((x - 3700) / 1700) ** 2)) -
        440 * Math.exp(-(((x - 6800) / 1300) ** 2)) +
        Math.sin(x / 1000) * 60;
      for (const [width, color, alpha] of [
        [177, 0x6b934b, 0.2],
        [168, 0x78984d, 1],
        [161, 0xe7cd65, 1],
        [148, 0xf0d66c, 1],
      ]) {
        road.moveTo(-192, ry(wx - 192) - wy);
        for (let x = -192; x <= 960; x += 48) {
          road.lineTo(x, ry(wx + x) - wy);
        }
        road.stroke({ width, color, alpha, cap: "round", join: "round" });
      }
      c.addChild(road);
      const flecks = new Graphics();
      for (let i = 0; i < 16; i++) {
        const xx = hash(cx, cy, i + 555) * 768,
          yy = ry(wx + xx) - wy + (hash(cx, cy, i + 666) - 0.5) * 112;
        flecks
          .moveTo(xx, yy)
          .quadraticCurveTo(xx + 9, yy - 3, xx + 22, yy - 1)
          .stroke({
            color: i % 2 ? 0xffeaa0 : 0xc7aa44,
            width: 2,
            alpha: 0.58,
            cap: "round",
          });
      }
      c.addChild(flecks);
      const verge = new Graphics();
      for (
        let i = Math.floor((wx - 80) / 61);
        i <= Math.ceil((wx + 848) / 61);
        i++
      ) {
        for (const side of [-1, 1]) {
          const xx = i * 61 + hash(i, side, 31) * 25,
            yy = ry(xx) + side * (85 + hash(i, side, 32) * 7),
            x = xx - wx,
            y = yy - wy;
          if (y < -24 || y > 792) continue;
          verge
            .moveTo(x - 7, y + 2)
            .quadraticCurveTo(x - 11, y - 5, x - 9, y - 9)
            .moveTo(x - 2, y + 1)
            .quadraticCurveTo(x - 1, y - 8, x + 2, y - 11)
            .moveTo(x + 3, y + 2)
            .quadraticCurveTo(x + 7, y - 4, x + 11, y - 5)
            .stroke({ color: 0x527a37, width: 1.6, cap: "round", alpha: 0.8 });
          if (hash(i, side, 33) > 0.68) {
            verge
              .moveTo(x + 18, y + 1)
              .lineTo(x + 19, y - 13)
              .stroke({ color: 0x547a3c, width: 1.1 });
            const color = hash(i, side, 34) > 0.5 ? 0xffe8af : 0xf2a9a0;
            for (let petal = 0; petal < 5; petal++) {
              const angle = (petal * Math.PI * 2) / 5;
              verge
                .circle(
                  x + 19 + Math.cos(angle) * 2.6,
                  y - 14 + Math.sin(angle) * 2.6,
                  2.1,
                )
                .fill(color);
            }
            verge.circle(x + 19, y - 14, 1.3).fill(0xc9953f);
          }
        }
      }
      c.addChild(verge);
      const river = new Graphics();
      for (const [width, color] of [
        [259, 0x668b59],
        [253, 0xe9d78c],
        [231, 0x49a99d],
        [209, 0x59bdb0],
      ]) {
        river.moveTo(this.riverX(wy - 160) - wx, -160);
        for (let y = -160; y <= 928; y += 32)
          river.lineTo(this.riverX(wy + y) - wx, y);
        river.stroke({ width, color, cap: "round", join: "round" });
      }
      c.addChild(river);
      const waves = new Graphics();
      for (let i = 0; i < 12; i++) {
        const y = i * 72 + hash(cx, cy, i) * 20,
          x = this.riverX(wy + y) - wx;
        waves
          .moveTo(x - 55, y)
          .bezierCurveTo(x - 31, y + 4, x - 8, y + 4, x + 14, y)
          .moveTo(x + 30, y - 2)
          .quadraticCurveTo(x + 44, y + 2, x + 57, y - 1)
          .stroke({ color: 0xa2dbca, width: 1.3, alpha: 0.55 });
      }
      c.addChild(waves);
      c.waves = waves;
      c.decor = [];
      for (let i = 0; i < 7; i++) {
        const x = wx + hash(cx, cy, i + 701) * 768,
          y = wy + hash(cx, cy, i + 801) * 768;
        const core = Object.values(origins).some(
          (o) =>
            x > o.x + 90 && x < o.x + 1250 && y > o.y + 80 && y < o.y + 900,
        );
        if (
          core ||
          Math.abs(x - this.riverX(y)) < 180 ||
          Math.abs(ry(x) - y) < 100
        )
          continue;
        const t = A.tree(["pine", "willow", "plum"][i % 3]);
        t.position.set(x, y);
        t.scale.set(0.83 + hash(cx, cy, i + 901) * 0.5);
        t.zIndex = y;
        this.depth.addChild(t);
        c.decor.push(t);
      }
      const mask = new Graphics().rect(0, 0, 768, 768).fill(0xffffff);
      c.addChild(mask);
      c.mask = mask;
      this.ground.addChildAt(c, 0);
      this.tiles.set(key, c);
      return c;
    }
    updateTiles() {
      if (this.room) return;
      const { x, y, zoom } = this.camera,
        l = Math.floor(-x / zoom / 768) - 1,
        t = Math.floor(-y / zoom / 768) - 1,
        r = Math.floor((innerWidth - x) / zoom / 768) + 1,
        b = Math.floor((innerHeight - y) / zoom / 768) + 1;
      const keys = new Set();
      for (let cy = t; cy <= b; cy++)
        for (let cx = l; cx <= r; cx++) {
          const tile = this.tile(cx, cy);
          const left = cx * 768 * zoom + x,
            top = cy * 768 * zoom + y,
            size = 768 * zoom;
          tile.visible =
            left < innerWidth + 1 &&
            left + size > -1 &&
            top < innerHeight + 1 &&
            top + size > -1;
          keys.add(cx + "," + cy);
        }
      for (const [key, c] of this.tiles)
        if (!keys.has(key)) {
          for (const d of c.decor) d.destroy({ children: true });
          c.destroy({ children: true });
          this.tiles.delete(key);
        }
    }
    hit(p) {
      for (let i = this.interactives.length - 1; i >= 0; i--) {
        const o = this.interactives[i];
        if (!o.node.visible || o.hidden || o.removed) continue;
        let x = p.x - o.x,
          y = p.y - o.y;
        if (o.hit) {
          const part = o.hit(x, y, p);
          if (part !== false && part !== null) return { o, part };
          continue;
        }
        x /= o.node.scale.x;
        y /= o.node.scale.y;
        if (o.kind === "chimes") {
          for (let j = 4; j >= 0; j--) {
            const b = o.rig.bells[j],
              xx = x - b.x,
              yy = y + 115;
            if (Math.abs(xx) < 22 && yy > 0 && yy < 76) return { o, part: j };
          }
          continue;
        }
        if (o.kind === "building") {
          const d = o.node.door;
          if (d && Math.abs(x - d.x) < d.w * 0.6 && y < 3 && y > d.y - d.h)
            return { o };
          continue;
        }
        if (o.kind === "pavilion") {
          if (Math.abs(x) < 65 && y < -10 && y > -115) return { o };
          continue;
        }
        const shapes = {
          windbell: [35, -75, 29, 56],
          fan: [0, -78, 46, 49],
          cat: [0, -25, 56, 35],
          seesaw: [0, -45, 112, 34],
          wheel: [0, -29, 73, 35],
          kettle: [0, -21, 37, 28],
          stove: [0, -20, 35, 31],
          can: [8, -22, 41, 32],
          flower: [0, -23, 28, 43],
          ball: [0, -15, 20, 20],
        };
        const a = shapes[o.kind];
        if (a && Math.abs(x - a[0]) < a[2] && Math.abs(y - a[1]) < a[3])
          return { o };
      }
      return null;
    }
    bind() {
      $("enter").onclick = () => {
        if (!this.ready) return;
        this.entered = true;
        $("entry").hidden = true;
        $("book").hidden = this.focused;
        this.sound.enable(profile.sound);
        this.network();
        if (!this.focused) this.capturePointer();
      };
      $("book").onclick = () => this.journal();
      $("journal").querySelector(".close").onclick = () =>
        this.closeJournal(true);
      $("journal").addEventListener("cancel", () => {
        this.returnToCapture = false;
      });
      window.addEventListener(
        this.focused && "onpointerrawupdate" in window
          ? "pointerrawupdate"
          : "pointermove",
        (e) => {
          MingMotion.read(this, e);
          if (e.target.closest("dialog,#entry,#book")) return;
          if (this.wheel) {
            MingMood.move(this, e);
            return;
          }
          const now = performance.now(),
            dt = Math.max(0.004, (now - this.pointer.last) / 1000),
            prev = { ...this.pointer.world };
          if (this.focused) {
            this.metrics.dispatchDelay.push(now - e.timeStamp);
            if (this.metrics.dispatchDelay.length > 600)
              this.metrics.dispatchDelay.shift();
          }
          if (document.pointerLockElement) {
            this.pointer.world.x += e.movementX / this.camera.zoom;
            this.pointer.world.y += e.movementY / this.camera.zoom;
            const screen = this.worldToScreen(
              this.pointer.world.x,
              this.pointer.world.y,
            );
            this.pointer.x = this.room
              ? clamp(screen.x, 3, innerWidth - 4)
              : screen.x;
            this.pointer.y = this.room
              ? clamp(screen.y, 3, innerHeight - 4)
              : screen.y;
            if (this.room)
              this.pointer.world = this.screenToWorld(
                this.pointer.x,
                this.pointer.y,
              );
          } else {
            this.pointer.x = e.clientX;
            this.pointer.y = e.clientY;
            this.pointer.world = this.screenToWorld(
              this.pointer.x,
              this.pointer.y,
            );
          }
          this.pointer.vx = clamp(
            (this.pointer.world.x - prev.x) / dt,
            -2400,
            2400,
          );
          this.pointer.vy = clamp(
            (this.pointer.world.y - prev.y) / dt,
            -2400,
            2400,
          );
          this.pointer.last = now;
          if (this.drag?.samples) {
            this.drag.samples.push({
              x: this.pointer.world.x,
              y: this.pointer.world.y,
              t: now,
            });
            this.drag.samples = this.drag.samples.filter(
              (p) => now - p.t < 100,
            );
          }
          this.lastInputAt = e.timeStamp;
          this.metrics.inputSamples++;
          this.handleMove(prev);
          this.presentDirectManipulation();
          if (this.ride)
            this.ride.input = clamp(
              (this.ride.input || 0) + e.movementX * 0.012,
              -1.5,
              1.5,
            );
        },
        { passive: true },
      );
      $("garden").addEventListener("pointerdown", (e) => {
        if (!this.entered || $("journal").open || this.transition) return;
        if (e.button === 2) {
          MingMood.begin(this);
          e.preventDefault();
          return;
        }
        if (e.button === 1) {
          if (!this.focused)
            this.panning = {
              x: this.pointer.x,
              y: this.pointer.y,
              cx: this.camera.x,
              cy: this.camera.y,
            };
          e.preventDefault();
          return;
        }
        if (e.button !== 0) return;
        // DOM pointer capture is invalid while Pointer Lock is active.
        if (!document.pointerLockElement)
          $("garden").setPointerCapture?.(e.pointerId);
        if (document.pointerLockElement) {
          const ui = document
            .elementFromPoint(this.pointer.x, this.pointer.y)
            ?.closest("#book,#roomBack");
          if (ui) {
            ui.click();
            return;
          }
        }
        this.pointer.down = true;
        if (!document.pointerLockElement)
          this.pointer.world = this.screenToWorld(e.clientX, e.clientY);
        this.press(this.hit(this.pointer.world));
      });
      window.addEventListener("pointerup", (e) => {
        if (e.button === 2) {
          MingMood.end(this);
          return;
        }
        this.panning = null;
        if (e.button !== 0) return;
        this.release();
        this.pointer.down = false;
      });
      $("garden").addEventListener("pointercancel", () => {
        if (this.drag) this.drag.forceDrop = true;
        this.release();
        this.pointer.down = false;
      });
      window.addEventListener("blur", () => {
        if (this.focused) MingFocus.cancel(this);
        MingMotion.cancel(this, true);
        MingMotion.state(this).focused = false;
        MingMood.cancel(this);
        this.keys.clear();
        if (this.drag) this.drag.forceDrop = true;
        this.release();
        this.pointer.down = false;
        this.panning = null;
      });
      window.addEventListener("focus", () => {
        MingMotion.state(this).focused = true;
      });
      window.addEventListener("keydown", (e) => {
        if (e.target.matches("input,textarea")) return;
        const k = e.key.toLowerCase();
        if (
          [
            "w",
            "a",
            "s",
            "d",
            "arrowup",
            "arrowdown",
            "arrowleft",
            "arrowright",
          ].includes(k)
        ) {
          this.keys.add(k);
          e.preventDefault();
        }
        if (k === "escape") {
          if (this.focused) MingFocus.cancel(this);
          MingMotion.cancel(this, true);
          MingMood.cancel(this);
          if (document.pointerLockElement) document.exitPointerLock();
          if (this.ride) {
            this.pointer.world = {
              x: this.riverX(this.ride.y) - 158,
              y: this.ride.y,
            };
            this.stopBoat();
            return;
          }
          if ($("journal").open) this.closeJournal(false);
          else if (this.room && !this.focused) this.leaveRoom();
          else {
            if (this.drag) this.drag.forceDrop = true;
            this.release();
          }
        }
        if (k === "m") this.journal("map");
        if (k === "2" && this.entered && !e.repeat) {
          MingMood.show(this.cursorNode, "wave");
          this.broadcast({ kind: "expression", value: "wave" });
        }
        if (k === "l" && this.entered) {
          if (document.pointerLockElement) document.exitPointerLock();
          else this.capturePointer();
        }
        if (this.ride && (k === " " || k === "e") && !e.repeat) {
          this.ride.jump ??= { time: 0 };
          e.preventDefault();
          return;
        }
        if (k === "e" && !e.repeat) {
          if (this.drag) this.release();
          else this.press(this.hit(this.pointer.world));
        }
      });
      window.addEventListener("keyup", (e) =>
        this.keys.delete(e.key.toLowerCase()),
      );
      document.addEventListener("pointerlockchange", () => {
        document.body.classList.toggle("locked", !!document.pointerLockElement);
        this.cursorNode.visible = !!document.pointerLockElement;
      });
      window.addEventListener("resize", () => this.resizeViewport());
      document.addEventListener("visibilitychange", () => {
        this.previous = performance.now();
        this.accumulator = 0;
        if (document.hidden) {
          if (this.focused) MingFocus.cancel(this);
          this.keys.clear();
          if (this.drag) this.drag.forceDrop = true;
          this.release();
          this.pointer.down = false;
        }
      });
      $("garden").addEventListener("contextmenu", (e) => e.preventDefault());
      $("garden").addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          if (this.focused) return;
          if (e.ctrlKey) {
            const before = this.screenToWorld(e.clientX, e.clientY);
            this.camera.zoom = clamp(
              this.camera.zoom * Math.exp(-e.deltaY * 0.001),
              0.6,
              1.65,
            );
            this.camera.x = e.clientX - before.x * this.camera.zoom;
            this.camera.y = e.clientY - before.y * this.camera.zoom;
          } else {
            this.camera.x -= e.deltaX;
            this.camera.y -= e.deltaY;
          }
          this.pointer.world = this.screenToWorld(
            this.pointer.x,
            this.pointer.y,
          );
        },
        { passive: false },
      );
    }
    resizeViewport() {
      const w = innerWidth,
        h = innerHeight,
        resolution = devicePixelRatio || 1,
        logicalChange = w !== this.viewport.w || h !== this.viewport.h;
      if (!logicalChange && resolution === this.viewport.resolution) return;
      this.app.renderer.resize(w, h, resolution);
      if (logicalChange) {
        const dx = (w - this.viewport.w) / 2,
          dy = (h - this.viewport.h) / 2;
        for (const scene of [this, ...(this.worldStack || [])]) {
          const c = scene.camera;
          if (scene.room) {
            c.zoom = Math.min(w / 1200, h / 760) * 0.98;
            c.x = (w - 1200 * c.zoom) / 2;
            c.y = (h - 760 * c.zoom) / 2;
          } else {
            c.x += dx;
            c.y += dy;
          }
        }
        if (document.pointerLockElement) {
          const p = this.worldToScreen(
            this.pointer.world.x,
            this.pointer.world.y,
          );
          this.pointer.x = this.room ? clamp(p.x, 3, w - 4) : p.x;
          this.pointer.y = this.room ? clamp(p.y, 3, h - 4) : p.y;
        }
        this.pointer.world = this.screenToWorld(this.pointer.x, this.pointer.y);
      }
      this.viewport = { w, h, resolution };
      if (this.focused) MingFocus.resize(this);
    }
    presentDirectManipulation() {
      if (
        !this.focused ||
        !["carry", "storycarry"].includes(this.drag?.type) ||
        !this.ready ||
        !this.entered ||
        document.getElementById("journal").open
      )
        return;
      if (this.inputPresentedAtFrame !== this.metrics.frames) {
        this.inputPresentedAtFrame = this.metrics.frames;
        this.inputPresentations = 0;
      }
      if (this.inputPresentations >= 2) return;
      // Bound input submissions so a 1000 Hz mouse cannot flood the GPU.
      this.inputPresentations++;
      if (document.pointerLockElement || this.recordCursor)
        this.cursorNode.position.set(this.pointer.x, this.pointer.y);
      const started = performance.now();
      this.app.renderer.render(this.app.stage);
      const submitted = performance.now();
      this.metrics.inputCpu.push(submitted - started);
      if (this.metrics.inputCpu.length > 600) this.metrics.inputCpu.shift();
      if (this.lastInputAt) {
        this.metrics.inputToFrame.push(submitted - this.lastInputAt);
        if (this.metrics.inputToFrame.length > 600)
          this.metrics.inputToFrame.shift();
        this.lastInputAt = 0;
      }
    }
    press(hit) {
      if (this.focused && MingFocus.press(this, hit)) return;
      if (this.ride) {
        this.ride.jump ??= { time: 0 };
        return;
      }
      if (this.drag?.type === "carry" && this.drag.sticky) {
        const d = this.drag;
        if (d.o.kind === "can" && this.waterReceiver(this.pointer.world)) {
          d.o.state.pourUntil = this.clock + 0.32;
          return;
        }
        if (
          d.o.kind === "kettle" &&
          hit?.o.kind === "cup" &&
          d.o.state.heat > 0.72 &&
          d.o.state.heat < 1.15
        ) {
          this.award("toy:roast", "松风一盏");
          d.o.state.pour = 1;
          d.o.state.heat = 0;
          this.cue("pour", d.o.x, d.o.y);
          return;
        }
        d.forceDrop = true;
        d.home = { x: d.o.x, y: d.o.y };
        this.release();
        return;
      }
      if (!hit) return;
      const o = hit.o,
        p = this.pointer.world;
      o.lastTouched = this.clock;
      if (o.interact) {
        o.interact(hit, p);
        return;
      }
      if (o.kind === "chimes") {
        this.strike(o, hit.part);
        return;
      }
      if (o.kind === "windbell") {
        o.state.angle.velocity += (p.x > o.x ? 1 : -1) * 4.1;
        this.cue("windBell", o.x, o.y, 0.7);
        return;
      }
      if (o.kind === "fan") {
        o.state.speed += 15;
        this.drag = {
          o,
          type: "fan",
          angle: Math.atan2(
            p.y - o.y - o.rig.rotor.y,
            p.x - o.x - o.rig.rotor.x,
          ),
        };
        this.note(320, o.x, o.y);
        return;
      }
      if (o.kind === "cat") {
        o.state.press.velocity += 4;
        o.state.angle.velocity += (p.x - o.x) * 0.02;
        this.drag = { o, type: "pet" };
        this.note(660, o.x, o.y);
        this.award("folk:lodge", "驿舍小憩");
        return;
      }
      if (o.kind === "seesaw") {
        o.state.angle.velocity += (p.x < o.x ? -1 : 1) * 1.8;
        this.drag = { o, type: "seesaw", side: p.x < o.x ? -1 : 1 };
        this.cue("tap", o.x, o.y);
        return;
      }
      if (o.kind === "wheel") {
        o.state.speed += 4.2;
        this.drag = {
          o,
          type: "wheel",
          angle: Math.atan2((p.y - o.y + 29) * 2.8, p.x - o.x),
        };
        return;
      }
      if (o.kind === "ball") {
        Body.setStatic(o.body, false);
        Sleeping.set(o.body, false);
        this.drag = {
          o,
          type: "body",
          samples: [{ x: p.x, y: p.y, t: performance.now() }],
          joint: Constraint.create({
            pointA: p,
            bodyB: o.body,
            pointB: { x: p.x - o.body.position.x, y: p.y - o.body.position.y },
            length: 0,
            stiffness: 0.6,
            damping: 0.18,
          }),
        };
        Composite.add(this.physics.world, this.drag.joint);
        return;
      }
      if (o.kind === "kettle" || o.kind === "can") {
        this.drag = {
          o,
          type: "carry",
          start: { x: p.x, y: p.y },
          home: { x: o.x, y: o.y },
          offset: { x: p.x - o.x, y: p.y - o.y },
        };
        this.cue("tap", o.x, o.y);
        return;
      }
      if (o.kind === "flower") {
        o.state.press.velocity += 1.8;
        this.cue("tap", o.x, o.y);
        return;
      }
      if (o.kind === "stove") {
        o.state.press.velocity += 4;
        this.cue("wood", o.x, o.y);
        return;
      }
      if (
        o.action === "lodge" ||
        o.action === "pot" ||
        o.action === "tower" ||
        o.action === "yard" ||
        o.action === "drum" ||
        o.action === "boat"
      ) {
        this.enterRoom(o.action, o);
        return;
      }
      if (o.action === "chang") {
        o.state.open = !o.state.open;
        this.cue("wood", o.x, o.y);
        return;
      }
      if (o.kind === "building" || o.kind === "pavilion")
        this.enterRoom(o.action, o);
    }
    handleMove(previous) {
      if (this.panning) {
        this.camera.x = this.panning.cx + this.pointer.x - this.panning.x;
        this.camera.y = this.panning.cy + this.pointer.y - this.panning.y;
        return;
      }
      const p = this.pointer.world,
        d = this.drag;
      if (this.entered && !this.transition && !d && previous)
        for (const o of this.interactives)
          if (!o.hidden && !o.removed) o.onPointerMove?.(p, previous);
      if (
        d?.type === "carry" &&
        Math.hypot(p.x - d.start.x, p.y - d.start.y) > 5
      )
        d.moved = true;
      if (d?.type === "body") d.joint.pointA = { ...p };
      if (d?.type === "fan" || d?.type === "wheel") {
        const o = d.o,
          angle = Math.atan2(
            (p.y - o.y + (d.type === "fan" ? -o.rig.rotor.y : 29)) *
              (d.type === "wheel" ? 2.8 : 1),
            p.x - o.x,
          ),
          delta = Math.atan2(
            Math.sin(angle - d.angle),
            Math.cos(angle - d.angle),
          );
        o.state.speed = clamp(o.state.speed + delta * 12, -32, 32);
        d.angle = angle;
        if (
          d.type === "wheel" &&
          performance.now() - (o.lastShared || 0) > 50
        ) {
          o.lastShared = performance.now();
          this.broadcast({
            kind: "surface",
            object: o.id,
            action: "spin",
            phase: o.state.phase,
            speed: o.state.speed,
            at: Date.now(),
          });
        }
      }
      if (this.drag?.o?.onDrag) this.drag.o.onDrag(p, this.drag);
      if (this.pointer.down) {
        const hit = this.hit(p);
        if (
          hit?.o.kind === "chimes" &&
          (this.lastStrike?.o !== hit.o || this.lastStrike?.part !== hit.part)
        )
          this.strike(hit.o, hit.part);
      }
    }
    release() {
      const d = this.drag;
      if (!d) return;
      if (d.type === "carry" && !d.forceDrop && (!d.moved || d.sticky)) {
        d.sticky = true;
        return;
      }
      if (d.o.onRelease) d.o.onRelease(d);
      if (d.type === "wheel")
        this.broadcast({
          kind: "surface",
          object: d.o.id,
          action: "spin",
          phase: d.o.state.phase,
          speed: d.o.state.speed,
          at: Date.now(),
        });
      if (d.joint) {
        Composite.remove(this.physics.world, d.joint);
        const samples = d.samples || [],
          a = samples[0],
          b = samples.at(-1),
          span = a && b ? Math.max(0.016, (b.t - a.t) / 1000) : 1,
          recent = b && performance.now() - b.t < 80;
        Body.setVelocity(d.o.body, {
          x: recent ? (clamp((b.x - a.x) / span, -1800, 1800) / 60) * 0.7 : 0,
          y: recent ? (clamp((b.y - a.y) / span, -1800, 1800) / 60) * 0.7 : 0,
        });
      }
      if (d.o.body)
        this.broadcast({
          kind: "body",
          object: d.o.id,
          x: d.o.body.position.x,
          y: d.o.body.position.y,
          vx: d.o.body.velocity.x,
          vy: d.o.body.velocity.y,
        });
      if (d.type === "carry") {
        d.o.state.returning = {
          x: d.home.x,
          y: d.home.y,
          vx: this.pointer.vx * 0.12,
          vy: this.pointer.vy * 0.12,
        };
      }
      this.drag = null;
      this.lastStrike = null;
    }
    strike(o, i) {
      const b = o.rig.bells[i];
      b.velocity += (this.pointer.vx < 0 ? -1 : 1) * 3.1;
      b.hit = this.clock;
      this.note([262, 294, 330, 392, 440][i], o.x + b.x, o.y - 60);
      this.lastStrike = { o, part: i };
      this.broadcast({ kind: "chime", note: i });
    }
    water(o) {
      this.cue("pour", o.x, o.y);
      this.burst(o.x - 4, o.y - 37, 0xb9e1cd, 5);
      this.broadcast({ kind: "water", plant: o.plant });
      if (o.state.level > 0.99) this.award("plant:" + o.plant);
      if (
        this.objects
          .filter((p) => p.kind === "flower")
          .every((p) => p.state.level > 0.99)
      )
        this.award("toy:garden", "满圃春色");
    }
    waterReceiver(p) {
      return this.interactives.find((o) => {
        if (o.kind !== "flower" && !o.onWater) return false;
        const surface = o.waterSurface || { x: 0, y: -26, radius: 42 };
        return (
          Math.hypot(p.x - o.x - surface.x, p.y - o.y - surface.y) <
          (surface.radius || 42)
        );
      });
    }
    pour(o, dt, target) {
      const s = o.state,
        body = o.rig.body,
        angle = body.rotation,
        x = o.x + 43 * Math.cos(angle) + 3 * Math.sin(angle),
        y = o.y + body.y + 43 * Math.sin(angle) - 3 * Math.cos(angle),
        surface = target?.waterSurface || { x: 0, y: -26 },
        end = target
          ? { x: target.x + surface.x, y: target.y + surface.y }
          : { x: x + 18, y: o.y + 8 },
        flight = clamp(Math.sqrt(Math.max(12, end.y - y) / 400), 0.18, 0.4);
      s.drops = (s.drops || 0) + dt * 45;
      while (s.drops >= 1) {
        s.drops--;
        this.particle(x + Math.random() * 3, y, {
          vx: (end.x - x) / flight + (Math.random() - 0.5) * 8,
          vy: (end.y - y) / flight - 310 * flight,
          gravity: 620,
          life: flight,
          color: 0xd8f3e1,
          size: 1.2,
          type: "water",
          onEnd: () => {
            if (target?.onWater) target.onWater(1 / 45);
            else if (target?.kind === "flower") {
              target.state.wet = (target.state.wet || 0) + 1 / 45;
              if (target.state.wet >= 0.42) {
                target.state.wet -= 0.42;
                target.state.level = Math.min(1, target.state.level + 0.34);
                this.water(target);
              }
            }
          },
        });
      }
    }
    updateObject(o, dt) {
      const s = o.state,
        r = o.rig,
        t = this.clock;
      if (!s || o.removed) return;
      if (o.returning) {
        const q = o.returning;
        q.vx = ((q.vx || 0) + (q.x - o.x) * 160 * dt) * Math.exp(-dt * 18);
        q.vy = ((q.vy || 0) + (q.y - o.y) * 160 * dt) * Math.exp(-dt * 18);
        o.x += q.vx * dt;
        o.y += q.vy * dt;
        o.node.position.set(o.x, o.y);
        o.node.zIndex = o.y;
        if (Math.hypot(q.x - o.x, q.y - o.y) < 0.1) {
          o.x = q.x;
          o.y = q.y;
          o.node.position.set(o.x, o.y);
          o.returning = null;
        }
      }
      if (s.motion) {
        spring(s.motion, 0, dt, 180, 11);
        o.node.rotation = s.motion.value * 0.08;
      }
      if (o.update && o.update(dt, t) === true) return;
      if (o.kind === "building" && r.doorLeft) {
        spring(s.angle, s.open ? 1 : 0, dt, 80, 14);
        r.doorLeft.scale.x = 1 - s.angle.value * 0.91;
        r.doorRight.scale.x = 1 - s.angle.value * 0.91;
      }
      if (o.kind === "tree") {
        r.canopy.rotation = Math.sin(t * 0.8 + o.x) * 0.018;
        r.flex?.(t, o.x);
        r.fronds?.forEach(
          (f, i) => (f.rotation = Math.sin(t * 1.1 + i) * 0.038),
        );
      }
      if (o.kind === "windbell") {
        const old = s.angle.value;
        spring(s.angle, Math.sin(t * 1.3) * 0.008, dt, 38, 1.8);
        r.hanger.rotation = s.angle.value;
        r.ribbon.rotation = spring(
          s.secondary,
          -s.angle.velocity * 0.035,
          dt,
          48,
          4.8,
        );
        if (old * s.angle.value < 0 && Math.abs(s.angle.velocity) > 0.5)
          this.cue("windBell", o.x, o.y, 0.2);
      }
      if (o.kind === "chimes")
        r.bells.forEach((b) => {
          b.velocity += (-b.angle * 49 - b.velocity * 2.1) * dt;
          b.angle += b.velocity * dt;
          b.hinge.rotation = b.angle;
          b.body.rig.clapper.rotation = -b.angle * 0.6;
          b.body.scale.y =
            (1 - r.bells.indexOf(b) * 0.075) *
            (1 + Math.exp(-(t - b.hit) * 25) * 0.035);
        });
      if (o.kind === "fan") {
        s.phase += s.speed * dt;
        s.speed *= Math.exp(-dt * 0.63);
        r.rotor.rotation = s.phase;
      }
      if (o.kind === "cat") {
        const pet = this.drag?.o === o,
          p = this.pointer.world;
        spring(s.press, pet ? 1 : 0, dt, 90, 13);
        spring(
          s.angle,
          pet
            ? clamp((p.x - o.x) / 170, -0.23, 0.23)
            : Math.sin(t * 0.42) * 0.025,
          dt,
          65,
          8,
        );
        r.head.rotation = s.angle.value;
        r.head.y = (r.headRestY ?? -28) - s.press.value * 4;
        r.body.scale.y = 1 + Math.sin(t * 2) * 0.012;
        r.tail.rotation = Math.sin(t * (pet ? 6 : 1.3)) * (pet ? 0.18 : 0.055);
        r.flex?.(t, pet);
        r.eyes.scale.y = 1 - s.press.value * 0.65;
        if (r.paws) {
          r.paws.y =
            -3 -
            Math.max(0, Math.sin(t * (pet ? 6 : 1.2))) * (pet ? 2.6 : 0.15);
          r.ear.rotation =
            Math.pow(Math.max(0, Math.sin(t * 0.57 + 1.4)), 24) * 0.15;
        }
      }
      if (o.kind === "seesaw") {
        const before = s.angle.value;
        const target = MingMotion.load(this, o) * 0.26;
        spring(s.angle, target, dt, 55, 4.8);
        s.angle.value = clamp(s.angle.value, -0.39, 0.39);
        r.plank.rotation = s.angle.value;
        MingMotion.seesaw(this, o, before, s.angle.value, dt);
      }
      if (o.kind === "wheel") {
        const before = s.phase,
          damping = Math.exp(-dt * 0.3);
        s.phase += (s.speed * (1 - damping)) / 0.3;
        s.speed *= damping;
        if (s.phaseError) {
          const correction = s.phaseError * (1 - Math.exp(-dt * 12));
          s.phase += correction;
          s.phaseError -= correction;
        }
        r.disc.rotation = s.phase;
        MingMotion.wheel(this, o, before, s.phase, dt);
      }
      if (o.kind === "ball") {
        o.x = o.body.position.x;
        o.y = o.body.position.y + 15;
        o.node.position.set(o.x, o.y);
        o.node.zIndex = o.y;
        r.body.rotation = o.body.angle + o.body.velocity.x * 0.04;
        if (
          Math.hypot(o.x - this.goal.x, o.y - this.goal.y + 44) < 29 &&
          !s.scored
        ) {
          s.scored = true;
          this.award("toy:ball", "一鞠入门");
          this.burst(o.x, o.y - 15, 0xe8d28a, 14);
          setTimeout(() => {
            Body.setPosition(o.body, { x: 630, y: 635 });
            Body.setVelocity(o.body, { x: 0, y: 0 });
            s.scored = false;
          }, 900);
        }
      }
      if (o.kind === "stove") {
        spring(s.press, 0, dt, 80, 9);
        r.flame.scale.set(
          1 + Math.sin(t * 7) * 0.04 + s.press.value * 0.1,
          1 + Math.sin(t * 9 + 2) * 0.07 + s.press.value * 0.14,
        );
      }
      if (o.kind === "flower") {
        s.growth ??= oscillator();
        spring(s.growth, 0.25 + s.level * 0.75, dt, 45, 9);
        r.shoot.scale.set(0.7 + s.growth.value * 0.3, s.growth.value);
        r.bloom.scale.set(clamp(s.level * 1.7 - 0.5, 0, 1));
        spring(s.press, 0, dt, 65, 6);
        r.shoot.rotation =
          Math.sin(t * 1.5 + o.x) * 0.045 + s.press.value * 0.25;
      }
      if (o.kind === "kettle" || o.kind === "can") {
        const d = this.drag;
        s.lift ??= oscillator();
        spring(s.lift, d?.o === o ? 20 : 0, dt, 200, 18);
        r.body.y = (o.kind === "kettle" ? -37 : -35) - s.lift.value;
        r.shadow.scale.set(1 - s.lift.value * 0.009);
        r.shadow.alpha = 1 - s.lift.value * 0.02;
        if (d?.o === o && d.type === "carry") {
          const p = this.pointer.world;
          o.x = p.x - d.offset.x;
          o.y = p.y - d.offset.y;
          o.node.position.set(o.x, o.y);
          o.node.zIndex = o.y + 30;
          const pouring =
            o.kind === "can" && (this.pointer.down || s.pourUntil > this.clock);
          r.body.rotation = spring(
            s.angle,
            clamp(this.pointer.vx / 9000, -0.23, 0.23) + (pouring ? 0.48 : 0),
            dt,
            100,
            12,
          );
          if (pouring) this.pour(o, dt, this.waterReceiver(p));
        } else if (s.returning) {
          const q = s.returning;
          q.vx += (q.x - o.x) * 110 * dt;
          q.vy += (q.y - o.y) * 110 * dt;
          q.vx *= Math.exp(-dt * 17);
          q.vy *= Math.exp(-dt * 17);
          o.x += q.vx * dt;
          o.y += q.vy * dt;
          o.node.position.set(o.x, o.y);
          o.node.zIndex = o.y;
          r.body.rotation = spring(s.angle, 0, dt, 90, 12);
          if (
            Math.hypot(q.x - o.x, q.y - o.y) < 0.1 &&
            Math.hypot(q.vx, q.vy) < 0.5
          )
            s.returning = null;
        }
        if (o.kind === "kettle") {
          const near = Math.hypot(o.x - this.stove.x, o.y - this.stove.y) < 65;
          s.heat = clamp(s.heat + (near ? 0.32 : -0.16) * dt, 0, 1.5);
          if (s.heat > 0.4 && Math.random() < dt * 7)
            this.particle(o.x, o.y - 52, {
              vx: Math.random() * 8 - 4,
              vy: -18 - Math.random() * 11,
              life: 1.1,
              color: s.heat > 1.15 ? 0xe2bf8c : 0xf5efd4,
              size: 3,
              type: "steam",
            });
        }
      }
    }
    particle(x, y, data) {
      if (this.particles.length > 160) return;
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0.6,
        age: 0,
        color: 0xd5c188,
        size: 3,
        ...data,
      });
    }
    burst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU;
        this.particle(x, y, {
          vx: Math.cos(a) * (25 + Math.random() * 30),
          vy: Math.sin(a) * 25 - 18,
          life: 0.45 + Math.random() * 0.3,
          color,
          size: 1.5 + Math.random() * 2,
        });
      }
    }
    updateEffects(dt) {
      const g = this.effects;
      g.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += dt;
        if (p.age > p.life) {
          this.particles.splice(i, 1);
          p.onEnd?.();
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt + (p.gravity || 0) * dt * dt * 0.5;
        p.vy += (p.gravity || 0) * dt;
        const alpha = (1 - p.age / p.life) * 0.72;
        if (p.type === "water") {
          const length = Math.hypot(p.vx, p.vy) || 1;
          g.moveTo(p.x, p.y)
            .lineTo(p.x - (p.vx / length) * 4, p.y - (p.vy / length) * 4)
            .stroke({ color: 0x75b7b5, width: 2.8, alpha: 0.7 });
          g.circle(p.x, p.y, p.size).fill({ color: p.color, alpha: 0.9 });
        } else if (p.type === "steam") {
          g.moveTo(p.x, p.y)
            .bezierCurveTo(
              p.x + 7,
              p.y - 5,
              p.x - 7,
              p.y - 9,
              p.x + Math.sin(p.age * 9) * 4,
              p.y - 14,
            )
            .stroke({ color: p.color, width: 1.5, alpha });
        } else g.circle(p.x, p.y, p.size).fill({ color: p.color, alpha });
      }
    }
    updateCamera(dt) {
      if (!this.entered || $("journal").open || this.panning || this.wheel)
        return;
      const c = this.camera,
        p = this.pointer;
      const key = (a, b) => Number(this.keys.has(a) || this.keys.has(b));
      const kx = key("d", "arrowright") - key("a", "arrowleft"),
        ky = key("s", "arrowdown") - key("w", "arrowup");
      if (document.pointerLockElement) {
        p.world.x += kx * 520 * dt;
        p.world.y += ky * 520 * dt;
        const s = this.worldToScreen(p.world.x, p.world.y),
          dx = innerWidth * 0.5 - s.x,
          dy = innerHeight * 0.56 - s.y,
          rx = innerWidth * 0.18,
          ry = innerHeight * 0.17;
        const tx = Math.abs(dx) > rx ? dx - Math.sign(dx) * rx : 0,
          ty = Math.abs(dy) > ry ? dy - Math.sign(dy) * ry : 0;
        const rate = 1 - Math.exp(-dt * (9 + Math.hypot(tx, ty) * 0.025));
        c.x += tx * rate;
        c.y += ty * rate;
        return;
      }
      const edge = 70,
        recent = performance.now() - p.last < 80;
      const force = (x, max) =>
        x < edge
          ? (edge - x) / edge
          : x > max - edge
            ? -(x - max + edge) / edge
            : 0;
      const vx = (recent ? force(p.x, innerWidth) * 510 : 0) - kx * 620,
        vy = (recent ? force(p.y, innerHeight) * 510 : 0) - ky * 620;
      c.vx = mix(c.vx, vx, 1 - Math.exp(-dt * 18));
      c.vy = mix(c.vy, vy, 1 - Math.exp(-dt * 18));
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      p.world = this.screenToWorld(p.x, p.y);
    }
    frame(now) {
      const frameStart = performance.now(),
        interval = now - this.previous,
        elapsed = Math.min(interval / 1000, 0.08);
      this.previous = now;
      this.resizeViewport();
      if (performance.now() - this.pointer.last > 32) {
        const damping = Math.exp(-elapsed * 18);
        this.pointer.vx *= damping;
        this.pointer.vy *= damping;
      }
      this.metrics.frames++;
      if (interval > 25) this.metrics.longFrames++;
      this.frameTimes.push(interval);
      if (this.frameTimes.length > 600) this.frameTimes.shift();
      const paused = $("journal").open || !!this.transition;
      this.accumulator += paused ? 0 : elapsed;
      let steps = 0;
      while (this.accumulator >= 1 / 120 && steps < 10) {
        this.clock += 1 / 120;
        for (const o of this.objects) {
          if (o.body) {
            o.previousPose = {
              x: o.body.position.x,
              y: o.body.position.y,
              angle: o.body.angle,
            };
          }
          o.fixedUpdate?.(1 / 120);
        }
        Engine.update(this.physics, 1000 / 120);
        this.accumulator -= 1 / 120;
        steps++;
        this.metrics.physicsSteps++;
        if (window.MingExtras) MingExtras.stepBoat(this, 1 / 120);
      }
      MingMotion.begin(this, elapsed);
      if (!paused)
        for (const o of this.objects)
          this.updateObject(o, Math.min(elapsed, 0.04));
      const blend = this.accumulator * 120;
      for (const o of this.objects)
        if (o.previousPose && o.kind === "ball") {
          o.node.position.set(
            mix(o.previousPose.x, o.body.position.x, blend),
            mix(o.previousPose.y, o.body.position.y, blend) + 15,
          );
        }
      if (!this.room) this.updateCamera(elapsed);
      if (this.drag?.joint) this.drag.joint.pointA = { ...this.pointer.world };
      this.world.position.set(this.camera.x, this.camera.y);
      this.world.scale.set(this.camera.zoom);
      this.updateTiles();
      for (const c of this.tiles.values()) {
        c.waves.position.set(
          Math.sin(this.clock * 0.4) * 3,
          Math.sin(this.clock * 0.8) * 2,
        );
        for (const t of c.decor) {
          const p = this.worldToScreen(t.x, t.y);
          t.visible =
            p.x > -260 &&
            p.x < innerWidth + 260 &&
            p.y > 0 &&
            p.y < innerHeight + 300;
          if (t.visible) {
            t.rig.canopy.rotation = Math.sin(this.clock * 0.8 + t.x) * 0.018;
            t.rig.flex?.(this.clock, t.x);
          }
        }
      }
      for (const o of this.objects) {
        if (o.kind === "collected" || o.removed || o.hidden) {
          o.node.visible = false;
          continue;
        }
        const p = this.worldToScreen(o.x, o.y);
        o.node.visible =
          p.x > -400 &&
          p.x < innerWidth + 400 &&
          p.y > -80 &&
          p.y < innerHeight + 450;
        if (
          o.kind === "coin" &&
          o.node.visible &&
          Math.hypot(o.x - this.pointer.world.x, o.y - this.pointer.world.y) <
            13 &&
          this.entered
        ) {
          profile.coins.add(o.id);
          save();
          this.burst(o.x, o.y, 0xe4ce82, 8);
          o.node.visible = false;
          o.kind = "collected";
        }
      }
      if (this.focused) MingFocus.frame(this, paused ? 0 : elapsed);
      this.updateEffects(paused ? 0 : elapsed);
      this.updatePeers(elapsed);
      if ((document.pointerLockElement || this.ride) && !this.wheel) {
        const p = this.worldToScreen(
          this.pointer.world.x,
          this.pointer.world.y,
        );
        this.pointer.x = p.x;
        this.pointer.y = p.y;
      }
      this.cursorNode.position.set(
        this.pointer.x,
        this.pointer.y -
          (this.ride?.jump
            ? Math.sin(clamp(this.ride.jump.time / 0.6, 0, 1) * Math.PI) * 80
            : 0),
      );
      if (this.entered && (!this.lastAudio || now - this.lastAudio > 80)) {
        this.lastAudio = now;
        this.sound.mix(now, {
          position: this.pointer.world,
          scene: this.scene(),
          room: this.room,
          panel: paused,
          boat: false,
          bridge: false,
        });
      }
      MingMood.tick(this, elapsed);
      if (this.focused) MingFocus.cursor(this);
      if (window.MingRooms) MingRooms.frameTransition(this, elapsed);
      if (this.metrics.frames % 120 === 0) {
        this.objects = this.objects.filter((o) => {
          if (o.removed) {
            o.node.destroy({ children: true });
            return false;
          }
          return true;
        });
      }
      if (!this.transition && this.afterTransition) {
        const next = this.afterTransition;
        this.afterTransition = null;
        next();
      }
      this.app.renderer.render(this.app.stage);
      const submitted = performance.now();
      this.metrics.cpu.push(submitted - frameStart);
      if (this.metrics.cpu.length > 600) this.metrics.cpu.shift();
      if (this.lastInputAt) {
        this.metrics.inputToFrame.push(submitted - this.lastInputAt);
        if (this.metrics.inputToFrame.length > 600)
          this.metrics.inputToFrame.shift();
        this.lastInputAt = 0;
      }
      requestAnimationFrame((t) => this.frame(t));
    }
    travel(id) {
      if (this.focused) return;
      MingMotion.cancel(this);
      this.stopBoat();
      const o = origins[id];
      this.camera.x = innerWidth / 2 - (o.x + 650) * this.camera.zoom;
      this.camera.y = innerHeight * 0.62 - (o.y + 560) * this.camera.zoom;
      this.camera.vx = this.camera.vy = 0;
      this.pointer.x = innerWidth / 2;
      this.pointer.y = innerHeight * 0.62;
      this.pointer.world = this.screenToWorld(this.pointer.x, this.pointer.y);
    }
    enterRoom(action, o) {
      if (this.drag) this.drag.forceDrop = true;
      this.release();
      this.award("visit:" + this.scene());
      this.note(320, o.x, o.y);
      if (action === "arch") this.journal("stone");
      else if (window.MingRooms) MingRooms.open(this, action, o);
    }
    leaveRoom() {
      if (this.focused) return;
      if (window.MingRooms) MingRooms.close(this);
    }
    openJournal() {
      const panel = $("journal");
      if (panel.open) return;
      this.returnToCapture = !!document.pointerLockElement;
      if (this.returnToCapture) document.exitPointerLock();
      panel.showModal();
    }
    closeJournal(resume) {
      const restore = !!this.returnToCapture;
      this.returnToCapture = false;
      $("journal").close();
      if (resume && restore) this.capturePointer();
    }
    journal(page = "main") {
      if (this.focused) return MingFocus.journal(this);
      if (this.wheel) MingMood.end(this);
      if (this.drag) this.drag.forceDrop = true;
      this.release();
      const d = $("journal"),
        el = $("pages");
      let html =
        '<h2>陵间手札</h2><div class="links"><button data-page="map">舆图</button><button data-page="history">十三陵志</button><button data-page="bag">行囊</button><button data-page="sound">' +
        (profile.sound ? "关闭声音" : "开启声音") +
        "</button></div>";
      if (page === "map")
        html +=
          '<h3>游览舆图</h3><div class="grid">' +
          Object.entries(origins)
            .map(
              ([id]) =>
                '<button data-travel="' +
                id +
                '">' +
                { sacred: "神道", chang: "长陵", ding: "定陵" }[id] +
                "</button>",
            )
            .join("") +
          "</div>";
      else if (page === "history")
        html +=
          '<h3>十三陵志</h3><div class="grid">' +
          Heritage.stations
            .map(
              (s) =>
                '<button data-study="' +
                s.id +
                '">' +
                s.name +
                "<small>" +
                s.emperor +
                " · " +
                s.era +
                "</small></button>",
            )
            .join("") +
          "</div>";
      else if (page === "bag")
        html +=
          "<h3>图纹 " +
          profile.coins.size +
          " / 17</h3><p>" +
          [...profile.badges].join(" · ") +
          "</p>";
      else if (page === "stone")
        html +=
          '<h3>石像生</h3><p>长陵神道有狮、獬豸、骆驼、象、麒麟与马。每种石兽两对，一对立姿，另一对坐或卧。</p><a class="source" href="https://www.dpm.org.cn/court/system/236400.html" target="_blank" rel="noopener">故宫博物院</a>';
      else html += "<p>沿神道自在游园。手札记下遇见的故事与收藏。</p>";
      if (page === "bag") {
        const balance =
          profile.coins.size -
          [...profile.owned].reduce((s, id) => s + (hats[id]?.price || 0), 0);
        html +=
          "<p>可用图纹 " +
          balance +
          '</p><div class="grid">' +
          Object.entries(hats)
            .filter(([id, h]) => h.price || profile.owned.has(id))
            .map(
              ([id, h]) =>
                '<button data-wear="' +
                id +
                '">' +
                h.name +
                "<small>" +
                (profile.owned.has(id)
                  ? profile.worn === id
                    ? "已佩戴 · 取下"
                    : "佩戴"
                  : h.price + " 图纹换取") +
                "</small></button>",
            )
            .join("") +
          "</div>";
      }
      html +=
        '<div class="links" style="margin-top:24px"><button data-guide="1">问守陵人</button></div>';
      el.innerHTML = html;
      el.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.guide) {
          this.guide();
          return;
        }
        if (b.dataset.wear) {
          const id = b.dataset.wear,
            h = Object.hasOwn(hats, id) && hats[id];
          if (!h) return;
          const balance =
            profile.coins.size -
            [...profile.owned].reduce((s, k) => s + (hats[k]?.price || 0), 0);
          if (!profile.owned.has(id)) {
            if (balance < h.price) return;
            profile.owned.add(id);
            profile.worn = id;
          } else profile.worn = profile.worn === id ? "" : id;
          save();
          this.decorateCursor(this.cursorNode, profile.worn);
          this.journal("bag");
          return;
        }
        if (b.dataset.page === "sound") {
          profile.sound = !profile.sound;
          save();
          this.sound.enable(profile.sound);
          this.journal(page);
        } else if (b.dataset.page) this.journal(b.dataset.page);
        else if (b.dataset.travel) {
          this.travel(b.dataset.travel);
          this.closeJournal(true);
        } else if (b.dataset.study) this.study(b.dataset.study);
      };
      this.openJournal();
    }
    guide() {
      const el = $("pages");
      el.innerHTML =
        '<h2>问守陵人</h2><p>从十三陵史料条目中查阅，离线可用。</p><form id="ask"><input aria-label="历史问题" maxlength="140" required placeholder="万历的陵有什么特点？"><button type="submit" class="small-button">请教</button></form><p id="reply" aria-live="polite"></p>';
      $("ask").onsubmit = (e) => {
        e.preventDefault();
        $("reply").textContent = Heritage.ask(
          this.scene() === "ding" ? "dingling" : "changling",
          $("ask").querySelector("input").value,
        );
      };
    }
    study(id) {
      const s = Heritage.stations.find((s) => s.id === id);
      if (!s) return;
      $("pages").innerHTML =
        "<h2>" +
        s.name +
        "</h2><p>" +
        s.story +
        "</p><h3>" +
        s.question +
        '</h3><div class="choices">' +
        s.choices
          .map((c, i) => '<button data-answer="' + i + '">' + c + "</button>")
          .join("") +
        '</div><p class="reply"></p><a class="source" href="' +
        s.source +
        '" target="_blank" rel="noopener">原始出处</a>';
      $("pages").onclick = (e) => {
        const b = e.target.closest("[data-answer]");
        if (!b) return;
        const good = +b.dataset.answer === s.answer;
        if (good) {
          b.classList.add("right");
          this.award("study:" + s.id);
        }
        document.querySelector(".reply").textContent = good
          ? s.explanation
          : "再看看场景与史料中的细节。";
      };
      this.openJournal();
    }
    network() {
      if (location.protocol === "file:" || !window.Peer) return;
      const param = new URLSearchParams(location.search),
        room = param.get("room") || (this.focused ? "tea-lodge" : "garden");
      this.net = new PageRoom(
        room,
        () => {
          const scene = this.scene(),
            o = origins[scene];
          return {
            id: this.playerId,
            room,
            scene,
            x: this.room ? this.pointer.world.x : this.pointer.world.x - o.x,
            y: this.room ? this.pointer.world.y : this.pointer.world.y - o.y,
            rx: this.pointer.world.x,
            ry: this.pointer.world.y,
            fx: this.room,
            hat: profile.worn,
          };
        },
        (players) => this.receivePeers(players),
        (e) => this.receive(e),
        (snapshot) => this.applySnapshot(snapshot),
        { interval: 50 },
      );
    }
    broadcast(data) {
      this.net?.send([{ space: this.room, ...data, n: ++this.sequence }]);
    }
    receive(e) {
      if (
        e.sender === this.playerId ||
        (e.space !== undefined && e.space !== this.room)
      )
        return;
      if (e.kind === "expression") {
        const peer = this.peers.get(e.sender);
        if (peer) MingMood.show(peer.node, e.value);
        return;
      }
      if (this.focused && e.kind === "focus") {
        MingFocus.receive(this, e);
        return;
      }
      if (e.kind === "body") {
        const o = this.objects.find((o) => o.id === e.object && o.body);
        if (
          o &&
          this.drag?.o !== o &&
          [e.x, e.y, e.vx, e.vy].every(Number.isFinite)
        ) {
          Body.setPosition(o.body, {
            x: clamp(e.x, -1e6, 1e6),
            y: clamp(e.y, -1e6, 1e6),
          });
          Body.setVelocity(o.body, {
            x: clamp(e.vx, -30, 30),
            y: clamp(e.vy, -30, 30),
          });
        }
        return;
      }
      if (e.kind === "native" || e.kind === "surface") {
        for (const o of this.objects)
          if (o.id === e.object && o.receive) {
            this.remoteEvents++;
            o.receive(e);
          }
        return;
      }
      if (e.kind === "chime") {
        const o = this.objects.find((o) => o.kind === "chimes");
        if (o && o.rig.bells[e.note]) {
          o.rig.bells[e.note].velocity += 3.1;
          this.note([262, 294, 330, 392, 440][e.note], o.x, o.y);
        }
      }
      if (e.kind === "water") {
        const o = this.objects.find((o) => o.plant === e.plant);
        if (o) o.state.level = Math.min(1, o.state.level + 0.34);
      }
    }
    applySnapshot(s) {
      for (const r of s.records || [])
        if (r.kind === "plant") {
          const o = this.objects.find(
            (o) => o.kind === "flower" && o.plant === r.slot,
          );
          if (o) o.state.level = Math.max(o.state.level, r.level / 3);
        }
    }
    receivePeers(players) {
      const present = new Set();
      for (const p of players) {
        if (p.id === this.playerId || p.fx !== this.room) continue;
        const origin = origins[p.scene];
        if (!origin) continue;
        present.add(p.id);
        let peer = this.peers.get(p.id);
        if (!peer) {
          const node = this.makeCursor(p.hat);
          this.depth.addChild(node);
          peer = {
            node,
            x: this.room ? p.x : p.x + origin.x,
            y: this.room ? p.y : p.y + origin.y,
            tx: 0,
            ty: 0,
          };
          this.peers.set(p.id, peer);
        }
        if (peer.hat !== p.hat) {
          this.decorateCursor(peer.node, p.hat);
          peer.hat = p.hat;
        }
        peer.tx = this.room ? p.x : p.x + origin.x;
        peer.ty = this.room ? p.y : p.y + origin.y;
        peer.samples ??= [];
        peer.samples.push({ x: peer.tx, y: peer.ty, t: performance.now() });
        if (peer.samples.length > 12) peer.samples.shift();
      }
      for (const [id, p] of this.peers)
        if (!present.has(id)) {
          p.node.destroy({ children: true });
          this.peers.delete(id);
        }
    }
    updatePeers(dt) {
      const now = performance.now() - 70;
      for (const p of this.peers.values()) {
        const samples = p.samples || [];
        while (samples.length > 2 && samples[1].t < now) samples.shift();
        if (samples.length >= 2) {
          const a = samples[0],
            b = samples[1],
            f = clamp((now - a.t) / Math.max(1, b.t - a.t), 0, 1.35);
          p.x = mix(a.x, b.x, f);
          p.y = mix(a.y, b.y, f);
        } else {
          p.x = mix(p.x, p.tx, 1 - Math.exp(-dt * 20));
          p.y = mix(p.y, p.ty, 1 - Math.exp(-dt * 20));
        }
        p.node.position.set(p.x, p.y);
        p.node.scale.set(1 / this.camera.zoom);
        p.node.zIndex = p.y + 3;
      }
    }
  }
  window.garden = new Garden();
  garden.init().catch((error) => {
    $("error").hidden = false;
    $("error").textContent = "画面初始化失败，请重新载入。";
    console.error(error);
  });
})();
