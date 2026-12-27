import regular from '@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2?url';
import bold from '@fontsource/eb-garamond/files/eb-garamond-latin-700-normal.woff2?url';
import italic from '@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff2?url';
import boldItalic from '@fontsource/eb-garamond/files/eb-garamond-latin-700-italic.woff2?url';

export type OverlayFontStyle={bold?:boolean;italic?:boolean};
export function overlayFontUrl(style:OverlayFontStyle):string {
  if(style.bold&&style.italic)return boldItalic;
  if(style.bold)return bold;
  if(style.italic)return italic;
  return regular;
}
export async function loadOverlayFont(style:OverlayFontStyle):Promise<Uint8Array> {
  const response=await fetch(overlayFontUrl(style));
  if(!response.ok)throw new Error('EB Garamond font asset could not be loaded');
  return new Uint8Array(await response.arrayBuffer());
}
