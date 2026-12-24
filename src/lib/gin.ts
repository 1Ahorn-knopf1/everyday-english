import type { GinItem } from './types';

/** Turn a pasted YouTube-style transcript into overlapping text chunks for Claude to tidy. */
export function cleanChunks(txt: string, size = 6): string[] {
  const lines = txt.replace(/\r/g, '').split('\n').map(l => l.trim())
    .filter(l => /^\(\d+:\d+(:\d+)?\)/.test(l) || (!/^https?:/.test(l) && l.length > 40 && !/^Transcript/i.test(l)));
  const clean = lines
    .map(l => l.replace(/^\(\d+:\d+(:\d+)?\)\s*/, '').replace(/>>|\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < clean.length; i += size) out.push(clean.slice(Math.max(0, i - 1), i + size).join(' '));
  return out;
}

export const chunkPrompt = (chunk: string) => `Below is part of an automatic transcript of an English vocabulary audio for Japanese learners. Each entry is a headword, then an example phrase or sentence spoken twice. The text has speech-recognition noise and errors.
Extract the entries in order. Fix obvious recognition errors using context (for example "Seam" -> "seem", "Peace" -> "piece", "Stare" -> "stairs", "Ship and order" -> "ship an order"). Skip an entry that is cut off at the start or end of this text.
Return ONLY JSON: {"items":[{"w":"headword (lowercase unless a proper noun)","p":"the example phrase once, with correct capitalization and punctuation","wj":"short Japanese meaning of the headword as used in the phrase","pj":"natural Japanese translation of the phrase"}]}

Text:
"""${chunk}"""`;

type Raw = { w?: unknown; p?: unknown; wj?: unknown; pj?: unknown };

/** Validate Claude's items, then merge the chunks in order and drop the duplicates the chunk overlap creates. */
export function mergeItems(parts: Raw[][]): GinItem[] {
  const seen = new Set<string>();
  const items: Omit<GinItem, 'n'>[] = [];
  for (const part of parts) for (const x of part ?? []) {
    if (typeof x?.w !== 'string' || typeof x?.p !== 'string' || !x.w.trim() || !x.p.trim()) continue;
    const it = { w: x.w.trim().slice(0, 60), p: x.p.trim().slice(0, 200), wj: String(x.wj ?? '').slice(0, 60), pj: String(x.pj ?? '').slice(0, 200) };
    const k = it.w.toLowerCase() + '|' + it.p.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(k)) continue;
    seen.add(k);
    items.push(it);
  }
  return items.map((x, i) => ({ n: i + 1, ...x }));
}
