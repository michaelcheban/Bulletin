import type {Mark} from './nativeFormat';

export type ViewerMarkPosition={left:number;top:number;width:number;fontSize:number;transform?:string};
type PageMarkGeometry=Pick<Mark,'x'|'y'|'width'|'size'>&{height?:number};
export function viewerMarkPosition(mark:PageMarkGeometry,pageWidth:number,pageHeight:number,zoom:number,rotation:number):ViewerMarkPosition{
  const boxHeight=mark.height??mark.size*1.25,x=mark.x*zoom,y=mark.y*zoom,width=mark.width*zoom,fontSize=mark.size*zoom,angle=((rotation%360)+360)%360;
  if(angle===90)return{left:(pageHeight-mark.y-boxHeight)*zoom,top:(mark.x-boxHeight)*zoom,width,fontSize,transform:'rotate(90deg)'};
  if(angle===180)return{left:(pageWidth-mark.x)*zoom,top:(pageHeight-mark.y-boxHeight*2)*zoom,width,fontSize,transform:'rotate(180deg)'};
  if(angle===270)return{left:(mark.y+boxHeight)*zoom,top:(pageWidth-mark.x-boxHeight)*zoom,width,fontSize,transform:'rotate(-90deg)'};
  return{left:x,top:y,width,fontSize};
}
