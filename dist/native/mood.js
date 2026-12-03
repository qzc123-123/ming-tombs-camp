/* A temporary radial gesture, with small original vector expressions. */
(() => {
  "use strict";
  const A = MingArt,
    { Container } = PIXI;
  const kinds = [
    "wave",
    "clap",
    "heart",
    "star",
    "lantern",
    "music",
    "flower",
    "leaf",
  ];
  const ink = "#735337";
  const icons = {
    wave:
      A.path(
        "M-12 8l-5-14q-1-4 3-4l5 9-5-18q0-5 4-3l6 17-3-21q1-4 4-1l4 20 1-17q3-3 5 1l-1 19 5-8q5-1 5 4l-4 16q-3 12-14 9Z",
        "#edc085",
        ink,
        1.3,
      ) + A.path("M-21-12q-5 6-2 14m41-21q6 7 4 15", "none", "#ae9759", 1.6),
    clap:
      A.path(
        "M-11 14l-11-14q-2-5 2-5l8 7-8-17q0-5 4-3l10 15-5-19q2-4 5 0L4 0l5-7q5-1 4 4l-1 15Z",
        "#dba66d",
        ink,
        1.2,
      ) +
      A.path(
        "M2 16l-8-17q-1-4 3-4l6 8-4-19q2-4 5 0l6 17 1-20q3-3 5 1l-1 22 5-6q5 0 3 4l-7 15Z",
        "#f1c88d",
        ink,
        1.2,
      ) +
      A.path("M-9-28v-6m12 7 4-6m9 13 6-3", "none", "#c9a452", 2),
    heart:
      A.path(
        "M0 17Q-28 0-17-14Q-5-26 0-11Q9-27 20-13Q29 2 0 17Z",
        "#cf7958",
        ink,
        1.5,
      ) + A.path("M-14-12q5-7 10-1", "none", "#f3b38c", 2),
    star:
      A.path(
        "M0-25L8-8 27-5 13 8 16 27 0 17-17 27-13 8-27-5-8-8Z",
        "#ecc15c",
        ink,
        1.5,
      ) + A.path("M-1-17l4 12 14 2", "none", "#ffe4a0", 2),
    lantern:
      A.path("M0-30v8", "none", ink, 1.5) +
      A.path(
        "M-13-21q-18 17-6 33q18 12 36 0q12-17-6-33Z",
        "#d8834c",
        ink,
        1.5,
      ) +
      A.path(
        "M-8-20q-12 17-4 32m12-32v34m8-34q12 17 4 32",
        "none",
        "#a95c3c",
        1.1,
      ) +
      A.box(-14, -23, 28, 4, "#ddbb66", 1, ink, 1) +
      A.box(-13, 13, 26, 4, "#ddbb66", 1, ink, 1) +
      A.path("M0 17v13m-4-4h8", "none", "#b97847", 2),
    music:
      A.path("M-10 8V-21l29-5V4", "none", "#698d73", 5) +
      A.path("M-8-14l25-5", "none", "#a4b987", 2) +
      A.ell(-17, 10, 9, 6, "#86a57c", ink, 1.4) +
      A.ell(12, 6, 9, 6, "#86a57c", ink, 1.4),
    flower:
      Array.from({ length: 5 }, (_, i) =>
        A.ell(
          Math.sin(i * Math.PI * 0.4) * 13,
          -Math.cos(i * Math.PI * 0.4) * 13,
          10,
          10,
          "#e4a093",
          ink,
          1.1,
        ),
      ).join("") + A.ell(0, 0, 7, 7, "#e8bf5c", ink, 1.2),
    leaf:
      A.path("M-22 19Q-20-16 23-25Q29 8-22 19Z", "#89ad63", ink, 1.6) +
      A.path(
        "M-24 23L15-17m-27 29-2-17m13 7 1-17m0 18 16-1",
        "none",
        "#597b49",
        1.4,
      ),
  };

  function icon(kind) {
    return A.piece("expression-" + kind, icons[kind] || icons.wave);
  }

  function begin(g) {
    if (g.wheel || g.transition) return;
    const node = new Container();
    const { x, y } = g.pointer;
    node.position.set(x, y);
    const back = A.piece(
      "expression-wheel",
      A.ell(0, 0, 105, 105, "#f5e5b9e6", "#9a8252", 1.4) +
        A.ell(0, 0, 34, 34, "#dfc68d55", "none"),
    );
    node.addChild(back);
    const items = kinds.map((kind, i) => {
      const child = new Container();
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      child.position.set(Math.cos(a) * 69, Math.sin(a) * 69);
      child.addChild(icon(kind));
      child.scale.set(0.57);
      node.addChild(child);
      return child;
    });
    g.app.stage.addChild(node);
    g.wheel = { x, y, node, items, selected: -1, age: 0 };
  }

  function move(g, event) {
    const w = g.wheel;
    if (document.pointerLockElement) {
      g.pointer.x += event.movementX;
      g.pointer.y += event.movementY;
    } else {
      g.pointer.x = event.clientX;
      g.pointer.y = event.clientY;
    }
    const dx = g.pointer.x - w.x,
      dy = g.pointer.y - w.y;
    w.selected =
      Math.hypot(dx, dy) < 28
        ? -1
        : (Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 4)) + 8) %
          8;
  }

  function show(node, kind) {
    if (!Object.hasOwn(icons, kind)) return;
    if (node.expression) node.expression.node.destroy({ children: true });
    const bubble = new Container();
    bubble.addChild(
      A.piece(
        "expression-cloud",
        A.ell(0, 0, 22, 22, "#fff1c9", "#9e895c", 1.1) +
          A.path("M-10 17l-3 12 14-9", "#fff1c9", "#9e895c", 1.1),
      ),
    );
    const glyph = icon(kind);
    glyph.scale.set(0.52);
    bubble.addChild(glyph);
    bubble.position.set(12, -33);
    node.addChild(bubble);
    node.expression = { node: bubble, glyph, kind, start: performance.now() };
  }

  function end(g) {
    const w = g.wheel;
    if (!w) return;
    if (w.selected >= 0) {
      const kind = kinds[w.selected];
      show(g.cursorNode, kind);
      g.broadcast({ kind: "expression", value: kind });
      g.cue("wood", g.pointer.world.x, g.pointer.world.y);
    }
    w.node.destroy({ children: true });
    g.wheel = null;
    if (document.pointerLockElement) {
      const p = g.worldToScreen(g.pointer.world.x, g.pointer.world.y);
      g.pointer.x = p.x;
      g.pointer.y = p.y;
    } else g.pointer.world = g.screenToWorld(g.pointer.x, g.pointer.y);
  }

  function animate(node) {
    const e = node.expression;
    if (!e) return;
    const t = (performance.now() - e.start) / 1000;
    if (t > 2.1) {
      e.node.destroy({ children: true });
      node.expression = null;
      return;
    }
    e.node.scale.set(t < 0.3 ? 1 - Math.exp(-t * 18) * Math.cos(t * 17) : 1);
    e.node.alpha = Math.min(1, (2.1 - t) * 3);
    e.glyph.rotation = ["wave", "clap", "music"].includes(e.kind)
      ? Math.sin(t * 15) * 0.13
      : Math.sin(t * 3) * 0.035;
  }

  function tick(g, dt) {
    if (g.wheel) {
      const w = g.wheel;
      w.age += dt;
      w.node.scale.set(Math.min(1, w.age * 9));
      w.items.forEach((n, i) => {
        const size =
          n.scale.x +
          ((i === w.selected ? 0.8 : 0.57) - n.scale.x) *
            (1 - Math.exp(-dt * 25));
        n.scale.set(size);
        n.alpha = w.selected < 0 || i === w.selected ? 1 : 0.66;
      });
    }
    animate(g.cursorNode);
    for (const peer of g.peers.values()) animate(peer.node);
    const visible =
      !!document.pointerLockElement ||
      !!g.wheel ||
      !!g.cursorNode.expression ||
      !!g.recordCursor ||
      !!g.ride;
    g.cursorNode.visible = visible;
    // With a system cursor, only draw the speech bubble; the OS still draws the arrow.
    g.cursorNode.children[0].visible =
      !!document.pointerLockElement || !!g.recordCursor || !!g.ride;
    if (g.cursorNode.hat)
      g.cursorNode.hat.visible = g.cursorNode.children[0].visible;
  }

  function cancel(g) {
    if (g.wheel) {
      g.wheel.selected = -1;
      end(g);
    }
  }
  window.MingMood = { begin, move, end, cancel, show, tick };
})();
