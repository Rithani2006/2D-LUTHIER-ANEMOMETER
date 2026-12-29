export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function resolveSolidCollisions(entity, solids) {
  for (const box of solids) {
    if (!rectsOverlap(entity, box)) continue;

    const overlapLeft = entity.x + entity.width - box.x;
    const overlapRight = box.x + box.width - entity.x;
    const overlapTop = entity.y + entity.height - box.y;
    const overlapBottom = box.y + box.height - entity.y;

    const minOverlap = Math.min(
      overlapLeft,
      overlapRight,
      overlapTop,
      overlapBottom
    );

    if (minOverlap === overlapTop && entity.vy >= 0) {
      entity.y = box.y - entity.height;
      entity.vy = 0;
      entity.onGround = true;
    } else if (minOverlap === overlapBottom && entity.vy < 0) {
      entity.y = box.y + box.height;
      entity.vy = 0;
    } else if (minOverlap === overlapLeft) {
      entity.x = box.x - entity.width;
      if (entity.vx > 0) entity.vx = 0;
    } else if (minOverlap === overlapRight) {
      entity.x = box.x + box.width;
      if (entity.vx < 0) entity.vx = 0;
    }
  }
}

export function resolvePlatformCollisions(
  entity,
  platforms,
  worldWidth,
  floorY,
  solids = []
) {
  entity.onGround = false;

  // Platform top-surface landings
  for (const plat of platforms) {
    if (!rectsOverlap(entity, plat)) continue;

    const prevBottom = entity.y + entity.height - entity.vy * 0.016;
    if (entity.vy >= 0 && prevBottom <= plat.y + 10) {
      entity.y = plat.y - entity.height;
      entity.vy = 0;
      entity.onGround = true;
    }
  }

  // Solid obstacle collisions (benches, machinery/towers)
  resolveSolidCollisions(entity, solids);

  // Workshop outer wall boundaries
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

  // Floor baseline
  if (entity.y + entity.height >= floorY) {
    entity.y = floorY - entity.height;
    entity.vy = 0;
    entity.onGround = true;
  }
}
