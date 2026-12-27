# Master specification acceptance audit

Updated: 2026-12-27

This checklist tracks the original master specification together with the later hosting and open-source update. “Verified” means the stated scope has direct evidence; “partial” means some requested behavior or acceptance evidence is still missing. Cloud storage and deployment notes follow the later instruction to keep unavailable or unprotected storage endpoints disabled.

| # | Requirement area | Status and evidence |
|---:|---|---|
| 1 | Autonomous development and progress records | **In progress.** Work is committed regularly; this checklist and `DEVELOPMENT_STATUS.md` track current evidence and open requirements. |
| 2 | System resource management | **Partial.** Worker caps, cleanup, available-memory checks, bounded render counts, and a repeatable Node heap probe are in place. Browser heap/GPU growth and overnight behavior are not measured. |
| 3 | Project identity | **Verified.** Bulletin by Datorg Studios, MIT license, public `Bulletin` repository, and non-commercial identity are documented. |
| 4 | Project purpose | **Verified.** Local PDF correction and printing workflow is documented and implemented without registration or SaaS features. |
| 5 | Reference documents | **Verified with scope limits.** The local reference PDF was used for viewing, dimensions, text, byte-preservation, and output checks. Reference source files are excluded from Git. |
| 6 | PDF preservation principles | **Partial.** Unchanged export is byte-identical; overlays preserve unrelated coordinates. Source replacement uses a limited visual cover, not stream deletion or redaction. |
| 7 | Preferred technology stack | **Partial.** React, TypeScript, Vite, Tailwind, PDF.js, pdf-lib/fontkit, Wrangler, and Vitest are used. Fabric.js and React Testing Library are not; the editor uses a custom DOM overlay model, and the Fabric choice is documented in `ARCHITECTURE.md`. |
| 8 | Application design and accessibility | **Partial.** Responsive themes and accessible control names have targeted checks; full browser, contrast, keyboard-only, and screen-reader conformance remains open. |
| 9 | Main navigation | **Verified.** Home, PDF Viewer, Editor, Print Center, Library, and Settings are implemented. |
| 10 | PDF importing | **Partial.** Local PDF selection, drop handler, file-size/type validation, page count, and safe malformed/password errors exist. Full import-time extraction/warning reporting and actual OS drag/drop are not verified. |
| 11 | PDF viewer | **Partial.** PDF.js viewer includes navigation, custom 25–250% zoom, clockwise/counterclockwise rotation, search, full screen, continuous mode, thumbnails, original export, cleanup, and a native selectable text layer in both single-page and continuous viewing. Production selection and clipboard copy were verified in both modes; custom zoom and two-way rotation have local unit coverage. Browser printing behavior and broad browser coverage need further verification. |
| 12 | Editable document conversion | **Partial.** Supported text runs and axis-aligned image XObjects can be replaced. Rich mixed-run editing, arbitrary font mapping, and broad graphics recovery are not implemented. |
| 13 | Hybrid PDF editing | **Partial.** Original bytes remain the base and supported replacements use overlays. White visual covers are unsuitable for many backgrounds and do not remove source data; unsupported graphics remain preserved. |
| 14 | Visual canvas editor | **Partial.** Fixed-position overlays, text/image/shapes, selection, grouping, snapping, layers, history, and page operations work. Rulers/grid, full mixed formatting, and complete editing of imported objects remain absent. |
| 15 | Font management | **Partial.** Bundled EB Garamond variants/subsets and per-overlay local TTF/OTF preview/embed are tested. Arbitrary source-font matching and native OS chooser verification remain open. |
| 16 | Page management | **Verified for implemented operations.** Add, duplicate, delete, reorder, rotate, and resize behavior has unit and browser evidence; coordinate retention is tested. |
| 17 | Original/edited comparison | **Verified.** Comparison toggle and overlay visibility behavior are tested. |
| 18 | Advanced Print Center | **Partial.** Standard sizing/scaling, ranges, filters, n-up, booklet, already-arranged spreads, and conservative blank-page filtering are implemented/tested. Generated-PDF tests and a production print-flow check show image-only and vector-only pages are retained while an empty page is skipped. Physical printer, duplex, tray, and paper handling remain unverified. |
| 19 | PDF exporting | **Partial.** Original-byte, edited overlay, print-ready, and imposed exports have tests. Unsupported content stays in the source; visual replacement does not securely remove source data. |
| 20 | Native Bulletin format | **Verified for package features.** Versioned `.bulletin` export/import, validation, local assets, custom fonts, overlays, and portable round-trip are covered. |
| 21 | Library and file management | **Partial.** Local document save/open, rename/duplicate/search, sorting by name/creation/modification, templates, confirmed deletion, storage estimates, versions, and user-selected saving of print-ready PDFs as separate Library records exist. New documents retain creation timestamps; legacy records fall back to modification time. Original and edited PDF exports remain downloads. |
| 22 | Templates | **Verified.** Local template save/use/copy and tests/browser checks are documented. |
| 23 | Cloudflare architecture | **Partial by design.** Static Pages is deployed; D1 schema/migration and optional authenticated API source exist. No Functions or D1/R2 bindings are published. R2 checkout needs billing authorization and is not activated. |
| 24 | Authentication and privacy | **Partial by design.** No registration/account roles exist. Access JWT checks are tested in source, but Cloudflare Access is not configured. Cloud document routes remain unavailable and local documents stay in-browser. |
| 25 | Local development and offline operation | **Verified for core use.** Vite startup, local PDF handling, editing, IndexedDB, package backup, and build are verified without Cloudflare credentials. |
| 26 | Settings | **Partial.** Appearance, paper, print defaults, storage reporting, and blank-page preference persist. There is no cloud account setup or dedicated installed-font library. |
| 27 | Keyboard shortcuts | **Partial.** Documented shortcuts, form-field safeguards, arrow movement, undo/redo, and selected workflows are tested. Full keyboard-only conformance remains open. |
| 28 | Error handling | **Partial.** PDF, export, storage, file-size, and input errors have actionable guidance/tests. Cloud network/auth flows are not live because no cloud API is deployed. |
| 29 | Security | **Partial.** CSP/security headers, input bounds, Access-token validation in source, private-document exclusions, and history review exist. Production cloud authorization is not active; no cloud storage API is exposed. |
| 30 | Performance | **Partial.** Lazy page rendering, cancellation/cleanup, bounded thumbnails/history, 10-cycle PDF.js cleanup, 40-cycle CI heap probe, and a 200-cycle Node probe are documented. Browser/canvas/GPU heap growth remains unmeasured. |
| 31 | Explicit exclusions | **Verified.** No DOCX import, AI, collaboration, registration, payment, advertising, native app, or secure redaction features were added. |
| 32 | Development stages | **In progress.** Foundation through local editor/printing/release are implemented; cloud backend publication and complete QA remain unfinished under the updated constraints. |
| 33 | Mandatory acceptance tests | **Partial.** Most local PDF, export, fixed-position, font, booklet, persistence, native-format, and lifecycle checks exist. Authenticated end-to-end D1/R2 operations and full browser memory checks are unavailable. |
| 34 | Documentation | **Verified for required files.** README, architecture, deployment, testing, user guide, development status, MIT license, and third-party/font notices are present. |
| 35 | Definition of done | **Not yet met.** Cloud authorization, complete accessibility, unsupported object coverage, and physical/browser verification remain open. |
| 36 | Final completion report | **Pending.** Do not report full completion while items above remain partial. |
| 37 | Continue to completion | **In progress.** Continue with feasible local implementation and verification; retain explicit external/account and physical limits. |

## Current release facts

- Production URL: <https://rbc-bulletinprinting.pages.dev/>
- Public source: <https://github.com/michaelcheban/Bulletin>
- Cloud documents API: intentionally unavailable; `/api/documents` returns 404.
- R2 activation: pending Cloudflare checkout and billing authorization; no purchase or billing approval was made.
- Cloudflare Access: not configured.
- Latest release commit: `644bd80` (`Save print-ready PDFs to local library`). GitHub CI passed 244 tests, the Node memory probe, production build, and dependency audit; the commit is deployed to Pages. In an isolated release-host browser, saving a synthetic print-ready PDF created a separate Library record that survived reload. At 390 × 844 both Print Center output actions fit the scrolling layout; both were also visible at the default desktop viewport. The stable Pages root returned HTTP 200 and `/api/documents` returned 404. The stable origin's local document storage was not changed.
