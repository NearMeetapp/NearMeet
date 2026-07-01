export interface TextChunk {
  index: number;
  text: string;
  startOffset: number;
  endOffset: number;
}

export function chunkText(text: string, maxChars = 6000, overlap = 200): TextChunk[] {
  if (text.length <= maxChars) {
    return [{ index: 0, text, startOffset: 0, endOffset: text.length }];
  }

  const chunks: TextChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    chunks.push({
      index,
      text: text.slice(start, end),
      startOffset: start,
      endOffset: end,
    });
    if (end >= text.length) break;
    start = end - overlap;
    index += 1;
  }

  return chunks;
}

export function chunkTranscriptSegments<
  T extends { content: string; startMs: number; endMs: number },
>(segments: T[], maxSegments = 40): T[][] {
  if (segments.length <= maxSegments) return [segments];
  const batches: T[][] = [];
  for (let i = 0; i < segments.length; i += maxSegments) {
    batches.push(segments.slice(i, i + maxSegments));
  }
  return batches;
}
