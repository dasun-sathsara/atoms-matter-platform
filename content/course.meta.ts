import unit1 from "./units/unit-1-matter/unit.meta";
import unit2 from "./units/unit-2-atoms/unit.meta";
import unit3 from "./units/unit-3-periodic/unit.meta";
import unit4 from "./units/unit-4-bonding/unit.meta";
export const units = [unit1, unit2, unit3, unit4];
export const course = {
  title: "Atoms, Molecules, and Matter",
  group: "IS 4000 Educational Technology · Group 08",
  institution: "University of Moratuwa",
  exclusions: [
    "Grade 10 Unit 7 calculations",
    "Unit 10 §§10.3–10.4",
    "Quantitative periodic trends",
    "Oxide chemistry",
  ],
  outcomes: [
    ["CLO1", "Explain changes in matter using a particle model.", 1],
    ["CLO2", "Classify matter and justify separation methods.", 1],
    [
      "CLO3",
      "Interpret atomic structure, isotopes, and shell configurations.",
      2,
    ],
    ["CLO4", "Use periodic patterns and valency to write formulae.", 3],
    ["CLO5", "Compare ionic and covalent bonding models.", 4],
    ["CLO6", "Relate bonding and mobile ions to observable properties.", 4],
  ] as const,
};
