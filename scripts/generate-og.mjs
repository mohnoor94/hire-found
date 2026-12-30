/**
 * Makes the pictures shown when a link to the site is shared.
 * Run: npm run generate:og
 *
 * scripts/og/yasmin.webp is the studio portrait with its own blue backdrop turned
 * plum, not a cutout, so every hair stays. It fades to the exact --plum at its left
 * edge, which must match the card. On the homepage card, the HireFound monogram is
 * carved into that plum studio wall behind her using a smooth chroma wall mask, so
 * every hair strand stays in front of the shadow. If a published card changes, give
 * its file a new name: apps keep the old picture for as long as the address is the same.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const picture = async (file, mime = "image/webp") =>
  `data:${mime};base64,${(await readFile(path.join(root, file))).toString("base64")}`;
const [yasmin, chair, logo] = await Promise.all([
  picture("scripts/og/yasmin.webp"),
  picture("public/assets/yasmin/chair.webp"),
  picture("public/assets/hirefound-signature.svg", "image/svg+xml"),
]);

// One thing is yellow on each card: what she does, or the chair.
const CARDS = [
  {
    file: "og-hirefound-yasmin-blasi.jpg",
    look: "home",
    title: "Yasmin<br>Blasi",
    what: "Recruiter, Trainer and Speaker",
    more: "Founder of HireFound",
    wallMark: logo,
  },
  {
    file: "og-roles.jpg",
    look: "roles",
    title: `Find your<br>seat<img class="chair" src="${chair}">`,
    what: "Open roles in Jordan and the Gulf",
    more: "Yasmin Blasi, HireFound",
  },
];

const html = ({ look, title, what, more, wallMark = "" }) => `<!doctype html>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body {
    position: relative; width: 1200px; height: 630px; overflow: hidden;
    background: #3d0a26; color: #fffafb; font-family: "Familjen Grotesk";
  }
  body > * { position: absolute; }
  .yasmin { left: 535px; top: -43px; width: 887px; }
  .stage { inset: 0; width: 1200px; height: 630px; }
  h1, .what, .more { z-index: 1; }
  h1 { left: 46px; top: 34px; font-size: 226px; font-weight: 600; line-height: 0.84; letter-spacing: -0.055em; white-space: nowrap; }
  .what { left: 56px; bottom: 96px; font-size: 54px; font-weight: 600; line-height: 1; letter-spacing: -0.04em; }
  .more { left: 57px; bottom: 45px; font-size: 36px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; }
  .home .what { color: #dcf25a; font-size: 46px; }
  .roles h1 { top: 40px; font-size: 186px; line-height: 0.93; }
  .roles .what { font-size: 44px; }
  /* The chair ends the sentence, standing on the same line as the words. */
  .chair { position: absolute; left: 364px; top: 180px; width: 318px; }
</style>
<body class="${look}">
  ${wallMark ? `<canvas class="stage" width="1200" height="630"></canvas>` : `<img class="yasmin" src="${yasmin}">`}
  <h1>${title}</h1>
  <p class="what">${what}</p>
  <p class="more">${more}</p>
