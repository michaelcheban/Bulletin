import {describe,expect,it} from 'vitest';
import {boundedUploadBody,UploadBodyError} from '../functions/api/documents/upload';

function chunks(...values:number[]){return new ReadableStream<Uint8Array>({start(controller){for(const value of values)controller.enqueue(new Uint8Array(value));controller.close()}})}

describe('bounded cloud document uploads',()=>{
 it('passes through chunks and counts the actual bytes',async()=>{const upload=boundedUploadBody(chunks(2,3),5,10);const output=await new Response(upload.stream).arrayBuffer();expect(output.byteLength).toBe(5);expect(upload.getActualBytes()).toBe(5)});
 it('stops a stream that exceeds the declared size before the storage sink can finish',async()=>{const upload=boundedUploadBody(chunks(3,3),5,10);await new Response(upload.stream).arrayBuffer().catch(()=>undefined);expect(upload.getValidationError()).toBeInstanceOf(UploadBodyError);expect(upload.getValidationError()?.status).toBe(400)});
 it('stops a stream that exceeds the hard upload limit',async()=>{const upload=boundedUploadBody(chunks(4,4),8,6);await new Response(upload.stream).arrayBuffer().catch(()=>undefined);expect(upload.getValidationError()).toBeInstanceOf(UploadBodyError);expect(upload.getValidationError()?.status).toBe(413)});
 it('rejects a stream that ends below its declared size',async()=>{const upload=boundedUploadBody(chunks(2),3,10);await new Response(upload.stream).arrayBuffer().catch(()=>undefined);expect(upload.getValidationError()).toBeInstanceOf(UploadBodyError);expect(upload.getValidationError()?.status).toBe(400)});
});
