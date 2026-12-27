import type {Mark} from './nativeFormat';

export type PageAction='add'|'duplicate'|'delete'|'move-up'|'move-down';
export type PageEditResult={bytes:Uint8Array;marks:Mark[];page:number};

/** Apply a structural page edit while keeping overlay page numbers aligned with the new PDF order. */
export async function editPdfPage(bytes:Uint8Array,marks:Mark[],currentPage:number,action:PageAction):Promise<PageEditResult>{
 const {PDFDocument}=await import('pdf-lib'),source=await PDFDocument.load(bytes),count=source.getPageCount(),index=Math.max(0,Math.min(count-1,currentPage-1));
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
