import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 375]) {
    let page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(3000);
    let errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("dist/index.html").href);
    await page.screenshot({ path: "node_modules/test" + width + ".png" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.click("#search");
    await page.fill("input", "Skydive");
    await page.click(".results a");
    await page.click("article button");
    await page.waitForSelector(".social");
    await page.keyboard.press("Escape");
    await page.click("main>a");
    await page.waitForSelector("article");
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
