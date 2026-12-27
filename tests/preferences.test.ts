import {describe,expect,it} from 'vitest';
import {DEFAULT_SETTINGS,parseSettings,resolveTheme} from '../src/preferences';

describe('saved preferences',()=>{
 it('defaults to light appearance and legal landscape',()=>expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS));
 it('restores dark appearance and supported user choices',()=>expect(parseSettings(JSON.stringify({theme:'dark',defaultZoom:100,defaultPaperSize:'letter-landscape',autosave:false,deleteBlank:false}))).toEqual({theme:'dark',defaultZoom:100,defaultPaperSize:'letter-landscape',autosave:false,deleteBlank:false}));
 it('restores system appearance and resolves it to the current device preference',()=>{expect(parseSettings('{"theme":"system"}').theme).toBe('system');expect(resolveTheme('system',false)).toBe('light');expect(resolveTheme('system',true)).toBe('dark')});
 it('rejects invalid stored settings and preserves safe defaults',()=>expect(parseSettings(JSON.stringify({theme:'neon',defaultZoom:500,defaultPaperSize:'bad',autosave:'false',deleteBlank:null}))).toEqual(DEFAULT_SETTINGS));
 it('returns defaults for invalid stored JSON',()=>expect(parseSettings('{')).toEqual(DEFAULT_SETTINGS));
});
