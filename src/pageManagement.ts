import type {Mark} from './nativeFormat';

export type PageAction='add'|'duplicate'|'delete'|'move-up'|'move-down'|'rotate-clockwise'|'rotate-counterclockwise';
export type PageEditResult={bytes:Uint8Array;marks:Mark[];page:number};
export type PagePaper='letter'|'legal'|'a4'|'a3'|'a5'|'tabloid'|'custom';
export type PageOrientation='auto'|'portrait'|'landscape';
const PAGE_PAPER_POINTS:Record<Exclude<PagePaper,'custom'>,[number,number]>={letter:[612,792],legal:[612,1008],a4:[595.28,841.89],a3:[841.89,1190.55],a5:[419.53,595.28],tabloid:[792,1224]};

/** Clear editable overlays on one page while leaving every other page untouched. */
export function resetPageOverlays(marks:Mark[],page:number):Mark[]{const remaining=marks.filter(mark=>mark.page!==page);return remaining.length===marks.length?marks:remaining}
/** Reset selected editable elements, revealing original PDF content when a replacement overlay covered it. */
export function resetSelectedOverlays(marks:Mark[],selectedIds:string[]):Mark[]{const selected=new Set(selectedIds),remaining=marks.filter(mark=>!selected.has(mark.id)||mark.locked);return remaining.length===marks.length?marks:remaining}

export function pageTargetSize(sourceWidth:number,sourceHeight:number,paper:PagePaper,orientation:PageOrientation,customSize:[number,number]=[612,792]):[number,number]{
 const [portraitWidth,portraitHeight]=paper==='custom'?[clamp(customSize[0],72,14400),clamp(customSize[1],72,14400)]:PAGE_PAPER_POINTS[paper],landscape=orientation==='auto'?sourceWidth>sourceHeight:orientation==='landscape';
 return landscape?[portraitHeight,portraitWidth]:[portraitWidth,portraitHeight];
}

/** Resize one unrotated PDF page, fitting its preserved vector content and overlays without reflow. */
export async function resizePdfPage(bytes:Uint8Array,marks:Mark[],currentPage:number,paper:PagePaper,orientation:PageOrientation,customSize:[number,number]=[612,792]):Promise<PageEditResult>{
 const {PDFDocument}=await import('pdf-lib'),source=await PDFDocument.load(bytes),index=Math.max(0,Math.min(source.getPageCount()-1,currentPage-1)),sourcePage=source.getPage(index);
 if(sourcePage.getRotation().angle%360!==0)throw new Error('Change the page dimensions after returning this rotated PDF page to 0° rotation.');
 const sourceSize=sourcePage.getSize(),[width,height]=pageTargetSize(sourceSize.width,sourceSize.height,paper,orientation,customSize),scale=Math.min(width/sourceSize.width,height/sourceSize.height),offsetX=(width-sourceSize.width*scale)/2,offsetY=(height-sourceSize.height*scale)/2;
 const output=await PDFDocument.create(),copied=await output.copyPages(source,Array.from({length:source.getPageCount()},(_,pageIndex)=>pageIndex));copied.forEach(page=>output.addPage(page));
 const target=output.getPage(index);target.setSize(width,height);target.scaleContent(scale,scale);target.translateContent(offsetX,offsetY);
 const transformed=marks.map(mark=>mark.page!==index+1?mark:{...mark,x:mark.x*scale+offsetX,y:mark.y*scale+offsetY,width:mark.width*scale,size:mark.size*scale,...(mark.height!==undefined?{height:mark.height*scale}:{}),...(mark.coverBox?{coverBox:{...mark.coverBox,x:mark.coverBox.x*scale+offsetX,y:mark.coverBox.y*scale+offsetY,width:mark.coverBox.width*scale,height:mark.coverBox.height*scale}}:{})});
 return{bytes:await output.save(),marks:transformed,page:index+1};
}

/** Apply a structural page edit while keeping overlay page numbers aligned with the new PDF order. */
export async function editPdfPage(bytes:Uint8Array,marks:Mark[],currentPage:number,action:PageAction):Promise<PageEditResult>{
 const {PDFDocument,degrees}=await import('pdf-lib'),source=await PDFDocument.load(bytes),count=source.getPageCount(),index=Math.max(0,Math.min(count-1,currentPage-1));
 if(action==='rotate-clockwise'||action==='rotate-counterclockwise'){
  const page=source.getPage(index),delta=action==='rotate-clockwise'?90:-90,current=page.getRotation().angle,angle=((current+delta)%360+360)%360;
  page.setRotation(degrees(angle));
  return{bytes:await source.save(),marks,page:index+1};
 }
 if(action==='delete'&&count===1)throw new Error('A document must keep at least one page');
 if((action==='move-up'&&index===0)||(action==='move-down'&&index===count-1))return{bytes,marks,page:index+1};
 let order=Array.from({length:count},(_,i)=>i),page=action==='duplicate'?index+2:index+1;
 if(action==='add'){
  const {width,height}=source.getPage(index).getSize();source.insertPage(index+1,[width,height]);
  return{bytes:await source.save(),marks:marks.map(mark=>mark.page>index+1?{...mark,page:mark.page+1,sourceImageId:remapSourceId(mark.sourceImageId,mark.page,mark.page+1)}:mark),page:index+2};
 }
 if(action==='delete')order.splice(index,1);
 if(action==='duplicate')order.splice(index+1,0,index);
 if(action==='move-up'){[order[index-1],order[index]]=[order[index],order[index-1]];page=index}
 if(action==='move-down'){[order[index],order[index+1]]=[order[index+1],order[index]];page=index+2}
 const output=await PDFDocument.create(),copied=await output.copyPages(source,order);copied.forEach(p=>output.addPage(p));
 const oldToNew=new Map<number,number>();order.forEach((oldIndex,newIndex)=>{if(!oldToNew.has(oldIndex))oldToNew.set(oldIndex,newIndex+1)});
 const mapped:Mark[]=[];
 marks.forEach(mark=>{
  const old=mark.page-1,newPage=oldToNew.get(old);if(newPage!==undefined)mapped.push({...mark,page:newPage,sourceImageId:remapSourceId(mark.sourceImageId,mark.page,newPage)});
  if(action==='duplicate'&&old===index){const duplicatePage=index+2;mapped.push({...mark,id:crypto.randomUUID(),page:duplicatePage,sourceImageId:remapSourceId(mark.sourceImageId,mark.page,duplicatePage)})}
 });
 return{bytes:await output.save(),marks:mapped,page};
}

function remapSourceId(id:string|undefined,oldPage:number,newPage:number):string|undefined{return id?.replace(new RegExp(`^${oldPage}:`),`${newPage}:`)}
function clamp(value:number,min:number,max:number):number{return Number.isFinite(value)?Math.max(min,Math.min(max,value)):min}
