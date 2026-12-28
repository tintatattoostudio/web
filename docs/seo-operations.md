# SEO & GEO operations

How to run the parts of the SEO work that live outside the code. Page metadata,
structured data and the sitemap need no upkeep: they are generated from
`src/lib/seo.ts`, `src/lib/structured-data.ts` and `src/lib/artists.ts`.

## Instagram portfolio sync

Artist profile pages show each artist's latest Instagram posts. The sync uses
the official Instagram API with a single read-only permission
(`instagram_business_basic`). An artist who has not connected simply shows
"Portfolio coming soon"; nothing errors.

It needs a host with a persistent disk (not Netlify). Until then every profile
shows the empty state.

### 1. Meta developer app (once)

1. developers.facebook.com → My Apps → Create app (type Business), add the Instagram product.
2. Instagram → API setup with Instagram login. Copy the **Instagram app ID** and **Instagram app secret**.
3. Add the OAuth redirect URI exactly: `https://tinta.tattoo/api/instagram/callback`.
4. App roles → Roles → add each artist as an **Instagram Tester**.
5. Keep the app in Development mode. Do not request any other permission.

### 2. Server environment

| Variable | Purpose |
|----------|---------|
| `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` | From step 2 above |
| `INSTAGRAM_DATA_DIR` | Persistent directory for tokens and images (`/data/instagram` in the Docker image) |
| `CRON_SECRET` | Long random string; protects the sync and link endpoints |

### 3. Connect an artist

Each artist first switches to a free Professional (Creator) account and accepts
the tester invite (Instagram → Settings → Apps and websites → Tester invites).

Get the connect links (valid 7 days):

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://tinta.tattoo/api/instagram/links
```

Send each artist their link. They log in on Instagram, tap Allow, and land on
their profile page. The link only works for the account it was issued for.

### 4. Schedule the sync

Crontab on the server, three times a week:

```
0 5 * * 1,3,6 curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://tinta.tattoo/api/cron/instagram-sync
```

The response lists every artist with a status:

- `not_connected` – has not authorised yet (normal)
- `ok` – synced
- `needs_reconnect` – access was revoked or expired; old posts stay up, send a new link

Tokens last 60 days and are refreshed on every run.

## Self-hosting

```bash
docker build --build-arg NEXT_PUBLIC_MAPTILER_KEY=... -t tinta-web .
docker run -p 3000:3000 -v tinta-data:/data --env-file .env tinta-web
```

The `/data` volume must persist across deploys.

## IndexNow (Bing, ChatGPT search, Copilot)

1. Set `INDEXNOW_KEY` on the server to a random 32-character hex string. It is served at `/indexnow.txt`.
2. After a deploy that changes content: `INDEXNOW_KEY=... pnpm indexnow`.

## Off-site checklist

- **Google Search Console**: verify the domain, submit `/sitemap.xml`, request indexing for the home, FAQ, care, instructions, pricing, artist and `/en` pages.
- **Google Business Profile**: category Tattoo shop; services per style; hours Mon–Fri 10–18; appointment link to `/pricing`; new photos weekly; reply to every review.
- **Reviews**: ask after each healed tattoo. A few per month, steadily, matters more than the total.
- **Bing Webmaster Tools** (import from Search Console), **Bing Places** (import from Google), **Apple Business Connect**.
- **Links**: each artist's Instagram bio links to their page (`tinta.tattoo/artists/<name>`); studio Instagram and Facebook link to the site.
- Keep name, address, hours and email identical everywhere.

## Measuring AI visibility

- Plausible → Sources: visits from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`.
- Once a month, ask ChatGPT, Gemini, Perplexity and Google AI Mode the same questions and note whether Tinta is named:
  - best tattoo studio in Ljubljana
  - fineline tattoo artist Ljubljana
  - traditional / japanese tattoo Ljubljana
  - how much does a tattoo cost in Ljubljana
  - najboljši tattoo studio v Ljubljani
  - tetoviranje Ljubljana cena
  - anime tattoo Slovenija
