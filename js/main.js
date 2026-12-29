import { GameEngine } from "./engine.js";
import { UIManager } from "./ui.js";
import { LEVELS } from "./levels/index.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ui = new UIManager();
  ui.renderLevelPreview(LEVELS);

  const game = new GameEngine(canvas, ui);
  game.startLoop();

  ui.bindActions({
    onStart: () => game.start(),
    onPauseToggle: () => game.togglePause(),
    onResume: () => game.resume(),
    onRestart: () => game.restart(),
    onMenu: () => game.returnToMenu(),
  });
});
