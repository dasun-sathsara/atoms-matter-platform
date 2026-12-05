import { writeFileSync } from "node:fs";
import {
  classroomIsotopes,
  elements,
  shellCounts,
} from "../src/lib/chemistry/first-twenty";
import { airTemperature, particleCount } from "../src/lib/particle-model";

const paper = "#f7f6f1";
const chalk = "#e6eee8";
const line = "#b2c7bc";
const teal = "#245b50";
const ink = "#1e3932";
const muted = "#496359";

function save(
  name: string,
  height: number,
  title: string,
  description: string,
  contents: string,
) {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title>
  <desc id="desc">${description}</desc>
  <rect width="720" height="${height}" fill="${paper}"/>
  <g font-family="system-ui, sans-serif" fill="${ink}">
    ${contents.trim()}
  </g>
</svg>
`;
  writeFileSync(`public/images/${name}.svg`, image);
}

const magnesium = elements[11];
const [referenceMass, alternateMass] = classroomIsotopes[magnesium.z];
const states = [
  { name: "neutral", mass: referenceMass, charge: 0 },
  { name: "isotope", mass: alternateMass, charge: 0 },
  { name: "ion", mass: referenceMass, charge: 2 },
];

for (const { name, mass, charge } of states) {
  const counts = [magnesium.z, mass - magnesium.z, magnesium.z - charge];
  const net = charge ? `+${charge}` : "0";
  const title = `Magnesium-${mass} · ${charge ? "ion" : "neutral atom"}`;
  const rows = ["Protons", "Neutrons", "Electrons"].map((label, row) => {
    const y = 104 + 33 * row;
    const marks = Array.from({ length: counts[row] }, (_, index) => {
      const x = 184 + 27 * index;
      const particle = label.toLowerCase();
      if (row === 2)
        return `<rect data-particle="${particle}" x="${x - 5.5}" y="${y - 5.5}" width="11" height="11" fill="${teal}"/>`;
      const fill = row === 0 ? teal : paper;
      return `<circle data-particle="${particle}" cx="${x}" cy="${y}" r="6.3" fill="${fill}" stroke="${teal}" stroke-width="2"/>`;
    });
    const removed =
      row === 2 && charge
        ? `<path d="M448 164h12v12h-12zM475 164h12v12h-12z" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="3 2"/>`
        : "";
    return `<rect x="20" y="${y - 15}" width="680" height="30" fill="${row % 2 ? paper : chalk}"/>
    <text x="32" y="${y + 6}" font-size="18" font-weight="550">${label}</text>
    ${marks.join("\n    ")}${removed ? `\n    ${removed}` : ""}
    <text x="670" y="${y + 6}" text-anchor="end" font-family="monospace" font-size="19" font-weight="650">${counts[row]}</text>`;
  });
  save(
    `atom-count-${name}`,
    233,
    title,
    `${counts[0]} protons, ${counts[1]} neutrons, ${counts[2]} electrons. Mass number ${mass}. Net charge ${net}.`,
    `<text x="24" y="46" font-size="27" font-weight="675">${title}</text>
    <path d="M24 58H696" stroke="${line}"/>
    <g font-size="14" font-family="monospace" fill="${muted}">
      <text x="32" y="78">PARTICLE</text>
      <text x="180" y="78">COUNTING MARKS</text>
      <text x="670" y="78" text-anchor="end">TOTAL</text>
    </g>
    ${rows.join("\n    ")}
    <path d="M24 196H696" stroke="${line}"/>
    <g font-size="15" font-weight="650">
      <text x="24" y="218">Mass number ${mass}</text>
      <text x="190" y="218">Net charge ${net}</text>
    </g>
    <text x="696" y="218" font-size="14" fill="${muted}" text-anchor="end">One mark per particle</text>`,
  );
}

const shellNames = ["K", "L", "M", "N"] as const;
const shellRadii = [34, 52, 70, 88];
const center = { x: 145, y: 118 };
const examples = elements.filter(({ z }) => [2, 10, 18, 19, 20].includes(z));
for (const { z, symbol, name } of examples) {
  const counts = shellCounts(z);
  const rings = counts.map((count, level) => {
    const radius = shellRadii[level];
    const shell = shellNames[level];
    const outer = level === counts.length - 1;
    const marks = Array.from({ length: count }, (_, index) => {
      const angle =
        (2 * Math.PI * index) / count - Math.PI * (0.5 + level / 13);
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius;
      return `<circle data-shell="${shell}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="5.4" fill="${teal}" stroke="${chalk}" stroke-width="1.4"/>`;
    });
    return `<circle cx="${center.x}" cy="${center.y}" r="${radius}" fill="none" stroke="${outer ? teal : "#6d8f82"}" stroke-width="${outer ? 1.8 : 1.2}"/>
    ${marks.join("\n    ")}`;
  });
  const rows = shellNames.map((shell, level) => {
    const y = 79 + 29 * level;
    const outer = level === counts.length - 1;
    return `<rect x="306" y="${y}" width="391" height="28" fill="${outer ? chalk : paper}"/>
    <path d="M306 ${y}H697" stroke="${line}"/>
    <text x="320" y="${y + 20}" font-size="16" font-family="monospace" font-weight="700">${shell}</text>
    <text x="395" y="${y + 20}" font-size="15" fill="${muted}">${outer ? "Outer occupied level" : ""}</text>
    <text x="674" y="${y + 20}" text-anchor="end" font-family="monospace" font-size="18" font-weight="650">${counts[level] ?? "–"}</text>`;
  });
  save(
    `shell-step-${symbol.toLowerCase()}`,
    242,
    `Neutral ${name.toLowerCase()} · electron occupancy`,
    `${counts.map((count, level) => `${shellNames[level]}: ${count}`).join(", ")}. ${z} electrons total. The rings model energy levels.`,
    `<rect x="20" y="18" width="249" height="204" fill="${chalk}"/>
    ${rings.join("\n    ")}
    <text x="${center.x}" y="125" text-anchor="middle" font-size="21" font-weight="675">${symbol}</text>
    <text x="308" y="44" font-size="29" font-weight="675">${name}</text>
    <g font-family="monospace" font-size="14" fill="${muted}">
      <text x="320" y="69">LEVEL</text><text x="674" y="69" text-anchor="end">ELECTRONS</text>
    </g>
    ${rows.join("\n    ")}
    <path d="M306 195H697" stroke="${line}"/>
    <text x="309" y="220" font-size="15" fill="${muted}">Rings represent levels</text>
    <text x="674" y="220" text-anchor="end" font-size="15" font-weight="650">${z} total</text>`,
  );
}

