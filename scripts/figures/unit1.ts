import { airTemperature, particleCount } from "../../src/lib/particle-model";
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
  sodium,
  t,
  unit,
  water,
  write,
} from "./kit";

const blue = unit[1];
type Point = [number, number];

function airMarkers(count: number, left: number, width: number, seed: number) {
  const r = count > 10 ? 6 : 10;
  const found: Point[] = [];
  // Few markers: a jittered grid reads as evenly spread; random ones clump.
  if (count <= 10)
    return Array.from({ length: count }, (_, i) =>
      ball(
        left +
          ((Math.floor(i / 2) + 0.5) * width) / (count / 2) +
          ((i % 3) - 1) * 4,
        (i % 2 ? 120 : 78) + (((Math.floor(i / 2) + i) % 3) - 1) * 8,
        r,
        c.coral,
        "",
        'data-particle="air"',
      ),
    );
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 20000 && found.length < count; i++) {
    const x = left + r + 6 + random() * (width - 2 * r - 12);
    const y = 54 + r + random() * (88 - 2 * r);
    if (found.every(([a, b]) => Math.hypot(x - a, y - b) >= 2 * r + 1))
      found.push([x, y]);
  }
  if (found.length !== count) throw Error("Syringe markers do not fit");
  return found.map(([x, y]) =>
    ball(x, y, r, c.coral, "", 'data-particle="air"'),
  );
}

for (const [name, count] of [
  ["compression", 8],
  ["syringe-evidence", particleCount],
] as const) {
  figure(name, () =>
    [100, 50].map((volume, i): Panel => {
      const full = 262;
      const width = (full * volume) / 100;
      const end = 316;
      const piston = end - width;
      return {
        w: 353,
        h: 266,
        color: blue,
        title: i ? "After pressing" : "Before pressing",
        tag: `${volume}%`,
        data: `data-volume="${volume}"`,
        body: `${rect(54, 50, end - 54, 96, c.white)}
${rect(piston, 50, width, 96, c.glass, 0)}
${airMarkers(count, piston, width, 1009 + i).join("")}
${path(`M50 50H${end}V84H${end + 12}V112H${end}V146H50`, { width: 4 })}
${rect(end + 10, 80, 14, 36, c.coral, 5, 3)}
${rect(piston - 34, 92, 34, 12, c.steel, 0, 3)}
${rect(piston - 46, 70, 13, 56, c.steel, 5, 3)}
${rect(piston - 9, 52, 15, 92, c.ink, 4)}
${path(`M${piston} 156v9H${end}v-9`, { stroke: blue, width: 3 })}
${t("space for the air", piston + width / 2, 186, { size: 15, fill: blue, max: width + 40 })}
${t(`${count} particles · ${airTemperature} °C`, 176, 211, { size: 15, weight: "r", fill: c.muted })}`,
      };
    }),
  );
}

const solids: Point[] = Array.from({ length: 12 }, (_, i) => [
  73 + (i % 4) * 29,
  76 + Math.floor(i / 4) * 29,
]);
const liquids: Point[] = [
  [38, 150],
  [67, 149],
  [96, 151],
  [125, 148],
  [154, 150],
  [184, 149],
  [53, 124],
  [83, 121],
  [113, 126],
  [142, 122],
  [172, 123],
  [99, 98],
];
const gases: Point[] = [
  [38, 40],
  [92, 28],
  [165, 38],
  [196, 82],
  [122, 68],
  [54, 90],
  [34, 144],
  [92, 128],
  [150, 112],
  [188, 148],
  [128, 154],
  [74, 58],
];
const states = [
  ["Solid", solids, "Vibrate near fixed", "positions"],
  ["Liquid", liquids, "Close, but slide past", "their neighbours"],
  ["Gas", gases, "Far apart, moving", "throughout the box"],
] as const;
figure("particles", () =>
  states.map(
    ([title, points, one, two], i): Panel => ({
      w: 230,
      h: 304,
      color: blue,
      title,
      data: `data-phase="${title.toLowerCase()}"`,
      body: `${rect(0, 0, 230, 186, c.tank)}${path("M0 186H230")}
${points
  .map(([x, y], k) => {
    const motion =
      i === 0
        ? path(`M${x - 17} ${y - 5}q-3 5 0 10M${x + 17} ${y - 5}q3 5 0 10`, {
            stroke: "#fff",
            width: 1.5,
          })
        : i === 2
          ? path(
              `M${x - 22 * Math.cos(k * 2)} ${y - 22 * Math.sin(k * 2)}l${n(9 * Math.cos(k * 2))} ${n(9 * Math.sin(k * 2))}`,
              { stroke: "#fff", width: 2.5 },
            )
          : "";
    return (
      motion + ball(x, y, i ? 13 : 12.5, c.water, "", 'data-particle="phase"')
    );
  })
  .join("")}
${t(one, 115, 215, { size: 16, max: 210 })}${t(two, 115, 237, { size: 16, max: 210 })}`,
    }),
  ),
);

