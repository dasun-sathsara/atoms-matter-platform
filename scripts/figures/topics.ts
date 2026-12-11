// Figures for the expanded lesson topics.
import {
  arrow,
  ball,
  c,
  chloride,
  figure,
  n,
  type Panel,
  path,
  pill,
  rect,
  responsive,
  sodium,
  t,
  unit,
} from "./kit";

const [, blue, green, plum, red] = unit;
const frame = (w: number, h: number, fill = c.paper) =>
  `${rect(2, 2, w - 4, h - 4, fill, 18)}`;
const border = (w: number, h: number) =>
  `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="18" fill="none" stroke="${c.ink}" stroke-width="3.5"/>`;

// ---------- Lesson 1.1 ----------

function stateMap(w: number, h: number, size: number) {
  const bw = Math.min(w * 0.27, 170);
  const bh = h * 0.17;
  const gas = [w / 2, h * 0.17] as const;
  const solid = [w * 0.18, h * 0.72] as const;
  const liquid = [w * 0.82, h * 0.72] as const;
  const card = (
    [x, y]: readonly [number, number],
    label: string,
    kind: number,
  ) => {
    const r = bh * 0.1;
    const pts =
      kind === 0
        ? Array.from({ length: 8 }, (_, i) => [
            x - 3.3 * r + (i % 4) * 2.2 * r,
            y - 1.1 * r + Math.floor(i / 4) * 2.2 * r,
          ])
        : kind === 1
          ? [
              [-3.2, 1.1],
              [-1, 1.2],
              [1.2, 1.1],
              [3.3, 1.2],
              [-2.1, -1],
              [0.2, -0.9],
              [2.3, -0.8],
            ].map(([a, b]) => [x + a * r, y + b * r])
          : [
              [-4, -1.2],
              [-1, 1.4],
              [2.2, -1.5],
              [4.2, 1],
              [0.6, -0.1],
            ].map(([a, b]) => [x + a * r, y + b * r]);
    return `${rect(x - bw / 2, y - bh / 2, bw, bh, c.tank, 16, 3.5)}${pts.map(([px, py]) => ball(px, py, r, c.water)).join("")}${t(label, x, y + bh / 2 + size * 1.35, { size: size * 1.1, weight: "x" })}`;
  };
  const label = (text: string, x: number, y: number, color: string) =>
    `${rect(x - text.length * size * 0.31 - 10, y - size * 0.95, text.length * size * 0.62 + 20, size * 1.6, c.white, size * 0.8, 2.5)}${t(text, x, y + size * 0.3, { size, fill: color })}`;
  const pair = (
    from: readonly [number, number],
    to: readonly [number, number],
    up: string,
    down: string,
    outer: number,
    gap = size * 3.2,
    at = 0.5,
  ) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy);
    const [px, py] = [-dy / len, dx / len];
    const o = 9;
    const mx = (from[0] + to[0]) / 2;
    const my = (from[1] + to[1]) / 2;
    return `${arrow(n(from[0] + px * o * outer), n(from[1] + py * o * outer), n(to[0] + px * o * outer), n(to[1] + py * o * outer), red, 4)}${arrow(n(to[0] - px * o * outer), n(to[1] - py * o * outer), n(from[0] - px * o * outer), n(from[1] - py * o * outer), blue, 4)}
${label(up, n(mx + px * gap * outer), n(my + py * gap * outer), red)}${label(down, n(from[0] + dx * at - px * gap * outer), n(from[1] + dy * at - py * gap * outer), blue)}`;
  };
  const top = gas[1] + bh / 2 + 8;
  const low = solid[1] - bh / 2 - 8;
  return `${frame(w, h)}
${pair([solid[0] + bw * 0.1, low], [gas[0] - bw * 0.42, top], "Sublimation", "Deposition", -1, size * 3.2, 0.3)}
${pair([liquid[0] - bw * 0.1, low], [gas[0] + bw * 0.42, top], "Evaporation", "Condensation", 1, size * 3.2, 0.3)}
${pair([solid[0] + bw / 2 + 8, solid[1]], [liquid[0] - bw / 2 - 8, solid[1]], "Melting", "Freezing", -1, size * 1.7)}
${card(gas, "Gas", 2)}${card(solid, "Solid", 0)}${card(liquid, "Liquid", 1)}
${t("Red: energy taken in   ·   Blue: energy given out", w / 2, h - 16, { size: size * 0.8, weight: "r", fill: c.muted })}${border(w, h)}`;
}
responsive(
  "state-changes",
  [720, 480, () => stateMap(720, 480, 17)],
  [400, 520, () => stateMap(400, 520, 13)],
);

