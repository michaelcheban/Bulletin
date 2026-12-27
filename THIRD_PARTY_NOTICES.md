# Third-party notices

Bulletin uses open-source packages including React, TypeScript, Vite, Tailwind CSS, PDF.js, pdf-lib, lucide-react, Vitest, Wrangler, and jose. Their respective package distributions contain license files; consult those files for the exact terms of the installed versions. This project does not redistribute the church's reference PDF, DOCX, fonts, or images.

`@fontsource/eb-garamond` supplies the Latin regular, bold, italic, and bold italic overlays under SIL Open Font License 1.1. The committed TrueType copies are converted from the package's corresponding WOFF2 files because PDF embedding requires TrueType data. The complete font license and attribution are in [LICENSES/EB-Garamond-OFL-1.1.txt](LICENSES/EB-Garamond-OFL-1.1.txt). `@pdf-lib/fontkit` declares the MIT license in its package metadata and embeds those OpenType fonts in edited PDF exports; its published package has no separate license file, and its metadata identifies Andrew Dillon as author and Devon Govett as contributor. `fake-indexeddb` is test-only and is distributed under Apache License 2.0. No church font files or reference assets are bundled.

PDF.js continues to display fonts embedded in the source document. Edited overlay text embeds the selected EB Garamond Latin variant; characters absent from that variant fall back to Helvetica when supported, with a visible export notice.
