export type LibraryScope='all'|'templates';
export type LibrarySort='name'|'created'|'modified';

export function renameLibraryDocument<T extends {name:string;updated:number}>(document:T,requestedName:string,now=Date.now()):T|null{
 const cleaned=requestedName.trim().replace(/[\\/\x00-\x1f]/g,'_');
 if(!cleaned)return null;
 const stem=cleaned.replace(/\.pdf$/i,'').slice(0,176)||'bulletin';
 return {...document,name:`${stem}.pdf`,updated:now};
}

export function duplicateLibraryDocument<T extends {id:string;name:string;bytes:string;created?:number;updated:number;marks:unknown[];versions?:unknown[];isTemplate?:boolean}>(document:T,id:string,now=Date.now()):T{
 const originalStem=document.name.replace(/\.pdf$/i,'');
 return {...document,id,name:`Copy of ${originalStem.slice(0,168)}.pdf`,created:now,updated:now,marks:structuredClone(document.marks),versions:undefined,isTemplate:false};
}

export function createLibraryPdf(pdfBase64:string,options:{id:string;name:string;now?:number}){
 const now=options.now??Date.now();
 return {id:options.id,name:options.name,bytes:pdfBase64,created:now,updated:now,marks:[]};
}

export function filterLibraryDocuments<T extends {name:string;isTemplate?:boolean}>(documents:readonly T[],query:string,scope:LibraryScope='all'):T[]{
 const needle=query.trim().toLocaleLowerCase();
 return documents.filter(document=>(scope==='all'||document.isTemplate===true)&&(!needle||document.name.toLocaleLowerCase().includes(needle)));
}

export function sortLibraryDocuments<T extends {name:string;created?:number;updated:number}>(documents:readonly T[],sort:LibrarySort):T[]{
 return [...documents].sort((left,right)=>{
  if(sort==='name')return left.name.localeCompare(right.name,undefined,{sensitivity:'base'});
  const leftTime=sort==='created'?(left.created??left.updated):left.updated;
  const rightTime=sort==='created'?(right.created??right.updated):right.updated;
  return rightTime-leftTime||left.name.localeCompare(right.name,undefined,{sensitivity:'base'});
 });
}
