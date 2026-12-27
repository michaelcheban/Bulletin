import {bookletPairs,parsePageRange} from './pdfOps';

export type PrintLayout='Standard'|'Already arranged spread'|'Multiple pages per sheet'|'Booklet';
export type PrintOptions={
  layout:PrintLayout;
  pageRange:string;
  pageFilter:'all'|'odd'|'even'|'current';
  currentPage:number;
  reverseOrder:boolean;
  pagesPerSheet:2|4|6|9|16;
  ordering:'horizontal'|'vertical';
  margin:number;
  spacing:number;
  borders:boolean;
  bookletBinding:'left'|'right';
  bookletSides:'both'|'front'|'back';
};

export function selectPrintPages(count:number,options:Pick<PrintOptions,'pageRange'|'pageFilter'|'currentPage'|'reverseOrder'>,blankPages:number[]=[]):number[]{
  let pages=options.pageFilter==='current'?([options.currentPage-1].filter(page=>page>=0&&page<count&&!blankPages.includes(page))):parsePageRange(options.pageRange,count).filter(page=>!blankPages.includes(page));
  if(options.pageFilter==='odd')pages=pages.filter(page=>(page+1)%2===1);
  if(options.pageFilter==='even')pages=pages.filter(page=>(page+1)%2===0);
  if(options.reverseOrder)pages.reverse();
  return pages;
}

export function gridDimensions(pages:PrintOptions['pagesPerSheet']):{columns:number;rows:number}{
  switch(pages){case 2:return{columns:2,rows:1};case 4:return{columns:2,rows:2};case 6:return{columns:3,rows:2};case 9:return{columns:3,rows:3};case 16:return{columns:4,rows:4}}
}

export async function composePrintDocument(sourceBytes:Uint8Array,indices:number[],options:PrintOptions):Promise<Uint8Array>{
  const {PDFDocument,rgb}=await import('pdf-lib');
  const source=await PDFDocument.load(sourceBytes),output=await PDFDocument.create();
  if(!indices.length)throw new Error('No pages selected for printing');
  if(options.layout==='Standard'||options.layout==='Already arranged spread'){
    const pages=await output.copyPages(source,indices);pages.forEach(page=>output.addPage(page));
    return output.save();
  }
  if(options.layout==='Booklet'){
    const first=source.getPage(indices[0]),{width,height}=first.getSize(),margin=clamp(options.margin,0,Math.min(width,height)/3),gutter=clamp(options.spacing,0,width/3),cellWidth=Math.max(1,(width*2-margin*2-gutter)/2),cellHeight=Math.max(1,height-margin*2);
    const pairs=bookletPairs(indices.length);
    for(let pairIndex=0;pairIndex<pairs.length;pairIndex++){
      if(options.bookletSides==='front'&&pairIndex%2===1)continue;
      if(options.bookletSides==='back'&&pairIndex%2===0)continue;
      const rawPair=pairs[pairIndex],pair=options.bookletBinding==='right'?[rawPair[1],rawPair[0]]:rawPair;
      const sheet=output.addPage([width*2,height]);
      for(let slot=0;slot<2;slot++){
        const index=pair[slot];if(index<0)continue;
        const [embedded]=await output.embedPages([source.getPage(indices[index])]);
        const scale=Math.min(cellWidth/embedded.width,cellHeight/embedded.height);
        const cellX=margin+slot*(cellWidth+gutter),cellY=margin;
        sheet.drawPage(embedded,{x:cellX+(cellWidth-embedded.width*scale)/2,y:cellY+(cellHeight-embedded.height*scale)/2,width:embedded.width*scale,height:embedded.height*scale});
        if(options.borders)sheet.drawRectangle({x:cellX,y:cellY,width:cellWidth,height:cellHeight,color:rgb(1,1,1),opacity:0,borderColor:rgb(.55,.58,.55),borderWidth:.5});
      }
    }
    return output.save();
  }
  const {columns,rows}=gridDimensions(options.pagesPerSheet),base=source.getPage(indices[0]),{width,height}=base.getSize(),margin=clamp(options.margin,0,Math.min(width,height)/3),gutter=clamp(options.spacing,0,Math.min(width,height)/3),cellWidth=Math.max(1,(width-margin*2-gutter*(columns-1))/columns),cellHeight=Math.max(1,(height-margin*2-gutter*(rows-1))/rows);
  for(let start=0;start<indices.length;start+=options.pagesPerSheet){
    const sheet=output.addPage([width,height]);
    for(let offset=0;offset<options.pagesPerSheet&&start+offset<indices.length;offset++){
      const column=options.ordering==='horizontal'?offset%columns:Math.floor(offset/rows),row=options.ordering==='horizontal'?Math.floor(offset/columns):offset%rows;
      const cellX=margin+column*(cellWidth+gutter),cellY=height-margin-cellHeight-row*(cellHeight+gutter),[embedded]=await output.embedPages([source.getPage(indices[start+offset])]),scale=Math.min(cellWidth/embedded.width,cellHeight/embedded.height);
      sheet.drawPage(embedded,{x:cellX+(cellWidth-embedded.width*scale)/2,y:cellY+(cellHeight-embedded.height*scale)/2,width:embedded.width*scale,height:embedded.height*scale});
      if(options.borders)sheet.drawRectangle({x:cellX,y:cellY,width:cellWidth,height:cellHeight,color:rgb(1,1,1),opacity:0,borderColor:rgb(.55,.58,.55),borderWidth:.5});
    }
  }
  return output.save();
}

function clamp(value:number,min:number,max:number):number{return Number.isFinite(value)?Math.max(min,Math.min(max,value)):min}
