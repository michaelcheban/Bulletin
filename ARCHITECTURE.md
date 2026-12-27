# Architecture

## Browser application

`src/App.tsx` owns navigation, browser-local documents, the PDF.js document/render lifecycle, page search, overlay editing, package serialization, and print exports. `src/textGrouping.ts` conservatively groups same-style PDF text fragments by baseline and horizontal gap for source-run editing. `src/pdfImages.ts` tracks PDF graphics-state transforms and selects complete axis-aligned image XObjects; `App.tsx` converts decoded RGBA data to local PNG overlays with a five-million-pixel per-page extraction budget. Rotated, clipped, repeated, masked, and unsupported image placements stay in the source page. `src/documentStore.ts` persists full PDF records in IndexedDB and migrates the earlier localStorage library on first load; localStorage remains a fallback when IndexedDB is unavailable. PDF.js renders the visible page only; stale page requests are stopped before they can write to the canvas, and nearby thumbnails render at a small scale when they approach the viewport and cancel their task when unmounted. Viewer rotation, fit, and overlay display coordinates are computed from the page dimensions; editor coordinates stay in PDF space. pdf-lib copies existing pages for print output and adds new text overlays for changed exports. If no overlay exists, export uses the exact imported source bytes.

`src/shortcuts.ts` resolves desktop key combinations while the app component performs actions. Text inputs and textareas are excluded so browser and text-editing shortcuts remain available. Copy/paste uses a browser-session overlay clipboard.

Coordinates for text overlays are stored in PDF point units from the top-left of the rendered page. Export converts the vertical coordinate to PDF's bottom-left origin. Unrelated source page content is not reflowed.

The editor extracts current-page text runs and supported axis-aligned image XObjects and presents hit targets over them. Selecting one creates a replacement overlay at its extracted coordinates and stores a separate source cover box. Moving the replacement leaves the white cover at the original coordinates so the source object does not reappear. New and selected overlays can be moved by drag/drop. Each text, width, color, position, add, or remove change is checkpointed in a bounded 50-entry undo/redo history.

## Persistence

The browser stores each source PDF as base64 and overlay metadata in IndexedDB, which supports larger local libraries than localStorage. Existing `bulletin.documents.v1` data is migrated on startup. If IndexedDB is unavailable or rejects a write, Bulletin falls back to localStorage and displays a quota warning. `.bulletin` files are JSON packages containing the source bytes and overlay model. Cloud storage is optional and separate.

## Cloudflare API

Pages Function `functions/api/documents/[[path]].ts` verifies `cf-access-jwt-assertion` against the configured Access team JWKS, issuer, and audience. Every object operation is scoped to the JWT subject. D1 stores owner, name, object key, size, and timestamps. R2 stores private PDF bodies. There is no public bucket or unauthenticated API route for private documents.

## Print composition

`src/printDocument.ts` separates page selection from imposition. It copies pages unchanged for Standard and Already arranged spread output; n-up grids support 2, 4, 6, 9, and 16 pages with horizontal or vertical order, margins, spacing, and optional borders. Booklets pad the selected sequence to multiples of four and support left/right bindings and front/back sheet selection. Browser-only printer controls remain outside the generated PDF.

## Resource handling

Only one main page is rasterized at the selected zoom. A page render is cancelled when a newer render replaces it. Thumbnail canvases are small and only nearby thumbnails render; each task is cancelled on unmount. Print jobs run sequentially. PDF.js worker is used for parsing/rendering.

## Current limits

The editor does not reconstruct the complete original PDF into native editable layers. Supported source text and axis-aligned image objects use replacement overlays and source-position cover boxes. Rotated/clipped/repeated/masked image placements and vector shapes remain in the PDF background. Text overlays support fixed-position additions and optional white cover rectangles. Native format is a JSON package rather than a compressed archive. Up to ten manually saved overlay snapshots are stored with each local document and can be restored; they do not preserve independent PDF byte versions. Cloud D1/R2 functions remain source-only and are not deployed or used by the current UI.
