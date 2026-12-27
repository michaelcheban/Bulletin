import {PDFDocument} from 'pdf-lib';
import {PAPER_SIZES,type PaperSize} from './paperSizes';

export async function createBlankPdf(size:PaperSize):Promise<Uint8Array>{
 const paper=PAPER_SIZES[size];
 if(!paper)throw new Error('Unsupported paper size');
 const pdf=await PDFDocument.create();
 pdf.addPage([paper.width,paper.height]);
 return new Uint8Array(await pdf.save());
}
