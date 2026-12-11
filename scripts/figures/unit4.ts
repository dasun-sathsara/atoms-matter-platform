import {
  ball,
  c,
  chloride,
  figure,
  n,
  type Panel,
  path,
  pill,
  rect,
  sodium,
  t,
  unit,
} from "./kit";

const red = unit[4];

export function lattice(
  cols: number,
  rows: number,
  x: number,
  y: number,
  pitch: number,
  r: number,
) {
  const ions = Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const px = x + col * pitch;
    const py = y + row * pitch;
    return (row + col) % 2 === 0
      ? sodium(px, py, r * 0.82)
      : chloride(px, py, r);
  }).join("");
  const bonds = [
    ...Array.from(
      { length: rows },
      (_, row) => `M${x} ${y + row * pitch}h${(cols - 1) * pitch}`,
    ),
    ...Array.from(
      { length: cols },
      (_, col) => `M${x + col * pitch} ${y}v${(rows - 1) * pitch}`,
    ),
  ].join("");
  return path(bonds, { stroke: c.steel, width: 4 }) + ions;
}

figure("lattice", (): Panel[] => [
  {
    w: 353,
    h: 288,
    color: red,
    title: "A slice of the crystal",
    body: `${rect(0, 0, 353, 240, c.mist)}${lattice(6, 4, 49, 43, 51, 21)}`,
  },
  {
    w: 353,
    h: 288,
    color: red,
    title: "Sodium chloride",
    tag: "NaCl",
    body: `${sodium(46, 50, 21)}${t("Na^{+}  sodium ion", 84, 57, { anchor: "start", size: 19 })}
${chloride(46, 106, 25)}${t("Cl^{−}  chloride ion", 84, 113, { anchor: "start", size: 19 })}
${pill("1 : 1", 176, 166, c.sun, 26, 150)}${t("The pattern repeats in depth.", 176, 218, { size: 16, weight: "r" })}`,
  },
]);

const atom = (x: number, y: number, symbol: string, r: number, fill: string) =>
  ball(x, y, r, fill, symbol);
const bond = (x1: number, y1: number, x2: number, y2: number) =>
  path(`M${x1} ${y1}L${x2} ${y2}`, { width: 14 }) +
  path(`M${x1} ${y1}L${x2} ${y2}`, { stroke: c.steel, width: 8 });
figure("molecular-shapes", (): Panel[] => [
  {
    w: 353,
    h: 318,
    color: red,
    title: "Water, H_{2}O",
    tag: "Bent",
    body: `${bond(176, 88, 90, 155)}${bond(176, 88, 262, 155)}
${path("M127 126A62 62 0 0 0 225 126", { stroke: red, width: 4, dash: "7 5" })}
${atom(176, 88, "O", 40, c.coral)}${atom(90, 155, "H", 28, c.white)}${atom(262, 155, "H", 28, c.white)}
${pill("about 104.5°", 176, 232, c.sun, 21, 180)}`,
  },
  {
    w: 353,
    h: 318,
    color: red,
    title: "Methane, CH_{4}",
    tag: "Tetrahedral",
    body: `${bond(176, 108, 82, 50)}${bond(176, 108, 276, 58)}
${path("M126 77A59 59 0 0 1 229 82", { stroke: red, width: 4, dash: "7 5" })}
${path("M176 108L82 178L108 198Z", { fill: c.ink, width: 3 })}
${[0, 1, 2, 3, 4, 5].map((i) => path(`M${190 + i * 13 - (2 + i)} ${118 + i * 9 + (3 + i * 1.5)}L${190 + i * 13 + (2 + i)} ${118 + i * 9 - (3 + i * 1.5)}`, { width: 4 })).join("")}
${atom(176, 108, "C", 38, c.neutron)}${atom(82, 50, "H", 27, c.white)}${atom(276, 58, "H", 27, c.white)}${atom(92, 188, "H", 30, c.white)}${atom(272, 177, "H", 24, c.white)}
${pill("about 109.5°", 176, 242, c.sun, 21, 180)}`,
  },
]);

const central = (x: number, y: number) =>
  `<circle data-electron="central" cx="${x}" cy="${y}" r="6" fill="${c.sun}" stroke="${c.ink}" stroke-width="2"/>`;
