import { GAME_CONFIG } from "./config.js";

export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.menuOverlay = document.getElementById("overlay-menu");
    this.levelsOverlay = document.getElementById("overlay-levels");
    this.instructionsOverlay = document.getElementById("overlay-instructions");
    this.exitOverlay = document.getElementById("overlay-exit");
    this.pauseOverlay = document.getElementById("overlay-pause");
    this.levelCompleteOverlay = document.getElementById("overlay-level-complete");
    this.completeTitle = document.getElementById("complete-title");
    this.completeSummary = document.getElementById("complete-summary");
    this.victoryOverlay = document.getElementById("overlay-victory");
    this.gameOverOverlay = document.getElementById("overlay-gameover");
    this.gameOverReason = document.getElementById("gameover-reason");

    this.levelText = document.getElementById("hud-level");
    this.timerText = document.getElementById("hud-timer");
    this.targetText = document.getElementById("hud-target");
    this.angleText = document.getElementById("hud-angle");
    this.frictionText = document.getElementById("hud-friction");
    this.progressText = document.getElementById("hud-progress");
    this.levelGrid = document.getElementById("level-grid");

    this.startBtn = document.getElementById("start-btn");
    this.levelSelectBtn = document.getElementById("level-select-btn");
    this.instructionsBtn = document.getElementById("instructions-btn");
    this.exitBtn = document.getElementById("exit-btn");
    this.levelsBackBtn = document.getElementById("levels-back-btn");
    this.instructionsBackBtn = document.getElementById("instructions-back-btn");
    this.exitBackBtn = document.getElementById("exit-back-btn");

    this.muteBtn = document.getElementById("mute-btn");
    this.pauseBtn = document.getElementById("pause-btn");
    this.resumeBtn = document.getElementById("resume-btn");
    this.pauseRestartBtn = document.getElementById("pause-restart-btn");
    this.pauseMenuBtn = document.getElementById("pause-menu-btn");
    this.retryBtn = document.getElementById("retry-btn");
    this.gameOverMenuBtn = document.getElementById("gameover-menu-btn");
    this.nextLevelBtn = document.getElementById("next-level-btn");
    this.completeRestartBtn = document.getElementById("complete-restart-btn");
    this.completeMenuBtn = document.getElementById("complete-menu-btn");
    this.victoryReplayBtn = document.getElementById("victory-replay-btn");
    this.victoryMenuBtn = document.getElementById("victory-menu-btn");
  }

  renderLevelSelection(levels, unlockedCount, onSelectLevel) {
    this.levelGrid.innerHTML = "";
    levels.forEach((level, index) => {
      const unlocked = index < unlockedCount;
      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${unlocked ? "" : " locked"}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <span class="level-card-num">Level ${level.id}${unlocked ? "" : " · Locked"}</span>
        <span class="level-card-name">${level.name}</span>
        <span class="level-card-wind">${unlocked ? `${level.windLabel} · Target ${level.targetWindSpeed} m/s` : "Complete previous level"}</span>
      `;
      if (unlocked) {
        card.addEventListener("click", () => onSelectLevel(index));
      }
      this.levelGrid.appendChild(card);
    });
  }

  updateHud(level) {
    this.levelText.textContent = `${level.id} / ${GAME_CONFIG.totalLevels}`;
    this.targetText.textContent = `${level.targetWindSpeed || 12} m/s`;
    this.timerText.textContent = `${level.timeLimit || 120}s`;
    this.angleText.textContent = "--°";
    this.frictionText.textContent = "Normal";
    this.progressText.textContent = `0/${(level.anemometers || []).length}`;
  }

  updateLiveHud({ timeLeft, frictionMode, angle, balanced, total }) {
    const secs = Math.max(0, Math.ceil(timeLeft));
    this.timerText.textContent = `${secs}s`;
    this.timerText.style.color = secs <= 20 ? "#f87171" : "#6ec6ca";
    this.angleText.textContent = angle !== null ? `${Math.round(angle)}°` : "--°";
    this.frictionText.textContent =
      frictionMode === "zero"
        ? "Zero"
        : frictionMode === "high"
        ? "High"
        : "Normal";
    this.progressText.textContent = `${balanced}/${total}`;
  }

  hideAllOverlays() {
    this.menuOverlay.classList.add("hidden");
    this.levelsOverlay.classList.add("hidden");
    this.instructionsOverlay.classList.add("hidden");
    this.exitOverlay.classList.add("hidden");
    this.pauseOverlay.classList.add("hidden");
    this.levelCompleteOverlay.classList.add("hidden");
    this.victoryOverlay.classList.add("hidden");
    this.gameOverOverlay.classList.add("hidden");
  }

  showMenu() {
    this.hideAllOverlays();
    this.menuOverlay.classList.remove("hidden");
    this.hud.classList.add("hidden");
  }

  showLevelSelect() {
    this.hideAllOverlays();
    this.levelsOverlay.classList.remove("hidden");
    this.hud.classList.add("hidden");
  }

  showInstructions() {
    this.hideAllOverlays();
    this.instructionsOverlay.classList.remove("hidden");
    this.hud.classList.add("hidden");
  }

  showExit() {
    this.hideAllOverlays();
    this.exitOverlay.classList.remove("hidden");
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

  showLevelComplete(level, timeLeft) {
    this.hideAllOverlays();
    this.completeTitle.textContent = `${level.name} Cleared!`;
    this.completeSummary.textContent = `Balanced with ${Math.ceil(timeLeft)}s remaining. Level ${level.id + 1} is now unlocked.`;
    this.levelCompleteOverlay.classList.remove("hidden");
    this.hud.classList.remove("hidden");
  }

  showVictory() {
    this.hideAllOverlays();
    this.victoryOverlay.classList.remove("hidden");
    this.hud.classList.add("hidden");
  }

  showGameOver(reason = "The winds grew too fierce.") {
    this.hideAllOverlays();
    this.gameOverReason.textContent = reason;
    this.gameOverOverlay.classList.remove("hidden");
    this.hud.classList.remove("hidden");
  }

  setMuted(muted) {
    this.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
  }

  bindActions({
    onStart,
    onLevelSelect,
    onInstructions,
    onExit,
    onBackToMenu,
    onMuteToggle,
    onPauseToggle,
    onResume,
    onRestart,
    onNextLevel,
    onMenu,
    onReplayAll,
  }) {
    this.startBtn.addEventListener("click", onStart);
    this.levelSelectBtn.addEventListener("click", onLevelSelect);
    this.instructionsBtn.addEventListener("click", onInstructions);
    this.exitBtn.addEventListener("click", onExit);
    this.levelsBackBtn.addEventListener("click", onBackToMenu);
    this.instructionsBackBtn.addEventListener("click", onBackToMenu);
    this.exitBackBtn.addEventListener("click", onBackToMenu);

    this.muteBtn.addEventListener("click", onMuteToggle);
    this.pauseBtn.addEventListener("click", onPauseToggle);
    this.resumeBtn.addEventListener("click", onResume);
    this.pauseRestartBtn.addEventListener("click", onRestart);
    this.pauseMenuBtn.addEventListener("click", onMenu);
    this.retryBtn.addEventListener("click", onRestart);
    this.gameOverMenuBtn.addEventListener("click", onMenu);
    this.nextLevelBtn.addEventListener("click", onNextLevel);
    this.completeRestartBtn.addEventListener("click", onRestart);
    this.completeMenuBtn.addEventListener("click", onMenu);
    this.victoryReplayBtn.addEventListener("click", onReplayAll);
    this.victoryMenuBtn.addEventListener("click", onMenu);
  }
}
