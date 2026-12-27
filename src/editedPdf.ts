import fontkit from '@pdf-lib/fontkit';
import {degrees,PDFDocument,rgb,StandardFonts} from 'pdf-lib';
import type {Mark} from './nativeFormat';
import {loadOverlayFont,type OverlayFontStyle} from './overlayFonts';
import {coverGeometry} from './coverGeometry';

const hexRgb=(hex:string):[number,number,number]=>{const value=hex.replace('#','');return [0,2,4].map(index=>parseInt(value.slice(index,index+2),16)/255) as [number,number,number]};
export type FontLoader=(style:OverlayFontStyle)=>Promise<Uint8Array>;

export async function exportEditedPdf(sourceBytes:Uint8Array,marks:Mark[],fontLoader:FontLoader=loadOverlayFont):Promise<{bytes:Uint8Array;usedFallback:boolean}> {
  const document=await PDFDocument.load(sourceBytes);
  document.registerFontkit(fontkit);
  const fonts=new Map<string,{font:Awaited<ReturnType<typeof document.embedFont>>;face:ReturnType<typeof fontkit.create>}>();
  const fallback=await document.embedFont(StandardFonts.Helvetica);
  let usedFallback=false;
  for(const mark of marks){
    if(mark.hidden)continue;
    if(mark.page<1||mark.page>document.getPageCount())continue;
    const page=document.getPage(mark.page-1),height=page.getHeight();
    if(mark.imageData){
      const imageBytes=Uint8Array.from(atob(mark.imageData),char=>char.charCodeAt(0));
      const image=mark.imageMime==='image/png'?await document.embedPng(imageBytes):await document.embedJpg(imageBytes);
      page.drawImage(image,{x:mark.x,y:height-mark.y-(mark.height??mark.size),width:mark.width,height:mark.height??mark.size,rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});
      continue;
    }
    if(mark.kind==='rect'||mark.kind==='line'||mark.kind==='ellipse'){
      const boxHeight=Math.max(1,mark.height??mark.size),stroke=mark.kind!=='line'&&mark.strokeColor&&mark.strokeWidth&&mark.strokeWidth>0?{borderColor:rgb(...hexRgb(mark.strokeColor)),borderWidth:mark.strokeWidth,borderOpacity:mark.opacity??1}:{};
      if(mark.kind==='ellipse')page.drawEllipse({x:mark.x+mark.width/2,y:height-mark.y-boxHeight/2,xScale:mark.width/2,yScale:boxHeight/2,rotate:degrees(-(mark.rotation??0)),color:rgb(...hexRgb(mark.color)),opacity:mark.opacity??1,...stroke});
      else page.drawRectangle({x:mark.x,y:height-mark.y-boxHeight,width:mark.width,height:boxHeight,rotate:degrees(-(mark.rotation??0)),color:rgb(...hexRgb(mark.color)),opacity:mark.opacity??1,...stroke});
      continue;
    }
    if(mark.cover){const cover=coverGeometry(mark);page.drawRectangle({x:cover.x,y:height-cover.y-cover.height,width:cover.width,height:cover.height,rotate:degrees(-cover.rotation),color:rgb(1,1,1)});}
    const key=(mark.bold?'b':'')+(mark.italic?'i':'');
    let entry=fonts.get(key);
    if(!entry){const data=await fontLoader({bold:mark.bold,italic:mark.italic});entry={font:await document.embedFont(data,{subset:false}),face:fontkit.create(data)};fonts.set(key,entry)}
    const supported=[...mark.text].every(char=>entry!.face.hasGlyphForCodePoint(char.codePointAt(0)!));
    let selectedFont=entry.font;
    if(!supported){try{fallback.encodeText(mark.text);selectedFont=fallback;usedFallback=true}catch{throw new Error('Unsupported overlay characters are missing from EB Garamond and Helvetica')}}
    page.drawText(mark.text,{x:mark.x,y:height-mark.y-mark.size,size:mark.size,font:selectedFont,color:rgb(...hexRgb(mark.color)),maxWidth:mark.width,lineHeight:mark.size*1.25,rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});
  }
  return{bytes:await document.save(),usedFallback};
}
