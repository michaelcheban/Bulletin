import type {Mark} from './nativeFormat';

export type EditedPdfResult={bytes:Uint8Array;usedFallback:boolean};
export type EditedPdfExporter=(bytes:Uint8Array,marks:Mark[])=>Promise<EditedPdfResult>;
export async function preparePrintSource(bytes:Uint8Array,marks:Mark[],exportEdited:EditedPdfExporter):Promise<EditedPdfResult>{
  if(!marks.length)return{bytes,usedFallback:false};
  return exportEdited(bytes,marks);
}
