// Generates robots.txt and sitemap.xml into out/ after the static export.
// Reads the page inventory from src/generated/pages.json so EN/RU pairs
// become xhtml:link alternates inside the sitemap.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ORIGIN = (process.env.SITE_ORIGIN ?? "https://maxbush.github.io").replace(/\/$/, "");
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const INDEXABLE = process.env.SITE_INDEXABLE === "1";
const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const PAGES_JSON = fileURLToPath(new URL("../src/generated/pages.json", import.meta.url));

const { pages } = JSON.parse(readFileSync(PAGES_JSON, "utf8"));
const live = pages.filter((p) => p.publish !== false);

// ---- robots.txt ----
const robots = INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;
writeFileSync(`${OUT}robots.txt`, robots);
console.log(`robots.txt written (indexable=${INDEXABLE})`);

// ---- sitemap.xml ----
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// The homepages are React components, not markdown pages, so they never reach pages.json.
// Add them manually — after a migration the root URLs are the most important entries in the map.
const rootEntries = ["/", "/ru/"].map((root) => {
  const loc = `${ORIGIN}${root}`;
  const pair = root === "/" ? `${ORIGIN}/ru/` : `${ORIGIN}/`;
  const selfLang = root === "/" ? "en-GB" : "ru";
  const pairLang = root === "/" ? "ru" : "en-GB";
  const xDefault = `${ORIGIN}/`;
  return `  <url>
    <loc>${esc(loc)}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <xhtml:link rel="alternate" hreflang="${selfLang}" href="${esc(loc)}"/>
    <xhtml:link rel="alternate" hreflang="${pairLang}" href="${esc(pair)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(xDefault)}"/>
  </url>`;
});

const entries = live.map((p) => {
  const loc = `${ORIGIN}${p.url}`;
  const alts = [];
  if (p.pair) {
    const selfLang = p.lang === "ru" ? "ru" : "en-GB";
    const pairLang = p.lang === "ru" ? "en-GB" : "ru";
    alts.push(`    <xhtml:link rel="alternate" hreflang="${selfLang}" href="${esc(loc)}"/>`);
    alts.push(`    <xhtml:link rel="alternate" hreflang="${pairLang}" href="${esc(ORIGIN + p.pair)}"/>`);
    alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(p.lang === "ru" ? ORIGIN + p.pair : loc)}"/>`);
  }
  return `  <url>\n    <loc>${esc(loc)}</loc>
    <lastmod>${BUILD_DATE}</lastmod>\n${alts.join("\n")}\n  </url>`;
});
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...rootEntries, ...entries].join("\n")}\n</urlset>\n`;
writeFileSync(`${OUT}sitemap.xml`, sitemap);
console.log(`sitemap.xml written: ${live.length + 2} urls`);
