# Carlamxx

importa https://github.com/Tayson01/carlixz-global-experience-98897c57/

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://carlamxx.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ddcf8b08-4c3c-4d6d-a6b3-39bde5612aa5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Firecrawl (scrape, crawl, extract, search)

Interfața este la `/ro/firecrawl` (pagină neindexată). Toate apelurile trec prin server; cheia nu ajunge niciodată în browser.

| Endpoint | Metodă | Corp / parametri |
| --- | --- | --- |
| `/api/firecrawl/scrape` | POST | `{ "url": "https://..." }` |
| `/api/firecrawl/extract` | POST | `{ "url": "https://...", "prompt": "ce să extragă (opțional)" }` |
| `/api/firecrawl/search` | POST | `{ "query": "...", "limit": 5, "withContent": false }` |
| `/api/firecrawl/crawl` | POST | `{ "url": "https://...", "limit": 10 }` → `{ id }` |
| `/api/firecrawl/crawl-status?id=...` | GET | progres + pagini citite |

Codul comun este în `src/lib/firecrawl-core.ts` (doar `fetch`, compatibil Cloudflare Workers). Îl folosesc:
- `functions/api/firecrawl/[action].ts` — Cloudflare Pages Functions;
- `src/routes/api/firecrawl.$action.ts` — aceleași adrese pe hostingul Lovable.

### Configurare în Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** și alege acest repository.
2. Build command: `npm run build`. Folderul `functions/` rămâne în rădăcina proiectului; Cloudflare îl detectează automat.
3. După creare: proiectul → **Settings** → **Variables and Secrets** → **Add**:
   - Type: **Secret**
   - Name: `FIRECRAWL_API_KEY`
   - Value: cheia ta de pe https://www.firecrawl.dev/app/api-keys (începe cu `fc-`)
   - Adaug-o pentru **Production** și, dacă vrei, și pentru **Preview**.
4. **Deployments** → **Retry deployment** (variabilele noi se aplică doar la un deploy nou).
5. Test: `curl -X POST https://<proiect>.pages.dev/api/firecrawl/scrape -H "Content-Type: application/json" -d '{"url":"https://example.com"}'` trebuie să întoarcă `"success": true`.

Local cu Wrangler: pune `FIRECRAWL_API_KEY=fc-...` într-un fișier `.dev.vars` (nu îl adăuga în Git) și rulează `npx wrangler pages dev <folder-static>`.

Nu pune cheia în cod, în `.env` comis sau în variabile `VITE_*` (acelea ajung în browser). Endpoint-urile sunt publice: oricine știe adresa poate consuma credite Firecrawl, așa că urmărește consumul în contul Firecrawl.
