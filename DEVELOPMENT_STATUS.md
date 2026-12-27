# Development status

Updated: 2026-12-27

## Current status

Browser-local release is deployed to https://rbc-bulletinprinting.pages.dev and the source is published under MIT at https://github.com/michaelcheban/Bulletin. The Pages deployment stages only static assets: it has no Functions, D1/R2 bindings, or cloud document endpoints. Local PDF viewing, overlays, printing, exporting, and IndexedDB storage remain available. Do not represent this as the full master specification being complete.

## Implemented

- React/TypeScript/Vite application shell with Home, PDF Viewer, Editor, Print Center, Library, and Settings views.
- PDF import validation (PDF type, 200 MB cap), source preservation in browser storage, PDF.js page render with stale-task cancellation and page-proxy cleanup, page navigation, actual-size/fit-width/fit-page zoom, page jump, rotation, fullscreen, text search, page metadata, and lazy nearby-page thumbnails.
- Untouched export path downloads the stored source bytes without rebuilding the PDF.
- Edited-export failures distinguish protected/encrypted inputs from general parse failures and keep original download/print guidance visible without modifying source bytes.
- Conservative source text-run grouping by baseline, style, and gap, plus fixed-position text overlay editing, supported axis-aligned embedded-image replacement, and local PNG/JPEG image insertion/replacement/movement/aspect-preserving resize/export, source bold/italic inference when PDF.js exposes font metadata, embedded EB Garamond regular/bold/italic/bold italic overlays, pointer drag, resize handle and keyboard width adjustment, original-versus-edited view toggle, and bounded undo/redo; source cover boxes stay at original coordinates when replacement overlays move; unrelated page coordinates are not reflowed. Overlay edits autosave to browser IndexedDB.
- Addable filled rectangle and line overlays with editable color and dimensions, drag/resize, explicit bring-to-front/send-to-back ordering, native package round-tripping, and PDF export. Overlay order is user-editable; original PDF objects remain untouched.
- Shift-click multi-selection for overlays, group pointer-drag and arrow-key movement, group removal, page-center alignment, and nearby edge/center snapping with visible guides. The focused overlay retains single-object resize and properties behavior.
- Per-overlay rotation and opacity for text, image, and shape overlays, including package validation, clockwise browser preview, and rotated/transparency-aware PDF export.
- `.bulletin` JSON package export/import. Browser-local documents now use IndexedDB with migration from the earlier localStorage library and a quota-limited fallback. Up to ten manual overlay version snapshots can be saved and restored per local document. Browser check reloaded both migrated local PDFs successfully.
- Standard page selection; 2/4/6/9/16-up output with horizontal/vertical page order, margins, gutters, borders; left/right booklet binding with both/front/back sheet output and four-page padding; text-based blank-page skip.
- Desktop shortcuts for opening, saving, Print Center, undo/redo, selected-overlay copy/paste/duplicate/delete, arrow-key movement, viewer search, and deselection; inputs and text areas keep their normal editing shortcuts.
- Print Center applies current saved overlay edits before page filtering, n-up layout, and booklet imposition; unit tests verify the print-source branch.
- Pages Function with Access JWT signature/issuer/audience validation and per-subject D1/R2-scoped list/upload/download/delete operations; tests reject missing Access assertions and missing bindings.
- D1 migration, Wrangler bindings, Git ignore rules, MIT license, documentation, and booklet/range/byte-copy unit tests.
- Reference inspection: 3 pages, 1008 × 612 pt; first 2 are spreads, page 3 has no extractable text; EB Garamond regular/bold/italic/bold-italic embedded; 16 image placements and 16 corresponding soft masks.

## Still required for complete goal

- Verify encrypted and malformed PDFs through actual sample files; confirm rapid page/zoom changes do not let stale renders overwrite the canvas in a longer document stress run.
- Improve editing of original PDF objects: supported text runs and axis-aligned decoded image XObjects now use replacement overlays, while rotated, clipped, repeated, masked, oversized, and unsupported images plus vector paths remain in the source page. Richer mixed-run formatting and overflow detection remain open.
- Improve source text grouping and verify style inference against a wider range of PDFs; broaden font coverage beyond the bundled Latin EB Garamond. Drag movement, resize, original comparison toggle, and bounded undo/redo are implemented; automated tests cover their behavior.
- Browser-local overlay version snapshots and PDF/overlay template copies are implemented. Template creation/use passed a browser smoke check. Saved overlay snapshot recovery survived a full browser reload and restored the earlier overlay state.
- Cloudflare Pages project is deployed at https://rbc-bulletinprinting.pages.dev. The deployment command stages only `dist`, omits `functions/`, and includes a top-level 404 page so `/api/documents` is unavailable. R2 is waiting on Cloudflare checkout, which requires accepting terms and authorizing a payment method for recurring charges after free limits; nothing was submitted. Cloudflare Access is not configured, and the UI does not call the cloud API. The existing D1 account setup is not bound to the static deployment.
- The public `Bulletin` repository has MIT licensing, installation/self-hosting guidance, dependency notices, and privacy-checked Git history. GitHub Actions runs `npm ci`, `npm test`, `npm run build`, and `npm audit` on pushes.
- Browser-based repeated-open memory test, complete accessibility review, and physical printer verification remain pending. Production responsive checks covered the Home, PDF Viewer, Editor, and Print Center empty states at 390 px and 1280 px widths.

