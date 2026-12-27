import {describe,expect,it,vi} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {withLoadedPdf} from '../src/pdfTasks';

describe('sequential PDF resource lifecycle',()=>{
 it('cleans every page proxy and destroys each loading task across repeated 12-page opens',async()=>{
  const source=await PDFDocument.create();
  for(let pageNumber=1;pageNumber<=12;pageNumber++)source.addPage([612,792]).drawText(`Lifecycle page ${pageNumber}`,{x:48,y:720,size:12});
  const bytes=new Uint8Array(await source.save());
  let opened=0,cleanedPages=0,destroyedTasks=0;
  for(let cycle=0;cycle<10;cycle++){
   const task=getDocument({data:bytes.slice(),standardFontDataUrl:`${new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url).href}/`});
   const originalDestroy=task.destroy.bind(task);
   const destroy=vi.spyOn(task,'destroy').mockImplementation(async()=>{destroyedTasks++;await originalDestroy()});
   const pageCount=await withLoadedPdf(task,async pdf=>{
    expect(pdf.numPages).toBe(12);
    for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
     const page=await pdf.getPage(pageNumber),cleanup=vi.spyOn(page,'cleanup');
     const text=await page.getTextContent();
     expect(text.items.some(item=>'str'in item&&item.str===`Lifecycle page ${pageNumber}`)).toBe(true);
     page.cleanup();expect(cleanup).toHaveBeenCalledOnce();cleanedPages++;
    }
    return pdf.numPages;
   });
   expect(pageCount).toBe(12);expect(destroy).toHaveBeenCalledOnce();opened++;
  }
  expect({opened,cleanedPages,destroyedTasks}).toEqual({opened:10,cleanedPages:120,destroyedTasks:10});
 });
});