const fromHydrogen = (x: number, y: number) =>
  `<g data-electron="hydrogen">${path(`M${x - 5} ${y - 5}l10 10m-10 0l10-10`, { width: 3.5 })}</g>`;
function shared(
  symbol: "O" | "C",
  fill: string,
  centre: [number, number],
  angles: number[],
) {
  const [x, y] = centre;
  const at = (deg: number, d: number): [number, number] => [
    x + Math.cos((deg * Math.PI) / 180) * d,
    y + Math.sin((deg * Math.PI) / 180) * d,
  ];
  const shell = (cx: number, cy: number, r: number, tint: string) =>
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${tint}" fill-opacity="0.28" stroke="${c.ink}" stroke-width="2.5"/>`;
  const hydrogens = angles.map((deg) => at(deg, 64));
  const shells =
    shell(x, y, 50, fill) +
    hydrogens.map(([hx, hy]) => shell(hx, hy, 34, c.white)).join("");
  const pairs = angles.map((deg) => {
    const [mx, my] = at(deg, 40);
    const rad = (deg * Math.PI) / 180;
    const [sx, sy] = [-Math.sin(rad) * 7.5, Math.cos(rad) * 7.5];
    return `<g data-shared-pair="">${central(n(mx + sx), n(my + sy))}${fromHydrogen(n(mx - sx), n(my - sy))}</g>`;
  });
  const lone =
    symbol === "O"
      ? [-125, -55].map((deg) => {
          const [mx, my] = at(deg, 39);
          return `<g data-lone-pair="">${central(n(mx - 7), n(my))}${central(n(mx + 7), n(my))}</g>`;
        })
      : [];
  const names = hydrogens
    .map((_, i) => {
      const [lx, ly] = at(angles[i], 72);
      return t("H", lx, ly + 8, { size: 22, weight: "x" });
    })
    .join("");
  return `${shells}${pairs.join("")}${lone.join("")}${t(symbol, x, y + 10, { size: 30, weight: "x" })}${names}`;
}
const key = (y: number) =>
  `${central(34, y)}${t("from O or C", 48, y + 5, { anchor: "start", size: 14, weight: "r" })}${fromHydrogen(216, y)}${t("from H", 230, y + 5, { anchor: "start", size: 14, weight: "r" })}`;
figure(
  "bond-storyboard",
  (): Panel[] => [
    {
      w: 353,
      h: 300,
      color: red,
      title: "1. Sodium gives one electron",
      body: `${sodium(82, 70, 38, "Na")}${chloride(272, 70, 46, "Cl")}
${path("M120 40q60-34 108 4", { stroke: red, width: 4, dash: "8 7" })}${path("M214 42l15 5l1-16", { stroke: red, width: 4 })}
<circle cx="172" cy="22" r="11" fill="${c.sun}" stroke="${c.ink}" stroke-width="2.5"/>
${t("2, 8, 1", 82, 142, { size: 18 })}${t("2, 8, 7", 272, 142, { size: 18 })}
${rect(14, 164, 325, 66, c.mist, 14)}${t("Na^{+}  2, 8", 92, 205, { size: 21, weight: "x" })}${t("Cl^{−}  2, 8, 8", 252, 205, { size: 21, weight: "x" })}`,
    },
    {
      w: 353,
      h: 300,
      color: red,
      title: "2. Ions pack in a lattice",
      body: `${rect(0, 0, 353, 190, c.mist)}${lattice(5, 3, 64, 38, 56, 24)}
${sodium(48, 220, 13)}${t("Na^{+}", 68, 226, { anchor: "start" })}${chloride(200, 220, 15)}${t("Cl^{−}", 222, 226, { anchor: "start" })}`,
    },
    {
      w: 353,
      h: 300,
      color: red,
      title: "Water shares 2 pairs",
      tag: "H_{2}O",
      body: `${shared("O", c.coral, [176, 86], [35, 145])}${t("2 shared pairs · 2 lone pairs", 176, 208, { size: 17 })}${key(236)}`,
    },
    {
      w: 353,
      h: 300,
      color: red,
      title: "Methane shares 4 pairs",
      tag: "CH_{4}",
      body: `${shared("C", c.neutron, [176, 106], [-90, 90, 180, 0])}${key(236)}`,
    },
  ],
  2,
);
