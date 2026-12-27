import {describe,expect,it} from 'vitest';
import {degrees,PDFDocument} from 'pdf-lib';
import {editPdfPage,pageTargetSize,resetPageOverlays,resetSelectedOverlays,resizePdfPage} from '../src/pageManagement';
import type {Mark} from '../src/nativeFormat';

const sourcePdf=async()=>{const pdf=await PDFDocument.create();pdf.addPage([612,792]);pdf.addPage([1008,612]);pdf.addPage([595,842]);return pdf.save()};
const mark=(id:string,page:number,sourceImageId?:string):Mark=>({id,page,x:10,y:20,text:id,size:12,color:'#000000',cover:false,width:80,sourceImageId});

describe('PDF page management',()=>{
 it('resets overlays on only the selected page and keeps the other marks intact',()=>{
  const first=mark('first',1),current=mark('current',2),third=mark('third',3),marks=[first,current,third];
  expect(resetPageOverlays(marks,2)).toEqual([first,third]);
  expect(resetPageOverlays(marks,4)).toBe(marks);
 });
 it('resets selected editable elements, preserves locked elements and unrelated marks',()=>{
  const selected=mark('selected',1),locked={...mark('locked',1),locked:true},other=mark('other',2),marks=[selected,locked,other];
  expect(resetSelectedOverlays(marks,['selected','locked'])).toEqual([locked,other]);
  expect(resetSelectedOverlays(marks,['missing'])).toBe(marks);
 });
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
 it('rotates one page persistently while retaining its overlays and other page state',async()=>{
  const bytes=await sourcePdf(),overlay=mark('kept',2,'2:img:0'),turned=await editPdfPage(bytes,[overlay,mark('other',1)],2,'rotate-clockwise'),rotated=await PDFDocument.load(turned.bytes);
  expect(rotated.getPage(1).getRotation().angle).toBe(90);expect(rotated.getPage(0).getRotation().angle).toBe(0);expect(turned.marks).toEqual([overlay,mark('other',1)]);
  const restored=await editPdfPage(turned.bytes,turned.marks,2,'rotate-counterclockwise'),normalized=await PDFDocument.load(restored.bytes);
  expect(normalized.getPage(1).getRotation().angle).toBe(0);expect(restored.marks).toEqual(turned.marks);
 });
 it('keeps at least one page',async()=>await expect(editPdfPage(await (async()=>{const pdf=await PDFDocument.create();pdf.addPage();return pdf.save()})(),[],1,'delete')).rejects.toThrow(/at least one page/));
 it('sizes standard and custom sheets in the requested orientation',()=>{
  expect(pageTargetSize(1008,612,'a4','auto')).toEqual([841.89,595.28]);expect(pageTargetSize(612,792,'legal','landscape')).toEqual([1008,612]);expect(pageTargetSize(612,792,'custom','portrait',[700,500])).toEqual([700,500]);expect(pageTargetSize(612,792,'custom','portrait',[10,20000])).toEqual([72,14400]);
 });
 it('resizes one page, fits its content, and transforms its overlay coordinates',async()=>{
  const source=await sourcePdf(),overlay={...mark('target',2,'2:img:0'),cover:true,coverBox:{x:20,y:30,width:100,height:40},groupId:'g1'},result=await resizePdfPage(source,[overlay,mark('other',1)],2,'letter','landscape'),pdf=await PDFDocument.load(result.bytes),scaled=result.marks[0];
  expect(pdf.getPageCount()).toBe(3);expect(pdf.getPage(1).getSize()).toEqual({width:792,height:612});expect(pdf.getPage(0).getSize()).toEqual({width:612,height:792});expect(scaled.page).toBe(2);expect(scaled.x).toBeCloseTo(10*792/1008);expect(scaled.y).toBeGreaterThan(0);expect(scaled.width).toBeCloseTo(80*792/1008);expect(scaled.coverBox?.width).toBeCloseTo(100*792/1008);expect(scaled.sourceImageId).toBe('2:img:0');expect(scaled.groupId).toBe('g1');expect(result.marks[1]).toEqual(mark('other',1));
 });
 it('rejects resizing a page with a nonzero rotation rather than changing its visual orientation',async()=>{const pdf=await PDFDocument.create();const page=pdf.addPage([612,792]);page.setRotation(degrees(90));await expect(resizePdfPage(await pdf.save(),[],1,'a4','auto')).rejects.toThrow(/rotated PDF page/)});
});
