import {describe,expect,it} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {createBlankPdf} from '../src/blankDocument';
import {PAPER_SIZES,type PaperSize} from '../src/paperSizes';

describe('blank document creation',()=>{
 it.each(Object.entries(PAPER_SIZES) as [PaperSize,typeof PAPER_SIZES[PaperSize]][])(
  'creates one empty page at the selected %s dimensions',async(size,paper)=>{
   const pdf=await PDFDocument.load(await createBlankPdf(size));
   expect(pdf.getPageCount()).toBe(1);
   expect(pdf.getPage(0).getSize()).toEqual({width:paper.width,height:paper.height});
   expect(pdf.getPage(0).node.Contents()).toBeUndefined();
  }
 );
 it('rejects an unsupported paper size',async()=>await expect(createBlankPdf('invalid' as PaperSize)).rejects.toThrow(/Unsupported paper size/));
});
