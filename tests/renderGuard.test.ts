import {describe,expect,it} from 'vitest';
import {pdfOpenIsCurrent,renderIsCurrent} from '../src/renderGuard';

describe('PDF render lifecycle guard',()=>{
 const source={numPages:3};
 it('allows the latest live render for the active document',()=>expect(renderIsCurrent(false,4,4,source,source)).toBe(true));
 it('blocks a cancelled or superseded render',()=>{
  expect(renderIsCurrent(true,4,4,source,source)).toBe(false);
  expect(renderIsCurrent(false,4,5,source,source)).toBe(false);
 });
 it('blocks a render whose source document changed',()=>expect(renderIsCurrent(false,4,4,source,{numPages:3})).toBe(false));
});

describe('PDF open lifecycle guard',()=>{
 it('allows errors from the current document request to be reported',()=>expect(pdfOpenIsCurrent(4,4)).toBe(true));
 it('ignores errors from a request superseded by a newer document',()=>expect(pdfOpenIsCurrent(4,5)).toBe(false));
});
