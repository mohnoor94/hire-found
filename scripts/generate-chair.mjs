/**
 * Photographs the room's armchair for the rest of the page: turning round for
 * the video list, and set out in a small scene for each card.
 * Run: npm run generate:chair
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "http://chair.localhost/";
const html = `<!doctype html><script type="importmap">${JSON.stringify({
  imports: { three: "/node_modules/three/build/three.module.js", "three/": "/node_modules/three/" },
})}</script>`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(error.message));
  await page.setRequestInterception(true);
  page.on("request", async (request) => {
    const { pathname } = new URL(request.url());
    if (pathname === "/") return request.respond({ contentType: "text/html", body: html });
    try {
      const source = await readFile(path.join(root, pathname), "utf8");
      const body = pathname.endsWith(".ts") ? stripTypeScriptTypes(source) : source;
      await request.respond({ contentType: "text/javascript", body });
    } catch {
      await request.respond({ status: 404, body: "" });
    }
  });
  await page.goto(HOST);
  const pictures = await page.evaluate(async () => {
    const THREE = await import("three");
    const { armchair, wool } = await import("/src/components/site/room/armchair.ts");
    const CITRON = "#dcf25a";
    const WHITE = "#f6f1ec";

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight("#ffffff", "#c98fa8", 2.1));
    const sun = new THREE.DirectionalLight("#fff3e6", 2.6);
    sun.position.set(-3, 9, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5;
    sun.shadow.normalBias = 0.03;
    const light = (reach) => {
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 20 });
      sun.shadow.camera.updateProjectionMatrix();
    };
    scene.add(sun);
    const shade = new THREE.ShadowMaterial({ color: "#23000f", opacity: 0.24 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), shade);
    floor.receiveShadow = true;
    scene.add(floor);
    const shape = armchair();
    const bumps = wool();
    const paint = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, bumpMap: bumps, bumpScale: 1.6 });
    const solid = (geometry, material) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    };
    const pictures = {};

    // The turn: from facing the visitor to facing the film above it.
    {
      light(2);
      const FRAMES = 16;
      const [width, height] = [480, 360];
      renderer.setSize(width, height, false);
      const camera = new THREE.PerspectiveCamera(12, width / height, 0.1, 40);
      camera.position.set(0, 2.1, 6.2);
      camera.lookAt(0, 0.42, 0);
      const chair = solid(shape, paint(CITRON));
      scene.add(chair);
      const strip = document.createElement("canvas");
      strip.width = width * FRAMES;
      strip.height = height;
      const ink = strip.getContext("2d");
      for (let i = 0; i < FRAMES; i++) {
        chair.rotation.y = -0.42 - (i / (FRAMES - 1)) * (Math.PI - 0.7);
        renderer.render(scene, camera);
        ink.drawImage(renderer.domElement, i * width, 0);
      }
      scene.remove(chair);
      pictures["chair-turn"] = strip.toDataURL("image/webp", 0.7);
    }

    light(5);
    // Each seat is [x, z, yaw]. A chair at yaw 0 looks at the visitor.
    const ring = (count, radius) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.PI / 2;
        const [x, z] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
        return [x, z, Math.atan2(-x, -z)];
      });
    const rows = [0, 1, 2].flatMap((row) =>
      [-2, -1, 0, 1, 2].map((col) => [col * 1.3 + (row % 2 ? 0.25 : -0.25), row * 1.5 - 1.5, Math.PI]),
    );
    const scenes = {
      // The empty place in the row, filled.
      recruitment: {
        color: "#b8437e",
        others: [[-1.25, 0, 0], [1.25, 0, 0], [2.5, 0, 0], [-1.9, -1.5, 0], [-0.6, -1.5, 0], [0.7, -1.5, 0], [2, -1.5, 0]],
        yours: [0, 0, 0],
        from: [-1.4, 3.1, 8.2],
        at: [0.45, 0.35, -0.5],
        fov: 18,
        size: [900, 420],
      },
      // The seat everyone looks up to.
      search: { color: "#ec9dbb", others: [], yours: [0, 0, -0.42], stage: true, from: [0, 2.3, 7.6], at: [0, 0.42, 0], fov: 17, size: [900, 520] },
      // Two chairs, one honest talk.
      assessment: { color: WHITE, others: [[-1.05, 0, 0.95]], yours: [1.05, 0, -0.95], from: [0, 2.4, 8], at: [0, 0.4, 0], fov: 12.5, size: [900, 400] },
      // One step after another.
      advice: {
        color: "#ff9a66",
        others: [[-2.75, -2, 0.75], [-1.55, -1.1, 0.75], [-0.35, -0.2, 0.75]],
        yours: [0.95, 0.75, 0.75],
        from: [-0.6, 3.4, 8.4],
        at: [-0.75, 0.3, -0.4],
        fov: 18.5,
        size: [900, 440],
      },
      workshop: { color: "#ec9dbb", others: ring(9, 2.05).slice(1), yours: ring(9, 2.05)[0], from: [0, 7.4, 6.4], at: [0, 0, 0.1], fov: 30, size: [900, 640] },
      lecture: { color: "#ff9a66", others: rows.filter((_, i) => i !== 7), yours: rows[7], from: [0, 5.2, 8.2], at: [0, 0, 0.1], fov: 23, size: [900, 420] },
      // Her own chair, for the menu.
      hers: { color: WHITE, others: [[0, 0, -0.5]], from: [0, 2.3, 7.6], at: [0, 0.42, 0], fov: 12.5, size: [900, 520] },
      taken: {
        color: "#ec9dbb",
        others: [-2.6, -1.3, 0, 1.3, 2.6].map((x, i) => [x, 0, (i - 2) * -0.12]),
        from: [0, 1.9, 8.6],
        at: [0, 0.35, 0],
        fov: 13,
        size: [1200, 340],
      },
    };
    for (const [name, { color, others, yours, stage, from, at, fov, size }] of Object.entries(scenes)) {
      // Shown large, so they are drawn larger than their size on the page.
      renderer.setSize(size[0] * 1.5, size[1] * 1.5, false);
      const camera = new THREE.PerspectiveCamera(fov, size[0] / size[1], 0.1, 40);
      camera.position.set(...from);
      camera.lookAt(...at);
      const lift = stage ? 0.3 : 0;
      const place = ([x, z, yaw], material) => {
        const chair = solid(shape, material);
        chair.position.set(x, lift, z);
        chair.rotation.y = yaw;
        return chair;
      };
      const shoot = (parts, ground = 0) => {
        floor.position.y = ground;
        scene.add(...parts);
        renderer.render(scene, camera);
        scene.remove(...parts);
        return renderer.domElement.toDataURL("image/webp", 0.8);
      };
      const set = others.map((seat) => place(seat, paint(color)));
      if (stage) {
        const riser = solid(new THREE.CylinderGeometry(1.25, 1.25, lift, 72), new THREE.MeshStandardMaterial({ color: "#ff9a66", roughness: 1 }));
        riser.position.y = lift / 2;
        set.push(riser);
      }
      pictures[`seats/${name}`] = shoot(set);
      // On its own, so it can arrive after the others.
      if (yours) pictures[`seats/${name}-yours`] = shoot([place(yours, paint(CITRON))], lift);
    }
    return pictures;
  });
  const folder = path.join(root, "public/assets/yasmin");
  await mkdir(path.join(folder, "seats"), { recursive: true });
  for (const [name, image] of Object.entries(pictures)) {
    await writeFile(path.join(folder, `${name}.webp`), Buffer.from(image.split(",")[1], "base64"));
    console.log(`${name}.webp`);
  }
} finally {
  await browser.close();
}
