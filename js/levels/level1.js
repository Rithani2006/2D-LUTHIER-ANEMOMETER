export const level1 = {
  id: 1,
  name: "Workshop Courtyard",
  windLabel: "Gentle Breeze",
  targetWindSpeed: 12,
  skyTop: "#243542",
  skyBottom: "#415460",
  windVector: { x: 0.2, y: 0 },
  spawn: { x: 80, y: 410 },
  towers: [
    { x: 240, y: 170, width: 46, height: 306 },
    { x: 670, y: 140, width: 52, height: 336 },
  ],
  benches: [
    { x: 34, y: 424, width: 140, height: 52 },
    { x: 430, y: 424, width: 165, height: 52 },
    { x: 785, y: 424, width: 135, height: 52 },
  ],
  lanes: [
    { x: 0, y: 235, width: 960, height: 12 },
  ],
  platforms: [
    { x: 190, y: 380, width: 160, height: 18 },
    { x: 410, y: 315, width: 170, height: 18 },
    { x: 635, y: 260, width: 155, height: 18 },
  ],
  rotors: [
    { x: 263, y: 170, radius: 28, blades: 4, phase: 0 },
    { x: 696, y: 140, radius: 34, blades: 6, phase: 0.8 },
    { x: 495, y: 205, radius: 22, blades: 4, phase: 1.5 },
  ],
  anemometers: [
    { id: 1, x: 263, y: 170, level: 0, radius: 24, rotorAngle: 150, optimalAngle: 20 },
    { id: 2, x: 696, y: 140, level: 1, radius: 28, rotorAngle: 195, optimalAngle: 35 },
  ],
  hazards: [
    { id: 1, x: 358, y: 336, width: 14, height: 140, duration: 35 },
  ],
  collectibles: [],
  goal: null,
};
