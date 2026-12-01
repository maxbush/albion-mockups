// Capture network requests + statuses for a page load, focus on 404s.
// usage: node scripts/probe-net.mjs <url> [width]
import { spawn } from "node:child_process";
const [url, w = "1440"] = process.argv.slice(2);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9800 + Math.floor(Math.random() * 150);
const proc = spawn(EDGE, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${PORT}`, "--remote-allow-origins=*", "--user-data-dir=" + process.env.TEMP + "\\edge-net-" + PORT, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { console.error("timeout"); proc.kill(); process.exit(2); }, 60000);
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
const reqs = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === "Network.requestWillBeSent") reqs.set(d.params.requestId, { url: d.params.request.url, type: d.params.type });
  if (d.method === "Network.responseReceived") { const r = reqs.get(d.params.requestId); if (r) r.status = d.params.response.status; }
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: 900, deviceScaleFactor: 1, mobile: +w < 700 });
await send("Page.navigate", { url });
await sleep(6000);
// scroll through the page so in-viewport link prefetching fires
const h = (await send("Runtime.evaluate", { expression: "document.documentElement.scrollHeight", returnByValue: true })).result.result.value;
for (let y = 0; y < h; y += 600) { await send("Runtime.evaluate", { expression: `window.scrollTo(0,${y})` }); await sleep(150); }
await send("Runtime.evaluate", { expression: "window.scrollTo(0,0)" });
await sleep(2500);
const all = [...reqs.values()];
const bad = all.filter((r) => r.status >= 400);
console.log(`total ${all.length}, failed ${bad.length}`);
const count = {};
for (const r of bad) {
  const short = r.url.replace(/^https?:\/\/[^/]+/, "").replace(/\/albion-mockups\/albion-v2/, "");
  count[short] = (count[short] || 0) + 1;
}
for (const [u, c] of Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(c, u);
ws.close(); proc.kill(); process.exit(0);
