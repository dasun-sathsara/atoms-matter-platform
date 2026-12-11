// Conductivity comparison (lesson 4.2) and the home page salt explorer.
import {
  c,
  chloride,
  figure,
  type Panel,
  path,
  rect,
  sodium,
  t,
  unit,
  water,
  write,
} from "./kit";
import { lattice } from "./unit4";

const red = unit[4];
type State = "solid" | "molten" | "solution";

/** A 230 × 200 circuit: cell, lamp, and the sample under test. */
function circuit(state: State) {
  const lit = state !== "solid";
  const lamp = `${lit ? `<circle cx="140" cy="46" r="36" fill="${c.sun}" opacity="0.35"/>${path("M140 4v-1M174 18l7-7M106 18l-7-7M186 46h9M94 46h-9", { stroke: c.orange, width: 4.5 })}` : ""}<circle cx="140" cy="46" r="21" fill="${lit ? c.sun : c.white}" stroke="${c.ink}" stroke-width="3.5"/>${path("M125 31l30 30M155 31l-30 30", { width: 3 })}`;
  const wires = path("M34 120V46H62M76 46H119M161 46H198V120", { width: 4 });
  const cell =
    path("M62 30v32", { width: 4 }) + path("M76 37v18", { width: 8 });
  const ions = [
    [88, 148, 1],
    [124, 158, 0],
    [100, 176, 0],
    [148, 176, 1],
    [142, 140, 0],
  ];
  const medium =
    state === "solid"
      ? `${rect(54, 108, 122, 76, c.white, 8, 3)}${lattice(5, 3, 76, 126, 19.5, 9)}`
      : `${path(state === "molten" ? "M52 132H178L166 188H64Z" : "M52 126H178V188H52Z", { fill: state === "molten" ? c.orange : c.water, width: 0, stroke: "none" })}
${
  state === "solution"
    ? [
        [80, 180],
        [122, 180],
        [96, 138],
        [170, 180],
      ]
        .map(([x, y], i) => water(x, y, 0.5, i * 70))
        .join("")
    : ""
}
${ions.map(([x, y, plus]) => (plus ? sodium(x, y, 8) : chloride(x, y, 10))).join("")}
${path(state === "molten" ? "M44 108L62 190H168L186 108" : "M50 108V190H180V108", { width: 4 })}`;
  const tip = 136;
  const leads = path(`M34 120H64V${tip}M198 120H166V${tip}`, { width: 4 });
  const electrodes =
    rect(58, 118, 12, 52, c.steel, 4, 2.5) +
    rect(160, 118, 12, 52, c.steel, 4, 2.5);
  return `${medium}${wires}${cell}${lamp}${leads}${electrodes}`;
}

const states = [
  ["solid", "Solid salt", "Ions are held", "in place"],
  ["molten", "Molten salt", "Ions move,", "no water needed"],
  ["solution", "Salt water", "Ions move", "through the water"],
] as const;
figure("conductivity", () =>
  states.map(
    ([state, title, one, two]): Panel => ({
      w: 230,
      h: 322,
      color: red,
      title,
      tag: state === "solid" ? "Off" : "On",
      tagFill: state === "solid" ? c.white : c.sun,
      data: `data-state="${state}" data-bulb="${state === "solid" ? "off" : "on"}"`,
      body: `${rect(0, 0, 230, 206, state === "solid" ? c.mist : "#fff3d1")}${path("M0 206H230")}<g transform="translate(0 6)">${circuit(state)}</g>${t(one, 115, 234, { size: 17 })}${t(two, 115, 255, { size: 17, max: 210 })}`,
    }),
  ),
);

for (const [name, state] of [
  ["solid-salt-circuit", "solid"],
  ["salt-water-circuit", "solution"],
] as const)
  write(
    `/images/${name}.svg`,
    420,
    340,
    () => `<g transform="translate(5 0) scale(1.78)">${circuit(state)}</g>`,
  );

write("/images/salt-slice-panel.svg", 480, 270, () =>
  lattice(8, 4, 44, 40, 56, 24),
);
write("/images/salt-aqueous-panel.svg", 480, 270, () => {
  const waters = [
    [40, 50],
    [150, 36],
    [262, 66],
    [420, 44],
    [70, 148],
    [196, 128],
    [330, 130],
    [446, 150],
    [44, 232],
    [168, 224],
    [286, 232],
    [398, 226],
  ];
  const positive = [
    [100, 90],
    [360, 82],
    [244, 172],
    [122, 190],
  ];
  const negative = [
    [206, 78],
    [304, 40],
    [388, 178],
    [214, 232],
  ];
  const turned = waters.map(([x, y]) => {
    const [ix, iy, sign] = [
      ...positive.map(([a, b]) => [a, b, 1]),
      ...negative.map(([a, b]) => [a, b, -1]),
    ].sort(
      (p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y),
    )[0];
    // water() draws its H atoms below O; point them away from + and toward −.
    const [ux, uy] = [(x - ix) * sign, (y - iy) * sign];
    return water(x, y, 1.05, Math.round((Math.atan2(-ux, uy) * 180) / Math.PI));
  });
  return `${rect(2, 2, 476, 266, c.water, 20, 3.5)}${turned.join("")}
${[
  [100, 90],
  [360, 82],
  [244, 172],
  [122, 190],
]
  .map(([x, y]) => sodium(x, y, 21))
  .join("")}
${[
  [206, 78],
  [304, 40],
  [388, 178],
  [214, 232],
]
  .map(([x, y]) => chloride(x, y, 26))
  .join("")}`;
});
