import { Injectable } from '@angular/core';

export interface TextSelection {
  start: number;
  end: number;
  selectedText: string;
}

@Injectable({ providedIn: 'root' })
export class SelectionService {
  extractFrom(container: HTMLElement): TextSelection | null {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return null;

    const range = sel.getRangeAt(0);
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
      return null;
    }

    const measureRange = document.createRange();
    measureRange.selectNodeContents(container);
    measureRange.setEnd(range.startContainer, range.startOffset);
    const start = measureRange.toString().length;

    measureRange.setEnd(range.endContainer, range.endOffset);
    const end = measureRange.toString().length;

    if (start === end) return null;

    return { start, end, selectedText: sel.toString() };
  }

  clearSelection(): void {
    window.getSelection()?.removeAllRanges();
  }
}
