import { elements, mainGroups } from "../../src/lib/chemistry/first-twenty";
import {
  ball,
  c,
  chloride,
  figure,
  type Panel,
  path,
  pill,
  rect,
  responsive,
  t,
  unit,
} from "./kit";

const plum = unit[3];
const frame = (w: number, h: number) =>
  `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="18" fill="none" stroke="${c.ink}" stroke-width="3.5"/>`;

const kindFill = { Metal: c.sun, Metalloid: c.orange, "Non-metal": c.mint };
function mark(kind: keyof typeof kindFill, x: number, y: number, s: number) {
  if (kind === "Metal") return rect(x - s, y - s, s * 2, s * 2, c.ink);
  if (kind === "Metalloid")
    return path(
      `M${x} ${y - s * 1.4}l${s * 1.4} ${s * 1.4}l${-s * 1.4} ${s * 1.4}l${-s * 1.4} ${-s * 1.4}Z`,
      { fill: c.white, width: 1.8 },
    );
  return `<circle cx="${x}" cy="${y}" r="${s * 1.1}" fill="none" stroke="${c.ink}" stroke-width="1.8"/>`;
}

function table(
  w: number,
  left: number,
  pitch: number,
  tall: number,
  small: boolean,
) {
  const top = 62;
  const size = small ? 20 : 30;
  const height = top + 4 * tall + (small ? 78 : 76);
  const body = () =>
    `${rect(2, 2, w - 4, height - 4, c.paper, 18)}
${t("Group", left - 8, 28, { size: small ? 12 : 15, anchor: "end", fill: c.muted })}${t("Period", left - 8, 50, { size: small ? 12 : 15, anchor: "end", fill: c.muted })}
${mainGroups.map((group, i) => pill(String(group), left + i * pitch + pitch / 2, 32, c.white, small ? 13 : 17, pitch - 8)).join("")}
${[1, 2, 3, 4].map((period) => t(String(period), left - 22, top + (period - 1) * tall + tall / 2 + 10, { size: 20, weight: "x" })).join("")}
${elements
  .map(({ symbol, period, group, z, kind }) => {
    const x = left + mainGroups.indexOf(group) * pitch + 2;
    const y = top + (period - 1) * tall + 2;
    return `<g data-element="${symbol}" data-period="${period}" data-group="${group}" data-atomic-number="${z}">${rect(x, y, pitch - 5, tall - 5, kindFill[kind], 8, 2.5)}${t(String(z), x + 5, y + (small ? 13 : 18), { size: small ? 11 : 15, anchor: "start" })}${mark(kind, x + pitch - (small ? 13 : 20), y + (small ? 9 : 13), small ? 3 : 5)}${t(symbol, x + (pitch - 5) / 2, y + tall - (small ? 13 : 16), { size, weight: "x" })}</g>`;
  })
  .join("")}
${(["Metal", "Metalloid", "Non-metal"] as const)
  .map((kind, i) => {
    const x = small ? 24 + i * 126 : 150 + i * 170;
    const y = top + 4 * tall + 22;
    return `${rect(x, y - 13, 28, 26, kindFill[kind], 6, 2.5)}${mark(kind, x + 14, y, 4)}${t(kind, x + 36, y + 6, { anchor: "start", size: small ? 14 : 17 })}`;
  })
  .join("")}
${t("Small number = atomic number", w / 2, height - 16, { size: 14, weight: "r", fill: c.muted })}${frame(w, height)}`;
  return [w, height, body] as [number, number, () => string];
}
responsive(
  "periodic-first20",
  table(720, 72, 79.5, 62, false),
  table(420, 52, 45, 54, true),
);

const bracket = (x1: number, x2: number, y: number) =>
  path(`M${x1} ${y - 8}v8H${x2}v-8`, { stroke: plum, width: 3.5 });
const ratioArt = (mg: [number, number], cl: [number, number][]) =>
  `${ball(mg[0], mg[1], 50, c.orange, "Mg^{2+}", 'data-ion="Mg²⁺" data-charge="2"')}${cl.map(([x, y]) => chloride(x, y, 44, "Cl^{−}")).join("")}`;
responsive(
  "ratio",
  [
    720,
    250,
    () =>
      `${rect(2, 2, 716, 246, c.paper, 18)}${ratioArt(
        [100, 92],
        [
          [262, 92],
          [364, 92],
        ],
      )}${t("+", 180, 105, { size: 40, weight: "x" })}
${bracket(50, 150, 166)}${bracket(218, 408, 166)}${t("1 magnesium ion", 100, 194, { size: 18 })}${t("2 chloride ions", 313, 194, { size: 18 })}
${rect(452, 24, 244, 202, c.mist, 16, 3)}${t("Net charge", 574, 56, { size: 17, fill: c.muted })}${t("+2 − 1 − 1 = 0", 574, 92, { size: 27, weight: "x" })}
${pill("MgCl_{2}", 574, 144, c.sun, 30, 160)}${t("Ratio 1 : 2", 574, 207, { size: 22, weight: "x" })}${frame(720, 250)}`,
  ],
  [
    400,
    392,
    () =>
      `${rect(2, 2, 396, 388, c.paper, 18)}${ratioArt(
        [76, 78],
        [
          [222, 78],
          [322, 78],
        ],
      )}${t("+", 150, 91, { size: 36, weight: "x" })}
${bracket(30, 122, 150)}${bracket(178, 366, 150)}${t("1 magnesium", 76, 176, { size: 16 })}${t("2 chloride", 272, 176, { size: 16 })}
${rect(24, 196, 352, 176, c.mist, 16, 3)}${t("Net charge", 200, 224, { size: 16, fill: c.muted })}${t("+2 − 1 − 1 = 0", 200, 260, { size: 28, weight: "x" })}
${pill("MgCl_{2}", 200, 308, c.sun, 28, 150)}${t("Ratio 1 : 2", 200, 357, { size: 20, weight: "x" })}${frame(400, 392)}`,
  ],
);

const molecule = (x: number, y: number, s: number) =>
  `<g data-molecule="H2O" transform="translate(${x} ${y}) scale(${s})">${ball(-33, 25, 19, c.white, "H")}${ball(33, 25, 19, c.white, "H")}${ball(0, -6, 28, c.coral, "O")}</g>`;
const formulae = [
  ["H_{2}O", "One water molecule", molecule(115, 90, 1.3)],
  [
    "2H_{2}O",
    "Two water molecules",
    molecule(64, 90, 0.86) + molecule(166, 90, 0.86),
  ],
  [
    "HO_{2}",
    "A different count",
    `${ball(42, 94, 21, c.white, "H")}${t("+", 82, 105, { size: 28, weight: "x" })}${ball(126, 94, 27, c.coral, "O")}${ball(190, 94, 27, c.coral, "O")}`,
  ],
] as const;
const notes = [
  ["2 H and 1 O", "atoms in it"],
  ["The big 2 counts", "whole molecules"],
  ["1 H and 2 O", "not water"],
];
figure("formula-comic", () =>
  formulae.map(
    ([formula, title, art], i): Panel => ({
      w: 230,
      h: 262,
      color: plum,
      title,
      body: `${t(formula, 115, 38, { size: 34, weight: "x" })}<g transform="translate(0 14)">${art}</g>${t(notes[i][0], 115, 180, { size: 17 })}${t(notes[i][1], 115, 200, { size: 15, weight: "r", fill: c.muted })}`,
    }),
  ),
);
