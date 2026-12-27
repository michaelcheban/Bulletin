export type Box={x:number;y:number;width:number};

export function moveBox(box:Box,dx:number,dy:number):Box {
  return {...box,x:Math.max(0,box.x+dx),y:Math.max(0,box.y+dy)};
}

export function resizeBox(box:Box,delta:number,minWidth=40,maxWidth=100000):Box {
  return {...box,width:Math.max(minWidth,Math.min(maxWidth,box.width+delta))};
}

export function moveGroup<T extends {id:string;x:number;y:number}>(items:T[],ids:readonly string[],dx:number,dy:number):T[] {
  const selected=new Set(ids),group=items.filter(item=>selected.has(item.id));
  if(!group.length)return items;
  const movedX=Math.max(dx,-Math.min(...group.map(item=>item.x))),movedY=Math.max(dy,-Math.min(...group.map(item=>item.y)));
  return items.map(item=>selected.has(item.id)?{...item,x:item.x+movedX,y:item.y+movedY}:item);
}

export type Alignable={id:string;x:number;y:number;width:number;height?:number;size?:number};
export type SnapDelta={dx:number;dy:number;vertical?:number;horizontal?:number};

const itemHeight=(item:Alignable)=>item.height??(item.size??0)*1.25;
const closestSnap=(start:number,extent:number,targets:number[],delta:number,tolerance:number)=>{
  const edges=[start+delta,start+delta+extent/2,start+delta+extent];let correction=0,position=0,best=Infinity;
  for(const edge of edges)for(const target of targets){const distance=target-edge;if(Math.abs(distance)<best){best=Math.abs(distance);correction=distance;position=target}}
  return best<=tolerance?{correction,position}:null;
};

export function snapGroupDelta(items:Alignable[],ids:readonly string[],dx:number,dy:number,tolerance=6):SnapDelta {
  const selected=new Set(ids),leader=items.find(item=>selected.has(item.id));
  if(!leader)return{dx,dy};
  const peers=items.filter(item=>!selected.has(item.id)),horizontalTargets=[0,...peers.flatMap(item=>[item.x,item.x+item.width/2,item.x+item.width])],verticalTargets=[0,...peers.flatMap(item=>[item.y,item.y+itemHeight(item)/2,item.y+itemHeight(item)])];
  const horizontal=closestSnap(leader.x,leader.width,horizontalTargets,dx,tolerance),vertical=closestSnap(leader.y,itemHeight(leader),verticalTargets,dy,tolerance);
  return{dx:dx+(horizontal?.correction??0),dy:dy+(vertical?.correction??0),...(horizontal?{vertical:horizontal.position}:{}),...(vertical?{horizontal:vertical.position}:{})};
}

export function alignGroupToPage<T extends Alignable>(items:T[],ids:readonly string[],axis:'horizontal'|'vertical',pageSize:number):T[] {
  const selected=new Set(ids),group=items.filter(item=>selected.has(item.id));
  if(!group.length||!Number.isFinite(pageSize)||pageSize<=0)return items;
  const start=axis==='horizontal'?Math.min(...group.map(item=>item.x)):Math.min(...group.map(item=>item.y));
  const end=axis==='horizontal'?Math.max(...group.map(item=>item.x+item.width)):Math.max(...group.map(item=>item.y+itemHeight(item)));
  const delta=pageSize/2-(start+end)/2;
  return moveGroup(items,ids,axis==='horizontal'?delta:0,axis==='vertical'?delta:0);
}
