export const particleCount = 36;
export const markerDiameter = 12;
export const airTemperature = 20;
export const phases = {
  solid: { name: "Solid", movement: "Vibrate around fixed positions" },
  liquid: { name: "Liquid", movement: "Move past their neighbours" },
  gas: { name: "Gas", movement: "Move throughout the container" },
};
export function waterPhase(temperature: number) {
  return temperature <= 0 ? "solid" : temperature < 100 ? "liquid" : "gas";
}
