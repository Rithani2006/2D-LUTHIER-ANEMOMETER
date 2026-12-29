import { GameEngine } from "./engine.js";
import { UIManager } from "./ui.js";
import { LEVELS } from "./levels/index.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ui = new UIManager();
  const game = new GameEngine(canvas, ui);

  const refreshLevelCards = () => {
    ui.renderLevelSelection(LEVELS, game.unlockedLevels, (index) => {
      game.start(index);
    });
  };

  game.onProgressChange = refreshLevelCards;
  refreshLevelCards();
  game.startLoop();

  ui.bindActions({
    onStart: () => game.start(0),
    onLevelSelect: () => {
      refreshLevelCards();
      ui.showLevelSelect();
    },
    onInstructions: () => ui.showInstructions(),
    onExit: () => ui.showExit(),
    onBackToMenu: () => ui.showMenu(),
    onMuteToggle: () => game.toggleMute(),
    onPauseToggle: () => game.togglePause(),
    onResume: () => game.resume(),
    onRestart: () => game.restart(),
    onNextLevel: () => game.nextLevel(),
    onMenu: () => game.returnToMenu(),
    onReplayAll: () => game.start(0),
  });
});
