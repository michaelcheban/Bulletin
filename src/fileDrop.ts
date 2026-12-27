export function hasFileDrop(types:ArrayLike<string>):boolean{return Array.from(types).includes('Files')}

export interface FileDropEventLike{
 dataTransfer:{types:ArrayLike<string>;files:FileList};
 preventDefault:()=>void;
}

export function acceptFileDrop(event:FileDropEventLike,onFiles:(files:FileList)=>void):boolean{
 if(!hasFileDrop(event.dataTransfer.types))return false;
 event.preventDefault();
 onFiles(event.dataTransfer.files);
 return true;
}
