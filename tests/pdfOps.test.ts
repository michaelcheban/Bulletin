import { describe,expect,it } from 'vitest';
import { bookletPairs,exactSourceBytes,parsePageRange } from '../src/pdfOps';
describe('booklet imposition',()=>{
 it('pairs 4 pages in saddle-stitch order',()=>expect(bookletPairs(4)).toEqual([[3,0],[1,2]]));
 it('pairs 8 pages in saddle-stitch order',()=>expect(bookletPairs(8)).toEqual([[7,0],[1,6],[5,2],[3,4]]));
 it('pairs 12 pages in saddle-stitch order',()=>expect(bookletPairs(12)).toEqual([[11,0],[1,10],[9,2],[3,8],[7,4],[5,6]]));
 it('pads 6 pages with two blanks',()=>expect(bookletPairs(6)).toEqual([[-1,0],[1,-1],[5,2],[3,4]]));
 it('pads 9 pages with three blanks',()=>expect(bookletPairs(9)).toEqual([[-1,0],[1,-1],[-1,2],[3,8],[7,4],[5,6]]));
 it('pads 5 pages with three blanks',()=>expect(bookletPairs(5)).toEqual([[-1,0],[1,-1],[-1,2],[3,4]]));
 it('pads zero pages to no sheets',()=>expect(bookletPairs(0)).toEqual([]));
 it('uses every real page exactly once for page counts from 1 to 40',()=>{for(let count=1;count<=40;count++){const real=bookletPairs(count).flat().filter(i=>i>=0).sort((a,b)=>a-b);expect(real).toEqual(Array.from({length:count},(_,i)=>i))}});
});
describe('page range',()=>{
 it('supports ranges and individual pages',()=>expect(parsePageRange('1-3, 6, 8-10',9)).toEqual([0,1,2,5,7,8]));
 it('ignores invalid and out of order ranges safely',()=>expect(parsePageRange('3-2, x, 99, 2-3',4)).toEqual([1,2]));
 it('selects every page when empty',()=>expect(parsePageRange('',3)).toEqual([0,1,2]));
});
it('keeps an exact copy of unedited source bytes',()=>{const original=new Uint8Array([37,80,68,70,45,49]);const copy=exactSourceBytes(original);expect(copy).toEqual(original);expect(copy.buffer).not.toBe(original.buffer)});
