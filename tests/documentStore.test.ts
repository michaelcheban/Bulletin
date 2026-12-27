import 'fake-indexeddb/auto';
import {afterEach,describe,expect,it} from 'vitest';
import {createDocumentStore} from '../src/documentStore';

const factory=indexedDB;
const stores:Array<ReturnType<typeof createDocumentStore<{id:string;name:string;bytes:string}>>>=[];
let counter=0;
afterEach(async()=>{for(const store of stores.splice(0))await store.close()});

describe('local IndexedDB document store',()=>{
 it('saves and reloads full records',async()=>{
  const store=createDocumentStore<{id:string;name:string;bytes:string}>(factory,`bulletin-test-${++counter}`);stores.push(store);
  const docs=[{id:'one',name:'Weekly.pdf',bytes:'large-pdf-payload'}];
  await store.saveAll(docs);
  expect(await store.loadAll()).toEqual(docs);
 });
 it('replaces the prior library atomically',async()=>{
  const store=createDocumentStore<{id:string;name:string;bytes:string}>(factory,`bulletin-test-${++counter}`);stores.push(store);
  await store.saveAll([{id:'old',name:'Old.pdf',bytes:'a'}]);
  await store.saveAll([{id:'new',name:'New.pdf',bytes:'b'}]);
  expect(await store.loadAll()).toEqual([{id:'new',name:'New.pdf',bytes:'b'}]);
 });
 it('updates one document without replacing other library records',async()=>{
  const store=createDocumentStore<{id:string;name:string;bytes:string}>(factory,`bulletin-test-${++counter}`);stores.push(store);
  await store.saveAll([{id:'one',name:'One.pdf',bytes:'source'},{id:'two',name:'Two.pdf',bytes:'other'}]);
  await store.saveOne({id:'one',name:'One.pdf',bytes:'source-with-edits'});
  expect(await store.loadAll()).toEqual([{id:'one',name:'One.pdf',bytes:'source-with-edits'},{id:'two',name:'Two.pdf',bytes:'other'}]);
 });
 it('loads an empty library from a new database',async()=>{
  const store=createDocumentStore<{id:string;name:string;bytes:string}>(factory,`bulletin-test-${++counter}`);stores.push(store);
  expect(await store.loadAll()).toEqual([]);
 });
});
