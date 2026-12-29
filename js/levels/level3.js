export const level3 = {
  id: 3,
  name: "Dissonant Workshop",
  windLabel: "Rising Updrafts",
  targetWindSpeed: 24,
  timeLimit: 90,
  hint: "Tune all 3 towers & silence both dissonant string barriers before tension snaps!",
  skyTop: "#272442",
  skyBottom: "#514a7a",
  windVector: { x: -0.35, y: -0.2 },
  spawn: { x: 55, y: 410 },
  towers: [
    { x: 190, y: 165, width: 48, height: 311 },
    { x: 460, y: 135, width: 50, height: 341 },
    { x: 730, y: 155, width: 50, height: 321 },
  ],
  benches: [
    { x: 20, y: 424, width: 105, height: 52 },
    { x: 830, y: 424, width: 110, height: 52 },
  ],
  lanes: [
    { x: 0, y: 215, width: 960, height: 12 },
  ],
  zones: [
    { x: 135, y: 462, width: 185, height: 14, type: "zero", label: "ZERO FRICTION" },
    { x: 380, y: 462, width: 200, height: 14, type: "high", label: "HIGH FRICTION" },
    { x: 640, y: 462, width: 175, height: 14, type: "zero", label: "ZERO FRICTION" },
  ],
  platforms: [
    { x: 145, y: 375, width: 145, height: 18 },
    { x: 410, y: 310, width: 155, height: 18 },
    { x: 675, y: 265, width: 155, height: 18 },
  ],
  rotors: [
    { x: 214, y: 165, radius: 26, blades: 5, phase: 0 },
    { x: 485, y: 135, radius: 32, blades: 6, phase: 0.7 },
    { x: 755, y: 155, radius: 28, blades: 5, phase: 1.4 },
  ],
  anemometers: [
    { id: 1, x: 214, y: 165, level: 1, radius: 24, rotorAngle: 190, optimalAngle: 15 },
    { id: 2, x: 485, y: 135, level: 1, radius: 27, rotorAngle: 235, optimalAngle: 50 },
    { id: 3, x: 755, y: 155, level: 2, radius: 25, rotorAngle: 160, optimalAngle: 350 },
  ],
  hazards: [
    { id: 1, x: 340, y: 336, width: 14, height: 140, duration: 22 },
    { id: 2, x: 605, y: 336, width: 14, height: 140, duration: 19 },
  ],
  collectibles: [],
  goal: null,
};
