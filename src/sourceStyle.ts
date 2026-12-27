export type SourceFontInfo={name?:unknown;familyName?:unknown;loadedName?:unknown;fontWeight?:unknown;italic?:unknown};
export function inferSourceStyle(font:SourceFontInfo):{bold:boolean;italic:boolean} {
  const name=[font.name,font.familyName,font.loadedName].filter(value=>typeof value==='string').join(' ');
  const weight=typeof font.fontWeight==='number'?font.fontWeight:Number(font.fontWeight)||0;
  return{
    bold:weight>=600||/(bold|semibold|demibold|heavy|black)/i.test(name),
    italic:font.italic===true||/(italic|oblique)/i.test(name)
  };
}
