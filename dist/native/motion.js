/* Surface motion is added to direct mouse input, never used as its target. */
(() => {
  "use strict";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function state(g) {
    return (g.motion ??= {
      rawX: g.pointer.x,
      rawY: g.pointer.y,
      vx: 0,
      vy: 0,
      focused: true,
      contact: null,
      ignoreUntilInput: false,
    });
  }
  function read(g, e) {
    const m = state(g),
      delta = { x: e.clientX - m.rawX, y: e.clientY - m.rawY };
    m.rawX = e.clientX;
    m.rawY = e.clientY;
    m.ignoreUntilInput = false;
    return delta;
  }
  function enabled(g) {
    const m = state(g);
    return (
      g.entered &&
      m.focused &&
      !m.ignoreUntilInput &&
      !g.ride &&
      !g.transition &&
      !g.wheel &&
      !document.getElementById("journal").open
    );
  }
  function local(o, p, angle = o.state.angle.value) {
    const dx = p.x - o.x,
      dy = p.y - o.y + 43,
      c = Math.cos(angle),
      s = Math.sin(angle);
    return { x: dx * c + dy * s, y: -dx * s + dy * c };
  }
  function seatSide(o, p) {
    const q = local(o, p);
    return Math.abs(q.x) > 49 && Math.abs(q.x) < 108 && q.y > -29 && q.y < 15
      ? Math.sign(q.x)
      : 0;
  }
  function wheelInside(o, p) {
    return ((p.x - o.x) / 69) ** 2 + ((p.y - o.y + 29) / (69 * 0.37)) ** 2 < 1;
  }
  function candidate(g) {
    return g.objects.find(
      (o) =>
        !o.removed &&
        !o.hidden &&
        ((o.kind === "wheel" && wheelInside(o, g.pointer.world)) ||
          (o.kind === "seesaw" && seatSide(o, g.pointer.world))),
    );
  }
  function move(g, dx, dy, dt) {
    if (Math.hypot(dx, dy) < 0.0001) return;
    const m = state(g),
      p = g.pointer.world,
      previous = { ...p };
    p.x += dx;
    p.y += dy;
    if (!document.pointerLockElement) {
      g.camera.x -= dx * g.camera.zoom;
      g.camera.y -= dy * g.camera.zoom;
    }
    if (!g.drag)
      for (const o of g.interactives)
        if (!o.hidden && !o.removed)
          o.onPointerMove?.(p, previous, {
            x: dx / Math.max(0.001, dt),
            y: dy / Math.max(0.001, dt),
          });
  }
  function begin(g, dt) {
    const m = state(g);
    m.contact = null;
    if (!enabled(g)) {
      m.vx = m.vy = 0;
      return;
    }
    if (!candidate(g)) {
      const damping = Math.exp(-dt * 10);
      move(g, (m.vx * (1 - damping)) / 10, (m.vy * (1 - damping)) / 10, dt);
      m.vx *= damping;
      m.vy *= damping;
    }
  }
  function load(g, o) {
    let weight = enabled(g)
      ? g.drag?.o === o
        ? g.drag.side
        : seatSide(o, g.pointer.world)
      : 0;
    for (const peer of g.peers.values()) weight += seatSide(o, peer);
    return clamp(weight, -1, 1);
  }
  function seesaw(g, o, before, after, dt) {
    if (!enabled(g)) return;
    const q = local(o, g.pointer.world, before);
    if (!(Math.abs(q.x) > 49 && Math.abs(q.x) < 108 && q.y > -29 && q.y < 15))
      return;
    const m = state(g),
      c = Math.cos(after),
      s = Math.sin(after),
      p = g.pointer.world;
    const dx = o.x + q.x * c - q.y * s - p.x,
      dy = o.y - 43 + q.x * s + q.y * c - p.y;
    m.contact = o;
    m.vx = dx / Math.max(0.001, dt);
    m.vy = dy / Math.max(0.001, dt);
    move(g, dx, dy, dt);
  }
  function wheel(g, o, before, after, dt) {
    if (!enabled(g) || !wheelInside(o, g.pointer.world)) return;
    const m = state(g),
      p = g.pointer.world,
      initial = { ...p },
      speed = (after - before) / Math.max(0.001, dt);
    m.contact = o;
    if (g.drag?.o === o) {
      m.vx = m.vy = 0;
      return;
    }
    const flow = (x, y) => {
      const radius = Math.hypot(x, y);
      if (radius < 5 || Math.abs(speed) < 0.01) return { x: 0, y: 0 };
      let vx = -(y * speed) / 0.37,
        vy = x * speed * 0.37;
      const length = Math.hypot(vx, vy),
        limit = Math.abs(speed) * 69 * 0.37 * 1.5;
      if (length > limit) {
        vx *= limit / length;
        vy *= limit / length;
      }
      const inward = (Math.abs(speed) * 15) / 8;
      return { x: vx - (x / radius) * inward, y: vy - (y / radius) * inward };
    };
    const steps = Math.max(1, Math.ceil((Math.abs(speed) * dt) / 0.16)),
      step = dt / steps;
    let x = p.x - o.x,
      y = p.y - o.y + 29;
    for (let i = 0; i < steps; i++) {
      const a = flow(x, y),
        b = flow(x + a.x * step * 0.5, y + a.y * step * 0.5);
      x += b.x * step;
      y += b.y * step;
    }
    const dx = o.x + x - initial.x,
      dy = o.y - 29 + y - initial.y;
    m.vx = dx / Math.max(0.001, dt);
    m.vy = dy / Math.max(0.001, dt);
    move(g, dx, dy, dt);
  }
  function cancel(g, native = false) {
    const m = state(g);
    m.contact = null;
    m.vx = m.vy = 0;
    if (native) {
      m.ignoreUntilInput = true;
    }
  }
  window.MingMotion = {
    state,
    read,
    begin,
    load,
    seesaw,
    wheel,
    cancel,
  };
})();
