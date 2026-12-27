# Bulletin

**Bulletin by Datorg Studios** is a free, open-source PDF viewer, fixed-layout annotation editor, and print preparation tool. It is built for personal church bulletin workflows. The application does not require accounts and stores documents in the current browser by default.

## Features

- Switch the interface between persisted System, Light, and Dark appearance modes. System follows the device preference as it changes.
- Create a blank one-page PDF in a saved US Letter, US Legal, or A4 landscape size, then edit it as a fixed-layout document. In the editor, add a blank page, duplicate, delete, reorder, or persistently rotate the current page, and resize a page to A3, A4, A5, US Letter, US Legal, Tabloid, or custom dimensions; page overlays follow their page through structural changes. Import PDFs through the file picker or drag and drop, then view a single page or scroll continuously, browse lazy thumbnails, jump to pages, temporarily rotate the view clockwise or counterclockwise, set custom zoom from 25% to 250%, fit width/page, search extracted text, and select/copy source PDF text in either viewing mode. Existing PDF page rotation is respected by source replacement and overlay placement. Continuous viewing renders and releases nearby canvases and text layers as pages enter or leave the viewport. Same-style text fragments on a visual line are grouped for source replacement while separated columns and font styles remain distinct.
- Select extracted text runs and supported axis-aligned embedded PDF images for fixed-position replacement overlays; use the page-scoped Layers panel to select, name, group, and ungroup overlays, hide them from preview/export, or lock their position and size; add text blocks, PNG/JPEG images, rectangles, lines, and ellipses with optional shape outlines, Shift-click to select overlays together, drag or nudge a selection as a group, snap moving edges and centers to nearby overlays, center a selection on the page, delete a selection, resize individual overlays, replace images, adjust text and shape colors/sizes, align text left/center/right/justify, underline text, set line and character spacing, rotate any overlay, set opacity, reorder overlays in front of or behind other overlays, compare against the untouched source page, and undo/redo up to 50 changes. Overlay rotation and opacity are preserved in edited PDF export. Replacement covers stay pinned to the source location when an overlay moves. Use the focused overlay’s corner grip or arrow keys to adjust its width. Cover the source region before exporting when needed. The Properties panel warns when estimated text height or an unbreakable word exceeds the fixed area.
- Print Center applies saved overlays before page-range filtering and layout imposition, so print-ready output includes the current edits.
- Print Center can download a prepared PDF or save it as a separate document in the browser-local Library.
- Library cards can rename PDFs or create independent local copies.
- Persist default print layout, standard paper size, page orientation, page scaling, pages-per-sheet count, booklet binding/sides, copies, collation, duplex, and color reminders in Settings. The church bulletin preset prepares already-arranged landscape spreads and shows matching printer-dialog reminders.
- Save up to ten local overlay recovery versions per document and restore a saved state from the editor.
- Mark a local PDF and its current overlays as a reusable template, then create an independent copy for the next bulletin.
- Search the local library by filename, filter saved templates, and sort by name, creation date, or modification date.
- Download an untouched PDF directly from the original stored bytes when there are no edits.
- Save and restore a `.bulletin` package containing the source PDF and overlay data.
- Prepare standard or already-arranged spreads, 2/4/6/9/16-up layouts, and left/right saddle-stitch booklets. Standard output supports US Letter, US Legal, A3, A4, A5, Tabloid, and custom paper sizes. Select all/current/odd/even pages or ranges, reverse page order, and configure margins, spacing, borders, grid order, and booklet sides.
- Use desktop keyboard shortcuts for navigation, saving, editing, and search; the full list is in Settings and the User Guide.
- Cloudflare Pages hosting for the browser-local app. A protected file API exists in source but is not deployed; R2 and Access are not configured.

The hosted browser-local instance is available at [rbc-bulletinprinting.pages.dev](https://rbc-bulletinprinting.pages.dev). It stores documents in the current browser and does not have cloud document routes enabled.

The editor replaces source text and supported decoded, axis-aligned PDF image objects with fixed-position overlays. Rotated, clipped, repeated, masked, oversized, or otherwise unsupported image placements and original vector paths remain in the source PDF. Overlay ordering does not change the original PDF's internal objects. Covering source content is an overlay, not secure redaction. The UI warns that edited output preserves original content beneath the overlay. Some complex PDFs, unusual fonts, annotations, or transparency may not match a professional PDF editing suite. Always inspect an exported PDF before printing.

## Stack

React, TypeScript, Vite, Tailwind CSS 4, PDF.js, pdf-lib, `@pdf-lib/fontkit`, EB Garamond, Vitest, Cloudflare Pages Functions, D1, R2, and `jose` for Cloudflare Access JWT verification. The hosted deployment is static and browser-local.

See [ARCHITECTURE.md](ARCHITECTURE.md) for application layers, document flow, and the cloud boundary.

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
npm run test:memory
npm run build
npm run preview
```

Vitest runs focused unit tests. `npm run test:memory` performs 40 sequential synthetic 12-page PDF.js open/read/destroy cycles and reports post-GC Node heap samples. It requires `--expose-gc` and does not measure browser, GPU, or canvas memory. Set `BULLETIN_MEMORY_CYCLES=200` before the command for a longer run; CI uses the 40-cycle default. Keep browser-based PDF checks sequential to limit memory use. The actual reference bulletin belongs outside this repository and is intentionally excluded from Git.

## Cloudflare self-hosting

The existing personal instance is deployed at [https://rbc-bulletinprinting.pages.dev](https://rbc-bulletinprinting.pages.dev). Frontend deployment requires Pages only and does not publish the repository's Functions directory. `npm run deploy` builds the app and stages only static `dist` assets. Cloud document storage is disabled. Do not enable billing or paid features for this project.

Frontend deployment does not need D1, R2, or Access. For an optional protected cloud backend, create a private R2 bucket named `rbc-bulletinprinting-private`, configure owner-only Cloudflare Access for the Pages hostname, then set `ACCESS_AUD` and `ACCESS_TEAM_DOMAIN`. Configure the `DB` and `DOCUMENTS` bindings in `wrangler.toml`, apply the D1 migration, and publish Functions only after testing owner-only authorization. Cloudflare R2 activation may ask for billing information and terms acceptance; do not continue unless the owner chooses to authorize it.

The source API rejects requests without a valid Access JWT, verifies issuer and audience, scopes rows and objects by the token subject, and uses parameterized D1 statements. It supports list, PDF upload, download, and delete. These Functions are not in the current Pages deployment; unknown API paths return 404. Local browser functionality does not depend on them.

## Configuration and data

Production bindings and non-secret Access settings are declared in `wrangler.toml`. No credentials are stored in source. For local Workers development, use Wrangler's local D1/R2 emulation and keep `.dev.vars` private; it is ignored by Git. Cloud backups are not a replacement for local `.bulletin` exports. Delete removes the D1 row and corresponding private R2 object.

## Privacy

No public registration, accounts, analytics, or marketing functionality is included. Browser-local files stay in that browser profile and are not encrypted or synchronized. Cloud documents must not be enabled until Cloudflare Access and private storage are fully configured.

## Print limitations

Bulletin generates print-ready PDFs; it does not talk directly to a printer. Booklet output uses saddle-stitch page pairing and pads to a multiple of four. Verify duplex orientation, paper size, fold, binding edge, margins, and scale in the printer dialog or with a test print. Blank-page detection currently removes pages with no extractable text; a page containing only artwork can therefore be treated as blank.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Do not add church source files or private assets to the repository.
