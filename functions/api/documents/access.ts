import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

let jwks:ReturnType<typeof createRemoteJWKSet>|undefined;

export async function verifyAccessIdentity(token:string,teamDomain:string,audience:string,keyResolver?:JWTVerifyGetKey){
 const team=teamDomain.replace(/^https?:\/\//,'').replace(/\/$/,'');
 const getKey=keyResolver??(jwks??=createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`)));
 const {payload}=await jwtVerify(token,getKey,{issuer:`https://${team}`,audience});
 if(typeof payload.sub!=='string'||!payload.sub)throw new Error('Invalid identity');
 return payload.sub;
}
