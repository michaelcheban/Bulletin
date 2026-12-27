import {describe,expect,it} from 'vitest';
import {textWidthWithSpacing,wrapTextLines} from '../src/textLayout';

const measure=(value:string)=>Array.from(value).length*10;
describe('text layout',()=>{
 it('wraps text without crossing a line boundary and preserves explicit paragraphs',()=>{
  expect(wrapTextLines('one two three\nfour',70,measure)).toEqual([
   {text:'one two',paragraphLast:false},{text:'three',paragraphLast:true},{text:'four',paragraphLast:true},
  ]);
 });
 it('splits a word wider than the available fixed box',()=>{
  expect(wrapTextLines('abcdefgh',30,measure)).toEqual([{text:'abc',paragraphLast:false},{text:'def',paragraphLast:false},{text:'gh',paragraphLast:true}]);
 });
 it('counts spacing between Unicode characters rather than UTF-16 code units',()=>{
  expect(textWidthWithSpacing('A😀B',measure,2)).toBe(34);
 });
});
