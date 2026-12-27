import {describe,expect,it,vi} from 'vitest';
import {withLoadedPdf} from '../src/pdfTasks';

describe('PDF loading task cleanup',()=>{
 it('destroys a loading task after consuming a document',async()=>{
  const destroy=vi.fn();
  await expect(withLoadedPdf({promise:Promise.resolve({numPages:4}),destroy},document=>document.numPages)).resolves.toBe(4);
  expect(destroy).toHaveBeenCalledOnce();
 });
 it('destroys a loading task when document loading rejects',async()=>{
  const destroy=vi.fn(),failure=new Error('invalid PDF');
  await expect(withLoadedPdf({promise:Promise.reject(failure),destroy},()=>0)).rejects.toBe(failure);
  expect(destroy).toHaveBeenCalledOnce();
 });
 it('destroys a loading task when document inspection rejects',async()=>{
  const destroy=vi.fn(),failure=new Error('inspection failed');
  await expect(withLoadedPdf({promise:Promise.resolve({numPages:1}),destroy},()=>{throw failure})).rejects.toBe(failure);
  expect(destroy).toHaveBeenCalledOnce();
 });
 it('does not turn successful PDF inspection into failure when cleanup rejects',async()=>{
  const destroy=vi.fn().mockRejectedValue(new Error('cleanup failed'));
  await expect(withLoadedPdf({promise:Promise.resolve({numPages:1}),destroy},document=>document.numPages)).resolves.toBe(1);
 });
});
