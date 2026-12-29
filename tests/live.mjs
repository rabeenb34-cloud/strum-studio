import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--use-file-for-fake-video-capture=/tmp/test.y4m",
  ],
});
try {
  const p = await b.newPage({});
  if (process.env.FALLBACK)
    await p.addInitScript(() => {
      window.Worker = class {
        constructor() {
          throw new Error("Simulated worker failure");
        }
      };
    });
  p.on("console", (m) => console.log(m.text().slice(0, 220)));
  p.on("pageerror", console.error);
  await p.goto("http://localhost:3000/");
  await p.context().setOffline(true);
  await p.getByRole("button", { name: "Start camera" }).click();
  await p.waitForFunction(() =>
    document.querySelector(".readout")?.innerText.includes("Right ✓"),
  );
  await p.waitForTimeout(600);
  console.log(await p.locator(".stage").innerText());
  await p.screenshot({ path: "/tmp/live.png" });
  await p.waitForSelector("canvas[width]", { timeout: 3000 });
  await p.getByRole("button", { name: "Stop camera" }).click();
} finally {
  await b.close();
}
