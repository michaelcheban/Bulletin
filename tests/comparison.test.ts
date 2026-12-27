import {describe,expect,it} from 'vitest';
import {comparisonOverlays} from '../src/comparison';

describe('original and edited comparison',()=>{
 it('shows overlays in edited mode',()=>expect(comparisonOverlays([{id:'a'},{id:'b'}],false)).toEqual([{id:'a'},{id:'b'}]));
 it('hides overlays while showing original PDF pixels',()=>expect(comparisonOverlays([{id:'a'}],true)).toEqual([]));
});
