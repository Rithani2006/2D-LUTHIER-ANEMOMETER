import { GAME_CONFIG } from "./config.js";
import { getLevel } from "./levels/index.js";

export class GameEngine {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.state = "menu";
    this.currentLevelIndex = 0;
    this.currentLevel = getLevel(0);
    this.lastTime = 0;
    this.rafId = null;

    this.keys = new Set();
    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("keydown", (event) => {
      this.keys.add(event.code);
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
  }

  start() {
    this.loadLevel(0);
    this.state = "playing";
    this.ui.overlay.classList.add("hidden");
    this.ui.hud.classList.remove("hidden");
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    this.currentLevel = getLevel(index);
    this.ui.level.textContent = `${this.currentLevel.id} / ${GAME_CONFIG.totalLevels}`;
    this.ui.zone.textContent = this.currentLevel.name;
    this.ui.wind.textContent = this.currentLevel.windLabel;
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  update(_dt) {
    if (this.state !== "playing") return;
  }

  render() {
    const { ctx, canvas } = this;
    const level = this.currentLevel;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, level.skyTop);
    gradient.addColorStop(1, level.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground baseline placeholder
    ctx.fillStyle = "rgba(15, 20, 26, 0.65)";
    ctx.fillRect(0, canvas.height - 64, canvas.width, 64);

    // Minimal placeholder status text
    ctx.fillStyle = "rgba(244, 239, 230, 0.85)";
    ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      `Level ${level.id}: ${level.name}`,
      canvas.width / 2,
      canvas.height / 2 - 10
    );

    ctx.fillStyle = "rgba(110, 198, 202, 0.9)";
    ctx.font = '400 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `Project initialized — ${GAME_CONFIG.totalLevels} playable levels prepared`,
      canvas.width / 2,
      canvas.height / 2 + 20
    );
  }
}
