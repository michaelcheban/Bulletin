export type PdfImagePlacement={id:string;x:number;y:number;width:number;height:number;rotation:number};
type Matrix=[number,number,number,number,number,number];
type OperatorList={fnArray:number[];argsArray:unknown[][]};
type ImageOps={save:number;restore:number;transform:number;paintImageXObject:number;clip?:number;eoClip?:number;endPath?:number};
const IDENTITY:Matrix=[1,0,0,1,0,0];
const multiply=(left:Matrix,right:Matrix):Matrix=>[
 left[0]*right[0]+left[2]*right[1],left[1]*right[0]+left[3]*right[1],
 left[0]*right[2]+left[2]*right[3],left[1]*right[2]+left[3]*right[3],
 left[0]*right[4]+left[2]*right[5]+left[4],left[1]*right[4]+left[3]*right[5]+left[5],
];

/** Locate complete, axis-aligned image XObjects while retaining the PDF page origin. */
export function collectImagePlacements(list:OperatorList,ops:ImageOps,pageWidth:number,pageHeight:number):PdfImagePlacement[]{
 const placements:PdfImagePlacement[]=[],stack:{ctm:Matrix;clipped:boolean}[]=[];let ctm:Matrix=[...IDENTITY],clipped=false;
 for(let index=0;index<list.fnArray.length;index++){
  const operation=list.fnArray[index],args=list.argsArray[index]??[];
  if(operation===ops.save){stack.push({ctm:[...ctm],clipped});continue}
  if(operation===ops.restore){const state=stack.pop();ctm=state?.ctm??[...IDENTITY];clipped=state?.clipped??false;continue}
  if(operation===ops.transform){const transform=Array.isArray(args[0])?args[0]:args;if(transform.length===6&&transform.every(value=>typeof value==='number'))ctm=multiply(ctm,transform as Matrix);continue}
  if(operation===ops.clip||operation===ops.eoClip){clipped=true;continue}
  if(clipped||operation!==ops.paintImageXObject||typeof args[0]!=='string')continue;
  const [a,b,c,d,e,f]=ctm;
  if(Math.abs(b)>1e-5||Math.abs(c)>1e-5||a<=0||d<=0)continue;
  const x=e,y=pageHeight-(f+d),width=a,height=d;
  if(x<-1e-4||y<-1e-4||x+width>pageWidth+1e-4||y+height>pageHeight+1e-4)continue;
  placements.push({id:args[0],x,y,width,height,rotation:0});
 }
 return placements;
}
