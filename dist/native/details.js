/* Grounding, hand-drawn garden beds and small secondary motion. */
(() => {
  "use strict";
  const A = MingArt,
    { Graphics, Container } = PIXI;
  function mark(g, key, svg, x, y, layer = g.ground) {
    const n = A.piece(key, svg);
    n.position.set(x, y);
    layer.addChild(n);
    return n;
  }
  function flowers(g, x, y, scale = 1) {
    const root = new Container();
    root.position.set(x, y);
    root.scale.set(scale);
    root.zIndex = y;
    g.depth.addChild(root);
    const back = A.piece(
      "flower-bed-ground",
      A.path(
        "M-67 1q-14-25 1-24q-8-33 16-24q-7-22 11-17q18-22 29-8q18-17 27 3q28-7 23 16q26-1 15 19q24 14 9 30Z",
        "#78a64f",
        "#53773d",
        2.3,
      ) +
        A.path(
          "M-51-8q4-15 11-18m30 19q-1-17 9-23m18 23q0-12 7-19",
          "none",
          "#a3c66b",
          2,
        ),
    );
    root.addChild(back);
    const heads = [];
    for (let i = 0; i < 9; i++) {
      const xx = -53 + i * 13,
        yy = -27 - Math.sin(i * 1.9) * 18;
      const flower = new Container();
      flower.position.set(xx, yy);
      root.addChild(flower);
      flower.addChild(
        A.piece(
          "wild-flower-" + i,
          A.path("M0 0q-4-21 4-32", "none", "#507943", 1.6) +
            A.path(
              "M0-7q-11-7-14-2q4 9 14 2m1-7q12-12 17-7q-4 11-17 7Z",
              "#9abd61",
              "#5c8440",
              1,
            ) +
            A.ell(4, -33, 6, 5, i % 3 ? "#fff0b9" : "#e8a071", "#645b36", 1.2) +
            A.ell(4, -33, 2, 2, "#d5a745"),
        ),
      );
      heads.push(flower);
    }
    const o = {
      kind: "garden-bed",
      x,
      y,
      node: root,
      state: {},
      update: (_dt, t) => {
        heads.forEach(
          (n, i) => (n.rotation = Math.sin(t * 1.6 + i * 0.8) * 0.037),
        );
        return true;
      },
    };
    g.objects.push(o);
  }
  function mount(g) {
    mark(
      g,
      "arch-stone-court",
      A.path("M42 237q123-27 270-1l25 48q-148 30-320 1Z", "#b6bb8b88", "none") +
        Array.from({ length: 12 }, (_, i) => {
          const x = 25 + (i % 4) * 78,
            y = 244 + Math.floor(i / 4) * 17;
          return A.path(
            `M${x} ${y}l65-3 8 11-68 4Z`,
            i % 2 ? "#d4cc9a" : "#ddd1a1",
            "#9da57b",
            0.8,
          );
        }).join(""),
      0,
      0,
    );
    mark(
      g,
      "tea-stones",
      A.path("M630 380q77-44 181-12l8 81q-92 40-190 4Z", "#94a16735", "none") +
        Array.from({ length: 7 }, (_, i) =>
          A.ell(
            643 + i * 25,
            429 + (i % 2) * 18,
            16,
            6,
            "#c0bd87",
            "#9d9f70",
            1,
          ),
        ).join(""),
      0,
      0,
    );
    mark(
      g,
      "chimes-rug",
      A.path(
        "M315 312l32-28 238 1 27 33-28 15H339Z",
        "#b4a46a",
        "#8c8450",
        1.2,
      ) +
        A.path("M335 310l20-15h221l15 20-14 6H353Z", "none", "#d7c184", 1.8) +
        Array.from({ length: 13 }, (_, i) =>
          A.path(`M${343 + i * 20} 325l-2 7`, "none", "#927c4d", 1),
        ).join(""),
      0,
      0,
    );
    flowers(g, 105, 1015, 1.3);
    flowers(g, 925, 360, 0.7);
    flowers(g, 235, 165, 0.55);
    // The names live on physical signposts, keeping the viewport free of navigation.
    for (const [id, text, x, y] of [
      ["chang", "长陵", 1018, 303],
      ["ding", "定陵", 4320, -765],
    ]) {
      const n = mark(
        g,
        "sign-" + id,
        A.path("M-3 0l-1-71 7-1 2 72Z", "#ab7744") +
          A.path("M-37-67h67l13 13-13 12h-67Z", "#e0b86d") +
          A.path("M-28-60h48", "none", "#f3d495", 1),
        x,
        y,
        g.depth,
      );
      n.zIndex = y;
      const label = new PIXI.Text({
        text,
        style: { fontFamily: "Songti SC", fontSize: 13, fill: 0x705333 },
      });
      label.anchor.set(0.5);
      label.position.set(0, -55);
      n.addChild(label);
    }
  }
  function room(g, kind) {
    if (kind === "pot") {
      mark(
        g,
        "kitchen-shelf",
        A.path("M650 218h245l-7 14H657Z", "#ac7946") +
          A.path(
            "M665 214v-38h33v38m13 0v-27h32v27m30 0v-46h36v46m12 0v-32h28v32",
            "#c0b080",
            "#725f40",
            2,
          ) +
          A.path("M665 180h33m76-7h35", "none", "#e1c689", 3),
        0,
        0,
        g.ground,
      );
      mark(
        g,
        "pot-hearth",
        A.ell(610, 583, 121, 39, "#b29562", "#997c4d", 1.2) +
          A.ell(610, 583, 110, 31, "none", "#d5b87b", 2),
        0,
        0,
        g.ground,
      );
    }
    if (kind === "drum")
      mark(
        g,
        "drum-rug",
        A.path(
          "M199 563l82-76 591-8 52 88-51 41H252Z",
          "#a98359",
          "#866444",
          2,
        ) +
          A.path(
            "M225 558l64-53 567-7 42 64-38 28H260Z",
            "none",
            "#d3ad70",
            3,
          ) +
          Array.from({ length: 30 }, (_, i) =>
            A.path(`M${252 + i * 21} 603l-4 10`, "none", "#a17a4e", 1.5),
          ).join(""),
        0,
        0,
        g.ground,
      );
    if (kind === "kiln")
      mark(
        g,
        "kiln-oven",
        A.path("M130 240v-80q0-58 70-58q70 0 70 58v80Z", "#b8764c") +
          A.path("M153 240v-61q0-34 47-34q47 0 47 34v61Z", "#684f38") +
          A.path(
            "M167 240q-10-28 6-38q6 10 20-24q25 19 20 34q15-9 20-16q13 42-31 44Z",
            "#e7a44a",
            "#9c6b3b",
            1.2,
          ) +
          A.path(
            "M143 145h28m-37 25h20m-23 28h21m95-28h20m-20 28h24m-141 24h22m94 0h25",
            "none",
            "#d39b63",
            2,
          ),
        0,
        0,
        g.ground,
      );
    if (kind === "timber")
      mark(
        g,
        "joinery-wall-diagram",
        A.box(651, 75, 147, 132, "#e5d3a3", 3, "#a38a59", 2) +
          A.path("M682 102h38v34h32v40h-70Z", "none", "#947849", 1.4) +
          A.path("M692 112h18v34h32v20h-50Z", "none", "#947849", 1.2) +
          A.path("M675 185h85m-79-89v88", "none", "#c4aa70", 1),
        0,
        0,
        g.ground,
      );
  }
  window.MingDetails = { mount, room };
})();
