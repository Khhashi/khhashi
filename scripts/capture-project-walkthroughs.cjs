const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

const workspace = process.env.GITHUB_WORKSPACE || process.cwd();
const videoDir = path.join(process.env.RUNNER_TEMP || workspace, "project-preview-recordings");
const outputDir = path.join(workspace, "assets", "project-walkthroughs");
const viewport = { width: 1280, height: 800 };

fs.mkdirSync(videoDir, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

const cursorOverlay = () => {
  const install = () => {
    if (document.getElementById("walkthrough-cursor")) return;
    const style = document.createElement("style");
    style.textContent =
      "#walkthrough-cursor{position:fixed;z-index:2147483647;left:0;top:0;width:18px;height:18px;border:2px solid #17212b;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 1px 5px rgba(0,0,0,.4),0 0 0 2px rgba(255,255,255,.55);pointer-events:none;transform:translate3d(-30px,-30px,0);transition:transform 45ms linear,scale 100ms ease;will-change:transform}" +
      "#walkthrough-cursor:after{content:'';position:absolute;width:5px;height:5px;left:5px;top:5px;border-radius:50%;background:#1677ff}" +
      "#walkthrough-cursor.down{scale:.72}";
    const cursor = document.createElement("div");
    cursor.id = "walkthrough-cursor";
    document.documentElement.append(style, cursor);
    document.addEventListener("mousemove", event => {
      cursor.style.transform = "translate3d(" + (event.clientX - 9) + "px," + (event.clientY - 9) + "px,0)";
    }, { passive: true });
    document.addEventListener("mousedown", () => cursor.classList.add("down"), true);
    document.addEventListener("mouseup", () => cursor.classList.remove("down"), true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, { once: true });
  else install();
};

async function glideClick(page, locator, pause = 650) {
  const target = locator.first();
  await target.waitFor({ state: "visible", timeout: 15000 });
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const box = await target.boundingBox();
  if (!box) throw new Error("Target is not visible in the viewport");
  const x = Math.min(Math.max(box.x + box.width / 2, 12), viewport.width - 12);
  const y = Math.min(Math.max(box.y + box.height / 2, 12), viewport.height - 12);
  const start = page.walkCursorPosition || { x: 1160, y: 44 };
  const movementSteps = 32;
  for (let step = 1; step <= movementSteps; step += 1) {
    const progress = step / movementSteps;
    await page.mouse.move(
      start.x + (x - start.x) * progress,
      start.y + (y - start.y) * progress,
    );
    await page.waitForTimeout(24);
  }
  page.walkCursorPosition = { x, y };
  await page.waitForTimeout(pause);
  await page.mouse.down();
  await page.waitForTimeout(120);
  await page.mouse.up();
  await page.waitForTimeout(1000);
}

async function slowScroll(page, distance) {
  const direction = Math.sign(distance);
  let remaining = Math.abs(distance);
  while (remaining > 0) {
    const step = Math.min(180, remaining);
    await page.mouse.move(1120, 700, { steps: 12 });
    await page.mouse.wheel(0, direction * step);
    await page.waitForTimeout(230);
    remaining -= step;
  }
}

async function recordProject(browser, name, url, flow) {
  const before = new Set(fs.readdirSync(videoDir));
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: videoDir, size: viewport },
  });
  await context.addInitScript(cursorOverlay);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.mouse.move(1160, 44);
  page.walkCursorPosition = { x: 1160, y: 44 };
  await page.waitForTimeout(1400);
  await flow(page);
  await page.waitForTimeout(900);
  await context.close();

  const video = fs.readdirSync(videoDir)
    .filter(file => file.endsWith(".webm") && !before.has(file))
    .map(file => path.join(videoDir, file))[0];
  if (!video) throw new Error("No video was recorded for " + name);

  const gif = path.join(outputDir, name + ".gif");
  const filter = "fps=15,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4";
  execFileSync("ffmpeg", ["-y", "-i", video, "-vf", filter, "-loop", "0", gif], { stdio: "inherit" });
  console.log("Saved " + gif);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    await recordProject(browser, "nordly", "https://ordermanager-8ym2.onrender.com/", async page => {
      await glideClick(page, page.getByRole("link", { name: "Se alle produkter", exact: true }));
      await slowScroll(page, 240);
      await glideClick(page, page.getByRole("link", { name: /Kjøkken 4 varer/ }).first());
      const product = page.getByRole("link", { name: "Alba keramikk kopp", exact: true });
      await glideClick(page, product);
      await glideClick(page, page.getByRole("button", { name: "Flere", exact: true }));
      await glideClick(page, page.getByRole("button", { name: "Legg i handlekurv", exact: true }));
      const cart = page.locator("a.cart-bar-summary");
      await glideClick(page, cart);
      await glideClick(page, page.getByRole("link", { name: "Fortsett å handle", exact: true }));
      await glideClick(page, page.getByRole("link", { name: "Logg inn", exact: true }));
    });

    await recordProject(browser, "moeteplass", "https://eventmeeting-f3eu.onrender.com/events", async page => {
      await glideClick(page, page.getByText("Nettverk", { exact: true }).first());
      const event = page.locator('a[href*="/events/"]').first();
      await glideClick(page, event);
      await glideClick(page, page.getByRole("link", { name: "Alle arrangementer" }));
      await glideClick(page, page.getByRole("link", { name: "Profil", exact: true }));
      const publicEvents = page.getByRole("link", { name: /Se arrangementene uten å logge inn/ });
      if (await publicEvents.count()) {
        await glideClick(page, publicEvents);
        await glideClick(page, page.getByRole("link", { name: "Opprett", exact: true }));
      }
    });

    await recordProject(browser, "helsekvalitet", "https://helse-kvalitet-dashboard.vercel.app/", async page => {
      await glideClick(page, page.getByText("Smerter", { exact: true }).first());
      const search = page.getByRole("searchbox", { name: "Søk etter sykehus eller by" });
      await glideClick(page, search, 300);
      await page.keyboard.type("Bergen", { delay: 120 });
      await page.waitForTimeout(800);
      await glideClick(page, page.locator('a[href*="/hospital/Bergen"]').first());
      const comparison = page.locator("#hospital-comparison");
      if (await comparison.count()) {
        await glideClick(page, comparison, 300);
        await comparison.selectOption({ label: "Telemark HF" });
        await page.waitForTimeout(900);
      }
      const allYears = page.getByRole("button", { name: /Se alle år og tall/ }).first();
      if (await allYears.count()) await glideClick(page, allYears);
      await glideClick(page, page.getByRole("link", { name: "Til oversikten", exact: true }));
      await glideClick(page, page.locator('a[href*="/hospital/Akershus"]').first());
    });
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
