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
  @import url("https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400..600&family=Aref+Ruqaa&display=block");
  * { box-sizing: border-box; margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fcf9f5; color: #2d2926; font-family: Inter; }
  .words { position: absolute; left: 68px; top: 0; bottom: 0; display: grid; align-content: center; }
  h1 { color: #7a1e4a; font: 400 118px/1 "DM Serif Display"; letter-spacing: -.028em; }
  .hi { display: flex; align-items: center; gap: 24px; margin-bottom: 18px; font-size: 38px; letter-spacing: -.012em; }
  .hi b { color: #9a6836; font: 400 72px/1.3 "Aref Ruqaa"; letter-spacing: 0; }
  .more { margin-top: 26px; font-size: 27px; }
  .print { position: absolute; right: 68px; top: 58px; width: 420px; height: 514px; }
  .print::before { position: absolute; inset: -14px; border: 1.5px solid #d4a57499; border-radius: 30px; background: #f3ebe3; content: ""; transform: rotate(-1.1deg); }
  .print img { position: relative; width: 100%; height: 100%; border-radius: 22px; object-fit: cover; }
`;

const card = (words, picture, position) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${base}</style></head><body><div class="words">${words}</div><div class="print"><img src="${picture}" style="object-position:${position}"></div></body></html>`;

/** The first cover of the site. */
const hello = (picture) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${base}
  body { background: #f6d3ca; color: #3d0f27; }
  h1 { position: absolute; left: 48px; top: 20px; color: #5e1639; font-size: 272px; letter-spacing: -.045em; white-space: nowrap; }
  .her { position: absolute; right: -96px; bottom: 0; height: 500px; }
  .hi { position: absolute; left: 60px; bottom: 96px; margin: 0; }
  .hi b { color: #5e1639; }
  .more { position: absolute; left: 60px; bottom: 56px; }
</style></head><body><h1>I speak.</h1><img class="her" src="${picture}"><p class="hi">Hi, I’m Yasmin. <b lang="ar" dir="rtl">ياسمين</b></p><p class="more">I train and I recruit, too.</p></body></html>`;

/** The jobs board, with a friendly face. */
const roles = (picture) =>
  card(
    `<h1>Looking<br>for a job?</h1><p class="more">Open roles from Yasmin Blasi at HireFound</p>`,
    picture,
    "50% 30%",
  );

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

const panel = await dataUri("yasmin/cut-speak.webp", "image/webp");
const portrait = await dataUri("yasmin/expo-portrait.webp", "image/webp");
const browser = await puppeteer.launch({ headless: true });

try {
  await render(browser, hello(panel), "og-image.png");
  await render(browser, roles(portrait), "og-jobs.png");
} finally {
  await browser.close();
}
