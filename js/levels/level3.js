export const level3 = {
  id: 3,
  name: "Dissonant Workshop",
  windLabel: "Rising Updrafts",
  targetWindSpeed: 24,
  skyTop: "#272442",
  skyBottom: "#514a7a",
  windVector: { x: -0.35, y: -0.2 },
  spawn: { x: 60, y: 410 },
  towers: [
    { x: 200, y: 170, width: 46, height: 306 },
    { x: 460, y: 145, width: 48, height: 331 },
    { x: 720, y: 165, width: 50, height: 311 },
  ],
  benches: [
    { x: 20, y: 424, width: 110, height: 52 },
    { x: 825, y: 424, width: 115, height: 52 },
  ],
  lanes: [{ x: 0, y: 215, width: 960, height: 12 }],
  platforms: [
    { x: 155, y: 380, width: 135, height: 18 },
    { x: 415, y: 315, width: 140, height: 18 },
    { x: 675, y: 265, width: 140, height: 18 },
  ],
  rotors: [
    { x: 223, y: 170, radius: 24, blades: 4, phase: 0 },
    { x: 484, y: 145, radius: 30, blades: 6, phase: 0.7 },
    { x: 745, y: 165, radius: 26, blades: 5, phase: 1.4 },
  ],
  anemometers: [
    { id: 1, x: 223, y: 170, level: 1, radius: 23, rotorAngle: 190, optimalAngle: 15 },
    { id: 2, x: 484, y: 145, level: 1, radius: 26, rotorAngle: 235, optimalAngle: 50 },
    { id: 3, x: 745, y: 165, level: 2, radius: 24, rotorAngle: 160, optimalAngle: 350 },
  ],
  hazards: [
    { id: 1, x: 335, y: 336, width: 14, height: 140, duration: 28 },
    { id: 2, x: 600, y: 336, width: 14, height: 140, duration: 24 },
  ],
  collectibles: [],
  goal: null,
};
