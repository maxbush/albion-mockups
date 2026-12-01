// Probe hero fit across a matrix of mobile viewports, in parallel.
// Pass if eyebrow top >= header bottom (no overlap) and content fits the viewport.
// usage: node scripts/probe-hero-matrix.mjs <url>
import { spawn } from "node:child_process";

const [url] = process.argv.slice(2);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const WIDTHS = [320, 320, 320, 320, 360, 360, 390, 390];
const HEIGHTS = [568, 620, 740, 844, 640, 800, 664, 844];

async function probe(w, h, port) {
  const proc = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, "--remote-allow-origins=*", "--user-data-dir=" + process.env.TEMP + "\\edge-mx-" + port, "about:blank"], { stdio: "ignore" });
  const kill = setTimeout(() => { try { spawn("taskkill", ["/F", "/T", "/PID", String(proc.pid)], { stdio: "ignore" }); } catch {} }, 55000);
  try {
    let list;
    for (let i = 0; i < 60; i++) {
      try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {}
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
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await send("Page.navigate", { url });
    await sleep(4500);
    const expr = `(() => {
      const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), height: Math.round(b.height) }; };
      const cls = (part) => [...document.querySelectorAll('div,p,h1')].find(e => typeof e.className === 'string' && e.className.includes(part));
      return JSON.stringify({
        header: r(document.querySelector('header')),
        eyebrow: r(cls('eyebrow')), title: r(document.querySelector('h1')),
        content: r(cls('content')), lead: r(cls('lead')), proof: r(cls('proof')),
        coarse: matchMedia('(pointer: coarse)').matches,
      });
    })()`;
    const res = await send("Runtime.evaluate", { expression: expr, returnByValue: true });
    ws.close();
    return { w, h, ...JSON.parse(res.result.result.value) };
  } catch (e) {
    return { w, h, error: String(e).slice(0, 80) };
  } finally {
    clearTimeout(kill);
    try { spawn("taskkill", ["/F", "/T", "/PID", String(proc.pid)], { stdio: "ignore" }); } catch {}
    proc.kill();
  }
}

// sequential: Edge trees are heavy, and the probe kills the whole tree after each run
const combos = WIDTHS.map((w, i) => [w, HEIGHTS[i]]);
const results = [];
for (let i = 0; i < combos.length; i++) {
  results.push(await probe(combos[i][0], combos[i][1], 9600 + i));
}

console.log("w x h | headerBot | eyebrowTop | overlap? | contentH | title | eyebrow | proof | coarse");
for (const r of results) {
  if (r.error) { console.log(`${r.w}x${r.h} ERROR ${r.error}`); continue; }
  const hb = r.header?.bottom ?? 0;
  const et = r.eyebrow?.top ?? 0;
  const bad = et < hb ? "OVERLAP" : "ok";
  console.log(`${r.w}x${r.h} | hb=${hb} | eyebrowTop=${et} | ${bad} | contentH=${r.content?.height} | title=${r.title?.height} | eyeb=${r.eyebrow?.height} | proof=${r.proof?.height} | coarse=${r.coarse}`);
}
