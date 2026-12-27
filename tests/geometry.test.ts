import {describe,expect,it} from 'vitest';
import {alignGroupToPage,moveBox,moveGroup,resizeBox,snapGroupDelta} from '../src/geometry';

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
 it('keeps selected objects together when clamped to the page origin',()=>{
  expect(moveGroup([{id:'a',x:2,y:3},{id:'b',x:12,y:13}],['a','b'],-10,-10)).toEqual([{id:'a',x:0,y:0},{id:'b',x:10,y:10}]);
 });
 it('snaps a moving group edge to a nearby object and reports guide coordinates',()=>{
  const items=[{id:'moving',x:10,y:10,width:20,height:10},{id:'peer',x:50,y:100,width:20,height:10}];
  expect(snapGroupDelta(items,['moving'],34,0)).toEqual({dx:30,dy:0,vertical:50});
  expect(snapGroupDelta(items,['moving'],3,0)).toEqual({dx:3,dy:0});
 });
 it('aligns the selected group center to the page without moving other objects',()=>{
  const items=[{id:'a',x:10,y:20,width:10,height:10},{id:'b',x:40,y:60,width:10,height:10},{id:'other',x:80,y:80,width:10,height:10}];
  expect(alignGroupToPage(items,['a','b'],'horizontal',100)).toEqual([{...items[0],x:30},{...items[1],x:60},items[2]]);
 });
 it('keeps resizing within usable width limits',()=>{
  expect(resizeBox(box,-500)).toEqual({x:100,y:80,width:40});
  expect(resizeBox(box,200000)).toEqual({x:100,y:80,width:100000});
 });
});
