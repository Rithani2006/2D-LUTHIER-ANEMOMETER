import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { getLevel } from "./levels/index.js";
import { Player } from "./player.js";
import { InputManager } from "./input.js";
import { WorkshopEnvironment } from "./environment.js";
import { AnemometerMachine } from "./anemometer.js";
import { StringTensionObstacle } from "./obstacles.js";
import { SoundEffects } from "./audio.js";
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
    this.environment = new WorkshopEnvironment(this.logicalWidth, this.logicalHeight);
    this.sfx = new SoundEffects();
    this.player = new Player(this.currentLevel.spawn);
    this.lastWarnSec = -1;
    this.completePlayed = false;
    this.pulses = [];
    this.anemometers = [];
    this.obstacles = [];
    this.nearbyObstacle = null;
    this.nearbyMachine = null;
    this.tuningMachine = null;
    this.levelEqualized = false;
    this.equalizedCount = 0;
    this.timeLeft = 120;
    this.currentFrictionMode = "normal";
    this.unlockedLevels = this.loadProgress();
    this.onProgressChange = null;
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

  loadProgress() {
    try {
      const saved = parseInt(localStorage.getItem("la_unlocked_levels"), 10);
      return Number.isFinite(saved) && saved >= 1
        ? Math.min(saved, GAME_CONFIG.totalLevels)
        : 1;
    } catch {
      return 1;
    }
  }

  unlockNextLevel() {
    const next = Math.min(this.currentLevelIndex + 2, GAME_CONFIG.totalLevels);
    if (next > this.unlockedLevels) {
      this.unlockedLevels = next;
      try {
        localStorage.setItem("la_unlocked_levels", String(this.unlockedLevels));
      } catch {
        // ignore storage errors
      }
      if (this.onProgressChange) this.onProgressChange(this.unlockedLevels);
    }
  }

  start(levelIndex = 0) {
    if (levelIndex >= this.unlockedLevels) return;
    this.loadLevel(levelIndex);
    this.state = GAME_STATES.PLAYING;
    this.ui.showGameplay();
    this.startLoop();
  }

  pause() {
    this.environment.update(dt, this.currentLevel.windVector);
    const targetSpeed = this.currentLevel.targetWindSpeed || 12;
    let aligned = 0;
    for (const machine of this.anemometers) {
      machine.update(dt, this.currentLevel.windVector);
      if (machine.isOnTarget(targetSpeed)) {
        aligned += 1;
      }
    }
    this.equalizedCount = aligned;
    const allObstaclesCleared = this.obstacles.every((o) => o.resolved);
    this.levelEqualized =
      this.anemometers.length > 0 &&
      aligned === this.anemometers.length &&
      allObstaclesCleared;

    if (this.levelEqualized) {
      if (!this.completePlayed) {
        this.completePlayed = true;
        this.sfx.playLevelComplete();
        this.unlockNextLevel();
        if (this.currentLevelIndex + 1 < GAME_CONFIG.totalLevels) {
          this.state = GAME_STATES.PAUSED;
          this.ui.showLevelComplete(this.currentLevel, this.timeLeft);
        } else {
          this.state = GAME_STATES.PAUSED;
          this.ui.showVictory();
        }
        return;
      }
    }

    if (this.state !== GAME_STATES.PLAYING) return;

    // Level countdown timer
    if (!this.levelEqualized) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 10 && Math.ceil(this.timeLeft) !== this.lastWarnSec && this.timeLeft > 0) {
        this.lastWarnSec = Math.ceil(this.timeLeft);
        this.sfx.playWarning();
      }
      if (this.timeLeft <= 0) {
        this.triggerGameOver("Time ran out before the workshop was balanced!");
        return;
      }
    }
    this.state = GAME_STATES.PAUSED;
    this.ui.showPause();
  }

  resume() {
    if (this.state !== GAME_STATES.PAUSED) return;
    this.state = GAME_STATES.PLAYING;
    this.ui.showGameplay();
  }

  toggleMute() {
    this.sfx.muted = !this.sfx.muted;
    this.ui.setMuted(this.sfx.muted);
    return this.sfx.muted;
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

  nextLevel() {
    const nextIdx = this.currentLevelIndex + 1;
    if (nextIdx < GAME_CONFIG.totalLevels) {
      this.loadLevel(nextIdx);
      this.state = GAME_STATES.PLAYING;
      this.ui.showGameplay();
    } else {
      this.state = GAME_STATES.PAUSED;
      this.ui.showVictory();
    }
  }

  returnToMenu() {
    this.input.clear();
    this.pulses = [];
    this.state = GAME_STATES.MENU;
    this.ui.showMenu();
  }

  triggerGameOver(reason) {
    this.input.clear();
    this.sfx.playGameOver();
    this.state = GAME_STATES.GAME_OVER;
    this.ui.showGameOver(reason);
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    this.currentLevel = getLevel(index);
    this.player.reset(this.currentLevel.spawn);
    this.anemometers = (this.currentLevel.anemometers || []).map(
      (cfg) => new AnemometerMachine(cfg)
    );
    this.obstacles = (this.currentLevel.hazards || []).map(
      (cfg) => new StringTensionObstacle(cfg)
    );
    this.nearbyObstacle = null;
    this.tuningMachine = null;
    this.levelEqualized = false;
    this.equalizedCount = 0;
    this.timeLeft = this.currentLevel.timeLimit || 120;
    this.currentFrictionMode = "normal";
    this.lastWarnSec = -1;
    this.completePlayed = false;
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

    this.environment.update(dt, this.currentLevel.windVector);
    const targetSpeed = this.currentLevel.targetWindSpeed || 12;
    let aligned = 0;
    for (const machine of this.anemometers) {
      machine.update(dt, this.currentLevel.windVector);
      if (machine.isOnTarget(targetSpeed)) {
        aligned += 1;
      }
    }
    this.equalizedCount = aligned;
    const allObstaclesCleared = this.obstacles.every((o) => o.resolved);
    this.levelEqualized =
      this.anemometers.length > 0 &&
      aligned === this.anemometers.length &&
      allObstaclesCleared;

    if (this.levelEqualized) {
      if (!this.completePlayed) {
        this.completePlayed = true;
        this.sfx.playLevelComplete();
        this.unlockNextLevel();
        if (this.currentLevelIndex + 1 < GAME_CONFIG.totalLevels) {
          this.state = GAME_STATES.PAUSED;
          this.ui.showLevelComplete(this.currentLevel, this.timeLeft);
        } else {
          this.state = GAME_STATES.PAUSED;
          this.ui.showVictory();
        }
        return;
      }
    }

    if (this.state !== GAME_STATES.PLAYING) return;

    // Level countdown timer
    if (!this.levelEqualized) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 10 && Math.ceil(this.timeLeft) !== this.lastWarnSec && this.timeLeft > 0) {
        this.lastWarnSec = Math.ceil(this.timeLeft);
        this.sfx.playWarning();
      }
      if (this.timeLeft <= 0) {
        this.triggerGameOver("Time ran out before the workshop was balanced!");
        return;
      }
    }

    // If currently tuning an anemometer, arrow keys adjust its rotor angle
    if (this.tuningMachine) {
      const m = this.tuningMachine;
      const angleStep = 75 * dt;
      if (this.input.isDown("ArrowLeft")) {
        m.adjustAngle(-angleStep);
        this.sfx.playRotorTick();
      } else if (this.input.isDown("ArrowRight")) {
        m.adjustAngle(angleStep);
        this.sfx.playRotorTick();
      }

      if (this.input.wasPressed("Enter")) {
        m.confirmAngle();
        this.sfx.playBalanced();
        this.pulses.push({
          x: m.controlX,
          y: m.controlY,
          radius: 12,
          alpha: 1,
        });
        this.tuningMachine = null;
      } else if (this.input.wasPressed("KeyE")) {
        this.tuningMachine = null;
      }
      return;
    }

    let frictionMode = "normal";
    const px = this.player.x + this.player.width / 2;
    for (const z of this.currentLevel.zones || []) {
      if (px >= z.x && px <= z.x + z.width && this.player.onGround) {
        frictionMode = z.type;
        break;
      }
    }
    this.currentFrictionMode = frictionMode;
    this.player.update(dt, this.input, this.currentLevel.windVector, frictionMode);

    const activeAngle = this.tuningMachine
      ? this.tuningMachine.rotorAngle
      : this.nearbyMachine
      ? this.nearbyMachine.rotorAngle
      : null;
    this.ui.updateLiveHud({
      timeLeft: this.timeLeft,
      frictionMode: this.currentFrictionMode,
      angle: activeAngle,
      balanced: this.equalizedCount,
      total: this.anemometers.length,
    });
    // Update dissonant string tension obstacles
    this.nearbyObstacle = null;
    for (const obs of this.obstacles) {
      obs.update(dt);
      if (obs.failed) {
        this.triggerGameOver("A dissonant string snapped! Tune barriers before tension runs out.");
        return;
      }
      if (!obs.resolved && obs.isPlayerNear(this.player)) {
        this.nearbyObstacle = obs;
      }
    }

    const activeObstacles = this.obstacles.filter((o) => !o.resolved);
    const solidObstacles = [
      ...(this.currentLevel.benches || []),
      ...(this.currentLevel.towers || []),
      ...activeObstacles,
    ];

    resolvePlatformCollisions(
      this.player,
      this.currentLevel.platforms,
      this.logicalWidth,
      this.logicalHeight - 64,
      solidObstacles
    );

    // Overcome nearby string barrier with E
    if (this.input.wasPressed("KeyE") && this.nearbyObstacle) {
      this.nearbyObstacle.resolve();
      this.sfx.playStringTune();
      this.pulses.push({
        x: this.nearbyObstacle.x + this.nearbyObstacle.width / 2,
        y: this.nearbyObstacle.y + this.nearbyObstacle.height / 2,
        radius: 10,
        alpha: 1,
      });
      this.nearbyObstacle = null;
      return;
    }

    this.nearbyMachine = this.findNearbyMachine();
    if (this.input.wasPressed("KeyE") && this.nearbyMachine) {
      this.tuningMachine = this.nearbyMachine;
      this.sfx.playInteract();
      this.pulses.push({
        x: this.nearbyMachine.controlX,
        y: this.nearbyMachine.controlY,
        radius: 10,
        alpha: 1,
      });
    }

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
    const { ctx, logicalWidth: width } = this;
    const level = this.currentLevel;

    this.environment.draw(ctx, level);

    // Soundboard-fret anemometer machines
    const targetSpeed = level.targetWindSpeed || 12;
    for (const machine of this.anemometers) {
      machine.draw(
        ctx,
        machine === this.nearbyMachine,
        machine === this.tuningMachine,
        targetSpeed
      );
    }

    // Dissonant string tension obstacles
    for (const obs of this.obstacles) {
      obs.draw(ctx, obs === this.nearbyObstacle);
    }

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

    // Objective progress badge with per-tower green/red indicator dots
    if (this.state === GAME_STATES.PLAYING && this.anemometers.length > 0) {
      ctx.save();
      ctx.textAlign = "left";
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      const total = this.anemometers.length;
      const done = this.levelEqualized;
      const badgeText = done
        ? `✓ Balanced: ${this.equalizedCount}/${total} (${targetSpeed} m/s)`
        : `Towers: ${this.equalizedCount}/${total} · Target ${targetSpeed} m/s`;
      const dotsWidth = total * 16 + 10;
      const badgeW = 240 + dotsWidth;
      ctx.fillStyle = "rgba(20, 25, 31, 0.88)";
      ctx.fillRect(16, 14, badgeW, 28);
      ctx.strokeStyle = done ? "#4ade80" : "#f87171";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(16, 14, badgeW, 28);
      ctx.fillStyle = done ? "#4ade80" : "#f4efe6";
      ctx.fillText(badgeText, 26, 32);

      // Per-tower indicator dots (green = balanced, red = unbalanced)
      const startX = 16 + badgeW - dotsWidth + 8;
      this.anemometers.forEach((m, idx) => {
        const balanced = m.isOnTarget(targetSpeed);
        ctx.fillStyle = balanced ? "#4ade80" : "#f87171";
        ctx.beginPath();
        ctx.arc(startX + idx * 16, 28, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    if (this.state === GAME_STATES.PLAYING && this.levelEqualized) {
      ctx.save();
      ctx.textAlign = "center";
      const hasNext = this.currentLevelIndex + 1 < GAME_CONFIG.totalLevels;
      const msg = hasNext
        ? `Level Complete! Press [N] for Level ${this.currentLevelIndex + 2}`
        : `Master Workshop Complete! You equalized all four realms!`;
      ctx.fillStyle = "rgba(20, 25, 31, 0.92)";
      ctx.fillRect(width / 2 - 220, 56, 440, 34);
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2;
      ctx.strokeRect(width / 2 - 220, 56, 440, 34);
      ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "#4ade80";
      ctx.fillText(msg, width / 2, 78);
      ctx.restore();
    } else if (this.state === GAME_STATES.PLAYING && level.hint) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = '500 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "rgba(20, 25, 31, 0.78)";
      ctx.fillRect(width / 2 - 270, height - 38, 540, 24);
      ctx.fillStyle = "#e5e7eb";
      ctx.fillText(level.hint, width / 2, height - 22);
      ctx.restore();
    }

    this.player.draw(ctx);

    if (this.state === GAME_STATES.PLAYING && this.tuningMachine) {
      const m = this.tuningMachine;
      ctx.save();
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      const label = `← / → Angle: ${Math.round(m.rotorAngle)}°  |  Enter Confirm`;
      ctx.fillStyle = "rgba(20, 25, 31, 0.92)";
      ctx.fillRect(m.controlX - 120, m.controlY - 40, 240, 24);
      ctx.strokeStyle = "#6ec6ca";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(m.controlX - 120, m.controlY - 40, 240, 24);
      ctx.fillStyle = "#f4efe6";
      ctx.fillText(label, m.controlX, m.controlY - 24);
      ctx.restore();
    }

    if (this.state === GAME_STATES.PLAYING && this.levelEqualized) {
      ctx.save();
      ctx.textAlign = "center";
      const hasNext = this.currentLevelIndex + 1 < GAME_CONFIG.totalLevels;
      const msg = hasNext
        ? `Level Complete! Press [N] for Level ${this.currentLevelIndex + 2}`
        : `Master Workshop Complete! You equalized all four realms!`;
      ctx.fillStyle = "rgba(20, 25, 31, 0.92)";
      ctx.fillRect(width / 2 - 220, 56, 440, 34);
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2;
      ctx.strokeRect(width / 2 - 220, 56, 440, 34);
      ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "#4ade80";
      ctx.fillText(msg, width / 2, 78);
      ctx.restore();
    } else if (this.state === GAME_STATES.PLAYING && level.hint) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = '500 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "rgba(20, 25, 31, 0.78)";
      ctx.fillRect(width / 2 - 270, height - 38, 540, 24);
      ctx.fillStyle = "#e5e7eb";
      ctx.fillText(level.hint, width / 2, height - 22);
      ctx.restore();
    } else if (this.state === GAME_STATES.PLAYING && this.nearbyMachine) {
      const m = this.nearbyMachine;
      ctx.save();
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(20, 25, 31, 0.88)";
      ctx.fillRect(m.controlX - 64, m.controlY - 38, 128, 22);
      ctx.strokeStyle = "#c9a15a";
      ctx.lineWidth = 1;
      ctx.strokeRect(m.controlX - 64, m.controlY - 38, 128, 22);
      ctx.fillStyle = m.confirmed ? "#7ae582" : "#6ec6ca";
      ctx.fillText(`[E] Angle ${Math.round(m.rotorAngle)}°`, m.controlX, m.controlY - 23);
      ctx.restore();
    }

    if (this.state === GAME_STATES.PLAYING && this.levelEqualized) {
      ctx.save();
      ctx.textAlign = "center";
      const hasNext = this.currentLevelIndex + 1 < GAME_CONFIG.totalLevels;
      const msg = hasNext
        ? `Level Complete! Press [N] for Level ${this.currentLevelIndex + 2}`
        : `Master Workshop Complete! You equalized all four realms!`;
      ctx.fillStyle = "rgba(20, 25, 31, 0.92)";
      ctx.fillRect(width / 2 - 220, 56, 440, 34);
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2;
      ctx.strokeRect(width / 2 - 220, 56, 440, 34);
      ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "#4ade80";
      ctx.fillText(msg, width / 2, 78);
      ctx.restore();
    } else if (this.state === GAME_STATES.PLAYING && level.hint) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = '500 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "rgba(20, 25, 31, 0.78)";
      ctx.fillRect(width / 2 - 270, height - 38, 540, 24);
      ctx.fillStyle = "#e5e7eb";
      ctx.fillText(level.hint, width / 2, height - 22);
      ctx.restore();
    }
  }

  findNearbyMachine() {
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;

    let closest = null;
    let bestDist = 95;
    for (const m of this.anemometers) {
      const dist = Math.hypot(px - m.controlX, py - m.controlY);
      if (dist < bestDist) {
        bestDist = dist;
        closest = m;
      }
    }
    return closest;
  }
}
