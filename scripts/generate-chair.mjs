/**
 * Photographs the visitor's armchair turning from face on to its back, for the
 * video list. It uses the same model as the room. Run: npm run generate:chair
 */
import { readFile, writeFile } from "node:fs/promises";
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
  const image = await page.evaluate(async () => {
    const THREE = await import("three");
    const { armchair, wool } = await import("/src/components/site/room/armchair.ts");
    const FRAMES = 16;
    const [width, height] = [480, 360];

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height, false);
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
    Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 20 });
    scene.add(sun);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2),
      new THREE.ShadowMaterial({ color: "#23000f", opacity: 0.24 }),
    );
    floor.receiveShadow = true;
    const chair = new THREE.Mesh(
      armchair(),
      new THREE.MeshStandardMaterial({ color: "#dcf25a", roughness: 1, bumpMap: wool(), bumpScale: 1.6 }),
    );
    chair.castShadow = chair.receiveShadow = true;
    scene.add(floor, chair);
    const camera = new THREE.PerspectiveCamera(12, width / height, 0.1, 40);
    camera.position.set(0, 2.1, 6.2);
    camera.lookAt(0, 0.42, 0);

    const strip = document.createElement("canvas");
    strip.width = width * FRAMES;
    strip.height = height;
    const ink = strip.getContext("2d");
    for (let i = 0; i < FRAMES; i++) {
      // From facing the visitor to facing the film above it.
      chair.rotation.y = -0.42 - (i / (FRAMES - 1)) * (Math.PI - 0.7);
      renderer.render(scene, camera);
      ink.drawImage(renderer.domElement, i * width, 0);
    }
    return strip.toDataURL("image/webp", 0.7);
  });
  const file = path.join(root, "public/assets/yasmin/chair-turn.webp");
  await writeFile(file, Buffer.from(image.split(",")[1], "base64"));
  console.log("chair-turn.webp");
} finally {
  await browser.close();
}
