export function getBasketBounds(player) {
  return {
    left: player.x - 29,
    right: player.x + 29,
    top: player.y + 16,
    bottom: player.y + 46
  };
}

export function drawBasket(context, player) {
  const top = player.y + 20;
  context.save();
  context.translate(player.x, top);

  context.fillStyle = "#b86f3e";
  context.beginPath();
  context.moveTo(-25, 2);
  context.lineTo(25, 2);
  context.lineTo(19, 26);
  context.quadraticCurveTo(0, 34, -19, 26);
  context.closePath();
  context.fill();

  context.strokeStyle = "#f3bd72";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-20, 7);
  context.quadraticCurveTo(0, 15, 20, 7);
  context.moveTo(-17, 16);
  context.quadraticCurveTo(0, 23, 17, 16);
  context.moveTo(-12, 25);
  context.quadraticCurveTo(0, 29, 12, 25);
  context.stroke();

  context.strokeStyle = "#ffe1a3";
  context.lineWidth = 5;
  context.beginPath();
  context.ellipse(0, 3, 26, 7, 0, 0, Math.PI);
  context.stroke();
  context.restore();
}

export function createCatchEffect(effects, x, y, color) {
  for (let index = 0; index < 9; index += 1) {
    const angle = (Math.PI * 2 * index) / 9;
    const speed = 42 + (index % 3) * 13;
    effects.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.42,
      color
    });
  }
}

export function updateCatchEffects(effects, deltaTime) {
  for (let index = effects.length - 1; index >= 0; index -= 1) {
    const particle = effects[index];
    particle.life -= deltaTime;
    particle.x += particle.vx * deltaTime;
    particle.y += particle.vy * deltaTime;
    if (particle.life <= 0) effects.splice(index, 1);
  }
}

export function drawCatchEffects(context, effects) {
  for (const particle of effects) {
    context.globalAlpha = Math.min(1, particle.life / 0.2);
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, 3.2, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}
