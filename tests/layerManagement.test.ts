import {describe,expect,it} from 'vitest';
import {groupLayers,layerSelection,ungroupLayers} from '../src/layerManagement';
import type {Mark} from '../src/nativeFormat';

const mark=(id:string,page=1,groupId?:string):Mark=>({id,page,x:10,y:20,text:id,size:12,color:'#000000',cover:false,width:80,groupId});

describe('overlay layer groups',()=>{
 it('groups selected objects on one page and selects the complete group from any member',()=>{
  const source=[mark('a'),mark('b'),mark('c',2)],grouped=groupLayers(source,['a','b'],'group-1');
  expect(grouped.map(m=>[m.id,m.groupId])).toEqual([['a','group-1'],['b','group-1'],['c',undefined]]);
  expect(layerSelection(grouped,'b')).toEqual(['a','b']);
  expect(layerSelection(grouped,'c')).toEqual(['c']);
 });
 it('ungroups every selected group member and leaves unrelated layers intact',()=>{
  const grouped=[mark('a',1,'group-1'),mark('b',1,'group-1'),mark('c',1,'group-2')],result=ungroupLayers(grouped,['a']);
  expect(result.map(m=>[m.id,m.groupId])).toEqual([['a',undefined],['b',undefined],['c','group-2']]);
 });
 it('rejects groups spanning pages and leaves ungrouped selections unchanged',()=>{
  const source=[mark('a'),mark('b',2)];
  expect(groupLayers(source,['a','b'],'group-1')).toBe(source);
  expect(ungroupLayers(source,['a'])).toBe(source);
 });
});
