import {describe,expect,it} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {composePrintDocument,gridDimensions,selectPrintPages,standardScaleFactor,standardTargetSize,type PrintOptions} from '../src/printDocument';
import {bookletPairs} from '../src/pdfOps';

const options=(overrides:Partial<PrintOptions>={}):PrintOptions=>({layout:'Multiple pages per sheet',pageRange:'',pageFilter:'all',currentPage:1,reverseOrder:false,pagesPerSheet:4,ordering:'horizontal',margin:18,spacing:8,borders:false,bookletBinding:'left',bookletSides:'both',...overrides});
async function source(pageCount:number,width=612,height=792){const doc=await PDFDocument.create();for(let i=0;i<pageCount;i++)doc.addPage([width,height]).drawText(`Page ${i+1}`);return new Uint8Array(await doc.save())}
async function output(bytes:Uint8Array){return PDFDocument.load(bytes)}
async function labeledSource(pageCount:number){const doc=await PDFDocument.create();for(let i=1;i<=pageCount;i++)doc.addPage([612,792]).drawText(`P${i}`,{x:60,y:700,size:16});return new Uint8Array(await doc.save())}
async function extractedPageText(bytes:Uint8Array){const loading=getDocument({data:new Uint8Array(bytes),standardFontDataUrl:`${new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url).href}/`});const doc=await loading.promise;try{const pages:string[][]=[];for(let i=1;i<=doc.numPages;i++){const content=await(await doc.getPage(i)).getTextContent();pages.push(content.items.flatMap(item=>'str'in item&&item.str?[item.str]:[]))}return pages}finally{await loading.destroy()}}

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
  expect(standardTargetSize(1008,612,'a3','auto')).toEqual([1190.55,841.89]);
  expect(standardTargetSize(600,900,'a5','portrait')).toEqual([419.53,595.28]);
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
 it.each([
  [4,[[3,0],[1,2]]],
  [8,[[7,0],[1,6],[5,2],[3,4]]],
  [12,[[11,0],[1,10],[9,2],[3,8],[7,4],[5,6]]],
 ] as const)('pairs all pages in correct outside-in order for %i pages', (count,pairs)=>{
  expect(bookletPairs(count)).toEqual(pairs);
 });
 it('pads a non-multiple of four at the outside and preserves page order',async()=>{
  expect(bookletPairs(5)).toEqual([[-1,0],[1,-1],[-1,2],[3,4]]);
  const sourceBytes=await labeledSource(5),result=await composePrintDocument(sourceBytes,[0,1,2,3,4],options({layout:'Booklet'}));
  expect(await extractedPageText(result)).toEqual([['P1'],['P2'],['P3'],['P4','P5']]);
 });
 it('emits the expected 4, 8, and 12 page face pairings in the print-ready PDF',async()=>{
  for(const count of [4,8,12]){
   const sourceBytes=await labeledSource(count),pairs=bookletPairs(count).map(pair=>pair.filter(index=>index>=0).map(index=>`P${index+1}`));
   const result=await composePrintDocument(sourceBytes,Array.from({length:count},(_,i)=>i),options({layout:'Booklet'}));
   expect(await extractedPageText(result)).toEqual(pairs);
  }
 });
 it('exports front and back faces with the correct page pairings',async()=>{
  const sourceBytes=await labeledSource(8),indices=Array.from({length:8},(_,i)=>i);
  const front=await composePrintDocument(sourceBytes,indices,options({layout:'Booklet',bookletSides:'front'}));
  const back=await composePrintDocument(sourceBytes,indices,options({layout:'Booklet',bookletSides:'back'}));
  expect(await extractedPageText(front)).toEqual([['P8','P1'],['P6','P3']]);
  expect(await extractedPageText(back)).toEqual([['P2','P7'],['P4','P5']]);
 });
 it('mirrors each sheet pair for right binding',async()=>{
  const sourceBytes=await labeledSource(8),indices=Array.from({length:8},(_,i)=>i);
  const result=await composePrintDocument(sourceBytes,indices,options({layout:'Booklet',bookletBinding:'right'}));
  expect(await extractedPageText(result)).toEqual([['P1','P8'],['P7','P2'],['P3','P6'],['P5','P4']]);
 });
});
