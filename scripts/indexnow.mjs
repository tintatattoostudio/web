// Tells IndexNow (Bing, and through it ChatGPT search and Copilot) that the
// site's pages changed. Run after a deploy:  INDEXNOW_KEY=... pnpm indexnow
const site = process.env.SITE_URL ?? 'https://tinta.tattoo';
const key = process.env.INDEXNOW_KEY;

if (!key) {
  console.error('INDEXNOW_KEY is not set');
  process.exit(1);
}

const sitemap = await fetch(`${site}/sitemap.xml`).then((r) => r.text());
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(site).host,
    key,
    keyLocation: `${site}/indexnow.txt`,
    urlList,
  }),
});

console.log(`IndexNow: ${response.status} for ${urlList.length} URLs`);
if (!response.ok) process.exit(1);
