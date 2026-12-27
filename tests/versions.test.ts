import {describe,it,expect} from 'vitest';
import {saveVersion,versionToRestore} from '../src/versions';
import type {Mark} from '../src/nativeFormat';

const mark:Mark={id:'a',page:1,x:10,y:20,text:'Sunday',size:16,color:'#111111',cover:true,width:120};
describe('local document versions',()=>{
 it('stores an independent snapshot and restores it',()=>{
  const versions=saveVersion([], [mark],100,'v1');mark.text='changed';
  expect(versionToRestore(versions,0)?.[0].text).toBe('Sunday');
  expect(versions[0].savedAt).toBe(100);
 });
 it('keeps the newest ten versions',()=>{
  const previous=Array.from({length:10},(_,i)=>({id:`v${i}`,savedAt:i,marks:[]}));
  const result=saveVersion(previous,[],20,'new');
  expect(result).toHaveLength(10);expect(result[0].id).toBe('new');expect(result.at(-1)?.id).toBe('v8');
 });
 it('returns null for a missing recovery point',()=>expect(versionToRestore([],0)).toBeNull());
});