function heatingCurve(w: number, h: number, small: boolean) {
  const x0 = small ? 56 : 80;
  const y0 = h - 58;
  const top = 40;
  const right = w - 24;
  const y = (temp: number) => y0 - ((temp + 30) / 160) * (y0 - top);
  const xs = [
    x0,
    x0 + (right - x0) * 0.1,
    x0 + (right - x0) * 0.3,
    x0 + (right - x0) * 0.48,
    x0 + (right - x0) * 0.86,
    right,
  ];
  const temps = [-25, 0, 0, 100, 100, 125];
  const pts = xs.map((x, i) => `${n(x)} ${n(y(temps[i]))}`);
  const seg = [
    ["Ice", red],
    [small ? "Melting" : "Ice melting", blue],
    ["Water", red],
    [small ? "Boiling" : "Water boiling", blue],
    ["Steam", red],
  ];
  const fs = small ? 12 : 15;
  return `${frame(w, h)}
${path(`M${x0} ${top - 10}V${y0}H${right}`, { width: 3 })}
${[0, 100].map((v) => `${path(`M${x0} ${n(y(v))}H${right}`, { stroke: c.steel, width: 1.5, dash: "6 6" })}${t(`${v} °C`, x0 - 8, y(v) + 5, { size: fs, anchor: "end" })}`).join("")}
${path(`M${pts.join("L")}`, { stroke: c.coral, width: 7 })}
${seg
  .map(([label, color], i) => {
    const cx = (xs[i] + xs[i + 1]) / 2;
    const cy = (y(temps[i]) + y(temps[i + 1])) / 2;
    const flat = temps[i] === temps[i + 1];
    if (i === 0)
      return t(label, xs[1] + 8, y(-18), {
        size: fs,
        fill: color,
        anchor: "start",
      });
    if (i === 4)
      return t(label, right - 4, y(100) + 28, {
        size: fs,
        fill: color,
        anchor: "end",
      });
    return t(label, flat ? cx : cx + 12, flat ? cy - 14 : cy + 6, {
      size: fs,
      fill: color,
      anchor: flat ? "middle" : "start",
    });
  })
  .join("")}
${t("Heating time →", (x0 + right) / 2, h - 22, { size: fs, weight: "r", fill: c.muted })}
${t("Temperature", 18, top - 16, { size: fs, weight: "r", fill: c.muted, anchor: "start" })}${border(w, h)}`;
}
responsive(
  "heating-curve",
  [720, 360, () => heatingCurve(720, 360, false)],
  [400, 320, () => heatingCurve(400, 320, true)],
);

/** Coloured particles: clustered, then spreading, then even. */
const dye = (tint: number) =>
  Array.from({ length: 24 }, (_, i) => {
    const u = ((i * 7) % 24) / 24;
    const v = ((i * 11 + 3) % 24) / 24;
    const x = tint === 0 ? 96 + u * 38 : 56 + ((i % 6) + 0.2 + v * 0.6) * 20;
    const y =
      tint === 0
        ? 186 + v * 10
        : tint < 1
          ? 202 - v * v * 78
          : 102 + (Math.floor(i / 6) + 0.2 + u * 0.6) * 25;
    return tint === 0 && i % 3
      ? ""
      : `<circle data-particle="dye" cx="${n(x)}" cy="${n(y)}" r="4.5" fill="#6a1b8a" stroke="#fff" stroke-width="1.2"/>`;
  }).join("");

function glass(cx: number, base: number, inside: string, tint: number) {
  const x = cx - 70;
  return `${rect(x, base - 150, 140, 150, c.white, 10)}
${path(`M${x} ${base - 120}H${x + 140}V${base - 10}q0 10-10 10H${x + 10}q-10 0-10-10Z`, { fill: c.water, width: 2 })}
${tint ? path(`M${x} ${base - 120 + (1 - tint) * 110}H${x + 140}V${base - 10}q0 10-10 10H${x + 10}q-10 0-10-10Z`, { fill: "#b05ad6", width: 0, stroke: "none" }).replace("<path", `<path opacity="${n(0.35 + tint * 0.3)}"`) : ""}${inside}
${path(`M${x - 6} ${base - 154}q6 0 6 6V${base - 10}q0 10 10 10H${x + 130}q10 0 10-10V${base - 154}`, { width: 3.5 })}`;
}
figure("diffusion", () =>
  [
    [
      "Start",
      0,
      `<path d="M98 196l12-10l12 10l-12 10Z" fill="#6a1b8a" stroke="${c.ink}" stroke-width="2"/>`,
      "A crystal at the bottom",
    ],
    [
      "After an hour",
      0.45,
      `<ellipse cx="115" cy="186" rx="46" ry="22" fill="#8e2bb5" opacity="0.7"/>`,
      "Colour spreads upward",
    ],
    ["Next day", 1, "", "Even colour throughout"],
  ].map(
    ([title, tint, extra, note]): Panel => ({
      w: 230,
      h: 296,
      color: blue,
      title: title as string,
      body: `${glass(115, 210, `${extra}${dye(tint as number)}`, tint as number)}${t(note as string, 115, 236, { size: 15, max: 210 })}`,
    }),
  ),
);

// ---------- Lesson 1.2 ----------

