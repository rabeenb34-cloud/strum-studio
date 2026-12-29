import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.goto("http://localhost:3000");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.waitForSelector(".pose");
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1280, 820, 390, 340]) {
    await p.setViewportSize({ width, height: 850 });
    await p.screenshot({ path: "/tmp/strum" + width + ".png", fullPage: true });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  await click("Minor");
  await p.locator("aside").getByText("Em", { exact: true }).click();
  assert.equal(await p.locator("aside .row strong").textContent(), "E Minor");
  await click("Fingering 1/2");
  await click("Edit");
  await click("Add chord");
  await click("Save loop");
  await p.reload();
  await p.waitForSelector(".steps");
  assert.equal(await p.locator(".steps button").count(), 7);
  await click("Next chord");
  assert.equal(await p.locator("aside .row strong").textContent(), "D Major");
  await click("Faster");
  await click("Start guide");
  await p.waitForSelector(".now:nth-child(2)");
  await click("Stop guide");
  await click("Start camera");
  await p.waitForFunction(
    () => document.querySelector("video")?.readyState >= 2,
  );
  await p.evaluate(
    () =>
      (window.track = document
        .querySelector("video")
        .srcObject.getVideoTracks()[0]),
  );
  await click("Stop camera");
  await p.waitForFunction(() => window.track.readyState === "ended");
  await p.evaluate(
    () =>
      (navigator.mediaDevices.getUserMedia = async () => {
        throw Error("denied");
      }),
  );
  await click("Start camera");
  await p.waitForSelector("[role=alert]");
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await b.close();
}
