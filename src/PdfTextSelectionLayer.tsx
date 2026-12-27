import {useEffect,useRef} from 'react';
import './viewerTextLayer.css';

export type PdfTextSelectionLayerData={
 pdfjs:any;
 textContent:any;
 viewport:any;
 key:string;
};

export default function PdfTextSelectionLayer({data}:{data:PdfTextSelectionLayerData|null}){
 const container=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const node=container.current;
  if(!node||!data)return;
  node.replaceChildren();
  const layer=new data.pdfjs.TextLayer({textContentSource:data.textContent,container:node,viewport:data.viewport});
  void layer.render().catch((error:unknown)=>{if((error as Error)?.name!=='AbortException')console.warn('Could not render selectable PDF text',error)});
  return()=>{layer.cancel();node.replaceChildren()};
 },[data]);
 if(!data)return null;
 return <div ref={container} className="pdf-text-layer textLayer" role="group" aria-label="Selectable PDF text" style={{'--total-scale-factor':data.viewport.scale,'--scale-round-x':'1px','--scale-round-y':'1px'} as React.CSSProperties}/>;
}
