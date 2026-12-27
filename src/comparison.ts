export function comparisonOverlays<T extends object>(marks:T[],showOriginal:boolean):T[] {
  return showOriginal?[]:marks.filter(mark=>!(mark as {hidden?:boolean}).hidden);
}
