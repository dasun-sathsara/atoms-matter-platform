/* Run against npm run start. Browser tooling can live outside the project. */
const { chromium } = require(
  process.env.ATOMS_PLAYWRIGHT_MODULE || "playwright-core",
);
const origin = process.env.ATOMS_ORIGIN || "http://127.0.0.1:3000";
const lesson = "/course/unit-1-matter/heating-cooling-particle-motion";

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.ATOMS_CHROMIUM,
    args: ["--no-sandbox", "--disable-background-networking"],
  });
  const results = [];
  try {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      for (const [path, target] of [
        ["/", "Choose profile"],
        ["/course", "Start Lesson"],
        [`${lesson}?stage=active`, "Finish lesson"],
      ]) {
        const context = await browser.newContext({
          viewport: { width: 1440, height: 900 },
          reducedMotion,
        });
        const page = await context.newPage();
        await context.route("**/*", (route) =>
          route.request().url().startsWith(origin)
            ? route.continue()
            : route.abort(),
        );
        await page.addInitScript(() => {
          const report = { lcp: null, shifts: [], events: [] };
          window.atomsMetrics = report;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) report.lcp = entry.startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput)
                report.shifts.push({
                  at: entry.startTime,
                  value: entry.value,
                });
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (entry.interactionId) report.events.push(entry.duration);
          }).observe({
            type: "event",
            durationThreshold: 16,
            buffered: true,
          });
        });
        const cdp = await context.newCDPSession(page);
        const scripts = new Map();
        await cdp.send("Network.enable");
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 150,
          downloadThroughput: 200000,
          uploadThroughput: 93750,
        });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        cdp.on("Network.responseReceived", ({ requestId, response, type }) => {
          if (type === "Script")
            scripts.set(requestId, {
              name: new URL(response.url).pathname.split("/").at(-1),
              bytes: 0,
            });
        });
        cdp.on(
          "Network.loadingFinished",
          ({ requestId, encodedDataLength }) => {
            const script = scripts.get(requestId);
            if (script) script.bytes = encodedDataLength;
          },
        );
        const response = await page.goto(origin + path, {
          waitUntil: "load",
          timeout: 45000,
        });
        if (!response?.ok()) throw Error(`Could not load ${path}`);
        await page
          .getByText(target, { exact: true })
          .first()
          .waitFor({ timeout: 45000 });
        if (path.includes("?stage"))
          await page
            .getByRole("heading", {
              name: "Compare the chamber readings",
            })
            .waitFor({ timeout: 45000 });
        // Let the model enhancement settle before recording cold-load resources.
        await page.waitForLoadState("networkidle");
        const initial = [...scripts.values()];
        const t0 = Date.now();
        if (path === "/")
          await page
            .getByRole("button", { name: "Salt water", exact: true })
            .click();
        else if (path === "/course")
          await page
            .getByRole("navigation", { name: "Course weeks" })
            .getByRole("link")
            .nth(1)
            .click();
        else
          await page
            .getByRole("link", { name: "Review questions", exact: true })
            .click();
        const actionMs = Date.now() - t0;
        await page.waitForTimeout(250);
        const metrics = await page.evaluate(() => window.atomsMetrics);
        let maxCls = 0,
          session = 0,
          start = 0,
          last = 0;
        for (const shift of metrics.shifts) {
          if (shift.at - last > 1000 || shift.at - start > 5000 || !session) {
            session = 0;
            start = shift.at;
          }
          session += shift.value;
          last = shift.at;
          maxCls = Math.max(maxCls, session);
        }
        results.push({
          path,
          reducedMotion,
          lcpMs: Math.round(metrics.lcp ?? 0),
          cls: Number(maxCls.toFixed(3)),
          initialJsBytes: initial.reduce((sum, item) => sum + item.bytes, 0),
          actionRunnerMs: actionMs,
          eventTimingMs: metrics.events.length
            ? Math.max(...metrics.events)
            : null,
          initialScripts: initial.map((item) => item.name),
        });
        await context.close();
      }
    }
    console.log(
      JSON.stringify(
        {
          profile:
            "1440x900, 150 ms latency, 1.6 Mbps down, 0.75 Mbps up, 4x CPU",
          results,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
