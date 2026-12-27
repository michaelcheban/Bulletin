export function renderIsCurrent(cancelled:boolean,token:number,currentToken:number,source:unknown,currentSource:unknown):boolean {
  return !cancelled&&token===currentToken&&source===currentSource;
}
