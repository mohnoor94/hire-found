/**
 * Makes the pictures shown when a link to the site is shared.
 * Run: npm run generate:og
 *
 * scripts/og/yasmin.webp is the studio portrait with its own blue backdrop turned
 * plum, not a cutout, so every hair stays. It fades to the exact --plum at its left
 * edge, which must match the card. If a published card changes, give its file a new
 * name: apps keep the old picture for as long as the address is the same.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const picture = async (file) =>
  `data:image/webp;base64,${(await readFile(path.join(root, file))).toString("base64")}`;
const [yasmin, chair, logo] = await Promise.all([
  picture("scripts/og/yasmin.webp"),
  picture("public/assets/yasmin/chair.webp"),
  readFile(path.join(root, "public/assets/hirefound-signature.svg"), "utf8"),
]);

// One thing is yellow on each card: what she does, or the chair.
const CARDS = [
  {
    file: "og-yasmin.jpg",
    look: "home",
    title: "Yasmin<br>Blasi",
    what: "Recruiter, trainer, speaker",
    more: "Founder of HireFound",
    mark: logo,
  },
  {
    file: "og-roles.jpg",
    look: "roles",
    title: `Find your<br>seat<img class="chair" src="${chair}">`,
    what: "Open roles in Jordan and the Gulf",
    more: "Yasmin Blasi, HireFound",
  },
];

const html = ({ look, title, what, more, mark = "" }) => `<!doctype html>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body {
    position: relative; width: 1200px; height: 630px; overflow: hidden;
    background: #3d0a26; color: #fffafb; font-family: "Familjen Grotesk";
  }
  body > * { position: absolute; }
  .yasmin { left: 535px; top: -43px; width: 887px; }
  h1 { left: 46px; top: 34px; font-size: 226px; font-weight: 600; line-height: 0.84; letter-spacing: -0.055em; white-space: nowrap; }
  .what { left: 56px; bottom: 96px; font-size: 54px; font-weight: 600; line-height: 1; letter-spacing: -0.04em; }
  .more { left: 57px; bottom: 45px; font-size: 36px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; }
  .home .what { color: #dcf25a; }
  body > svg { right: 48px; top: 39px; width: 70px; height: 106px; fill: #fffafb; }
  .roles h1 { top: 40px; font-size: 186px; line-height: 0.93; }
  .roles .what { font-size: 44px; }
  /* The chair ends the sentence, standing on the same line as the words. */
  .chair { position: absolute; left: 364px; top: 180px; width: 318px; }
</style>
<body class="${look}">
  <img class="yasmin" src="${yasmin}">
  <h1>${title}</h1>
  <p class="what">${what}</p>
  <p class="more">${more}</p>
  ${mark}
</body>`;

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
      await page.screenshot({ path: path.join(root, "public/assets", file), type: "jpeg", quality: 92 });
      console.log(file);
    }),
  );
} finally {
  await browser.close();
}