</body>`;

/**
 * Composites the HireFound monogram as an architectural carved shadow on the plum
 * studio wall behind Yasmin while preserving every hair strand in front of it.
 */
async function renderWallMark(yasminSrc, logoSrc) {
  const load = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const [portrait, mark] = await Promise.all([load(yasminSrc), load(logoSrc)]);
  const W = 1200;
  const H = 630;

  const base = document.createElement("canvas");
  base.width = W;
  base.height = H;
  const bctx = base.getContext("2d");
  bctx.fillStyle = "#3d0a26";
  bctx.fillRect(0, 0, W, H);
  const yW = 887;
  const yH = (portrait.height / portrait.width) * yW;
  bctx.drawImage(portrait, 535, -43, yW, yH);
  const bd = bctx.getImageData(0, 0, W, H).data;

  // Smooth chroma wall mask: studio plum has strong magenta chroma (B > G, R > B, low G),
  // while skin, warm hair and black blazer stay at 0 so every hair strand stays untouched.
  const wallMask = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = bd[i * 4];
    const g = bd[i * 4 + 1];
    const b = bd[i * 4 + 2];
    const plumScore = Math.min((b - g) / 22, (r - g) / 42);
    const lowGreen = Math.max(0, Math.min(1, (36 - g) / 18));
    const t = Math.max(0, Math.min(1, (plumScore - 0.18) / 0.62)) * lowGreen;
    wallMask[i] = t * t * (3 - 2 * t);
  }

  // Grounded to the bottom edge so the mark stands on the floor rather than floating.
  const L = { x: 458, y: 12, w: 446, h: 676 };

  const makeMarkLayer = ({ x, y, w, h }, fill) => {
    const lc = document.createElement("canvas");
    lc.width = W;
    lc.height = H;
    const lctx = lc.getContext("2d");
    lctx.drawImage(mark, x, y, w, h);
    lctx.globalCompositeOperation = "source-in";
    lctx.fillStyle = fill;
    lctx.fillRect(0, 0, W, H);
    return lc;
  };

  const wall = document.createElement("canvas");
  wall.width = W;
  wall.height = H;
  const wctx = wall.getContext("2d");
  wctx.drawImage(base, 0, 0);

  // Subtle berry studio key-light wash behind center-right so the carved shadow has depth.
  const wash = wctx.createRadialGradient(730, 210, 40, 700, 280, 580);
  wash.addColorStop(0, "rgba(140, 36, 88, 0.36)");
  wash.addColorStop(0.6, "rgba(108, 22, 66, 0.15)");
  wash.addColorStop(1, "rgba(61, 10, 38, 0)");
  wctx.fillStyle = wash;
  wctx.fillRect(0, 0, W, H);

  // Whisper of studio light catching the lower-right lip of the carved recess.
  wctx.save();
  wctx.globalAlpha = 0.36;
  wctx.filter = "blur(2.2px)";
  wctx.drawImage(makeMarkLayer({ ...L, x: L.x + 2, y: L.y + 2 }, "#8c2458"), 0, 0);
  wctx.restore();

  // Carved recess interior with soft top-left studio cast shadows matching Yasmin's key light.
  const recess = document.createElement("canvas");
  recess.width = W;
  recess.height = H;
  const rctx = recess.getContext("2d");
  const floorGrad = rctx.createLinearGradient(L.x, L.y, L.x + L.w, L.y + L.h);
  floorGrad.addColorStop(0, "#230414");
  floorGrad.addColorStop(0.55, "#2b061a");
  floorGrad.addColorStop(1, "#200313");
  rctx.drawImage(makeMarkLayer(L, floorGrad), 0, 0);

  rctx.globalCompositeOperation = "source-atop";
  const addInnerShadow = (dx, dy, blur, alpha, color) => {
    const inv = document.createElement("canvas");
    inv.width = W;
    inv.height = H;
    const ictx = inv.getContext("2d");
    ictx.fillStyle = color;
    ictx.fillRect(0, 0, W, H);
    ictx.globalCompositeOperation = "destination-out";
    ictx.drawImage(makeMarkLayer({ ...L, x: L.x + dx, y: L.y + dy }, "#000"), 0, 0);
    rctx.save();
    rctx.filter = `blur(${blur}px)`;
    rctx.globalAlpha = alpha;
    rctx.drawImage(inv, 0, 0);
    rctx.restore();
  };
  addInnerShadow(15, 15, 14, 0.84, "#100109");
  addInnerShadow(4.5, 4.5, 4, 0.64, "#0d0007");

  wctx.save();
  wctx.filter = "blur(0.75px)";
  wctx.drawImage(recess, 0, 0);
  wctx.restore();

  const wd = wctx.getImageData(0, 0, W, H).data;
  const stage = document.querySelector(".stage");
  const octx = stage.getContext("2d");
  const out = octx.createImageData(W, H);
  const od = out.data;
  for (let i = 0; i < W * H; i++) {
    const m = wallMask[i];
    const inv = 1 - m;
    const p = i * 4;
    od[p] = Math.round(bd[p] * inv + wd[p] * m);
    od[p + 1] = Math.round(bd[p + 1] * inv + wd[p + 1] * m);
    od[p + 2] = Math.round(bd[p + 2] * inv + wd[p + 2] * m);
    od[p + 3] = 255;
  }
  octx.putImageData(out, 0, 0);
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH });
try {
  await Promise.all(
    CARDS.map(async ({ file, ...card }) => {
      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 630 });
      await page.setContent(html(card), { waitUntil: "load" });
      const loaded = await page.evaluate(async () => {
        const fonts = await document.fonts.load('600 100px "Familjen Grotesk"');
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode()));
        return fonts.length > 0;
      });
      if (!loaded) throw new Error("Familjen Grotesk did not load. Check the connection and run again.");
      if (card.wallMark) {
        await page.evaluate(renderWallMark, yasmin, card.wallMark);
      }
      await page.screenshot({ path: path.join(root, "public/assets", file), type: "jpeg", quality: 92 });
      console.log(file);
    }),
  );
} finally {
  await browser.close();
}