figure("chromatography", () => [
  {
    w: 353,
    h: 372,
    color: blue,
    title: "Start",
    tag: "Spot on a pencil line",
    body: chromaPaper(false),
  },
  {
    w: 353,
    h: 372,
    color: blue,
    title: "After the solvent rises",
    tag: "Dyes separate",
    body: chromaPaper(true),
  },
]);
function chromaPaper(done: boolean) {
  const front = done ? 46 : 196;
  const spots = done
    ? `${dot(148, 70, "#2b46d8")}${dot(148, 118, "#e0b100")}${dot(148, 160, "#e23b5a")}${dot(196, 104, "#e23b5a")}`
    : `${dot(148, 206, "#22223a")}${dot(196, 206, "#e23b5a")}`;
  return `${rect(96, 220, 162, 50, c.water, 6)}
${rect(116, 18, 110, 238, c.white, 4, 3)}
${done ? rect(118, front, 106, 210 - front, "#e6f6ff") : ""}${done ? path(`M116 ${front}H226`, { stroke: blue, width: 2.5, dash: "7 5" }) : ""}
${path("M116 206H226", { stroke: c.muted, width: 2.5 })}${spots}
${path("M92 150V270q0 8 8 8H254q8 0 8-8V150", { width: 3.5 })}
${t("Pencil", 268, 204, { size: 13, anchor: "start" })}${t("line", 268, 220, { size: 13, anchor: "start" })}${done ? t("Solvent", 232, front - 4, { size: 13, anchor: "start", fill: blue }) + t("front", 232, front + 12, { size: 13, anchor: "start", fill: blue }) : ""}
${t("Black", 148, 236, { size: 13 })}${t("Red", 196, 236, { size: 13 })}${rect(72, 8, 208, 13, c.steel, 6, 3)}`;
}
function dot(x: number, y: number, fill: string) {
  return `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${fill}" stroke="${c.ink}" stroke-width="2"/>`;
}

figure("more-separation", () => [
  {
    w: 230,
    h: 318,
    color: blue,
    title: "Separating funnel",
    body: `${path("M115 28C64 44 62 92 108 150h14C168 92 166 44 115 28Z", { fill: c.white, width: 3.5 })}
${path("M80 66h70q4 18-8 38H88q-12-20-8-38Z", { fill: c.sun, width: 2 })}${path("M88 104h54l-22 40h-10Z", { fill: c.water, width: 2 })}
${rect(104, 16, 22, 15, c.mud, 4, 2.5)}${path("M115 150v34", { width: 10 })}${rect(94, 154, 42, 11, c.coral, 4, 2.5)}${path("M115 188q6 8 0 12q-6-4 0-12Z", { fill: c.water, width: 2 })}
${path("M146 78h16M132 122h30", { width: 2 })}${t("Oil", 168, 83, { size: 15, anchor: "start" })}${t("Water", 168, 127, { size: 15, anchor: "start" })}
${t("Liquids that do", 115, 226, { size: 15 })}${t("not mix", 115, 246, { size: 15 })}`,
  },
  {
    w: 230,
    h: 318,
    color: blue,
    title: "Decanting",
    body: `${path("M86 47L140 92L68 178L14 133Z", { fill: c.white, width: 0, stroke: "none" })}
${path("M47 94H138L68 178L14 133Z", { fill: c.water, width: 2 })}${path("M32 148H93L68 178Z", { fill: c.mud, width: 2 })}
${path("M86 47L140 92", { stroke: c.steel, width: 2.5 })}${path("M86 47L14 133L68 178L140 92l8-1", { width: 3.5 })}
${path("M141 94q21 4 21 34v50", { stroke: c.water, width: 8 })}${path("M126 154v46q0 6 6 6h60q6 0 6-6v-46", { width: 3.5 })}${rect(129, 178, 66, 25, c.water, 4)}
${t("Pour off liquid,", 115, 226, { size: 15 })}${t("sediment stays", 115, 246, { size: 15 })}`,
  },
  {
    w: 230,
    h: 318,
    color: blue,
    title: "Crystallisation",
    body: `${path("M34 96q0 100 81 100t81-100Z", { fill: c.white, width: 3.5 })}
${path("M42 112h146q-12 76-73 76t-73-76Z", { fill: c.water, width: 2 })}
${[
  [78, 166],
  [100, 177],
  [124, 176],
  [147, 165],
  [112, 160],
]
  .map(([x, y]) =>
    path(`M${x} ${y - 11}l10 6v10l-10 6l-10-6v-10Z`, {
      fill: c.white,
      width: 2.5,
    }),
  )
  .join("")}
${path("M70 70q10-16 0-30M115 74q10-16 0-30M160 70q10-16 0-30", { stroke: c.steel, width: 3 })}
${t("Cool a hot, strong", 115, 226, { size: 15 })}${t("solution; crystals grow", 115, 246, { size: 15, max: 210 })}`,
  },
]);

// ---------- Lesson 2.1 ----------

