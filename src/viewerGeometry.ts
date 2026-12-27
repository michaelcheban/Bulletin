import type {Mark} from './nativeFormat';

export type ViewerMarkPosition={left:number;top:number;width:number;fontSize:number;transform?:string};
export function viewerMarkPosition(mark:Pick<Mark,'x'|'y'|'width'|'size'>,pageWidth:number,pageHeight:number,zoom:number,rotation:number):ViewerMarkPosition{
  const x=mark.x*zoom,y=mark.y*zoom,width=mark.width*zoom,fontSize=mark.size*zoom,height=mark.size*1.25*zoom,angle=((rotation%360)+360)%360;
  if(angle===90)return{left:(pageHeight-mark.y-(mark.width+mark.size*1.25)/2)*zoom,top:(mark.x+(mark.width-mark.size*1.25)/2)*zoom,width,fontSize,transform:'rotate(90deg)'};
  if(angle===180)return{left:(pageWidth-mark.x-mark.width)*zoom,top:(pageHeight-mark.y-mark.size*1.25)*zoom,width,fontSize,transform:'rotate(180deg)'};
  if(angle===270)return{left:(mark.y-(mark.width-mark.size*1.25)/2)*zoom,top:(pageWidth-mark.x-(mark.width+mark.size*1.25)/2)*zoom,width,fontSize,transform:'rotate(-90deg)'};
  return{left:x,top:y,width,fontSize};
}
