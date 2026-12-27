const PAINT_OPERATORS=[
 'stroke','closeStroke','fill','eoFill','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke',
 'showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText','shadingFill','paintXObject',
 'paintImageMaskXObject','paintImageMaskXObjectGroup','paintImageXObject','paintInlineImageXObject',
 'paintInlineImageXObjectGroup','paintImageXObjectRepeat','paintImageMaskXObjectRepeat','paintSolidColorImageMask','constructPath','rawFillPath',
] as const;

/** Conservatively identifies blank pages so image, vector, and non-extractable text pages are retained. */
export function isBlankPdfPage(textItems:unknown[],operatorCodes:number[],ops:Record<string,number>):boolean{
 if(textItems.some(item=>typeof item==='object'&&item!==null&&'str' in item&&typeof item.str==='string'&&item.str.trim()))return false;
 const paintCodes=new Set(PAINT_OPERATORS.map(name=>ops[name]).filter((code):code is number=>typeof code==='number'));
 return !operatorCodes.some(code=>paintCodes.has(code));
}