type Point = readonly [number, number];

function airMarkers(count: number, left: number, width: number, seed: number) {
  const positions: Point[] = [];
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let trial = 0; trial < 5000 && positions.length < count; trial++) {
    const x = left + 9 + random() * (width - 18);
    const y = 99 + random() * 60;
    if (positions.every(([px, py]) => Math.hypot(x - px, y - py) >= 9.5))
      positions.push([x, y]);
  }
  if (positions.length !== count) throw Error("Syringe markers do not fit");
  return positions.map(
    ([x, y]) =>
      `<circle data-particle="air" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4" fill="${teal}"/>`,
  );
}

const syringeValues = [
  { name: "compression", count: 8 },
  { name: "syringe-evidence", count: particleCount },
];
for (const { name, count } of syringeValues) {
  const barrel = { start: 49, end: 309, top: 88, bottom: 170 };
  const panels = [100, 50].map((volume, index) => {
    const width = ((barrel.end - barrel.start) * volume) / 100;
    const piston = barrel.end - width;
    const label = index ? "After pressing" : "Before pressing";
    return `<g data-volume="${volume}" transform="translate(${index * 360} 0)">
    <text x="23" y="32" font-size="22" font-weight="670">${label}</text>
    <text x="334" y="32" text-anchor="end" font-size="16" font-family="monospace" fill="${teal}">${volume}% VOLUME</text>
    <path d="M23 46H337" stroke="${line}"/>
    <text x="${piston - 5}" y="70" font-size="14" text-anchor="end" fill="${muted}">Piston</text>
    <text x="336" y="70" font-size="14" text-anchor="end" fill="${muted}">Sealed tip</text>
    <path d="M${piston - 3} 75h3v12M326 75v39" stroke="${muted}" fill="none"/>
    <rect data-chamber="air" x="${piston}" y="${barrel.top}" width="${width}" height="${barrel.bottom - barrel.top}" fill="${chalk}"/>
    <path d="M49 88H309V116H326V142H309V170H49" stroke="${ink}" stroke-width="2" fill="none"/>
    <path d="M326 115v28" stroke="${teal}" stroke-width="4"/>
    <path d="M${piston} 88v82M${piston - 1} 129h-25m0-12v24" stroke="${ink}" stroke-width="3" fill="none"/>
    ${airMarkers(count, piston, width, 1009 + index).join("\n    ")}
    <path d="M${piston} 181v5H309v-5" stroke="${teal}" fill="none"/>
    <text x="${piston + width / 2}" y="205" font-size="14" font-weight="600" text-anchor="middle" fill="${teal}">Occupied chamber</text>
    </g>`;
  });
  save(
    name,
    237,
    "Sealed air at full and half volume",
    `Two chambers have ${count} markers of the same size at ${airTemperature} °C. After pressing, the occupied chamber is half as wide.`,
    `${panels.join("\n    ")}
    <path d="M360 20v189" stroke="${line}"/>
    <text x="360" y="225" text-anchor="middle" font-size="14" fill="${muted}">${airTemperature} °C in both readings · ${count} equal-sized markers per chamber</text>`,
  );
}

