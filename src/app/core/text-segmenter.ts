import { Annotation } from '../models/annotation.model';

export interface TextSegment {
  text: string;
  annotations: Annotation[];
}

export function splitIntoSegments(content: string, annotations: Annotation[]): TextSegment[] {
  if (!content.length) return [];
  if (!annotations.length) return [{ text: content, annotations: [] }];

  const breakpoints = new Set<number>([0, content.length]);

  for (const ann of annotations) {
    breakpoints.add(clamp(ann.startOffset, 0, content.length));
    breakpoints.add(clamp(ann.endOffset, 0, content.length));
  }

  const sorted = [...breakpoints].sort((a, b) => a - b);
  const segments: TextSegment[] = [];

  for (let i = 0; i < sorted.length - 1; i++) {
    const from = sorted[i];
    const to = sorted[i + 1];
    const overlapping = annotations.filter((a) => a.startOffset <= from && a.endOffset >= to);
    segments.push({ text: content.slice(from, to), annotations: overlapping });
  }

  return segments;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}