## Known limitations and risks

- White cover overlays do not securely remove source content.
- Modified overlay export embeds EB Garamond for new overlays. Replacements infer bold/italic only when PDF.js exposes usable font metadata and do not recover arbitrary source font, spacing, or exact glyph metrics; unsupported characters fall back to Helvetica when available.
- IndexedDB quota can still be exceeded; if so, export `.bulletin` backups.
- Blank-page detection currently considers extractable text; artwork-only pages can be marked blank.
- Booklet output is two-up landscape-sized per original page dimension; verify intended paper orientation, duplex flip, and printer handling before use.
- Cloud API accepts known-size PDF uploads up to 200 MB; authenticated integration tests remain pending.

## Recent verification

- `npm test`: 114 tests passed with a two-worker cap after adding shape/package/export, group-movement, snapping, alignment, opacity, rotation, fixed source-cover, and PDF image-placement coverage. PDF tests inspect loaded PDF transparency resources for text, image, and shape alpha. The geometry tests cover shared page-origin clamping, non-selected object preservation, snap threshold/guide coordinates, and centering selections. The local UI smoke test inserted rectangle and line overlays, verified properties/layer controls, exported the document, and rendered the resulting PDF to confirm shape pixels; its synthetic fixture was removed from browser storage afterward. A second UI check Shift-clicked two overlays, verified both selected, moved both with one arrow-key press, removed the group, and deleted its synthetic document from browser storage. A third UI check verified both page-center alignment controls against two selected shapes; their group bounding box centered while object sizes stayed fixed. A fourth UI check set opacity to 50 percent and rendered the exported PDF; the output pixel matched the expected half-opacity blend. A PDF raster probe confirmed positive overlay angles export clockwise around the lower-left PDF origin, matching the editor anchor. Export content-matrix tests verify a moved text replacement uses its original fixed cover box. Synthetic operator-list tests cover nested and direct image transforms and skip rotated, flipped, and clipped images. The private reference PDF browser smoke test showed seven image replacement targets on page 1; conversion/export of a selected source image still needs a full UI acceptance pass. The synthetic fixture and output were deleted. A prior local UI smoke test imported a synthetic 10-page PDF, selected odd pages and 9-up vertical order with borders, then exported one sheet; `pdfinfo` confirmed 1 output page and `pdftotext -layout` confirmed pages 1, 3, 5, 7, and 9 in vertical order. Browser checks also confirmed edited print output, local persistence/version recovery, template copies, and shortcut navigation. Production Home and Print Center rendered at 1280 px; Home and PDF Viewer rendered at 390 px without horizontal overflow. The mobile viewport metrics were 390 px document width for a 390 px viewport.
- `npm run build`: passed after dynamic PDF engine splitting. PDF.js/pdf-lib are deferred from the app-shell bundle.
- Browser check: imported the reference, verified page metadata and search, selected a source date run, applied a covered replacement, exported an edited PDF, and generated booklet output.
- Actual reference acceptance check: confirmed source is unencrypted, 3 pages at 1008 × 612 pt, four font entries, 16 image placements and 16 soft masks, and 577 words. The unchanged app export was SHA-256 byte-identical. Replaced one source text run in a local copy with synthetic test text and exported it: all original words retained their exact extracted coordinates across pages, an untouched spread rendered pixel-identically, and the edited page's rendered difference was confined to the selected source region. The local library copy and generated test files were deleted after verification.
- Browser check: editor supports undo and redo, and a dragged text block changes its stored page coordinates.
- Automated checks cover image overlay package validation and PNG PDF embedding, source bold/italic inference, text-run grouping across gaps/styles/baselines, and local version snapshot isolation, retention, and restoration.
- `npm audit`: 0 vulnerabilities.