const electron = (x: number, y: number, r = 7) => ball(x, y, r, c.sun);
figure(
  "atom-models",
  () => [
    {
      w: 353,
      h: 300,
      color: green,
      title: "Dalton",
      tag: "1803",
      body: `${rect(0, 0, 353, 190, c.tank)}${ball(176, 95, 62, c.steel)}${t("A solid ball that", 176, 220, { size: 16 })}${t("cannot be divided", 176, 242, { size: 16 })}`,
    },
    {
      w: 353,
      h: 300,
      color: green,
      title: "Thomson",
      tag: "1897",
      body: `${rect(0, 0, 353, 190, c.tank)}${ball(176, 95, 66, c.coral)}${[
        [150, 62],
        [200, 70],
        [140, 112],
        [186, 104],
        [214, 126],
        [170, 140],
        [160, 86],
      ]
        .map(([x, y]) => electron(x, y, 9))
        .join(
          "",
        )}${t("Electrons spread in a", 176, 220, { size: 16 })}${t("ball of positive charge", 176, 242, { size: 16 })}`,
    },
    {
      w: 353,
      h: 300,
      color: green,
      title: "Rutherford",
      tag: "1911",
      body: `${rect(0, 0, 353, 190, c.tank)}${[
        [120, 50],
        [236, 60],
        [100, 140],
        [250, 150],
        [176, 30],
      ]
        .map(([x, y]) => electron(x, y))
        .join(
          "",
        )}${ball(176, 95, 13, c.coral, "+")}${t("A tiny positive nucleus;", 176, 220, { size: 16 })}${t("the atom is mostly space", 176, 242, { size: 16 })}`,
    },
    {
      w: 353,
      h: 300,
      color: green,
      title: "Bohr",
      tag: "1913",
      body: `${rect(0, 0, 353, 190, c.tank)}${[34, 58, 82].map((r) => `<circle cx="176" cy="95" r="${r}" fill="none" stroke="#fff" stroke-width="2" opacity="0.6"/>`).join("")}${[
        [176, 61],
        [176, 129],
        [118, 95],
        [234, 95],
        [134, 53],
        [218, 137],
        [176, 13],
      ]
        .map(([x, y]) => electron(x, y))
        .join(
          "",
        )}${ball(176, 95, 15, c.coral, "+")}${t("Electrons in fixed", 176, 220, { size: 16 })}${t("energy levels (shells)", 176, 242, { size: 16 })}`,
    },
  ],
  2,
);

const ray = (d: string, tip: [number, number, number, number], color: string) =>
  `${path(d, { stroke: color, width: 3 })}${arrow(...tip, color, 3)}`;
