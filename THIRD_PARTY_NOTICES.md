# Third-party notices

Bulletin uses open-source packages including React, TypeScript, Vite, Tailwind CSS, PDF.js, pdf-lib, lucide-react, Vitest, Wrangler, and jose. Their respective package distributions contain license files; consult those files for the exact terms of the installed versions. This project does not redistribute the church's reference PDF, DOCX, fonts, or images.

`fake-indexeddb` is used only in tests and is distributed under Apache License 2.0. No EB Garamond font file is bundled; the reference PDF keeps its own embedded font program.

No church font file is bundled. PDF.js displays embedded fonts in source documents; pdf-lib currently exports overlay text using its standard Helvetica font. Custom EB Garamond overlay embedding is not implemented.
