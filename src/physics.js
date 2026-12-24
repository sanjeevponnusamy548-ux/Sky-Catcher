import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { COLLECTIBLE_TYPES, createCollectible } from "./collectibles.js";
import { HAZARD_TYPES, createHazard } from "./hazards.js";
import { getObstacleX, LEVELS } from "./levels.js";
import { createPowerup } from "./powerups.js";

export function createWorld() {
  return { items: [], elapsed: 0, spawnTimer: 0.55 };
}

function spawnItem(world, settings, difficulty) {
  const { config, allowHazards } = settings;
  const x = 28 + Math.random() * (GAME_WIDTH - 56);
  const speed = config.baseSpeed + difficulty * config.speedIncrease + Math.random() * config.speedVariation;

  if (Math.random() < config.powerupChance) {
    const powerups = ["shield", "bonus", "slow"];
    const type = powerups[Math.floor(Math.random() * powerups.length)];
    world.items.push(createPowerup(x, -24, type, speed));
  } else if (allowHazards && Math.random() < config.hazardChance) {
    const type = HAZARD_TYPES[Math.floor(Math.random() * HAZARD_TYPES.length)];
    const hazard = createHazard(x, -24, type, speed);
    if (config.dynamicHazards) {
      hazard.motion = {
        originX: x,
        amplitude: 28 + Math.random() * 14,
        frequency: 1 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2
      };
    }
    world.items.push(hazard);
  } else {
    const type = COLLECTIBLE_TYPES[Math.floor(Math.random() * COLLECTIBLE_TYPES.length)];
    const collectible = createCollectible(x, -24, type, speed);
    if (config.dynamicCollectibles) {
      collectible.motion = {
        originX: x,
        amplitude: 18 + Math.random() * 22,
        frequency: 0.8 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2
      };
    }
    world.items.push(collectible);
  }
}

export function updateWorld(world, deltaTime, { levelNumber = 1, allowHazards = true } = {}) {
  world.elapsed += deltaTime;
  const config = LEVELS[levelNumber];
  if (!config) throw new RangeError(`Unknown Sky Catcher level: ${levelNumber}`);
  const settings = { config, allowHazards };
  const difficulty = Math.min(1, world.elapsed / config.duration);
  world.spawnTimer -= deltaTime;

  if (world.spawnTimer <= 0) {
    spawnItem(world, settings, difficulty);
    world.spawnTimer += config.spawnInterval - difficulty * config.spawnIntervalReduction;
  }

  for (const item of world.items) {
    item.age = (item.age || 0) + deltaTime;
    item.speed += config.fallAcceleration * deltaTime;
    item.y += item.speed * deltaTime;
    item.rotation += (item.kind === "hazard" ? 0.75 : 0.35) * deltaTime;
    if (item.motion) {
      const movingX = item.motion.originX + Math.sin(item.age * item.motion.frequency + item.motion.phase) * item.motion.amplitude;
      item.x = Math.max(item.radius, Math.min(GAME_WIDTH - item.radius, movingX));
    }

    for (const obstacle of config.obstacles) {
      const obstacleX = getObstacleX(obstacle, world.elapsed);
      const overlapX = Math.abs(item.x - obstacleX) < 32 * obstacle.scale + item.radius;
      const overlapY = item.y >= obstacle.y - 7 && item.y <= obstacle.y + 15 * obstacle.scale;
      if (!overlapX || !overlapY) continue;

      const direction = item.x < obstacleX ? -1 : 1;
      item.x = Math.max(item.radius, Math.min(GAME_WIDTH - item.radius, obstacleX + direction * (40 * obstacle.scale + item.radius)));
      item.y = obstacle.y + 18 * obstacle.scale + item.radius;
      if (item.motion) {
        item.motion.originX = item.x;
        item.motion.phase = item.age * item.motion.frequency;
      }
    }
  }

  for (let index = world.items.length - 1; index >= 0; index -= 1) {
    if (world.items[index].y > GAME_HEIGHT + 35) world.items.splice(index, 1);
  }
}
