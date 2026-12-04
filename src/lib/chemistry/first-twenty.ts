const entries = [
  ["H", "Hydrogen", 1, 1, 1, "Non-metal"],
  ["He", "Helium", 4, 1, 18, "Non-metal"],
  ["Li", "Lithium", 7, 2, 1, "Metal"],
  ["Be", "Beryllium", 9, 2, 2, "Metal"],
  ["B", "Boron", 11, 2, 13, "Metalloid"],
  ["C", "Carbon", 12, 2, 14, "Non-metal"],
  ["N", "Nitrogen", 14, 2, 15, "Non-metal"],
  ["O", "Oxygen", 16, 2, 16, "Non-metal"],
  ["F", "Fluorine", 19, 2, 17, "Non-metal"],
  ["Ne", "Neon", 20, 2, 18, "Non-metal"],
  ["Na", "Sodium", 23, 3, 1, "Metal"],
  ["Mg", "Magnesium", 24, 3, 2, "Metal"],
  ["Al", "Aluminium", 27, 3, 13, "Metal"],
  ["Si", "Silicon", 28, 3, 14, "Metalloid"],
  ["P", "Phosphorus", 31, 3, 15, "Non-metal"],
  ["S", "Sulfur", 32, 3, 16, "Non-metal"],
  ["Cl", "Chlorine", 35, 3, 17, "Non-metal"],
  ["Ar", "Argon", 40, 3, 18, "Non-metal"],
  ["K", "Potassium", 39, 4, 1, "Metal"],
  ["Ca", "Calcium", 40, 4, 2, "Metal"],
] as const;
export const elements = entries.map(
  ([symbol, name, mass, period, group, kind], index) => ({
    symbol,
    name,
    mass,
    period,
    group,
    kind,
    z: index + 1,
  }),
);
export const mainGroups = [1, 2, 13, 14, 15, 16, 17, 18] as const;
export const romanGroups = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
] as const;
/** Classroom shell shorthand for first-20 neutral atoms and the illustrated ions. */
export function shellCounts(electrons: number) {
  let remaining = electrons;
  return [2, 8, 8, 2]
    .map((limit) => {
      const fill = Math.max(0, Math.min(remaining, limit));
      remaining -= fill;
      return fill;
    })
    .filter(Boolean);
}
export function notation(electrons: number) {
  return shellCounts(electrons).join(", ") || "No electrons";
}
export const classroomIsotopes: Record<number, readonly number[]> = {
  1: [1, 2, 3],
  6: [12, 13, 14],
  8: [16, 17, 18],
  12: [24, 25, 26],
  17: [35, 37],
  18: [36, 38, 40],
  19: [39, 40, 41],
  20: [40, 42, 43, 44, 46, 48],
};
