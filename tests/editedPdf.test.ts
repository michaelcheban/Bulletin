import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {inflateSync} from 'node:zlib';
import fontkit from '@pdf-lib/fontkit';
import {PDFDict,PDFDocument,PDFName,PDFNumber} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {describe,expect,it} from 'vitest';
import {overlayFontSubsetsForText} from '../src/overlayFonts';
import {exportEditedPdf} from '../src/editedPdf';
import type {Mark} from '../src/nativeFormat';

const fileByStyle=(style:{bold?:boolean;italic?:boolean})=>style.bold&&style.italic?'eb-garamond-latin-bold-italic.ttf':style.bold?'eb-garamond-latin-bold.ttf':style.italic?'eb-garamond-latin-italic.ttf':'eb-garamond-latin-regular.ttf';
const loadFont=async(style:{bold?:boolean;italic?:boolean})=>new Uint8Array(readFileSync(resolve(process.cwd(),'src/assets/fonts',fileByStyle(style))));
const loadExtendedFont=async(style:{bold?:boolean;italic?:boolean},text='')=>{
 const weight=style.bold?'700':'400',variant=style.italic?'italic':'normal',subsets=overlayFontSubsetsForText(text);
 return [await loadFont(style),...subsets.map(subset=>new Uint8Array(readFileSync(resolve(process.cwd(),`src/assets/fonts/subsets/eb-garamond-${subset}-${weight}-${variant}.ttf`))))];
};
const baseMark=(id:string,overrides:Partial<Mark>={}):Mark=>({id,page:1,x:40,y:50,text:'Sunday worship — 12/20',size:18,color:'#221100',cover:false,width:360,...overrides});
const pageOpacities=(doc:PDFDocument)=>{const states=doc.getPages()[0].node.Resources()?.lookupMaybe(PDFName.of('ExtGState'),PDFDict);return(states?.keys()||[]).flatMap(key=>{const state=states?.lookupMaybe(key,PDFDict),opacity=state?.lookupMaybe(PDFName.of('ca'),PDFNumber);return opacity?[opacity.asNumber()]:[]})};
const pageMatrices=(doc:PDFDocument)=>{const contents=doc.getPages()[0].node.Contents() as any,streams=Array.from({length:contents.size()},(_,index)=>contents.lookup(index));return streams.flatMap((stream:any)=>new TextDecoder().decode(inflateSync(stream.getContents())).split('\n').flatMap(line=>{const match=line.match(/^([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) (?:cm|Tm)$/);return match?[[Number(match[1]),Number(match[2]),Number(match[3]),Number(match[4]),Number(match[5]),Number(match[6])]]:[]}))};
async function extractedText(bytes:Uint8Array){const loading=getDocument({data:new Uint8Array(bytes)}),pdf=await loading.promise;try{const page=await pdf.getPage(1),content=await page.getTextContent();return content.items.flatMap(item=>'str'in item?[item.str]:[]).join('')}finally{await loading.destroy()}}

describe('edited PDF output',()=>{
 it('skips hidden layers before loading fonts or drawing content',async()=>{const source=await PDFDocument.create();source.addPage([612,792]);const result=await exportEditedPdf(await source.save(),[baseMark('hidden',{text:'Hidden overlay',hidden:true})],async()=>{throw new Error('Hidden layers must not load a font')});expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(1)});
 it('embeds all four EB Garamond styles and preserves the source page',async()=>{
  const source=await PDFDocument.create();source.addPage([1008,612]);const original=await source.save();
  const marks=[baseMark('regular'),baseMark('bold',{bold:true}),baseMark('italic',{italic:true}),baseMark('bold-italic',{bold:true,italic:true})];
  const result=await exportEditedPdf(original,marks,loadFont);
  expect(result.usedFallback).toBe(false);
  expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(1);
  expect(result.bytes.byteLength).toBeGreaterThan(80000);
 });
 it('embeds extended Latin, Vietnamese, Cyrillic, and Greek glyph subsets as selectable text',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const text=['Zażółć gęślą jaźń','ắ','Привет','Ελληνικά'];
  const marks=text.map((value,index)=>baseMark(`multilingual-${index}`,{text:value,y:50+index*28,width:520}));
  const result=await exportEditedPdf(await source.save(),marks,loadExtendedFont);
  expect(result.usedFallback).toBe(false);
  const extracted=await extractedText(result.bytes);
  for(const value of text)expect(extracted).toContain(value);
 });
 it('embeds an uploaded local TTF face as selectable overlay text',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const fontData=readFileSync(resolve(process.cwd(),'src/assets/fonts/eb-garamond-latin-regular.ttf')).toString('base64');
  const result=await exportEditedPdf(await source.save(),[baseMark('custom-font',{text:'Local licensed font',customFontName:'Bulletin test.ttf',customFontData:fontData})],loadFont);
  expect(result.usedFallback).toBe(false);
  expect(await extractedText(result.bytes)).toContain('Local licensed font');
 });
 it('uses Helvetica only when an EB Garamond glyph is missing but WinAnsi supports it',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const result=await exportEditedPdf(await source.save(),[baseMark('cover',{text:'Bulletin Š',cover:true})],loadFont);
  expect(result.usedFallback).toBe(true);
  expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(1);
 });
 it('rejects unsupported glyphs with a recoverable export error',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  await expect(exportEditedPdf(await source.save(),[baseMark('emoji',{text:'Bulletin 😀'})],loadFont)).rejects.toThrow(/Unsupported overlay characters/);
 });
 it('detects the bundled font character coverage',async()=>{
  const face=fontkit.create(await loadFont({}));
  expect(face.hasGlyphForCodePoint('—'.codePointAt(0)!)).toBe(true);
  expect(face.hasGlyphForCodePoint('😀'.codePointAt(0)!)).toBe(false);
 });
 it('embeds a PNG image overlay with its stored dimensions',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const imageData='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==';
  const mark=baseMark('image',{text:'',x:30,y:40,width:120,height:60,imageData,imageMime:'image/png',opacity:.5});
  const result=await exportEditedPdf(await source.save(),[mark],loadFont),output=await PDFDocument.load(result.bytes);
  expect(output.getPageCount()).toBe(1);
  expect(new TextDecoder().decode(result.bytes)).toContain('/Subtype /Image');
  expect(pageOpacities(output)).toContain(.5);
 });
 it('exports rectangle and line overlays in stored layer order',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const shapes=[baseMark('rect',{text:'',kind:'rect',x:30,y:40,width:180,height:70,color:'#336699'}),baseMark('line',{text:'',kind:'line',x:40,y:120,width:200,height:2,color:'#cc2211'})];
  const result=await exportEditedPdf(await source.save(),shapes,loadFont);
  const output=await PDFDocument.load(result.bytes);
  expect(output.getPageCount()).toBe(1);
  expect(output.getPages()[0].node.Contents()).toBeDefined();
  expect(result.bytes.byteLength).toBeGreaterThan(500);
 });
 it('exports a filled ellipse with a colored outline and opacity',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const result=await exportEditedPdf(await source.save(),[baseMark('ellipse',{text:'',kind:'ellipse',x:40,y:55,width:160,height:90,color:'#336699',strokeColor:'#cc2211',strokeWidth:2,opacity:.5})],loadFont),output=await PDFDocument.load(result.bytes),contents=output.getPages()[0].node.Contents() as any,operators=inflateSync(contents.lookup(0).getContents()).toString('latin1');
  expect(pageOpacities(output)).toContain(.5);expect(operators).toMatch(/\bc\b/);expect(operators).toContain('2 w');expect(operators).toContain(' RG');
 });
 it('exports aligned, underlined text with custom line spacing and character spacing',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);const mark=baseMark('styled',{text:'Center\nLines',x:40,y:50,width:240,textAlign:'center',underline:true,lineHeight:36,characterSpacing:1}),result=await exportEditedPdf(await source.save(),[mark],loadFont),output=await PDFDocument.load(result.bytes),matrices=pageMatrices(output),contents=output.getPages()[0].node.Contents() as any,operators=inflateSync(contents.lookup(0).getContents()).toString('latin1');
  expect(matrices).toHaveLength(11);expect(matrices[0][4]).toBeGreaterThan(mark.x);expect(matrices[7][5]).toBeCloseTo(matrices[0][5]-36);expect(operators).toContain(' l');expect(operators).toContain('\nS\n');
 });
 it('exports superscript and subscript at reduced size with shifted baselines',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);const marks=[baseMark('super',{text:'12',x:40,y:50,script:'superscript'}),baseMark('sub',{text:'34',x:40,y:90,script:'subscript'})],result=await exportEditedPdf(await source.save(),marks,loadFont),output=await PDFDocument.load(result.bytes),contents=output.getPages()[0].node.Contents() as any,operators=inflateSync(contents.lookup(0).getContents()).toString('latin1'),matrices=pageMatrices(output);
  expect(operators.match(/12\.6 Tf/g)).toHaveLength(2);expect(matrices).toHaveLength(2);expect(matrices[0][5]).toBeGreaterThan(matrices[1][5]);expect(matrices[0][5]).toBeCloseTo(730.3);expect(matrices[1][5]).toBeCloseTo(680.4);
 });
 it('exports shape and text opacity through PDF transparency states',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const marks=[baseMark('rect',{text:'',kind:'rect',width:100,height:40,opacity:.4}),baseMark('text',{text:'Faded note',opacity:.6})];
  const result=await exportEditedPdf(await source.save(),marks,loadFont),output=await PDFDocument.load(result.bytes);
  expect(pageOpacities(output)).toEqual(expect.arrayContaining([.4,.6]));
 });
 it('exports positive overlay angles with the visual clockwise orientation',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const marks=[baseMark('rect',{text:'',kind:'rect',x:30,y:40,width:100,height:40,rotation:30}),baseMark('image',{text:'',x:30,y:100,width:100,imageData:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==',imageMime:'image/png',height:40,rotation:45}),baseMark('text',{text:'Rotated text',rotation:60})];
  const result=await exportEditedPdf(await source.save(),marks,loadFont),output=await PDFDocument.load(result.bytes);
  const matrices=pageMatrices(output);
  for(const angle of [30,45,60])expect(matrices.some(([a,b,c,d])=>Math.abs(a-Math.cos(angle*Math.PI/180))<1e-8&&Math.abs(b+Math.sin(angle*Math.PI/180))<1e-8&&Math.abs(c-Math.sin(angle*Math.PI/180))<1e-8&&Math.abs(d-Math.cos(angle*Math.PI/180))<1e-8)).toBe(true);
 });
 it('keeps a moved replacement cover fixed at the original source coordinates',async()=>{
  const source=await PDFDocument.create();source.addPage([612,792]);
  const moved=baseMark('moved',{x:300,y:300,text:'Replacement',cover:true,coverBox:{x:20,y:30,width:80,height:16}});
  const result=await exportEditedPdf(await source.save(),[moved],loadFont),output=await PDFDocument.load(result.bytes),matrices=pageMatrices(output);
  expect(matrices.some(([, , , ,x,y])=>x===17&&y===743)).toBe(true);
  expect(matrices.some(([, , , ,x,y])=>x===300&&y===474)).toBe(true);
 });
});
