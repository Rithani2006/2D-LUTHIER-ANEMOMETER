import { GAME_CONFIG } from "./config.js";

export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.overlay = document.getElementById("overlay");
    this.levelText = document.getElementById("hud-level");
    this.zoneText = document.getElementById("hud-zone");
    this.windText = document.getElementById("hud-wind");
    this.levelPreview = document.getElementById("level-preview");
    this.startBtn = document.getElementById("start-btn");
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

  showGameplay() {
    this.overlay.classList.add("hidden");
    this.hud.classList.remove("hidden");
  }

  onStart(handler) {
    this.startBtn.addEventListener("click", handler);
  }
}
