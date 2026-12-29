import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--use-file-for-fake-video-capture=/tmp/sweep.y4m",
  ],
});
try {
  const p = await b.newPage();
  p.on("pageerror", console.error);
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    window.peak = 0;
    AudioNode.prototype.connect = function (...args) {
      if (args[0] instanceof AudioDestinationNode) {
        const meter = this.context.createAnalyser();
        connect.call(this, meter);
        const data = new Float32Array(2048);
        setInterval(() => {
          meter.getFloatTimeDomainData(data);
          window.peak = Math.max(window.peak, ...data);
        }, 20);
      }
      return connect.apply(this, args);
    };
  });
  await p.goto("http://localhost:3000/");
  await p.context().setOffline(true);
  await p.getByText("Test sound", { exact: true }).click();
  await p.waitForFunction(() => window.peak > 0.02);
  console.log("Sound check passed");
  await p.waitForTimeout(3300);
  await p.evaluate(() => (window.peak = 0));
  await p.getByText("Start camera", { exact: true }).click();
  await p.waitForFunction(
    () => {
      const h = document.querySelector(".readout b")?.innerText;
      return h?.includes("↓") && h.includes("↑");
    },
    {},
    { timeout: 22000 },
  );
  await p.waitForTimeout(300);
  assert.ok(await p.evaluate(() => window.peak > 0.02));
} finally {
  for (const p of b.contexts()[0].pages()) {
    console.log(
      await p.locator(".stage").innerText(),
      await p.evaluate(() => window.peak),
    );
  }
  await b.close();
}
