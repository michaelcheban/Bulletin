import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

let root:Root|undefined;
let host:HTMLDivElement;

beforeEach(()=>{
  (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;
  localStorage.clear();
  host=document.createElement('div');document.body.appendChild(host);
  Object.defineProperty(document,'fonts',{configurable:true,value:{add:vi.fn(),delete:vi.fn()}});
  class TestFontFace{
    status='unloaded';
    constructor(readonly family:string,readonly source:BufferSource,readonly descriptors?:FontFaceDescriptors){}
    load(){this.status='loaded';return Promise.resolve(this as unknown as FontFace)}
  }
  Object.defineProperty(globalThis,'FontFace',{configurable:true,value:TestFontFace});
  Object.defineProperty(URL,'createObjectURL',{configurable:true,value:vi.fn(()=> 'blob:bulletin-test')});
  Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:vi.fn()});
});

afterEach(async()=>{
  if(root)await act(async()=>root?.unmount());
  root=undefined;host.remove();localStorage.clear();
  delete (globalThis as {FontFace?:unknown}).FontFace;
});

describe('custom font overlay UI',()=>{
 it('loads and previews a local TrueType file through the editor file input',async()=>{
  const {default:App}=await import('../src/App');root=createRoot(host);
  await act(async()=>root?.render(createElement(App)));
  const create=Array.from(host.querySelectorAll('button')).find(button=>button.textContent?.includes('Create blank document'));
  expect(create).toBeTruthy();
  await act(async()=>{create?.click();await new Promise(resolve=>setTimeout(resolve,30))});
  const addText=Array.from(host.querySelectorAll('button')).find(button=>button.getAttribute('aria-label')==='Add text overlay');
  expect(addText).toBeTruthy();
  await act(async()=>addText?.click());

  const fontInput=host.querySelector<HTMLInputElement>('input[aria-label="Choose a local TrueType or OpenType font"]');
  expect(fontInput).toBeTruthy();
  const bytes=readFileSync(resolve(process.cwd(),'src/assets/fonts/eb-garamond-latin-regular.ttf'));
  const file=new File([Uint8Array.from(bytes).buffer as ArrayBuffer],'Local EB Garamond.ttf',{type:'font/ttf'});
  Object.defineProperty(fontInput,'files',{configurable:true,value:[file]});
  await act(async()=>{fontInput?.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(resolve=>setTimeout(resolve,20))});

  expect(host.textContent).toContain('Local EB Garamond.ttf');
  expect(host.textContent).toContain('Loaded Local EB Garamond.ttf');
  expect(document.fonts.add).toHaveBeenCalled();
  const fontOverlay=host.querySelector<HTMLElement>('.mark span');
  expect(fontOverlay?.style.fontFamily).toContain('Bulletin-');
 });
});
