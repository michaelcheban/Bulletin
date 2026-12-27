export type HistoryStep<T>={past:T[];future:T[];present:T};
export function recordChange<T>(past:T[],present:T,next:T,future:T[]=[],limit=50):HistoryStep<T>{return{past:[...past,present].slice(-limit),future:[],present:next}};
export function undoChange<T>(past:T[],present:T[],current:T):HistoryStep<T>{if(!past.length)return{past,future:present,present:current};return{past:past.slice(0,-1),future:[...present,current],present:past[past.length-1]}};
export function redoChange<T>(past:T[],present:T[],current:T):HistoryStep<T>{if(!present.length)return{past,future:present,present:current};return{past:[...past,current].slice(-50),future:present.slice(0,-1),present:present[present.length-1]}};
