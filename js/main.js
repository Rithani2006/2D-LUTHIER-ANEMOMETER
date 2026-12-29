import { GameEngine } from "./engine.js";
import { UIManager } from "./ui.js";
import { LEVELS } from "./levels/index.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ui = new UIManager();
  const game = new GameEngine(canvas, ui);

  ui.renderLevelSelection(LEVELS, (index) => {
    game.start(index);
  });

  game.startLoop();

  ui.bindActions({
    onStart: () => game.start(0),
    onLevelSelect: () => ui.showLevelSelect(),
    onInstructions: () => ui.showInstructions(),
    onExit: () => ui.showExit(),
    onBackToMenu: () => ui.showMenu(),
    onPauseToggle: () => game.togglePause(),
    onResume: () => game.resume(),
    onRestart: () => game.restart(),
    onMenu: () => game.returnToMenu(),
  });
});
