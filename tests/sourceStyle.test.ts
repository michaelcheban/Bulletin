import {describe,expect,it} from 'vitest';
import {inferSourceStyle} from '../src/sourceStyle';

describe('PDF source font style inference',()=>{
 it('uses PDF.js numeric weight and italic metadata',()=>expect(inferSourceStyle({fontWeight:700,italic:true})).toEqual({bold:true,italic:true}));
 it('recognizes common font-name style suffixes',()=>expect(inferSourceStyle({name:'EBGaramond-SemiBoldItalic'})).toEqual({bold:true,italic:true}));
 it('leaves a regular font unstyled',()=>expect(inferSourceStyle({name:'EBGaramond-Regular',fontWeight:400,italic:false})).toEqual({bold:false,italic:false}));
});
