import {describe,expect,it} from 'vitest';
import {filterLibraryDocuments,sortLibraryDocuments} from '../src/library';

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
