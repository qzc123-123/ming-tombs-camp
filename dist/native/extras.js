/* Physical outdoor curiosities, authored in the same scene and coordinate space. */
(() => {
  "use strict";
  const A = MingArt,
    { Container, Graphics } = PIXI,
    { Bodies, Body, Composite, Constraint } = Matter,
    TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;
  const makeText = (text, x, y, size = 13, color = 0x685e42) => {
    const t = new PIXI.Text({
      text,
      style: { fontFamily: "Songti SC", fontSize: size, fill: color },
    });
    t.anchor.set(0.5);
    t.position.set(x, y);
    return t;
  };
  function target(g, o, hit, press, update) {
    o.hit = hit;
    o.interact = press;
    if (update) o.update = update;
    return o;
  }
  function share(g, o, action, value = {}) {
    g.broadcast({
      kind: "native",
      room: g.room,
      object: o.id,
      action,
      ...value,
    });
  }
  function motion(value = 0) {
    return { value, velocity: 0 };
  }
  function step(o, target, dt, k = 90, d = 12) {
    o.velocity += ((target - o.value) * k - o.velocity * d) * dt;
    o.value += o.velocity * dt;
    return o.value;
  }
  function shape(g, key, body, x, y, layer = g.depth) {
    const n = A.piece(key, body);
    n.position.set(x, y);
    n.zIndex = y;
    layer.addChild(n);
    return n;
  }
  function object(g, kind, x, y, body, options = {}) {
    const node = new Container();
    node.footprint = { w: 90, h: 30 };
    node.rig = {};
    node.position.set(x, y);
    node.zIndex = y;
    node.addChild(A.piece("extra-" + kind, body));
    g.depth.addChild(node);
    const o = {
      kind,
      id: options.id || "extra-" + kind,
      x,
      y,
      node,
      rig: node.rig,
      state: {},
      ...options,
    };
    g.objects.push(o);
    g.interactives.push(o);
    return o;
  }
  function mount(g) {
    // These supports and paths belong to the terrain, rather than to each prop.
    shape(
      g,
      "tea-yard",
      A.path(
        "M441 415Q521 385 694 428L720 575Q649 632 451 583Z",
        "#c0b77e35",
        "none",
      ) +
        A.ell(535, 541, 75, 20, "#b39966", "#8d8154", 1.4) +
        A.ell(535, 541, 65, 15, "none", "#d2ba83", 1.5) +
        A.path("M482 535l108 8m-105-2 102 6", "none", "#b7a06c", 1),
      0,
      0,
      g.ground,
    );
    g.add("bench", 588, 628, { id: "seat-tea", action: "seat" });
    const tea = g.add("cup", 613, 595, { id: "tea-cup" });
    tea.node.zIndex = 629;
    target(
      g,
      tea,
      (x, y) => Math.abs(x) < 27 && y > -35 && y < 4,
      () => {
        g.note(588, tea.x, tea.y);
        g.particle(tea.x, tea.y - 30, {
          vy: -20,
          life: 1.1,
          color: 0xffefc6,
          type: "steam",
        });
      },
    );
    const lodge = g.add("building", 130, 575, {
      variant: "workshop",
      id: "lodge-door",
      action: "lodge",
    });
    const outsideFan = g.objects.find((o) => o.kind === "fan");
    outsideFan.x = 380;
    outsideFan.y = 520;
    outsideFan.node.position.set(380, 520);
    g.add("building", 1420, 260, {
      variant: "workshop",
      id: "tower-door",
      action: "tower",
    }).node.scale.set(0.8);
    const ship = g.add("skiff", g.riverX(448), 448, {
      id: "river-skiff",
      action: "boat",
    });
    target(
      g,
      ship,
      (x, y) => Math.abs(x) < 67 && y > -45 && y < 18,
      () => startBoat(g, ship),
      (_dt, t) => {
        ship.rig.hull.y = Math.sin(t * 1.9) * 1.1;
        return true;
      },
    );
    g.add("building", 1030, 835, {
      variant: "workshop",
      id: "boathouse-door",
      action: "boat",
    });
    const bridge = object(
      g,
      "bridge",
      g.riverX(675),
      675,
      A.path(
        "M-145 5Q-110-55-58-61H58Q110-56 145 5l-9 14Q104-21 57-27H-57Q-105-20-136 19Z",
        "#b5bda1",
      ) +
        A.path(
          "M-145 4Q-110-69-56-73H56Q111-69 145 4l-12 7Q103-40 54-47H-54Q-102-40-133 11Z",
          "#d3cfa9",
        ) +
        A.path(
          "M-133 7Q-103-41-54-47H54Q103-41 133 7",
          "none",
          "#8c9d82",
          1.5,
        ) +
        A.path(
          "M-142-7V-33m43-13v-26m43-4v-26m56 22v-25m56 28v-27m43 55v-25m44 66V-31",
          "none",
          "#b7baa0",
          7,
        ) +
        A.path("M-142-33Q-101-100 0-105Q101-100 142-31", "none", "#c8c7a6", 6),
    );
    bridge.hit = () => false;
    if (MingWorldIllustrated.ready) {
      for (const child of bridge.node.removeChildren()) child.destroy();
      bridge.node.addChild(MingWorldIllustrated.bridge());
    }
    const rod = g.add("rod", 1053, 505, { id: "shore-rod", action: "fishing" });
    fishing(g, rod);
    const detector = object(
      g,
      "compass",
      415,
      812,
      A.ell(0, 0, 29, 10, "#a98650", A.P.ink, 1.7) +
        A.ell(0, -5, 29, 10, "#d4bb78", A.P.ink, 1.5) +
        A.ell(0, -6, 23, 7, "#a7ad7b", "#817447", 1),
    );
    compass(g, detector);
    const sun = object(
      g,
      "sundial",
      878,
      833,
      A.path("M-34 0l7-16h54L34 0Z", "#a8b398") +
        A.ell(0, -17, 38, 13, "#cbc69e", A.P.ink, 1.6) +
        A.ell(0, -18, 30, 9, "none", "#8f9d7c", 1.1) +
        A.path("M-2-17l6-32 11 28Z", "#8f9d7e") +
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * TAU;
          return A.path(
            `M${Math.cos(a) * 25} ${-18 + Math.sin(a) * 7}l${Math.cos(a) * 5} ${Math.sin(a) * 1.6}`,
            "none",
            "#7c896b",
            1,
          );
        }).join(""),
    );
    sun.state.warm = 0;
    target(
      g,
      sun,
      (x, y) => Math.abs(x) < 42 && y > -42 && y < 10,
      () => {
        g.drag = { o: sun, type: "sun" };
      },
      (dt, t) => {
        const warm = g.drag?.o === sun;
        sun.state.warm = clamp(
          sun.state.warm + (warm ? 0.22 : -0.045) * dt,
          0,
          1,
        );
        g.cursorNode.tint =
          (255 << 16) |
          (Math.round(251 - sun.state.warm * 42) << 8) |
          Math.round(234 - sun.state.warm * 110);
        if (sun.state.warm > 0.99) g.award("sun:warmed", "春晖入袖");
        return true;
      },
    );
    const bench = g.objects.find((o) => o.id === "seat-tea");
    seat(g, bench, "tea");
    const species = ["lion", "xiezhi", "camel", "elephant", "qilin", "horse"];
    const observed = new Set();
    species.forEach((species, i) => {
      for (const side of [0, 1]) {
        const o = g.add("animal", -245 + side * 160, 400 + i * 125, {
          variant: { species, flip: side === 0 },
          id: "stone-" + species + "-" + side,
        });
        o.node.scale.set(0.72);
        o.state.tap = motion();
        target(
          g,
          o,
          (x, y) => Math.abs(x) < 37 && y > -90 && y < 13,
          () => {
            o.state.tap.velocity = 2.6;
            g.cue("wood", o.x, o.y);
            observed.add(species + side);
            if (observed.has(species + "0") && observed.has(species + "1")) {
              g.award("stone:" + species);
              g.burst(o.x, o.y - 40, 0xdbcc92, 7);
            }
            if ([...speciesList].every((p) => g.profile.done.has("stone:" + p)))
              g.award("step:stone", "石兽守望");
          },
          (dt) => {
            step(o.state.tap, 0, dt, 120, 11);
            o.rig.body.y = -o.state.tap.value * 0.6;
            return true;
          },
        );
      }
    });
    const chang = { x: 3072, y: -1536 },
      ding = { x: 6144, y: -512 };
    g.add("pavilion", chang.x + 260, chang.y + 780, {
      id: "drum-door",
      action: "drum",
    });
    g.add("building", chang.x + 1210, chang.y + 430, {
      variant: "workshop",
      id: "pot-door",
      action: "pot",
    });
    const board = g.add("table", chang.x + 1040, chang.y + 605, {
      id: "board-table",
    });
    target(
      g,
      board,
      (x, y) => Math.abs(x) < 80 && y > -105 && y < -52,
      () => g.enterRoom("game", board),
    );
    const yard = g.add("table", chang.x + 155, chang.y + 590, {
      id: "yard-table",
    });
    target(
      g,
      yard,
      (x, y) => Math.abs(x) < 80 && y > -105 && y < -52,
      () => g.enterRoom("yard", yard),
    );
    const stageSeat = g.add("bench", chang.x + 1160, chang.y + 1010, {
      id: "seat-stage",
    });
    seat(g, stageSeat, "stage");
    const crown = g.add("crown", ding.x + 180, ding.y + 525, {
      id: "gold-crown",
    });
    target(
      g,
      crown,
      (x, y) => Math.abs(x) < 82 && y > -75 && y < 10,
      () => g.study("dingling"),
    );
    const scope = g.add("scope", ding.x + 1160, ding.y + 620, {
      id: "sky-scope",
    });
    target(
      g,
      scope,
      (x, y) => Math.abs(x) < 58 && y > -107 && y < 9,
      () => g.enterRoom("stars", scope),
    );
    const tower = g.objects.find(
      (o) => o.x === ding.x + 1220 && o.kind === "pavilion",
    );
    if (tower) tower.action = "tower";
    tether(g, 730, 710);
    const stonePath = new Graphics();
    for (const [offset, width, color] of [
      [0, 96, 0x9aa874],
      [0, 88, 0xd9c89a],
    ]) {
      stonePath
        .moveTo(-164, 280)
        .bezierCurveTo(-170, 590, -167, 955, -165, 1190)
        .stroke({ color, width, alpha: width === 96 ? 0.35 : 1, cap: "round" });
    }
    stonePath.zIndex = -1000;
    g.ground.addChild(stonePath);
    wire(g);
  }
  function wire(g) {
    for (const o of g.objects) {
      if (
        !["cat", "fan", "windbell", "seesaw", "wheel"].includes(o.kind) ||
        o.wired
      )
        continue;
      o.wired = true;
      const original = o.interact;
      if (!original) {
        const basePress = g.press.bind(g);
        o.interact = (hit) => {
          const proxy = { ...o };
          delete proxy.interact;
          basePress({ o: proxy, part: hit.part });
          if (g.drag?.o === proxy) g.drag.o = o;
          share(g, o, "press", {
            side: g.pointer.world.x < o.x ? -1 : 1,
            ...(o.kind === "wheel"
              ? { phase: o.state.phase, speed: o.state.speed, at: Date.now() }
              : {}),
          });
        };
      }
      o.receive = (e) => {
        if (o.kind === "cat") o.state.press.velocity += 4;
        if (o.kind === "fan") o.state.speed += 14;
        if (o.kind === "wheel") {
          if (g.drag?.o === o) {
            if (e.action === "press") o.state.speed += 4.2;
            return;
          }
          if ([e.phase, e.speed].every(Number.isFinite)) {
            const age = clamp(
                (Date.now() - (e.at || Date.now())) / 1000,
                0,
                0.3,
              ),
              decay = Math.exp(-age * 0.3),
              expected = e.phase + (e.speed * (1 - decay)) / 0.3;
            o.state.phaseError = Math.atan2(
              Math.sin(expected - o.state.phase),
              Math.cos(expected - o.state.phase),
            );
            o.state.speed = clamp(e.speed * decay, -32, 32);
          } else o.state.speed += 4.2;
        }
        if (o.kind === "windbell") o.state.angle.velocity += (e.side || 1) * 4;
        if (o.kind === "seesaw") o.state.angle.velocity += (e.side || 1) * 1.8;
      };
    }
  }
  const speciesList = ["lion", "xiezhi", "camel", "elephant", "qilin", "horse"];
  function seat(g, o, id) {
    if (!o) return;
    target(
      g,
      o,
      (x, y) => Math.abs(x) < 73 && y > -86 && y < -25,
      () => {
        o.state.seated = !o.state.seated;
        g.cursorNode.rotation = o.state.seated ? 0.13 : 0;
        g.note(295, o.x, o.y);
        g.award("sit:" + id);
        if (g.profile.done.has("sit:tea") && g.profile.done.has("sit:stage"))
          g.award("sit:both", "两亭小坐");
      },
    );
  }
  function compass(g, o) {
    const hand = new Graphics()
      .poly([0, -9, 6, 0, 0, 9, -6, 0])
      .fill(0xa4684c)
      .stroke({ color: 0x6c6041, width: 1 });
    hand.y = -6;
    o.node.addChild(hand);
    const marks = [
      { x: 518, y: 880 },
      { x: 895, y: 330 },
      { x: 350, y: 715 },
    ];
    o.state.mark = 0;
    o.state.needle = motion();
    target(
      g,
      o,
      (x, y) => Math.abs(x) < 35 && y > -22 && y < 18,
      () => {
        g.drag = {
          o,
          type: "detector",
          home: { x: o.x, y: o.y },
          offset: { x: g.pointer.world.x - o.x, y: g.pointer.world.y - o.y },
        };
      },
    );
    o.onDrag = (p, d) => {
      o.x = p.x - d.offset.x;
      o.y = p.y - d.offset.y;
      o.node.position.set(o.x, o.y);
      o.node.zIndex = o.y + 20;
    };
    o.onRelease = (d) => {
      const mark = marks[o.state.mark % marks.length];
      if (Math.hypot(o.x - mark.x, o.y - mark.y) < 48) {
        g.burst(mark.x, mark.y, 0xd9c079, 13);
        g.award("toy:search", "寻纹有方");
        o.state.mark++;
      }
      o.returning = {
        ...d.home,
        vx: g.pointer.vx * 0.1,
        vy: g.pointer.vy * 0.1,
      };
    };
    o.update = (dt) => {
      const mark = marks[o.state.mark % marks.length],
        a = Math.atan2(mark.y - o.y, mark.x - o.x);
      const delta = Math.atan2(
        Math.sin(a - o.state.needle.value),
        Math.cos(a - o.state.needle.value),
      );
      step(o.state.needle, o.state.needle.value + delta, dt, 95, 9);
      hand.rotation = o.state.needle.value;
      return true;
    };
  }
  function tether(g, x, y) {
    const o = object(
      g,
      "tether",
      x,
      y,
      A.path("M-5 0V-139h10V0Z", "#b18450") +
        A.ell(0, -141, 7, 5, "#d4ae6c", A.P.ink, 1.3) +
        A.ell(0, 1, 19, 6, "#ac8c58", A.P.ink, 1.3),
    );
    const ball = A.ball();
    ball.rig.shadow.visible = false;
    o.node.addChild(ball);
    const rope = new Graphics();
    o.node.addChildAt(rope, 0);
    const body = Bodies.circle(x + 15, y - 62, 15, {
        frictionAir: 0.012,
        density: 0.001,
        collisionFilter: { category: 8, mask: 0 },
      }),
      joint = Constraint.create({
        pointA: { x, y: y - 137 },
        bodyB: body,
        length: 76,
        stiffness: 0.92,
        damping: 0.01,
      });
    o.body = body;
    Composite.add(g.physics.world, [body, joint]);
    target(
      g,
      o,
      (px, py, p) =>
        Math.hypot(p.x - body.position.x, p.y - body.position.y) < 21,
      () => {
        g.drag = {
          o,
          type: "body",
          samples: [{ ...g.pointer.world, t: performance.now() }],
          joint: Constraint.create({
            pointA: { ...g.pointer.world },
            pointB: {
              x: g.pointer.world.x - body.position.x,
              y: g.pointer.world.y - body.position.y,
            },
            bodyB: body,
            length: 0,
            stiffness: 0.6,
            damping: 0.14,
          }),
        };
        Composite.add(g.physics.world, g.drag.joint);
        g.award("folk:yard", "百戏游场");
        share(g, o, "push");
      },
      () => {
        const f = g.accumulator * 120,
          p = o.previousPose || body.position,
          bx = mix(p.x, body.position.x, f),
          by = mix(p.y, body.position.y, f);
        ball.position.set(bx - x, by - y + 15);
        ball.rig.body.rotation = body.angle;
        rope
          .clear()
          .moveTo(0, -137)
          .lineTo(bx - x, by - y)
          .stroke({ color: 0x796d46, width: 1.8 });
        return true;
      },
    );
    o.fixedUpdate = () =>
      Body.applyForce(body, body.position, { x: 0, y: body.mass * 0.001 });
    o.receive = () => Body.setVelocity(body, { x: 6, y: 0 });
  }
  function fishing(g, o) {
    const line = new Graphics(),
      float = new Graphics();
    g.air.addChild(line, float);
    o.state.phase = "idle";
    o.state.bite = 0;
    target(
      g,
      o,
      (x, y) => Math.abs(x - 18) < 66 && y > -136 && y < 12,
      () => {
        const s = o.state;
        if (s.phase === "bite") {
          s.phase = "caught";
          g.award("river:fish", "静候一尾");
          g.burst(s.x, s.y, 0xc9dbc0, 13);
          g.note(660, o.x, o.y);
        } else if (s.phase === "wait") {
          s.phase = "idle";
          g.cue("paddle", o.x, o.y);
        } else {
          s.phase = "wait";
          s.bite = g.clock + 1.9 + Math.random() * 1.4;
          s.x = g.riverX(o.y + 55) - 20;
          s.y = o.y + 55;
          g.cue("cast", o.x, o.y);
          share(g, o, "cast");
        }
      },
      (dt, t) => {
        const s = o.state;
        if (s.phase === "wait" && t > s.bite) {
          s.phase = "bite";
          g.cue("bite", s.x, s.y);
        }
        if (s.phase === "bite" && t > s.bite + 1.8) s.phase = "idle";
        line.clear();
        float.clear();
        if (s.phase === "wait" || s.phase === "bite") {
          const bob =
              Math.sin(t * (s.phase === "bite" ? 13 : 2.5)) *
              (s.phase === "bite" ? 6 : 1.2),
            y = s.y + bob;
          line
            .moveTo(o.x + 56, o.y - 122)
            .quadraticCurveTo(o.x + 100, o.y + 22, s.x, y)
            .stroke({ color: 0x65724f, width: 1 });
          float
            .ellipse(s.x, y + 5, 17, 4)
            .stroke({ color: 0xb7debf, width: 1, alpha: 0.6 })
            .ellipse(s.x, y, 3.5, 7)
            .fill(0xd0aa61)
            .stroke({ color: 0x6a6745, width: 1 });
        }
        o.rig.rod.rotation = s.phase === "bite" ? Math.sin(t * 13) * 0.013 : 0;
        return true;
      },
    );
  }
  function startBoat(g, launch) {
    if (g.ride || g.room) return;
    document.body.classList.add("riding");
    if (g.drag) g.drag.forceDrop = true;
    g.release();
    const y = launch ? launch.y : g.pointer.world.y,
      x = g.riverX(y);
    const o = g.add("skiff", x, y, { id: "riding-skiff", interactive: false });
    g.ride = {
      o,
      launch,
      x,
      y,
      vx: 0,
      heading: motion(),
      jump: null,
      previous: { ...g.pointer.world },
      gates: [],
      passed: 0,
    };
    if (launch) launch.hidden = true;
    for (let i = 0; i < 3; i++) {
      const yy = y + 180 + i * 210,
        xx = g.riverX(yy) + (i % 2 ? -38 : 38),
        node = A.piece(
          "water-hoop",
          A.path("M-40 0q0-99 40-99q40 0 40 99", "none", "#756b3d", 6) +
            A.path("M-40 0q0-99 40-99q40 0 40 99", "none", "#e3bd58", 3.5) +
            A.ell(-40, 2, 10, 3, "#a0d7b9") +
            A.ell(40, 2, 10, 3, "#a0d7b9"),
        );
      node.position.set(xx, yy);
      node.zIndex = yy;
      g.depth.addChild(node);
      const gate = {
        kind: "water-gate",
        x: xx,
        y: yy,
        node,
        state: {},
        interactive: false,
      };
      g.objects.push(gate);
      g.ride.gates.push(gate);
    }
    g.pointer.world = { x, y };
    g.cue("splash", x, y);
    g.award("river:float", "随溪行");
  }
  function stepBoat(g, dt) {
    const r = g.ride;
    if (!r) return;
    const o = r.o,
      center = g.riverX(r.y),
      steering =
        (g.keys.has("a") || g.keys.has("arrowleft") ? -1 : 0) +
        (g.keys.has("d") || g.keys.has("arrowright") ? 1 : 0);
    r.input = (r.input || 0) * Math.exp(-dt * 5);
    r.vx = mix(r.vx, steering * 115 + r.input * 100, 1 - Math.exp(-dt * 5));
    r.x += r.vx * dt;
    r.y += 65 * dt;
    r.x += (center - r.x) * dt * 0.18;
    r.x = clamp(r.x, center - 83, center + 83);
    step(r.heading, clamp(r.vx / 150, -0.55, 0.55), dt, 50, 10);
    o.node.position.set(r.x, r.y);
    o.x = r.x;
    o.y = r.y;
    o.node.zIndex = r.y;
    o.rig.hull.rotation = r.heading.value;
    o.rig.oar.rotation = Math.sin(g.clock * 3) * 0.13;
    for (const gate of r.gates) {
      if (!gate.crossed && r.y > gate.y) {
        gate.crossed = true;
        if (Math.abs(r.x - gate.x) < 38) {
          gate.node.tint = 0xc4e6a3;
          r.passed++;
          g.note(392 + r.passed * 65, gate.x, gate.y);
          g.burst(gate.x, gate.y - 35, 0xf6db76, 9);
          if (r.passed === 3) g.award("river:gates", "三门穿水");
        }
        gate.removeAt = g.clock + 4;
      }
      if (gate.removeAt && g.clock > gate.removeAt) gate.removed = true;
    }
    if ((g.keys.has(" ") || g.keys.has("e")) && !r.jump) {
      r.jump = { time: 0 };
      g.cue("splash", r.x, r.y);
    }
    if (r.jump) {
      r.jump.time += dt;
      const t = r.jump.time;
      g.cursorNode.y -= Math.sin(clamp(t / 0.6, 0, 1) * Math.PI) * 80;
      if (t > 0.6) {
        g.burst(r.x, r.y, 0xcce0c4, 24);
        g.award("toy:slide", "一跃清潭");
        g.pointer.world = { x: center - 155, y: r.y };
        g.stopBoat();
        return;
      }
    }
    g.pointer.world = { x: r.x, y: r.y };
    const p = g.worldToScreen(r.x, r.y);
    g.pointer.x = p.x;
    g.pointer.y = p.y;
  }
  window.MingExtras = { mount, wire, startBoat, stepBoat };
})();