const nucleus = (x: number, y: number) => ball(x, y, 13, c.coral, "+");
figure("gold-foil", () => [
  {
    w: 353,
    h: 348,
    color: green,
    title: "What they saw",
    body: `${rect(14, 112, 48, 52, c.steel, 8, 3)}${t("Alpha", 38, 188, { size: 14 })}${t("source", 38, 205, { size: 14 })}
${[124, 138, 152].map((y) => ray(`M62 ${y}H322`, [300, y, 328, y], c.coral)).join("")}
${ray("M62 116H236L306 52", [292, 65, 310, 49], red)}${ray("M62 160H236L292 212", [280, 201, 296, 216], red)}
${ray("M62 131H228L150 58", [164, 71, 146, 54], plum)}
${rect(230, 46, 12, 178, c.sun, 3, 3)}${t("Gold foil", 236, 32, { size: 15 })}
${t("Most go straight through", 176, 238, { size: 16, fill: red })}${t("A few bend sharply", 176, 258, { size: 16, fill: red })}${t("Very few bounce back", 176, 278, { size: 16, fill: plum })}`,
  },
  {
    w: 353,
    h: 348,
    color: green,
    title: "Why: inside the foil",
    body: `${[
      [150, 70],
      [150, 170],
      [262, 70],
      [262, 170],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="50" fill="${c.sun}" fill-opacity="0.16" stroke="${c.ink}" stroke-width="2" stroke-dasharray="5 5"/>`,
      )
      .join("")}
${ray("M16 120H326", [310, 120, 338, 120], c.coral)}${ray("M16 52H92Q142 52 190 14", [176, 25, 196, 9], red)}
${ray("M16 170H112Q140 170 112 184L58 214", [74, 205, 50, 218], plum)}
${nucleus(150, 70)}${nucleus(150, 170)}${nucleus(262, 70)}${nucleus(262, 170)}
${t("Each atom is mostly empty space", 176, 246, { size: 16 })}${t("A tiny positive nucleus pushes", 176, 266, { size: 16 })}${t("back the few that come close", 176, 286, { size: 16 })}`,
  },
]);

// ---------- Lesson 2.2 ----------

/** Shell diagram with electrons as balls. `gone` and `extra` mark moved electrons. */
function atomShells(
  cx: number,
  cy: number,
  symbol: string,
  counts: number[],
  o: {
    r0?: number;
    step?: number;
    e?: number;
    core?: number;
    label?: string;
    extraOuter?: number;
    dashed?: boolean;
  } = {},
) {
  const { r0 = 30, step = 18, e = 6, core = 18, extraOuter = 0 } = o;
  return `${counts
    .map((count, level) => {
      const r = r0 + level * step;
      const total = count + (level === counts.length - 1 ? extraOuter : 0);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.45"/>${Array.from(
        { length: total },
        (_, i) => {
          const a = (2 * Math.PI * i) / Math.max(total, 1) - Math.PI / 2;
          const isExtra = i >= count;
          return isExtra
            ? `<circle cx="${n(cx + Math.cos(a) * r)}" cy="${n(cy + Math.sin(a) * r)}" r="${e}" fill="${c.coral}" stroke="${c.ink}" stroke-width="2"/>`
            : `<circle cx="${n(cx + Math.cos(a) * r)}" cy="${n(cy + Math.sin(a) * r)}" r="${e}" fill="${c.sun}" stroke="${c.ink}" stroke-width="2"/>`;
        },
      ).join("")}`;
    })
    .join("")}${ball(cx, cy, core, c.coral, symbol)}`;
}
figure("ion-shells", () => [
  {
    w: 353,
    h: 300,
    color: green,
    title: "Sodium loses one",
    tag: "Na → Na^{+}",
    body: `${atomShells(90, 100, "Na", [2, 8, 1], { r0: 26, step: 17, e: 5, core: 16 })}${arrow(160, 100, 196, 100, c.ink)}${atomShells(266, 100, "Na^{+}", [2, 8], { r0: 26, step: 17, e: 5, core: 19 })}
${t("2, 8, 1", 90, 196, { size: 17 })}${t("2, 8", 266, 196, { size: 17 })}${t("Same as neon", 266, 222, { size: 14, weight: "r", fill: c.muted })}`,
  },
  {
    w: 353,
    h: 300,
    color: green,
    title: "Chlorine gains one",
    tag: "Cl → Cl^{−}",
    body: `${atomShells(90, 100, "Cl", [2, 8, 7], { r0: 26, step: 17, e: 5, core: 16 })}${arrow(160, 100, 196, 100, c.ink)}${atomShells(266, 100, "Cl^{−}", [2, 8, 7], { r0: 26, step: 17, e: 5, core: 19, extraOuter: 1 })}
${t("2, 8, 7", 90, 196, { size: 17 })}${t("2, 8, 8", 266, 196, { size: 17 })}${t("Same as argon", 266, 222, { size: 14, weight: "r", fill: c.muted })}`,
  },
]);

// ---------- Lesson 3.1 ----------

const tile = (x: number, y: number, symbol: string, fill: string, s = 46) =>
  `${rect(x - s / 2, y - s / 2, s, s, fill, 8, 2.5)}${t(symbol, x, y + s * 0.18, { size: s * 0.46, weight: "x" })}`;
figure(
  "periodic-history",
  () => [
    {
      w: 353,
      h: 280,
      color: plum,
      title: "Döbereiner's triads",
      tag: "1829",
      body: `${tile(106, 60, "Li", c.sun)}${tile(176, 60, "Na", c.sun)}${tile(246, 60, "K", c.sun)}${tile(106, 122, "Cl", c.mint)}${tile(176, 122, "Br", c.mint)}${tile(246, 122, "I", c.mint)}${t("Similar elements in threes", 176, 196, { size: 16 })}`,
    },
    {
      w: 353,
      h: 280,
      color: plum,
      title: "Newlands' octaves",
      tag: "1864",
      body: `${["Li", "Be", "B", "C", "N", "O", "F", "Na"].map((s, i) => tile(36 + i * 40, 70, s, i === 0 || i === 7 ? c.sun : c.white, 34)).join("")}${path("M36 100q140 50 280 0", { stroke: plum, width: 3.5, dash: "7 5" })}${t("Every eighth element", 176, 172, { size: 16 })}${t("repeats the first", 176, 194, { size: 16 })}`,
    },
    {
      w: 353,
      h: 280,
      color: plum,
      title: "Mendeleev's gaps",
      tag: "1869",
      body: `${tile(78, 44, "Si", c.white)}${tile(78, 96, "?", c.sun)}${tile(78, 148, "Sn", c.white)}${arrow(108, 96, 134, 96, plum)}${pill("Germanium, found 1886", 240, 96, c.sun, 14, 200)}${t("One column", 78, 192, { size: 13, weight: "r", fill: c.muted })}${t("Left gaps and predicted them", 176, 218, { size: 15 })}`,
    },
    {
      w: 353,
      h: 280,
      color: plum,
      title: "Moseley",
      tag: "1913",
      body: `${["1", "2", "3", "4", "5"].map((z, i) => `${tile(76 + i * 50, 74, z, c.white, 40)}`).join("")}${arrow(56, 118, 296, 118, plum)}${t("Order by atomic number,", 176, 168, { size: 16 })}${t("not by mass", 176, 190, { size: 16 })}`,
    },
  ],
  2,
);

const families = [
  {
    title: "Group 1",
    name: "Alkali metals",
    tiles: [["Li"], ["Na"], ["K"]].map(([s]) => [s, c.sun]),
    example: ["Na", [2, 8, 1]],
    outer: "1 outer electron",
    notes: [
      "Soft metals that react",
      "with water, more",
      "strongly down the group",
    ],
  },
  {
    title: "Group 17",
    name: "Halogens",
    tiles: [
      ["F", "#f2f08a"],
      ["Cl", "#c8e86a"],
      ["Br", "#b8573a"],
      ["I", "#5a4a6e"],
    ],
    example: ["Cl", [2, 8, 7]],
    outer: "7 outer electrons",
    notes: [
      "Coloured non-metals",
      "Gas, gas, liquid, solid",
      "at room temperature",
    ],
  },
  {
    title: "Group 18",
    name: "Noble gases",
    tiles: [["He"], ["Ne"], ["Ar"]].map(([s]) => [s, c.mint]),
    example: ["Ne", [2, 8]],
    outer: "Full outer level",
    notes: ["Very unreactive", "Balloons, signs,", "light bulbs"],
  },
] as const;
figure("families", () =>
  families.map(
    (f): Panel => ({
      w: 230,
      h: 380,
      color: plum,
      title: f.title,
      body: `${t(f.name, 115, 30, { size: 17 })}${f.tiles
        .map(([s, fill], i) =>
          tile(115 + (i - (f.tiles.length - 1) / 2) * 50, 68, s, fill, 42),
        )
        .join("")}
${atomShells(115, 164, f.example[0], [...f.example[1]], { r0: 24, step: 15, e: 5, core: 15 })}
${pill(f.outer, 115, 242, c.sun, 15, 180)}
${f.notes.map((line, i) => t(line, 115, 278 + i * 21, { size: 14, weight: "r", max: 210 })).join("")}`,
    }),
  ),
);

// ---------- Lesson 3.2 ----------

const ions = [
  ["OH^{−}", "Hydroxide", c.mint],
  ["NO_{3}^{−}", "Nitrate", c.mint],
  ["HCO_{3}^{−}", "Hydrogen carbonate", c.mint],
  ["SO_{4}^{2−}", "Sulfate", c.lilac],
  ["CO_{3}^{2−}", "Carbonate", c.lilac],
  ["PO_{4}^{3−}", "Phosphate", c.coral],
  ["NH_{4}^{+}", "Ammonium", c.orange],
] as const;
figure(
  "polyatomic",
  () =>
    ions.map(
      ([formula, name, fill]): Panel => ({
        w: 169,
        h: 150,
        color: plum,
        body: `${rect(0, 0, 169, 92, fill)}${path("M0 92H169")}${t(formula, 84, 60, { size: 30, weight: "x" })}${t(name, 84, 124, { size: 15, max: 150 })}`,
      }),
    ),
  4,
);

figure("swap-drop", () => [
  {
    w: 230,
    h: 280,
    color: plum,
    title: "1. Ions and charges",
    body: `${pill("Al^{3+}", 115, 70, c.orange, 28, 150)}${t("aluminium ion", 115, 112, { size: 14, weight: "r" })}${pill("SO_{4}^{2−}", 115, 160, c.lilac, 28, 150)}${t("sulfate ion", 115, 202, { size: 14, weight: "r" })}`,
  },
  {
    w: 230,
    h: 280,
    color: plum,
    title: "2. Swap the numbers",
    body: `${t("Al", 56, 70, { size: 34, weight: "x" })}${t("3", 88, 50, { size: 22, weight: "x", fill: red })}${t("SO_{4}", 150, 70, { size: 34, weight: "x" })}${t("2", 200, 50, { size: 22, weight: "x", fill: red })}
${arrow(92, 62, 176, 148, red)}${arrow(198, 62, 82, 148, red)}${t("Al_{2}", 62, 190, { size: 30, weight: "x" })}${t("(SO_{4})_{3}", 156, 190, { size: 30, weight: "x" })}`,
  },
  {
    w: 230,
    h: 280,
    color: plum,
    title: "3. Check and write",
    body: `${pill("Al_{2}(SO_{4})_{3}", 115, 70, c.sun, 26, 200)}${t("2 × (+3) = +6", 115, 132, { size: 18 })}${t("3 × (−2) = −6", 115, 160, { size: 18 })}${t("Brackets keep the", 115, 200, { size: 14, weight: "r" })}${t("sulfate group together", 115, 220, { size: 14, weight: "r" })}`,
  },
]);

// ---------- Lesson 4.1 ----------

type Atom = { x: number; symbol: string; fill: string; mark: "dot" | "cross" };
const R = 44;
function mark(x: number, y: number, kind: "dot" | "cross") {
  return kind === "dot"
    ? `<circle cx="${n(x)}" cy="${n(y)}" r="5.5" fill="${c.sun}" stroke="${c.ink}" stroke-width="2"/>`
    : path(`M${n(x - 5)} ${n(y - 5)}l10 10m-10 0l10-10`, { width: 3.2 });
}
/** Overlapping outer-shell circles. `pairs[i]` = shared pairs between atom i and i+1; `lone[i]` = lone pairs on atom i. */
function venn(atoms: Atom[], pairs: number[], lone: number[], cy: number) {
  const circles = atoms
    .map(
      (a) =>
        `<circle cx="${a.x}" cy="${cy}" r="${R}" fill="${a.fill}" fill-opacity="0.28" stroke="${c.ink}" stroke-width="2.5"/>`,
    )
    .join("");
  const shared = pairs
    .map((count, i) => {
      const mx = (atoms[i].x + atoms[i + 1].x) / 2;
      return Array.from({ length: count }, (_, k) => {
        const y = cy + (k - (count - 1) / 2) * 17;
        return (
          mark(mx - 6, y, atoms[i].mark) + mark(mx + 6, y, atoms[i + 1].mark)
        );
      }).join("");
    })
    .join("");
  const lonePairs = atoms
    .map((a, i) => {
      const angles =
        atoms.length === 1
          ? []
          : i === 0
            ? [180, 125, 235]
            : i === atoms.length - 1
              ? [0, 55, -55]
              : [90, -90];
      return angles
        .slice(0, lone[i])
        .map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const px = a.x + Math.cos(rad) * (R - 9);
          const py = cy - Math.sin(rad) * (R - 9);
          const tx = -Math.sin(rad) * 7;
          const ty = -Math.cos(rad) * 7;
          return (
            mark(px + tx, py + ty, a.mark) + mark(px - tx, py - ty, a.mark)
          );
        })
        .join("");
    })
    .join("");
  const symbols = atoms
    .map((a) =>
      t(a.symbol, a.x + (a.symbol.length > 1 ? 0 : 0), cy + 9, {
        size: 26,
        weight: "x",
      }),
    )
    .join("");
  return circles + shared + lonePairs + symbols;
}
const H = (x: number): Atom => ({
  x,
  symbol: "H",
  fill: c.white,
  mark: "cross",
});
figure(
  "covalent-bonds",
  () => [
    {
      w: 353,
      h: 248,
      color: red,
      title: "Hydrogen, H_{2}",
      tag: "Single",
      body: `${venn([H(140), { ...H(212), mark: "dot" }], [1], [0, 0], 88)}${t("1 shared pair", 176, 178, { size: 16 })}`,
    },
    {
      w: 353,
      h: 248,
      color: red,
      title: "Oxygen, O_{2}",
      tag: "Double",
      body: `${venn(
        [
          { x: 140, symbol: "O", fill: c.coral, mark: "dot" },
          { x: 212, symbol: "O", fill: c.coral, mark: "cross" },
        ],
        [2],
        [2, 2],
        88,
      )}${t("2 shared pairs", 176, 178, { size: 16 })}`,
    },
    {
      w: 353,
      h: 248,
      color: red,
      title: "Nitrogen, N_{2}",
      tag: "Triple",
      body: `${venn(
        [
          { x: 140, symbol: "N", fill: c.water, mark: "dot" },
          { x: 212, symbol: "N", fill: c.water, mark: "cross" },
        ],
        [3],
        [1, 1],
        88,
      )}${t("3 shared pairs", 176, 178, { size: 16 })}`,
    },
    {
      w: 353,
      h: 248,
      color: red,
      title: "Carbon dioxide, CO_{2}",
      tag: "2 double",
      body: `${venn(
        [
          { x: 104, symbol: "O", fill: c.coral, mark: "dot" },
          { x: 176, symbol: "C", fill: c.neutron, mark: "cross" },
          { x: 248, symbol: "O", fill: c.coral, mark: "dot" },
        ],
        [2, 2],
        [2, 0, 2],
        88,
      )}${t("O=C=O", 176, 178, { size: 16 })}`,
    },
  ],
  2,
);
figure("ammonia-hcl", () => [
  {
    w: 353,
    h: 292,
    color: red,
    title: "Ammonia, NH_{3}",
    tag: "3 single",
    body: `${venn([H(104), { x: 176, symbol: "N", fill: c.water, mark: "dot" }, H(248)], [1, 1], [0, 0, 0], 80)}
<circle cx="176" cy="152" r="${R}" fill="${c.white}" fill-opacity="0.28" stroke="${c.ink}" stroke-width="2.5"/>${mark(170, 116, "dot")}${mark(182, 116, "cross")}${t("H", 176, 170, { size: 26, weight: "x" })}
${mark(170, 46, "dot")}${mark(182, 46, "dot")}${t("1 lone pair on N", 176, 228, { size: 15 })}`,
  },
  {
    w: 353,
    h: 292,
    color: red,
    title: "Hydrogen chloride, HCl",
    tag: "Single",
    body: `${venn([H(140), { x: 212, symbol: "Cl", fill: c.mint, mark: "dot" }], [1], [0, 3], 100)}${t("Cl ends with 8 outer electrons", 176, 200, { size: 15 })}`,
  },
]);

