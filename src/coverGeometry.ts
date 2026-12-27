import type {CoverBox,Mark} from './nativeFormat';

export function coverGeometry(mark:Pick<Mark,'x'|'y'|'width'|'size'|'rotation'|'coverBox'>):CoverBox & {rotation:number} {
  const source=mark.coverBox??{x:mark.x,y:mark.y,width:mark.width,height:mark.size*1.25,rotation:mark.rotation};
  return{x:source.x-3,y:source.y-5,width:source.width+6,height:source.height+8,rotation:source.rotation??0};
}
