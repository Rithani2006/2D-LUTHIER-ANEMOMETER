import assert from "node:assert/strict";
import { LEVELS } from "../js/levels/index.js";
import { AnemometerMachine } from "../js/anemometer.js";
import { StringTensionObstacle } from "../js/obstacles.js";
import { rectsOverlap, resolvePlatformCollisions } from "../js/collision.js";

console.log("Running Luthier Anemometer verification suite...\n");

// 1. Verify all 4 levels and their unique objectives
assert.equal(LEVELS.length, 4, "Expected exactly 4 playable levels");
const expectedNames = [
  "Calm Workshop",
  "Split Workshop",
  "Dissonant Workshop",
  "Master Workshop",
];

LEVELS.forEach((level, idx) => {
  assert.equal(level.id, idx + 1, `Level ${idx + 1} id mismatch`);
  assert.equal(level.name, expectedNames[idx], `Level ${idx + 1} name mismatch`);
  assert.ok(level.targetWindSpeed > 0, `Level ${idx + 1} missing targetWindSpeed`);
  assert.ok(level.timeLimit > 0, `Level ${idx + 1} missing timeLimit`);
  assert.ok(level.anemometers.length >= 2, `Level ${idx + 1} needs anemometers`);

  // 2. Verify every anemometer machine is independently adjustable & gauge-responsive
  const machines = level.anemometers.map((cfg) => new AnemometerMachine(cfg));
  for (const m of machines) {
    const startAngle = m.rotorAngle;
    m.adjustAngle(15);
    assert.notEqual(m.rotorAngle, startAngle, `Level ${level.id} rotor angle did not update`);
    m.update(0.1, level.windVector);
    assert.ok(m.windSpeed >= 0 && m.windSpeed <= 40, `Level ${level.id} windSpeed out of range`);
  }

  // 3. Verify dissonant string barriers
  const barriers = (level.hazards || []).map((h) => new StringTensionObstacle(h));
  for (const b of barriers) {
    const initial = b.timer;
    b.update(1);
    assert.ok(b.timer < initial, `Level ${level.id} obstacle timer did not decrement`);
    b.resolve();
    assert.equal(b.resolved, true, `Level ${level.id} obstacle did not resolve`);
  }

  console.log(
    `✓ Level ${level.id} (${level.name}): ${machines.length} towers, ${barriers.length} string barriers, target ${level.targetWindSpeed} m/s, timer ${level.timeLimit}s`
  );
});

// 4. Verify workshop boundary & solid collision clamping
const dummyPlayer = { x: -20, y: -10, width: 34, height: 54, vx: -50, vy: -50, onGround: false };
resolvePlatformCollisions(dummyPlayer, [], 960, 476, []);
assert.equal(dummyPlayer.x, 0, "Left boundary clamp failed");
assert.equal(dummyPlayer.y, 0, "Top boundary clamp failed");

const box = { x: 200, y: 400, width: 50, height: 50 };
assert.equal(rectsOverlap({ x: 210, y: 410, width: 30, height: 30 }, box), true);
assert.equal(rectsOverlap({ x: 0, y: 0, width: 30, height: 30 }, box), false);

console.log("\n✓ Collision boundaries & AABB overlap checks passed.");
console.log("All checks passed!");
