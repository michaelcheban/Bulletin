# Deployment

## Cloudflare Pages

Target: project `rbc-bulletinprinting`, default hostname `https://rbc-bulletinprinting.pages.dev`. The release command stages only Vite's `dist` directory in a temporary folder before deploying, so the repository's `functions/` directory and its cloud storage API routes are not published. The deployed app uses browser-local document storage. `wrangler.toml` retains the D1/R2 configuration for later protected backend deployment; the committed D1 ID is for the Datorg Studios account, and the named R2 bucket does not exist yet.

The current Pages deployment is frontend-only and has no cloud document API routes. A top-level `404.html` also makes unknown paths such as `/api/documents` return a 404 instead of the SPA page. Before publishing Functions or enabling cloud file use, create a Cloudflare Access self-hosted application for the Pages hostname and allow only the owner's identity. Add the Access team domain and application audience tag as Pages variables `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`. The API denies requests when either is missing and verifies signed JWTs against Cloudflare's published JWKS. Never publish cloud file routes until Access protects the hostname and the binding/audience values have been verified.

```sh
npm ci
npx wrangler login
npx wrangler d1 create bulletin
# Replace database_id in wrangler.toml with the returned value.
npx wrangler r2 bucket create rbc-bulletinprinting-private
npx wrangler d1 migrations apply bulletin --remote
npm run deploy
```

No domain purchase, billing authorization, public bucket access, or unrelated DNS change is needed. The Pages URL itself is not an access control. Keep `wrangler.toml` free of secrets. Cloudflare dashboard authentication and resource creation are owner-account actions.

## Current account setup

The `rbc-bulletinprinting` Pages project and `bulletin` D1 database exist, and migration `0001_documents.sql` is applied. The frontend deploys without publishing Functions. R2 bucket creation is waiting because Cloudflare requires the R2 checkout to be completed first. That checkout lists $0/month within its free allowance but requires account billing details, agreement to terms, and authorization for recurring charges above free limits. No checkout was submitted. Cloudflare Access is not configured.

## Local Pages Functions

Wrangler can run local D1/R2 emulation, but Access JWT verification still needs an actual configured team and audience for end-to-end auth. Never substitute a fake token verifier for production checks. For local browser-only use, run `npm run dev`; the PDF viewer, overlays, exports, and local library do not require Cloudflare.
