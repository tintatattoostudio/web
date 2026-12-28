# SEO & GEO operations

How to run the parts of the SEO work that live outside the code. Page metadata,
structured data and the sitemap need no upkeep: they are generated from
`src/lib/seo.ts`, `src/lib/structured-data.ts` and `src/lib/artists.ts`.

## Instagram portfolio sync

Artist profile pages show each artist's latest Instagram posts. The sync uses
Meta's **Unified login** (Facebook Login for Business) with a custom login
configuration that grants one read-only permission, `instagram_basic`, on
Instagram accounts only. An artist who has not connected simply shows
"Portfolio coming soon"; nothing errors.

It needs a host with a persistent disk (not Netlify). Until then every profile
shows the empty state.

### 1. Meta developer app (once)

1. developers.facebook.com → My Apps → Create app, use case **Manage messaging & content on Instagram**. The app must be owned by a business portfolio.
2. Use cases → Customize → Permissions and features: add `instagram_basic`.
3. Facebook Login for Business → Configurations → create a configuration. Do **not** use the default template (it asks for ads, messaging, comments and publishing).
   - Login variation: General
   - Access token: System-user access token
   - Assets: Instagram accounts only
   - Permissions: `instagram_basic` only
4. In the configuration, save the redirect URL exactly: `https://tinta.tattoo/api/instagram/callback`.
5. Use cases → Customize → **API setup with Unified login**: check the configuration is listed as compatible (it needs the "Instagram Login Compatible" label for artists to be offered the Instagram login).
6. App roles → Roles → add each artist as an **Instagram Tester**.
7. Keep the app unpublished (development mode).

### 2. Server environment

| Variable | Where to find it |
|----------|------------------|
| `META_APP_ID`, `META_APP_SECRET` | App settings → Basic (the Meta app's own ID and secret) |
| `META_LOGIN_CONFIG_ID` | Facebook Login for Business → Configurations → the configuration's ID |
| `INSTAGRAM_DATA_DIR` | Persistent directory for tokens and images (`/data/instagram` in the Docker image) |
| `CRON_SECRET` | Long random string you generate; protects the sync and link endpoints |

### 3. Connect an artist

Each artist needs:

- a Professional (Creator or Business) Instagram account, which is free;
- the tester invite accepted (instagram.com → Settings → Website permissions → Apps and websites → Tester invites);
- **a Meta business portfolio that owns their Instagram account, with full control of it.** System-user tokens are issued to a business portfolio, so Meta asks the artist to pick one during login. A portfolio is free (business.facebook.com) and no Facebook Page is needed.

Get the connect links (valid 7 days):

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://tinta.tattoo/api/instagram/links
```

Send each artist their link. They log in, choose their portfolio and their
Instagram account, and land on their profile page. If they share a different
account than the one the link is for, nothing is stored and they are told
which account to pick.

### 4. Schedule the sync

Crontab on the server, three times a week:

```
0 5 * * 1,3,6 curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://tinta.tattoo/api/cron/instagram-sync
```

The response lists every artist with a status:

- `not_connected` – has not authorised yet (normal)
- `ok` – synced
- `needs_reconnect` – access was removed; old posts stay up, send a new link

System-user tokens do not expire. Access ends only if the artist removes the app or moves the account to another portfolio; they then show as `needs_reconnect`.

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