figure("mgcl2-transfer", () => [
  {
    w: 353,
    h: 290,
    color: red,
    title: "Before",
    tag: "Mg 2, 8, 2",
    body: `${atomShells(176, 100, "Mg", [2, 8, 2], { r0: 24, step: 15, e: 5, core: 15 })}${chloride(52, 100, 26, "Cl")}${chloride(300, 100, 26, "Cl")}
${path("M222 90Q252 56 282 74", { stroke: red, width: 3.5, dash: "6 5" })}${arrow(276, 70, 286, 79, red)}${ball(252, 66, 7, c.sun)}
${path("M130 90Q100 56 70 74", { stroke: red, width: 3.5, dash: "6 5" })}${arrow(76, 70, 66, 79, red)}${ball(100, 66, 7, c.sun)}
${t("One electron to each chlorine", 176, 206, { size: 15 })}`,
  },
  {
    w: 353,
    h: 290,
    color: red,
    title: "After",
    tag: "MgCl_{2}",
    body: `${ball(176, 100, 40, c.orange, "Mg^{2+}")}${chloride(66, 100, 34, "Cl^{−}")}${chloride(286, 100, 34, "Cl^{−}")}
${t("2, 8", 176, 166, { size: 16 })}${t("2, 8, 8", 66, 166, { size: 16 })}${t("2, 8, 8", 286, 166, { size: 16 })}${t("+2 balances 2 × (−1)", 176, 206, { size: 15 })}`,
  },
]);

