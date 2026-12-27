export interface PdfLoadingTaskLike<T>{
 promise:PromiseLike<T>;
 destroy?:()=>unknown;
}

export async function withLoadedPdf<T,R>(task:PdfLoadingTaskLike<T>,use:(document:T)=>R|PromiseLike<R>):Promise<R>{
 try{return await use(await task.promise)}
 finally{try{await task.destroy?.()}catch{}}
}
