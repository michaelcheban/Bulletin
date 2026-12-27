import {describe,it,expect} from 'vitest';
import {cloneTemplate} from '../src/templates';
describe('local bulletin templates',()=>{
 it('creates an independent editable copy while preserving source bytes and marks',()=>{
  const marks=[{id:'m',page:1,x:10,y:20,text:'Sunday',size:12,color:'#000000',cover:false,width:140}];
  const copy=cloneTemplate({name:'Weekly.pdf',bytes:'YWJj',marks},'copy-id',123);
  expect(copy).toMatchObject({id:'copy-id',name:'Copy of Weekly.pdf',bytes:'YWJj',updated:123,isTemplate:false});
  expect(copy.marks).toEqual(marks);copy.marks[0].text='Changed';expect(marks[0].text).toBe('Sunday');
 });
});
