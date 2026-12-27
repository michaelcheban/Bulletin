import {readFile} from 'node:fs/promises';
import {PDFDocument} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';

const cycles=Number(process.env.BULLETIN_MEMORY_CYCLES??40),pagesPerCycle=12;
if(!Number.isInteger(cycles)||cycles<10)throw new Error('BULLETIN_MEMORY_CYCLES must be an integer of at least 10.');
if(typeof globalThis.gc!=='function')throw new Error('Run this probe with Node --expose-gc.');

const source=await PDFDocument.create();
source.registerFontkit(fontkit);
const font=await source.embedFont(await readFile(new URL('../src/assets/fonts/eb-garamond-latin-regular.ttf',import.meta.url)));
for(let pageNumber=1;pageNumber<=pagesPerCycle;pageNumber++)source.addPage([612,792]).drawText(`Lifecycle page ${pageNumber}`,{x:48,y:720,size:12,font});
const bytes=new Uint8Array(await source.save()),samples=[];

for(let cycle=0;cycle<cycles;cycle++){
 const task=getDocument({data:bytes.slice()});
 try{
  const pdf=await task.promise;
  if(pdf.numPages!==pagesPerCycle)throw new Error(`Expected ${pagesPerCycle} pages; PDF.js opened ${pdf.numPages}.`);
  for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
   const page=await pdf.getPage(pageNumber);
   try{
    const content=await page.getTextContent();
    if(!content.items.some(item=>'str'in item&&item.str===`Lifecycle page ${pageNumber}`))throw new Error(`Text extraction failed on page ${pageNumber}.`);
   }finally{page.cleanup()}
  }
 }finally{await task.destroy()}
 await new Promise(resolve=>setImmediate(resolve));
 globalThis.gc();
if(cycle>=5)samples.push(process.memoryUsage().heapUsed/1024/1024);
}

const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const firstFive=samples.slice(0,5),lastFive=samples.slice(-5);
const sampleMean=mean(samples),cycleMean=(samples.length-1)/2;
const slope=samples.reduce((sum,value,index)=>sum+(index-cycleMean)*(value-sampleMean),0)/samples.reduce((sum,_,index)=>sum+(index-cycleMean)**2,0);
console.log(JSON.stringify({cycles,pagesPerCycle,postWarmupSamples:samples.length,heapAfterGcMiB:{firstFiveMean:+mean(firstFive).toFixed(2),lastFiveMean:+mean(lastFive).toFixed(2),minimum:+Math.min(...samples).toFixed(2),maximum:+Math.max(...samples).toFixed(2),linearTrendMiBPerCycle:+slope.toFixed(4)},deltaMiB:+(mean(lastFive)-mean(firstFive)).toFixed(2)}));
