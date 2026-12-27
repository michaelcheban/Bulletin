import {describe,expect,it} from 'vitest';
import {viewerMarkPosition} from '../src/viewerGeometry';

const mark={x:20,y:30,width:100,size:12};
describe('rotated viewer overlay placement',()=>{
 it('keeps original coordinates at zero rotation',()=>expect(viewerMarkPosition(mark,400,600,2,0)).toEqual({left:40,top:60,width:200,fontSize:24}));
 it('transforms the bounds clockwise and counter-clockwise',()=>{
  expect(viewerMarkPosition(mark,400,600,1,90)).toMatchObject({left:512.5,top:62.5,width:100,transform:'rotate(90deg)'});
  expect(viewerMarkPosition(mark,400,600,1,270)).toMatchObject({left:-12.5,top:322.5,width:100,transform:'rotate(-90deg)'});
 });
 it('rotates about the original page bounds at 180 degrees',()=>expect(viewerMarkPosition(mark,400,600,1,180)).toMatchObject({left:280,top:555,transform:'rotate(180deg)'}));
 it('normalizes negative rotations',()=>expect(viewerMarkPosition(mark,400,600,1,-90)).toEqual(viewerMarkPosition(mark,400,600,1,270)));
});
