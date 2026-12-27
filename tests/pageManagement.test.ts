import {describe,expect,it} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {editPdfPage} from '../src/pageManagement';
import type {Mark} from '../src/nativeFormat';

const sourcePdf=async()=>{const pdf=await PDFDocument.create();pdf.addPage([612,792]);pdf.addPage([1008,612]);pdf.addPage([595,842]);return pdf.save()};
const mark=(id:string,page:number,sourceImageId?:string):Mark=>({id,page,x:10,y:20,text:id,size:12,color:'#000000',cover:false,width:80,sourceImageId});

describe('PDF page management',()=>{
 it('adds a blank page after the current page at matching dimensions and shifts overlays',async()=>{
  const result=await editPdfPage(await sourcePdf(),[mark('one',1),mark('three',3,'3:img:0')],2,'add'),pdf=await PDFDocument.load(result.bytes);
  expect(pdf.getPageCount()).toBe(4);expect(pdf.getPage(2).getSize()).toEqual({width:1008,height:612});expect(result.page).toBe(3);
  expect(result.marks.map(m=>[m.id,m.page,m.sourceImageId])).toEqual([['one',1,undefined],['three',4,'4:img:0']]);expect(pdf.getPage(2).node.Contents()).toBeUndefined();
 });
 it('duplicates source page and its overlays with independent ids',async()=>{
  const result=await editPdfPage(await sourcePdf(),[mark('one',1),mark('two',2,'2:img:0'),mark('three',3)],2,'duplicate'),pdf=await PDFDocument.load(result.bytes);
  expect(pdf.getPageCount()).toBe(4);expect(pdf.getPage(1).getSize()).toEqual(pdf.getPage(2).getSize());expect(result.page).toBe(3);
  expect(result.marks.map(m=>[m.id,m.page,m.sourceImageId])).toEqual([['one',1,undefined],['two',2,'2:img:0'],[expect.any(String),3,'3:img:0'],['three',4,undefined]]);
 });
 it('deletes a page, drops its overlays, and shifts later page references',async()=>{
  const result=await editPdfPage(await sourcePdf(),[mark('one',1),mark('two',2),mark('three',3,'3:img:0')],2,'delete'),pdf=await PDFDocument.load(result.bytes);
  expect(pdf.getPageCount()).toBe(2);expect(pdf.getPage(1).getSize()).toEqual({width:595,height:842});expect(result.marks.map(m=>[m.id,m.page,m.sourceImageId])).toEqual([['one',1,undefined],['three',2,'2:img:0']]);
 });
 it('reorders source pages and updates page object references',async()=>{
  const result=await editPdfPage(await sourcePdf(),[mark('one',1),mark('two',2),mark('three',3)],2,'move-down'),pdf=await PDFDocument.load(result.bytes);
  expect(pdf.getPages().map(p=>p.getSize().width)).toEqual([612,595,1008]);expect(result.page).toBe(3);expect(result.marks.map(m=>[m.id,m.page])).toEqual([['one',1],['two',3],['three',2]]);
 });
 it('keeps at least one page',async()=>await expect(editPdfPage(await (async()=>{const pdf=await PDFDocument.create();pdf.addPage();return pdf.save()})(),[],1,'delete')).rejects.toThrow(/at least one page/));
});
