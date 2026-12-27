import {describe,expect,it} from 'vitest';
import {MAX_PACKAGE_CHARS,packageSizeAllowed,parseBulletin,serializeBulletin} from '../src/nativeFormat';
describe('native Bulletin package',()=>{
 const document={name:'Weekly.pdf',bytes:btoa('%PDF-1.7 test'),updated:123,marks:[{id:'block-1',page:2,x:100,y:150,text:'Changed text',size:14,color:'#112233',cover:true,width:240}]};
 it('round-trips the source and fixed coordinates',()=>{expect(parseBulletin(serializeBulletin(document))).toEqual({format:'bulletin',version:1,...document})});
 it('rejects a different package format',()=>{expect(()=>parseBulletin(JSON.stringify({format:'other'}))).toThrow()});
 it('rejects invalid overlay coordinates',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'YWJj',marks:[{...document.marks[0],x:'bad'}]});expect(()=>parseBulletin(raw)).toThrow()});
 it('rejects malformed base64',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'not!base64',marks:[]});expect(()=>parseBulletin(raw)).toThrow()});
 it('checks package size boundaries without allocating a huge test string',()=>{expect(packageSizeAllowed(MAX_PACKAGE_CHARS)).toBe(true);expect(packageSizeAllowed(MAX_PACKAGE_CHARS+1)).toBe(false);expect(packageSizeAllowed(-1)).toBe(false)});
 it('rejects out-of-range overlay dimensions',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'YWJj',marks:[{...document.marks[0],size:501}]});expect(()=>parseBulletin(raw)).toThrow()});
 it('rejects invalid text style flags',()=>{const raw=JSON.stringify({format:'bulletin',version:1,name:'x',bytes:'YWJj',marks:[{...document.marks[0],bold:'yes'}]});expect(()=>parseBulletin(raw)).toThrow()});
 it('round-trips image overlays and rejects unsupported or oversized image data',()=>{const image={...document.marks[0],text:'',imageData:'YWJj',imageMime:'image/png' as const,height:40};expect(parseBulletin(serializeBulletin({...document,marks:[image]})).marks[0]).toEqual(image);for(const bad of [{...image,imageMime:'image/svg+xml'},{...image,imageData:'***'},{...image,imageData:'a'.repeat(28*1024*1024+1)}])expect(()=>parseBulletin(JSON.stringify({...document,marks:[bad]}))).toThrow()});
 it('round-trips shape types and their explicit layer order',()=>{const rect={...document.marks[0],id:'rect',text:'',kind:'rect' as const,height:80},line={...document.marks[0],id:'line',text:'',kind:'line' as const,height:2};const result=parseBulletin(serializeBulletin({...document,marks:[line,rect]}));expect(result.marks.map(mark=>[mark.id,mark.kind])).toEqual([['line','line'],['rect','rect']]);expect(()=>parseBulletin(JSON.stringify({...document,marks:[{...rect,kind:'ellipse'}]}))).toThrow()});
});
