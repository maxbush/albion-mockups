// Generic JS-eval probe: run an expression in a mobile-emulated page and print the result.
// usage: node scripts/probe-eval.mjs <url> <js-expression> [width] [height] [scrollY] [shotpath]
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const [url, expr, w = "360", h = "800", scrollY = "0", shot] = process.argv.slice(2);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9400 + Math.floor(Math.random() * 150);
const proc = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "--remote-allow-origins=*", "--user-data-dir=" + process.env.TEMP + "\\edge-ev-" + PORT, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { try { spawn("taskkill", ["/F", "/T", "/PID", String(proc.pid)], { stdio: "ignore" }); } catch {} process.exit(2); }, 55000);
let list;
for (let i = 0; i < 50; i++) {
  try { list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (list.length) break; } catch {}
  await sleep(200);
}
const page = list.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send("Emulation.setTouchEmulationEnabled", { enabled: +w < 700, maxTouchPoints: 5 });
await send("Page.navigate", { url });
await sleep(5000);
if (+scrollY) {
  await send("Runtime.evaluate", { expression: `window.scrollTo(0,${+scrollY})` });
  await sleep(700);
}
const res = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
console.log(JSON.stringify(res.result.result.value ?? res.result.result, null, 0));
if (shot) {
  const s = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(shot, Buffer.from(s.result.data, "base64"));
  console.error("shot saved");
}
try { spawn("taskkill", ["/F", "/T", "/PID", String(proc.pid)], { stdio: "ignore" }); } catch {}
ws.close(); proc.kill(); process.exit(0);
