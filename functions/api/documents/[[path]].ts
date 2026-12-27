/// <reference types="@cloudflare/workers-types" />
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { boundedUploadBody, MAX_DOCUMENT_BYTES, UploadBodyError } from './upload';
interface Env { DB: D1Database; DOCUMENTS: R2Bucket; ACCESS_TEAM_DOMAIN: string; ACCESS_AUD: string }
let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const safeName=(s:string)=>s.replace(/[\\/"\x00-\x1f]/g,'_').slice(0,180)||'bulletin.pdf';

export const onRequest: PagesFunction<Env> = async ({request,env,params})=>{
 if(!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_AUD||!env.DB||!env.DOCUMENTS)return json({error:'Cloud storage is not configured'},503);
 const token=request.headers.get('cf-access-jwt-assertion');if(!token)return json({error:'Authentication required'},401);
 const team=env.ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//,'').replace(/\/$/,'');let owner:string;
 try{jwks??=createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`));const {payload}=await jwtVerify(token,jwks,{issuer:`https://${team}`,audience:env.ACCESS_AUD});if(typeof payload.sub!=='string'||!payload.sub)return json({error:'Invalid identity'},401);owner=payload.sub}catch{return json({error:'Authentication failed'},401)}
 try{
  const id=Array.isArray(params.path)?params.path.join('/'):String(params.path||'');
  if(request.method==='GET'&&!id){const rows=await env.DB.prepare('SELECT id,name,size_bytes,created_at,updated_at FROM documents WHERE owner=? ORDER BY updated_at DESC').bind(owner).all();return json({documents:rows.results});}
  if(request.method==='POST'&&!id){const name=safeName(request.headers.get('x-bulletin-name')||'bulletin.pdf'),length=request.headers.get('content-length');if(!request.body||!length||!/^[0-9]+$/.test(length))return json({error:'File must have a known size under 200 MB'},413);const size=Number(length);if(!Number.isSafeInteger(size)||size<1||size>MAX_DOCUMENT_BYTES)return json({error:'File must be a known-size PDF under 200 MB'},413);if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/pdf')return json({error:'Only application/pdf uploads are accepted'},415);const key=`${owner}/${crypto.randomUUID()}`,docId=crypto.randomUUID(),upload=boundedUploadBody(request.body,size);try{await env.DOCUMENTS.put(key,upload.stream,{httpMetadata:{contentType:'application/pdf'}})}catch(error){try{await env.DOCUMENTS.delete(key)}catch{}const validationError=upload.getValidationError();if(validationError)return json({error:validationError.message},validationError.status);throw error}try{await env.DB.prepare('INSERT INTO documents(id,owner,name,object_key,size_bytes) VALUES(?,?,?,?,?)').bind(docId,owner,name,key,size).run()}catch(error){await env.DOCUMENTS.delete(key);throw error}return json({id:docId,name,size_bytes:size},201);}
  if(!id||id.includes('..')||id.includes('\\'))return json({error:'Not found'},404);
  const row=await env.DB.prepare('SELECT id,name,object_key,size_bytes FROM documents WHERE id=? AND owner=?').bind(id,owner).first<{id:string;name:string;object_key:string;size_bytes:number}>();if(!row)return json({error:'Not found'},404);
  if(request.method==='GET'){const obj=await env.DOCUMENTS.get(row.object_key);if(!obj)return json({error:'File not found'},404);return new Response(obj.body,{headers:{'content-type':'application/pdf','content-length':String(obj.size),'content-disposition':`attachment; filename="${safeName(row.name)}"`,'cache-control':'private, no-store','x-content-type-options':'nosniff'}})}
  if(request.method==='DELETE'){await env.DB.prepare('DELETE FROM documents WHERE id=? AND owner=?').bind(id,owner).run();try{await env.DOCUMENTS.delete(row.object_key)}catch(error){console.error('Private object cleanup deferred after metadata deletion',error)}return new Response(null,{status:204,headers:{'cache-control':'no-store'}})}
  return json({error:'Method not allowed'},405);
 }catch(error){console.error('Document API storage operation failed',error);return json({error:'Storage request failed'},500)}
};
