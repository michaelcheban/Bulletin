import { describe, expect, it } from 'vitest';
import { mostVisiblePage } from '../src/continuousView';

describe('continuous viewer page tracking', () => {
  it('selects the page with the largest visible viewport ratio', () => {
    expect(mostVisiblePage(new Map([[6, 0.18], [7, 0.92], [8, 0.3]]))).toBe(7);
  });

  it('returns null when no page intersects the viewport', () => {
    expect(mostVisiblePage(new Map([[1, 0], [2, 0]]))).toBeNull();
  });

  it('ignores invalid page numbers and non-finite ratios', () => {
    expect(mostVisiblePage(new Map([[0, 1], [-1, 0.8], [3, Number.NaN], [4, 0.4]]))).toBe(4);
  });
});
