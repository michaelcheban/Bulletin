export type Box={x:number;y:number;width:number};

export function moveBox(box:Box,dx:number,dy:number):Box {
  return {...box,x:Math.max(0,box.x+dx),y:Math.max(0,box.y+dy)};
}

export function resizeBox(box:Box,delta:number,minWidth=40,maxWidth=100000):Box {
  return {...box,width:Math.max(minWidth,Math.min(maxWidth,box.width+delta))};
}

export function moveGroup<T extends {id:string;x:number;y:number}>(items:T[],ids:readonly string[],dx:number,dy:number):T[] {
  const selected=new Set(ids);
  return items.map(item=>{if(!selected.has(item.id))return item;const moved=moveBox({x:item.x,y:item.y,width:0},dx,dy);return{...item,x:moved.x,y:moved.y}});
}
