# Architecture

Bulletin is a browser-first React and TypeScript application. The current hosted release serves static Vite assets from Cloudflare Pages. PDF documents and edits stay in the active browser profile; no document API is deployed.

## Application layers

- `src/App.tsx` coordinates navigation, PDF lifecycle, local persistence, editing state, and print settings.
- PDF.js is loaded on demand for page parsing, text extraction, rendering, and page metadata. Rendering is limited to the active page and nearby thumbnails; obsolete render tasks are cancelled and page proxies are cleaned up. One-shot import, package-validation, and blank-page-analysis tasks are destroyed in a `finally` path.
- The editor keeps source PDF bytes intact and stores user changes as page-coordinate overlays. Supported text runs and supported image placements receive fixed-position replacement overlays. Original page objects are not rewritten by those edits.
- `src/editedPdf.ts` applies overlays to a copy of source bytes with pdf-lib and fontkit. The no-edit export path returns the original stored bytes directly. `src/pageManagement.ts` applies page insertion, duplication, deletion, reordering, persistent 90-degree rotation, and dimension changes to local PDF bytes, remapping overlay and source-image page references in the same operation. Rotated viewer/editor overlays are positioned against unrotated PDF coordinates and the page's effective display rotation.
- Print preparation applies saved overlays before page selection, n-up layout, and booklet imposition.
- `src/documentStore.ts` stores full local documents in IndexedDB. Active overlay edits are debounced for 350 ms and write only that document record; switching documents flushes pending edits. Validated preferences, including appearance and blank-page defaults, remain in localStorage. `.bulletin` packages provide portable local backups.

## Important modules

| Module | Responsibility |
| --- | --- |
| `pdfOps.ts`, `textGrouping.ts`, `sourceStyle.ts`, `pdfImages.ts` | Inspect PDF text and image operations and group supported source runs |
| `geometry.ts`, `coverGeometry.ts`, `viewerGeometry.ts` | Fixed page coordinates, overlay movement, sizing, and source cover placement |
| `ContinuousPages.tsx` | Optional continuous viewer with intersection-driven nearby-page rendering and canvas cleanup |
| `history.ts`, `versions.ts`, `templates.ts`, `layerManagement.ts` | Undo/redo, saved overlay snapshots, template copies, and persistent layer grouping |
| `nativeFormat.ts`, `documentStore.ts` | Package validation (including optional overlay names, visibility, lock state, and persistent group ids) and browser-local document persistence |
| `printDocument.ts`, `printSource.ts` | Print filtering, Standard paper sizing/scaling, n-up layout, booklet imposition, and edited print sources |
| `blankDocument.ts`, `paperSizes.ts` | Lazy blank-PDF generation and supported paper-size options |
| `preferences.ts` | Validated persistent appearance, paper, zoom, and print preferences |
| `functions/api/documents/` | Optional Access-validated Pages Function API source; not included in the current static deployment |

## Document and edit flow

1. Import validates file type and size, parses the PDF, and stores an encoded copy of the original bytes.
2. PDF.js renders the page and exposes text and operator metadata. Unsupported or clipped artwork stays in the source page.
3. Edits are separate page-coordinate overlays. Moving or resizing one overlay does not reflow other source content. Source replacement covers are pinned to the original source position.
4. Overlay state is autosaved to the local IndexedDB record. Manual versions and `.bulletin` exports preserve the source bytes and overlay model.
5. An unchanged export downloads the source byte-for-byte. An edited export embeds supported overlay fonts/assets on a reconstructed PDF copy. Inspect edited output before printing.

## Editor canvas choice

Bulletin does not use Fabric.js. PDF.js renders the original PDF page to a canvas; React positions HTML overlay elements over that page using PDF-point coordinates. This keeps the source page as an immutable background, keeps overlay text in ordinary DOM nodes with labelled property controls, and avoids introducing a second canvas scene graph whose serialization would have to be translated back into the PDF overlay model. The choice is scoped to independent fixed-position edits: it does not provide arbitrary vector-path extraction, mixed inline formatting inside a text object, or safe removal of unsupported source artwork. Those limitations remain explicit in the editor and release notes.

## Cloud boundary

The static deployment does not publish Pages Functions and returns 404 for `/api/documents`. It has no D1 or R2 bindings and does not upload local documents. Optional backend source validates Cloudflare Access JWTs and scopes document operations by subject, but backend integration is not deployable until owner-only Access, private R2, bindings, and end-to-end authorization checks are configured. R2 activation currently needs account billing authorization; this project has not submitted it.

## Security and privacy

- Local PDFs are not sent to the server by this release. Browser storage is profile-local, finite, and not encrypted by Bulletin.
- Cloud storage routes are absent from production, so there is no public document upload or retrieval API.
- Cloud API source validates Access assertions, checks declared and streamed upload size against the 200 MB ceiling, uses parameterized D1 queries, and associates objects with the authenticated subject. Stream-size unit tests run locally; end-to-end Cloudflare integration remains pending.
- The app does not execute PDF JavaScript or automatically open embedded attachments.
- Production static headers include a restrictive content security policy, frame restrictions, MIME sniffing protection, and disabled camera, microphone, and geolocation permissions.

## Development and verification

Use `npm run dev` for local development, `npm test -- --maxWorkers=2` for unit tests, `npm run test:memory` for the bounded Node PDF.js heap probe, and `npm run build` for the production build. `npm run deploy` builds and stages only static assets. Keep browser PDF checks sequential to limit memory use. See [TESTING.md](TESTING.md), [DEPLOYMENT.md](DEPLOYMENT.md), and [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for current evidence and open requirements.
