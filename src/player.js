import { GAME_WIDTH } from "./canvas.js";

export function createPlayer() {
  const player = {
    x: GAME_WIDTH / 2,
    y: 536,
    radius: 25,
    speed: 330,
    direction: 0,
    targetX: GAME_WIDTH / 2,
    update(deltaTime, crosswind = 0) {
      if (this.direction !== 0) {
        this.x += this.direction * this.speed * deltaTime;
        this.targetX = this.x;
      } else {
        const distance = this.targetX - this.x;
        this.x += Math.sign(distance) * Math.min(Math.abs(distance), this.speed * deltaTime);
      }
      this.x += crosswind * deltaTime;
      this.x = Math.max(34, Math.min(GAME_WIDTH - 34, this.x));
    },
    draw(context, time) {
      const bob = Math.sin(time * 0.006) * 2;
      context.save();
      context.translate(this.x, this.y + bob);

      context.fillStyle = "rgba(45, 114, 132, .16)";
      context.beginPath();
      context.ellipse(0, 27, 24, 6, 0, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#ffad55";
      context.beginPath();
      context.ellipse(-23, 3, 9, 15, -0.5, 0, Math.PI * 2);
      context.ellipse(23, 3, 9, 15, 0.5, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#ffe08a";
      context.beginPath();
      context.ellipse(0, 0, 24, 27, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#fff1bd";
      context.beginPath();
      context.ellipse(-7, 5, 11, 14, -0.2, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#29465b";
      context.beginPath();
      context.ellipse(-8, -4, 2.8, 4, 0, 0, Math.PI * 2);
      context.ellipse(8, -4, 2.8, 4, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(255, 121, 127, .7)";
      context.beginPath();
      context.ellipse(-15, 5, 4, 2.5, 0, 0, Math.PI * 2);
      context.ellipse(15, 5, 4, 2.5, 0, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#ff9860";
      context.beginPath();
      context.moveTo(-5, 3);
      context.lineTo(0, 9);
      context.lineTo(5, 3);
      context.closePath();
      context.fill();

      context.strokeStyle = "#e89a4c";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-7, 25);
      context.lineTo(-8, 31);
      context.moveTo(7, 25);
      context.lineTo(8, 31);
      context.stroke();
      context.restore();
    }
  };

  return player;
}
