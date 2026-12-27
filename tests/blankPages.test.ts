import {describe,expect,it} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {isBlankPdfPage} from '../src/blankPages';
import {withLoadedPdf} from '../src/pdfTasks';

const ops={fill:1,paintImageXObject:2,showText:3,setFillRGBColor:4,constructPath:5};

describe('PDF blank-page detection',()=>{
 it('recognizes a page with no text or painting operators as blank',()=>expect(isBlankPdfPage([],[],ops)).toBe(true));
 it('retains pages that contain extractable text',()=>expect(isBlankPdfPage([{str:'Service order'}],[],ops)).toBe(false));
 it('retains image-only pages',()=>expect(isBlankPdfPage([],[ops.paintImageXObject],ops)).toBe(false));
 it('retains vector-only pages',()=>expect(isBlankPdfPage([],[ops.fill],ops)).toBe(false));
 it('retains PDF.js constructPath vector paint operators',()=>expect(isBlankPdfPage([],[ops.constructPath],ops)).toBe(false));
 it('conservatively retains pages with text painting even when text extraction is whitespace',()=>expect(isBlankPdfPage([{str:'  '}],[ops.showText],ops)).toBe(false));
 it('ignores graphics-state-only operators when deciding whether a page paints content',()=>expect(isBlankPdfPage([],[ops.setFillRGBColor],ops)).toBe(true));
 it('distinguishes generated blank, image-only, and vector-only PDF pages',async()=>{
  const document=await PDFDocument.create();
  document.addPage([612,792]);
  const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL+WQAAAABJRU5ErkJggg=='),char=>char.charCodeAt(0));
  const image=await document.embedPng(png);document.addPage([612,792]).drawImage(image,{x:10,y:10,width:10,height:10});
  document.addPage([612,792]).drawRectangle({x:10,y:10,width:30,height:30});
  const bytes=new Uint8Array(await document.save());
  const result=await withLoadedPdf(getDocument({data:bytes}),async pdf=>{
   const blanks:boolean[]=[];
   for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
    const page=await pdf.getPage(pageNumber);
    try{const [text,operators]=await Promise.all([page.getTextContent(),page.getOperatorList()]);blanks.push(isBlankPdfPage(text.items,operators.fnArray,OPS))}
    finally{page.cleanup()}
   }
   return blanks;
  });
  expect(result).toEqual([true,false,false]);
 });
});
