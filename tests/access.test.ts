import {beforeAll,describe,expect,it} from 'vitest';
import {generateKeyPair,SignJWT,type JWTVerifyGetKey} from 'jose';
import {verifyAccessIdentity} from '../functions/api/documents/access';

const team='team.example',issuer=`https://${team}`,audience='bulletin-access-app';
let privateKey:CryptoKey,resolveKey:JWTVerifyGetKey;

beforeAll(async()=>{const keys=await generateKeyPair('RS256');privateKey=keys.privateKey;resolveKey=async()=>keys.publicKey});

async function token(options:{issuer?:string;audience?:string;subject?:string;expiresAt?:number}={}){
 const payload=options.subject===undefined?{}:{sub:options.subject};
 return new SignJWT(payload).setProtectedHeader({alg:'RS256'}).setIssuer(options.issuer??issuer).setAudience(options.audience??audience).setIssuedAt().setExpirationTime(options.expiresAt??Math.floor(Date.now()/1000)+120).sign(privateKey);
}

describe('Cloudflare Access identity verification',()=>{
 it('returns the subject for a valid signed assertion',async()=>{expect(await verifyAccessIdentity(await token({subject:'owner-identity'}),team,audience,resolveKey)).toBe('owner-identity')});
 it('rejects a missing subject',async()=>{await expect(verifyAccessIdentity(await token(),team,audience,resolveKey)).rejects.toThrow('Invalid identity')});
 it('rejects an assertion with the wrong issuer',async()=>{await expect(verifyAccessIdentity(await token({issuer:'https://other.example',subject:'owner'}),team,audience,resolveKey)).rejects.toThrow()});
 it('rejects an assertion with the wrong audience',async()=>{await expect(verifyAccessIdentity(await token({audience:'another-app',subject:'owner'}),team,audience,resolveKey)).rejects.toThrow()});
 it('rejects an expired assertion',async()=>{await expect(verifyAccessIdentity(await token({subject:'owner',expiresAt:Math.floor(Date.now()/1000)-5}),team,audience,resolveKey)).rejects.toThrow()});
 it('rejects an assertion signed by an unknown key',async()=>{const impostor=await generateKeyPair('RS256');const forged=await new SignJWT({sub:'owner'}).setProtectedHeader({alg:'RS256'}).setIssuer(issuer).setAudience(audience).setIssuedAt().setExpirationTime('2m').sign(impostor.privateKey);await expect(verifyAccessIdentity(forged,team,audience,resolveKey)).rejects.toThrow()});
});
