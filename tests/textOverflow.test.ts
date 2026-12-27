import {describe,expect,it} from 'vitest';
import {inspectTextOverflow,overlayMeasurementFont} from '../src/textOverflow';

describe('fixed text overlay overflow estimates',()=>{
 const measure=(value:string)=>value.length*10;
 it('accepts text that fits on one line and in its available height',()=>{
  expect(inspectTextOverflow('hello',60,12,24,measure)).toMatchObject({lines:1,horizontal:false,vertical:false,overflow:false});
 });
 it('detects line wrapping that exceeds the covered source height',()=>{
  expect(inspectTextOverflow('one two',50,12,12,measure)).toMatchObject({lines:2,vertical:true,overflow:true});
 });
 it('detects an unbreakable word wider than its overlay',()=>{
  expect(inspectTextOverflow('extraordinary',50,12,30,measure)).toMatchObject({horizontal:true,overflow:true});
 });
 it('preserves explicit line breaks in the height estimate',()=>{
  expect(inspectTextOverflow('one\ntwo',100,12,12,measure)).toMatchObject({lines:2,vertical:true});
 });
});

describe('overlay font descriptors for overflow measurement',()=>{
 it('uses each selected custom font family and the overlay style',()=>{
  expect(overlayMeasurementFont({size:18,bold:true,italic:true,customFamily:'Bulletin-custom-1'})).toBe('italic 700 18px "Bulletin-custom-1", serif');
 });
 it('keeps EB Garamond as the default family',()=>{
  expect(overlayMeasurementFont({size:16})).toBe('400 16px "EB Garamond", serif');
 });
});
