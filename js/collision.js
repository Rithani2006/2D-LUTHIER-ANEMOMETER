export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function resolvePlatformCollisions(entity, platforms, worldWidth, floorY) {
  entity.onGround = false;

  // World horizontal & top boundaries
  if (entity.x < 0) {
    entity.x = 0;
    entity.vx = 0;
  } else if (entity.x + entity.width > worldWidth) {
    entity.x = worldWidth - entity.width;
    entity.vx = 0;
  }

  if (entity.y < 0) {
    entity.y = 0;
    if (entity.vy < 0) entity.vy = 0;
  }

  // Platform collisions
  for (const plat of platforms) {
    if (!rectsOverlap(entity, plat)) continue;

    const prevBottom = entity.y + entity.height - entity.vy * 0.016;
    if (entity.vy >= 0 && prevBottom <= plat.y + 8) {
      entity.y = plat.y - entity.height;
      entity.vy = 0;
      entity.onGround = true;
    }
  }

  // Floor baseline fallback
  if (entity.y + entity.height >= floorY) {
    entity.y = floorY - entity.height;
    entity.vy = 0;
    entity.onGround = true;
  }
}
