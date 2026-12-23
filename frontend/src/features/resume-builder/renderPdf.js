/**
 * Creates the resume PDF and draws PDFs onto canvases. Loaded on demand,
 * because the PDF libraries are large.
 */

import { createElement } from 'react';
import { pdf } from '@react-pdf/renderer';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import ResumeDocument from './ResumeDocument';

GlobalWorkerOptions.workerSrc = workerUrl;

export const createPdf = (resume) => pdf(createElement(ResumeDocument, resume)).toBlob();

/** Draws the pages of a PDF and returns them as canvases. */
export const drawPdf = async (blob, { width, maxPages = Infinity }) => {
  const task = getDocument({ data: await blob.arrayBuffer() });
  try {
    const doc = await task.promise;
    const canvases = [];
    for (let n = 1; n <= Math.min(doc.numPages, maxPages); n += 1) {
      const page = await doc.getPage(n);
      const scale = (width / page.getViewport({ scale: 1 }).width) * Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
      canvases.push(canvas);
    }
    return canvases;
  } finally {
    task.destroy();
  }
};
