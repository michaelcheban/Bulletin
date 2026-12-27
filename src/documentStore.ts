export interface StoredRecord {id:string}

export function createDocumentStore<T extends StoredRecord>(factory:IDBFactory,name='bulletin-local-documents') {
  let database:Promise<IDBDatabase>|undefined;
  const open=()=>database??=(new Promise((resolve,reject)=>{
    const request=factory.open(name,1);
    request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('documents'))request.result.createObjectStore('documents',{keyPath:'id'})};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error??new Error('Could not open local document database'));
    request.onblocked=()=>reject(new Error('Local document database upgrade is blocked'));
  }));
  return {
    async loadAll():Promise<T[]> {
      const db=await open();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('documents','readonly'),request=tx.objectStore('documents').getAll();
        let records:T[]=[];
        request.onsuccess=()=>{records=request.result as T[]};
        request.onerror=()=>reject(request.error??new Error('Could not read local documents'));
        tx.oncomplete=()=>resolve(records);
        tx.onerror=()=>reject(tx.error??new Error('Could not read local documents'));
        tx.onabort=()=>reject(tx.error??new Error('Local document read was aborted'));
      });
    },
    async saveAll(records:T[]):Promise<void> {
      const db=await open();
      await new Promise<void>((resolve,reject)=>{
        const tx=db.transaction('documents','readwrite'),store=tx.objectStore('documents');
        store.clear();
        for(const record of records)store.put(record);
        tx.oncomplete=()=>resolve();
        tx.onerror=()=>reject(tx.error??new Error('Could not save local documents'));
        tx.onabort=()=>reject(tx.error??new Error('Local document save was aborted'));
      });
    },
    async saveOne(record:T):Promise<void>{
      const db=await open();
      await new Promise<void>((resolve,reject)=>{
        const tx=db.transaction('documents','readwrite');
        tx.objectStore('documents').put(record);
        tx.oncomplete=()=>resolve();
        tx.onerror=()=>reject(tx.error??new Error('Could not save local document'));
        tx.onabort=()=>reject(tx.error??new Error('Local document save was aborted'));
      });
    },
    async close():Promise<void>{if(database){(await database).close();database=undefined}}
  };
}
