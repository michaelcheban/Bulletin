import {describe,expect,it} from 'vitest';
import {exportErrorNotice} from '../src/pdfErrors';

describe('PDF export error guidance',()=>{
 it('explains encrypted or permission-restricted files',()=>expect(exportErrorNotice({name:'EncryptedPDFError',message:'Password required'})).toMatch(/protected or encrypted/));
 it('keeps a malformed source available without exposing internals',()=>{
  const notice=exportErrorNotice({name:'InvalidPDFException',message:'Malformed source document'});
  expect(notice).toMatch(/could not safely edit/);
  expect(notice).toMatch(/original is unchanged/);
  expect(notice).not.toContain('Malformed source document');
 });
 it('gives a safe fallback for unknown errors',()=>expect(exportErrorNotice(new Error('internal detail'))).toMatch(/original is unchanged/));
 it('tells the user to revise unsupported overlay characters',()=>expect(exportErrorNotice(new Error('Unsupported overlay characters'))).toMatch(/not available in the embedded fonts/));
});
