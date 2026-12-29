const SPEED_LEVELS = [
  { label: "Low", rpm: 1.4, color: "#6ec6ca" },
  { label: "Mid", rpm: 3.0, color: "#e09f5a" },
  { label: "High", rpm: 5.2, color: "#f26d5b" },
];

export class AnemometerMachine {
  constructor({ id, x, y, level = 0, radius = 26 }) {
    this.id = id;
    this.x = x;
    this.y = y; // base bottom-center resting on tower
    this.radius = radius;
    this.angle = id * 1.1;
    this.speedIndex = Math.max(0, Math.min(level, SPEED_LEVELS.length - 1));
    this.pulseTimer = 0;

    // Interactive control point located at the machine base
    this.controlX = x;
    this.controlY = y - 16;
  }

  get speedConfig() {
    return SPEED_LEVELS[this.speedIndex];
  }

  cycleSpeed() {
    this.speedIndex = (this.speedIndex + 1) % SPEED_LEVELS.length;
    this.pulseTimer = 0.5;
    return this.speedConfig;
  }

  update(dt, windVector = { x: 0.2, y: 0 }) {
    const dir = windVector.x >= 0 ? 1 : -1;
    this.angle += (this.speedConfig.rpm + Math.abs(windVector.x) * 1.2) * dir * dt;
    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }
  }

  draw(ctx, isNearby = false) {
    const cfg = this.speedConfig;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Mechanical base (brass plinth + soundboard fret gauge)
    ctx.fillStyle = "#2b1f16";
    ctx.fillRect(-20, -22, 40, 22);
    ctx.strokeStyle = isNearby ? "#6ec6ca" : "#c9a15a";
    ctx.lineWidth = isNearby ? 2.5 : 1.5;
    ctx.strokeRect(-20, -22, 40, 22);

    // Soundboard fret bars (3 tuning levels)
    for (let i = 0; i < SPEED_LEVELS.length; i++) {
      const barX = -12 + i * 10;
      const active = i <= this.speedIndex;
      ctx.fillStyle = active ? cfg.color : "rgba(255, 255, 255, 0.14)";
      ctx.fillRect(barX, -15, 6, 10 + i * 2 - 4);
    }

    // Mast rising to cup rotor hub
    const hubY = -56;
    ctx.strokeStyle = "#c9a15a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, hubY);
    ctx.stroke();

    // Rotating 3-cup anemometer assembly
    ctx.save();
    ctx.translate(0, hubY);
    ctx.rotate(this.angle);

    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);

      // Spoke arm
      ctx.strokeStyle = "#b7c0c8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.radius, 0);
      ctx.stroke();

      // Hemispherical brass cup
      ctx.fillStyle = cfg.color;
      ctx.strokeStyle = "#1b1410";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.radius, 0, 7, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    // Center hub cap
    ctx.fillStyle = "#e09f5a";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Interactive tuning pulse ring
    if (this.pulseTimer > 0) {
      const t = 1 - this.pulseTimer / 0.5;
      ctx.strokeStyle = cfg.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, hubY, 12 + t * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Interactive control point LED indicator
    ctx.fillStyle = isNearby ? "#6ec6ca" : cfg.color;
    ctx.beginPath();
    ctx.arc(0, -16, isNearby ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