const tank = (body: string) =>
  `${rect(14, 14, 202, 148, c.glass, 14, 3)}${body}`;
const grid: Point[] = [
  [57, 55],
  [115, 55],
  [173, 55],
  [57, 120],
  [115, 120],
  [173, 120],
];
figure("mixture", () => [
  {
    w: 230,
    h: 262,
    color: blue,
    title: "Copper",
    body: `${tank(grid.map(([x, y]) => ball(x, y, 25, c.copper, "Cu")).join(""))}${t("One kind of atom", 115, 194)}`,
  },
  {
    w: 230,
    h: 262,
    color: blue,
    title: "Pure water",
    body: `${tank(grid.map(([x, y], i) => water(x, y, 1.05, [0, 25, -20, -30, 10, 30][i])).join(""))}${t("One kind of molecule", 115, 194, { max: 210 })}`,
  },
  {
    w: 230,
    h: 262,
    color: blue,
    title: "Salt water",
    body: `${tank(
      grid
        .map(([x, y], i) =>
          i === 1
            ? sodium(x, y, 19, "Na^{+}")
            : i === 3
              ? chloride(x, y, 25, "Cl^{−}")
              : water(x, y, 1.05, [20, 0, -25, 0, 15, -15][i]),
        )
        .join(""),
    )}${t("Water and separate ions", 115, 194, { max: 210 })}`,
  },
]);

// Glassware drawn around (cx, base line).
function beaker(
  cx: number,
  base: number,
  w: number,
  h: number,
  level: number,
  liquid = c.water,
  inside = "",
) {
  const x = cx - w / 2;
  return `${rect(x, base - h, w, h, c.white, 8)}
${level ? path(`M${x} ${base - level}H${x + w}V${base - 8}q0 8 -8 8H${x + 8}q-8 0 -8-8Z`, { fill: liquid, width: 2 }) : ""}${inside}
${path(`M${x - 7} ${base - h - 4}q7 0 7 7V${base - 8}q0 8 8 8H${x + w - 8}q8 0 8-8V${base - h - 4}`, { width: 3.5 })}
${path(`M${x + 9} ${base - h + 12}v${n(h * 0.4)}`, { stroke: "#fff", width: 5 })}`;
}

const wire = (cx: number, cy: number, s = 1) =>
  [0, 9, 18, 27]
    .map(
      (d) =>
        `<ellipse cx="${cx}" cy="${cy - d * s * 0.5}" rx="${n((48 - d * 0.4) * s)}" ry="${n(17 * s)}" fill="none" stroke="${c.ink}" stroke-width="${n(11 * s)}"/><ellipse cx="${cx}" cy="${cy - d * s * 0.5}" rx="${n((48 - d * 0.4) * s)}" ry="${n(17 * s)}" fill="none" stroke="${c.copper}" stroke-width="${n(6 * s)}"/>`,
    )
    .join("");

const specks = (cx: number, base: number) =>
  Array.from(
    { length: 26 },
    (_, i) =>
      `<circle cx="${n(cx - 40 + ((i * i * 31 + i * 17) % 83))}" cy="${n(base - 12 - ((i * i * 13 + i * 41) % 60))}" r="${i % 3 ? 2.5 : 4}" fill="${c.ink}" opacity="0.55"/>`,
  ).join("");

