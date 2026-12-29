export const level2 = {
  id: 2,
  name: "Split Workshop",
  windLabel: "Shifting Gusts",
  targetWindSpeed: 18,
  timeLimit: 105,
  hint: "Cross High-Friction (amber) & Zero-Friction (teal) zones to balance all 3 split towers.",
  skyTop: "#1b2e2a",
  skyBottom: "#3b5e54",
  windVector: { x: 0.45, y: -0.05 },
  spawn: { x: 55, y: 410 },
  towers: [
    { x: 170, y: 195, width: 46, height: 281 },
    { x: 460, y: 155, width: 48, height: 321 },
    { x: 750, y: 175, width: 48, height: 301 },
  ],
  benches: [
    { x: 20, y: 424, width: 105, height: 52 },
    { x: 830, y: 424, width: 110, height: 52 },
  ],
  lanes: [
    { x: 0, y: 245, width: 310, height: 12 },
    { x: 350, y: 205, width: 260, height: 12 },
    { x: 650, y: 235, width: 310, height: 12 },
  ],
  zones: [
    { x: 220, y: 462, width: 180, height: 14, type: "high", label: "HIGH FRICTION" },
    { x: 510, y: 462, width: 210, height: 14, type: "zero", label: "ZERO FRICTION" },
  ],
  platforms: [
    { x: 125, y: 380, width: 140, height: 18 },
    { x: 385, y: 325, width: 190, height: 18 },
    { x: 675, y: 285, width: 155, height: 18 },
  ],
  rotors: [
    { x: 193, y: 195, radius: 24, blades: 4, phase: 0.2 },
    { x: 484, y: 155, radius: 28, blades: 5, phase: 0.9 },
    { x: 774, y: 175, radius: 26, blades: 6, phase: 1.5 },
  ],
  anemometers: [
    { id: 1, x: 193, y: 195, level: 0, radius: 24, rotorAngle: 170, optimalAngle: 10 },
    { id: 2, x: 484, y: 155, level: 1, radius: 26, rotorAngle: 205, optimalAngle: 30 },
    { id: 3, x: 774, y: 175, level: 1, radius: 25, rotorAngle: 230, optimalAngle: 45 },
  ],
  hazards: [
    { id: 1, x: 325, y: 336, width: 14, height: 140, duration: 24 },
    { id: 2, x: 625, y: 336, width: 14, height: 140, duration: 22 },
  ],
  collectibles: [],
  goal: null,
};
