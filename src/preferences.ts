import {PAPER_SIZES,type PaperSize} from './paperSizes';
import type {PrintLayout,PrintOptions} from './printDocument';

export type Theme='light'|'dark'|'system';
export type Settings={defaultZoom:number;defaultPaperSize:PaperSize;theme:Theme;autosave:boolean;deleteBlank:boolean;defaultPrintLayout:PrintLayout;defaultPagesPerSheet:PrintOptions['pagesPerSheet'];defaultBookletBinding:PrintOptions['bookletBinding'];defaultBookletSides:PrintOptions['bookletSides']};
export const DEFAULT_SETTINGS:Settings={defaultZoom:60,defaultPaperSize:'legal-landscape',theme:'light',autosave:true,deleteBlank:true,defaultPrintLayout:'Standard',defaultPagesPerSheet:2,defaultBookletBinding:'left',defaultBookletSides:'both'};

export function parseSettings(raw:string|null):Settings{
 try{
  const value=JSON.parse(raw||'{}');
  if(!value||typeof value!=='object'||Array.isArray(value))return DEFAULT_SETTINGS;
  return{
   defaultZoom:[60,75,100,125].includes(value.defaultZoom)?value.defaultZoom:DEFAULT_SETTINGS.defaultZoom,
   defaultPaperSize:typeof value.defaultPaperSize==='string'&&value.defaultPaperSize in PAPER_SIZES?value.defaultPaperSize as PaperSize:DEFAULT_SETTINGS.defaultPaperSize,
   theme:value.theme==='dark'||value.theme==='system'?value.theme:'light',
   autosave:typeof value.autosave==='boolean'?value.autosave:DEFAULT_SETTINGS.autosave,
   deleteBlank:typeof value.deleteBlank==='boolean'?value.deleteBlank:DEFAULT_SETTINGS.deleteBlank,
   defaultPrintLayout:(['Standard','Already arranged spread','Multiple pages per sheet','Booklet'] as string[]).includes(value.defaultPrintLayout)?value.defaultPrintLayout as PrintLayout:DEFAULT_SETTINGS.defaultPrintLayout,
   defaultPagesPerSheet:([2,4,6,9,16] as number[]).includes(value.defaultPagesPerSheet)?value.defaultPagesPerSheet as PrintOptions['pagesPerSheet']:DEFAULT_SETTINGS.defaultPagesPerSheet,
   defaultBookletBinding:value.defaultBookletBinding==='right'?'right':'left',
   defaultBookletSides:value.defaultBookletSides==='front'||value.defaultBookletSides==='back'?value.defaultBookletSides:DEFAULT_SETTINGS.defaultBookletSides
  };
 }catch{return DEFAULT_SETTINGS}
}

export function resolveTheme(theme:Theme,systemPrefersDark:boolean):'light'|'dark'{
 return theme==='system'?(systemPrefersDark?'dark':'light'):theme;
}

export function readSettings():Settings{
 try{return parseSettings(localStorage.getItem('bulletin.settings.v1'))}catch{return DEFAULT_SETTINGS}
}
