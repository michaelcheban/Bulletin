import {describe,expect,it} from 'vitest';
import {createLibraryPdf,duplicateLibraryDocument,filterLibraryDocuments,renameLibraryDocument,sortLibraryDocuments} from '../src/library';

const documents=[
 {id:'1',name:'Sunday Bulletin.pdf'},
 {id:'2',name:'Christmas Bulletin.pdf',isTemplate:true},
 {id:'3',name:'Midweek Notes.pdf'}
];
const sortable=[
 {id:'z',name:'Zulu.pdf',created:1,updated:10},
 {id:'a',name:'Alpha.pdf',created:3,updated:2},
 {id:'m',name:'Middle.pdf',updated:5}
];

describe('local library search and filters',()=>{
 it('searches document names without case or surrounding-space sensitivity',()=>expect(filterLibraryDocuments(documents,'  BULLETIN ').map(doc=>doc.id)).toEqual(['1','2']));
 it('limits results to saved templates when requested',()=>expect(filterLibraryDocuments(documents,'bulletin','templates').map(doc=>doc.id)).toEqual(['2']));
 it('returns no documents for a query with no matches',()=>expect(filterLibraryDocuments(documents,'unknown')).toEqual([]));
 it('sorts names alphabetically without mutating the saved document order',()=>{
  expect(sortLibraryDocuments(sortable,'name').map(doc=>doc.id)).toEqual(['a','m','z']);
  expect(sortable.map(doc=>doc.id)).toEqual(['z','a','m']);
 });
 it('sorts creation date newest first and uses modified time for older records without a creation date',()=>expect(sortLibraryDocuments(sortable,'created').map(doc=>doc.id)).toEqual(['m','a','z']));
 it('sorts modification date newest first',()=>expect(sortLibraryDocuments(sortable,'modified').map(doc=>doc.id)).toEqual(['z','m','a']));
});

describe('print-ready library records',()=>{
 it('keeps a separate PDF with fresh timestamps and no editable overlays',()=>{
  const saved=createLibraryPdf('cHJpbnQ=',{id:'print',name:'Sunday-booklet.pdf',now:42});
  expect(saved).toEqual({id:'print',name:'Sunday-booklet.pdf',bytes:'cHJpbnQ=',created:42,updated:42,marks:[]});
 });
});

describe('local document management',()=>{
 it('renames a record safely, preserves its bytes, and updates its modification time',()=>{
  const source={id:'doc',name:'Sunday.pdf',bytes:'cGRm',updated:1,marks:[]};
  expect(renameLibraryDocument(source,'  New/Name  ',12)).toEqual({...source,name:'New_Name.pdf',updated:12});
  expect(renameLibraryDocument(source,'   ',12)).toBeNull();
 });
 it('duplicates the document payload into a new, independently mutable non-template record',()=>{
  const source={id:'doc',name:'Sunday.pdf',bytes:'cGRm',created:1,updated:2,marks:[{id:'a',text:'source'}],isTemplate:true,versions:[{savedAt:1}]};
  const copy=duplicateLibraryDocument(source,'copy',42);
  expect(copy).toEqual({id:'copy',name:'Copy of Sunday.pdf',bytes:'cGRm',created:42,updated:42,marks:[{id:'a',text:'source'}],isTemplate:false,versions:undefined});
  copy.marks[0].text='copy';
  expect(source.marks[0].text).toBe('source');
 });
});
