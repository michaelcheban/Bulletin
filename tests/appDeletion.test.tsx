import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {createBlankPdf} from '../src/blankDocument';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

let root:Root|undefined;
let host:HTMLDivElement;

beforeEach(()=>{
 (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;
 localStorage.clear();host=document.createElement('div');document.body.appendChild(host);
});

afterEach(async()=>{
 if(root)await act(async()=>root?.unmount());root=undefined;host.remove();localStorage.clear();vi.restoreAllMocks();
});

describe('document deletion confirmation',()=>{
 it('keeps the document when deletion is cancelled and removes it only after confirmation',async()=>{
  const bytes=await createBlankPdf('letter-landscape'),base64=btoa(String.fromCharCode(...bytes));
  localStorage.setItem('bulletin.documents.v1',JSON.stringify([{id:'delete-confirmation-test',name:'Test bulletin.pdf',bytes:base64,updated:Date.now(),marks:[]}]));
  const {default:App}=await import('../src/App');root=createRoot(host);
  await act(async()=>root?.render(createElement(App)));
  const library=Array.from(host.querySelectorAll('button')).find(button=>button.textContent?.trim()==='Library');
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,30));library?.click()});
  const remove=host.querySelector<HTMLButtonElement>('button[aria-label="Delete Test bulletin.pdf"]');
  expect(remove).toBeTruthy();
  const confirmation=vi.fn(()=>false);Object.defineProperty(window,'confirm',{configurable:true,value:confirmation});
  await act(async()=>remove?.click());
  expect(confirmation).toHaveBeenCalledWith(expect.stringContaining('Permanently delete'));
  expect(host.textContent).toContain('Test bulletin.pdf');
  confirmation.mockReturnValue(true);
  await act(async()=>remove?.click());
  expect(host.textContent).not.toContain('Test bulletin.pdf');
 });
});
