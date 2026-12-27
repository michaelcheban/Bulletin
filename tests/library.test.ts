import {describe,expect,it} from 'vitest';
import {filterLibraryDocuments} from '../src/library';

const documents=[
 {id:'1',name:'Sunday Bulletin.pdf'},
 {id:'2',name:'Christmas Bulletin.pdf',isTemplate:true},
 {id:'3',name:'Midweek Notes.pdf'}
];

describe('local library search and filters',()=>{
 it('searches document names without case or surrounding-space sensitivity',()=>expect(filterLibraryDocuments(documents,'  BULLETIN ').map(doc=>doc.id)).toEqual(['1','2']));
 it('limits results to saved templates when requested',()=>expect(filterLibraryDocuments(documents,'bulletin','templates').map(doc=>doc.id)).toEqual(['2']));
 it('returns no documents for a query with no matches',()=>expect(filterLibraryDocuments(documents,'unknown')).toEqual([]));
});
