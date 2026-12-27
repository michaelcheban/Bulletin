import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import * as pdfjs from 'pdfjs-dist';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import PdfTextSelectionLayer,{type PdfTextSelectionLayerData} from '../src/PdfTextSelectionLayer';

let root:Root|undefined;
let host:HTMLDivElement;

beforeEach(()=>{
 (globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;
 host=document.createElement('div');document.body.appendChild(host);
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({measureText:(text:string)=>({width:text.length*8}),font:''} as CanvasRenderingContext2D);
});

afterEach(async()=>{
 if(root)await act(async()=>root?.unmount());
 root=undefined;host.remove();vi.restoreAllMocks();
});

describe('PDF.js text selection layer',()=>{
 it('renders source PDF text into a native selectable text layer and clears it on unmount',async()=>{
  const data:PdfTextSelectionLayerData={
   pdfjs:pdfjs as unknown as PdfTextSelectionLayerData['pdfjs'],
   textContent:{
    items:[{str:'Selectable source text',dir:'ltr',width:120,height:12,transform:[12,0,0,12,20,760],fontName:'font-1',hasEOL:true}],
    styles:{'font-1':{fontFamily:'sans-serif',ascent:.8,descent:-.2,vertical:false}}
   },
   viewport:{scale:.75,rawDims:{pageWidth:612,pageHeight:792,pageX:0,pageY:0}} as any,
   key:'fixture:1:.75:0'
  };
  root=createRoot(host);
  await act(async()=>{root?.render(createElement(PdfTextSelectionLayer,{data}));await new Promise(resolve=>setTimeout(resolve,0))});
  const layer=host.querySelector<HTMLElement>('.pdf-text-layer');
  expect(layer?.getAttribute('aria-label')).toBe('Selectable PDF text');
  expect(layer?.textContent).toContain('Selectable source text');
  expect(layer?.querySelector('span')?.getAttribute('role')).toBe('presentation');
  expect(layer?.style.getPropertyValue('--total-scale-factor')).toBe('0.75');
  await act(async()=>root?.unmount());root=undefined;
  expect(host.querySelector('.pdf-text-layer')).toBeNull();
 });
});
