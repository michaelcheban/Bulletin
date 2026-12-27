import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import axe from 'axe-core';
import {afterEach,beforeEach,describe,expect,it} from 'vitest';

let root:Root|undefined;
let host:HTMLDivElement;

function textForIds(element:HTMLElement,ids:string|null){
 return (ids??'').split(/\s+/).filter(Boolean).map(id=>element.ownerDocument.getElementById(id)?.textContent??'').join(' ').trim();
}

function accessibleName(element:HTMLElement){
 const labelledBy=textForIds(element,element.getAttribute('aria-labelledby'));
 if(labelledBy)return labelledBy;
 const ariaLabel=element.getAttribute('aria-label')?.trim();
 if(ariaLabel)return ariaLabel;
 const labels=(element as HTMLInputElement).labels;
 if(labels?.length)return Array.from(labels).map(label=>label.textContent?.trim()??'').join(' ').trim();
 const ownText=element.textContent?.replace(/\s+/g,' ').trim();
 if(ownText)return ownText;
 return element.getAttribute('title')?.trim()||'';
}

function unnamedControls(){
 return Array.from(host.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href]'))
  .filter(element=>!element.hidden&&!element.closest('[hidden]')&&element.getAttribute('type')!=='hidden')
  .filter(element=>!accessibleName(element))
  .map(element=>`${element.tagName.toLowerCase()}${element.getAttribute('type')?`[type=${element.getAttribute('type')}]`:''}`);
}

async function expectAxeClear(view:string){
 const results=await axe.run(host);
 const violations=results.violations.map(violation=>({id:violation.id,impact:violation.impact,help:violation.help,nodes:violation.nodes.map(node=>node.target)}));
 expect(violations,`${view} axe accessibility violations`).toEqual([]);
}

beforeEach(()=>{
 (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;
 localStorage.clear();host=document.createElement('div');document.body.appendChild(host);
});

afterEach(async()=>{
 if(root)await act(async()=>root?.unmount());root=undefined;host.remove();localStorage.clear();
});

describe('application accessibility structure',()=>{
 it('keeps an accessible main landmark and names interactive controls on every empty workspace view',async()=>{
  const {default:App}=await import('../src/App');root=createRoot(host);
  await act(async()=>root?.render(createElement(App)));
  expect(host.querySelector('a[href="#main-content"]')?.textContent).toContain('Skip to main content');
  expect(host.querySelector('main#main-content')?.getAttribute('tabindex')).toBe('-1');
  expect(unnamedControls()).toEqual([]);
  await expectAxeClear('Home');

  for(const view of ['Settings','Editor','Print Center','Library','PDF Viewer']){
   const button=Array.from(host.querySelectorAll('button')).find(candidate=>candidate.textContent?.trim()===view);
   expect(button,`navigation control for ${view}`).toBeTruthy();
   await act(async()=>button?.click());
   expect(unnamedControls(),`${view} controls`).toEqual([]);
   await expectAxeClear(view);
  }

  const home=Array.from(host.querySelectorAll('button')).find(candidate=>candidate.textContent?.trim()==='Home');
  await act(async()=>home?.click());
  const createBlank=Array.from(host.querySelectorAll('button')).find(candidate=>candidate.textContent?.includes('Create blank document'));
  await act(async()=>{createBlank?.click();await new Promise(resolve=>setTimeout(resolve,80))});
  expect(unnamedControls(),'populated editor controls').toEqual([]);
  await expectAxeClear('populated Editor');
  for(const view of ['Library','PDF Viewer','Editor','Print Center']){
   const button=Array.from(host.querySelectorAll('button')).find(candidate=>candidate.textContent?.trim()===view);
   await act(async()=>button?.click());
   expect(unnamedControls(),`populated ${view} controls`).toEqual([]);
   await expectAxeClear(`populated ${view}`);
  }
 });
});
