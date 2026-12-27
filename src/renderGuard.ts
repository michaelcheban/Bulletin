export function renderIsCurrent(cancelled:boolean,token:number,currentToken:number,source:unknown,currentSource:unknown):boolean {
  return !cancelled&&token===currentToken&&source===currentSource;
}

export function pdfOpenIsCurrent(token:number,currentToken:number):boolean {
  return token===currentToken;
}
