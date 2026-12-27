import type {Mark} from './nativeFormat';
export type BulletinTemplateSource={name:string;bytes:string;marks:Mark[]};
export function cloneTemplate(source:BulletinTemplateSource,id:string,updated=Date.now()){
  return{id,name:`Copy of ${source.name}`,bytes:source.bytes,marks:structuredClone(source.marks),updated,isTemplate:false as const};
}
