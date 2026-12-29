export class WorkshopEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.cachedLevelId = null;
    this.staticCache = null;

    // Subtle floating sawdust motes in workshop light beams
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 97) % width,
      y: (i * 61) % (height - 80),
      r: 1 + (i % 3) * 0.6,
      speed: 8 + (i % 5) * 4,
      alpha: 0.16 + (i % 4) * 0.08,
    }));

    // Animated wind-streak ribbons driven by windVector
    this.streaks = Array.from({ length: 12 }, (_, i) => ({
      x: (i * 113) % width,
      y: 70 + ((i * 73) % (height - 170)),
      len: 42 + (i % 4) * 18,
      speed: 70 + (i % 5) * 24,
      alpha: 0.08 + (i % 3) * 0.04,
    }));
  }

  update(dt, windVector = { x: 0.2, y: 0 }) {
    this.time += dt;
    const windPush = 12 + windVector.x * 45;

    for (const mote of this.motes) {
      mote.x += (mote.speed * 0.4 + windPush) * dt;
      mote.y += Math.sin(this.time * 1.4 + mote.x * 0.02) * 6 * dt;

      if (mote.x > this.width + 8) mote.x = -8;
      if (mote.x < -8) mote.x = this.width + 8;
    }

    const dir = windVector.x >= 0 ? 1 : -1;
    const mag = 0.6 + Math.abs(windVector.x) * 2.2;
    for (const s of this.streaks) {
      s.x += s.speed * mag * dir * dt;
      if (s.x > this.width + s.len) s.x = -s.len;
      if (s.x < -s.len) s.x = this.width + s.len;
    }
  }

  draw(ctx, level) {
    this.drawStaticLayer(ctx, level);
    this.drawWindStreaks(ctx, level.windVector);
    this.drawWindRotors(ctx, level.rotors || [], level.windVector);
    this.drawFrictionZones(ctx, level.zones || []);
    this.drawMotes(ctx);
  }

  drawWindStreaks(ctx, windVector = { x: 0.2, y: 0 }) {
    const tilt = windVector.y * 18;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 1.5;
    for (const s of this.streaks) {
      ctx.strokeStyle = `rgba(110, 198, 202, ${s.alpha})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.len, s.y + tilt);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawStaticLayer(ctx, level) {
    if (typeof document === "undefined") {
      this.drawBackdrop(ctx, level);
      this.drawWindowsAndLight(ctx);
      this.drawConnectedLanes(ctx, level);
      this.drawMechanicalTowers(ctx, level.towers || []);
      this.drawWoodenBenches(ctx, level.benches || []);
      this.drawPlatforms(ctx, level.platforms || []);
      this.drawGroundLane(ctx);
      return;
    }

    if (!this.staticCache || this.cachedLevelId !== level.id) {
      this.cachedLevelId = level.id;
      this.staticCache = document.createElement("canvas");
      this.staticCache.width = this.width;
      this.staticCache.height = this.height;
      const offCtx = this.staticCache.getContext("2d");
      this.drawBackdrop(offCtx, level);
      this.drawWindowsAndLight(offCtx);
      this.drawConnectedLanes(offCtx, level);
      this.drawMechanicalTowers(offCtx, level.towers || []);
      this.drawWoodenBenches(offCtx, level.benches || []);
      this.drawPlatforms(offCtx, level.platforms || []);
      this.drawGroundLane(offCtx);
      this.drawVignette(offCtx);
    }

    ctx.drawImage(this.staticCache, 0, 0);
  }

  drawVignette(ctx) {
    const vig = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.width * 0.28,
      this.width / 2,
      this.height / 2,
      this.width * 0.65
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(10, 8, 6, 0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawFrictionZones(ctx, zones) {
    for (const z of zones) {
      const isZero = z.type === "zero";
      ctx.save();
      ctx.fillStyle = isZero
        ? "rgba(110, 198, 202, 0.32)"
        : "rgba(224, 159, 90, 0.32)";
      ctx.fillRect(z.x, z.y, z.width, z.height);
      ctx.strokeStyle = isZero ? "#6ec6ca" : "#e09f5a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(z.x, z.y, z.width, z.height);

      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = isZero ? "#9de8ec" : "#f6c98e";
      ctx.fillText(z.label || "", z.x + z.width / 2, z.y + 11);
      ctx.restore();
    }
  }

  drawBackdrop(ctx, level) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, level.skyTop);
    gradient.addColorStop(0.65, level.skyBottom);
    gradient.addColorStop(1, "#1e1611");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle vertical timber wall paneling
    ctx.strokeStyle = "rgba(18, 12, 8, 0.28)";
    ctx.lineWidth = 2;
    for (let x = 0; x < this.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height - 64);
      ctx.stroke();
    }

    // Horizontal acoustic wainscot rail
    ctx.fillStyle = "rgba(42, 28, 18, 0.65)";
    ctx.fillRect(0, this.height - 170, this.width, 106);
    ctx.fillStyle = "rgba(201, 161, 90, 0.22)";
    ctx.fillRect(0, this.height - 172, this.width, 3);
  }

  drawWindowsAndLight(ctx) {
    const windows = [150, 480, 810];
    for (const cx of windows) {
      // Warm skylight shaft
      const beam = ctx.createLinearGradient(cx, 30, cx - 50, this.height - 64);
      beam.addColorStop(0, "rgba(255, 224, 163, 0.14)");
      beam.addColorStop(1, "rgba(255, 224, 163, 0.0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - 44, 48);
      ctx.lineTo(cx + 44, 48);
      ctx.lineTo(cx + 125, this.height - 64);
      ctx.lineTo(cx - 125, this.height - 64);
      ctx.closePath();
      ctx.fill();

      // Arched workshop window frame
      ctx.save();
      ctx.fillStyle = "rgba(18, 24, 30, 0.45)";
      ctx.strokeStyle = "rgba(201, 161, 90, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 88, 42, Math.PI, 0);
      ctx.lineTo(cx + 42, 168);
      ctx.lineTo(cx - 42, 168);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Window mullions
      ctx.beginPath();
      ctx.moveTo(cx, 46);
      ctx.lineTo(cx, 168);
      ctx.moveTo(cx - 42, 108);
      ctx.lineTo(cx + 42, 108);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawConnectedLanes(ctx, level) {
    const lanes = level.lanes || [
      { x: 0, y: 210, width: this.width, height: 14 },
    ];
    for (const lane of lanes) {
      // Background walkway rail connecting towers
      ctx.fillStyle = "rgba(58, 38, 24, 0.55)";
      ctx.fillRect(lane.x, lane.y, lane.width, lane.height);
      ctx.fillStyle = "rgba(201, 161, 90, 0.25)";
      ctx.fillRect(lane.x, lane.y, lane.width, 2);

      // Railing posts
      ctx.fillStyle = "rgba(40, 26, 16, 0.6)";
      for (let rx = lane.x + 24; rx < lane.x + lane.width; rx += 72) {
        ctx.fillRect(rx, lane.y - 26, 4, 26);
      }
      ctx.fillRect(lane.x, lane.y - 26, lane.width, 3);
    }
  }

  drawMechanicalTowers(ctx, towers) {
    for (const t of towers) {
      // Timber & iron frame
      ctx.fillStyle = "#2b211a";
      ctx.fillRect(t.x, t.y, t.width, t.height);

      // Metallic brass border
      ctx.strokeStyle = "rgba(201, 161, 90, 0.5)";
      ctx.lineWidth = 2;
      ctx.strokeRect(t.x, t.y, t.width, t.height);

      // Cross bracing
      ctx.strokeStyle = "rgba(92, 68, 48, 0.65)";
      ctx.lineWidth = 3;
      const step = 48;
      for (let y = t.y; y < t.y + t.height - 10; y += step) {
        const bottom = Math.min(y + step, t.y + t.height);
        ctx.beginPath();
        ctx.moveTo(t.x + 4, y);
        ctx.lineTo(t.x + t.width - 4, bottom);
        ctx.moveTo(t.x + t.width - 4, y);
        ctx.lineTo(t.x + 4, bottom);
        ctx.stroke();
      }

      // Rivets
      ctx.fillStyle = "#c9a15a";
      for (let y = t.y + 12; y < t.y + t.height; y += 48) {
        ctx.beginPath();
        ctx.arc(t.x + 8, y, 2, 0, Math.PI * 2);
        ctx.arc(t.x + t.width - 8, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawWoodenBenches(ctx, benches) {
    for (const b of benches) {
      // Legs
      ctx.fillStyle = "#3f2718";
      ctx.fillRect(b.x + 10, b.y + 12, 10, b.height - 12);
      ctx.fillRect(b.x + b.width - 20, b.y + 12, 10, b.height - 12);

      // Lower shelf
      ctx.fillStyle = "#4d301d";
      ctx.fillRect(b.x + 10, b.y + b.height - 20, b.width - 20, 6);

      // Tabletop wood texture
      const topGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + 14);
      topGrad.addColorStop(0, "#8f5b34");
      topGrad.addColorStop(1, "#5c3920");
      ctx.fillStyle = topGrad;
      ctx.fillRect(b.x, b.y, b.width, 14);

      // Subtle bevel highlight
      ctx.fillStyle = "rgba(255, 224, 178, 0.25)";
      ctx.fillRect(b.x, b.y, b.width, 2);
    }
  }

  drawPlatforms(ctx, platforms) {
    for (const p of platforms) {
      const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.height);
      grad.addColorStop(0, "#9b643b");
      grad.addColorStop(0.5, "#6b4326");
      grad.addColorStop(1, "#3d2515");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.width, p.height);

      // Brass edge trim
      ctx.strokeStyle = "rgba(201, 161, 90, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x, p.y, p.width, p.height);

      // Wood grain lines
      ctx.fillStyle = "rgba(255, 232, 198, 0.14)";
      ctx.fillRect(p.x + 2, p.y + 2, p.width - 4, 2);
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      for (let px = p.x + 48; px < p.x + p.width; px += 48) {
        ctx.fillRect(px, p.y + 2, 1.5, p.height - 4);
      }
    }
  }

  drawWindRotors(ctx, rotors, windVector = { x: 0.2, y: 0 }) {
    const speedFactor = 1.8 + Math.abs(windVector.x) * 4;
    const dir = windVector.x >= 0 ? 1 : -1;

    for (const r of rotors) {
      ctx.save();
      ctx.translate(r.x, r.y);

      // Outer brass housing ring
      ctx.strokeStyle = "rgba(201, 161, 90, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius + 4, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating blades
      ctx.rotate(this.time * speedFactor * dir + (r.phase || 0));
      const blades = r.blades || 4;
      for (let i = 0; i < blades; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / blades);
        ctx.fillStyle = i % 2 === 0 ? "#c9a15a" : "#6ec6ca";
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(r.radius, -8);
        ctx.lineTo(r.radius, 5);
        ctx.lineTo(0, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Center hub
      ctx.fillStyle = "#2b1f16";
      ctx.strokeStyle = "#e09f5a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  drawGroundLane(ctx) {
    const floorY = this.height - 64;
    const grad = ctx.createLinearGradient(0, floorY, 0, this.height);
    grad.addColorStop(0, "#6f472b");
    grad.addColorStop(0.25, "#4a2e1b");
    grad.addColorStop(1, "#22150d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, floorY, this.width, 64);

    // Top plank highlight & brass seam
    ctx.fillStyle = "rgba(201, 161, 90, 0.5)";
    ctx.fillRect(0, floorY, this.width, 2);

    // Vertical floor plank joints
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    for (let x = 0; x < this.width; x += 80) {
      ctx.fillRect(x, floorY + 2, 2, 62);
    }
  }

  drawMotes(ctx) {
    for (const mote of this.motes) {
      ctx.fillStyle = `rgba(255, 232, 186, ${mote.alpha})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
