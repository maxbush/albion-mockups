// measure hero content vs header overlap at a given viewport width
// usage: node scripts/probe-hero.mjs <url> [width=360] [height=800] [scrollY=0]
import { spawn } from "node:child_process";
const [url, w = "360", h = "800", scrollY = "0"] = process.argv.slice(2);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9500 + Math.floor(Math.random() * 300);
const proc = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "--remote-allow-origins=*", "--user-data-dir=" + process.env.TEMP + "\\edge-probe-" + PORT, "about:blank"], { stdio: "ignore" });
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
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send("Emulation.setTouchEmulationEnabled", { enabled: +w < 700, maxTouchPoints: 5 });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await send("Page.navigate", { url });
await sleep(5000);
await send("Runtime.evaluate", { expression: `window.scrollTo(0,${+scrollY})` });
await sleep(800);
const expr = `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), height: Math.round(b.height) }; };
  const content = document.querySelector('[data-layer="content"]');
  const kids = content ? [...content.querySelectorAll(':scope .' + 'eyebrow'.padEnd(0))] : [];
  const inner = content && content.firstElementChild;
  const rows = inner ? [...inner.children].map((el) => ({ tag: el.tagName, cls: String(el.className).replace(/^.*?([A-Za-z]+)__.*/, '$1'), display: getComputedStyle(el).display, box: r(el) })) : [];
  const dock = document.querySelector('[class*="ctaDock"]');
  return JSON.stringify({ viewport: { w: innerWidth, h: innerHeight }, header: r(document.querySelector('header')), rows, dock: r(dock), coarse: matchMedia('(pointer: coarse)').matches });
})()`;
const res = await send("Runtime.evaluate", { expression: expr, returnByValue: true });
console.log(res.result.result.value);
if (process.env.SHOT) {
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const { writeFileSync } = await import("node:fs");
  writeFileSync(process.env.SHOT, Buffer.from(shot.result.data, "base64"));
  console.error("shot saved");
}
ws.close(); proc.kill(); process.exit(0);
