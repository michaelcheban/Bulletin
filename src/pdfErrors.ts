export function exportErrorNotice(error:unknown):string {
  const value=error as {name?:unknown;message?:unknown}|null;
  const name=typeof value?.name==='string'?value.name:'';
  const message=typeof value?.message==='string'?value.message:'';
  const detail=`${name} ${message}`.toLowerCase();
  if(/encrypt|password|permission/.test(detail))return 'This PDF is protected or encrypted and cannot be edited here. Your original is unchanged; download it from the viewer or open an unprotected copy.';
  if(/unsupported overlay characters|glyph|winansi/.test(detail))return 'Some overlay characters are not available in the embedded fonts. Change those characters and export again; your original remains unchanged.';
  if(/invalidpdf|malformed|unexpected eof|invalid pdf|parse/.test(detail))return 'Bulletin could not safely edit this PDF. Your original is unchanged and remains available in the viewer for download or printing.';
  return 'Could not create the edited PDF. Your original is unchanged and remains available in the viewer for download or printing.';
}