const samples = [
  ["Salt water", beaker(84, 150, 100, 116, 78)],
  [
    "Muddy water",
    beaker(
      84,
      150,
      100,
      116,
      78,
      "#d9a86c",
      `${specks(84, 150)}${path("M38 134q22-12 46 0t46 0v8q0 6-8 6H46q-8 0-8-6Z", { fill: c.mud, width: 2 })}`,
    ),
  ],
  ["Copper wire", wire(84, 128, 1.15)],
  ["Distilled water", beaker(84, 150, 100, 116, 78)],
] as const;
figure("samples", () =>
  samples.map(
    ([title, art]): Panel => ({
      w: 169,
      h: 214,
      color: blue,
      body: `${rect(0, 0, 169, 168, c.mist)}${art}${path("M0 168H169")}${t(title, 84, 196, { size: 17, weight: "x", max: 150 })}`,
    }),
  ),
);

// Single scenes for the separation steps and observations.
const stage = "/images/lesson-concepts";
const scene = (name: string, w: number, h: number, body: () => string) =>
  write(
    `${stage}/${name}.svg`,
    w,
    h,
    () =>
      `${rect(2, 2, w - 4, h - 4, c.mist, 22)}${body()}<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="22" fill="none" stroke="${c.ink}" stroke-width="3.5"/>`,
  );
const leader = (d: string) => path(d, { width: 2.5 });

scene(
  "filtration",
  560,
  496,
  () =>
    `<g transform="translate(-36 0)">${rect(70, 448, 170, 20, c.steel, 8, 3)}${rect(104, 52, 14, 398, c.steel, 6, 3)}
${path("M116 190H284", { width: 13 })}${path("M116 190H284", { stroke: c.steel, width: 7 })}
${path("M214 96H426L336 220V292H304V220Z", { fill: c.glass, width: 4 })}
${path("M232 100H408L320 214Z", { fill: "#fff3d6" })}
${path("M262 140q58-18 116 0L320 214Z", { fill: c.orange })}
${[
  [296, 150],
  [322, 146],
  [346, 152],
  [310, 168],
  [334, 170],
  [320, 188],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c.mud}"/>`)
  .join("")}
${path("M320 306q12 17 0 24q-12-7 0-24Z", { fill: c.water })}
${path("M296 350h48v30l56 74q8 14-10 14H250q-18 0-10-14l56-74Z", { fill: c.white, width: 4 })}
${path("M262 428H378l18 26q6 11-8 11H252q-14 0-8-11Z", { fill: c.water, width: 2.5 })}
${leader("M378 150H428")}${t("Sand stays", 436, 148, { anchor: "start", size: 22, weight: "x" })}${t("on the paper", 436, 174, { anchor: "start", size: 18, weight: "r" })}
${leader("M386 440H428")}${t("Filtrate", 436, 438, { anchor: "start", size: 22, weight: "x" })}${t("salt water", 436, 464, { anchor: "start", size: 18, weight: "r" })}</g>`,
);

const flame = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path("M0 0q-26-14-20-34q4-12 12-20q0 14 8 16q-6-26 8-42q2 18 16 32q14 16 8 30q-6 18-32 18Z", { fill: c.orange, width: 3 })}${path("M0-4q-14-6-10-18q3-7 8-12q0 10 8 14q8 12-6 16Z", { fill: c.sun, width: 0, stroke: "none" })}</g>`;
/** A burner under (x, top). The flame shows only while heating. */
const burner = (x: number, top: number, lit: boolean) =>
  lit &&
  `${flame(x, top + 46, 0.8)}${rect(x - 12, top + 44, 24, 30, c.steel, 4, 3)}${rect(x - 44, top + 72, 88, 14, c.steel, 6, 3)}`;

