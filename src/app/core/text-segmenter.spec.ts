import { splitIntoSegments } from './text-segmenter';
import { Annotation } from '../models/annotation.model';

function makeAnnotation(start: number, end: number, id = '1'): Annotation {
  return { id, articleId: 'a1', startOffset: start, endOffset: end, color: '#f00', note: 'test' };
}

describe('splitIntoSegments', () => {
  it('should return empty array for empty content', () => {
    expect(splitIntoSegments('', [])).toEqual([]);
  });

  it('should return single segment when no annotations', () => {
    const result = splitIntoSegments('hello world', []);
    expect(result.length).toBe(1);
    expect(result[0].text).toBe('hello world');
    expect(result[0].annotations).toEqual([]);
  });

  it('should split text at annotation boundaries', () => {
    const ann = makeAnnotation(6, 11); // "world"
    const result = splitIntoSegments('hello world', [ann]);

    expect(result.length).toBe(2);
    expect(result[0].text).toBe('hello ');
    expect(result[0].annotations).toEqual([]);
    expect(result[1].text).toBe('world');
    expect(result[1].annotations).toEqual([ann]);
  });

  it('should handle overlapping annotations', () => {
    const a1 = makeAnnotation(0, 7, '1'); // "hello w"
    const a2 = makeAnnotation(6, 11, '2'); // "world"
    const result = splitIntoSegments('hello world', [a1, a2]);

    expect(result.length).toBe(3);
    // "hello " — only a1
    expect(result[0].text).toBe('hello ');
    expect(result[0].annotations.length).toBe(1);
    // "w" — both
    expect(result[1].text).toBe('w');
    expect(result[1].annotations.length).toBe(2);
    // "orld" — only a2
    expect(result[2].text).toBe('orld');
    expect(result[2].annotations.length).toBe(1);
  });

  it('should clamp out-of-bounds offsets', () => {
    const ann = makeAnnotation(-5, 100);
    const result = splitIntoSegments('abc', [ann]);

    expect(result.length).toBe(1);
    expect(result[0].text).toBe('abc');
    expect(result[0].annotations).toEqual([ann]);
  });
});
