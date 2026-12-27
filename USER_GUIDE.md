## Appearance and preferences

In Settings, choose **System**, **Light**, or **Dark** under Interface. System follows the device appearance and updates when that preference changes. Your choice is saved in this browser. It changes Bulletin controls and workspace surfaces; PDF page rendering and exported document colors are unchanged. Settings also controls the default zoom, blank-page size, Print Center layout, pages per sheet, booklet binding/sides, autosave, and textless-page filtering.

## Create a blank document

On Home, choose **Create blank document** to make a one-page PDF using the configured default paper size. The default is US Legal landscape (1008 × 612 points), which matches the church bulletin workflow. Change **Default blank page** in Settings to US Letter or A4 landscape before creating another blank file. The new PDF opens in Editor with the text tool selected; add text, images, and shapes as needed. It is saved to this browser’s local library and can be exported or printed like an imported PDF.

# User guide

## Import and view

Choose **Open PDF** or **Import a bulletin**, or drag PDF files from your desktop onto the Bulletin workspace. A drop target appears while files are over the app. Drag and drop uses the same PDF validation, 200 MB file limit, and local storage path as the file picker. Use the left thumbnails and page arrows or page-number field to navigate. Zoom with the plus/minus buttons, choose actual size, fit width, or fit page, rotate the view, or enter fullscreen. Thumbnails render as you approach them. Search finds extracted text.

## Edit text overlays

Open **Edit** and click a highlighted source text run to replace it at the same location. Nearby same-style fragments on one baseline are grouped into a selectable line; distant columns and separate styles stay separate. A grouped replacement uses one overlay style, so inspect mixed-format lines before exporting. When PDF.js exposes source font metadata, Bulletin carries bold and italic style into the replacement; set either style manually in Properties if needed. Choose **Add text** and click the page to add a new block. Click a dashed image target in the page to make a supported decoded, axis-aligned embedded PDF image editable. Its source region stays covered when the replacement moves. Rotated, clipped, or oversized image placements remain in the original page. Choose **Image** to insert a local PNG or JPEG (up to 20 MB and 40 megapixels); move it, resize it with the corner grip while keeping its aspect ratio, set its dimensions, replace it, or delete it. **Rectangle** and **Line** add colored shapes that can be moved, resized, and edited in Properties. Shift-click overlays to select a group, then drag or use arrow keys to move them together; nearby edges and centers snap into alignment and show guide lines. Use the Properties alignment controls to center the selection horizontally or vertically on the page. Set **Rotation (degrees)** for any text, image, or shape overlay; angles turn clockwise and stay anchored at the overlay origin. Set **Opacity** from 0 to 100 percent; both values are saved in the local document and applied to PDF export. Delete removes the selected group. The focused overlay's resize handle still resizes one overlay at a time. Select an overlay and use **Bring to front** or **Send to back** to change its order among overlays. The image is stored with the local document/package and embedded in exported PDFs. Edit text, size, bold/italic style, color, and width in Properties. Export embeds the matching EB Garamond variant for overlay text; unsupported glyphs use Helvetica when possible, otherwise export reports which text must be changed. Use Undo/Redo for up to 50 recent changes. Turn on **Cover original text** to place a white rectangle under the replacement. For a detected source text run or supported embedded image, the cover remains at the original PDF coordinates while you move its replacement. This is visual covering only; the original text remains in the PDF data and can still be extracted. **Show original** toggles to the untouched page without changing edits. The Properties panel warns when text may exceed its fixed source area; shorten it, widen the overlay, or move it before exporting. Export and inspect the PDF before sharing or printing. Original objects are not automatically shifted.

## Print preparation

Select a document and optional page range such as `1-4, 6`. Print Center includes saved overlays from the editor before building the output. Choose all, current, odd, or even pages and optionally reverse their order. Standard output copies selected pages. Multiple-pages-per-sheet supports 2, 4, 6, 9, and 16 pages with horizontal or vertical reading order, adjustable margins and spacing, and optional page borders. Booklet pairs pages for saddle stitching and pads to four-page signatures; choose left or right binding and both, front, or back sheets. The blank-page option currently detects textless pages; review image-only pages before excluding them. Duplex, printer selection, paper tray, and physical copy controls remain in the system print dialog.

## Save and recover

Imported documents and overlay edits are saved in browser IndexedDB. The **Auto-save edits** setting controls automatic overlay saves; imports, deletes, and **Save changes** persist immediately. In the editor, choose **Save version** to make a recovery point for the current overlays. Bulletin keeps the ten newest snapshots for that document; choose a saved time and **Restore version** to load its overlays. Use **Save Bulletin package** or the Library download control for a portable `.bulletin` backup of the current document state. Import a package from Library to restore it. Clearing browser site data removes local documents and their local recovery points.

Use **Save as template** on a library card to keep its PDF and current overlays available as a starting point. **Use template** creates an independent local copy; edit that copy for the next bulletin while the saved template stays intact.

## Find a saved document

Open **Library** and search by the document filename. Choose **Templates** to show only documents marked as reusable templates; choose **All documents** to return to the full local list. If no rows match, clear the search and filter from the empty state.

## Keyboard shortcuts

On desktop, use Ctrl/Cmd+O to open a PDF, Ctrl/Cmd+S to save the current document, and Ctrl/Cmd+P to open Print Center. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z undo and redo. In the Editor, Ctrl/Cmd+C copies the selected overlay, Ctrl/Cmd+V pastes it, Ctrl/Cmd+D duplicates it, Delete removes it, and arrow keys move it by one PDF point (Shift+arrow moves ten points). Escape deselects. Ctrl/Cmd+F focuses document search in PDF Viewer. Shortcuts do not intercept normal typing in text fields.
