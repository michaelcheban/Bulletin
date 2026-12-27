import {describe,expect,it,vi} from 'vitest';
import {acceptFileDrop,hasFileDrop,type FileDropEventLike} from '../src/fileDrop';

describe('PDF drag and drop detection',()=>{
 it('recognizes file drags',()=>expect(hasFileDrop(['Files','text/plain'])).toBe(true));
 it('ignores text and link drags',()=>expect(hasFileDrop(['text/plain','text/uri-list'])).toBe(false));
 it('prevents default and forwards the dropped file list',()=>{
  const transfer=new DataTransfer(),file=new File(['synthetic PDF bytes'],'synthetic.pdf',{type:'application/pdf'}),onFiles=vi.fn();transfer.items.add(file);
  const preventDefault=vi.fn(),event={dataTransfer:{types:['Files'],files:transfer.files},preventDefault} as unknown as FileDropEventLike;
  expect(acceptFileDrop(event,onFiles)).toBe(true);
  expect(preventDefault).toHaveBeenCalledOnce();
  expect(onFiles).toHaveBeenCalledWith(transfer.files);
 });
 it('does not intercept a text-only drop',()=>{
  const transfer=new DataTransfer(),onFiles=vi.fn();transfer.setData('text/plain','example');
  const preventDefault=vi.fn(),event={dataTransfer:{types:['text/plain'],files:transfer.files},preventDefault} as unknown as FileDropEventLike;
  expect(acceptFileDrop(event,onFiles)).toBe(false);
  expect(preventDefault).not.toHaveBeenCalled();
  expect(onFiles).not.toHaveBeenCalled();
 });
});
