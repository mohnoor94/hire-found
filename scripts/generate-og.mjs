/**
 * Renders the two social share cards in the site identity (docs/brand.md).
 *   npm run generate:og
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const asset = (name) => path.join(ROOT, "public/assets", name);

const base = `
  @import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..600&display=block");
  * { box-sizing: border-box; margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0c0f33; color: #fff; font-family: "Bricolage Grotesque"; font-weight: 500; letter-spacing: -.02em; }
  img, .shade { position: absolute; }
`;

/** The first screen of the site: she says hello. */
function hello({ plate, her }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${base}
  .plate { inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 100% 0; }
  .her { top: 18px; left: 390px; width: 940px; }
  .shade { inset: 0; background: linear-gradient(90deg, #0c0f33ee, #0c0f3300 64%), linear-gradient(0deg, #0c0f33, #0c0f3300 60%); }
  h1 { position: absolute; left: 52px; bottom: 48px; font-size: 84px; font-weight: 500; line-height: .98; letter-spacing: -.045em; }
  h1 span { display: block; margin-bottom: 18px; font-size: 34px; letter-spacing: -.02em; }
</style></head><body><img class="plate" src="${plate}"><img class="her" src="${her}"><div class="shade"></div>
  <h1><span>Hi, I’m Yasmin.</span>I started before<br>I was ready.</h1></body></html>`;
}

/** The jobs board: morning, and a friendly face. */
function roles({ portrait }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${base}
  body { background: linear-gradient(#e8667f, #ffb78a 62%, #ffe3d6); color: #2a0f2e; }
  h1 { position: absolute; left: 52px; top: 60px; font-size: 128px; font-weight: 500; line-height: .96; letter-spacing: -.045em; }
  p { position: absolute; left: 52px; bottom: 52px; font-size: 34px; }
  img { right: 0; top: 0; width: 460px; height: 100%; object-fit: cover; object-position: 50% 20%; }
</style></head><body><h1>Looking<br>for a job?</h1><p>Open roles from Yasmin Blasi at HireFound</p>
  <img src="${portrait}"></body></html>`;
}

async function dataUri(name, type) {
  return `data:${type};base64,${(await fs.readFile(asset(name))).toString("base64")}`;
}

async function render(browser, html, name) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: asset(name), type: "png" });
    console.log(`Rendered ${name}`);
  } finally {
    await page.close();
  }
}

const plate = await dataUri("yasmin/stage-plate.webp", "image/webp");
const her = await dataUri("yasmin/stage-yasmin.webp", "image/webp");
const portrait = await dataUri("yasmin/expo-portrait.webp", "image/webp");
const browser = await puppeteer.launch({ headless: true });

try {
  await render(browser, hello({ plate, her }), "og-image.png");
  await render(browser, roles({ portrait }), "og-jobs.png");
} finally {
  await browser.close();
}
