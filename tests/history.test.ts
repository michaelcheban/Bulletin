import {describe,expect,it} from 'vitest';
import {recordChange,redoChange,undoChange} from '../src/history';
describe('fixed-layout edit history',()=>{
 it('undoes then redoes an edit',()=>{const original=[{x:10}],edited=[{x:25}];const recorded=recordChange([],original,edited);const undone=undoChange(recorded.past,recorded.future,recorded.present);expect(undone.present).toEqual(original);const redone=redoChange(undone.past,undone.future,undone.present);expect(redone.present).toEqual(edited)});
 it('clears redo history after a new edit',()=>{const step=recordChange([0],1,2,[3]);expect(step).toEqual({past:[0,1],future:[],present:2})});
 it('bounds history to the latest 50 changes',()=>{const past=Array.from({length:50},(_,i)=>i),step=recordChange(past,50,51);expect(step.past).toHaveLength(50);expect(step.past[0]).toBe(1)});
 it('leaves empty history unchanged',()=>expect(undoChange([],[],4)).toEqual({past:[],future:[],present:4}));
});
