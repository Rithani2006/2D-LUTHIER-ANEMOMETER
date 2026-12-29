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

  update(dt, input, windVector = { x: 0, y: 0 }) {
    const moveRight = input.isDown("ArrowRight") || input.isDown("KeyD") ? 1 : 0;
    const moveLeft = input.isDown("ArrowLeft") || input.isDown("KeyA") ? 1 : 0;
    const moveDir = moveRight - moveLeft;

    this.vx = moveDir * this.speed + windVector.x * 40;

    const jumpPressed =
      input.isDown("ArrowUp") || input.isDown("KeyW") || input.isDown("Space");

    if (jumpPressed && this.onGround) {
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

  draw(ctx) {
    ctx.fillStyle = "#e09f5a";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Brass scarf/trim accent
    ctx.fillStyle = "#6ec6ca";
    ctx.fillRect(this.x + 4, this.y + 10, this.width - 8, 6);
  }
}
