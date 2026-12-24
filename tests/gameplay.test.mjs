import assert from "node:assert/strict";
import test from "node:test";
import { resolveCollisions } from "../src/collisions.js";
import { createPlayer } from "../src/player.js";
import { updateWorld } from "../src/physics.js";
import { activatePowerup, createPowerUpState, updatePowerups } from "../src/powerups.js";
import { getObstacleX, LEVELS } from "../src/levels.js";
import { advanceTimer, getNextLevel, isLevelComplete } from "../src/progression.js";

function withRandom(values, run) {
  const original = Math.random;
  let index = 0;
  Math.random = () => values[index++ % values.length];
  try {
    return run();
  } finally {
    Math.random = original;
  }
}

test("collectibles award distinct points and bonus doubles caught score", () => {
  const player = createPlayer();
  const world = {
    items: [
      { kind: "collectible", type: "star", x: player.x, y: player.y + 22, radius: 15 },
      { kind: "collectible", type: "gift", x: player.x, y: player.y + 22, radius: 15 }
    ]
  };
  const result = resolveCollisions(world, player, [], { bonusActive: true });

  assert.equal(result.score, 90);
  assert.deepEqual(result.catches.map((item) => item.points).sort(), [40, 50]);
  assert.equal(world.items.length, 0);
});

test("shield prevents hazard damage and ordinary hazards cost one life", () => {
  const player = createPlayer();
  const makeWorld = () => ({
    items: [{ kind: "hazard", type: "bomb", x: player.x, y: player.y + 22, radius: 18 }]
  });

  assert.equal(resolveCollisions(makeWorld(), player, []).damage, 1);
  assert.equal(resolveCollisions(makeWorld(), player, [], { shieldActive: true }).damage, 0);
});

test("power-ups expire and reject unknown types", () => {
  const state = createPowerUpState();
  activatePowerup("slow", state);
  updatePowerups(state, 2.5);
  assert.equal(state.slow, 4.5);
  updatePowerups(state, 10);
  assert.equal(state.slow, 0);
  assert.throws(() => activatePowerup("unknown", state), RangeError);
});

test("level one tutorial spawn is safe and static islands deflect falling items", () => {
  withRandom([0.9], () => {
    const world = { items: [], elapsed: 0, spawnTimer: 0 };
    updateWorld(world, 0.01, { levelNumber: 1, allowHazards: false });
    assert.equal(world.items[0].kind, "collectible");
  });

  const world = {
    items: [{ kind: "collectible", type: "coin", x: 104, y: 425, radius: 15, speed: 80, rotation: 0 }],
    elapsed: 0,
    spawnTimer: 1
  };
  updateWorld(world, 0.01, { levelNumber: 1, allowHazards: false });
  assert.notEqual(world.items[0].x, 104);
  assert.ok(world.items[0].y > 430);
});

test("level two has independent star and gift goals and predictable moving lanes", () => {
  assert.deepEqual(LEVELS[2].targets, { star: 60, gift: 75 });
  assert.notEqual(getObstacleX(LEVELS[2].obstacles[0], 0), getObstacleX(LEVELS[2].obstacles[0], 1));

  withRandom([0.5, 0.5, 0.9, 0.1, 0, 0.5, 0.5, 0.5], () => {
    const world = { items: [], elapsed: 0, spawnTimer: 0 };
    updateWorld(world, 0.01, { levelNumber: 2, allowHazards: true });
    assert.equal(world.items[0].kind, "hazard");
    assert.ok(world.items[0].motion);
    const previousX = world.items[0].x;
    updateWorld(world, 0.1, { levelNumber: 2, allowHazards: true });
    assert.notEqual(world.items[0].x, previousX);
  });
});

test("player movement clamps inside the playfield", () => {
  const player = createPlayer();
  player.direction = 1;
  player.update(3);
  assert.equal(player.x, 446);
  player.direction = -1;
  player.update(3);
  assert.equal(player.x, 34);
});

test("countdown expires at zero without going negative", () => {
  assert.equal(advanceTimer(12, 0.25), 11.75);
  assert.equal(advanceTimer(0.1, 0.5), 0);
  assert.throws(() => advanceTimer(-1, 0.2), RangeError);
});

test("levels require their own goals and level one unlocks level two", () => {
  assert.equal(isLevelComplete(1, 149, {}), false);
  assert.equal(isLevelComplete(1, 150, {}), true);
  assert.equal(isLevelComplete(2, 60, { star: 60 }), false);
  assert.equal(isLevelComplete(2, 60, { star: 60, gift: 75 }), true);
  assert.equal(getNextLevel(1), 2);
  assert.equal(getNextLevel(2), null);
});
