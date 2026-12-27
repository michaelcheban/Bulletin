import {describe,it,expect} from 'vitest';
import {estimateStoredDocumentBytes,formatStorageSize} from '../src/storageEstimate';

describe('local document storage estimate',()=>{
 it('includes the approximate PDF payload and serialized marks, images, versions, and metadata',()=>{
  const plain=estimateStoredDocumentBytes([{bytes:'A'.repeat(400),name:'Bulletin.pdf'}]);
  const populated=estimateStoredDocumentBytes([{bytes:'A'.repeat(400),name:'Bulletin.pdf',marks:[{text:'Hello',imageData:'A'.repeat(120)}],versions:[{savedAt:1,marks:[{text:'Prior'}]}],isTemplate:true}]);
  expect(plain).toBeGreaterThanOrEqual(300);
  expect(populated).toBeGreaterThan(plain+120);
 });

 it('formats byte counts in readable units',()=>{
  expect(formatStorageSize(900)).toBe('900 B');
  expect(formatStorageSize(1536)).toBe('1.5 KB');
  expect(formatStorageSize(3*1024*1024)).toBe('3.0 MB');
  expect(formatStorageSize(Number.NaN)).toBe('Unavailable');
 });
});
