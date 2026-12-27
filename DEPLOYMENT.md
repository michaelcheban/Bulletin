# Deployment

## Cloudflare Pages

Target: project `rbc-bulletinprinting`, default `pages.dev` hostname. `wrangler.toml` declares the static output, D1 and R2 bindings, and migration directory. Set the D1 database ID after creating the free-tier database. Create the named R2 bucket privately.

Before production use, create a Cloudflare Access self-hosted application for the Pages hostname and allow only the owner's identity. Add the Access team domain and application audience tag as Pages variables `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`. The API denies requests when either is missing and verifies signed JWTs against Cloudflare's published JWKS. Never enable cloud file use until Access protects the hostname and the binding/audience values have been verified.

```sh
npm ci
npx wrangler login
npx wrangler d1 create bulletin
# Set database_id in wrangler.toml to the returned value.
npx wrangler r2 bucket create rbc-bulletinprinting-private
npx wrangler d1 migrations apply bulletin --remote
npm run deploy
```

No domain purchase, billing authorization, public bucket access, or unrelated DNS change is needed. The Pages URL itself is not an access control. Keep `wrangler.toml` free of secrets. Cloudflare dashboard authentication and resource creation are owner-account actions.

## Local Pages Functions

Wrangler can run local D1/R2 emulation, but Access JWT verification still needs an actual configured team and audience for end-to-end auth. Never substitute a fake token verifier for production checks. For local browser-only use, run `npm run dev`; the PDF viewer, overlays, exports, and local library do not require Cloudflare.
