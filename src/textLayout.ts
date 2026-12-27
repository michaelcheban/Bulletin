export type LayoutLine={text:string;paragraphLast:boolean};

/** Wrap text into width-bounded lines while keeping explicit paragraph boundaries. */
export function wrapTextLines(text:string,maxWidth:number,measure:(value:string)=>number):LayoutLine[]{
 const width=Math.max(1,maxWidth),lines:LayoutLine[]=[];
 for(const paragraph of text.split('\n')){
  if(!paragraph){lines.push({text:'',paragraphLast:true});continue}
  const words=paragraph.trim().split(/\s+/).filter(Boolean);let line='';
  for(const word of words){
   const candidate=line?`${line} ${word}`:word;
   if(measure(candidate)<=width){line=candidate;continue}
   if(line){lines.push({text:line,paragraphLast:false});line=''}
   if(measure(word)<=width){line=word;continue}
   let fragment='';for(const character of Array.from(word)){const next=fragment+character;if(fragment&&measure(next)>width){lines.push({text:fragment,paragraphLast:false});fragment=character}else fragment=next}line=fragment;
  }
  lines.push({text:line,paragraphLast:true});
 }
 return lines;
}

export function textWidthWithSpacing(text:string,measure:(value:string)=>number,spacing:number):number{return measure(text)+Math.max(0,Array.from(text).length-1)*spacing}
