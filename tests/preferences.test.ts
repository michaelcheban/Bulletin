import {describe,expect,it} from 'vitest';
import {DEFAULT_SETTINGS,parseSettings,resolveTheme} from '../src/preferences';

describe('saved preferences',()=>{
 it('defaults to light appearance and legal landscape',()=>expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS));
 it('restores dark appearance and supported user choices',()=>expect(parseSettings(JSON.stringify({theme:'dark',defaultZoom:100,defaultPaperSize:'letter-landscape',autosave:false,deleteBlank:false}))).toEqual({...DEFAULT_SETTINGS,theme:'dark',defaultZoom:100,defaultPaperSize:'letter-landscape',autosave:false,deleteBlank:false}));
 it('persists print layout, sheet count, binding, and side defaults',()=>expect(parseSettings(JSON.stringify({defaultPrintLayout:'Booklet',defaultPagesPerSheet:16,defaultBookletBinding:'right',defaultBookletSides:'back'}))).toEqual({...DEFAULT_SETTINGS,defaultPrintLayout:'Booklet',defaultPagesPerSheet:16,defaultBookletBinding:'right',defaultBookletSides:'back'}));
 it('persists standard print paper, orientation, and scaling defaults',()=>expect(parseSettings(JSON.stringify({defaultStandardPaper:'a4',defaultStandardOrientation:'landscape',defaultStandardScale:'fit'}))).toEqual({...DEFAULT_SETTINGS,defaultStandardPaper:'a4',defaultStandardOrientation:'landscape',defaultStandardScale:'fit'}));
 it('accepts A3 and A5 as standard print paper defaults',()=>{for(const size of ['a3','a5'] as const)expect(parseSettings(JSON.stringify({defaultStandardPaper:size})).defaultStandardPaper).toBe(size)});
 it('persists church print dialog preferences',()=>expect(parseSettings(JSON.stringify({defaultCopies:72,defaultCollation:false,defaultDuplex:'long-edge',defaultColorMode:'grayscale'}))).toEqual({...DEFAULT_SETTINGS,defaultCopies:72,defaultCollation:false,defaultDuplex:'long-edge',defaultColorMode:'grayscale'}));
 it('bounds copies and rejects unsupported printer preferences',()=>expect(parseSettings(JSON.stringify({defaultCopies:1000,defaultCollation:'yes',defaultDuplex:'reverse',defaultColorMode:'sepia'}))).toEqual(DEFAULT_SETTINGS));
 it('rejects unsupported print defaults',()=>expect(parseSettings(JSON.stringify({defaultPrintLayout:'Poster',defaultPagesPerSheet:3,defaultBookletBinding:'top',defaultBookletSides:'inside'}))).toEqual(DEFAULT_SETTINGS));
 it('falls back safely for unsupported standard print defaults',()=>expect(parseSettings(JSON.stringify({defaultStandardPaper:'ledger',defaultStandardOrientation:'sideways',defaultStandardScale:'stretch'}))).toEqual(DEFAULT_SETTINGS));
 it('restores system appearance and resolves it to the current device preference',()=>{expect(parseSettings('{"theme":"system"}').theme).toBe('system');expect(resolveTheme('system',false)).toBe('light');expect(resolveTheme('system',true)).toBe('dark')});
 it('rejects invalid stored settings and preserves safe defaults',()=>expect(parseSettings(JSON.stringify({theme:'neon',defaultZoom:500,defaultPaperSize:'bad',autosave:'false',deleteBlank:null}))).toEqual(DEFAULT_SETTINGS));
 it('returns defaults for invalid stored JSON',()=>expect(parseSettings('{')).toEqual(DEFAULT_SETTINGS));
});
