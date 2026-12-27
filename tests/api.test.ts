import {describe,expect,it} from 'vitest';
import {onRequest} from '../functions/api/documents/[[path]]';

describe('private document API gate',()=>{
 it('returns unavailable when secure bindings are missing',async()=>{const request=new Request('https://bulletin.test/api/documents');const response=await onRequest({request,env:{ACCESS_TEAM_DOMAIN:'',ACCESS_AUD:'',DB:undefined,DOCUMENTS:undefined},params:{}} as any);expect(response.status).toBe(503)});
 it('rejects requests without a Cloudflare Access assertion',async()=>{const request=new Request('https://bulletin.test/api/documents');const response=await onRequest({request,env:{ACCESS_TEAM_DOMAIN:'team.example',ACCESS_AUD:'audience',DB:{},DOCUMENTS:{}},params:{}} as any);expect(response.status).toBe(401)});
});
