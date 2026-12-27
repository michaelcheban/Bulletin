import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {customFontDataAllowed,decodeCustomFont,isSupportedCustomFont,MAX_CUSTOM_FONT_BYTES,readCustomFontFile} from '../src/customFont';

describe('local custom fonts',()=>{
 it('accepts TrueType and OpenType signatures',()=>{
  expect(isSupportedCustomFont(new Uint8Array([0,1,0,0]))).toBe(true);
  expect(isSupportedCustomFont(new TextEncoder().encode('OTTO'))).toBe(true);
  expect(isSupportedCustomFont(new TextEncoder().encode('bad!'))).toBe(false);
 });
 it('loads a local TTF/OTF payload as a portable base64 value',async()=>{
  const bytes=new Uint8Array([0,1,0,0,1,2,3,4]),file={name:'Bulletin.ttf',size:bytes.byteLength,arrayBuffer:async()=>bytes.slice().buffer};
  const font=await readCustomFontFile(file);
  expect(font.name).toBe('Bulletin.ttf');
  expect(decodeCustomFont(font.data)).toEqual(bytes);
 });
 it('reads and re-encodes a real bundled TrueType font file',async()=>{
  const bytes=new Uint8Array(readFileSync(resolve(process.cwd(),'src/assets/fonts/eb-garamond-latin-regular.ttf'))),file={name:'Licensed test font.ttf',size:bytes.byteLength,arrayBuffer:async()=>bytes.slice().buffer};
  const font=await readCustomFontFile(file);
  expect(customFontDataAllowed(font.data)).toBe(true);
  expect(decodeCustomFont(font.data)).toEqual(bytes);
 });
 it('rejects unsupported extensions, signatures, and oversized fonts',async()=>{
  const fake=(name:string,size:number,bytes=new Uint8Array([0,1,0,0]))=>({name,size,arrayBuffer:async()=>bytes.buffer});
  await expect(readCustomFontFile(fake('font.woff2',4))).rejects.toThrow(/TrueType/);
  await expect(readCustomFontFile(fake('font.ttf',4,new Uint8Array([1,2,3,4])))).rejects.toThrow(/supported/);
  await expect(readCustomFontFile(fake('font.ttf',MAX_CUSTOM_FONT_BYTES+1))).rejects.toThrow(/10 MB/);
 });
 it('enforces the same binary size cap on native package font data',()=>{
  expect(customFontDataAllowed('AAEAAAA=')).toBe(true);
  expect(customFontDataAllowed('aGVsbG8=')).toBe(false);
  expect(customFontDataAllowed('A'.repeat(Math.ceil(MAX_CUSTOM_FONT_BYTES/3)*4+4))).toBe(false);
 });
});
