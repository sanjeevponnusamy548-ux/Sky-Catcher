import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { COLLECTIBLE_TYPES, createCollectible } from "./collectibles.js";
import { HAZARD_TYPES, createHazard } from "./hazards.js";

export function createWorld() {
  return { items: [], elapsed: 0, spawnTimer: 0.55 };
}

function spawnItem(world, allowHazards) {
  const difficulty = Math.min(1, world.elapsed / 90);
  const x = 28 + Math.random() * (GAME_WIDTH - 56);
  const speed = 105 + difficulty * 55 + Math.random() * 32;

  if (allowHazards && Math.random() < 0.24) {
    const type = HAZARD_TYPES[Math.floor(Math.random() * HAZARD_TYPES.length)];
    world.items.push(createHazard(x, -24, type, speed));
  } else {
    const type = COLLECTIBLE_TYPES[Math.floor(Math.random() * COLLECTIBLE_TYPES.length)];
    world.items.push(createCollectible(x, -24, type, speed));
  }
}

export function updateWorld(world, deltaTime, { allowHazards = true } = {}) {
  world.elapsed += deltaTime;
  const difficulty = Math.min(1, world.elapsed / 90);
  world.spawnTimer -= deltaTime;

  if (world.spawnTimer <= 0) {
    spawnItem(world, allowHazards);
    world.spawnTimer += 0.95 - difficulty * 0.3;
  }

  for (const item of world.items) {
    item.speed += 18 * deltaTime;
    item.y += item.speed * deltaTime;
    item.rotation += (item.kind === "hazard" ? 0.75 : 0.35) * deltaTime;
  }

  for (let index = world.items.length - 1; index >= 0; index -= 1) {
    if (world.items[index].y > GAME_HEIGHT + 35) world.items.splice(index, 1);
  }
}
