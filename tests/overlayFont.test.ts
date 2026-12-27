import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import {PDFDocument} from 'pdf-lib';
import {describe,expect,it} from 'vitest';
import {overlayFontUrl} from '../src/overlayFonts';

const files={
 regular:'eb-garamond-latin-400-normal.woff2',
 bold:'eb-garamond-latin-700-normal.woff2',
 italic:'eb-garamond-latin-400-italic.woff2',
 boldItalic:'eb-garamond-latin-700-italic.woff2'
};
const fontBytes=(file:string)=>new Uint8Array(readFileSync(resolve(process.cwd(),'node_modules/@fontsource/eb-garamond/files',file)));

describe('EB Garamond overlay fonts',()=>{
 it('selects all four bundled styles',()=>{
  expect(overlayFontUrl({})).toContain('eb-garamond-latin-400-normal');
  expect(overlayFontUrl({bold:true})).toContain('eb-garamond-latin-700-normal');
  expect(overlayFontUrl({italic:true})).toContain('eb-garamond-latin-400-italic');
  expect(overlayFontUrl({bold:true,italic:true})).toContain('eb-garamond-latin-700-italic');
 });
 it.each(Object.entries(files))('embeds %s into a valid PDF',async(_style,file)=>{
  const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
  const font=await doc.embedFont(fontBytes(file),{subset:false});
  const page=doc.addPage();page.drawText('Sunday worship — 12/20',{font,size:16});
  const bytes=await doc.save();
  expect(bytes.byteLength).toBeGreaterThan(10000);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
 });
 it('detects unsupported glyphs for the Helvetica fallback',()=>{
  const face=fontkit.create(fontBytes(files.regular));
  expect(face.hasGlyphForCodePoint('—'.codePointAt(0)!)).toBe(true);
  expect(face.hasGlyphForCodePoint('😀'.codePointAt(0)!)).toBe(false);
 });
});
