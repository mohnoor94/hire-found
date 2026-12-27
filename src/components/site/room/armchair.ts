import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** A low, blocky, soft armchair, like the one she sits in on stage. */
export function armchair() {
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.1) =>
    new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
  return mergeGeometries([
    box(0.7, 0.3, 0.74, 0, 0.21, 0.06),
    box(0.64, 0.17, 0.66, 0, 0.42, 0.09, 0.08),
    box(0.23, 0.62, 0.86, -0.42, 0.35, 0.02),
    box(0.23, 0.62, 0.86, 0.42, 0.35, 0.02),
    box(1.06, 0.84, 0.25, 0, 0.46, -0.36, 0.11),
  ])!;
}

/** Small loops of wool, drawn once. */
export function wool() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext("2d")!;
  ink.fillStyle = "#777";
  ink.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const shade = 90 + Math.random() * 165;
    ink.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ink.lineWidth = 2;
    ink.beginPath();
    ink.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 0, 5);
    ink.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}
