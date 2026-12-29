import { rectsOverlap } from "./collision.js";

export class StringTensionObstacle {
  constructor({ id, x, y, width = 14, height = 140, duration = 28 }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.maxDuration = duration;
    this.timer = duration;
    this.resolved = false;
    this.failed = false;
    this.animTime = 0;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  resolve() {
    if (this.resolved) return;
    this.resolved = true;
    this.failed = false;
  }

  update(dt) {
    if (this.resolved || this.failed) return;
    this.animTime += dt;
    this.timer = Math.max(0, this.timer - dt);
    if (this.timer <= 0) {
      this.failed = true;
    }
  }

  isPlayerNear(player, range = 62) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const ox = this.x + this.width / 2;
    const oy = this.y + this.height / 2;
    return Math.hypot(px - ox, py - oy) < range + Math.max(this.width, this.height) * 0.25;
  }

  blocksPlayer(player) {
    if (this.resolved) return false;
    return rectsOverlap(player, this.getBounds());
  }

  draw(ctx, isNearby = false) {
    const cx = this.x + this.width / 2;
    const ratio = this.maxDuration > 0 ? this.timer / this.maxDuration : 0;
    const warning = !this.resolved && ratio < 0.35;

    ctx.save();

    // Brass top/bottom mounting pegs
    ctx.fillStyle = "#c9a15a";
    ctx.fillRect(cx - 8, this.y - 6, 16, 8);
    ctx.fillRect(cx - 8, this.y + this.height - 2, 16, 8);

    // Vibrating strings
    const vibeAmp = this.resolved ? 0 : warning ? 5.5 : 2.8;
    const vibeSpeed = warning ? 48 : 26;
    const color = this.resolved
      ? "rgba(74, 222, 128, 0.35)"
      : warning
      ? "#ef4444"
      : "#f87171";

    for (let i = -1; i <= 1; i++) {
      const offset = i * 4;
      const sway = Math.sin(this.animTime * vibeSpeed + i * 2) * vibeAmp;
      ctx.strokeStyle = color;
      ctx.lineWidth = i === 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + offset, this.y);
      ctx.quadraticCurveTo(
        cx + offset + sway,
        this.y + this.height / 2,
        cx + offset,
        this.y + this.height
      );
      ctx.stroke();
    }

    if (!this.resolved) {
      // Tension timer bar above obstacle
      const barW = 46;
      ctx.fillStyle = "rgba(20, 25, 31, 0.9)";
      ctx.fillRect(cx - barW / 2, this.y - 20, barW, 8);
      ctx.fillStyle = warning ? "#ef4444" : "#e09f5a";
      ctx.fillRect(cx - barW / 2 + 1, this.y - 19, (barW - 2) * ratio, 6);
      ctx.strokeStyle = warning ? "#ef4444" : "#c9a15a";
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - barW / 2, this.y - 20, barW, 8);

      // Numeric warning countdown
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = warning ? "#fca5a5" : "#f4efe6";
      ctx.fillText(`${Math.ceil(this.timer)}s`, cx, this.y - 24);

      if (isNearby) {
        ctx.fillStyle = "rgba(20, 25, 31, 0.92)";
        ctx.fillRect(cx - 48, this.y + this.height / 2 - 12, 96, 22);
        ctx.strokeStyle = "#6ec6ca";
        ctx.strokeRect(cx - 48, this.y + this.height / 2 - 12, 96, 22);
        ctx.fillStyle = "#6ec6ca";
        ctx.fillText("[E] Tune String", cx, this.y + this.height / 2 + 3);
      }
    }

    ctx.restore();
  }
}
