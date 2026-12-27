# Testing

Run `npm test`, `npm run build`, and `npm audit`. Tests cover booklet pairing and padding, page ranges, byte-copy behavior, render lifecycle guards, IndexedDB save/reload and replacement, fixed-layout geometry and undo/redo, native package validation, PDF export error guidance, and unauthenticated API denial. Browser checks confirmed the saved three-page reference renders, page navigation reaches page 2 at 70% zoom, the previous localStorage library survives migration and a reload, and the editor grip grows an overlay from 260 to 270 points with undo restoring 260. Keep browser checks sequential and close the app after a run.

The local church reference PDF and DOCX are not copied into this repository. The interactive check imported the source PDF and confirmed three pages at 1008 × 612 points, visible rendering, text search, selectable source text, an edited date overlay, and a two-page booklet output after textless page filtering. The generated booklet measured 2016 × 612 points per output page. An edited export measured three pages at the original 1008 × 612 points. An unchanged browser export matched the source SHA-256 byte for byte. The source PDF is not in Git.

Automated checks cannot verify physical printer output. Confirm duplex flip edge, paper orientation, scaling, page order, fold, and final margins on the intended printer.