function dish(level: number, extra = "") {
  const water =
    level === 2
      ? `<ellipse cx="256" cy="228" rx="148" ry="31" fill="${c.water}" stroke="${c.ink}" stroke-width="2.5"/>`
      : level === 1
        ? `<ellipse cx="256" cy="242" rx="98" ry="18" fill="${c.water}" stroke="${c.ink}" stroke-width="2.5"/>`
        : "";
  return `${path("M76 220q0 128 180 128t180-128Z", { fill: c.white, width: 4.5 })}
<ellipse cx="256" cy="220" rx="180" ry="46" fill="${c.paper}" stroke="${c.ink}" stroke-width="4.5"/>
${water}${extra}`;
}
const crystal = (x: number, y: number, s: number) =>
  path(
    `M${x} ${y - s}l${s} ${s * 0.5}v${s}l${-s} ${s * 0.5}l${-s} ${-s * 0.5}v${-s}Z`,
    { fill: c.white, width: 2.5 },
  ) +
  path(
    `M${x - s} ${y - s * 0.5}l${s} ${s * 0.5}l${s} ${-s * 0.5}M${x} ${y}v${s}`,
    { width: 2 },
  );
const heading = (title: string, w: number) =>
  pill(title, w / 2, 48, c.sun, 21, 340);

scene(
  "evaporation-before",
  512,
  460,
  () => `${heading("Salt solution", 512)}${dish(2)}`,
);
scene(
  "evaporation-during",
  512,
  460,
  () =>
    `${heading("Heat: water leaves as vapour", 512)}${dish(1)}${burner(256, 348, true) || ""}
${[190, 256, 322].map((x) => arrow(x, 196, x, 106, unit[1], 5)).join("")}`,
);
scene(
  "evaporation-after",
  512,
  460,
  () =>
    `${heading("Solid salt remains", 512)}${dish(
      0,
      [
        [196, 232],
        [242, 244],
        [300, 230],
        [336, 248],
        [266, 218],
        [214, 258],
        [292, 262],
      ]
        .map(([x, y]) => crystal(x, y, 13))
        .join(""),
    )}`,
);

