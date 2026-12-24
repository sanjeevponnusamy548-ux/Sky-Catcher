export const LEVELS = {
  1: {
    name: "Cloud Meadow",
    tutorialTarget: 50,
    targetScore: 150,
    duration: 90,
    baseSpeed: 82,
    speedIncrease: 28,
    speedVariation: 18,
    fallAcceleration: 5,
    spawnInterval: 1.35,
    spawnIntervalReduction: 0.35,
    hazardChance: 0.18,
    powerupChance: 0.045,
    obstacles: [
      { x: 104, y: 430, scale: 0.75 },
      { x: 376, y: 367, scale: 0.62 }
    ]
  },
  2: {
    name: "Windy Heights",
    duration: 90,
    baseSpeed: 138,
    speedIncrease: 58,
    speedVariation: 34,
    fallAcceleration: 12,
    spawnInterval: 0.62,
    spawnIntervalReduction: 0.18,
    hazardChance: 0.38,
    powerupChance: 0.065,
    targets: { star: 60, gift: 75 },
    dynamicHazards: true,
    dynamicCollectibles: true,
    crosswind: 24,
    obstacles: [
      { x: 138, y: 424, scale: 0.62, amplitude: 24, frequency: 0.42, phase: 0 },
      { x: 350, y: 342, scale: 0.7, amplitude: 30, frequency: 0.36, phase: Math.PI }
    ]
  }
};

export function getObstacleX(obstacle, time) {
  return obstacle.x + Math.sin(time * (obstacle.frequency || 0) + (obstacle.phase || 0)) * (obstacle.amplitude || 0);
}

export function drawLevelObstacles(context, levelNumber, time = 0) {
  const level = LEVELS[levelNumber];
  if (!level) return;

  for (const obstacle of level.obstacles) {
    context.save();
    context.translate(getObstacleX(obstacle, time), obstacle.y);
    context.scale(obstacle.scale, obstacle.scale);

    context.fillStyle = "rgba(57, 111, 130, .2)";
    context.beginPath();
    context.ellipse(0, 14, 43, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#8195a3";
    context.beginPath();
    context.moveTo(-26, 4);
    context.lineTo(-15, 20);
    context.lineTo(13, 23);
    context.lineTo(27, 6);
    context.closePath();
    context.fill();
    context.fillStyle = "#fffdf1";
    context.beginPath();
    context.ellipse(-20, 1, 16, 11, 0, 0, Math.PI * 2);
    context.ellipse(0, -4, 22, 16, 0, 0, Math.PI * 2);
    context.ellipse(21, 2, 15, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}
