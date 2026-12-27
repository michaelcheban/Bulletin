import {describe,it,expect,vi} from 'vitest';
import {preparePrintSource} from '../src/printSource';
import type {Mark} from '../src/nativeFormat';

const mark:Mark={id:'overlay',page:1,x:10,y:20,text:'Updated service time',size:12,color:'#111111',cover:true,width:180};
describe('print source preparation',()=>{
 it('keeps unchanged source bytes when there are no overlays',async()=>{
  const source=new Uint8Array([1,2,3]),exportEdited=vi.fn();
  const result=await preparePrintSource(source,[],exportEdited);
  expect(result).toEqual({bytes:source,usedFallback:false});expect(exportEdited).not.toHaveBeenCalled();
 });
 it('includes saved overlays by invoking the modified PDF exporter',async()=>{
  const source=new Uint8Array([1,2,3]),edited=new Uint8Array([4,5,6]),exportEdited=vi.fn(async()=>({bytes:edited,usedFallback:true}));
  expect(await preparePrintSource(source,[mark],exportEdited)).toEqual({bytes:edited,usedFallback:true});
  expect(exportEdited).toHaveBeenCalledWith(source,[mark]);
 });
});
