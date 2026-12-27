import fontkit from '@pdf-lib/fontkit';
import {degrees,PDFDocument,rgb,StandardFonts} from 'pdf-lib';
import type {Mark} from './nativeFormat';
import {loadOverlayFont,type OverlayFontStyle} from './overlayFonts';
import {coverGeometry} from './coverGeometry';
import {textWidthWithSpacing,wrapTextLines} from './textLayout';

const hexRgb=(hex:string):[number,number,number]=>{const value=hex.replace('#','');return [0,2,4].map(index=>parseInt(value.slice(index,index+2),16)/255) as [number,number,number]};
export type FontLoader=(style:OverlayFontStyle)=>Promise<Uint8Array>;

function drawStyledText(page:ReturnType<PDFDocument['getPage']>,mark:Mark,font:Awaited<ReturnType<PDFDocument['embedFont']>>,pageHeight:number):void{
 const baseSize=mark.size,size=baseSize*(mark.script&&mark.script!=='normal'?.7:1),baselineShift=mark.script==='superscript'?baseSize*.35:mark.script==='subscript'?-baseSize*.2:0,spacing=mark.characterSpacing??0,lineHeight=mark.lineHeight??baseSize*1.25,alignment=mark.textAlign??'left',measure=(text:string)=>font.widthOfTextAtSize(text,size),measureSpaced=(text:string)=>textWidthWithSpacing(text,measure,spacing),lines=wrapTextLines(mark.text,mark.width,measureSpaced),angle=-(mark.rotation??0)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle),originX=mark.x,originY=pageHeight-mark.y-baseSize+baselineShift,rotatePoint=(x:number,y:number):[number,number]=>{const dx=x-originX,dy=y-originY;return[originX+dx*cos-dy*sin,originY+dx*sin+dy*cos]};
 lines.forEach((line,index)=>{
  const spaces=(line.text.match(/ /g)||[]).length,baseWidth=measureSpaced(line.text),justifySpace=alignment==='justify'&&!line.paragraphLast&&spaces>0?Math.max(0,(mark.width-baseWidth)/spaces):0,textWidth=baseWidth+justifySpace*spaces,offset=alignment==='center'?Math.max(0,(mark.width-textWidth)/2):alignment==='right'?Math.max(0,mark.width-textWidth):0,baseline=originY-index*lineHeight,startX=mark.x+offset;
  if(line.text){
   if(spacing!==0||justifySpace>0){let cursor=startX;for(const character of Array.from(line.text)){const [x,y]=rotatePoint(cursor,baseline);page.drawText(character,{x,y,size,font,color:rgb(...hexRgb(mark.color)),rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});cursor+=measure(character)+spacing+(character===' '?justifySpace:0)}}
   else{const [x,y]=rotatePoint(startX,baseline);page.drawText(line.text,{x,y,size,font,color:rgb(...hexRgb(mark.color)),rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1})}
   if(mark.underline){const underY=baseline-size*.14,[x1,y1]=rotatePoint(startX,underY),[x2,y2]=rotatePoint(startX+textWidth,underY);page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:Math.max(.35,size*.045),color:rgb(...hexRgb(mark.color)),opacity:mark.opacity??1})}
  }
 });
}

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
    const supported=[...mark.text].filter(char=>char!=='\n'&&char!=='\r').every(char=>entry!.face.hasGlyphForCodePoint(char.codePointAt(0)!));
    let selectedFont=entry.font;
    if(!supported){try{fallback.encodeText(mark.text);selectedFont=fallback;usedFallback=true}catch{throw new Error('Unsupported overlay characters are missing from EB Garamond and Helvetica')}}
    if((mark.textAlign&&mark.textAlign!=='left')||mark.underline||(mark.characterSpacing??0)!==0||mark.lineHeight!==undefined||(mark.script&&mark.script!=='normal'))drawStyledText(page,mark,selectedFont,height);
    else page.drawText(mark.text,{x:mark.x,y:height-mark.y-mark.size,size:mark.size,font:selectedFont,color:rgb(...hexRgb(mark.color)),maxWidth:mark.width,lineHeight:mark.lineHeight??mark.size*1.25,rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});
  }
  return{bytes:await document.save(),usedFallback};
}
