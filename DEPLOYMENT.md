# Deployment

## Cloudflare Pages

Target: project `rbc-bulletinprinting`, default `pages.dev` hostname. `wrangler.toml` declares the static output, D1 and R2 bindings, and migration directory. The committed D1 ID is for the Datorg Studios account; replace it when self-hosting. Create the named R2 bucket privately.

Before production use, create a Cloudflare Access self-hosted application for the Pages hostname and allow only the owner's identity. Add the Access team domain and application audience tag as Pages variables `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`. The API denies requests when either is missing and verifies signed JWTs against Cloudflare's published JWKS. Never enable cloud file use until Access protects the hostname and the binding/audience values have been verified.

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

The `rbc-bulletinprinting` Pages project and `bulletin` D1 database exist, and migration `0001_documents.sql` is applied. R2 bucket creation is waiting because Cloudflare requires the R2 checkout to be completed first. That checkout lists $0/month within its free allowance but requires account billing details, agreement to terms, and authorization for recurring charges above free limits. No checkout was submitted. The app is not deployed, and Cloudflare Access is not configured yet.

## Local Pages Functions

Wrangler can run local D1/R2 emulation, but Access JWT verification still needs an actual configured team and audience for end-to-end auth. Never substitute a fake token verifier for production checks. For local browser-only use, run `npm run dev`; the PDF viewer, overlays, exports, and local library do not require Cloudflare.
