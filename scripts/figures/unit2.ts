import {
  classroomIsotopes,
  elements,
  shellCounts,
} from "../../src/lib/chemistry/first-twenty";
import {
  ball,
  c,
  figure,
  type Panel,
  pill,
  rect,
  responsive,
  t,
  unit,
} from "./kit";

const green = unit[2];
const frame = (w: number, h: number) =>
  `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="18" fill="none" stroke="${c.ink}" stroke-width="3.5"/>`;
const header = (w: number, h: number, title: string) =>
  `${rect(2, 2, w - 4, h - 4, c.paper, 18)}<path d="M2 52V20Q2 2 20 2H${w - 20}Q${w - 2} 2 ${w - 2} 20V52Z" fill="${green}" stroke="${c.ink}" stroke-width="3"/>${t(title, w / 2, 35, { size: 22, weight: "x", fill: c.white, max: w - 30 })}`;

const kinds = [
  ["Protons", c.coral, "+", "protons"],
  ["Neutrons", c.neutron, "", "neutrons"],
  ["Electrons", c.sun, "−", "electrons"],
] as const;
const magnesium = elements[11];
const [referenceMass, alternateMass] = classroomIsotopes[magnesium.z];

for (const [name, mass, charge] of [
  ["neutral", referenceMass, 0],
  ["isotope", alternateMass, 0],
  ["ion", referenceMass, 2],
] as const) {
  const counts = [magnesium.z, mass - magnesium.z, magnesium.z - charge];
  const title = `Magnesium-${mass} · ${charge ? "ion" : "neutral atom"}`;
  const totals = `Mass number ${mass}  ·  Net charge ${charge ? `+${charge}` : "0"}`;
  const marks = (
    row: number,
    x: number,
    y: number,
    pitch: number,
    r: number,
  ) => {
    const [, fill, sign, particle] = kinds[row];
    const drawn = Array.from({ length: counts[row] }, (_, i) =>
      ball(x + i * pitch, y, r, fill, sign, `data-particle="${particle}"`),
    ).join("");
    const gone =
      row === 2
        ? Array.from(
            { length: charge },
            (_, i) =>
              `<circle cx="${x + (counts[row] + i) * pitch}" cy="${y}" r="${r}" fill="none" stroke="${c.muted}" stroke-width="2" stroke-dasharray="4 3"/>`,
          ).join("")
        : "";
    return drawn + gone;
  };
  responsive(
    `atom-count-${name}`,
    [
      720,
      262,
      () =>
        `${header(720, 262, title)}${kinds
          .map(([label], row) => {
            const y = 90 + 52 * row;
            return `${rect(16, y - 23, 688, 46, c.mist, 14)}${t(label, 30, y + 6, { anchor: "start" })}${marks(row, 150, y, 36, 15)}${pill(String(counts[row]), 668, y, c.white, 19, 52)}`;
          })
          .join(
            "",
          )}${t(totals, 360, 243, { size: 18, weight: "x" })}${frame(720, 262)}`,
    ],
    [
      400,
      346,
      () =>
        `${header(400, 346, title)}${kinds
          .map(([label], row) => {
            const y = 66 + 80 * row;
            return `${rect(12, y, 376, 70, c.mist, 14)}${t(label, 24, y + 23, { anchor: "start" })}${pill(String(counts[row]), 356, y + 18, c.white, 16, 48)}${marks(row, 30, y + 49, 26.5, 11.5)}`;
          })
          .join(
            "",
          )}${t(totals, 200, 325, { size: 17, weight: "x" })}${frame(400, 346)}`,
    ],
  );
}

figure("isotope", () =>
  (
    [
      [12, 6],
      [14, 8],
    ] as const
  ).map(
    ([mass, neutrons]): Panel => ({
      w: 353,
      h: 292,
      color: green,
      title: `Carbon-${mass}`,
      tag: `${neutrons} neutrons`,
      body: `${t(`^{${mass}}`, 38, 54, { size: 36, anchor: "end", weight: "x" })}${t("_{6}", 38, 66, { size: 36, anchor: "end", weight: "x" })}${t("C", 42, 68, { size: 58, anchor: "start", weight: "x" })}
${t(`6 protons + ${neutrons} neutrons`, 220, 56, { size: 17, max: 210 })}
${(
  [
    ["Protons", c.coral, "+", 6],
    ["Neutrons", c.neutron, "", neutrons],
  ] as const
)
  .map(([label, fill, sign, count], row) => {
    const y = 92 + row * 74;
    return `${rect(12, y, 329, 66, c.mist, 14)}${t(label, 24, y + 21, { anchor: "start", size: 15 })}${t(String(count), 328, y + 22, { anchor: "end", size: 19, weight: "x" })}${Array.from({ length: count }, (_, i) => ball(40 + i * 39, y + 44, 15, fill, sign)).join("")}`;
  })
  .join("")}`,
    }),
  ),
);

const levels = ["K", "L", "M", "N"];
for (const { z, symbol, name } of elements.filter(({ z }) =>
  [2, 10, 18, 19, 20].includes(z),
)) {
  const counts = shellCounts(z);
  figure(`shell-step-${symbol.toLowerCase()}`, (): Panel[] => [
    {
      w: 353,
      h: 322,
      color: green,
      title: name,
      tag: counts.join(", "),
      body: `${rect(0, 0, 353, 274, c.tank)}
${counts
  .map((count, level) => {
    const radius = 46 + level * 27;
    const outer = level === counts.length - 1;
    return `<circle cx="176" cy="137" r="${radius}" fill="none" stroke="${outer ? c.sun : "#fff"}" stroke-width="${outer ? 3.5 : 2}" opacity="${outer ? 1 : 0.55}"/>${Array.from(
      { length: count },
      (_, i) => {
        const a = (2 * Math.PI * i) / count - Math.PI * (0.5 + level / 13);
        return ball(
          176 + Math.cos(a) * radius,
          137 + Math.sin(a) * radius,
          9,
          c.sun,
          "",
          `data-shell="${levels[level]}"`,
        );
      },
    ).join("")}`;
  })
  .join("")}
${ball(176, 137, 27, c.coral, symbol)}`,
    },
    {
      w: 353,
      h: 322,
      color: green,
      title: "Electrons per level",
      tag: `${z} total`,
      tagFill: c.white,
      body: `${levels
        .map((level, i) => {
          const y = 14 + i * 62;
          const outer = i === counts.length - 1;
          return `${rect(14, y, 325, 52, outer ? c.sun : c.mist, 14, outer ? 3 : 0)}${t(level, 40, y + 35, { size: 25, weight: "x" })}${outer ? t("outer level", 78, y + 32, { anchor: "start", size: 16 }) : ""}${t(String(counts[i] ?? "–"), 312, y + 36, { size: 28, weight: "x", anchor: "end" })}`;
        })
        .join("")}`,
    },
  ]);
}