// ---------- Lesson 4.2 ----------

type Vec = [number, number, number];
/** One carbon, its four neighbours and theirs, turned so the depth reads. */
function diamond() {
  const steps: Vec[] = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
  const atoms: Vec[] = [
    [0, 0, 0],
    ...steps,
    ...steps.flatMap((a, i) =>
      steps.flatMap((b, j): Vec[] =>
        i === j ? [] : [[a[0] - b[0], a[1] - b[1], a[2] - b[2]]],
      ),
    ),
  ];
  const yaw = 0.5;
  const pitch = 0.1;
  const project = ([x, y, z]: Vec): Vec => {
    const u = x * Math.cos(yaw) + z * Math.sin(yaw);
    const w = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [
      n(176 + u * 38),
      n(100 + (y * Math.cos(pitch) + w * Math.sin(pitch)) * 33),
      y * Math.sin(pitch) - w * Math.cos(pitch),
    ];
  };
  const focus = "0,0,0";
  const bonds = atoms.flatMap((p, i) =>
    atoms
      .slice(i + 1)
      .filter((q) => q.reduce((sum, v, k) => sum + (v - p[k]) ** 2, 0) === 3)
      .map((q) => ({
        a: project(p),
        b: project(q),
        hot: p.join() === focus || q.join() === focus,
      })),
  );
  const drawn = [
    ...bonds.map(({ a, b, hot }) => ({
      depth: (a[2] + b[2]) / 2,
      art: path(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, {
        stroke: hot ? red : c.ink,
        width: hot ? 6 : 3,
      }),
    })),
    ...atoms.map((p) => {
      const [x, y, depth] = project(p);
      return {
        depth: depth + 0.01,
        art: ball(x, y, 10, p.join() === focus ? c.coral : c.steel),
      };
    }),
  ];
  return drawn
    .sort((a, b) => a.depth - b.depth)
    .map((item) => item.art)
    .join("");
}

