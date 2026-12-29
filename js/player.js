import { GAME_CONFIG } from "./config.js";

export class Player {
  constructor(spawn = { x: 80, y: 420 }) {
    this.width = 32;
    this.height = 48;
    this.speed = 260;
    this.jumpForce = -420;
    this.onGround = false;
    this.reset(spawn);
  }

  reset(spawn) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
  }

  update(dt, keys, windVector = { x: 0, y: 0 }) {
    const moveDir =
      (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) -
      (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0);

    this.vx = moveDir * this.speed + windVector.x * 40;

    if (
      (keys.has("ArrowUp") || keys.has("KeyW") || keys.has("Space")) &&
      this.onGround
    ) {
      this.vy = this.jumpForce;
      this.onGround = false;
    }

    this.vy = Math.min(
      this.vy + GAME_CONFIG.physics.gravity * 60 * dt * 16 + windVector.y * 20,
      GAME_CONFIG.physics.maxFallSpeed * 60
    );

    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  render(ctx) {
    ctx.fillStyle = "#e09f5a";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Simple brass scarf/trim accent
    ctx.fillStyle = "#6ec6ca";
    ctx.fillRect(this.x + 4, this.y + 10, this.width - 8, 6);
  }
}
