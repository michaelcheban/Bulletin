export function zoomFromPercentage(value:string,currentZoom:number):number {
 const percentage=Number(value);
 if(!value.trim()||!Number.isFinite(percentage))return currentZoom;
 return Math.max(.25,Math.min(2.5,percentage/100));
}

export function rotateView(rotation:number,direction:'clockwise'|'counterclockwise'):number {
 return (rotation+(direction==='clockwise'?90:270))%360;
}