/** A flat sheet of hexagons seen at an angle. */
function sheet(top: number) {
  const s = 19;
  const at = (x: number, y: number) =>
    `${n(x + (44 - y) * 0.45)} ${n(top + y * 0.42)}`;
  const bonds: string[] = [];
  const atoms = new Map<string, string>();
  for (let row = 0; row < 2; row++)
    for (let q = 0; q < 7; q++) {
      const cx = 52 + q * Math.sqrt(3) * s + (row * Math.sqrt(3) * s) / 2;
      const cy = 10 + row * 1.5 * s;
      const corners = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        return at(cx + s * Math.cos(a), cy + s * Math.sin(a));
      });
      bonds.push(`M${corners.join("L")}Z`);
      for (const p of corners)
        atoms.set(
          p
            .split(" ")
            .map((v) => Math.round(Number(v)))
            .join(),
          p,
        );
    }
  return `${path(bonds.join(""), { width: 2.5 })}${[...atoms.values()]
    .map((p) => {
      const [x, y] = p.split(" ").map(Number);
      return `<circle cx="${x}" cy="${y}" r="4.5" fill="${c.steel}" stroke="${c.ink}" stroke-width="1.8"/>`;
    })
    .join("")}`;
}

figure("carbon-lattices", () => [
  {
    w: 353,
    h: 318,
    color: red,
    title: "Diamond",
    tag: "4 bonds each",
    body: `${rect(0, 0, 353, 200, c.mist)}${diamond()}
${t("Rigid 3D network: very hard,", 176, 230, { size: 15 })}${t("very high melting point, no current", 176, 252, { size: 15 })}`,
  },
  {
    w: 353,
    h: 318,
    color: red,
    title: "Graphite",
    tag: "Layers",
    body: `${rect(0, 0, 353, 200, c.mist)}${[132, 74, 16]
      .map(
        (top, i) =>
          `${i ? path(`M96 ${top + 34}v32M176 ${top + 34}v32M256 ${top + 34}v32`, { stroke: blue, width: 2, dash: "4 5" }) : ""}${sheet(top)}`,
      )
      .join("")}
${t("Weakly held layers slide:", 176, 230, { size: 15 })}${t("soft, slippery, conducts", 176, 252, { size: 15 })}`,
  },
]);

void sodium;
