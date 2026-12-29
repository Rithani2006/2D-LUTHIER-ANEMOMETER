import { GAME_CONFIG } from "./config.js";

export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.menuOverlay = document.getElementById("overlay-menu");
    this.pauseOverlay = document.getElementById("overlay-pause");
    this.gameOverOverlay = document.getElementById("overlay-gameover");
    this.gameOverReason = document.getElementById("gameover-reason");

    this.levelText = document.getElementById("hud-level");
    this.zoneText = document.getElementById("hud-zone");
    this.windText = document.getElementById("hud-wind");
    this.levelPreview = document.getElementById("level-preview");

    this.startBtn = document.getElementById("start-btn");
    this.pauseBtn = document.getElementById("pause-btn");
    this.resumeBtn = document.getElementById("resume-btn");
    this.pauseRestartBtn = document.getElementById("pause-restart-btn");
    this.pauseMenuBtn = document.getElementById("pause-menu-btn");
    this.retryBtn = document.getElementById("retry-btn");
    this.gameOverMenuBtn = document.getElementById("gameover-menu-btn");
  }

  renderLevelPreview(levels) {
    this.levelPreview.innerHTML = "";
    levels.forEach((level) => {
      const pill = document.createElement("div");
      pill.className = "level-pill";
      pill.textContent = `${level.id}. ${level.name}`;
      this.levelPreview.appendChild(pill);
    });
  }

  updateHud(level) {
    this.levelText.textContent = `${level.id} / ${GAME_CONFIG.totalLevels}`;
    this.zoneText.textContent = level.name;
    this.windText.textContent = level.windLabel;
  }

  hideAllOverlays() {
    this.menuOverlay.classList.add("hidden");
    this.pauseOverlay.classList.add("hidden");
    this.gameOverOverlay.classList.add("hidden");
  }

  showMenu() {
    this.hideAllOverlays();
    this.menuOverlay.classList.remove("hidden");
    this.hud.classList.add("hidden");
  }

  showGameplay() {
    this.hideAllOverlays();
    this.hud.classList.remove("hidden");
  }

  showPause() {
    this.hideAllOverlays();
    this.pauseOverlay.classList.remove("hidden");
    this.hud.classList.remove("hidden");
  }

  showGameOver(reason = "The winds grew too fierce.") {
    this.hideAllOverlays();
    this.gameOverReason.textContent = reason;
    this.gameOverOverlay.classList.remove("hidden");
    this.hud.classList.remove("hidden");
  }

  bindActions({ onStart, onPauseToggle, onResume, onRestart, onMenu }) {
    this.startBtn.addEventListener("click", onStart);
    this.pauseBtn.addEventListener("click", onPauseToggle);
    this.resumeBtn.addEventListener("click", onResume);
    this.pauseRestartBtn.addEventListener("click", onRestart);
    this.pauseMenuBtn.addEventListener("click", onMenu);
    this.retryBtn.addEventListener("click", onRestart);
    this.gameOverMenuBtn.addEventListener("click", onMenu);
  }
}