const solids: Point[] = Array.from({ length: 12 }, (_, index) => [
  70 + (index % 4) * 25,
  72 + Math.floor(index / 4) * 24,
]);
const liquids: Point[] = [
  [62, 90],
  [77, 70],
  [78, 121],
  [88, 98],
  [101, 78],
  [101, 121],
  [113, 101],
  [130, 73],
  [127, 122],
  [140, 99],
  [155, 77],
  [155, 118],
];
const gases: Point[] = [
  [19, 68],
  [29, 110],
  [50, 131],
  [64, 81],
  [85, 107],
  [100, 61],
  [118, 130],
  [137, 89],
  [165, 66],
  [174, 121],
  [192, 91],
  [203, 125],
];
const phasePanels = [
  { title: "Solid", motion: "Vibrate near fixed positions", positions: solids },
  { title: "Liquid", motion: "Move past their neighbours", positions: liquids },
  { title: "Gas", motion: "Move throughout the box", positions: gases },
];
save(
  "particles",
  202,
  "Particle spacing in three states",
  "Each panel shows twelve equal markers. Solid particles have regular spacing. Liquid particles stay close with irregular spacing. Gas particles spread throughout the box.",
  `${phasePanels
    .map(
      (
        { title, motion, positions },
        index,
      ) => `<g data-phase="${title.toLowerCase()}" transform="translate(${17 + 232 * index} 0)">
    <text y="34" font-size="23" font-weight="670">${title}</text>
    <rect y="48" width="222" height="96" fill="${chalk}" stroke="${line}"/>
    ${positions
      .map(
        ([x, y]) =>
          `<circle data-particle="phase" cx="${x}" cy="${y}" r="5.5" fill="${teal}"/>`,
      )
      .join("\n    ")}
    <text y="166" font-size="14" font-weight="550">${motion}</text>
    </g>`,
    )
    .join("\n    ")}
  <text x="17" y="189" font-size="14" fill="${muted}">Snapshots of moving particles · Sizes and distances are schematic</text>`,
);
