const SPEED_LEVELS = [
  { label: "Low", rpm: 1.4, color: "#6ec6ca" },
  { label: "Mid", rpm: 3.0, color: "#e09f5a" },
  { label: "High", rpm: 5.2, color: "#f26d5b" },
];

export class AnemometerMachine {
  constructor({ id, x, y, level = 0, radius = 26, rotorAngle = 0, optimalAngle = 0 }) {
    this.id = id;
    this.x = x;
    this.y = y; // base bottom-center resting on tower
    this.radius = radius;
    this.angle = id * 1.1;
    this.rotorAngle = rotorAngle; // individual angle setting in degrees (0-359)
    this.optimalAngle = optimalAngle; // angle producing peak wind capture
    this.windSpeed = 0; // live calculated wind speed (m/s)
    this.displaySpeed = 0; // smoothed value for gauge needle
    this.confirmed = false;
    this.speedIndex = Math.max(0, Math.min(level, SPEED_LEVELS.length - 1));
    this.pulseTimer = 0;

    // Interactive control point located at the machine base
    this.controlX = x;
    this.controlY = y - 16;
  }

  adjustAngle(deltaDeg) {
    this.rotorAngle = (this.rotorAngle + deltaDeg + 360) % 360;
    this.confirmed = false;
  }

  confirmAngle() {
    this.confirmed = true;
    this.pulseTimer = 0.55;
    return this.rotorAngle;
  }

  isOnTarget(targetWindSpeed, tolerance = 2) {
    return Math.abs(this.windSpeed - targetWindSpeed) <= tolerance;
  }

  get speedConfig() {
    return SPEED_LEVELS[this.speedIndex];
  }

  cycleSpeed() {
    this.speedIndex = (this.speedIndex + 1) % SPEED_LEVELS.length;
    this.pulseTimer = 0.5;
    return this.speedConfig;
  }

  update(dt, windVector = { x: 0.2, y: 0 }, maxWind = 35) {
    // Calculate wind speed from alignment between rotorAngle and optimalAngle
    const diffRad = ((this.rotorAngle - this.optimalAngle) * Math.PI) / 180;
    const alignment = 0.5 + 0.5 * Math.cos(diffRad); // 0..1
    const baseForce = 0.4 + Math.min(Math.hypot(windVector.x, windVector.y), 1);
    this.windSpeed = alignment * maxWind * (0.65 + baseForce * 0.35);

    // Smooth needle animation
    this.displaySpeed += (this.windSpeed - this.displaySpeed) * Math.min(dt * 6, 1);

    const dir = windVector.x >= 0 ? 1 : -1;
    const spinBoost = (this.displaySpeed / maxWind) * 4.5;
    this.angle += (this.speedConfig.rpm * 0.4 + spinBoost) * dir * dt;
    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }
  }

  draw(ctx, isNearby = false, isTuning = false, targetWindSpeed = 12, maxWind = 35) {
    const cfg = this.speedConfig;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Mechanical base (brass plinth + soundboard fret gauge)
    ctx.fillStyle = "#2b1f16";
    ctx.fillRect(-20, -22, 40, 22);
    ctx.strokeStyle = isTuning
      ? "#6ec6ca"
      : this.confirmed
      ? "#7ae582"
      : isNearby
      ? "#6ec6ca"
      : "#c9a15a";
    ctx.lineWidth = isTuning || isNearby ? 2.5 : 1.5;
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
    ctx.fillStyle = isTuning ? "#ffffff" : this.confirmed ? "#7ae582" : isNearby ? "#6ec6ca" : cfg.color;
    ctx.beginPath();
    ctx.arc(0, -16, isTuning || isNearby ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();

    // Directional angle indicator needle
    const rad = (this.rotorAngle * Math.PI) / 180;
    ctx.save();
    ctx.translate(0, hubY);
    ctx.rotate(rad);
    ctx.strokeStyle = this.confirmed ? "#7ae582" : "#f4efe6";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.radius + 14, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Always-visible angle readout badge
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(20, 25, 31, 0.85)";
    ctx.fillRect(-22, 3, 44, 16);
    ctx.strokeStyle = isTuning ? "#6ec6ca" : this.confirmed ? "#7ae582" : "rgba(201, 161, 90, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-22, 3, 44, 16);
    ctx.fillStyle = this.confirmed ? "#7ae582" : "#f4efe6";
    ctx.fillText(`${Math.round(this.rotorAngle)}°`, 0, 15);

    // Individual analog wind-speed gauge dial
    this.drawWindGauge(ctx, 44, -18, 18, targetWindSpeed, maxWind);

    ctx.restore();
  }

  drawWindGauge(ctx, gx, gy, r, targetWindSpeed, maxWind) {
    const startAngle = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    const ratio = Math.max(0, Math.min(this.displaySpeed / maxWind, 1));
    const targetRatio = Math.max(0, Math.min(targetWindSpeed / maxWind, 1));
    const onTarget = Math.abs(this.windSpeed - targetWindSpeed) <= 2;

    ctx.save();
    ctx.translate(gx, gy);

    // Dial face
    ctx.fillStyle = "rgba(18, 22, 28, 0.92)";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = onTarget ? "#7ae582" : "#c9a15a";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Scale arc
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, startAngle, startAngle + sweep);
    ctx.stroke();

    // Target marker tick
    const tAng = startAngle + targetRatio * sweep;
    ctx.strokeStyle = "#7ae582";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(tAng) * (r - 7), Math.sin(tAng) * (r - 7));
    ctx.lineTo(Math.cos(tAng) * (r - 1), Math.sin(tAng) * (r - 1));
    ctx.stroke();

    // Animated needle
    const nAng = startAngle + ratio * sweep;
    ctx.strokeStyle = onTarget ? "#7ae582" : "#e09f5a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(nAng) * (r - 5), Math.sin(nAng) * (r - 5));
    ctx.stroke();

    // Center cap
    ctx.fillStyle = "#c9a15a";
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Numerical m/s readout
    ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = onTarget ? "#7ae582" : "#6ec6ca";
    ctx.fillText(`${this.windSpeed.toFixed(1)}`, 0, r + 10);

    ctx.restore();
  }
}
