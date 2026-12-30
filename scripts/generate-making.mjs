/**
 * Pictures for /finding-the-seat/: the row of chairs, from the room's own model,
 * Noor's chair, the full photo from the panel, and the card shown when the page is shared.
 * Run: npm run generate:making
 *
 * The numbered pictures in public/assets/making are photographs of real past
 * versions, taken at 1440 by 900 from commits 44371b9, 6f63148, 43fa468, bd94135,
 * 2fab668 and 20b5e6a. They are history, so this script leaves them alone.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "public/assets/making");
const HOST = "http://making.localhost/";
const TYPES = { ".js": "text/javascript", ".ts": "text/javascript", ".JPG": "image/jpeg" };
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
      const name = path.extname(pathname) ? pathname : `${pathname}.ts`;
      const file = await readFile(path.join(root, name));
      const body = name.endsWith(".ts") ? stripTypeScriptTypes(file.toString("utf8")) : file;
      await request.respond({ contentType: TYPES[path.extname(name)] ?? "text/plain", body });
    } catch {
      await request.respond({ status: 404, body: "" });
    }
  });
  await page.goto(HOST);
  const pictures = await page.evaluate(async () => {
    const THREE = await import("three");
    const { armchair, wool } = await import("/src/components/site/room/armchair.ts");
    const pictures = {};

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(640, 560, false);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight("#ffffff", "#c98fa8", 1.9));
    const lamp = new THREE.DirectionalLight("#fff0d8", 2.9);
    lamp.position.set(0, 9, 3.5);
    scene.add(lamp);
    const camera = new THREE.PerspectiveCamera(13.5, 640 / 560, 0.1, 40);
    camera.position.set(0, 2, 7);
    camera.lookAt(0, 0.44, 0);
    const shape = armchair();
    const bumps = wool();
    // Five of the room's chairs, then the visitor's. Each turns a little towards the middle.
    [0.34, 0.2, 0.07, -0.07, -0.2, -0.34].forEach((yaw, i) => {
      const color = i === 5 ? "#dcf25a" : "#b8437e";
      const chair = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color, roughness: 1, bumpMap: bumps, bumpScale: 1.6 }));
      chair.rotation.y = yaw;
      scene.add(chair);
      renderer.render(scene, camera);
      scene.remove(chair);
      pictures[`chair-${i + 1}`] = renderer.domElement.toDataURL("image/webp", 0.82);
    });

    // Noor's chair from the front, for when there is no 3D.
    const { noonScene } = await import("/src/components/making/noon-scene.ts");
    const noon = document.createElement("canvas");
    const letter = noonScene(noon);
    letter.resize(1200, 1200, 1);
    letter.draw(0);
    pictures["noon-chair"] = noon.toDataURL("image/webp", 0.84);
    letter.dispose();

    const photo = new Image();
    photo.src = "/pics/digital-graduate-industry-meetup.JPG";
    await photo.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = Math.round((1800 * photo.naturalHeight) / photo.naturalWidth);
    const ink = canvas.getContext("2d");
    ink.imageSmoothingQuality = "high";
    ink.drawImage(photo, 0, 0, canvas.width, canvas.height);
    pictures.stage = canvas.toDataURL("image/webp", 0.78);
    return pictures;
  });
  await mkdir(folder, { recursive: true });
  for (const [name, image] of Object.entries(pictures)) {
    await writeFile(path.join(folder, `${name}.webp`), Buffer.from(image.split(",")[1], "base64"));
    console.log(`${name}.webp`);
  }

  const card = await browser.newPage();
  await card.setViewport({ width: 1200, height: 630 });
  await card.setContent(
    `<!doctype html>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #26041a; color: #fffafb; font: 500 36px/1 "Familjen Grotesk"; letter-spacing: -0.03em; }
  body > * { position: absolute; }
  h1 { left: 50px; top: 62px; font-size: 158px; font-weight: 600; line-height: 0.86; letter-spacing: -0.06em; }
  .floor { inset: auto 0 0; height: 168px; background: #ffe7ab; }
  .beam { left: 610px; top: 84px; width: 640px; height: 378px; background: #ffe7ab; opacity: 0.17; clip-path: polygon(47% 0, 53% 0, 100% 100%, 0 100%); }
  .lamp { left: 893px; top: 36px; width: 74px; height: 74px; border-radius: 50%; background: #ffe7ab; }
  .chair { left: 705px; top: 48px; width: 450px; }
  .foot { left: 56px; right: 56px; bottom: 34px; display: flex; justify-content: space-between; align-items: last baseline; color: #3d0a26; line-height: 1.08; }
  b { display: block; font-weight: 600; font-size: 57px; letter-spacing: -0.05em; }
</style>
<h1>Finding<br>the seat</h1>
<div class="floor"></div>
<div class="beam"></div>
<img class="chair" src="${pictures["noon-chair"]}">
<div class="lamp"></div>
<div class="foot"><p>How hirefound.com was made, by<b>Mohammad Noor Abu Khlaif</b></p><b>bynoor.io</b></div>`,
    { waitUntil: "load" },
  );
  const loaded = await card.evaluate(async () => {
    const fonts = await document.fonts.load('600 100px "Familjen Grotesk"');
    await document.fonts.ready;
    return fonts.length > 0;
  });
  if (!loaded) throw new Error("Familjen Grotesk did not load. Check the connection and run again.");
  await card.screenshot({ path: path.join(root, "public/assets/og-finding-the-seat.jpg"), type: "jpeg", quality: 90 });
  console.log("og-finding-the-seat.jpg");
} finally {
  await browser.close();
}
