import {describe,expect,it} from 'vitest';
import {collectImagePlacements} from '../src/pdfImages';

const OPS={save:1,restore:2,transform:3,paintImageXObject:4};
describe('PDF image placement extraction',()=>{
 it('tracks nested PDF transforms and converts the lower-left PDF origin',()=>{
  const list={fnArray:[OPS.save,OPS.transform,OPS.save,OPS.transform,OPS.paintImageXObject,OPS.restore,OPS.restore],argsArray:[[],[[2,0,0,2,10,20]],[],[[5,0,0,4,3,7]],['image-1',100,80],[],[]]};
  expect(collectImagePlacements(list,OPS,400,600)).toEqual([{id:'image-1',x:16,y:558,width:10,height:8,rotation:0}]);
 });
 it('accepts PDF.js transform operators as six direct arguments',()=>{
  const list={fnArray:[OPS.transform,OPS.paintImageXObject],argsArray:[[72,0,0,72,270.75,32.4],['image-2',144,144]]};
  expect(collectImagePlacements(list,OPS,1008,612)).toEqual([{id:'image-2',x:270.75,y:507.6,width:72,height:72,rotation:0}]);
 });
 it('skips rotated, flipped, and out-of-page image placements it cannot reproduce safely',()=>{
  const list={fnArray:[OPS.transform,OPS.paintImageXObject,OPS.restore,OPS.transform,OPS.paintImageXObject,OPS.restore,OPS.transform,OPS.paintImageXObject],argsArray:[[[0,1,-1,0,100,100]],['rotated'],[],[[-30,0,0,20,200,100]],['flipped'],[],[[20,0,0,20,390,100]],['clipped']]};
  expect(collectImagePlacements(list,OPS,400,600)).toEqual([]);
 });
 it('skips images under a PDF clip path until the graphics state is restored',()=>{
  const list={fnArray:[OPS.save,5,6,OPS.transform,OPS.paintImageXObject,OPS.restore,OPS.transform,OPS.paintImageXObject],argsArray:[[],[],[],[[30,0,0,30,20,40]],['clipped'],[],[[30,0,0,30,80,40]],['visible']]};
  expect(collectImagePlacements(list,{...OPS,clip:5,endPath:6},400,600)).toEqual([{id:'visible',x:80,y:530,width:30,height:30,rotation:0}]);
 });
 it('keeps a parent clip active when restoring a nested graphics state',()=>{
  const list={fnArray:[5,6,OPS.save,OPS.transform,OPS.paintImageXObject,OPS.restore,OPS.transform,OPS.paintImageXObject],argsArray:[[],[],[],[[30,0,0,30,20,40]],['clipped-nested'],[],[[30,0,0,30,80,40]],['clipped-parent']]};
  expect(collectImagePlacements(list,{...OPS,clip:5,endPath:6},400,600)).toEqual([]);
 });
});
