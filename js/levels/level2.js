export const level2 = {
  id: 2,
  name: "Split Workshop",
  windLabel: "Shifting Gusts",
  targetWindSpeed: 18,
  skyTop: "#1b2e2a",
  skyBottom: "#3b5e54",
  windVector: { x: 0.45, y: -0.05 },
  spawn: { x: 65, y: 410 },
  towers: [
    { x: 180, y: 185, width: 48, height: 291 },
    { x: 730, y: 155, width: 52, height: 321 },
  ],
  benches: [
    { x: 24, y: 424, width: 120, height: 52 },
    { x: 810, y: 424, width: 120, height: 52 },
  ],
  lanes: [
    { x: 0, y: 240, width: 320, height: 12 },
    { x: 640, y: 240, width: 320, height: 12 },
  ],
  platforms: [
    { x: 140, y: 375, width: 140, height: 18 },
    { x: 380, y: 330, width: 200, height: 18 },
    { x: 660, y: 280, width: 150, height: 18 },
  ],
  rotors: [
    { x: 204, y: 185, radius: 26, blades: 4, phase: 0.3 },
    { x: 756, y: 155, radius: 32, blades: 6, phase: 1.1 },
  ],
  anemometers: [
    { id: 1, x: 204, y: 185, level: 0, radius: 24, rotorAngle: 170, optimalAngle: 10 },
    { id: 2, x: 756, y: 155, level: 1, radius: 28, rotorAngle: 220, optimalAngle: 45 },
  ],
  hazards: [
    { id: 1, x: 472, y: 336, width: 14, height: 140, duration: 30 },
  ],
  collectibles: [],
  goal: null,
};
