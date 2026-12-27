export type StoredDocumentEstimateInput={
  bytes:string;
  name?:string;
  marks?:unknown;
  versions?:unknown;
  isTemplate?:boolean;
};

const encoder=new TextEncoder();

export function estimateStoredDocumentBytes(documents:StoredDocumentEstimateInput[]):number {
  return documents.reduce((total,document)=>{
    const encodedState=JSON.stringify({name:document.name,marks:document.marks??[],versions:document.versions??[],isTemplate:document.isTemplate??false});
    return total+Math.ceil(document.bytes.length*3/4)+encoder.encode(encodedState).byteLength;
  },0);
}

export function formatStorageSize(bytes:number):string {
  if(!Number.isFinite(bytes)||bytes<0)return 'Unavailable';
  if(bytes<1024)return `${Math.round(bytes)} B`;
  if(bytes<1024*1024)return `${(bytes/1024).toFixed(1)} KB`;
  if(bytes<1024*1024*1024)return `${(bytes/(1024*1024)).toFixed(1)} MB`;
  return `${(bytes/(1024*1024*1024)).toFixed(1)} GB`;
}
