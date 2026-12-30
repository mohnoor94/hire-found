import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { wool } from "../site/room/armchair";

/**
 * Noor's chair. Its shell is ن, the first letter of نور: a bowl, thick at the
 * bottom and lighter at the tips. The dot above it is the lamp, which the page
 * draws. From the front it is the letter, and from any other side it is a chair.
 */
const POINTS = 72;
/** The middle of the stroke, from the left tip, down through the bowl, to the right tip. */
function stroke(t: number) {
  const angle = THREE.MathUtils.lerp(180, 374, t) * (Math.PI / 180);
  // A little squarer than a circle, so the tips stand up like arms.
  const square = (value: number) => Math.sign(value) * Math.abs(value) ** 0.86;
  return {
    x: square(Math.cos(angle)) * 0.92,
    y: square(Math.sin(angle)) * 0.98 + 1.16,
    // Heaviest a little after the bottom, as a pen would leave it.
    half: 0.125 + 0.115 * Math.sin(Math.PI * t) ** 1.3 + 0.03 * t,
  };
}

/** Upholstery: every edge rounded, no facets along the curve, and wool the same size on every side. */
function soft(shape: THREE.Shape, options: THREE.ExtrudeGeometryOptions) {
  const cloth = toCreasedNormals(new THREE.ExtrudeGeometry(shape, options), 0.9);
  const { position, normal, uv } = cloth.attributes;
  for (let i = 0; i < position.count; i += 3) {
    // Each triangle takes its wool from the side it faces most.
    const side = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs);
    const most = side.indexOf(Math.max(...side));
    for (let corner = i; corner < i + 3; corner++) {
      const [x, y, z] = [position.getX(corner), position.getY(corner), position.getZ(corner)];
      uv.setXY(corner, most === 0 ? z : x, most === 1 ? z : y);
    }
  }
  return cloth;
}

function shell() {
  const left: THREE.Vector2[] = [];
  const right: THREE.Vector2[] = [];
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    const { x, y, half } = stroke(t);
    const a = stroke(t - 0.001);
    const b = stroke(t + 0.001);
    const along = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    left.push(new THREE.Vector2(x - along.y * half, y + along.x * half));
    right.push(new THREE.Vector2(x + along.y * half, y - along.x * half));
  }
  // Round tips.
  const tip = (t: number, from: number) => {
    const { x, y, half } = stroke(t);
    const a = stroke(t - 0.001);
    const b = stroke(t + 0.001);
    const turn = Math.atan2(b.y - a.y, b.x - a.x);
    return Array.from({ length: 23 }, (_, i) => {
      const angle = turn + from - ((i + 1) / 24) * Math.PI;
      return new THREE.Vector2(x + Math.cos(angle) * half, y + Math.sin(angle) * half);
    });
  };
  const outline = [...left, ...tip(1, Math.PI / 2), ...right.reverse(), ...tip(0, -Math.PI / 2)];
  const bevel = 0.07;
  return soft(new THREE.Shape(outline), {
    depth: 1.02,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
  }).translate(0, 0, -0.51);
}

/** The back of the chair fills the bowl, just below the tips. */
function back() {
  const shape = new THREE.Shape();
  const at = (t: number) => {
    const { x, y } = stroke(t);
    return [x, y] as const;
  };
  shape.moveTo(...at(0.04));
  for (let i = 1; i <= 40; i++) shape.lineTo(...at(0.04 + (i / 40) * 0.92));
  shape.quadraticCurveTo(0, 1.5, ...at(0.04));
  return soft(shape, {
    depth: 0.12,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelOffset: -0.05,
    bevelSegments: 4,
    curveSegments: 24,
  }).translate(0, 0, -0.44);
}

/** The cushion lies in the bowl and takes its shape. */
function cushion() {
  const shape = new THREE.Shape();
  // Level across the top. Its ends are hidden inside the arms.
  let first = true;
  for (let t = 0; t <= 1; t += 1 / 160) {
    const { x, y, half } = stroke(t);
    if (y > 0.74) continue;
    const top = y + half * 0.8;
    if (first) shape.moveTo(x, top);
    else shape.lineTo(x * 0.97, top);
    first = false;
  }
  shape.closePath();
  return soft(shape, {
    depth: 0.6,
    bevelThickness: 0.12,
    bevelSize: 0.11,
    bevelOffset: -0.05,
    bevelSegments: 6,
  }).translate(0, 0, -0.3);
}

export function noonScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(17, 1, 0.1, 40);
  camera.position.set(0, 1.55, 8.6);
  camera.lookAt(0, 1.02, 0);

  const air = new THREE.HemisphereLight("#fff6e4", "#8c3a4a", 2);
  scene.add(air);
  const lamp = new THREE.DirectionalLight("#fff0d0", 2.7);
  lamp.position.set(0.3, 6, 4.2);
  scene.add(lamp);

  const bumps = wool();
  const cloth = (color: string, repeat: number) => {
    const map = bumps.clone();
    map.repeat.set(repeat, repeat);
    return new THREE.MeshStandardMaterial({ color, roughness: 1, bumpMap: map, bumpScale: 0.9 });
  };
  const light = cloth("#ffe588", 3.4);
  const dark = cloth("#5e1238", 3.4);
  const seat = cloth("#7a1a49", 3.4);
  const chair = new THREE.Group();
  chair.add(
    new THREE.Mesh(shell(), light),
    new THREE.Mesh(back(), dark),
    new THREE.Mesh(cushion(), seat),
  );
  scene.add(chair);

  return {
    resize(width: number, height: number, ratio: number) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    /** `turn` spins the chair on the spot and `rock` rolls it on its round bottom, in radians. `on` is the lamp, 0 to 1. */
    draw(turn: number, rock = 0, on = 1) {
      air.intensity = 0.55 + 1.45 * on;
      lamp.intensity = 0.35 + 2.75 * on;
      chair.rotation.set(0, turn, 0);
      chair.rotateZ(rock);
      renderer.render(scene, camera);
    },
    dispose() {
      chair.children.forEach((part) => (part as THREE.Mesh).geometry.dispose());
      [light, dark, seat].forEach((material) => {
        material.bumpMap?.dispose();
        material.dispose();
      });
      bumps.dispose();
      renderer.dispose();
    },
  };
}
