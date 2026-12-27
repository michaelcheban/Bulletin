import {describe,expect,it} from 'vitest';
import {viewerMarkPosition} from '../src/viewerGeometry';

const mark={x:20,y:30,width:100,size:12};
describe('rotated viewer overlay placement',()=>{
 it('keeps original coordinates at zero rotation',()=>expect(viewerMarkPosition(mark,400,600,2,0)).toEqual({left:40,top:60,width:200,fontSize:24}));
 it('transforms the bounds clockwise and counter-clockwise',()=>{
  expect(viewerMarkPosition(mark,400,600,1,90)).toMatchObject({left:555,top:5,width:100,transform:'rotate(90deg)'});
  expect(viewerMarkPosition(mark,400,600,1,270)).toMatchObject({left:45,top:365,width:100,transform:'rotate(-90deg)'});
 });
 it('rotates around the overlay origin at 180 degrees',()=>expect(viewerMarkPosition(mark,400,600,1,180)).toMatchObject({left:380,top:540,transform:'rotate(180deg)'}));
 it('uses explicit object heights for rotated image and shape bounds',()=>expect(viewerMarkPosition({...mark,height:40},400,600,1,90)).toMatchObject({left:530,top:-20,width:100,transform:'rotate(90deg)'}));
 it('keeps a source hit target and its replacement at the same rotated anchor',()=>{
  const sourceRun=viewerMarkPosition({...mark,height:15},400,600,1,90),replacement=viewerMarkPosition({...mark,width:112,height:15},400,600,1,90);
  expect(replacement.left).toBe(sourceRun.left);expect(replacement.top).toBe(sourceRun.top);
 });
 it('normalizes negative rotations',()=>expect(viewerMarkPosition(mark,400,600,1,-90)).toEqual(viewerMarkPosition(mark,400,600,1,270)));
});
