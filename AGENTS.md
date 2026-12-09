# ALBION mockups

## albion-v2 verification and deploy artifact

Source: `src/site-albion-v2`.

The current preview/first-launch mode is RU-only. Build it with `NEXT_PUBLIC_RU_ONLY=1`; this keeps EN markdown in `content/en` but excludes EN pages from the generated static artifact. Omit the variable later for the bilingual EN/RU build. In Windows PowerShell use `$env:NEXT_PUBLIC_RU_ONLY="1"; npm run build; Remove-Item Env:NEXT_PUBLIC_RU_ONLY`.

```bash
cd src/site-albion-v2
npm run typecheck
npm run lint
NEXT_PUBLIC_RU_ONLY=1 npm run build
```

The production build is exported to `src/site-albion-v2/out` and must be mirrored into the tracked deploy artifact `albion-v2/` at the repository root. On Windows, run robocopy through PowerShell rather than Git Bash so `/MIR` is not rewritten as a path:

```powershell
robocopy "src\site-albion-v2\out" "albion-v2" /MIR /NFL /NDL /NJH /NJS /NP
# robocopy exit codes 0-7 are success/informational
```

For the crawler, serve the parent directory of the repository (so `/albion-mockups/albion-v2` resolves), then run:

```bash
python -m http.server 3200 --bind 127.0.0.1  # from the parent directory
node src/site-albion-v2/scripts/crawl-check.mjs http://127.0.0.1:3200/albion-mockups/albion-v2
```

Current known crawler noise: intentional `TBC` text in the home crests block. In bilingual builds, an em dash in English apply-page copy may also appear; these are not necessarily broken assets or regressions.

## Enquiry form endpoint

`EnquiryForm` posts JSON to `NEXT_PUBLIC_ENQUIRY_ENDPOINT` when that public env var is set at build time. Because the deploy artifact is static, there is no server-side fallback: without the endpoint the form opens a pre-filled email to `info@albionconsult.co.uk` and honestly labels it as an email handoff rather than a submitted enquiry.

## Production build env vars

Production builds (manual deploy to albion-consult.com) use:

```
SITE_BASE_PATH="" SITE_ORIGIN="https://albion-consult.com" SITE_INDEXABLE="1"
NEXT_PUBLIC_ENQUIRY_ENDPOINT="https://api.albion-consult.com/enquiry"
NEXT_PUBLIC_YM_ID="112940153"
NEXT_PUBLIC_GA4_ID="G-7LFYNETEV9"
```

CI (dev stand) deliberately builds without the analytics IDs so dev traffic does not pollute production analytics. GA4 loads with consent mode v2 (analytics_storage denied until cookie accept); Yandex Metrika loads fully only after consent. GA4 conversion event: generate_lead fires only on successful endpoint submission.

## IndexNow

After content deploys to production, ping Bing/Yandex (incl. the index behind ChatGPT search) so new/updated URLs are discovered same-day instead of weeks:

```bash
cd src/site-albion-v2 && node scripts/indexnow.mjs
```

The key file `public/528a3b72637fb1a902313399352a6a094c1fbbb7.txt` must stay at the site root (protocol requirement). Google does not support IndexNow — for Google use sitemap + GSC as before.
