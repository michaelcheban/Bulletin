import {describe,expect,it} from 'vitest';
import {moveBox,resizeBox} from '../src/geometry';

describe('fixed layout overlay geometry',()=>{
 const box={x:100,y:80,width:220};
 it('moves only the target box while clamping at page origin',()=>{
  expect(moveBox(box,12,-100)).toEqual({x:112,y:0,width:220});
  expect(box).toEqual({x:100,y:80,width:220});
 });
 it('resizes width without changing page coordinates',()=>expect(resizeBox(box,35)).toEqual({x:100,y:80,width:255}));
 it('keeps resizing within usable width limits',()=>{
  expect(resizeBox(box,-500)).toEqual({x:100,y:80,width:40});
  expect(resizeBox(box,200000)).toEqual({x:100,y:80,width:100000});
 });
});
