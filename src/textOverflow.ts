export type TextOverflow={lines:number;requiredHeight:number;horizontal:boolean;vertical:boolean;overflow:boolean};
export type OverlayMeasurementFont={size:number;bold?:boolean;italic?:boolean;customFamily?:string};

export function overlayMeasurementFont({size,bold=false,italic=false,customFamily}:OverlayMeasurementFont):string {
 const family=customFamily??'EB Garamond';
 return `${italic?'italic ':''}${bold?700:400} ${Math.max(1,size)}px "${family}", serif`;
}

export function inspectTextOverflow(text:string,width:number,lineHeight:number,availableHeight:number,measureText:(value:string)=>number):TextOverflow {
 const maxWidth=Math.max(0,width),lineHeightSafe=Math.max(0,lineHeight),availableHeightSafe=Math.max(0,availableHeight);
 let lines=0,horizontal=false;
 for(const paragraph of text.split('\n')){
  const words=paragraph.trim().split(/\s+/).filter(Boolean);
  if(words.length===0){lines++;continue}
  let current='';
  for(const word of words){
   if(measureText(word)>maxWidth)horizontal=true;
   const candidate=current?`${current} ${word}`:word;
   if(!current||measureText(candidate)<=maxWidth)current=candidate;
   else{lines++;current=word}
  }
  lines++;
 }
 const requiredHeight=lines*lineHeightSafe,vertical=requiredHeight>availableHeightSafe+.1;
 return{lines,requiredHeight,horizontal,vertical,overflow:horizontal||vertical};
}
