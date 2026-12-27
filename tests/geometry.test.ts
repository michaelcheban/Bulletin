import {describe,expect,it} from 'vitest';
import {moveBox,moveGroup,resizeBox} from '../src/geometry';

describe('fixed layout overlay geometry',()=>{
 const box={x:100,y:80,width:220};
 it('moves only the target box while clamping at page origin',()=>{
  expect(moveBox(box,12,-100)).toEqual({x:112,y:0,width:220});
  expect(box).toEqual({x:100,y:80,width:220});
 });
 it('resizes width without changing page coordinates',()=>expect(resizeBox(box,35)).toEqual({x:100,y:80,width:255}));
 it('moves selected objects together and leaves every other object unchanged',()=>{
  const items=[{id:'text',x:10,y:20,width:100},{id:'image',x:200,y:300,width:80},{id:'other',x:500,y:600,width:50}];
  expect(moveGroup(items,['text','image'],15,-5)).toEqual([{id:'text',x:25,y:15,width:100},{id:'image',x:215,y:295,width:80},items[2]]);
  expect(items[0]).toEqual({id:'text',x:10,y:20,width:100});
 });
 it('keeps resizing within usable width limits',()=>{
  expect(resizeBox(box,-500)).toEqual({x:100,y:80,width:40});
  expect(resizeBox(box,200000)).toEqual({x:100,y:80,width:100000});
 });
});
