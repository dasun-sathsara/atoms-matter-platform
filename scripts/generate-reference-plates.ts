import { elements, mainGroups } from "../src/lib/chemistry/first-twenty";
import { chalk, ink, line, muted, paper, save, teal } from "./plate-svg";

const cream = "#f6e7d2";
const ochre = "#7b5426";
const mono = "monospace";

function groupX(index: number) {
  return 91 + index * 76 + (index >= 2 ? 10 : 0);
}

function elementKind(
  kind: (typeof elements)[number]["kind"],
  x: number,
  y: number,
) {
  switch (kind) {
    case "Metal":
      return `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="${teal}"/>`;
    case "Metalloid":
      return `<path d="M${x} ${y - 5}l5 5-5 5-5-5z" fill="${cream}" stroke="${ochre}" stroke-width="1.6"/>`;
    case "Non-metal":
      return `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="${ink}" stroke-width="1.5"/>`;
  }
}

const groups = mainGroups.map(
  (group, index) =>
    `<text x="${groupX(index) + 35}" y="44" text-anchor="middle" font-family="${mono}" font-size="18" font-weight="650">${group}</text>`,
);
const periods = [1, 2, 3, 4].map(
  (period) =>
    `<text x="39" y="${57 + (period - 1) * 44 + 26}" text-anchor="middle" font-family="${mono}" font-size="18">${period}</text>`,
);
const cells = elements.map(({ symbol, period, group, z, kind }) => {
  const x = groupX(mainGroups.indexOf(group));
  const y = 57 + (period - 1) * 44;
  const fill = kind === "Metal" ? chalk : kind === "Metalloid" ? cream : paper;
  return `<g data-element="${symbol}" data-period="${period}" data-group="${group}" data-atomic-number="${z}">
    <rect x="${x}" y="${y}" width="70" height="40" fill="${fill}" stroke="${line}"/>
    <text x="${x + 8}" y="${y + 16}" font-family="${mono}" font-size="15">${z}</text>
    <text x="${x + 36}" y="${y + 33}" text-anchor="middle" font-size="22" font-weight="690">${symbol}</text>
    ${elementKind(kind, x + 58, y + 12)}
    </g>`;
});
const kinds = (["Metal", "Metalloid", "Non-metal"] as const).map((kind, i) => {
  const x = 323 + i * 121;
  return `${elementKind(kind, x, 247)}
    <text x="${x + 12}" y="252" font-size="16">${kind}</text>`;
});
save(
  "periodic-first20",
  266,
  "First twenty elements in their main-group columns",
  "Elements are grouped by their real period and group. Helium is in period one, group eighteen. Boron and silicon are metalloids.",
  `<text x="92" y="20" font-size="14" font-family="${mono}" fill="${muted}">MAIN GROUP</text>
    <text x="16" y="44" font-size="14" font-family="${mono}" fill="${muted}">PERIOD</text>
    ${groups.join("\n    ")}
    ${periods.join("\n    ")}
    ${cells.join("\n    ")}
    <path d="M14 235H706" stroke="${line}"/>
    <text x="16" y="252" font-size="16" fill="${muted}">Top-left number = atomic number</text>
    ${kinds.join("\n    ")}`,
);

