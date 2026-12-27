/**
 * Photographs the real site for the social cards, so they always match it.
 * Start the site first, then: npm run generate:og [url]
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const site = process.argv[2] ?? "http://localhost:3000/hire-found/";
const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/assets");
const CARDS = [
  { file: "og-image.png", at: "#hero" },
  { file: "og-jobs.png", at: "#hiring" },
];

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--hide-scrollbars"],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  await page.goto(site, { waitUntil: "load" });
  await page.waitForSelector(".room[data-ready]");
  await page.addStyleTag({
    content: "#navbar ul, #navbar .btn, .hero-do, .act .actions, .plan, nextjs-portal { visibility: hidden !important }",
  });
  for (const { file, at } of CARDS) {
    await page.$eval(at, (el) => {
      if (el.id !== "hero") el.scrollIntoView({ behavior: "instant" });
    });
    // Let the chairs land.
    await new Promise((done) => setTimeout(done, 2500));
    await page.screenshot({ path: path.join(assets, file) });
    console.log(file);
  }
} finally {
  await browser.close();
}
