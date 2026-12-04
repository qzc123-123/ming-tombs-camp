/* One carefully composed canvas: the Sacred Way tea lodge. */
(() => {
  "use strict";
  const { Container, Graphics, Sprite } = PIXI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function spring(s, target, dt, k = 100, d = 14) {
    const a = d / 2,
      w = Math.sqrt(Math.max(0.001, k - a * a)),
      x = s.value - target,
      e = Math.exp(-a * dt),
      sn = Math.sin(w * dt),
      cs = Math.cos(w * dt),
      b = (s.velocity + a * x) / w;
    s.value = target + e * (x * cs + b * sn);
    s.velocity = e * (s.velocity * cs - (a * b + x * w) * sn);
    return s.value;
  }
  const motion = (value = 0) => ({ value, velocity: 0 });
  function move(o, x, y) {
    o.x = x;
    o.y = y;
    o.node.position.set(x, y);
    o.node.zIndex = y;
  }
  function share(g, action, values = {}) {
    g.broadcast({ kind: "focus", action, ...values });
  }
  function mount(g) {
    document.body.classList.add("focused");
    g.room = "walk:lodge";
    g.roomState = {};
    g.focus = {
      cake: Array(5).fill(0),
      cakeEpoch: 0,
      refillAt: -10,
      cup: 0,
      cupHop: motion(),
      sipAt: -10,
      bookTurn: motion(),
      bookOpenAt: 0,
      seated: false,
      chair: motion(),
      lastShared: 0,
      teaOwner: null,
    };
    MingIllustrated.background(g);
    MingRooms.builders.lodge(g, g.roomState);
    const find = (kind) => g.objects.find((o) => o.kind === kind),
      f = g.focus;
    f.table = find("table");
    move(f.table, 300, 590);
    f.table.node.scale.set(1.35);
    f.cakes = find("cake");
    move(f.cakes, 270, 480);
    f.cat = find("cat");
    f.fan = find("fan");
    f.lamp = find("lantern");
    f.chairObject = find("chair");
    move(f.chairObject, 870, 620);
    f.cupObject = g.add("cup", 380, 485, { id: "lodge-cup" });
    f.cupObject.node.zIndex = 591;
    f.cakes.node.zIndex = 591;
    f.stove = g.add("stove", 150, 630, { id: "lodge-brazier" });
    f.kettle = g.add("kettle", 150, 574, { id: "lodge-kettle" });
    f.kettle.state.heat = 0.86;
    f.kettle.state.lift = motion();
    f.kettle.state.lid = motion();
    g.stove = f.stove;
    g.kettle = f.kettle;
    const bookTable = g.add("table", 1030, 620, { interactive: false });
    bookTable.node.scale.set(0.85);
    f.book = g.add("book", 1030, 552, { id: "lodge-book" });
    f.book.node.zIndex = 621;
    f.book.interact = () => {
      if (!f.bookOpenAt) {
        f.bookTurn.velocity = 6;
        f.bookOpenAt = g.clock + 0.28;
      }
    };
    f.book.hit = (x, y) => Math.abs(x) < 47 && y > -52 && y < 5;
    f.bookPage = new Graphics();
    f.book.node.addChild(f.bookPage);
    f.liquid = new Graphics();
    f.cupObject.node.addChild(f.liquid);
    f.cupObject.hit = (x, y) => Math.abs(x) < 24 && y > -34 && y < 6;
    f.cupObject.interact = () => {
      if (f.cup < 0.06) {
        f.cupHop.velocity = -8;
        return;
      }
      f.cup = Math.max(0, f.cup - 0.45);
      f.cupHop.velocity = -20;
      f.sipAt = g.clock;
      g.cue("pour", 380, 485, 0.18);
      MingMood.show(g.cursorNode, "leaf");
      f.teaOwner = g.playerId;
      shareTea(g);
    };
    f.cakes.hit = (x, y) => {
      if (y > 7 || y < -42 || Math.abs(x) > 57) return false;
      if (f.cake.every((n) => n === 3)) return 5;
      const index = clamp(Math.round(x / 17 + 2), 0, 4);
      return f.cake[index] < 3 ? index : false;
    };
    f.cakes.interact = ({ part }) => {
      if (part === 5) {
        f.cake.fill(0);
        f.cakeEpoch = Math.max(Date.now(), f.cakeEpoch + 1);
        f.refillAt = g.clock;
      } else if (Number.isInteger(part) && part >= 0 && part < 5) {
        f.cake[part] = Math.min(3, f.cake[part] + 1);
        const piece = f.cakes.rig.pieces[part];
        piece.bittenAt = g.clock;
        g.cue("bite", g.pointer.world.x, g.pointer.world.y, 0.45);
        for (let i = 0; i < 5; i++)
          g.particle(f.cakes.x + piece.x, f.cakes.y - 12, {
            vx: Math.sin(i * 2.4) * 18,
            vy: -18 - i * 3,
            gravity: 110,
            life: 0.38,
            color: 0xe2b66b,
            size: 1.2,
          });
      }
      updateCakes(g);
      share(g, "cake", { counts: f.cake, epoch: f.cakeEpoch });
    };
    f.cat.hit = (x, y) =>
      ((x + 2) / 63) ** 2 + ((y + 25) / 29) ** 2 < 1 ||
      ((x + 37) / 34) ** 2 + ((y + 37) / 26) ** 2 < 1;
    f.cat.interact = () => {
      g.drag = { o: f.cat, type: "pet" };
      f.cat.state.press.velocity += 1.8;
    };
    f.cat.update = (dt, t) => {
      const o = f.cat,
        s = o.state,
        r = o.rig,
        p = g.pointer.world,
        pet =
          g.drag?.o === o && Math.hypot((p.x - o.x) * 0.8, p.y - o.y + 24) < 88;
      spring(s.press, pet ? 1 : 0, dt, 90, 13);
      spring(
        s.angle,
        pet ? clamp((p.x - o.x) / 240, -0.2, 0.15) : Math.sin(t * 0.42) * 0.018,
        dt,
        65,
        10,
      );
      r.head.rotation = s.angle.value;
      r.head.y = r.headRestY - s.press.value * 3.8;
      r.body.scale.y = 1 + Math.sin(t * 1.9) * 0.011;
      s.tailPhase = (s.tailPhase || 0) + dt * (1.1 + s.press.value * 3.5);
      r.tail.rotation = Math.sin(s.tailPhase) * (0.035 + s.press.value * 0.095);
      r.flex(t, pet);
      const blink = Math.pow(Math.max(0, Math.sin(t * 0.73 + 1.3)), 38);
      r.eyes.scale.y = 1 - s.press.value * 0.45 - blink * 0.25;
      r.ear.rotation =
        0.07 + Math.pow(Math.max(0, Math.sin(t * 0.57 + 1.4)), 24) * 0.13;
      if (pet && g.pointer.down) f.purring = 1;
      else f.purring = 0;
      return true;
    };
    f.fan.hit = (x, y) => ((x + 0.4) / 42) ** 2 + ((y + 84.2) / 41) ** 2 < 1;
    const rotor = f.fan.rig.rotor,
      rotorSprite = rotor.children[0];
    f.fanBlur = [];
    for (let i = 1; i <= 3; i++) {
      const blur = new Sprite(rotorSprite.texture);
      blur.anchor.set(0.5);
      blur.width = 71;
      blur.height = 71;
      blur.position.set(rotor.x, rotor.y);
      blur.alpha = 0;
      f.fan.node.addChildAt(blur, 1);
      f.fanBlur.push(blur);
    }
    f.lamp.hit = (x, y) => {
      const a = f.lamp.rig.hanger.rotation,
        dx = x,
        dy = y + 118,
        qx = dx * Math.cos(a) + dy * Math.sin(a),
        qy = -dx * Math.sin(a) + dy * Math.cos(a) - 118;
      return Math.abs(qx) < 35 && qy > -101 && qy < 6;
    };
    const lampMotion = motion();
    f.lampMotion = lampMotion;
    f.lamp.interact = () => {
      const p = g.pointer.world;
      g.drag = { o: f.lamp, type: "pendulum", start: { ...p }, moved: false };
      lampMotion.velocity += (p.x > f.lamp.x ? -1 : 1) * 1.8;
    };
    f.lamp.onDrag = (p, d) => {
      d.moved ||= Math.hypot(p.x - d.start.x, p.y - d.start.y) > 4;
    };
    f.lamp.update = (dt, t) => {
      const held = g.drag?.o === f.lamp && g.drag.moved,
        p = g.pointer.world,
        target = held
          ? clamp(
              Math.atan2(-(p.x - f.lamp.x), Math.max(20, p.y - f.lamp.y + 118)),
              -0.9,
              0.9,
            )
          : 0;
      spring(lampMotion, target, dt, held ? 140 : 42, held ? 14 : 2.8);
      lampMotion.value = clamp(lampMotion.value, -1.05, 1.05);
      f.lamp.rig.hanger.rotation = lampMotion.value;
      f.lamp.rig.flex(lampMotion.velocity, t);
      return true;
    };
    f.lamp.onRelease = () =>
      share(g, "lamp", {
        angle: lampMotion.value,
        velocity: lampMotion.velocity,
      });
    f.chairObject.hit = (x, y) => Math.abs(x) < 32 && y > -85 && y < 4;
    f.chairObject.interact = () => {
      f.seated = !f.seated;
      f.seatRaw = {
        x: g.motion?.rawX ?? g.pointer.x,
        y: g.motion?.rawY ?? g.pointer.y,
      };
      f.chair.velocity = 2.2;
      g.cue("wood", 870, 620, 0.25);
    };
    f.kettle.hit = (x, y) =>
      ((x - 4) / 43) ** 2 + ((y + 28) / 30) ** 2 < 1 ||
      (Math.abs(x - 7) < 30 && y > -87 && y < -52) ||
      (x > -48 && x < -18 && y > -58 && y < -29);
    f.kettle.interact = () => {
      if (
        f.remoteTea?.held &&
        Date.now() - f.remoteTea.at < 1300 &&
        f.teaOwner !== g.playerId
      )
        return;
      f.remoteTea = null;
      f.teaOwner = g.playerId;
      const dx = g.pointer.world.x - f.kettle.x,
        dy = g.pointer.world.y - f.kettle.y + 37 + f.kettle.state.lift.value,
        angle = f.kettle.rig.body.rotation;
      g.drag = {
        o: f.kettle,
        type: "carry",
        start: { ...g.pointer.world },
        home: { x: f.kettle.x, y: f.kettle.y },
        offset: {
          x: g.pointer.world.x - f.kettle.x,
          y: g.pointer.world.y - f.kettle.y,
        },
        grab: {
          x: dx * Math.cos(angle) + dy * Math.sin(angle),
          y: -dx * Math.sin(angle) + dy * Math.cos(angle),
        },
      };
      f.kettle.state.returning = null;
      g.cue("wood", f.kettle.x, f.kettle.y, 0.2);
      shareTea(g);
    };
    f.kettle.onRelease = (d) => {
      d.home = landing(g, f.kettle.x, f.kettle.y);
      f.kettle.state.returning = {
        ...d.home,
        vx: g.pointer.vx * 0.07,
        vy: g.pointer.vy * 0.07,
      };
      f.kettle.state.lid.velocity = -Math.min(
        12,
        Math.hypot(g.pointer.vx, g.pointer.vy) * 0.012,
      );
      f.lastShared = 0;
    };
    f.kettle.onDrag = () => placeHeld(g);
    f.kettle.update = (dt) => {
      updateKettle(g, dt);
      return true;
    };
    f.stove.interact = () => {
      f.stove.state.press.velocity = 2.5;
      g.cue("wood", 150, 630, 0.3);
    };
    f.dust = new Graphics();
    g.air.addChildAt(f.dust, 0);
    f.stream = new Graphics();
    g.air.addChild(f.stream);
    f.drops = [];
    f.ripples = [];
    f.waterClock = 0;
    f.waterEmission = 0;
    updateCakes(g);
    MingExtras.wire(g);
    resize(g);
  }
  function resize(g) {
    g.camera.zoom = Math.min(innerWidth / 1200, innerHeight / 760) * 0.98;
    g.camera.x = (innerWidth - 1200 * g.camera.zoom) / 2;
    g.camera.y = (innerHeight - 760 * g.camera.zoom) / 2;
    const bg = g.focusBackground;
    if (bg)
      bg.scale.set(
        Math.max(
          innerWidth / g.camera.zoom / bg.texture.width,
          innerHeight / g.camera.zoom / bg.texture.height,
        ),
      );
  }
  function landing(g, x, y) {
    const f = g.focus;
    if (Math.hypot(x - 150, y - 574) < 95) return { x: 150, y: 574 };
    if (x > 188 && x < 420 && y > 420 && y < 560)
      return { x: clamp(x, 202, 408), y: 482 };
    return { x: clamp(x, 85, 1120), y: clamp(y, 430, 715) };
  }
  function press(g, hit) {
    const f = g.focus,
      d = g.drag;
    if (f.seated && hit?.o !== f.chairObject) f.seated = false;
    if (d?.o !== f.kettle || !d.sticky) return false;
    d.forceDrop = true;
    g.release();
    return true;
  }
  function updateCakes(g) {
    const f = g.focus;
    f.cakes.rig.pieces.forEach((n, i) => {
      n.visible = f.cake[i] < 3;
      f.cakes.rig.bite(i, f.cake[i]);
    });
  }
  function spout(o) {
    const r = o.rig.body,
      a = r.rotation,
      x = -44,
      y = -48;
    return {
      x: o.x + x * Math.cos(a) - (y + 37) * Math.sin(a),
      y:
        o.y -
        37 -
        o.state.lift.value +
        x * Math.sin(a) +
        (y + 37) * Math.cos(a),
    };
  }
  function updateKettle(g, dt) {
    const f = g.focus,
      o = f.kettle,
      s = o.state,
      r = o.rig,
      held = g.drag?.o === o,
      remote =
        f.remoteTea &&
        Date.now() - f.remoteTea.at < 1300 &&
        f.teaOwner !== g.playerId;
    if (remote) {
      const q = f.remoteTea,
        k = 1 - Math.exp(-dt * 22);
      move(o, o.x + (q.x - o.x) * k, o.y + (q.y - o.y) * k);
      s.angle.value += (q.angle - s.angle.value) * k;
      s.heat = q.heat;
      spring(s.lift, q.held ? 19 : 0, dt, 200, 18);
      r.body.rotation = s.angle.value;
      r.body.y = -37 - s.lift.value;
      return;
    }
    if (!held && s.returning) {
      const q = s.returning;
      q.vx = (q.vx + (q.x - o.x) * 110 * dt) * Math.exp(-dt * 17);
      q.vy = (q.vy + (q.y - o.y) * 110 * dt) * Math.exp(-dt * 17);
      move(o, o.x + q.vx * dt, o.y + q.vy * dt);
      if (
        Math.hypot(q.x - o.x, q.y - o.y) < 0.2 &&
        Math.hypot(q.vx, q.vy) < 1
      ) {
        move(o, q.x, q.y);
        s.returning = null;
        g.cue("wood", o.x, o.y, 0.15);
      }
    }
    spring(s.lift, held ? 19 : 0, dt, 200, 18);
    const d = g.drag,
      grab =
        d?.o === o ? (d.grab ??= { x: d.offset.x, y: d.offset.y + 37 }) : null,
      neutral = grab
        ? {
            x: g.pointer.world.x - grab.x - 44,
            y: g.pointer.world.y - grab.y - 11,
          }
        : null;
    const nearCup =
      held &&
      Math.abs(neutral.x - 380) < 55 &&
      neutral.y > 355 &&
      neutral.y < 435 &&
      f.cup < 0.995;
    const pouring = nearCup && s.heat > 0.35;
    spring(
      s.angle,
      pouring ? -0.6 : held ? clamp(g.pointer.vx / 9000, -0.17, 0.17) : 0,
      dt,
      95,
      14,
    );
    r.body.rotation = s.angle.value;
    r.body.y = -37 - s.lift.value;
    if (held) placeHeld(g);
    else if (o.x > 188 && o.x < 420 && Math.abs(o.y - 482) < 32)
      o.node.zIndex = 592;
    const heating = !held && Math.hypot(o.x - 150, o.y - 574) < 30;
    s.heat = clamp(s.heat + (heating ? 0.085 : -0.025) * dt, 0.12, 1);
    spring(s.lid, 0, dt, 155, 11);
    r.lid.y =
      -50 +
      s.lid.value -
      (heating
        ? Math.max(0, Math.sin(g.clock * 19)) * Math.max(0, s.heat - 0.7) * 2
        : 0);
    r.lid.rotation = Math.sin(g.clock * 13) * Math.max(0, s.heat - 0.8) * 0.04;
    r.shadow.scale.set(1 - s.lift.value * 0.008);
    r.shadow.alpha = heating ? 0.22 : 0.65 - s.lift.value * 0.018;
    f.pouring = pouring;
    if (pouring) {
      s.heat = Math.max(0.3, s.heat - dt * 0.02);
      if (g.clock - (f.lastPourCue ?? -10) > 0.28) {
        g.cue("pour", 380, 485, 0.12);
        f.lastPourCue = g.clock;
      }
    }
    if (s.heat > 0.45 && Math.random() < dt * 7) {
      const source = spout(o);
      g.particle(source.x + 8, source.y - 3, {
        vx: -4 + Math.sin(g.clock) * 3,
        vy: -15,
        life: 1.4,
        size: 2.3,
        color: 0xffedc9,
        type: "steam",
      });
    }
  }
  function placeHeld(g) {
    const o = g.focus.kettle,
      d = g.drag;
    if (d?.o !== o) return;
    d.grab ??= { x: d.offset.x, y: d.offset.y + 37 };
    const p = g.pointer.world,
      a = o.state.angle.value;
    move(
      o,
      p.x - d.grab.x * Math.cos(a) + d.grab.y * Math.sin(a),
      p.y +
        37 +
        o.state.lift.value -
        d.grab.x * Math.sin(a) -
        d.grab.y * Math.cos(a),
    );
    o.node.zIndex = 1200;
  }
  function water(g, dt) {
    const f = g.focus;
    f.waterClock += dt;
    while (f.waterClock >= 1 / 120) {
      const step = 1 / 120;
      f.waterClock -= step;
      if (f.pouring && g.drag?.o === f.kettle) {
        f.waterEmission += step * 45;
        while (f.waterEmission >= 1) {
          f.waterEmission--;
          const q = spout(f.kettle),
            height = Math.max(4, 462 - q.y),
            flight = Math.sqrt((height * 2) / 450);
          f.drops.push({
            x: q.x,
            y: q.y,
            vx: (380 - q.x) / flight,
            vy: 0,
            age: 0,
          });
        }
      } else f.waterEmission = 0;
      for (let i = f.drops.length - 1; i >= 0; i--) {
        const p = f.drops[i],
          before = p.y;
        p.x += p.vx * step;
        p.y += p.vy * step + 225 * step * step;
        p.vy += 450 * step;
        p.age += step;
        if (before < 462 && p.y >= 462 && Math.abs(p.x - 380) < 15) {
          f.cup = clamp(f.cup + 0.0072, 0, 1);
          f.ripples.push({ x: p.x, y: 462, age: 0 });
          f.drops.splice(i, 1);
        } else if (p.y > 490 || p.age > 0.9) f.drops.splice(i, 1);
      }
      for (let i = f.ripples.length - 1; i >= 0; i--) {
        f.ripples[i].age += step;
        if (f.ripples[i].age > 0.28) f.ripples.splice(i, 1);
      }
    }
    f.stream.clear();
    for (const p of f.drops)
      f.stream
        .moveTo(p.x, p.y)
        .lineTo(p.x - p.vx * 0.012, p.y - p.vy * 0.012)
        .stroke({ color: 0xc38c45, width: 1.8, alpha: 0.85, cap: "round" });
    for (const p of f.ripples)
      f.stream.ellipse(p.x, p.y, 1 + p.age * 20, 0.5 + p.age * 6).stroke({
        color: 0xe4c37d,
        width: 0.6,
        alpha: (1 - p.age / 0.28) * 0.65,
      });
  }
  function shareTea(g) {
    const f = g.focus,
      o = f.kettle;
    share(g, "tea", {
      x: o.x,
      y: o.y,
      angle: o.state.angle.value,
      heat: o.state.heat,
      held: g.drag?.o === o,
      cup: f.cup,
      at: Date.now(),
    });
    f.lastShared = g.clock;
  }
  function frame(g, dt) {
    const f = g.focus,
      t = g.clock;
    if (!f || !g.entered) return;
    const speed = f.fan.state.speed;
    f.fanBlur.forEach((n, i) => {
      n.rotation = f.fan.state.phase - speed * (i + 1) * 0.004;
      n.alpha = clamp((Math.abs(speed) - 8) / 24, 0, 1) * 0.07;
    });
    f.cakes.rig.pieces.forEach((n, i) => {
      const bite = t - (n.bittenAt ?? -10),
        pop = clamp((t - f.refillAt - i * 0.055) * 8, 0, 1);
      n.scale.set(pop < 1 ? 1 - Math.exp(-pop * 5) * Math.cos(pop * 6) : 1);
      n.y =
        -11 -
        (i % 2) * 3 -
        (bite < 0.3 ? Math.sin((bite / 0.3) * Math.PI) * 2.4 : 0);
    });
    spring(f.cupHop, 0, dt, 150, 14);
    f.cupObject.node.y = f.cupObject.y + f.cupHop.value;
    f.liquid
      .clear()
      .ellipse(0, -23, 12.4, 3.8)
      .fill(0xe3d7ac)
      .ellipse(0, -23, 12.2, 3.65)
      .fill({ color: 0x8e612e, alpha: f.cup });
    if (f.cup > 0.15 && Math.random() < dt * 2)
      g.particle(380, 459, {
        vx: Math.sin(t) * 3,
        vy: -12,
        life: 1.1,
        type: "steam",
        color: 0xffedcf,
        size: 1.5,
      });
    water(g, dt);
    spring(f.chair, f.seated ? 0.025 : 0, dt, 100, 11);
    f.chairObject.node.rotation = f.chair.value * 0.08;
    if (
      f.seated &&
      Math.hypot(
        (g.motion?.rawX ?? 0) - f.seatRaw.x,
        (g.motion?.rawY ?? 0) - f.seatRaw.y,
      ) > 16
    )
      f.seated = false;
    document.body.classList.toggle("seated", f.seated);
    spring(f.bookTurn, 0, dt, 100, 12);
    const fold = Math.abs(f.bookTurn.value),
      page = f.bookPage;
    page.clear();
    if (fold > 0.01)
      page
        .poly([
          0,
          -40,
          40 * Math.cos(fold * 1.7),
          -43 - Math.sin(fold * 1.7) * 25,
          40 * Math.cos(fold * 1.7),
          -7,
          0,
          -5,
        ])
        .fill(0xf5e6bd)
        .stroke({ color: 0x93734b, width: 0.65 });
    if (f.bookOpenAt && t >= f.bookOpenAt) {
      f.bookOpenAt = 0;
      journal(g);
    }
    const dust = f.dust;
    dust.clear();
    for (let i = 0; i < 22; i++) {
      const phase = t * (0.014 + (i % 4) * 0.003) + i * 0.618,
        x = 180 + ((i * 67.3 + t * (2 + Math.abs(speed) * 0.06)) % 430),
        y = 400 + ((((i * 29.7 - t * 3) % 155) + 155) % 155);
      dust.circle(x + Math.sin(phase * 4) * 8, y, 0.55 + (i % 3) * 0.25).fill({
        color: 0xffeac4,
        alpha: 0.06 + (Math.sin(phase * 5) + 1) * 0.075,
      });
    }
    if (
      dt &&
      f.teaOwner === g.playerId &&
      t - f.lastShared > (g.drag?.o === f.kettle ? 0.05 : 1)
    )
      shareTea(g);
    audio(g);
  }
  function cursor(g) {
    if (!g.focus?.seated) {
      g.cursorNode.rotation = 0;
      return;
    }
    const p = g.worldToScreen(870, 579);
    g.cursorNode.position.set(p.x, p.y);
    g.cursorNode.rotation = 0.1;
    g.cursorNode.visible = true;
    g.cursorNode.children[0].visible = true;
  }
  function audio(g) {
    const sound = g.sound,
      ctx = sound.context,
      f = g.focus;
    if (!ctx || !sound.enabled) return;
    if (!f.purr) {
      const oscillator = ctx.createOscillator(),
        mod = ctx.createOscillator(),
        depth = ctx.createGain(),
        amplitude = ctx.createGain(),
        gain = ctx.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = 71;
      mod.frequency.value = 25;
      depth.gain.value = 0.25;
      amplitude.gain.value = 0.55;
      gain.gain.value = 0;
      mod.connect(depth).connect(amplitude.gain);
      oscillator.connect(amplitude).connect(gain).connect(sound.dry);
      oscillator.start();
      mod.start();
      f.purr = gain;
    }
    f.purr.gain.setTargetAtTime(f.purring ? 0.03 : 0, ctx.currentTime, 0.09);
  }
  function journal(g) {
    if (g.drag) g.drag.forceDrop = true;
    g.release();
    g.focus.seated = false;
    document.body.classList.remove("seated");
    const pages = document.getElementById("pages");
    pages.innerHTML =
      '<small>明十三陵 · 神道驿舍</small><h2>一页山陵记</h2><p>神道是明十三陵的前导部分，石牌坊、大红门、碑亭、石像生与龙凤门，串起一条通往山陵的道路。</p><p>路旁排列狮、獬豸、骆驼、象、麒麟与马六类石兽。这里的茶舍与器物，是围绕十三陵主题创作的一处休憩空间。</p><p class="source"><a href="https://s.visitbeijing.com.cn/attraction/118373" target="_blank" rel="noopener">北京旅游网 · 神路</a></p><button class="small-button" id="lodgeSound">' +
      (g.profile.sound ? "关闭声音" : "开启声音") +
      "</button>";
    document.getElementById("lodgeSound").onclick = () => {
      g.profile.sound = !g.profile.sound;
      g.sound.enable(g.profile.sound);
      document.getElementById("lodgeSound").textContent = g.profile.sound
        ? "关闭声音"
        : "开启声音";
    };
    g.openJournal();
  }
  function receive(g, e) {
    const f = g.focus;
    if (
      e.action === "cake" &&
      Array.isArray(e.counts) &&
      e.counts.length === 5 &&
      e.counts.every((v) => Number.isInteger(v) && v >= 0 && v <= 3)
    ) {
      const epoch = Number.isFinite(e.epoch) ? e.epoch : 0;
      if (epoch < f.cakeEpoch) return;
      if (epoch > f.cakeEpoch) {
        f.cakeEpoch = epoch;
        f.cake = e.counts.slice();
        f.refillAt = g.clock;
      } else f.cake = f.cake.map((v, i) => Math.max(v, e.counts[i]));
      updateCakes(g);
    }
    if (
      e.action === "lamp" &&
      [e.angle, e.velocity].every(Number.isFinite) &&
      g.drag?.o !== f.lamp
    ) {
      f.lampMotion.value = clamp(e.angle, -1, 1);
      f.lampMotion.velocity = clamp(e.velocity, -8, 8);
    }
    if (
      e.action === "tea" &&
      [e.x, e.y, e.angle, e.heat, e.cup].every(Number.isFinite) &&
      g.drag?.o !== f.kettle
    ) {
      f.teaOwner = e.sender;
      f.cup = clamp(e.cup, 0, 1);
      f.remoteTea = {
        x: clamp(e.x, 50, 1150),
        y: clamp(e.y, 350, 730),
        angle: clamp(e.angle, -1, 1),
        heat: clamp(e.heat, 0, 1),
        held: !!e.held,
        at: Date.now(),
      };
    }
  }
  function cancel(g) {
    if (!g.focus) return;
    g.focus.seated = false;
    g.focus.pouring = false;
    g.focus.purring = 0;
    g.focus.bookOpenAt = 0;
    document.body.classList.remove("seated");
    if (g.focus.purr && g.sound.context)
      g.focus.purr.gain.setTargetAtTime(0, g.sound.context.currentTime, 0.03);
  }
  window.MingFocus = {
    mount,
    resize,
    press,
    frame,
    cursor,
    journal,
    receive,
    cancel,
  };
})();
