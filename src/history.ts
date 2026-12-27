export type HistoryStep<T>={past:T[];future:T[];present:T};
export function recordChange<T>(past:T[],present:T,next:T,future:T[]=[],limit=50):HistoryStep<T>{return{past:[...past,present].slice(-limit),future:[],present:next}};
export function undoChange<T>(past:T[],present:T[],current:T):HistoryStep<T>{if(!past.length)return{past,future:present,present:current};return{past:past.slice(0,-1),future:[...present,current],present:past[past.length-1]}};
export function redoChange<T>(past:T[],present:T[],current:T):HistoryStep<T>{if(!present.length)return{past,future:present,present:current};return{past:[...past,current].slice(-50),future:present.slice(0,-1),present:present[present.length-1]}};

/** Bound retained history by entry count and the weight of unique backing documents. */
export function boundHistory<T>(step:HistoryStep<T>,key:(value:T)=>string,weight:(value:T)=>number,maxWeight:number,maxEntries=50,prefer:'past'|'future'='past'):HistoryStep<T>{
 let past=[...step.past],future=[...step.future];
 while(past.length+future.length>maxEntries){if(past.length>1)past.shift();else if(future.length>1)future.shift();else break}
 const retainedWeight=()=>{const unique=new Map<string,number>();for(const value of [...past,...future]){const id=key(value);unique.set(id,Math.max(unique.get(id)??0,weight(value)))}return[...unique.values()].reduce((sum,size)=>sum+size,0)};
 while(retainedWeight()>maxWeight){if(past.length>1)past.shift();else if(future.length>1)future.shift();else if(past.length&&future.length){if(prefer==='past')future=[];else past=[]}else break}
 return{past,future,present:step.present};
}
