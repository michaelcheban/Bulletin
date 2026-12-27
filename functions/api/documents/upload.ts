export const MAX_DOCUMENT_BYTES=209715200;

export class UploadBodyError extends Error {
 constructor(message:string,readonly status:400|413){super(message);this.name='UploadBodyError'}
}

export function boundedUploadBody(body:ReadableStream<Uint8Array>,expectedBytes:number,maxBytes=MAX_DOCUMENT_BYTES){
 let actualBytes=0;
 let validationError:UploadBodyError|undefined;
 const stream=body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
  transform(chunk,controller){
   actualBytes+=chunk.byteLength;
   if(actualBytes>maxBytes){validationError=new UploadBodyError('File exceeds the 200 MB upload limit',413);throw validationError}
   if(actualBytes>expectedBytes){validationError=new UploadBodyError('File size does not match Content-Length',400);throw validationError}
   controller.enqueue(chunk);
  },
  flush(){if(actualBytes!==expectedBytes){validationError=new UploadBodyError('File size does not match Content-Length',400);throw validationError}}
 }));
 return {stream,getActualBytes:()=>actualBytes,getValidationError:()=>validationError};
}
