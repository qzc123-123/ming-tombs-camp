/* Shared GPU world/room transitions and direct manipulation. */
(() => {
  "use strict";
  const A = MingArt,
    { Container, Graphics } = PIXI,
    { Engine, Composite } = Matter,
    TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const saves = new Map(),
    textures = new Map();
  const titles = {
    timber: "营造木作",
    drum: "鼓乐厅",
    boat: "船舫",
    library: "藏书阁",
    kiln: "窑间",
    pot: "梅饮茶灶",
    lodge: "神道驿舍",
    tower: "望山小楼",
    yard: "百戏场",
    rubbing: "拓纹",
    stars: "观星",
    theater: "影戏",
    game: "弈趣",
    vault: "石门暗廊",
  };
  const sceneKeys = [
    "world",
    "ground",
    "depth",
    "air",
    "effects",
    "objects",
    "interactives",
    "tiles",
    "physics",
    "particles",
    "ball",
    "stove",
    "kettle",
    "can",
    "goal",
    "peers",
    "camera",
    "room",
    "outside",
  ];
  function transition(g, run) {
    if (g.transition) return;
    MingMood.cancel(g);
    MingMotion.cancel(g);
    if (g.drag) g.drag.forceDrop = true;
    g.release();
    const screen = g.worldToScreen(g.pointer.world.x, g.pointer.world.y);
    const cover = new Graphics();
    g.app.stage.addChild(cover);
    g.transition = { elapsed: 0, cover, screen, run, changed: false };
  }
  function frameTransition(g, dt) {
    const q = g.transition;
    if (!q) return;
    q.elapsed += dt;
    const mid = 0.15,
      end = 0.4;
    if (q.elapsed >= mid && !q.changed) {
      q.changed = true;
      q.run();
      q.screen = { x: innerWidth / 2, y: innerHeight * 0.58 };
    }
    if (q.elapsed > end) {
      q.cover.destroy();
      g.transition = null;
      return;
    }
    const p =
      q.elapsed < mid ? 1 - q.elapsed / mid : (q.elapsed - mid) / (end - mid);
    const eased = p * p * (3 - 2 * p),
      r = Math.hypot(innerWidth, innerHeight) * eased;
    q.cover.clear().rect(0, 0, innerWidth, innerHeight).fill(0x2c4635);
    if (r > 0) q.cover.circle(q.screen.x, q.screen.y, r).cut();
  }
  function open(g, kind, source) {
    if (g.focused) return;
    if (!titles[kind] || g.transition) return;
    transition(g, () => {
      const saved = {};
      for (const key of sceneKeys) saved[key] = g[key];
      saved.pointer = { ...g.pointer, world: { ...g.pointer.world } };
      saved.scene = g.scene();
      g.worldStack ??= [];
      g.worldStack.push(saved);
      g.app.stage.removeChild(g.world);
      g.world = new Container({ isRenderGroup: true });
      g.ground = new Container();
      g.depth = new Container();
      g.depth.sortableChildren = true;
      g.air = new Container();
      g.effects = new Graphics();
      g.air.addChild(g.effects);
      g.world.addChild(g.ground, g.depth, g.air);
      g.app.stage.addChildAt(g.world, 0);
      g.objects = [];
      g.interactives = [];
      g.tiles = new Map();
      g.particles = [];
      g.peers = new Map();
      g.physics = Engine.create({
        gravity: { x: 0, y: 0 },
        enableSleeping: true,
      });
      g.room = "walk:" + kind;
      g.outside = saved;
      g.camera = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        zoom: Math.min(innerWidth / 1200, innerHeight / 760) * 0.98,
      };
      g.camera.x = (innerWidth - 1200 * g.camera.zoom) / 2;
      g.camera.y = (innerHeight - 760 * g.camera.zoom) / 2;
      g.pointer.world = { x: 610, y: 590 };
      const p = g.worldToScreen(610, 590);
      g.pointer.x = p.x;
      g.pointer.y = p.y;
      const state = saves.get(kind) || {};
      saves.set(kind, state);
      g.roomState = state;
      if (kind === "stars") night(g);
      else if (kind === "boat") deck(g);
      else if (kind === "yard") yard(g);
      else if (kind === "vault") vaultBackground(g);
      else studio(g, kind);
      builders[kind]?.(g, state);
      MingDetails.room(g, kind);
      MingExtras.wire(g);
      if (!["stars", "rubbing", "vault", "theater", "game"].includes(kind))
        book(
          g,
          1050,
          550,
          kind === "timber"
            ? "yuling"
            : kind === "boat"
              ? "qingling"
              : "changling",
        );
      exit(g, kind);
      g.award("visit:" + saved.scene);
      const b =
        document.getElementById("roomBack") ||
        document.body.appendChild(
          Object.assign(document.createElement("button"), {
            id: "roomBack",
            innerHTML: "×",
            ariaLabel: "离开此处",
          }),
        );
      b.onclick = () => close(g);
      b.hidden = false;
    });
  }
  function close(g) {
    if (g.focused) return;
    if (!g.room || g.transition) return;
    transition(g, () => {
      const old = g.world;
      g.release();
      for (const p of g.peers.values()) p.node.destroy({ children: true });
      g.app.stage.removeChild(old);
      old.destroy({ children: true });
      const previous = g.worldStack.pop();
      for (const key of sceneKeys) g[key] = previous[key];
      g.pointer = { ...previous.pointer, world: { ...previous.pointer.world } };
      g.app.stage.addChildAt(g.world, 0);
      g.accumulator = 0;
      const b = document.getElementById("roomBack");
      if (b) b.hidden = !g.room;
    });
  }
  function shape(g, name, svg, x = 0, y = 0, layer = g.depth) {
    const c = A.piece(name, svg);
    c.position.set(x, y);
    c.zIndex = y;
    layer.addChild(c);
    return c;
  }
  function studio(g, kind) {
    if (kind === "lodge" && MingIllustrated.ready) {
      MingIllustrated.background(g);
      return;
    }
    const panel =
      {
        lodge: "#557764",
        kiln: "#8d6244",
        timber: "#916941",
        library: "#695b42",
        pot: "#74814e",
        drum: "#855b45",
      }[kind] || "#60735b";
    shape(
      g,
      "studio-wall-" + kind,
      A.box(-900, -600, 3000, 1600, "#d9c496", 0, "none") +
        A.path("M0 252H1200V900H0Z", "#c69b61", "none") +
        A.path("M0 197H1200V253H0Z", panel, "#4e402d", 2) +
        Array.from({ length: 15 }, (_, i) =>
          A.path(
            `M${i * 80 + 3} 204v42m8-38h58v31H${i * 80 + 11}Z`,
            "none",
            "#2f493c",
            1,
          ),
        ).join("") +
        A.path("M0 197H1200M0 251H1200", "none", "#af8050", 6),
      0,
      0,
      g.ground,
    );
    const floor = new Graphics();
    const wood = [0xc49a60, 0xc2975d, 0xcda267, 0xbe9156, 0xcea56e];
    const project = (x, y) => 600 + (x - 600) * (1 + (y - 253) / 1050);
    for (let j = -5; j < 25; j++) {
      const phase = ((j % 3) + 3) % 3,
        rows = [
          253,
          335 + phase * 51,
          555 + phase * 47,
          807 + phase * 42,
          1050,
        ];
      for (let i = 0; i < rows.length - 1; i++) {
        const top = rows[i],
          bottom = rows[i + 1],
          x = j * 66,
          a = project(x, top),
          b = project(x + 66, top),
          c = project(x + 66, bottom),
          d = project(x, bottom);
        floor
          .poly([a, top, b, top, c, bottom, d, bottom])
          .fill(wood[(((j + i * 3) % 5) + 5) % 5])
          .stroke({ color: 0x6e4b30, width: 1.15, alpha: 0.7 });
        const mid = (top + bottom) / 2;
        for (const f of [0.24, 0.68]) {
          const start = project(x + f * 66, top + 12),
            end = project(x + f * 66, bottom - 14),
            center = project(x + f * 66, mid);
          floor
            .moveTo(start, top + 12)
            .bezierCurveTo(
              center - 3,
              mid - 26,
              center + 3,
              mid + 19,
              end,
              bottom - 14,
            )
            .stroke({
              color: f < 0.5 ? 0xa57a46 : 0xe0b479,
              width: 0.9,
              alpha: 0.6,
            });
        }
        floor
          .circle(a + 6, top + 6, 0.8)
          .circle(b - 6, top + 6, 0.8)
          .fill({ color: 0x795736, alpha: 0.75 });
      }
    }
    g.ground.addChild(floor);
    for (const x of kind === "kiln" ? [420, 870] : [80, 420, 870]) {
      shape(
        g,
        "studio-window",
        A.box(0, 0, 172, 142, "#976841", 4) +
          A.box(5, 5, 162, 132, "#dab77d", 2, "#493e2d", 1.4) +
          A.box(11, 11, 150, 120, "#b9d3ae", 1, "#755531") +
          A.path(
            "M8 118l28-45 28 18 29-39 27 25 44-17v75H8Z",
            "#83a477",
            "none",
          ) +
          A.path("M8 120q55-24 156-9v23H8Z", "#a7bc8b", "none") +
          Array.from({ length: 5 }, (_, i) =>
            A.path(`M${23 + i * 30} 8v126`, "none", "#a98454", 4),
          ).join("") +
          A.path("M8 46h156M8 88h156", "none", "#a98454", 4) +
          A.path("M-7 143h187l-5 8H-3Z", "#9a6d42", "#493e2d", 1.5),
        x,
        57,
        g.ground,
      );
    }
    shape(
      g,
      "studio-beam",
      A.path("M-20-4H1220V27Q589 36-20 26Z", "#8a5636") +
        A.path("M-20 27Q590 37 1220 27v10H-20Z", "#c58b4d") +
        A.path("M-10 246H1210V257H-10Z", "#a87a45") +
        A.path("M20 34v226m1142-226v226", "none", "#9b603c", 20) +
        A.path("M16 44v203m1142-203v203", "none", "#c38451", 3) +
        A.path(
          "M30 37q6 25 30 24v-12q-13 0-17-12m1109 0q-6 25-30 24v-12q13 0 17-12",
          "#ad7845",
        ),
      0,
      0,
      g.ground,
    );
    // Broad, quiet window light is part of the floor, leaving foreground props clear.
    shape(
      g,
      "studio-light",
      A.path("M98 252l140-1 128 251-205 45Z", "#f1d9a057", "none") +
        A.path("M338 252h67l171 271-105 25Z", "#f0d49a35", "none"),
      0,
      0,
      g.ground,
    );
    const lamp = g.add("lantern", 600, 177, { interactive: false });
    lamp.node.scale.set(0.7);
    lamp.rig.shadow.visible = false;
    lamp.update = (dt, t) => {
      lamp.rig.hanger.rotation = Math.sin(t * 1.3) * 0.025;
      return true;
    };
  }
  function deck(g) {
    shape(
      g,
      "deck-water",
      A.box(-1200, -900, 3600, 2700, "#74b5a9", 0, "none"),
      0,
      0,
      g.ground,
    );
    const ripples = new Graphics();
    for (let i = 0; i < 32; i++) {
      const x = ((i * 197) % 1400) - 100,
        y = ((i * 73) % 940) - 90;
      ripples
        .moveTo(x, y)
        .quadraticCurveTo(x + 21, y + 5, x + 46, y)
        .stroke({ color: 0xb1d9bd, width: 1.3, alpha: 0.45 });
    }
    g.ground.addChild(ripples);
    shape(
      g,
      "barge-deck",
      A.path(
        "M49 197Q571 146 1113 228L1152 624Q834 744 281 699Q107 672 38 593Z",
        "#a87e50",
      ) +
        A.path(
          "M57 198Q573 159 1104 233L1137 612Q796 710 282 684Q105 654 52 585Z",
          "#ccaa73",
        ) +
        Array.from({ length: 14 }, (_, i) =>
          A.path(
            `M${57 + i * 80} ${203 + (i % 3) * 4}L${55 + i * 80} ${641 + (i % 2) * 18}`,
            "none",
            "#ae8b59",
            1.4,
          ),
        ).join("") +
        A.path("M48 188Q569 141 1113 220", "none", "#916b44", 9) +
        A.path(
          "M47 188v-56M112 179v-53M209 170v-52M318 163v-53M437 159v-52M563 157v-52M693 162v-53M818 174v-53M938 190v-53M1056 208v-53M1112 218v-53",
          "none",
          "#a98150",
          7,
        ) +
        A.path("M47 133Q574 82 1111 165", "none", "#b58b56", 7),
      0,
      0,
      g.ground,
    );
    for (const x of [80, 1120]) {
      const tree = A.tree("willow");
      tree.position.set(x, 155);
      tree.scale.set(1.9);
      g.depth.addChild(tree);
      tree.zIndex = 155;
    }
  }
  function yard(g) {
    shape(
      g,
      "yard-ground",
      A.box(-1000, -600, 3200, 2200, "#92b955", 0, "none") +
        A.path(
          "M-100 667Q340 581 662 660Q992 721 1320 637",
          "none",
          "#f0d579",
          78,
        ),
      0,
      0,
      g.ground,
    );
    for (const [x, y, type] of [
      [70, 260, "pine"],
      [1050, 280, "willow"],
      [100, 740, "plum"],
    ]) {
      const t = A.tree(type);
      t.position.set(x, y);
      t.scale.set(1.4);
      t.zIndex = y;
      g.depth.addChild(t);
    }
  }
  function night(g) {
    shape(
      g,
      "night-sky",
      A.box(-1200, -1200, 3600, 3000, "#2b4350", 0, "none") +
        A.path(
          "M-200 700L20 430l107 80 155-211 125 141 120-45 152 153 139-100 159 136 135-95 184 211Z",
          "#355b5a",
          "none",
        ),
      0,
      0,
      g.ground,
    );
    const stars = new Graphics();
    for (let i = 0; i < 130; i++) {
      const x = 10 + ((i * 167.129) % 1190),
        y = 15 + ((i * 79.317) % 610);
      stars.circle(x, y, 0.7 + (i % 3) * 0.38).fill({
        color: i % 5 ? 0xe4ddb5 : 0xaed6cb,
        alpha: 0.4 + (i % 5) * 0.1,
      });
    }
    g.ground.addChild(stars);
  }
  function vaultBackground(g) {
    shape(
      g,
      "vault-stone",
      A.box(-1000, -700, 3200, 2100, "#838f80", 0, "none") +
        A.path("M0 583L283 390H917L1200 583V900H0Z", "#aeb29a", "none"),
      0,
      0,
      g.ground,
    );
    const masonry = new Graphics();
    for (let row = 0; row < 9; row++)
      for (let i = 0; i < 12; i++) {
        const x = i * 110 - (row % 2) * 55,
          y = row * 62;
        masonry
          .roundRect(x + 2, y + 2, 105, 57, 4)
          .fill([0xa7ad98, 0xb2b59e, 0xadb29c][(i + row) % 3])
          .stroke({ color: 0x7e8e7b, width: 1.5 });
      }
    g.ground.addChild(masonry);
    shape(
      g,
      "vault-door",
      A.path("M350 590V326Q356 139 600 122Q841 141 850 326V590Z", "#bfbea3") +
        A.path("M375 589V329Q379 171 600 150Q819 172 826 329V589Z", "#a5ae98") +
        A.path("M396 590V340Q398 210 600 187Q803 211 805 340V590Z", "#c9c6a8") +
        A.path("M600 193V590M398 354H802", "none", "#8b9a83", 2.2) +
        A.ell(528, 406, 19, 20, "none", "#83917b", 5) +
        A.ell(675, 406, 19, 20, "none", "#83917b", 5) +
        A.path("M500 380l7-22 15 4 14-4 9 24-22 12Z", "#b5b79c") +
        A.path("M648 380l7-22 15 4 14-4 9 24-22 12Z", "#b5b79c") +
        Array.from({ length: 8 }, (_, i) =>
          A.path(
            `M${350 + i * 71} ${191 + Math.abs(i - 3.5) * 22}l-20-45`,
            "none",
            "#84917d",
            1.6,
          ),
        ).join(""),
      0,
      0,
      g.ground,
    );
  }
  function book(g, x, y, id) {
    let table;
    if (g.room === "walk:lodge" && MingIllustrated.ready) {
      table = g.add("table", x, 630, { interactive: false });
      table.node.scale.set(0.7);
      y = 575;
    }
    const o = g.add("book", x, y, { action: "book" });
    if (table) o.node.zIndex = table.y + 1;
    o.hit = (x, y) => Math.abs(x) < 47 && y > -54 && y < 7;
    o.interact = () => g.study(id);
    return o;
  }
  function exit(g, kind) {
    const node = shape(
      g,
      "room-threshold",
      A.path("M-41 0l12-30h58l12 30Z", "#e3d4a8", "#9e9b76", 1.5) +
        A.path("M-24-9h48m-36-7 12 6 12-6", "none", "#e9e0b8", 2),
      1100,
      700,
    );
    const o = {
      kind: "exit",
      x: 1100,
      y: 700,
      node,
      state: {},
      hit: (x, y) => Math.abs(x) < 50 && y > -36 && y < 12,
      interact: () => close(g),
    };
    g.objects.push(o);
    g.interactives.push(o);
  }
  function touch(g, o, fn) {
    o.hit = (x, y) =>
      Math.abs(x) < o.node.footprint.w * 0.6 &&
      y < 12 &&
      y > -Math.max(55, o.node.footprint.w);
    o.interact = fn;
    return o;
  }
  function impulse(g, o) {
    o.state.motion ??= { value: 0, velocity: 0 };
    o.state.motion.velocity += 4;
    g.cue("tap", o.x, o.y);
  }
  function damp(s, target, dt, k = 100, d = 14) {
    s.velocity += ((target - s.value) * k - s.velocity * d) * dt;
    s.value += s.velocity * dt;
    return s.value;
  }
  function carry(g, o, onDrop) {
    o.returning = null;
    g.drag = {
      o,
      type: "custom-carry",
      offset: { x: g.pointer.world.x - o.x, y: g.pointer.world.y - o.y },
      home: { x: o.x, y: o.y },
    };
    o.onDrag = (p, d) => {
      o.x = p.x - d.offset.x;
      o.y = p.y - d.offset.y;
      o.node.position.set(o.x, o.y);
      o.node.zIndex = o.y + 10;
    };
    o.onRelease = (d) => {
      const p = g.pointer.world;
      if (!onDrop(p, d))
        o.returning = {
          x: d.home.x,
          y: d.home.y,
          vx: g.pointer.vx * 0.1,
          vy: g.pointer.vy * 0.1,
        };
    };
  }
  function holdable(g, o, onDrop) {
    return touch(g, o, () => carry(g, o, onDrop));
  }
  function sparkle(g, o, n = 5) {
    g.burst(o.x, o.y - 28, 0xe3cd88, n);
  }
  const builders = {};
  builders.lodge = (g, s) => {
    const table = g.add("table", 330, 575, { interactive: false }),
      cake = g.add("cake", 330, 495, { action: "cake" }),
      cat = g.add("cat", 620, 594, { action: "cat" }),
      fan = g.add("fan", 900, 440, { action: "fan" }),
      lamp = g.add("lantern", 370, 205, { action: "lantern" }),
      chair = g.add("chair", 890, 638, { action: "chair" });
    if (MingIllustrated.ready) MingIllustrated.mat(g, 620, 602);
    else
      shape(
        g,
        "cat-mat",
        A.ell(0, 0, 83, 24, "#b69767", "#91784d", 1.4) +
          A.ell(0, 0, 73, 18, "none", "#cfb87f", 2) +
          A.path(
            "M-54-10l108 20m-108-12 108 15m-108-6 95 10",
            "none",
            "#bcaa74",
            1,
          ),
        620,
        602,
        g.ground,
      );
    cake.node.zIndex = table.y + 1;
    lamp.rig.shadow.visible = false;
    s.bites ??= 0;
    cake.rig.pieces.forEach(
      (n, i) => (n.visible = i >= Math.floor(s.bites / 3)),
    );
    if (cake.rig.bite)
      for (let i = 0; i < 5; i++)
        cake.rig.bite(i, i === Math.floor(s.bites / 3) ? s.bites % 3 : 0);
    touch(g, cake, () => {
      if (s.bites === 15) {
        s.bites = 0;
        cake.rig.pieces.forEach((n) => {
          n.visible = true;
          n.alpha = 1;
          n.scale.set(1);
        });
        if (cake.rig.bite) for (let i = 0; i < 5; i++) cake.rig.bite(i, 0);
        return;
      }
      const i = Math.floor(s.bites / 3),
        n = cake.rig.pieces[i];
      s.bites++;
      n.visible = s.bites % 3 !== 0;
      if (cake.rig.bite) cake.rig.bite(i, s.bites % 3);
      else {
        n.scale.y = 1 - (s.bites % 3) * 0.25;
        n.y = -11 - (i % 2) * 3 + (s.bites % 3) * 5;
      }
      g.burst(cake.x + n.x, cake.y - 16, 0xd8b57c, 6);
      g.note(523 + Math.random() * 50, cake.x, cake.y);
      if (s.bites === 15) g.award("lodge:cake");
    });
    touch(g, lamp, () => {
      lamp.state.motion ??= { value: 0, velocity: 0 };
      lamp.state.motion.velocity += (g.pointer.world.x > lamp.x ? 1 : -1) * 4;
    });
    lamp.hit = (x, y) =>
      (Math.abs(x) < 36 && y > -103 && y < -32) ||
      (Math.abs(x) < 14 && y >= -32 && y < 5);
    lamp.update = (dt) => {
      s.lamp ??= { value: 0, velocity: 0 };
      damp(s.lamp, 0, dt, 45, 2.8);
      if (lamp.state.motion) {
        s.lamp.velocity += lamp.state.motion.velocity;
        lamp.state.motion = null;
      }
      lamp.rig.hanger.rotation = s.lamp.value;
      lamp.rig.flex?.(s.lamp.velocity, g.clock);
      return true;
    };
    touch(g, chair, () => {
      s.seated = !s.seated;
      g.cursorNode.rotation = s.seated ? 0.12 : 0;
      g.cue("tap", chair.x, chair.y);
      g.award("lodge:chair");
    });
  };
  builders.kiln = (g, s) => {
    const hour = g.add("hourglass", 470, 575, { action: "hourglass" }),
      stone = g.add("hotstones", 760, 600, { action: "hotstone" }),
      can = g.add("can", 930, 617, { action: "can" });
    g.can = can;
    g.add("table", 470, 653, { interactive: false });
    hour.node.zIndex = 654;
    const tile = g.add("table", 260, 540, { interactive: false });
    const samples = shape(
      g,
      "tile-samples",
      A.path("M-57 0q-8-22 7-24q12-3 21 13l-5 10Z", "#cfac58") +
        A.path("M-25-7q-5-25 8-26q10-1 19 16L-4-7Z", "#b3a15f") +
        A.path("M12-14q-4-24 10-24q11 1 19 20l-5 7Z", "#d4b966"),
      260,
      464,
    );
    samples.zIndex = tile.y + 1;
    s.flipped ??= false;
    s.flip ??= { value: 0, velocity: 0 };
    s.sand ??= 0;
    touch(g, hour, () => {
      s.flipped = !s.flipped;
      s.sand = 0;
      g.note(520, hour.x, hour.y);
    });
    hour.update = (dt) => {
      damp(s.flip, s.flipped ? Math.PI : 0, dt, 90, 16);
      hour.rig.body.rotation = s.flip.value;
      s.sand = Math.min(1, s.sand + dt / 4);
      const amount = s.flipped ? 1 - s.sand : s.sand;
      hour.rig.sand
        .clear()
        .poly([-13, -13, 13, -13, 0, -13 - amount * 33])
        .fill(0xc7a15b)
        .poly([-13, -91, 13, -91, 0, -91 + (1 - amount) * 30])
        .fill(0xc7a15b);
      if (s.sand < 1)
        hour.rig.sand
          .moveTo(0, -55)
          .lineTo(0, -16)
          .stroke({ color: 0xd7b872, width: 1 });
      if (s.sand === 1 && s.flipped) g.award("folk:kiln", "灯下识材");
      return true;
    };
    s.heat ??= 0.48;
    s.fuel ??= 0.4;
    s.steam ??= 0;
    s.vapor ??= 0;
    const fuel = shape(
      g,
      "heater-fuel-basket",
      A.path("M944 460l8 35q26 12 51-1l8-34Z", "#bd8b50") +
        A.path("M944 460q32 13 67 0q-31-14-67 0Z", "#65563e") +
        A.path("M951 457l5-19 15-3 10 20m0 4 2-20 15 1 5 18", "#535647") +
        A.path(
          "M958 468l6 24m11-22 3 25m10-25 2 23m9-27-2 22",
          "none",
          "#e1b773",
          1.8,
        ),
      0,
      0,
    );
    const feeder = {
      kind: "fuel-basket",
      x: 977,
      y: 488,
      node: fuel,
      state: {},
      hit: (x, y) => Math.abs(x) < 40 && y > -59 && y < 12,
      interact: () => {
        s.fuel = Math.min(1, s.fuel + 0.3);
        g.cue("wood", 760, 600);
        g.burst(760, 563, 0xf1b257, 7);
      },
    };
    g.objects.push(feeder);
    g.interactives.push(feeder);
    shape(
      g,
      "heat-gauge",
      A.box(1018, 273, 59, 139, "#9b6d43", 12) +
        A.box(1033, 288, 29, 110, "#e6d9af", 8) +
        A.path("M1050 298v77", "none", "#9c9270", 8) +
        A.ell(1050, 383, 10, 10, "#8b7760"),
      0,
      0,
      g.ground,
    );
    // The thermometer belongs to the exhibit, rather than to a HUD.
    const mercury = new Graphics();
    g.ground.addChild(mercury);
    const needle = { value: s.heat, velocity: 0 };
    touch(g, stone, () => g.cue("tap", stone.x, stone.y));
    stone.waterSurface = { x: 0, y: -50, radius: 76 };
    stone.onWater = (amount) => {
      const energy = Math.max(0, s.heat - 0.12);
      s.heat = Math.max(0.08, s.heat - amount * 0.24);
      s.steam = Math.min(2, s.steam + amount * energy * 5);
      if (energy > 0.14) {
        s.wetTime = (s.wetTime || 0) + amount;
        if (s.wetTime > 0.5) {
          s.wetTime = 0;
          g.cue("pour", stone.x, stone.y);
          g.award("kiln:steam");
        }
      }
    };
    stone.update = (dt, t) => {
      s.fuel = Math.max(0, s.fuel - dt * 0.015);
      s.heat += (0.08 + s.fuel * 0.92 - s.heat) * (1 - Math.exp(-dt * 0.16));
      stone.rig.glow.alpha =
        clamp(s.heat * 1.5, 0, 1) * (0.87 + Math.sin(t * 9) * 0.08);
      const temperature = damp(needle, s.heat, dt, 38, 12);
      mercury
        .clear()
        .roundRect(1047, 375 - temperature * 70, 6, temperature * 70 + 9, 3)
        .fill(0xc95f3d)
        .circle(1050, 383, 7)
        .fill(0xc95f3d);
      for (let i = 0; i < 6; i++)
        mercury
          .moveTo(1056, 304 + i * 13)
          .lineTo(1060, 304 + i * 13)
          .stroke({ color: 0x6b634d, width: 1 });
      s.steam *= Math.exp(-dt * 1.7);
      s.vapor += Math.min(1, s.steam) * dt * 45;
      while (s.vapor >= 1) {
        s.vapor--;
        g.particle(stone.x + (Math.random() - 0.5) * 65, stone.y - 60, {
          vx: (Math.random() - 0.5) * 20,
          vy: -32 - Math.random() * 27,
          life: 1.3 + Math.random() * 0.8,
          size: 3,
          color: 0xf8efd9,
          type: "steam",
        });
      }
      return true;
    };
  };
  builders.drum = (g, s) => {
    const drums = [
      [330, 565, 1.3, 150],
      [605, 570, 1, 262],
      [830, 560, 0.78, 390],
    ];
    s.notes ??= [];
    drums.forEach(([x, y, size, hz], i) => {
      const o = g.add("drum", x, y, { variant: size });
      o.state.hit = { value: 0, velocity: 0 };
      o.hit = (x, y) =>
        Math.abs(x) < 45 * size && y < -20 * size && y > -83 * size;
      o.interact = () => {
        o.state.hit.velocity = -3.7;
        g.cue("drum", x, y, hz);
        s.notes.push(i);
        s.notes = s.notes.slice(-3);
        if (s.notes.join() === "0,2,1") g.award("walk:drum", "鼓声相答");
        sparkle(g, o, 3);
      };
      o.update = (dt) => {
        const a = damp(o.state.hit, 0, dt, 370, 17);
        o.rig.skin.scale.y = 1 + a * 0.17;
        o.rig.shell.y = -22 + a * 4;
        return true;
      };
    });
    const bells = g.add("chimes", 1040, 363, { action: "chimes" });
    bells.node.scale.set(0.65);
  };
  builders.pot = (g, s) => {
    const pot = g.add("cauldron", 610, 585, { action: "cauldron" }),
      cup = g.add("cup", 935, 624, { action: "cup" });
    g.add("table", 300, 556, { interactive: false });
    g.add("table", 930, 464, { interactive: false });
    s.heat ??= 0;
    s.plum ??= 0;
    s.peel ??= 0;
    s.stir ??= 0;
    s.angle ??= 0;
    s.color ??= { r: 196, g: 179, b: 123 };
    const foods = [
      ["wood", 250, 660],
      ["plum", 300, 475],
      ["peel", 930, 384],
    ];
    foods.forEach(([type, x, y]) => {
      const o = g.add("ingredient", x, y, { variant: type });
      if (type !== "wood") o.node.zIndex = y + 82;
      touch(g, o, () => {
        const piece = A.ingredient(type);
        piece.rig.shadow.visible = false;
        piece.position.set(x, y);
        piece.zIndex = 2000;
        g.depth.addChild(piece);
        const start = g.clock;
        const flight = {
          kind: "flight",
          x,
          y,
          node: piece,
          state: {},
          update: () => {
            const p = clamp((g.clock - start) / 0.42, 0, 1);
            piece.position.set(
              x + (pot.x - x) * p,
              y + (pot.y - 70 - y) * p - Math.sin(p * Math.PI) * 100,
            );
            piece.scale.set(1 - p * 0.4);
            piece.alpha = 1 - p * 0.5;
            if (p === 1) {
              piece.visible = false;
              flight.removed = true;
              flight.update = () => true;
              type === "wood"
                ? (s.heat = Math.min(1, s.heat + 0.36))
                : (s[type] = Math.min(1, s[type] + 0.4));
              g.cue("splash", pot.x, pot.y - 70);
              g.burst(
                pot.x,
                pot.y - 70,
                type === "peel" ? 0xd0a35a : 0xa98251,
                5,
              );
            }
            return true;
          },
        };
        g.objects.push(flight);
      });
    });
    pot.hit = (x, y) => Math.abs(x) < 77 && y > -112 && y < -35;
    pot.interact = () => {
      g.drag = {
        o: pot,
        type: "stir",
        angle: Math.atan2(
          g.pointer.world.y - pot.y + 68,
          g.pointer.world.x - pot.x,
        ),
      };
    };
    pot.onDrag = (p, d) => {
      const a = Math.atan2((p.y - pot.y + 68) * 2, p.x - pot.x);
      s.stir += Math.abs(
        Math.atan2(Math.sin(a - d.angle), Math.cos(a - d.angle)),
      );
      s.angle = a;
      d.angle = a;
    };
    pot.update = (dt, t) => {
      const target =
        s.plum > 0
          ? s.peel > 0
            ? { r: 157, g: 106, b: 67 }
            : { r: 145, g: 100, b: 70 }
          : { r: 196, g: 179, b: 123 };
      for (const k of ["r", "g", "b"])
        s.color[k] += (target[k] - s.color[k]) * (1 - Math.exp(-dt * 2));
      pot.rig.soup.tint =
        (Math.round(s.color.r) << 16) |
        (Math.round(s.color.g) << 8) |
        Math.round(s.color.b);
      pot.rig.fire.scale.set(
        0.55 + s.heat * 0.65,
        0.5 + s.heat * 0.6 + Math.sin(t * 11) * 0.05,
      );
      pot.rig.ladle.rotation = -0.1 + Math.sin(s.angle) * 0.25;
      pot.rig.bubbles.clear();
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.7 + i * 0.27) % 1;
        if (s.heat > 0.1)
          pot.rig.bubbles
            .ellipse(
              Math.cos(i * 3.1 + s.angle) * 37,
              -68 + Math.sin(i * 3.1 + s.angle) * 10 - p * 3,
              1 + p * 4,
              1 + p * 1.4,
            )
            .stroke({ color: 0xe5d4a4, width: 0.9, alpha: (1 - p) * s.heat });
      }
      if (s.heat > 0.25 && Math.random() < dt * 12)
        g.particle(pot.x + (Math.random() - 0.5) * 66, pot.y - 90, {
          vx: Math.random() * 10 - 5,
          vy: -25,
          life: 1.3,
          color: 0xf2e9cb,
          type: "steam",
        });
      return true;
    };
    touch(g, cup, () => {
      if (s.plum && s.peel && s.heat) {
        g.award("folk:pot", "灶间梅饮");
        sparkle(g, cup, 8);
        g.cue("pour", cup.x, cup.y);
        for (let i = 0; i < 4; i++)
          g.particle(cup.x + i * 3, cup.y - 33, {
            vx: 0,
            vy: -17,
            life: 1.2,
            color: 0xf6ecd0,
            type: "steam",
          });
      } else {
        cup.state.motion = { value: 0, velocity: 3 };
        g.note(410, cup.x, cup.y);
      }
    });
  };
  builders.timber = (g, s) => {
    const base = g.add("stonebase", 650, 597, { action: "base" }),
      wood = g.add("timber", 340, 608, { action: "timber" }),
      mallet = g.add("mallet", 870, 613, { action: "mallet" }),
      column = g.add("column", 650, 545, { interactive: false });
    column.node.visible = !!s.placed;
    column.hidden = !s.placed;
    s.placed ??= false;
    s.settled ??= { value: 0, velocity: 0 };
    touch(g, base, () => {
      g.burst(base.x, base.y - 50, 0xc9be92, 6);
      g.cue("tap", base.x, base.y);
    });
    touch(g, wood, () => {
      if (s.placed) return;
      column.hidden = false;
      column.node.visible = true;
      column.x = wood.x;
      column.y = wood.y;
      column.node.position.set(column.x, column.y);
      carry(g, column, (p) => {
        if (Math.hypot(p.x - base.x, p.y - base.y + 52) < 85) {
          s.placed = true;
          column.x = base.x;
          column.y = base.y - 51;
          column.node.position.set(column.x, column.y);
          s.settled.velocity = 1.8;
          sparkle(g, base, 6);
          return true;
        }
        column.hidden = true;
        column.node.visible = false;
        return true;
      });
    });
    touch(g, mallet, () => {
      if (!s.placed) {
        impulse(g, mallet);
        return;
      }
      if (s.strike) return;
      s.strike = { time: 0, hit: false };
    });
    mallet.update = (dt) => {
      const q = s.strike;
      if (!q) return true;
      q.time += dt;
      const t = q.time,
        fly = clamp(t / 0.3, 0, 1),
        back = clamp((t - 0.49) / 0.36, 0, 1),
        ease = fly * fly * (3 - 2 * fly),
        returning = back * back * (3 - 2 * back),
        weight = ease * (1 - returning);
      mallet.node.position.set(
        870 + (630 - 870) * weight,
        613 +
          (405 - 613) * weight -
          Math.sin(fly * Math.PI) * 70 * (1 - returning),
      );
      mallet.node.rotation =
        (-0.65 * Math.sin(fly * Math.PI) +
          Math.sin(clamp((t - 0.29) / 0.14, 0, 1) * Math.PI) * 0.65) *
        (1 - returning);
      mallet.node.zIndex = 800;
      if (t > 0.42 && !q.hit) {
        q.hit = true;
        s.settled.velocity = 3;
        g.cue("wood", column.x, column.y);
        g.award("walk:timber", "榫卯相合");
        sparkle(g, base, 8);
      }
      if (t > 0.86) {
        s.strike = null;
        mallet.node.position.set(870, 613);
        mallet.node.rotation = 0;
        mallet.node.zIndex = 613;
      }
      return true;
    };
    column.update = (dt) => {
      damp(s.settled, 0, dt, 230, 16);
      column.node.rotation = s.settled.value * 0.025;
      column.node.y = column.y + s.settled.value * 2;
      return true;
    };
    const rubbing = g.add("table", 1040, 470, { interactive: false });
    const tablet = shape(
      g,
      "rubbing-mini",
      A.box(-37, -26, 74, 45, "#a5ad92", 4) +
        A.path(
          "M-27 2q9-13 19-3q-3-17 12-19q18 0 15 12q13 0 14 10",
          "none",
          "#d7d2aa",
          2,
        ),
      1040,
      390,
    );
    tablet.zIndex = 471;
    const entry = {
      kind: "artifact",
      x: 1040,
      y: 390,
      node: tablet,
      state: {},
      hit: (x, y) => Math.abs(x) < 45 && y > -30 && y < 24,
      interact: () => open(g, "rubbing"),
    };
    g.objects.push(entry);
    g.interactives.push(entry);
  };
  builders.library = (g, s) => {
    shape(
      g,
      "bookcase",
      A.box(180, 56, 670, 251, "#a47e51", 3) +
        A.box(197, 72, 636, 222, "#796e4b", 1) +
        A.path(
          "M190 147h654m-654 76h654M410 67v230m218-230v230",
          "none",
          "#c4a16a",
          10,
        ) +
        Array.from({ length: 17 }, (_, i) =>
          A.path(
            `M${217 + i * 36} ${110 + (i % 3) * 17}v25h14v-${25 + (i % 3) * 3}Z`,
            ["#b58c59", "#88a68b", "#ab7661"][i % 3],
            "#615d41",
            1,
          ),
        ).join(""),
      0,
      0,
      g.ground,
    );
    s.archived ??= new Set();
    const entries = [
      ["changling", "永乐", "#b98862", 350],
      ["jingling", "宣德", "#87a18b", 600],
      ["dingling", "万历", "#a58b66", 850],
    ];
    entries.forEach(([id, era, color, x], i) => {
      const o = g.add("book", x, 590, { variant: color });
      const label = new PIXI.Text({
        text: era,
        style: { fontFamily: "Songti SC", fontSize: 15, fill: 0x776b4b },
      });
      label.anchor.set(0.5);
      label.position.set(0, -22);
      label.rotation = 0.13;
      o.node.addChild(label);
      holdable(g, o, (p) => {
        if (p.y < 340 && p.x > 190 && p.x < 850) {
          s.archived.add(i);
          o.x = 300 + i * 180;
          o.y = 273;
          o.node.position.set(o.x, o.y);
          o.node.scale.set(0.65);
          if (s.archived.size === 3) g.award("walk:library", "三卷归架");
          g.cue("wood", o.x, o.y);
          return true;
        }
        return false;
      });
      o.interact = () => {
        o.state.downAt = g.clock;
        carry(g, o, (p, d) => {
          if (Math.hypot(p.x - d.home.x, p.y - d.home.y) < 13) {
            g.study(id);
            return false;
          }
          if (p.y < 340 && p.x > 190 && p.x < 850) {
            s.archived.add(i);
            o.x = 300 + i * 180;
            o.y = 273;
            o.node.position.set(o.x, o.y);
            o.node.scale.set(0.65);
            if (s.archived.size === 3) g.award("walk:library", "三卷归架");
            return true;
          }
          return false;
        });
      };
    });
    const scope = g.add("scope", 1020, 610, { action: "stars" });
    touch(g, scope, () => open(g, "stars"));
  };
  builders.tower = (g, s) => {
    const dial = g.add("dial", 330, 586, { action: "dial" }),
      squirrel = g.add("squirrel", 630, 590, { action: "squirrel" }),
      hatch = g.add("hatch", 940, 400, { action: "hatch" });
    s.dial ??= 0;
    s.motion ??= { value: 0, velocity: 0 };
    s.window ??= { value: 0, velocity: 0 };
    s.open ??= false;
    touch(g, dial, () => {
      s.dial = (s.dial + 1) % 5;
      g.drag = { o: dial, type: "dial" };
      g.note([247, 294, 392, 588, 330][s.dial], dial.x, dial.y);
      if (s.dial === 2) g.award("tower:dial");
    });
    dial.onDrag = (p) => {
      const angle = Math.atan2(Math.min(0, p.y - dial.y + 35), p.x - dial.x);
      s.dial = clamp(Math.round((angle + Math.PI) / (Math.PI / 4)), 0, 4);
    };
    dial.update = (dt) => {
      damp(s.motion, (s.dial * Math.PI) / 4, dt, 120, 17);
      dial.rig.pointer.rotation = s.motion.value;
      return true;
    };
    touch(g, squirrel, () => {
      s.hop = { value: 0, velocity: -270 };
      g.note(780, squirrel.x, squirrel.y);
      g.award("tower:squirrel");
    });
    squirrel.update = (dt, t) => {
      if (s.hop) {
        s.hop.velocity += 900 * dt;
        s.hop.value += s.hop.velocity * dt;
        if (s.hop.value > 0) {
          s.hop.value = 0;
          s.hop.velocity = 0;
        }
      }
      squirrel.rig.body.y = s.hop?.value || 0;
      squirrel.rig.tail.rotation =
        Math.sin(t * 2) * 0.04 + (s.hop?.value || 0) * 0.002;
      return true;
    };
    touch(g, hatch, () => {
      s.open = !s.open;
      g.cue("wood", hatch.x, hatch.y);
      g.award("tower:hatch");
    });
    hatch.update = (dt) => {
      damp(s.window, s.open ? 1 : 0, dt, 70, 16);
      hatch.rig.left.x = -65 * s.window.value;
      hatch.rig.right.x = 65 * s.window.value;
      return true;
    };
  };
  builders.boat = (g, s) => {
    const flag = g.add("sail", 340, 405, { action: "flag" });
    flag.node.scale.set(0.7);
    const sail = g.add("sail", 630, 537, { action: "sail" }),
      helm = g.add("dial", 930, 586, { action: "helm" }),
      skiff = g.add("skiff", 320, 644, { action: "sailing" });
    s.raised ??= false;
    s.mast ??= { value: 0.2, velocity: 0 };
    s.helm ??= { value: 0, velocity: 0 };
    touch(g, flag, () => {
      flag.state.speed = 2.4;
      g.cue("tap", flag.x, flag.y);
    });
    flag.update = (dt, t) => {
      flag.state.speed *= Math.exp(-dt * 2);
      flag.rig.cloth.skew.x =
        Math.sin(t * 3) * 0.035 + Math.sin(t * 5) * flag.state.speed * 0.05;
      return true;
    };
    touch(g, sail, () => {
      s.raised = !s.raised;
      g.cue("wood", sail.x, sail.y);
    });
    sail.update = (dt, t) => {
      damp(s.mast, s.raised ? 1 : 0.18, dt, 70, 13);
      sail.rig.cloth.scale.y = s.mast.value;
      sail.rig.cloth.skew.x = Math.sin(t * 1.7) * 0.025;
      return true;
    };
    touch(g, helm, () => {
      s.helm.velocity += 4;
      g.drag = { o: helm, type: "helm" };
      if (s.raised) g.award("walk:boat", "顺风离岸");
    });
    helm.onDrag = (p) => {
      s.helm.value = Math.atan2(p.y - helm.y + 35, p.x - helm.x);
    };
    helm.update = (dt) => {
      damp(s.helm, 0, dt, 20, 2);
      helm.rig.pointer.rotation = s.helm.value;
      return true;
    };
    touch(g, skiff, () => {
      close(g);
      g.afterTransition = () => g.startBoat?.();
    });
  };
  builders.rubbing = (g, s) => {
    shape(
      g,
      "rubbing-table-top",
      A.path("M155 652L252 222H948l97 430-54 29H207Z", "#b38d5a") +
        A.path("M181 643L269 242H931l88 401Z", "#d3b17b"),
      0,
      0,
      g.ground,
    );
    const tablet = shape(
      g,
      "cloud-tablet-frame",
      A.box(315, 275, 570, 255, "#a9b29b", 9) +
        A.box(330, 290, 540, 224, "#6b7b67", 4),
      0,
      0,
      g.depth,
    );
    shape(
      g,
      "rubbing-paper",
      A.path(
        "M338 298q254-9 523 0l-2 209q-260 7-522 0Z",
        "#f3e8c8",
        "#b9ae85",
        1.2,
      ),
      0,
      0,
      g.air,
    );
    const ink = shape(
      g,
      "rubbing-ink",
      A.path(
        "M390 405q63 1 57-33q-1-38 42-32q16-48 60-25q34 11 21 42q54-10 56 23q-2 35-52 27h-67q-34 1-30-19q2-23 31-16q21 6 9 20",
        "none",
        "#4f5845",
        6,
      ) +
        A.path(
          "M670 385q24-31 48-8q5-34 34-27q28 10 19 29q37-4 39 24q-4 24-44 17h-49q-23 1-20-15",
          "none",
          "#5c6250",
          4,
        ) +
        A.path(
          "M376 448q140 37 410-1m-389 15q191 36 363 0",
          "none",
          "#656a54",
          3,
        ),
      0,
      0,
      g.air,
    );
    const mask = new Graphics();
    g.air.addChild(mask);
    ink.mask = mask;
    s.cells ??= new Set();
    for (const id of s.cells) {
      const [x, y] = id.split(",").map(Number);
      mask.rect(337 + x * 14, 297 + y * 14, 14, 14).fill(0xffffff);
    }
    const tool = shape(
      g,
      "rubbing-pad",
      A.ell(0, 0, 23, 11, "#6b6650", A.P.ink, 2) +
        A.path("M-22-2q-2-24 22-25q24 2 22 25Z", "#9b8a62") +
        A.ell(0, -23, 12, 5, "#b7a778", A.P.ink, 1),
      915,
      568,
      g.air,
    );
    const hand = {
      kind: "rubbing",
      x: 600,
      y: 509,
      node: tablet,
      state: {},
      hit: (x, y, p) => p.x > 337 && p.x < 861 && p.y > 297 && p.y < 508,
      interact: () => {
        g.drag = { o: hand, type: "rub" };
        hand.onDrag(g.pointer.world);
      },
    };
    hand.onDrag = (p) => {
      tool.position.set(p.x + 10, p.y + 7);
      if (p.x < 337 || p.x > 861 || p.y < 297 || p.y > 508) return;
      const x = Math.floor((p.x - 337) / 14),
        y = Math.floor((p.y - 297) / 14);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx,
            yy = y + dy,
            id = xx + "," + yy;
          if (xx < 0 || xx > 36 || yy < 0 || yy > 14 || s.cells.has(id))
            continue;
          s.cells.add(id);
          mask.rect(337 + xx * 14, 297 + yy * 14, 14, 14).fill(0xffffff);
        }
      if (Math.random() < 0.15) g.burst(p.x, p.y, 0x9f9a78, 1);
      if (s.cells.size > 290) g.award("toy:rub", "墨里观云");
    };
    hand.onRelease = () => tool.position.set(915, 568);
    g.objects.push(hand);
    g.interactives.push(hand);
  };
  builders.stars = (g, s) => {
    const target = { x: 480, y: 275 };
    shape(
      g,
      "star-target",
      A.path("M0-14L3-3L14 0L3 3L0 14L-3 3L-14 0L-3-3Z", "#ead18a", "none"),
      target.x,
      target.y,
    );
    const lens = new Graphics();
    const o = {
      kind: "lens",
      x: 600,
      y: 380,
      node: lens,
      state: {},
      hit: () => true,
      interact: () => {
        g.drag = { o, type: "lens" };
      },
    };
    g.depth.addChild(lens);
    g.objects.push(o);
    g.interactives.push(o);
    o.onDrag = (p) => {
      o.x = p.x;
      o.y = p.y;
    };
    o.onRelease = () => {
      if (Math.hypot(o.x - target.x, o.y - target.y) < 40) {
        g.award("toy:star", "夜识星芒");
        g.burst(target.x, target.y, 0xeed99b, 17);
      }
    };
    o.update = () => {
      lens
        .clear()
        .circle(o.x, o.y, 67)
        .fill({ color: 0x8cbdaf, alpha: 0.12 })
        .stroke({ color: 0xbda76b, width: 5 })
        .circle(o.x, o.y, 60)
        .stroke({ color: 0xe2d3a4, width: 1.3 })
        .moveTo(o.x - 18, o.y)
        .lineTo(o.x - 7, o.y)
        .moveTo(o.x + 7, o.y)
        .lineTo(o.x + 18, o.y)
        .moveTo(o.x, o.y - 18)
        .lineTo(o.x, o.y - 7)
        .moveTo(o.x, o.y + 7)
        .lineTo(o.x, o.y + 18)
        .stroke({ color: 0xf0e4ba, width: 1.5 });
      return true;
    };
  };
  builders.vault = (g, s) => {
    s.found ??= new Set();
    s.holding ??= false;
    const lamp = g.add("lantern", 230, 673, { action: "lantern" });
    lamp.node.scale.set(0.38);
    let texture = textures.get("light");
    if (!texture) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1024;
      const c = cv.getContext("2d"),
        gradient = c.createRadialGradient(512, 512, 10, 512, 512, 512);
      gradient.addColorStop(0, "rgba(23,38,32,0)");
      gradient.addColorStop(0.12, "rgba(23,38,32,.02)");
      gradient.addColorStop(0.24, "rgba(20,35,29,.47)");
      gradient.addColorStop(0.43, "rgba(19,32,27,.78)");
      gradient.addColorStop(1, "rgba(19,32,27,.85)");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 1024, 1024);
      texture = PIXI.Texture.from(cv);
      textures.set("light", texture);
    }
    const dark = new PIXI.Sprite(texture);
    dark.anchor.set(0.5);
    dark.width = dark.height = 2400;
    g.air.addChild(dark);
    touch(g, lamp, () => {
      s.holding = !s.holding;
      g.note(490, lamp.x, lamp.y);
    });
    const clues = [
      ["arch", 435, 260],
      ["knocker", 676, 403],
      ["brace", 822, 531],
    ];
    clues.forEach(([id, x, y]) => {
      const node = shape(
        g,
        "vault-mark-" + id,
        A.ell(0, 0, 6, 6, "#d2c492", "#7e8469", 1.2),
        x,
        y,
      );
      const o = {
        kind: "clue",
        x,
        y,
        node,
        state: {},
        hit: (a, b) =>
          s.holding &&
          Math.hypot(g.pointer.world.x - x, g.pointer.world.y - y) < 34,
        interact: () => {
          s.found.add(id);
          g.award("lantern:" + id);
          sparkle(g, o, 7);
          g.note(390 + s.found.size * 80, x, y);
        },
      };
      g.objects.push(o);
      g.interactives.push(o);
    });
    lamp.update = (dt, t) => {
      if (s.holding) {
        lamp.x = g.pointer.world.x + 27;
        lamp.y = g.pointer.world.y + 14;
        lamp.node.position.set(lamp.x, lamp.y);
        lamp.node.zIndex = 2000;
        dark.position.set(g.pointer.world.x, g.pointer.world.y);
      } else dark.position.set(230, 650);
      lamp.rig.hanger.rotation = Math.sin(t * 3) * 0.02;
      return true;
    };
    const portal = shape(
      g,
      "vault-open-dark",
      A.path(
        "M402 587V340Q402 215 600 193Q798 215 798 340V587Z",
        "#36483e",
        "#7d8e76",
        2,
      ),
      0,
      0,
      g.depth,
    );
    portal.zIndex = 100;
    const left = shape(
        g,
        "vault-left-leaf",
        A.path("M402 587V340Q402 215 600 193V587Z", "#c9c6a8") +
          A.ell(528, 406, 19, 20, "none", "#83917b", 5) +
          A.path("M500 380l7-22 15 4 14-4 9 24-22 12Z", "#b5b79c"),
        0,
        0,
        g.depth,
      ),
      right = shape(
        g,
        "vault-right-leaf",
        A.path("M600 193Q798 215 798 340V587H600Z", "#c9c6a8") +
          A.ell(675, 406, 19, 20, "none", "#83917b", 5) +
          A.path("M648 380l7-22 15 4 14-4 9 24-22 12Z", "#b5b79c"),
        0,
        0,
        g.depth,
      );
    left.zIndex = right.zIndex = 101;
    left.pivot.set(402, 390);
    left.position.set(402, 390);
    right.pivot.set(798, 390);
    right.position.set(798, 390);
    s.opening ??= { value: 0, velocity: 0 };
    const gate = {
      kind: "gate-model",
      x: 600,
      y: 585,
      node: new Container(),
      state: {},
      hit: (x, y) =>
        Math.abs(x) < 185 && y > -330 && y < 10 && s.found.size === 3,
      interact: () => {
        if (s.opening.value > 0.8) {
          g.study("dingling");
          return;
        }
        s.open = true;
        g.cue("wood", 600, 470);
        g.award("walk:vault", "持灯识券");
      },
      update: (dt) => {
        damp(s.opening, s.open ? 1 : 0, dt, 24, 10);
        left.scale.x = right.scale.x = 1 - s.opening.value * 0.94;
        return true;
      },
    };
    g.depth.addChild(gate.node);
    g.objects.push(gate);
    g.interactives.splice(g.interactives.indexOf(lamp) + 1, 0, gate);
  };
  builders.yard = (g) => {
    g.add("seesaw", 385, 575, { action: "seesaw" });
    g.add("wheel", 820, 470, { action: "wheel" });
    const ball = g.add("ball", 500, 485, { action: "volley" });
    const q = ball.state;
    Object.assign(q, {
      z: 70,
      vz: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      rotation: 0,
      landings: 0,
      squash: { value: 0, velocity: 0 },
    });
    const kick = (p = g.pointer.world, velocity = g.pointer) => {
      q.vx = clamp(
        q.vx * 0.35 + (ball.x - p.x) * 8 + velocity.vx * 0.12,
        -280,
        280,
      );
      q.vy = clamp(
        q.vy * 0.35 + (ball.y - 15 - q.z - p.y) * 4 + velocity.vy * 0.06,
        -140,
        140,
      );
      q.vz = clamp(475 - velocity.vy * 0.06, 380, 610);
      q.spin = clamp(q.vx * 0.035 + velocity.vx * 0.002, -12, 12);
      q.squash.velocity += 2.2;
      q.lastHit = g.clock;
      q.lastInputHitAt = performance.now();
      g.note(411, ball.x, ball.y);
      g.award("folk:yard", "百戏游场");
      g.broadcast({
        kind: "native",
        object: ball.id,
        action: "volley",
        x: ball.x,
        y: ball.y,
        z: q.z,
        vx: q.vx,
        vy: q.vy,
        vz: q.vz,
        spin: q.spin,
        rotation: q.rotation,
      });
    };
    ball.hit = (x, y) => Math.hypot(x, y + 15 + q.z) < 26;
    ball.interact = () => {
      if (performance.now() - (q.lastInputHitAt ?? -Infinity) > 90) kick();
    };
    ball.onPointerMove = (p, previous, motion) => {
      const velocity = motion ? { vx: motion.x, vy: motion.y } : g.pointer;
      const dx = p.x - previous.x,
        dy = p.y - previous.y,
        center = { x: ball.x, y: ball.y - 15 - q.z },
        t = clamp(
          ((center.x - previous.x) * dx + (center.y - previous.y) * dy) /
            (dx * dx + dy * dy || 1),
          0,
          1,
        ),
        contact = { x: previous.x + dx * t, y: previous.y + dy * t };
      if (
        Math.hypot(contact.x - center.x, contact.y - center.y) < 26 &&
        Math.hypot(velocity.vx, velocity.vy) > 100 &&
        performance.now() - (q.lastInputHitAt ?? -Infinity) > 160
      )
        kick(contact, velocity);
    };
    ball.receive = (e) => {
      if (
        e.action !== "volley" ||
        ![e.x, e.y, e.z, e.vx, e.vy, e.vz, e.spin, e.rotation].every(
          Number.isFinite,
        )
      )
        return;
      ball.x = clamp(e.x, 200, 1040);
      ball.y = clamp(e.y, 370, 680);
      q.z = clamp(e.z, 0, 350);
      q.vx = clamp(e.vx, -280, 280);
      q.vy = clamp(e.vy, -140, 140);
      q.vz = clamp(e.vz, -800, 610);
      q.spin = clamp(e.spin, -12, 12);
      q.rotation = e.rotation;
      q.squash.velocity += 2.2;
      q.lastInputHitAt = performance.now();
      g.note(411, ball.x, ball.y);
    };
    ball.fixedUpdate = (dt) => {
      q.previous = { x: ball.x, y: ball.y, z: q.z, rotation: q.rotation };
      q.vz -= 980 * dt;
      q.z += q.vz * dt;
      ball.x += q.vx * dt;
      ball.y += q.vy * dt;
      const friction = Math.exp(-dt * (q.z > 1 ? 0.45 : 2.5));
      q.vx *= friction;
      q.vy *= friction;
      q.rotation += q.spin * dt;
      q.spin *= Math.exp(-dt * 0.6);
      if (ball.x < 220 || ball.x > 1040) {
        ball.x = clamp(ball.x, 220, 1040);
        q.vx *= -0.78;
        q.spin *= -0.65;
      }
      if (ball.y < 390 || ball.y > 680) {
        ball.y = clamp(ball.y, 390, 680);
        q.vy *= -0.78;
      }
      if (q.z < 0) {
        const impact = -q.vz;
        q.z = 0;
        q.vz = impact > 32 ? impact * 0.62 : 0;
        if (impact > 80) {
          q.landings++;
          q.squash.velocity -= Math.min(5, impact * 0.012);
          g.cue("tap", ball.x, ball.y);
        }
      }
    };
    ball.update = (dt) => {
      const f = clamp(g.accumulator * 120, 0, 1),
        prev = q.previous || {
          x: ball.x,
          y: ball.y,
          z: q.z,
          rotation: q.rotation,
        },
        height = prev.z + (q.z - prev.z) * f;
      ball.node.position.set(
        prev.x + (ball.x - prev.x) * f,
        prev.y + (ball.y - prev.y) * f,
      );
      ball.node.zIndex = ball.y;
      ball.rig.body.y = -15 - height;
      ball.rig.body.rotation = prev.rotation + (q.rotation - prev.rotation) * f;
      const squash = clamp(damp(q.squash, 0, dt, 130, 11), -0.45, 0.4);
      ball.rig.body.scale.set(1 - squash * 0.35, 1 + squash * 0.4);
      ball.rig.shadow.scale.set(1 - height * 0.0015, 0.85 - height * 0.0008);
      ball.rig.shadow.alpha = 1 - height * 0.0018;
      return true;
    };
  };

  builders.theater = (g, s) => {
    shape(
      g,
      "shadow-screen",
      A.box(155, 95, 890, 500, "#ae6e43", 9) +
        A.box(178, 117, 844, 455, "#f3d68e", 5) +
        A.path(
          "M178 477q180-105 318-22q222-124 526-22v139H178Z",
          "#c3a86f",
          "none",
        ) +
        A.path(
          "M178 520q240-70 399-10q183-67 445-24v86H178Z",
          "#9c8b60",
          "none",
        ) +
        A.path(
          "M149 96q45 36 28 99m868-99q-43 37-22 99",
          "none",
          "#8c5338",
          12,
        ),
      0,
      0,
      g.ground,
    );
    const bird = new Container();
    g.depth.addChild(bird);
    const rear = A.piece(
      "swallow-rear-wing",
      A.path("M-2 0Q-14-25-48-53Q-50-16-22 14Z", "#6d674a", "#534a32", 2),
    );
    rear.position.set(2, -6);
    bird.addChild(rear);
    bird.addChild(
      A.piece(
        "swallow-body",
        A.path(
          "M-35 7Q-12-9 18-10Q34-29 49-19L54-13 69-8 50-2Q41 15 18 12Q2 23-17 14L-49 35-34 11Z",
          "#514c36",
          "#49432e",
          2,
        ) + A.ell(44, -14, 2, 2, "#e1c07e"),
      ),
    );
    const wing = A.piece(
      "swallow-front-wing",
      A.path("M0 0Q-4-32-30-61Q-43-26-22-2L2 15Z", "#62583b", "#49432e", 2) +
        A.path("M-9-9l-14-29m7 36-14-21", "none", "#99825b", 1),
    );
    wing.position.set(1, 1);
    bird.addChild(wing);
    const rod = new Graphics();
    g.depth.addChild(rod);
    s.pos ??= { x: 600, y: 350 };
    s.visited ??= new Set();
    const ornaments = [];
    [
      [365, 235],
      [805, 255],
      [650, 440],
    ].forEach(([x, y], i) => {
      const n = shape(
        g,
        "shadow-orbit" + i,
        A.ell(0, 0, 27, 27, "none", "#bd9251", 1.8) +
          A.path("M-18-10q19-20 37 0m-32 22q15 14 28 0", "none", "#d9b264", 2),
        x,
        y,
      );
      n.alpha = s.visited.has(i) ? 0.35 : 0.8;
      ornaments.push({ x, y, n });
    });
    const o = {
      kind: "puppet",
      x: s.pos.x,
      y: s.pos.y,
      node: bird,
      state: {},
      hit: (x, y) => Math.hypot(x, y) < 80,
      interact: () => {
        g.drag = {
          o,
          type: "puppet",
          offset: { x: g.pointer.world.x - o.x, y: g.pointer.world.y - o.y },
        };
      },
    };
    o.onDrag = (p, d) => {
      s.pos.x = clamp(p.x - d.offset.x, 255, 945);
      s.pos.y = clamp(p.y - d.offset.y, 190, 490);
      o.x = s.pos.x;
      o.y = s.pos.y;
    };
    o.update = (dt, t) => {
      const held = g.drag?.o === o;
      bird.position.set(o.x, o.y);
      bird.zIndex = 500;
      bird.rotation =
        clamp(g.pointer.vx * 0.00009, -0.25, 0.25) * (held ? 1 : 0) +
        Math.sin(t * 2) * 0.02;
      wing.rotation = Math.sin(t * (held ? 12 : 2.3)) * (held ? 0.48 : 0.08);
      rear.rotation = -wing.rotation * 0.6;
      rod
        .clear()
        .moveTo(o.x + 3, o.y + 8)
        .lineTo(o.x + 24, 650)
        .stroke({ color: 0x786745, width: 2, alpha: 0.7 });
      rod.zIndex = 499;
      for (let i = 0; i < ornaments.length; i++) {
        const m = ornaments[i];
        if (
          held &&
          !s.visited.has(i) &&
          Math.hypot(o.x - m.x, o.y - m.y) < 38
        ) {
          s.visited.add(i);
          m.n.alpha = 0.35;
          g.note([392, 494, 588][i], m.x, m.y);
          g.burst(m.x, m.y, 0xd9b36a, 8);
          if (s.visited.size === 3) g.award("toy:theater", "掌上一折");
        }
      }
      return true;
    };
    g.objects.push(o);
    g.interactives.push(o);
  };
  builders.game = (g, s) => {
    shape(
      g,
      "game-table",
      A.box(312, 160, 576, 486, "#b28b56", 15) +
        A.box(334, 182, 532, 442, "#e0c286", 10) +
        A.path(
          "M360 345H840M360 461H840M520 229V577M680 229V577",
          "none",
          "#8f8052",
          2,
        ) +
        A.box(360, 229, 480, 348, "none", 3, "#8f8052", 1.2),
      0,
      0,
      g.ground,
    );
    s.cells ??= Array(9).fill(0);
    const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
      ],
      win = () =>
        lines.find(
          (l) => s.cells[l[0]] && l.every((i) => s.cells[i] === s.cells[l[0]]),
        );
    const result = new Graphics();
    g.air.addChild(result);
    function finish() {
      const w = win();
      if (w || s.cells.every(Boolean)) {
        s.finished = true;
        s.win = w;
        g.award("toy:game", "亭中对弈");
        if (w) g.note(s.cells[w[0]] === 1 ? 660 : 294, 600, 400);
        return true;
      }
      return false;
    }
    function reset() {
      s.cells.fill(0);
      s.finished = false;
      s.win = null;
      s.pending = 0;
      result.clear();
    }
    function ai() {
      const free = s.cells.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      for (const who of [2, 1])
        for (const i of free) {
          s.cells[i] = who;
          const yes = win();
          s.cells[i] = 0;
          if (yes) return i;
        }
      return free.includes(4)
        ? 4
        : free[Math.floor(Math.random() * free.length)];
    }
    for (let i = 0; i < 9; i++) {
      const x = 440 + (i % 3) * 160,
        y = 287 + Math.floor(i / 3) * 116,
        node = new Container(),
        stone = new Graphics()
          .ellipse(0, 3, 29, 15)
          .fill(0xffffff)
          .stroke({ color: 0x5b553b, width: 2 })
          .ellipse(-6, -1, 16, 6)
          .fill({ color: 0xffedba, alpha: 0.22 });
      node.position.set(x, y);
      node.zIndex = y;
      node.addChild(stone);
      g.depth.addChild(node);
      const o = {
        kind: "game-cell",
        x,
        y,
        node,
        state: { drop: { value: -25, velocity: 0 } },
        hit: (a, b) => Math.abs(a) < 78 && Math.abs(b) < 56,
        interact: () => {
          if (s.finished) {
            reset();
            return;
          }
          if (s.cells[i] || s.pending) return;
          s.cells[i] = 1;
          o.state.drop = { value: -25, velocity: 0 };
          g.cue("wood", x, y);
          if (!finish()) s.pending = g.clock + 0.45;
        },
      };
      o.update = (dt) => {
        if (i === 0 && s.pending && g.clock >= s.pending) {
          s.pending = 0;
          const j = ai();
          if (j !== undefined) s.cells[j] = 2;
          g.cue("wood", 600, 400);
          finish();
        }
        stone.visible = !!s.cells[i];
        if (stone.visible) {
          damp(o.state.drop, 0, dt, 230, 17);
          stone.y = o.state.drop.value;
          stone.tint = s.cells[i] === 1 ? 0xb76945 : 0x557257;
        }
        if (i === 0 && s.win) {
          const [a, , b] = s.win;
          result
            .clear()
            .moveTo(440 + (a % 3) * 160, 287 + Math.floor(a / 3) * 116)
            .lineTo(440 + (b % 3) * 160, 287 + Math.floor(b / 3) * 116)
            .stroke({ color: 0xf4de91, width: 4, alpha: 0.65, cap: "round" });
        }
        return true;
      };
      g.objects.push(o);
      g.interactives.push(o);
    }
  };
  window.MingRooms = { open, close, frameTransition, builders };
})();
