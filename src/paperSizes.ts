export const PAPER_SIZES={
 'letter-landscape':{label:'US Letter · Landscape',width:792,height:612},
 'legal-landscape':{label:'US Legal · Landscape',width:1008,height:612},
 'a4-landscape':{label:'A4 · Landscape',width:841.89,height:595.28}
} as const;

export type PaperSize=keyof typeof PAPER_SIZES;
