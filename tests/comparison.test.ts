import {describe,expect,it} from 'vitest';
import {comparisonOverlays} from '../src/comparison';

describe('original and edited comparison',()=>{
 it('shows overlays in edited mode',()=>expect(comparisonOverlays([{id:'a'},{id:'b'}],false)).toEqual([{id:'a'},{id:'b'}]));
 it('hides overlays while showing original PDF pixels',()=>expect(comparisonOverlays([{id:'a'}],true)).toEqual([]));
 it('omits hidden overlays while preserving visible layer order',()=>expect(comparisonOverlays([{id:'front'},{id:'hidden',hidden:true},{id:'back'}],false)).toEqual([{id:'front'},{id:'back'}]));
});