function still(step: "before" | "during" | "after") {
  const tube = "M142 128L366 214";
  const stub = (d: string) =>
    `${path(d, { width: 14 })}${path(d, { stroke: c.glass, width: 8 })}`;
  return `${burner(142, 366, step === "during") || ""}${path("M124 70h36v150a76 76 0 1 1-36 0Z", { fill: c.white, width: 4 })}
${path(`M${step === "after" ? "84 332h116q-20 36-58 36t-58-36" : "68 292h148q0 76-74 76t-74-76"}Z`, { fill: c.water, width: 2.5 })}
${rect(120, 60, 44, 20, unit[2], 5, 3)}
${path("M142 26V122", { width: 11 })}${path("M142 26V122", { stroke: c.white, width: 5 })}${path("M142 70V122", { stroke: c.coral, width: 4 })}<circle cx="142" cy="126" r="8" fill="${c.coral}" stroke="${c.ink}" stroke-width="2.5"/>
${stub("M210 154l11-30")}${stub("M318 196l-11 30")}
${path(tube, { width: 40 })}${path(tube, { stroke: c.glass, width: 33 })}
${path("M142 128L366 214L388 236v52", { width: 14 })}${path("M142 128L366 214L388 236v52", { stroke: c.white, width: 7 })}
${beaker(390, 384, 104, 110, step === "after" ? 56 : 0)}
${
  step === "during"
    ? `${[
        [112, 326, 8],
        [146, 340, 6],
        [172, 316, 9],
        [134, 300, 5],
      ]
        .map(
          ([x, y, r]) =>
            `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c.ink}" stroke-width="2"/>`,
        )
        .join("")}
${arrow(142, 270, 142, 156, unit[1], 4)}${arrow(160, 135, 214, 156, unit[1], 4)}
${[
  [250, 169],
  [292, 185],
  [334, 201],
  [388, 262],
]
  .map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="6" fill="${c.water}" stroke="${c.ink}" stroke-width="2"/>`,
  )
  .join("")}`
    : step === "after"
      ? `<circle cx="388" cy="300" r="6" fill="${c.water}" stroke="${c.ink}" stroke-width="2"/>`
      : ""
}`;
}
const stillLabels = (flask: string, receiver: string) =>
  `${t(flask, 142, 482, { size: 20 })}${t(receiver, 390, 482, { size: 20 })}`;
scene(
  "distillation-before",
  512,
  504,
  () => `${still("before")}${stillLabels("Salt solution", "Empty receiver")}`,
);
scene(
  "distillation-during",
  512,
  504,
  () =>
    `${still("during")}${t("Thermometer", 160, 40, { size: 17, anchor: "start" })}${t("Water out", 232, 114, { size: 17, anchor: "start", fill: unit[1] })}${arrow(226, 140, 232, 122, unit[1], 3)}${t("Condenser", 322, 158, { size: 20, anchor: "start" })}${t("Cold water in", 300, 258, { size: 17, fill: unit[1] })}${arrow(298, 238, 305, 220, unit[1], 3)}${stillLabels("Heat: water boils", "Pure water drips")}`,
);
scene(
  "distillation-after",
  512,
  504,
  () => `${still("after")}${stillLabels("Salt stays here", "Water collects")}`,
);

const plate = (cx: number, cy: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="220" ry="66" fill="${c.white}" stroke="${c.ink}" stroke-width="4.5"/><ellipse cx="${cx}" cy="${cy - 5}" rx="172" ry="44" fill="${c.paper}" stroke="${c.ink}" stroke-width="2.5"/>`;

scene(
  "melting-ice",
  570,
  350,
  () =>
    `${plate(285, 258)}
${path("M158 262q10-30 70-26q60-20 120 0q66-2 66 28q-8 30-128 28t-128-30Z", { fill: c.water })}
${path("M214 128l84-30l70 34v96l-82 36l-72-38Z", { fill: "#c9f0ff", width: 4 })}
${path("M214 128l72 32l82-28M286 160v104", { width: 3 })}
${path("M232 150v52M250 118l42-15", { stroke: "#fff", width: 8 })}
${path("M390 214q12 17 0 25q-12-8 0-25ZM182 218q9 13 0 19q-9-6 0-19Z", { fill: c.water, width: 2.5 })}`,
);

scene(
  "boiling-water",
  570,
  440,
  () =>
    `${burner(286, 343, true) || ""}${path("M394 160q100-6 76 76q-12 38-74 44", { width: 24 })}${path("M394 160q100-6 76 76q-12 38-74 44", { stroke: c.steel, width: 15 })}
${path("M188 244L96 132l34-14l76 72Z", { fill: c.white, width: 4 })}
${path("M180 150q-40 60-22 130q12 52 60 58h136q48-6 60-58q18-70-22-130Z", { fill: c.white, width: 4.5 })}
${path("M162 236q30-14 60 0t60 0t60 0t66 0q6 24-6 50q-12 46-48 48H218q-36-2-48-48q-10-26-8-50Z", { fill: c.water, width: 2.5 })}
${[
  [210, 300, 14],
  [252, 270, 9],
  [284, 308, 17],
  [330, 284, 11],
  [362, 312, 8],
  [232, 248, 7],
  [312, 250, 8],
  [192, 268, 6],
]
  .map(
    ([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c.ink}" stroke-width="2.5"/>`,
  )
  .join("")}
${rect(196, 128, 180, 26, c.steel, 12, 4)}${ball(286, 112, 18, c.coral)}
${path("M100 112q-26-16-6-36t-4-44M130 104q-18-18 2-36t-2-40M76 128q-30-10-22-34t-18-34", { stroke: c.white, width: 15 })}${path("M100 112q-26-16-6-36t-4-44M130 104q-18-18 2-36t-2-40M76 128q-30-10-22-34t-18-34", { stroke: c.steel, width: 4 })}`,
);

scene(
  "capped-syringe",
  570,
  304,
  () =>
    `${rect(104, 102, 306, 100, c.white, 12, 4.5)}${rect(108, 106, 150, 92, c.glass, 8)}
