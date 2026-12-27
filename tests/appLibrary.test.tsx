import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {createBlankPdf} from '../src/blankDocument';

let root:Root|undefined;
let host:HTMLDivElement;

beforeEach(()=>{
 (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;
 localStorage.clear();host=document.createElement('div');document.body.appendChild(host);
});

afterEach(async()=>{
 if(root)await act(async()=>root?.unmount());root=undefined;host.remove();localStorage.clear();vi.restoreAllMocks();
});

describe('Library sort controls',()=>{
 it('sorts seeded local documents by name, creation date, and modification date',async()=>{
  const bytes=await createBlankPdf('letter-landscape'),base64=btoa(String.fromCharCode(...bytes));
  localStorage.setItem('bulletin.documents.v1',JSON.stringify([
   {id:'z',name:'Zulu.pdf',bytes:base64,created:10,updated:100,marks:[]},
   {id:'a',name:'Alpha.pdf',bytes:base64,created:30,updated:20,marks:[]},
   {id:'m',name:'Middle.pdf',bytes:base64,created:20,updated:50,marks:[]}
  ]));
  Object.defineProperty(window,'confirm',{configurable:true,value:vi.fn(()=>true)});
  const {default:App}=await import('../src/App');root=createRoot(host);
  await act(async()=>{root?.render(createElement(App));await new Promise(resolve=>setTimeout(resolve,30))});
  const library=Array.from(host.querySelectorAll('button')).find(button=>/^Library/.test(button.textContent?.trim()??''));
  await act(async()=>library?.click());
  const order=()=>Array.from(host.querySelectorAll('.doc-meta b')).map(item=>item.textContent);
  const sort=host.querySelector('select[aria-label="Library sort"]') as HTMLSelectElement|null;
  expect(sort).toBeTruthy();
  expect(order()).toEqual(['Zulu.pdf','Middle.pdf','Alpha.pdf']);
  await act(async()=>{sort!.value='name';sort!.dispatchEvent(new Event('change',{bubbles:true}))});
  expect(order()).toEqual(['Alpha.pdf','Middle.pdf','Zulu.pdf']);
  await act(async()=>{sort!.value='created';sort!.dispatchEvent(new Event('change',{bubbles:true}))});
  expect(order()).toEqual(['Alpha.pdf','Middle.pdf','Zulu.pdf']);
  await act(async()=>{sort!.value='modified';sort!.dispatchEvent(new Event('change',{bubbles:true}))});
  expect(order()).toEqual(['Zulu.pdf','Middle.pdf','Alpha.pdf']);
  for(let remaining=3;remaining>0;remaining--){const remove=host.querySelector<HTMLButtonElement>('button[aria-label^="Delete "]');expect(remove).toBeTruthy();await act(async()=>remove?.click())}
 });
});
