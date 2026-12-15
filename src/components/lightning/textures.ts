// Canvas-drawn textures for the lightning scene. Browser only: call from inside the Canvas.
import * as THREE from "three";

import { COLORS, mulberry32 } from "./scene-data";

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  return { canvas, ctx };
}

function finish(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Night sky, top to horizon. */
export function makeSkyTexture() {
  const { canvas, ctx } = makeCanvas(4, 512);
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(0.46, COLORS.horizon);
  gradient.addColorStop(1, COLORS.horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 512);
  return finish(canvas);
}

/** Speckled soil for the ground. */
export function makeSoilTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rand = mulberry32(11);
  ctx.fillStyle = "#8a8f9c";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i += 1) {
    const shade = 70 + Math.floor(rand() * 150);
    ctx.fillStyle = `rgba(${shade},${shade},${shade + 8},${0.25 + rand() * 0.45})`;
    const r = 0.5 + rand() * 2.2;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 60; i += 1) {
    ctx.fillStyle = `rgba(20,24,34,${0.08 + rand() * 0.12})`;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 12 + rand() * 40, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = finish(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(14, 14);
  texture.anisotropy = 8;
  return texture;
}

/** Soft round glow, used for clouds and the spark at the rod tip. */
export function makeGlowTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.45)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return finish(canvas);
}

/** Branching lines that spread from the centre, where the charge runs into the earth. */
export function makeVeinTexture() {
  const size = 1024;
  const { canvas, ctx } = makeCanvas(size, size);
  const rand = mulberry32(42);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#fff";
  ctx.shadowColor = "#fff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const walk = (x: number, y: number, angle: number, length: number, width: number) => {
    let cx = x;
    let cy = y;
    let dir = angle;
    const steps = Math.floor(length / 14);
    for (let i = 0; i < steps; i += 1) {
      dir += (rand() - 0.5) * 0.7;
      // Pull the direction back towards the original angle so branches keep heading outward.
      dir += (angle - dir) * 0.25;
      const nx = cx + Math.cos(dir) * 14;
      const ny = cy + Math.sin(dir) * 14;
      const w = width * (1 - (i / steps) * 0.7);
      ctx.lineWidth = w;
      ctx.shadowBlur = 6 + w * 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      cx = nx;
      cy = ny;
      if (width > 1.6 && rand() < 0.16) {
        walk(cx, cy, dir + (rand() > 0.5 ? 0.7 : -0.7), (steps - i) * 14 * 0.6, w * 0.6);
      }
    }
  };

  const arms = 11;
  for (let i = 0; i < arms; i += 1) {
    const angle = (i / arms) * Math.PI * 2 + (rand() - 0.5) * 0.3;
    walk(size / 2, size / 2, angle, size * (0.36 + rand() * 0.12), 5);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}