${rect(76, 130, 28, 44, c.steel, 4, 4)}${rect(36, 120, 46, 64, c.coral, 10, 4)}
${path("M48 132v40M62 132v40", { width: 3 })}
${rect(284, 136, 224, 32, c.steel, 6, 4)}${rect(258, 106, 28, 92, c.ink, 6)}
${rect(404, 82, 18, 140, c.white, 7, 4)}${rect(504, 92, 22, 120, c.steel, 9, 4)}
${[130, 160, 190, 220].map((x) => path(`M${x} 108v18`, { width: 3 })).join("")}
${path("M122 188h118", { stroke: "#fff", width: 7 })}`,
);

scene(
  "dry-salt",
  576,
  498,
  () =>
    `${path("M58 300q10 132 230 132t230-132Z", { fill: c.white, width: 4.5 })}
<ellipse cx="288" cy="300" rx="230" ry="88" fill="${c.paper}" stroke="${c.ink}" stroke-width="4.5"/>
${[
  [238, 262],
  [296, 250],
  [350, 266],
  [196, 292],
  [262, 292],
  [322, 286],
  [384, 296],
  [228, 322],
  [294, 320],
  [356, 324],
  [262, 232],
  [318, 222],
  [164, 316],
  [412, 320],
  [292, 356],
  [232, 354],
  [352, 354],
]
  .sort((a, b) => a[1] - b[1])
  .map(([x, y]) => crystal(x, y, 22))
  .join("")}`,
);

// 4 × 3 sprite for the sorting game. Cell order follows the card list.
write("/images/sorting-samples.svg", 800, 600, () => {
  const flask = (inside: string) =>
    `${path("M82 34h36v46a54 54 0 1 1-36 0Z", { fill: c.glass, width: 4 })}${inside}${rect(78, 24, 44, 16, c.coral, 5, 3)}`;
  const heap = (fill: string, y = 150) =>
    path(`M44 ${y}q56-84 112 0Z`, { fill, width: 3.5 });
  const dishUnder = `<ellipse cx="100" cy="148" rx="76" ry="24" fill="${c.white}" stroke="${c.ink}" stroke-width="3.5"/>`;
  const grains = (fill: string, other: string) =>
    Array.from(
      { length: 34 },
      (_, i) =>
        `<circle cx="${52 + ((i * 37) % 98)}" cy="${136 + ((i * 11) % 24)}" r="6" fill="${i % 2 ? fill : other}" stroke="${c.ink}" stroke-width="1.5"/>`,
    ).join("");
  const cubes = [
    [70, 128],
    [100, 112],
    [128, 130],
    [92, 144],
    [118, 152],
  ]
    .map(([x, y]) => crystal(x, y, 16))
    .join("");
  const b = (level: number, liquid = c.water, inside = "") =>
    beaker(100, 168, 100, 120, level, liquid, inside);
  const cells = [
    wire(100, 132, 1.25),
    flask(""),
    b(80),
    `${rect(76, 50, 48, 122, c.glass, 20, 4)}${rect(82, 30, 36, 28, c.mud, 5, 3)}`,
    `${beaker(84, 168, 94, 116, 78)}${heap(c.white, 174).replace("M44", "M118").replace("q56-84 112 0Z", "q30-46 60 0Z")}`,
    flask(""),
    b(
      80,
      c.water,
      path("M52 148q24-16 48 0t48 0v12q0 8-8 8H60q-8 0-8-8Z", {
        fill: c.orange,
        width: 2,
      }),
    ),
    `${dishUnder}${grains(c.steel, c.sun)}`,
    path("M44 160l12-62l34-26l30 18l32-14l8 54l-24 38l-38-8l-30 14Z", {
      fill: "#cfd3ee",
      width: 4,
    }) + path("M56 98l36 22l28-30M90 120l-4 40M120 90l16 78", { width: 2.5 }),
    `${dishUnder}${cubes}`,
    `${b(80)}${crystal(176, 150, 14)}`,
    b(
      80,
      "#d9a86c",
      `${specks(100, 168)}${path("M52 150q24-12 48 0t48 0v10q0 8-8 8H60q-8 0-8-8Z", { fill: c.mud, width: 2 })}`,
    ),
  ];
  return `${rect(0, 0, 800, 600, c.mist)}${cells.map((art, i) => `<g transform="translate(${(i % 4) * 200} ${Math.floor(i / 4) * 200})">${art}</g>`).join("")}`;
});
