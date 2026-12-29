export const level1 = {
  id: 1,
  name: "Calm Workshop",
  windLabel: "Calm Breeze",
  targetWindSpeed: 12,
  hint: "Walk to each tower, press [E], adjust angle with ← / →, press Enter to confirm.",
  skyTop: "#243542",
  skyBottom: "#415460",
  windVector: { x: 0.15, y: 0 },
  spawn: { x: 55, y: 410 },
  towers: [
    { x: 200, y: 205, width: 46, height: 271 },
    { x: 455, y: 185, width: 46, height: 291 },
    { x: 710, y: 205, width: 46, height: 271 },
  ],
  benches: [
    { x: 24, y: 424, width: 120, height: 52 },
    { x: 810, y: 424, width: 120, height: 52 },
  ],
  lanes: [{ x: 0, y: 245, width: 960, height: 12 }],
  platforms: [
    { x: 155, y: 380, width: 140, height: 18 },
    { x: 410, y: 340, width: 140, height: 18 },
    { x: 665, y: 380, width: 140, height: 18 },
  ],
  rotors: [
    { x: 223, y: 205, radius: 24, blades: 4, phase: 0 },
    { x: 478, y: 185, radius: 28, blades: 4, phase: 0.7 },
    { x: 733, y: 205, radius: 24, blades: 4, phase: 1.4 },
  ],
  anemometers: [
    { id: 1, x: 223, y: 205, level: 0, radius: 24, rotorAngle: 155, optimalAngle: 20 },
    { id: 2, x: 478, y: 185, level: 0, radius: 26, rotorAngle: 185, optimalAngle: 30 },
    { id: 3, x: 733, y: 205, level: 0, radius: 24, rotorAngle: 210, optimalAngle: 10 },
  ],
  hazards: [],
  collectibles: [],
  goal: null,
};
