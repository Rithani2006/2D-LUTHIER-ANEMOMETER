import { GAME_CONFIG } from "./config.js";
import { getLevel } from "./levels/index.js";
import { Player } from "./player.js";
import { resolvePlatformCollisions } from "./collision.js";

export class GameEngine {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.state = "menu";
    this.currentLevelIndex = 0;
    this.currentLevel = getLevel(0);
    this.player = new Player(this.currentLevel.spawn);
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
    this.ui.showGameplay();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    this.currentLevel = getLevel(index);
    this.player.reset(this.currentLevel.spawn);
    this.ui.updateHud(this.currentLevel);
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  update(dt) {
    if (this.state !== "playing") return;

    this.player.update(dt, this.keys, this.currentLevel.windVector);
    resolvePlatformCollisions(
      this.player,
      this.currentLevel.platforms,
      this.canvas.width,
      this.canvas.height - 64
    );
  }

  render() {
    const { ctx, canvas } = this;
    const level = this.currentLevel;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, level.skyTop);
    gradient.addColorStop(1, level.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground baseline
    ctx.fillStyle = "rgba(15, 20, 26, 0.65)";
    ctx.fillRect(0, canvas.height - 64, canvas.width, 64);

    // Level label watermark
    ctx.fillStyle = "rgba(244, 239, 230, 0.25)";
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(
      `Level ${level.id}/${GAME_CONFIG.totalLevels} · ${level.name}`,
      canvas.width - 20,
      32
    );

    this.player.render(ctx);
  }
}
