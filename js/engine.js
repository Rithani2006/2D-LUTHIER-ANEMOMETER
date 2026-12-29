import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { getLevel } from "./levels/index.js";
import { Player } from "./player.js";
import { InputManager } from "./input.js";
import { resolvePlatformCollisions } from "./collision.js";

export class GameEngine {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.logicalWidth = GAME_CONFIG.width;
    this.logicalHeight = GAME_CONFIG.height;
    this.state = GAME_STATES.MENU;
    this.currentLevelIndex = 0;
    this.currentLevel = getLevel(0);

    this.input = new InputManager(canvas, this.logicalWidth, this.logicalHeight);
    this.player = new Player(this.currentLevel.spawn);
    this.pulses = [];
    this.lastTime = 0;
    this.rafId = null;

    this.handleResize();
    window.addEventListener("resize", () => this.handleResize());
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.logicalWidth * dpr;
    this.canvas.height = this.logicalHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  startLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  start(levelIndex = 0) {
    this.loadLevel(levelIndex);
    this.state = GAME_STATES.PLAYING;
    this.ui.showGameplay();
    this.startLoop();
  }

  pause() {
    if (this.state !== GAME_STATES.PLAYING) return;
    this.state = GAME_STATES.PAUSED;
    this.ui.showPause();
  }

  resume() {
    if (this.state !== GAME_STATES.PAUSED) return;
    this.state = GAME_STATES.PLAYING;
    this.ui.showGameplay();
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.pause();
    } else if (this.state === GAME_STATES.PAUSED) {
      this.resume();
    }
  }

  restart() {
    this.loadLevel(this.currentLevelIndex);
    this.state = GAME_STATES.PLAYING;
    this.ui.showGameplay();
  }

  returnToMenu() {
    this.input.clear();
    this.pulses = [];
    this.state = GAME_STATES.MENU;
    this.ui.showMenu();
  }

  triggerGameOver(reason) {
    this.input.clear();
    this.state = GAME_STATES.GAME_OVER;
    this.ui.showGameOver(reason);
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    this.currentLevel = getLevel(index);
    this.player.reset(this.currentLevel.spawn);
    this.pulses = [];
    this.ui.updateHud(this.currentLevel);
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();
    this.input.endFrame();

    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  update(dt) {
    if (this.input.wasPressed("Escape") || this.input.wasPressed("KeyP")) {
      this.togglePause();
    }

    if (this.state !== GAME_STATES.PLAYING) return;

    this.player.update(dt, this.input, this.currentLevel.windVector);
    resolvePlatformCollisions(
      this.player,
      this.currentLevel.platforms,
      this.logicalWidth,
      this.logicalHeight - 64
    );

    // Mouse click spawns a visual anemometer pulse at cursor position
    if (this.input.mouse.clicked) {
      this.pulses.push({
        x: this.input.mouse.x,
        y: this.input.mouse.y,
        radius: 6,
        alpha: 0.9,
      });
    }

    this.pulses.forEach((pulse) => {
      pulse.radius += 120 * dt;
      pulse.alpha -= 1.6 * dt;
    });
    this.pulses = this.pulses.filter((pulse) => pulse.alpha > 0);
  }

  draw() {
    const { ctx, logicalWidth: width, logicalHeight: height } = this;
    const level = this.currentLevel;

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, level.skyTop);
    gradient.addColorStop(1, level.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Ground baseline
    ctx.fillStyle = "rgba(15, 20, 26, 0.65)";
    ctx.fillRect(0, height - 64, width, 64);

    // Mouse wind-pulse rings
    for (const pulse of this.pulses) {
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(110, 198, 202, ${Math.max(pulse.alpha, 0)})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Level label watermark
    ctx.fillStyle = "rgba(244, 239, 230, 0.25)";
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(
      `Level ${level.id}/${GAME_CONFIG.totalLevels} · ${level.name}`,
      width - 20,
      32
    );

    this.player.draw(ctx);
  }
}
