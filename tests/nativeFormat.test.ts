import {describe,expect,it} from 'vitest';
import {parseBulletin,serializeBulletin} from '../src/nativeFormat';
describe('native Bulletin package',()=>{
 const document={name:'Weekly.pdf',bytes:btoa('%PDF-1.7 test'),updated:123,marks:[{id:'block-1',page:2,x:100,y:150,text:'Changed text',size:14,color:'#112233',cover:true,width:240}]};
 it('round-trips the source and fixed coordinates',()=>{expect(parseBulletin(serializeBulletin(document))).toEqual({format:'bulletin',version:1,...document})});
 it('rejects a different package format',()=>{expect(()=>parseBulletin(JSON.stringify({format:'other'}))).toThrow()});
 it('rejects invalid overlay coordinates',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'YWJj',marks:[{...document.marks[0],x:'bad'}]});expect(()=>parseBulletin(raw)).toThrow()});
 it('rejects malformed base64',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'not!base64',marks:[]});expect(()=>parseBulletin(raw)).toThrow()});
 it('rejects an oversized project package before parsing',()=>expect(()=>parseBulletin(' '.repeat(400*1024*1024+1))).toThrow());
 it('rejects out-of-range overlay dimensions',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'YWJj',marks:[{...document.marks[0],size:501}]});expect(()=>parseBulletin(raw)).toThrow()});
});
