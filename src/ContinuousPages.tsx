import { useEffect, useRef, useState } from 'react';
import type { Mark } from './nativeFormat';
import { coverGeometry } from './coverGeometry';
import { viewerMarkPosition } from './viewerGeometry';
import { mostVisiblePage } from './continuousView';
import PdfTextSelectionLayer,{type PdfTextSelectionLayerData} from './PdfTextSelectionLayer';

type PdfDocument = { numPages: number; getPage: (page: number) => Promise<any> };

function ContinuousPage({ pdf, number, zoom, rotation, marks, root }: {
  pdf: PdfDocument;
  number: number;
  zoom: number;
  rotation: number;
  marks: Mark[];
  root: HTMLElement | null;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 612, height: 792 });
  const [pageRotation, setPageRotation] = useState(0);
  const [textLayer, setTextLayer] = useState<PdfTextSelectionLayerData | null>(null);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        setNearViewport(entry.isIntersecting);
      }
    }, { root, rootMargin: '100% 0px 100% 0px', threshold: [0, 0.25] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [number, root]);

  useEffect(() => {
    setTextLayer(null);
    if (!nearViewport || !canvas.current) return;
    let cancelled = false;
    let page: any;
    let task: any;
    const render = async () => {
      try {
        page = await pdf.getPage(number);
        if (cancelled || !canvas.current) return;
        setDimensions({ width: page.view[2] - page.view[0], height: page.view[3] - page.view[1] });
        setPageRotation(page.rotate);
        const viewport = page.getViewport({ scale: zoom, rotation: (page.rotate + rotation) % 360 });
        const target = canvas.current;
        target.width = viewport.width;
        target.height = viewport.height;
        target.style.width = `${viewport.width}px`;
        target.style.height = `${viewport.height}px`;
        const context = target.getContext('2d');
        if (!context) return;
        task = page.render({ canvasContext: context, viewport });
        await task.promise;
        const pdfjs = await import('pdfjs-dist');
        const textContent = await page.getTextContent();
        if (!cancelled) setTextLayer({ pdfjs, textContent, viewport, key: `${number}:${zoom}:${rotation}` });
      } catch (error: any) {
        if (error?.name !== 'RenderingCancelledException' && !cancelled) console.error('Could not render continuous PDF page', error);
      } finally {
        page?.cleanup?.();
      }
    };
    void render();
    return () => {
      cancelled = true;
      task?.cancel?.();
      if (canvas.current) {
        canvas.current.width = 0;
        canvas.current.height = 0;
      }
    };
  }, [nearViewport, number, pdf, rotation, zoom]);

  const pageMarks = marks.filter(mark => mark.page === number && !mark.hidden);
  const effectiveRotation = (pageRotation + rotation) % 360;
  return <div ref={wrap} className="page-wrap continuous-page" data-continuous-page={number} style={{ width: (effectiveRotation % 180 ? dimensions.height : dimensions.width) * zoom, height: (effectiveRotation % 180 ? dimensions.width : dimensions.height) * zoom }}>
    <canvas ref={canvas} aria-label={`PDF page ${number}`} />
    <PdfTextSelectionLayer data={textLayer} />
    {pageMarks.filter(mark => mark.cover).map(mark => {
      const box = coverGeometry(mark);
      const position = viewerMarkPosition({ x: box.x, y: box.y, width: box.width, size: box.height / 1.25 }, dimensions.width, dimensions.height, zoom, effectiveRotation);
      return <div key={`cover-${mark.id}`} className="source-cover" aria-hidden="true" style={{ ...position, height: box.height * zoom, rotate: `${box.rotation}deg`, transformOrigin: `0 ${box.height * zoom}px` }} />;
    })}
    {pageMarks.map(mark => <div key={mark.id} className={`mark ${mark.imageData ? 'image-mark' : ''}`} style={{ ...viewerMarkPosition(mark.imageData || mark.kind ? { ...mark, size: (mark.height ?? mark.size) / 1.25, height: mark.height ?? mark.size } : mark, dimensions.width, dimensions.height, zoom, effectiveRotation), height: mark.imageData || mark.kind ? (mark.height ?? mark.size) * zoom : undefined, color: mark.color, fontWeight: mark.bold ? 700 : 400, fontStyle: mark.italic ? 'italic' : 'normal', opacity: mark.opacity ?? 1, rotate: `${mark.rotation ?? 0}deg`, transformOrigin: `0 ${(mark.imageData || mark.kind ? (mark.height ?? mark.size) : mark.size) * zoom}px` }}>
      {mark.imageData ? <img src={`data:${mark.imageMime};base64,${mark.imageData}`} alt={mark.imageName || 'Inserted image'} draggable={false} /> : mark.script && mark.script !== 'normal' ? <span style={{ fontSize: `${mark.size * zoom * .7}px`, position: 'relative', top: `${mark.size * zoom * (mark.script === 'superscript' ? -.35 : .2)}px` }}>{mark.text}</span> : mark.text}
    </div>)}
  </div>;
}

export default function ContinuousPages({ pdf, count, zoom, rotation, marks, onVisible }: {
  pdf: PdfDocument;
  count: number;
  zoom: number;
  rotation: number;
  marks: Mark[];
  onVisible: (page: number) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useEffect(() => { setRoot(container.current?.closest('.pdf-stage') as HTMLElement | null) }, []);
  useEffect(() => {
    if (!root || !container.current) return;
    const ratios = new Map<number, number>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const number = Number((entry.target as HTMLElement).dataset.continuousPage);
        if (number) ratios.set(number, entry.intersectionRatio);
      }
      const visible = mostVisiblePage(ratios);
      if (visible !== null) onVisible(visible);
    }, { root, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    container.current.querySelectorAll<HTMLElement>('[data-continuous-page]').forEach(page => observer.observe(page));
    return () => observer.disconnect();
  }, [count, onVisible, root]);
  return <div ref={container} className="continuous-pages">
    {Array.from({ length: count }, (_, index) => <ContinuousPage key={index + 1} pdf={pdf} number={index + 1} zoom={zoom} rotation={rotation} marks={marks} root={root} />)}
  </div>;
}
