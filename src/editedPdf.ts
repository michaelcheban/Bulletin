import fontkit from '@pdf-lib/fontkit';
import {degrees,PDFDocument,rgb,StandardFonts} from 'pdf-lib';
import type {Mark} from './nativeFormat';
import {loadOverlayFont,type OverlayFontStyle} from './overlayFonts';
import {decodeCustomFont} from './customFont';
import {coverGeometry} from './coverGeometry';
import {textWidthWithSpacing,wrapTextLines} from './textLayout';

const hexRgb=(hex:string):[number,number,number]=>{const value=hex.replace('#','');return [0,2,4].map(index=>parseInt(value.slice(index,index+2),16)/255) as [number,number,number]};
type EmbeddedFont=Awaited<ReturnType<PDFDocument['embedFont']>>;
type TextFontRun={text:string;font:EmbeddedFont};
export type FontLoader=(style:OverlayFontStyle,text?:string)=>Promise<Uint8Array|Uint8Array[]>;
type FontEntry={font:EmbeddedFont;face:ReturnType<typeof fontkit.create>};

function drawStyledText(page:ReturnType<PDFDocument['getPage']>,mark:Mark,fontRuns:(text:string)=>TextFontRun[],pageHeight:number):void{
 const baseSize=mark.size,size=baseSize*(mark.script&&mark.script!=='normal'?.7:1),baselineShift=mark.script==='superscript'?baseSize*.35:mark.script==='subscript'?-baseSize*.2:0,spacing=mark.characterSpacing??0,lineHeight=mark.lineHeight??baseSize*1.25,alignment=mark.textAlign??'left',measure=(text:string)=>fontRuns(text).reduce((width,run)=>width+run.font.widthOfTextAtSize(run.text,size),0),measureSpaced=(text:string)=>textWidthWithSpacing(text,measure,spacing),lines=wrapTextLines(mark.text,mark.width,measureSpaced),angle=-(mark.rotation??0)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle),originX=mark.x,originY=pageHeight-mark.y-baseSize+baselineShift,rotatePoint=(x:number,y:number):[number,number]=>{const dx=x-originX,dy=y-originY;return[originX+dx*cos-dy*sin,originY+dx*sin+dy*cos]};
 lines.forEach((line,index)=>{
  const spaces=(line.text.match(/ /g)||[]).length,baseWidth=measureSpaced(line.text),justifySpace=alignment==='justify'&&!line.paragraphLast&&spaces>0?Math.max(0,(mark.width-baseWidth)/spaces):0,textWidth=baseWidth+justifySpace*spaces,offset=alignment==='center'?Math.max(0,(mark.width-textWidth)/2):alignment==='right'?Math.max(0,mark.width-textWidth):0,baseline=originY-index*lineHeight,startX=mark.x+offset;
  if(line.text){
   if(spacing!==0||justifySpace>0){let cursor=startX;for(const character of Array.from(line.text)){const font=fontRuns(character)[0].font,[x,y]=rotatePoint(cursor,baseline);page.drawText(character,{x,y,size,font,color:rgb(...hexRgb(mark.color)),rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});cursor+=font.widthOfTextAtSize(character,size)+spacing+(character===' '?justifySpace:0)}}
   else{let cursor=startX;for(const run of fontRuns(line.text)){const [x,y]=rotatePoint(cursor,baseline);page.drawText(run.text,{x,y,size,font:run.font,color:rgb(...hexRgb(mark.color)),rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});cursor+=run.font.widthOfTextAtSize(run.text,size)}}
   if(mark.underline){const underY=baseline-size*.14,[x1,y1]=rotatePoint(startX,underY),[x2,y2]=rotatePoint(startX+textWidth,underY);page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:Math.max(.35,size*.045),color:rgb(...hexRgb(mark.color)),opacity:mark.opacity??1})}
  }
 });
}

export async function exportEditedPdf(sourceBytes:Uint8Array,marks:Mark[],fontLoader:FontLoader=loadOverlayFont):Promise<{bytes:Uint8Array;usedFallback:boolean}> {
  const document=await PDFDocument.load(sourceBytes);
  document.registerFontkit(fontkit);
  const fonts=new Map<string,FontEntry[]>();
  const fallback=await document.embedFont(StandardFonts.Helvetica);
  let usedFallback=false;
  const fontTexts=new Map<string,{style:OverlayFontStyle;text:string;customFontData?:string}>();
  for(const mark of marks){
    if(mark.hidden||mark.page<1||mark.page>document.getPageCount()||mark.imageData||mark.kind==='rect'||mark.kind==='line'||mark.kind==='ellipse')continue;
    const style={bold:mark.bold,italic:mark.italic},variant=(mark.bold?'b':'')+(mark.italic?'i':''),key=mark.customFontData?`custom:${mark.id}`:variant,group=fontTexts.get(key);
    fontTexts.set(key,{style,text:(group?.text??'')+mark.text,customFontData:mark.customFontData});
  }
  for(const [key,group] of fontTexts){
    const loaded=group.customFontData?decodeCustomFont(group.customFontData):await fontLoader(group.style,group.text),data=Array.isArray(loaded)?loaded:[loaded];
    fonts.set(key,await Promise.all(data.map(async bytes=>({font:await document.embedFont(bytes,{subset:false}),face:fontkit.create(bytes)}))));
  }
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
    const key=mark.customFontData?`custom:${mark.id}`:(mark.bold?'b':'')+(mark.italic?'i':'');
    const entry=fonts.get(key);
    if(!entry)continue;
    const fontRuns=(text:string):TextFontRun[]=>{const runs:TextFontRun[]=[];for(const character of Array.from(text)){const codePoint=character.codePointAt(0)!,embedded=character==='\n'||character==='\r'?entry![0]:entry!.find(candidate=>candidate.face.hasGlyphForCodePoint(codePoint));let font=embedded?.font;if(!font){try{fallback.encodeText(character);font=fallback;usedFallback=true}catch{throw new Error('Unsupported overlay characters are missing from EB Garamond and Helvetica')}}const last=runs[runs.length-1];if(last?.font===font)last.text+=character;else runs.push({text:character,font})}return runs};
    const runs=fontRuns(mark.text),hasMixedFonts=runs.some(run=>run.font!==runs[0]?.font);
    if(hasMixedFonts||(mark.textAlign&&mark.textAlign!=='left')||mark.underline||(mark.characterSpacing??0)!==0||mark.lineHeight!==undefined||(mark.script&&mark.script!=='normal'))drawStyledText(page,mark,fontRuns,height);
    else page.drawText(mark.text,{x:mark.x,y:height-mark.y-mark.size,size:mark.size,font:runs[0]?.font??entry[0].font,color:rgb(...hexRgb(mark.color)),maxWidth:mark.width,lineHeight:mark.lineHeight??mark.size*1.25,rotate:degrees(-(mark.rotation??0)),opacity:mark.opacity??1});
  }
  return{bytes:await document.save(),usedFallback};
}
