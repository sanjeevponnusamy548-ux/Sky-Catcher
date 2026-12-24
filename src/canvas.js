import { drawSky } from "./sky.js";

export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 640;

export function createCanvas(canvas) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("Sky Catcher needs a browser with HTML5 Canvas support.");
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(width / GAME_WIDTH, 0, 0, height / GAME_HEIGHT, 0, 0);
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    context,
    drawBackground(time) {
      drawSky(context, GAME_WIDTH, GAME_HEIGHT, time);
    },
    destroy() {
      observer.disconnect();
    }
  };
}
