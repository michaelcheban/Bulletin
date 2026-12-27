import {describe,expect,it} from 'vitest';
import {groupTextRuns,type TextRun} from '../src/textGrouping';

const run=(text:string,left:number,top=20,overrides:Partial<TextRun>={}):TextRun=>({text,left,top,width:text.length*6,height:12,size:12,bold:false,italic:false,...overrides});

describe('conservative PDF text grouping',()=>{
 it('joins nearby same-line fragments and keeps their original parts',()=>{
  const parts=[run('Church',10),run(' ',47),run('Center',50)];
  expect(groupTextRuns(parts)).toMatchObject([{text:'Church Center',left:10,width:76,parts}]);
 });
 it('leaves separate columns and distant same-line blocks separate',()=>{
  expect(groupTextRuns([run('left',10),run('right',220)])).toHaveLength(2);
 });
 it('keeps different baselines and typography separate',()=>{
  const groups=groupTextRuns([run('Regular',10),run('Bold',55,20,{bold:true}),run('Next line',10,38)]);
  expect(groups.map(group=>group.text)).toEqual(['Regular','Bold','Next line']);
 });
 it('orders runs by page geometry, independent of extraction order',()=>{
  const groups=groupTextRuns([run('world',44,20),run('Hello',10,20),run('Second',10,38)]);
  expect(groups.map(group=>group.text)).toEqual(['Hello world','Second']);
 });
});
