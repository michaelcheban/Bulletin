import {describe,expect,it} from 'vitest';
import {boundHistory,recordChange,redoChange,undoChange} from '../src/history';
describe('fixed-layout edit history',()=>{
 it('undoes then redoes an edit',()=>{const original=[{x:10}],edited=[{x:25}];const recorded=recordChange([],original,edited);const undone=undoChange(recorded.past,recorded.future,recorded.present);expect(undone.present).toEqual(original);const redone=redoChange(undone.past,undone.future,undone.present);expect(redone.present).toEqual(edited)});
 it('clears redo history after a new edit',()=>{const step=recordChange([0],1,2,[3]);expect(step).toEqual({past:[0,1],future:[],present:2})});
 it('bounds history to the latest 50 changes',()=>{const past=Array.from({length:50},(_,i)=>i),step=recordChange(past,50,51);expect(step.past).toHaveLength(50);expect(step.past[0]).toBe(1)});
 it('leaves empty history unchanged',()=>expect(undoChange([],[],4)).toEqual({past:[],future:[],present:4}));
 it('bounds document history by unique PDF bytes while keeping the nearest undo state',()=>{const a={bytes:'a',label:'before'},b={bytes:'b',label:'middle'},c={bytes:'c',label:'current'},step={past:[a,b],future:[],present:c};expect(boundHistory(step,item=>item.bytes,item=>item.bytes.length,1).past).toEqual([b])});
 it('preserves the redo state when an undo leaves both directions over budget',()=>{const a={bytes:'a'},b={bytes:'b'},c={bytes:'c'},step={past:[a],future:[c],present:b};const bounded=boundHistory(step,item=>item.bytes,item=>item.bytes.length,1,50,'future');expect(bounded.past).toEqual([]);expect(bounded.future).toEqual([c])});
 it('does not count repeated overlay snapshots of the same PDF as duplicate document weight',()=>{const first={bytes:'same',label:1},second={bytes:'same',label:2},step={past:[first],future:[],present:second};expect(boundHistory(step,item=>item.bytes,item=>item.bytes.length,4).past).toEqual([first])});
});
