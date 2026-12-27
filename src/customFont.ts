export const MAX_CUSTOM_FONT_BYTES=10*1024*1024;
export type CustomFont={name:string;data:string};

export function isSupportedCustomFont(bytes:Uint8Array):boolean {
  if(bytes.length<4)return false;
  const tag=String.fromCharCode(...bytes.subarray(0,4));
  return tag==='OTTO'||tag==='true'||tag==='typ1'||(bytes[0]===0&&bytes[1]===1&&bytes[2]===0&&bytes[3]===0);
}

export function isSupportedCustomFontData(data:string):boolean {
  if(data.length<8||data.length%4!==0)return false;
  try{
    const decoded=Uint8Array.from(atob(data.slice(0,8)),character=>character.charCodeAt(0));
    return isSupportedCustomFont(decoded);
  }catch{return false}
}

export function customFontDataAllowed(data:unknown):data is string {
  return typeof data==='string'&&data.length>0&&data.length<=Math.ceil(MAX_CUSTOM_FONT_BYTES/3)*4&&data.length%4===0&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(data)&&isSupportedCustomFontData(data);
}

export async function readCustomFontFile(file:Pick<File,'name'|'size'|'arrayBuffer'>):Promise<CustomFont> {
  if(file.size>MAX_CUSTOM_FONT_BYTES)throw new Error('Font files must be 10 MB or smaller.');
  if(!/\.(ttf|otf)$/i.test(file.name))throw new Error('Choose a TrueType (.ttf) or OpenType (.otf) font file.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(!isSupportedCustomFont(bytes))throw new Error('This file does not contain a supported TrueType or OpenType font.');
  let binary='';
  for(let offset=0;offset<bytes.length;offset+=0x8000)binary+=String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
  return{name:file.name.slice(0,256),data:btoa(binary)};
}

export function decodeCustomFont(data:string):Uint8Array {
  const binary=atob(data),bytes=Uint8Array.from(binary,character=>character.charCodeAt(0));
  if(bytes.length>MAX_CUSTOM_FONT_BYTES||!isSupportedCustomFont(bytes))throw new Error('Invalid custom font data');
  return bytes;
}
