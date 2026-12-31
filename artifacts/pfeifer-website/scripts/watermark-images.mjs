// Stamps the gallery watermark into project photos kept in public/images, the way
// batch upload does (drawCenteredWatermark in src/lib/browser-image-prep.ts).
// Run ONCE per new photo, then make its WebP copies:
//   node scripts/watermark-images.mjs public/images/a.jpg public/images/b.jpg
// Needs `chromium` on PATH. Text, size and opacity come from the live admin settings.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const files = process.argv.slice(2);
const { contact } = await (await fetch("https://pfeiferbuild.com/api/bridge/site-contact.php")).json();
const mark = { text: contact.watermarkText.trim(), size: contact.watermarkSize, opacity: contact.watermarkOpacity };
if (!mark.text) throw new Error("The watermark is turned off in admin.");

const profile = mkdtempSync(join(tmpdir(), "wm-"));
const chrome = spawn("chromium", ["--headless=new", "--no-sandbox", "--remote-debugging-port=9334", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

async function stamp(dataUrl, watermark) {
  const image = await createImageBitmap(await (await fetch(dataUrl)).blob(), { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  const { width, height } = image;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const font = (px) => `600 ${px}px "Inter", system-ui, -apple-system, sans-serif`;
  let fontPx = Math.max(12, Math.round((watermark.size * width) / 800));
  ctx.font = font(fontPx);
  const measured = ctx.measureText(watermark.text).width;
  if (measured > width * 0.86) fontPx = Math.max(10, Math.floor((fontPx * width * 0.86) / measured));
  ctx.font = font(fontPx);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = Math.max(0.05, Math.min(0.8, watermark.opacity / 100));
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = Math.max(4, Math.round(fontPx * 0.25));
  ctx.shadowOffsetY = Math.max(1, Math.round(fontPx * 0.06));
  ctx.fillStyle = "#ffffff";
  ctx.fillText(watermark.text, width / 2, height / 2);
  return canvas.toDataURL("image/jpeg", 0.88);
}

try {
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    await new Promise((r) => setTimeout(r, 300));
    page = await fetch("http://127.0.0.1:9334/json").then((r) => r.json()).then((t) => t.find((x) => x.type === "page"), () => null);
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  let id = 0;
  const evaluate = (expression) =>
    new Promise((resolve, reject) => {
      socket.onmessage = (event) => {
        const { result } = JSON.parse(event.data);
        if (result.exceptionDetails) reject(new Error(result.exceptionDetails.exception.description));
        else resolve(result.result.value);
      };
      socket.send(JSON.stringify({ id: ++id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
  for (const file of files) {
    const source = `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`;
    const out = await evaluate(`(${stamp})(${JSON.stringify(source)}, ${JSON.stringify(mark)})`);
    writeFileSync(file, Buffer.from(out.split(",")[1], "base64"));
    console.log("stamped", file);
  }
  socket.close();
} finally {
  chrome.kill();
  await new Promise((r) => chrome.on("exit", r));
  rmSync(profile, { recursive: true, force: true });
}
