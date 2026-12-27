export function mostVisiblePage(ratios: ReadonlyMap<number, number>): number | null {
  let page: number | null = null;
  let greatestRatio = 0;
  for (const [candidate, ratio] of ratios) {
    if (Number.isInteger(candidate) && candidate > 0 && Number.isFinite(ratio) && ratio > greatestRatio) {
      page = candidate;
      greatestRatio = ratio;
    }
  }
  return page;
}
