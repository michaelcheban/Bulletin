import {describe,expect,it} from 'vitest';
import {hasFileDrop} from '../src/fileDrop';

describe('PDF drag and drop detection',()=>{
 it('recognizes file drags',()=>expect(hasFileDrop(['Files','text/plain'])).toBe(true));
 it('ignores text and link drags',()=>expect(hasFileDrop(['text/plain','text/uri-list'])).toBe(false));
});
