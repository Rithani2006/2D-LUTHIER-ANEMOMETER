import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { getLevel } from "./levels/index.js";
import { Player } from "./player.js";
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
    this.player = new Player(this.currentLevel.spawn);
    this.lastTime = 0;
    this.rafId = null;

    this.keys = new Set();
    this.handleResize();
    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("resize", () => this.handleResize());

    window.addEventListener("keydown", (event) => {
      if (event.code === "Escape" || event.code === "KeyP") {
        if (this.state === GAME_STATES.PLAYING) {
          this.pause();
        } else if (this.state === GAME_STATES.PAUSED) {
          this.resume();
        }
        return;
      }
      this.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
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

  start() {
    this.loadLevel(0);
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
    this.keys.clear();
    this.state = GAME_STATES.MENU;
    this.ui.showMenu();
  }

  triggerGameOver(reason) {
    this.keys.clear();
    this.state = GAME_STATES.GAME_OVER;
    this.ui.showGameOver(reason);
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
    if (this.state !== GAME_STATES.PLAYING) return;

    this.player.update(dt, this.keys, this.currentLevel.windVector);
    resolvePlatformCollisions(
      this.player,
      this.currentLevel.platforms,
      this.logicalWidth,
      this.logicalHeight - 64
    );
  }

  render() {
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

    // Level label watermark
    ctx.fillStyle = "rgba(244, 239, 230, 0.25)";
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(
      `Level ${level.id}/${GAME_CONFIG.totalLevels} · ${level.name}`,
      width - 20,
      32
    );

    this.player.render(ctx);
  }
}
