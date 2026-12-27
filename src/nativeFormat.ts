export type Mark={id:string;page:number;x:number;y:number;text:string;size:number;color:string;cover:boolean;width:number;bold?:boolean;italic?:boolean};
export type BulletinPackage={format:'bulletin';version:1;name:string;bytes:string;updated:number;marks:Mark[]};
export const MAX_PACKAGE_CHARS=400*1024*1024;
export function packageSizeAllowed(size:number):boolean{return Number.isSafeInteger(size)&&size>=0&&size<=MAX_PACKAGE_CHARS;}
export function serializeBulletin(doc:Pick<BulletinPackage,'name'|'bytes'|'updated'|'marks'>):string{return JSON.stringify({format:'bulletin',version:1,name:doc.name,bytes:doc.bytes,updated:doc.updated,marks:doc.marks})}
export function parseBulletin(raw:string):BulletinPackage{
 if(typeof raw!=='string'||!packageSizeAllowed(raw.length))throw new Error('Invalid Bulletin package size');
 const value=JSON.parse(raw);
 if(value?.format!=='bulletin'||value.version!==1||typeof value.name!=='string'||value.name.length>1024||typeof value.bytes!=='string'||value.bytes.length>280*1024*1024||value.bytes.length%4!==0||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value.bytes)||!Array.isArray(value.marks))throw new Error('Invalid Bulletin package');
 const marks=value.marks.map((m:unknown)=>{const x=m as Partial<Mark>;if(typeof x.id!=='string'||x.id.length>256||!Number.isInteger(x.page)||x.page!<1||!Number.isFinite(x.x)||Math.abs(x.x!)>100000||!Number.isFinite(x.y)||Math.abs(x.y!)>100000||typeof x.text!=='string'||x.text.length>100000||!Number.isFinite(x.size)||x.size!<1||x.size!>500||!Number.isFinite(x.width)||x.width!<1||x.width!>100000||typeof x.color!=='string'||!/^#[0-9a-fA-F]{6}$/.test(x.color)||typeof x.cover!=='boolean'||(x.bold!==undefined&&typeof x.bold!=='boolean')||(x.italic!==undefined&&typeof x.italic!=='boolean'))throw new Error('Invalid overlay');return x as Mark});
 if(marks.length>10000)throw new Error('Too many overlays');
 return{format:'bulletin',version:1,name:value.name,bytes:value.bytes,updated:Number.isFinite(value.updated)?value.updated:Date.now(),marks};
}
