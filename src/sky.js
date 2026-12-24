const DESIGN_WIDTH = 480;
const DESIGN_HEIGHT = 640;

function cloud(ctx, x, y, scale, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(0, 7, 42, 15, 0, 0, Math.PI * 2);
  ctx.ellipse(-18, 1, 18, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(3, -7, 23, 24, 0, 0, Math.PI * 2);
  ctx.ellipse(25, 2, 19, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSky(ctx, width, height, time) {
  ctx.save();
  ctx.scale(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);

  const sky = ctx.createLinearGradient(0, 0, 0, DESIGN_HEIGHT);
  sky.addColorStop(0, "#68c5f4");
  sky.addColorStop(0.55, "#a9e7fa");
  sky.addColorStop(1, "#e4f9ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

  const sunGlow = ctx.createRadialGradient(375, 105, 18, 375, 105, 104);
  sunGlow.addColorStop(0, "rgba(255, 246, 190, .7)");
  sunGlow.addColorStop(1, "rgba(255, 246, 190, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(265, 0, 215, 220);

  ctx.save();
  ctx.translate(375, 105);
  ctx.rotate(time * 0.00006);
  for (let ray = 0; ray < 12; ray += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = "rgba(255, 222, 113, .55)";
    ctx.beginPath();
    ctx.ellipse(0, -49, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#ffe58f";
  ctx.beginPath();
  ctx.arc(375, 105, 35, 0, Math.PI * 2);
  ctx.fill();

  cloud(ctx, 93 + Math.sin(time * 0.00016) * 11, 142, 0.87, 0.88);
  cloud(ctx, 285 + Math.sin(time * 0.00012 + 1) * 14, 244, 0.65, 0.72);
  cloud(ctx, 22 + Math.sin(time * 0.0001 + 2) * 9, 345, 0.75, 0.68);

  const farMountains = ctx.createLinearGradient(0, 365, 0, 510);
  farMountains.addColorStop(0, "#9cd9df");
  farMountains.addColorStop(1, "#b7e7e3");
  ctx.fillStyle = farMountains;
  ctx.beginPath();
  ctx.moveTo(0, 445);
  ctx.lineTo(92, 343);
  ctx.lineTo(143, 397);
  ctx.lineTo(220, 318);
  ctx.lineTo(309, 420);
  ctx.lineTo(391, 342);
  ctx.lineTo(480, 424);
  ctx.lineTo(480, 535);
  ctx.lineTo(0, 535);
  ctx.closePath();
  ctx.fill();

  const nearMountains = ctx.createLinearGradient(0, 445, 0, 590);
  nearMountains.addColorStop(0, "#74c9b3");
  nearMountains.addColorStop(1, "#9adbb4");
  ctx.fillStyle = nearMountains;
  ctx.beginPath();
  ctx.moveTo(0, 497);
  ctx.lineTo(62, 433);
  ctx.lineTo(121, 474);
  ctx.lineTo(195, 407);
  ctx.lineTo(273, 484);
  ctx.lineTo(361, 417);
  ctx.lineTo(425, 480);
  ctx.lineTo(480, 444);
  ctx.lineTo(480, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
