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
const extendedFontAssets=Object.entries(import.meta.glob<string>(
  './assets/fonts/subsets/eb-garamond-{latin-ext,cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,extra}-{400,700}-{normal,italic}.ttf',
  {eager:true,import:'default',query:'?url'}
)).sort(([left],[right])=>left.localeCompare(right));

const subsetRanges:Record<string,Array<[number,number]>>={
  'latin-ext':[[0x100,0x130],[0x132,0x151],[0x154,0x2ba],[0x2bc,0x2bf],[0x1d00,0x1d6a],[0x1e00,0x1eff],[0x2c60,0x2c7f],[0xa720,0xa7ff]],
  vietnamese:[[0x102,0x103],[0x110,0x111],[0x128,0x129],[0x168,0x169],[0x1a0,0x1a1],[0x1af,0x1b0],[0x1ea0,0x1ef9],[0x20ab,0x20ab]],
  cyrillic:[[0x400,0x45f],[0x490,0x491],[0x4b0,0x4b1],[0x2116,0x2116]],
  'cyrillic-ext':[[0x462,0x463],[0x46a,0x46b],[0x470,0x477],[0x48a,0x48f],[0x492,0x4af],[0x4b2,0x4ff],[0x510,0x513],[0x51a,0x51d],[0x524,0x529],[0x52e,0x52f],[0x20b4,0x20b4]],
  greek:[[0x374,0x375],[0x37a,0x37e],[0x384,0x3a1],[0x3a3,0x3cf],[0x3d1,0x3d7],[0x3d9,0x3dd],[0x3e1,0x3e1],[0x3f0,0x3f2],[0x3f9,0x3fb]],
  'greek-ext':[[0x1f00,0x1ffe]],
  extra:[[0x2cd,0x2cd],[0x2d8,0x2d9],[0x2db,0x2db],[0x300,0x36f],[0x1dc4,0x1dd3],[0x2000,0x20cf],[0x2110,0x218f],[0x2190,0x2bff]]
};

export function overlayFontSubsetsForText(text:string):string[]{
  const points=Array.from(text,character=>character.codePointAt(0)!);
  return Object.entries(subsetRanges).filter(([,ranges])=>points.some(point=>ranges.some(([start,end])=>point>=start&&point<=end))).map(([subset])=>subset);
}

export async function loadOverlayFont(style:OverlayFontStyle,text=''):Promise<Uint8Array[]> {
  const weight=style.bold?'700':'400',variant=style.italic?'italic':'normal',subsets=overlayFontSubsetsForText(text),urls=[overlayFontUrl(style),...subsets.map(subset=>extendedFontAssets.find(([path])=>path.endsWith(`-${subset}-${weight}-${variant}.ttf`))?.[1]).filter((url):url is string=>Boolean(url))];
  const responses=await Promise.all(urls.map(url=>fetch(url)));
  if(responses.some(response=>!response.ok))throw new Error('EB Garamond font asset could not be loaded');
  return Promise.all(responses.map(async response=>new Uint8Array(await response.arrayBuffer())));
}
