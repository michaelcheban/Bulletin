export type ShortcutAction='open'|'save'|'print'|'undo'|'redo'|'copy'|'paste'|'duplicate'|'delete'|'deselect'|'left'|'right'|'up'|'down'|'find';
export type ShortcutKey={key:string;ctrlKey?:boolean;metaKey?:boolean;shiftKey?:boolean;editable?:boolean};

export function resolveShortcut(input:ShortcutKey):ShortcutAction|null {
  const key=input.key.toLowerCase(),mod=Boolean(input.ctrlKey||input.metaKey);
  if(input.editable&&!(mod&&key==='o'))return null;
  if(mod&&key==='o')return'open';
  if(mod&&key==='s')return'save';
  if(mod&&key==='p')return'print';
  if(mod&&key==='z')return input.shiftKey?'redo':'undo';
  if(mod&&key==='y')return'redo';
  if(mod&&key==='c')return'copy';
  if(mod&&key==='v')return'paste';
  if(mod&&key==='d')return'duplicate';
  if(mod&&key==='f')return'find';
  if(key==='escape')return'deselect';
  if(key==='delete'||key==='backspace')return'delete';
  if(key==='arrowleft')return'left';
  if(key==='arrowright')return'right';
  if(key==='arrowup')return'up';
  if(key==='arrowdown')return'down';
  return null;
}
