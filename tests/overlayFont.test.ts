import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import {PDFDocument} from 'pdf-lib';
import {describe,expect,it} from 'vitest';
import {overlayFontSubsetsForText,overlayFontUrl} from '../src/overlayFonts';

const files={
 regular:'eb-garamond-latin-regular.ttf',
 bold:'eb-garamond-latin-bold.ttf',
 italic:'eb-garamond-latin-italic.ttf',
 boldItalic:'eb-garamond-latin-bold-italic.ttf'
};
const fontBytes=(file:string)=>new Uint8Array(readFileSync(resolve(process.cwd(),'src/assets/fonts',file)));

describe('EB Garamond overlay fonts',()=>{
 it('selects all four bundled styles',()=>{
  expect(overlayFontUrl({})).toContain('eb-garamond-latin-regular.ttf');
  expect(overlayFontUrl({bold:true})).toContain('eb-garamond-latin-bold.ttf');
  expect(overlayFontUrl({italic:true})).toContain('eb-garamond-latin-italic.ttf');
  expect(overlayFontUrl({bold:true,italic:true})).toContain('eb-garamond-latin-bold-italic.ttf');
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
 it('loads only the EB Garamond subsets required by text scripts',()=>{
  expect(overlayFontSubsetsForText('Sunday worship')).toEqual([]);
  expect(overlayFontSubsetsForText('Zażółć gęślą jaźń')).toContain('latin-ext');
  expect(overlayFontSubsetsForText('ắ')).toContain('vietnamese');
  expect(overlayFontSubsetsForText('Ελληνικά')).toContain('greek');
  expect(overlayFontSubsetsForText('Привет')).toContain('cyrillic');
  expect(overlayFontSubsetsForText('ӹ')).toContain('cyrillic-ext');
  expect(overlayFontSubsetsForText('ἀ')).toContain('greek-ext');
  expect(overlayFontSubsetsForText('↑')).toContain('extra');
 });
});
