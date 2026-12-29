import { GAME_CONFIG } from "./config.js";

export class Player {
  constructor(spawn = { x: 80, y: 410 }) {
    this.width = 34;
    this.height = 54;
    this.maxSpeed = 270;
    this.accel = 1800;
    this.friction = 1600;
    this.jumpForce = -430;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.facing = 1; // 1 = right, -1 = left
    this.animState = "idle"; // "idle" | "walk" | "interact"
    this.animTime = 0;
    this.interactTimer = 0;
    this.interactDuration = 0.45;

    this.reset(spawn);
  }

  reset(spawn) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facing = 1;
    this.animState = "idle";
    this.animTime = 0;
    this.interactTimer = 0;
  }

  triggerInteract() {
    this.interactTimer = this.interactDuration;
    this.animState = "interact";
  }

  update(dt, input, windVector = { x: 0, y: 0 }, frictionMode = "normal") {
    this.animTime += dt;

    const moveRight = input.isDown("ArrowRight") || input.isDown("KeyD") ? 1 : 0;
    const moveLeft = input.isDown("ArrowLeft") || input.isDown("KeyA") ? 1 : 0;
    const moveDir = moveRight - moveLeft;

    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    if (input.wasPressed("KeyE") || input.wasPressed("KeyF")) {
      this.triggerInteract();
    }

    if (this.interactTimer > 0) {
      this.interactTimer = Math.max(0, this.interactTimer - dt);
    }

    const speedScale = frictionMode === "high" ? 0.62 : 1;
    const activeFriction =
      frictionMode === "zero"
        ? 140
        : frictionMode === "high"
        ? 2900
        : this.friction;
    const activeMaxSpeed =
      (this.interactTimer > 0 ? this.maxSpeed * 0.45 : this.maxSpeed) * speedScale;
    const targetVx = moveDir * activeMaxSpeed + windVector.x * 35;

    if (moveDir !== 0) {
      if (this.vx < targetVx) {
        this.vx = Math.min(this.vx + this.accel * dt, targetVx);
      } else if (this.vx > targetVx) {
        this.vx = Math.max(this.vx - this.accel * dt, targetVx);
      }
    } else {
      const restVx = windVector.x * 20;
      if (this.vx < restVx) {
        this.vx = Math.min(this.vx + activeFriction * dt, restVx);
      } else if (this.vx > restVx) {
        this.vx = Math.max(this.vx - activeFriction * dt, restVx);
      }
    }

    const jumpPressed =
      input.wasPressed("ArrowUp") || input.wasPressed("KeyW") || input.wasPressed("Space");

    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (jumpPressed) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    this.vy = Math.min(
      this.vy + GAME_CONFIG.physics.gravity * 60 * dt * 16 + windVector.y * 20,
      GAME_CONFIG.physics.maxFallSpeed * 60
    );

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Animation state machine
    if (this.interactTimer > 0) {
      this.animState = "interact";
    } else if (Math.abs(moveDir) > 0) {
      this.animState = "walk";
    } else {
      this.animState = "idle";
    }
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  draw(ctx) {
    const cx = this.x + this.width / 2;
    const bottomY = this.y + this.height;

    const isWalking = this.animState === "walk";
    const isInteracting = this.animState === "interact";

    const breath = this.animState === "idle" ? Math.sin(this.animTime * 3.2) * 1.6 : 0;
    const stride = isWalking ? Math.sin(this.animTime * 12) * 7 : 0;
    const bob = isWalking ? Math.abs(Math.sin(this.animTime * 12)) * 2.5 : 0;
    const scarfWave = Math.sin(this.animTime * 6) * 3;

    ctx.save();
    ctx.translate(cx, bottomY);

    // Ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, -1, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flip horizontally based on facing direction
    ctx.scale(this.facing, 1);

    // Legs (boots)
    ctx.fillStyle = "#2b1d14";
    ctx.fillRect(-9 + stride * 0.6, -15, 7, 15);
    ctx.fillRect(2 - stride * 0.6, -15, 7, 15);

    // Body / coat + leather luthier apron
    const bodyY = -38 + breath - bob;
    ctx.fillStyle = "#3f5d6b";
    ctx.fillRect(-11, bodyY, 22, 24);

    // Leather apron
    ctx.fillStyle = "#8a532d";
    ctx.fillRect(-8, bodyY + 5, 16, 19);
    // Brass apron buckle
    ctx.fillStyle = "#c9a15a";
    ctx.fillRect(-3, bodyY + 12, 6, 4);

    // Flowing workshop scarf
    ctx.strokeStyle = "#6ec6ca";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, bodyY + 2);
    ctx.quadraticCurveTo(-16, bodyY + 5 + scarfWave, -22, bodyY + 11 - scarfWave * 0.6);
    ctx.stroke();

    // Head
    const headY = bodyY - 12;
    ctx.fillStyle = "#e8c3a0";
    ctx.beginPath();
    ctx.arc(0, headY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hair / workshop cap
    ctx.fillStyle = "#4d3221";
    ctx.beginPath();
    ctx.arc(0, headY - 2, 10.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-11, headY - 4, 24, 3);

    // Brass goggles on cap
    ctx.fillStyle = "#c9a15a";
    ctx.beginPath();
    ctx.arc(5, headY - 4, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6ec6ca";
    ctx.beginPath();
    ctx.arc(5, headY - 4, 2, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#1b1410";
    ctx.fillRect(4, headY, 2, 2.5);

    // Arm & interaction tool (brass tuning anemometer probe)
    ctx.save();
    ctx.translate(6, bodyY + 7);
    if (isInteracting) {
      ctx.rotate(-0.95);
    } else if (isWalking) {
      ctx.rotate(stride * 0.08);
    } else {
      ctx.rotate(0.15);
    }

    // Sleeve + hand
    ctx.fillStyle = "#3f5d6b";
    ctx.fillRect(-3, 0, 6, 13);
    ctx.fillStyle = "#e8c3a0";
    ctx.beginPath();
    ctx.arc(0, 14, 3, 0, Math.PI * 2);
    ctx.fill();

    if (isInteracting) {
      // Brass probe rod
      ctx.strokeStyle = "#c9a15a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, 28);
      ctx.stroke();

      // Resonant spark ring
      const pulse = 1 - this.interactTimer / this.interactDuration;
      ctx.strokeStyle = `rgba(110, 198, 202, ${1 - pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 28, 6 + pulse * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }
}
