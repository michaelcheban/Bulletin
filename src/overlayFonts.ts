import regular from './assets/fonts/eb-garamond-latin-regular.ttf?url';
import bold from './assets/fonts/eb-garamond-latin-bold.ttf?url';
import italic from './assets/fonts/eb-garamond-latin-italic.ttf?url';
import boldItalic from './assets/fonts/eb-garamond-latin-bold-italic.ttf?url';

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
