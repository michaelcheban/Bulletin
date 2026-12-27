import type {Mark} from './nativeFormat';

export function layerSelection(marks:Mark[],id:string):string[]{
 const mark=marks.find(item=>item.id===id);if(!mark)return[];
 return mark.groupId?marks.filter(item=>item.page===mark.page&&item.groupId===mark.groupId).map(item=>item.id):[id];
}

export function groupLayers(marks:Mark[],ids:string[],groupId:string):Mark[]{
 const selected=marks.filter(mark=>ids.includes(mark.id));
 if(selected.length<2||new Set(selected.map(mark=>mark.page)).size!==1)return marks;
 const selectedIds=new Set(selected.map(mark=>mark.id));
 return marks.map(mark=>selectedIds.has(mark.id)?{...mark,groupId}:mark);
}

export function ungroupLayers(marks:Mark[],ids:string[]):Mark[]{
 const selected=marks.filter(mark=>ids.includes(mark.id)),groups=new Set(selected.flatMap(mark=>mark.groupId?[mark.groupId]:[]));
 if(!groups.size)return marks;
 return marks.map(mark=>ids.includes(mark.id)||Boolean(mark.groupId&&groups.has(mark.groupId))?{...mark,groupId:undefined}:mark);
}
