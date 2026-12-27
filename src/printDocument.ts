import {bookletPairs,parsePageRange} from './pdfOps';

export type PrintLayout='Standard'|'Already arranged spread'|'Multiple pages per sheet'|'Booklet';
export type StandardScale='actual'|'fit'|'shrink'|'custom';
export type StandardPaper='source'|'letter'|'legal'|'a3'|'a4'|'a5'|'tabloid'|'custom';
export type PrintOrientation='auto'|'portrait'|'landscape';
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
  standardScale?:StandardScale;
  standardScalePercent?:number;
  standardPaper?:StandardPaper;
  standardOrientation?:PrintOrientation;
  standardMargin?:number;
  centerOnPage?:boolean;
  standardCustomWidth?:number;
  standardCustomHeight?:number;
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

const PAPER_POINTS:Record<Exclude<StandardPaper,'source'|'custom'>,[number,number]>={letter:[612,792],legal:[612,1008],a3:[841.89,1190.55],a4:[595.28,841.89],a5:[419.53,595.28],tabloid:[792,1224]};
export function standardTargetSize(sourceWidth:number,sourceHeight:number,paper:StandardPaper='source',orientation:PrintOrientation='auto',customSize:[number,number]=[612,792]):[number,number]{
  const sourceLandscape=sourceWidth>sourceHeight;
  if(paper==='source'){
    if(orientation==='auto'||sourceWidth===sourceHeight)return[sourceWidth,sourceHeight];
    const long=Math.max(sourceWidth,sourceHeight),short=Math.min(sourceWidth,sourceHeight);
    return orientation==='landscape'?[long,short]:[short,long];
  }
  const [portraitWidth,portraitHeight]=paper==='custom'?[clamp(customSize[0],72,14400),clamp(customSize[1],72,14400)]:PAPER_POINTS[paper],landscape=orientation==='auto'?sourceLandscape:orientation==='landscape';
  return landscape?[portraitHeight,portraitWidth]:[portraitWidth,portraitHeight];
}

export function standardScaleFactor(sourceWidth:number,sourceHeight:number,targetWidth:number,targetHeight:number,mode:StandardScale='actual',percent=100,margin=0):number{
  if(mode==='custom')return clamp(percent,1,500)/100;
  if(mode==='actual')return 1;
  const safeMargin=clamp(margin,0,Math.min(targetWidth,targetHeight)/3),fit=Math.min((targetWidth-2*safeMargin)/sourceWidth,(targetHeight-2*safeMargin)/sourceHeight);
  return mode==='shrink'?Math.min(1,fit):fit;
}

export async function composePrintDocument(sourceBytes:Uint8Array,indices:number[],options:PrintOptions):Promise<Uint8Array>{
  const {PDFDocument,rgb,degrees}=await import('pdf-lib');
  const source=await PDFDocument.load(sourceBytes),output=await PDFDocument.create();
  if(!indices.length)throw new Error('No pages selected for printing');
  if(options.layout==='Standard'&&(options.standardPaper!=='source'||options.standardOrientation&&options.standardOrientation!=='auto'||options.standardScale&&options.standardScale!=='actual'||options.centerOnPage===false)){
    const scaleMode=options.standardScale??'actual',paper=options.standardPaper??'source',orientation=options.standardOrientation??'auto',margin=options.standardMargin??18,customSize:[number,number]=[options.standardCustomWidth??612,options.standardCustomHeight??792];
    for(const index of indices){
      const original=source.getPage(index),sourceSize=original.getSize(),[width,height]=standardTargetSize(sourceSize.width,sourceSize.height,paper,orientation,customSize),rotate=(sourceSize.width>sourceSize.height)!==(width>height),[embedded]=await output.embedPages([original]),orientedWidth=rotate?embedded.height:embedded.width,orientedHeight=rotate?embedded.width:embedded.height,scale=standardScaleFactor(orientedWidth,orientedHeight,width,height,scaleMode,options.standardScalePercent??100,margin),drawWidth=embedded.width*scale,drawHeight=embedded.height*scale,visibleWidth=orientedWidth*scale,visibleHeight=orientedHeight*scale;
      const page=output.addPage([width,height]),offsetX=options.centerOnPage===false?0:(width-visibleWidth)/2,offsetY=options.centerOnPage===false?0:(height-visibleHeight)/2,x=rotate?offsetX+visibleWidth:offsetX,y=offsetY;
      page.drawPage(embedded,{x,y,width:drawWidth,height:drawHeight,rotate:rotate?degrees(90):undefined});
    }
    return output.save();
  }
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
