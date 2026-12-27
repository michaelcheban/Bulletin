import {describe,expect,it} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {composePrintDocument,gridDimensions,selectPrintPages,standardScaleFactor,standardTargetSize,type PrintOptions} from '../src/printDocument';

const options=(overrides:Partial<PrintOptions>={}):PrintOptions=>({layout:'Multiple pages per sheet',pageRange:'',pageFilter:'all',currentPage:1,reverseOrder:false,pagesPerSheet:4,ordering:'horizontal',margin:18,spacing:8,borders:false,bookletBinding:'left',bookletSides:'both',...overrides});
async function source(pageCount:number,width=612,height=792){const doc=await PDFDocument.create();for(let i=0;i<pageCount;i++)doc.addPage([width,height]).drawText(`Page ${i+1}`);return new Uint8Array(await doc.save())}
async function output(bytes:Uint8Array){return PDFDocument.load(bytes)}

describe('print page selection',()=>{
 it('filters odd and even pages after the requested range',()=>{
  expect(selectPrintPages(8,{pageRange:'2-7',pageFilter:'odd',currentPage:1,reverseOrder:false})).toEqual([2,4,6]);
  expect(selectPrintPages(8,{pageRange:'2-7',pageFilter:'even',currentPage:1,reverseOrder:false})).toEqual([1,3,5]);
 });
 it('selects the current page and reverses output when requested',()=>{
  expect(selectPrintPages(5,{pageRange:'',pageFilter:'current',currentPage:4,reverseOrder:false})).toEqual([3]);
  expect(selectPrintPages(5,{pageRange:'1-3',pageFilter:'all',currentPage:1,reverseOrder:true})).toEqual([2,1,0]);
 });
 it('excludes textless pages when supplied by the caller',()=>expect(selectPrintPages(5,{pageRange:'',pageFilter:'all',currentPage:1,reverseOrder:false},[1,4])).toEqual([0,2,3]));
});

describe('n-up grid layouts',()=>{
 it.each([[2,2,1],[4,2,2],[6,3,2],[9,3,3],[16,4,4]] as const)('uses a %i page grid', (perSheet,columns,rows)=>expect(gridDimensions(perSheet)).toEqual({columns,rows}));
 it('creates two sheets for ten pages in 9-up mode',async()=>{
  const result=await output(await composePrintDocument(await source(10),Array.from({length:10},(_,i)=>i),options({pagesPerSheet:9,borders:true})));
  expect(result.getPageCount()).toBe(2);expect(result.getPage(0).getSize()).toEqual({width:612,height:792});
 });
 it('keeps original dimensions and count in already-arranged mode',async()=>{
  const result=await output(await composePrintDocument(await source(3,1008,612),[0,1,2],options({layout:'Already arranged spread'})));
  expect(result.getPageCount()).toBe(3);expect(result.getPage(1).getSize()).toEqual({width:1008,height:612});
 });
 it('rejects an empty selection instead of exporting an unusable PDF',async()=>await expect(composePrintDocument(await source(1),[],options())).rejects.toThrow(/No pages selected/));
});

describe('standard paper scaling',()=>{
 it('uses automatic orientation and supported paper dimensions',()=>{
  expect(standardTargetSize(1008,612,'letter','auto')).toEqual([792,612]);
  expect(standardTargetSize(612,1008,'legal','auto')).toEqual([612,1008]);
  expect(standardTargetSize(1008,612,'source','portrait')).toEqual([612,1008]);
  expect(standardTargetSize(600,900,'custom','landscape',[500,800])).toEqual([800,500]);
 });
 it('fits pages and shrinks oversized pages without enlarging smaller pages',()=>{
  expect(standardScaleFactor(1000,700,792,612,'fit',100,18)).toBeCloseTo(Math.min(756/1000,576/700));
  expect(standardScaleFactor(400,300,792,612,'shrink',100,18)).toBe(1);
 });
 it('applies custom scaling percentages',()=>{
  expect(standardScaleFactor(600,800,792,612,'custom',75,18)).toBe(.75);
  expect(standardScaleFactor(600,800,792,612,'custom',900,18)).toBe(5);
 });
 it('exports standard pages on a selected paper size and automatic orientation',async()=>{
  const result=await output(await composePrintDocument(await source(2,1000,700),[0,1],options({layout:'Standard',standardPaper:'letter',standardOrientation:'auto',standardScale:'fit',standardMargin:18})));
  expect(result.getPageCount()).toBe(2);
  expect(result.getPage(0).getSize()).toEqual({width:792,height:612});
 });
});

describe('booklet sides and binding',()=>{
 it('creates outside then inside sheets with padding',async()=>{
  const result=await output(await composePrintDocument(await source(5),[0,1,2,3,4],options({layout:'Booklet'})));
  expect(result.getPageCount()).toBe(4);expect(result.getPage(0).getSize()).toEqual({width:1224,height:792});
 });
 it('exports only the outside (front) sides',async()=>{
  const result=await output(await composePrintDocument(await source(8),Array.from({length:8},(_,i)=>i),options({layout:'Booklet',bookletSides:'front'})));
  expect(result.getPageCount()).toBe(2);
 });
 it('exports only the inside (back) sides',async()=>{
  const result=await output(await composePrintDocument(await source(8),Array.from({length:8},(_,i)=>i),options({layout:'Booklet',bookletSides:'back'})));
  expect(result.getPageCount()).toBe(2);
 });
 it('supports right binding without changing sheet count',async()=>{
  const result=await output(await composePrintDocument(await source(8),Array.from({length:8},(_,i)=>i),options({layout:'Booklet',bookletBinding:'right'})));
  expect(result.getPageCount()).toBe(4);
 });
});