const ratio = [
  { symbol: "Mg²⁺", charge: 2, x: 20, colour: chalk },
  { symbol: "Cl⁻", charge: -1, x: 192, colour: paper },
  { symbol: "Cl⁻", charge: -1, x: 324, colour: paper },
];
save(
  "ratio",
  162,
  "Magnesium chloride: one magnesium ion to two chloride ions",
  "One magnesium ion contributes plus two. Each of two chloride ions contributes minus one. The net charge is zero, giving a one-to-two ratio.",
  `<text x="20" y="37" font-size="24" font-weight="675">Magnesium chloride</text>
    <path d="M20 49H700" stroke="${line}"/>
    ${ratio
      .map(
        ({ symbol, charge, x, colour }) =>
          `<g data-ion="${symbol}" data-charge="${charge}">
    <rect x="${x}" y="62" width="118" height="45" fill="${colour}" stroke="${line}"/>
    <text x="${x + 59}" y="92" text-anchor="middle" font-size="24" font-weight="670">${symbol}</text>
    </g>`,
      )
      .join("\n    ")}
    <text x="164" y="93" text-anchor="middle" font-size="23" fill="${muted}">+</text>
    <path d="M20 114v5H138v-5M192 114v5H442v-5" fill="none" stroke="${teal}"/>
    <text x="79" y="142" text-anchor="middle" font-size="16">1 magnesium ion</text>
    <text x="317" y="142" text-anchor="middle" font-size="16">2 chloride ions</text>
    <rect x="468" y="62" width="232" height="88" fill="${chalk}"/>
    <text x="481" y="85" font-size="15" font-family="${mono}" fill="${muted}">NET CHARGE</text>
    <text x="685" y="85" text-anchor="end" font-size="16" font-weight="650">+2 − 1 − 1 = 0</text>
    <path d="M481 98H687" stroke="${line}"/>
    <text x="481" y="128" font-size="22" font-weight="675">MgCl₂</text>
    <text x="685" y="128" text-anchor="end" font-size="18" font-weight="650">1 : 2</text>`,
);

function ionMark(x: number, y: number, positive: boolean, radius: number) {
  const sign = positive ? "+" : "−";
  return `<g data-ion="${positive ? "Na⁺" : "Cl⁻"}"><circle cx="${x}" cy="${y}" r="${radius}" fill="${positive ? cream : chalk}" stroke="${positive ? ochre : teal}" stroke-width="1.4"/>
    <text x="${x}" y="${y}" dy=".33em" text-anchor="middle" font-size="${radius + 3}" font-weight="700">${sign}</text></g>`;
}

function saltSlice(
  columns: number,
  rows: number,
  x: number,
  y: number,
  pitch: number,
  radius: number,
) {
  return Array.from({ length: rows * columns }, (_, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const positive = (row + col) % 2 === 0;
    return ionMark(
      x + col * pitch,
      y + row * pitch,
      positive,
      positive ? radius - 2 : radius,
    );
  }).join("\n    ");
}

save(
  "lattice",
  172,
  "A slice through the sodium chloride lattice",
  "Rows and columns alternate sodium and chloride ions in a one-to-one count ratio. The order continues in depth.",
  `<rect x="18" y="13" width="313" height="146" fill="#edf0e7"/>
    ${saltSlice(6, 4, 64, 35, 33, 13)}
    <path d="M350 21V151" stroke="${line}"/>
    <text x="373" y="38" font-size="23" font-weight="670">Sodium chloride · NaCl</text>
    ${ionMark(384, 66, true, 11)}
    <text x="406" y="72" font-size="17">Na⁺ sodium ion</text>
    ${ionMark(384, 98, false, 13)}
    <text x="406" y="104" font-size="17">Cl⁻ chloride ion</text>
    <text x="373" y="137" font-size="17" fill="${muted}">1 : 1. The lattice repeats in depth.</text>`,
);

