export function bookletPairs(pageCount:number):number[][]{
 const pages=Array.from({length:Math.max(0,pageCount)},(_,i)=>i);
 while(pages.length%4)pages.push(-1);
 const result:number[][]=[];
 for(let sheet=0;sheet<pages.length/4;sheet++)result.push([pages.length-1-sheet*2,sheet*2],[sheet*2+1,pages.length-2-sheet*2]);
 return result.map(pair=>pair.map(index=>index<0?-1:pages[index]));
}
export function parsePageRange(range:string,count:number):number[]{
 if(!range.trim())return Array.from({length:count},(_,i)=>i);
 const result:number[]=[];
 for(const part of range.split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)continue;const from=Number(m[1]),to=Number(m[2]||m[1]);if(from<1||to<from)continue;for(let page=from;page<=Math.min(to,count);page++)if(!result.includes(page-1))result.push(page-1)}
 return result;
}
export function exactSourceBytes(input:Uint8Array):Uint8Array{return new Uint8Array(input)}
