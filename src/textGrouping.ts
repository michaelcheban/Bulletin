export type TextRun = {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
  size: number;
  bold: boolean;
  italic: boolean;
};

export type TextGroup<T extends TextRun> = T & { parts: T[] };

/** Groups only adjacent same-style runs on a shared visual line. Large gaps and columns stay separate. */
export function groupTextRuns<T extends TextRun>(input: T[]): TextGroup<T>[] {
  const ordered = [...input].sort((a, b) => a.top - b.top || a.left - b.left);
  const lines: Array<{top:number; members:T[]}> = [];
  for (const run of ordered) {
    const tolerance = Math.max(2, Math.min(run.height, run.size) * .24);
    let line = lines[lines.length - 1];
    if (!line || Math.abs(line.top - run.top) > tolerance) { line = { top: run.top, members: [] }; lines.push(line); }
    line.members.push(run);
    line.top = line.members.reduce((sum, part) => sum + part.top, 0) / line.members.length;
  }

  const result: TextGroup<T>[] = [];
  for (const line of lines) {
    const members = line.members.sort((a, b) => a.left - b.left);
    let cluster: T[] = [];
    const emit = () => {
      if (!cluster.length) return;
      const first = cluster[0];
      const left = Math.min(...cluster.map(part => part.left));
      const right = Math.max(...cluster.map(part => part.left + part.width));
      const top = Math.min(...cluster.map(part => part.top));
      const bottom = Math.max(...cluster.map(part => part.top + part.height));
      const size = cluster.reduce((sum, part) => sum + part.size, 0) / cluster.length;
      let text = '';
      for (let index=0; index<cluster.length; index++) {
        const part=cluster[index], previous=cluster[index-1];
        const gap = previous ? part.left - (previous.left + previous.width) : 0;
        if (previous && gap > Math.max(1.25, size * .13) && !text.endsWith(' ') && !part.text.startsWith(' ')) text += ' ';
        text += part.text;
      }
      result.push({ ...first, text, left, top, width: right - left, height: bottom - top, parts: [...cluster] });
      cluster = [];
    };

    for (const run of members) {
      const previous = cluster[cluster.length - 1];
      const gap = previous ? run.left - (previous.left + previous.width) : 0;
      const sameStyle = previous && run.bold === previous.bold && run.italic === previous.italic && Math.abs(run.size - previous.size) <= Math.max(.6, run.size * .04);
      const near = !previous || gap <= Math.max(1.25, Math.min(run.size, previous.size) * .65);
      if (previous && (!sameStyle || !near)) emit();
      cluster.push(run);
    }
    emit();
  }
  return result.sort((a, b) => a.top - b.top || a.left - b.left);
}