const conduction = [
  { state: "solid", title: "Solid salt", result: "off" },
  { state: "molten", title: "Molten salt", result: "on" },
  { state: "solution", title: "Salt water", result: "on" },
] as const;
const circuits = conduction.map(({ state, title, result }, i) => {
  const lit = result === "on";
  const solid = state === "solid";
  const saltWater = state === "solution";
  const contactY = solid ? 117 : 150;
  const vessel = saltWater ? "M53 105v59h123v-59" : "M55 105l9 59h101l9-59";
  const liquid = saltWater ? "M55 126h119v36H55z" : "M59 126h111l-6 36H65z";
  const medium = solid
    ? `<rect x="60" y="117" width="109" height="48" fill="${chalk}" stroke="${teal}"/>
    ${saltSlice(4, 2, 80, 132, 23, 8)}`
    : `<path d="${vessel}" fill="none" stroke="${ink}" stroke-width="1.7"/>
    <path data-liquid="${state}" d="${liquid}" fill="${saltWater ? "#d9eae4" : cream}"/>
    ${ionMark(96, 139, true, 8)}
    ${ionMark(132, 141, false, 8)}
    ${ionMark(79, 152, false, 8)}
    ${ionMark(151, 152, true, 8)}`;
  return `<g data-state="${state}" data-bulb="${result}" transform="translate(${i * 238} 0)">
    <text x="16" y="30" font-size="20" font-weight="690">${title}</text>
    <text x="218" y="30" text-anchor="end" font-size="16" font-weight="675" fill="${lit ? ochre : muted}">Bulb ${result}</text>
    <path d="M16 40h202" stroke="${line}"/>
    <path d="M32 96V65h26m10 0h52m24 0h58v31" fill="none" stroke="${ink}" stroke-width="1.9"/>
    <path d="M58 56v18m10-14v10" stroke="${ink}" stroke-width="2"/>
    <circle cx="132" cy="65" r="12" fill="${lit ? "#f4cf8d" : paper}" stroke="${lit ? ochre : ink}" stroke-width="1.7"/>
    <path d="m127 60 10 10m0-10-10 10" fill="none" stroke="${ink}" stroke-width="1.5"/>${lit ? `\n    <path d="M132 50v-5m12 9 4-4m0 14h6" fill="none" stroke="${ochre}" stroke-width="1.6"/>` : ""}
    ${medium}
    <path d="M32 96H68V${contactY}M202 96H162V${contactY}" fill="none" stroke="${ink}" stroke-width="2.3"/>
    <path data-electrode-tip="${contactY}" d="M68 ${solid ? 111 : 134}V${contactY}M162 ${solid ? 111 : 134}V${contactY}" stroke="${ink}" stroke-width="5"/>
    <text x="16" y="188" font-size="16" font-weight="620">${solid ? "Electrodes touch solid salt" : saltWater ? "Electrodes in salt solution" : "Electrodes in the melt"}</text>
    <text x="16" y="209" font-size="15" fill="${muted}">${solid ? "Ions stay near fixed positions" : saltWater ? "Ions move through water" : "Ions move without water"}</text>
    </g>`;
});
save(
  "conductivity",
  223,
  "Virtual circuit comparison: solid, molten and dissolved sodium chloride",
  "The electrodes touch the crystal and the bulb stays off. In the melt and in salt solution, the electrodes reach into the liquid and the bulb lights. The melt contains no water.",
  `${circuits.join("\n    ")}
    <path d="M234 17V208M472 17V208" stroke="${line}"/>`,
);

type Point = readonly [number, number];

function electron(x: number, y: number, origin: "central" | "hydrogen") {
  return origin === "central"
    ? `<circle data-electron="central" cx="${x}" cy="${y}" r="3.1" fill="${teal}"/>`
    : `<path data-electron="hydrogen" d="M${x - 3} ${y - 3}l6 6m-6 0 6-6" fill="none" stroke="${ochre}" stroke-width="1.9"/>`;
}

function sharedPairs(element: "O" | "C", center: Point, neighbours: Point[]) {
  const atom = (symbol: string, [x, y]: Point) =>
    `<text x="${x}" y="${y}" dy=".34em" text-anchor="middle" font-size="18" font-weight="670">${symbol}</text>`;
  const [x, y] = center;
  const bonds = neighbours.map(([nx, ny]) => {
    const dx = nx - x;
    const dy = ny - y;
    return `<g data-shared-pair="">
    ${electron(x + dx * 0.39, y + dy * 0.39, "central")}
    ${electron(x + dx * 0.61, y + dy * 0.61, "hydrogen")}
    </g>
    ${atom("H", [nx, ny])}`;
  });
  const lonePairs =
    element === "O"
      ? [-17, 17]
          .map(
            (offset) => `<g data-lone-pair="">
    ${electron(x + offset - 4, y - 18, "central")}
    ${electron(x + offset + 4, y - 18, "central")}
    </g>`,
          )
          .join("\n    ")
      : "";
  return `<g data-central-atom="${element}">
    ${atom(element, center)}
    ${bonds.join("\n    ")}${lonePairs ? `\n    ${lonePairs}` : ""}
    </g>`;
}

