export const level4 = {
  id: 4,
  name: "Master Workshop",
  windLabel: "Gale Force",
  targetWindSpeed: 30,
  skyTop: "#2f1e1e",
  skyBottom: "#6b3a2e",
  windVector: { x: -0.75, y: 0.1 },
  spawn: { x: 55, y: 410 },
  towers: [
    { x: 190, y: 150, width: 48, height: 326 },
    { x: 460, y: 120, width: 52, height: 356 },
    { x: 735, y: 145, width: 52, height: 331 },
  ],
  benches: [
    { x: 18, y: 424, width: 110, height: 52 },
    { x: 830, y: 424, width: 112, height: 52 },
  ],
  lanes: [{ x: 0, y: 198, width: 960, height: 12 }],
  platforms: [
    { x: 145, y: 375, width: 140, height: 18 },
    { x: 415, y: 305, width: 145, height: 18 },
    { x: 690, y: 255, width: 145, height: 18 },
  ],
  rotors: [
    { x: 214, y: 150, radius: 26, blades: 5, phase: 0.2 },
    { x: 486, y: 120, radius: 34, blades: 6, phase: 0.9 },
    { x: 761, y: 145, radius: 30, blades: 6, phase: 1.6 },
  ],
  anemometers: [
    { id: 1, x: 214, y: 150, level: 2, radius: 24, rotorAngle: 210, optimalAngle: 0 },
    { id: 2, x: 486, y: 120, level: 2, radius: 28, rotorAngle: 165, optimalAngle: 25 },
    { id: 3, x: 761, y: 145, level: 2, radius: 26, rotorAngle: 250, optimalAngle: 340 },
  ],
  hazards: [
    { id: 1, x: 325, y: 336, width: 14, height: 140, duration: 22 },
    { id: 2, x: 615, y: 336, width: 14, height: 140, duration: 19 },
  ],
  collectibles: [],
  goal: null,
};
