import {describe,expect,it} from 'vitest';
import {resolveShortcut} from '../src/shortcuts';

describe('keyboard shortcut resolution',()=>{
 it.each([
  [{key:'o',ctrlKey:true},'open'],[{key:'s',metaKey:true},'save'],[{key:'p',ctrlKey:true},'print'],
  [{key:'z',ctrlKey:true},'undo'],[{key:'z',ctrlKey:true,shiftKey:true},'redo'],[{key:'y',metaKey:true},'redo'],
  [{key:'c',ctrlKey:true},'copy'],[{key:'v',ctrlKey:true},'paste'],[{key:'d',metaKey:true},'duplicate'],
  [{key:'f',ctrlKey:true},'find'],[{key:'Delete'},'delete'],[{key:'Escape'},'deselect'],[{key:'ArrowLeft'},'left']
 ] as const)('maps %o to %s',(input,action)=>expect(resolveShortcut(input)).toBe(action));
 it('does not intercept editing keys in a form field',()=>{
  expect(resolveShortcut({key:'z',ctrlKey:true,editable:true})).toBeNull();
  expect(resolveShortcut({key:'ArrowLeft',editable:true})).toBeNull();
 });
 it('still allows Ctrl/Cmd+O from a focused file control',()=>expect(resolveShortcut({key:'o',metaKey:true,editable:true})).toBe('open'));
});
