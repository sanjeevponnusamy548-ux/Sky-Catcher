import { getBasketBounds, createCatchEffect } from "./basket.js";
import { collectibleColor } from "./collectibles.js";

const POINTS = { star: 20, coin: 10, apple: 15, gift: 25 };

function overlapsBasket(item, bounds) {
  const nearestX = Math.max(bounds.left, Math.min(item.x, bounds.right));
  const nearestY = Math.max(bounds.top, Math.min(item.y, bounds.bottom));
  const dx = item.x - nearestX;
  const dy = item.y - nearestY;
  return dx * dx + dy * dy <= item.radius * item.radius;
}

export function resolveCollisions(world, player, effects) {
  const bounds = getBasketBounds(player);
  let score = 0;
  let damage = 0;
  const catches = [];

  for (let index = world.items.length - 1; index >= 0; index -= 1) {
    const item = world.items[index];
    if (!overlapsBasket(item, bounds)) continue;

    if (item.kind === "hazard") {
      damage += 1;
      createCatchEffect(effects, item.x, item.y, "#ff786e");
    } else {
      const points = POINTS[item.type];
      score += points;
      catches.push({ x: item.x, y: item.y, points, type: item.type });
      createCatchEffect(effects, item.x, item.y, collectibleColor(item.type));
    }
    world.items.splice(index, 1);
  }

  return { score, damage, catches };
}
