import { GameEngine } from "./engine.js";
import { LEVELS } from "./levels/index.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const startBtn = document.getElementById("start-btn");
  const preview = document.getElementById("level-preview");

  LEVELS.forEach((level) => {
    const pill = document.createElement("div");
    pill.className = "level-pill";
    pill.textContent = `${level.id}. ${level.name}`;
    preview.appendChild(pill);
  });

  const ui = {
    hud: document.getElementById("hud"),
    overlay: document.getElementById("overlay"),
    level: document.getElementById("hud-level"),
    zone: document.getElementById("hud-zone"),
    wind: document.getElementById("hud-wind"),
  };

  const game = new GameEngine(canvas, ui);
  game.render();

  startBtn.addEventListener("click", () => {
    game.start();
  });
});
