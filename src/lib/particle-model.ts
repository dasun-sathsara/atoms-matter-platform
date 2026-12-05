export const particleCount = 36;
export const markerDiameter = 12;
export const airTemperature = 20;
export const airComparison = {
  image: "/images/syringe-evidence.svg",
  alt: "The same sealed air sample fills the full chamber before pressing and half the chamber after pressing.",
  headers: [
    "Sealed syringe",
    "Occupied volume",
    "Temperature",
    "Marker count",
    "Marker diameter",
  ],
  rows: [100, 50].map((volume) => [
    volume === 100 ? "Before pressing" : "After pressing",
    `${volume}%`,
    `${airTemperature} °C`,
    String(particleCount),
    `${markerDiameter} px`,
  ]),
};
export const phases = {
  solid: { name: "Solid", movement: "Vibrate around fixed positions" },
  liquid: { name: "Liquid", movement: "Move past their neighbours" },
  gas: { name: "Gas", movement: "Move throughout the container" },
};
export function waterPhase(temperature: number) {
  return temperature <= 0 ? "solid" : temperature < 100 ? "liquid" : "gas";
}
