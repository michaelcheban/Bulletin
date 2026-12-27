import {describe,it,expect} from 'vitest';
import {estimateEditSnapshotBytes,historySnapshotKey} from '../src/historyWeight';
import type {Mark} from '../src/nativeFormat';

const mark=(overrides:Partial<Mark>={}):Mark=>({id:'layer',page:1,x:0,y:0,text:'text',size:16,color:'#000000',cover:false,width:100,...overrides});

describe('editor history memory estimates',()=>{
 it('includes embedded image and custom font payloads in the snapshot weight',()=>{
  const base={bytes:'PDF'.repeat(100),marks:[mark()]},withImage={...base,marks:[mark({imageData:'A'.repeat(4000),imageMime:'image/png'})]},withFont={...base,marks:[mark({customFontData:'A'.repeat(8000),customFontName:'Local.ttf'})]};
  expect(estimateEditSnapshotBytes(withImage)).toBe(estimateEditSnapshotBytes(base)+8000);
  expect(estimateEditSnapshotBytes(withFont)).toBe(estimateEditSnapshotBytes(base)+16000);
 });
 it('assigns a stable key to each retained edit state',()=>{
  const first={bytes:'same PDF',marks:[mark()]},second={bytes:'same PDF',marks:[mark({text:'changed'})]};
  expect(historySnapshotKey(first)).toBe(historySnapshotKey(first));
  expect(historySnapshotKey(first)).not.toBe(historySnapshotKey(second));
 });
});
