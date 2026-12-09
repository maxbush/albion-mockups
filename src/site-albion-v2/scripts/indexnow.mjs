// IndexNow: мгновенный пинг новых/изменённых URL в Bing (включая индекс ChatGPT-поиска) и Яндекс.
// Google протокол не поддерживает — для него всё как раньше через sitemap+GSC.
// Запуск после контентного деплоя:  node scripts/indexnow.mjs
// Ключ лежит в public/<KEY>.txt и отдаётся с корня сайта — это by design протокола.
const KEY = "528a3b72637fb1a902313399352a6a094c1fbbb7";
const HOST = "albion-consult.com";

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urls = [...new Set([...xml.matchAll(/<loc>(https:\/\/albion-consult\.com\/[^<]+)<\/loc>/g)].map((m) => m[1]))];
console.log(`URLs в sitemap: ${urls.length}`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  }),
});
console.log(`IndexNow ответ: ${res.status} — ${res.status === 200 || res.status === 202 ? "принято" : "ПРОБЛЕМА, см. тело: " + (await res.text())}`);
