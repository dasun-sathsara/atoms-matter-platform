// Redraws every lesson figure: node --import tsx scripts/generate-figures.ts
import { writeFileSync } from "node:fs";
import { narrow, sizes } from "./figures/kit";
import "./figures/unit1";
import "./figures/unit2";
import "./figures/unit3";
import "./figures/unit4";
import "./figures/circuits";
import "./figures/topics";

const entries = Object.entries(sizes)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([file, [w, h]]) => `  "${file}": [${w}, ${h}],`)
  .join("\n");
writeFileSync(
  "src/lib/figure-sizes.ts",
  `// Written by scripts/generate-figures.ts.
export const figureSizes: Record<string, [number, number]> = {
${entries}
};
/** Figures that also have a stacked \`.sm.svg\` copy for narrow screens. */
export const narrowFigures = new Set([
${narrow
  .sort()
  .map((file) => `  "${file}",`)
  .join("\n")}
]);
`,
);
console.log(`${entries.split("\n").length} figures drawn`);
