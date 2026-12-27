import {describe,expect,it} from 'vitest';
import {rotateView,zoomFromPercentage} from '../src/viewerControls';

describe('PDF viewer controls',()=>{
 it('commits custom zoom percentages and clamps to the supported range',()=>{
  expect(zoomFromPercentage('145',.6)).toBe(1.45);
  expect(zoomFromPercentage('10',.6)).toBe(.25);
  expect(zoomFromPercentage('900',.6)).toBe(2.5);
  expect(zoomFromPercentage('',.6)).toBe(.6);
  expect(zoomFromPercentage('not a number',.6)).toBe(.6);
 });
 it('rotates in both directions and wraps around the page',()=>{
  expect(rotateView(0,'clockwise')).toBe(90);
  expect(rotateView(0,'counterclockwise')).toBe(270);
  expect(rotateView(270,'clockwise')).toBe(0);
  expect(rotateView(90,'counterclockwise')).toBe(0);
 });
});