save(
  "bond-storyboard",
  290,
  "Transfer in salt and sharing in water and methane",
  "An electron transfers from sodium to chlorine. A repeating lattice alternates sodium and chloride ions. Water has two shared pairs and two lone pairs. Methane has four shared pairs.",
  `<text x="18" y="32" font-size="20" font-weight="670">Neutral atoms → ions</text>
    <text x="384" y="32" font-size="20" font-weight="670">Repeating neighbours</text>
    <path d="M18 42H341M380 42H702M18 119H702M362 14V259M18 263H702" stroke="${line}"/>
    <rect x="168" y="49" width="172" height="61" fill="${chalk}"/>
    <text x="27" y="72" font-family="${mono}" font-size="17">Na   2,8,1</text>
    <text x="27" y="98" font-family="${mono}" font-size="17">Cl   2,8,7</text>
    <text x="182" y="72" font-family="${mono}" font-size="17">Na⁺  2,8</text>
    <text x="182" y="98" font-family="${mono}" font-size="17">Cl⁻  2,8,8</text>
    <text x="145" y="83" text-anchor="middle" font-size="20" fill="${teal}">→</text>
    <text x="310" y="75" text-anchor="middle" font-size="16" fill="${teal}">1 e⁻</text>
    <text x="310" y="95" text-anchor="middle" font-size="13" fill="${muted}">Na → Cl</text>
    ${saltSlice(4, 2, 405, 66, 25, 9)}
    <text x="511" y="72" font-size="16">Na⁺ sodium ion</text>
    <text x="511" y="98" font-size="16">Cl⁻ chloride ion</text>
    <text x="18" y="147" font-size="20" font-weight="670">Water · H₂O</text>
    <text x="384" y="147" font-size="20" font-weight="670">Methane · CH₄</text>
    ${sharedPairs(
      "O",
      [142, 202],
      [
        [91, 242],
        [193, 242],
      ],
    )}
    ${sharedPairs(
      "C",
      [519, 210],
      [
        [519, 165],
        [519, 254],
        [462, 210],
        [576, 210],
      ],
    )}
    <text x="228" y="198" font-size="16" fill="${muted}">2 shared pairs</text>
    <text x="228" y="222" font-size="16" fill="${muted}">2 lone pairs</text>
    <text x="596" y="216" font-size="16" fill="${muted}">4 shared pairs</text>
    ${electron(24, 276, "central")}<text x="36" y="281" font-size="15">Electron from oxygen or carbon</text>
    ${electron(388, 276, "hydrogen")}<text x="401" y="281" font-size="15">Electron from hydrogen</text>`,
);

function waterMolecule(x: number, y: number) {
  return `<g data-molecule="H2O" transform="translate(${x} ${y})">
    <path d="M-19 14 0 0 19 14" fill="none" stroke="${teal}" stroke-width="1.7"/>
    <g text-anchor="middle" font-size="13" font-weight="650">
      <circle cx="0" cy="0" r="12" fill="${chalk}" stroke="${teal}"/><text y="4.5">O</text>
      <circle cx="-19" cy="14" r="8" fill="${paper}" stroke="${teal}"/><text x="-19" y="18.5">H</text>
      <circle cx="19" cy="14" r="8" fill="${paper}" stroke="${teal}"/><text x="19" y="18.5">H</text>
    </g>
    </g>`;
}

save(
  "formula-comic",
  142,
  "Coefficients and subscripts",
  "H two O gives two hydrogen atoms per water molecule. Two H two O gives two identical water molecules. H O two describes a different count of atoms.",
  `<g font-size="25" font-weight="680">
    <text x="17" y="31">H₂O</text>
    <text x="253" y="31">2H₂O</text>
    <text x="489" y="31">HO₂</text>
    </g>
    <g font-size="16" fill="${muted}">
    <text x="17" y="53">One water molecule</text>
    <text x="253" y="53">Two water molecules</text>
    <text x="489" y="53">A different atom count</text>
    </g>
    <path d="M17 62H230m23 0h213m23 0h213M17 115H702" stroke="${line}"/>
    ${waterMolecule(116, 85)}
    ${waterMolecule(310, 85)}
    ${waterMolecule(404, 85)}
    <text x="489" y="98" font-family="${mono}" font-size="20" font-weight="650">1 H + 2 O</text>
    <text x="17" y="134" font-size="15" fill="${muted}">Subscript counts atoms per molecule. Coefficient counts whole molecules.</text>`,
);
