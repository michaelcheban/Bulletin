# Bulletin

**Bulletin by Datorg Studios** is a free, open-source PDF viewer, fixed-layout annotation editor, and print preparation tool. It is built for personal church bulletin workflows. The application does not require accounts and stores documents in the current browser by default.

## Features

- Import and view PDF files, browse page thumbnails, zoom, and search extracted text.
- Select extracted text runs for fixed-position replacement overlays, add text blocks, drag and resize overlays, edit text/size/color/width and EB Garamond regular/bold/italic styling, compare against the untouched source page, and undo/redo up to 50 changes. Use the selected overlay’s corner grip or arrow keys to adjust its width. Cover the source region before exporting when needed.
- Save up to ten local overlay recovery versions per document and restore a saved state from the editor.
- Mark a local PDF and its current overlays as a reusable template, then create an independent copy for the next bulletin.
- Download an untouched PDF directly from the original stored bytes when there are no edits.
- Save and restore a `.bulletin` package containing the source PDF and overlay data.
- Prepare standard, already-arranged spread, 2/4-up, or saddle-stitch booklet PDFs; choose page ranges and skip pages without extractable text.
- Optional Cloudflare Pages, D1, R2, and Cloudflare Access protected file API configuration.

The editor currently adds overlays. It does not convert every original PDF text run, vector, and image into individually editable objects. Covering source content is an overlay, not secure redaction. The UI warns that edited output preserves original content beneath the overlay. Some complex PDFs, unusual fonts, annotations, or transparency may not match a professional PDF editing suite. Always inspect an exported PDF before printing.

## Stack

React, TypeScript, Vite, Tailwind CSS 4, PDF.js, pdf-lib, `@pdf-lib/fontkit`, Fontsource EB Garamond, Vitest, Cloudflare Pages Functions, D1, R2, and `jose` for Cloudflare Access JWT verification.

## Requirements and local use

Requires Node.js 22. The app runs entirely in the browser for local workflows.

```sh
npm ci
npm run dev
```

Open the local Vite URL shown in the terminal. Import a PDF from **Open PDF**. Documents are saved in IndexedDB in this browser profile, with localStorage fallback if IndexedDB is unavailable. Browser storage is finite and can be cleared by the browser; export a `.bulletin` package for an independent backup.

## Development checks

```sh
npm test
npm run build
npm run preview
```

Vitest runs focused unit tests. Keep browser-based PDF checks sequential to limit memory use. The actual reference bulletin belongs outside this repository and is intentionally excluded from Git.

## Cloudflare self-hosting

The Pages project name defaults to `rbc-bulletinprinting`. It can use the free `pages.dev` address; no custom domain is required. Deploying requires an authenticated Cloudflare account with Pages, D1, and R2 enabled. Do not enable billing or paid features for this project.

1. Create a private R2 bucket named `rbc-bulletinprinting-private`.
2. Create a D1 database named `bulletin`. Replace the committed owner-account `database_id` in `wrangler.toml` with the ID returned for your account.
3. Apply the schema: `npx wrangler d1 migrations apply bulletin --remote`.
4. Create a Cloudflare Access application covering the Pages hostname. Restrict it to the owner's identity. Set the application audience tag and team domain as `ACCESS_AUD` and `ACCESS_TEAM_DOMAIN` in Pages production variables. Access must be active and checked before private cloud storage is enabled.
5. Confirm the Pages D1 binding `DB` and R2 binding `DOCUMENTS` match `wrangler.toml`. Keep the R2 bucket private; do not create public object URLs or permissive CORS rules.
6. Publish with `npm run deploy` after the account configuration is complete.

The API rejects requests without a valid Access JWT, verifies issuer and audience, scopes rows and objects by the token subject, and uses parameterized D1 statements. It supports list, PDF upload, download, and delete. When these bindings are absent, local browser functionality still works and the API returns a configuration error.

## Configuration and data

Production bindings and non-secret Access settings are declared in `wrangler.toml`. No credentials are stored in source. For local Workers development, use Wrangler's local D1/R2 emulation and keep `.dev.vars` private; it is ignored by Git. Cloud backups are not a replacement for local `.bulletin` exports. Delete removes the D1 row and corresponding private R2 object.

## Privacy

No public registration, accounts, analytics, or marketing functionality is included. A Pages URL is not authentication. Protect the hosted instance with Cloudflare Access before storing church documents there. Browser-local files are private to that browser profile, not encrypted, and not automatically synchronized.

## Print limitations

Bulletin generates print-ready PDFs; it does not talk directly to a printer. Booklet output uses saddle-stitch page pairing and pads to a multiple of four. Verify duplex orientation, paper size, fold, binding edge, margins, and scale in the printer dialog or with a test print. Blank-page detection currently removes pages with no extractable text; a page containing only artwork can therefore be treated as blank.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Do not add church source files or private assets to the repository.
