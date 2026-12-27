export type LibraryScope='all'|'templates';

export function filterLibraryDocuments<T extends {name:string;isTemplate?:boolean}>(documents:readonly T[],query:string,scope:LibraryScope='all'):T[]{
 const needle=query.trim().toLocaleLowerCase();
 return documents.filter(document=>(scope==='all'||document.isTemplate===true)&&(!needle||document.name.toLocaleLowerCase().includes(needle)));
}
