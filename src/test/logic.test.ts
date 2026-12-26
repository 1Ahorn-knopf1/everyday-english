import { describe, it, expect } from 'vitest';
import { align, norm, judge, diag, isEcho } from '../lib/score';
import { cleanChunks, mergeItems } from '../lib/gin';
import { addDays, nextCard } from '../lib/util';
import { parseOut, estToLv } from '../lib/chat';

describe('pronunciation scoring', () => {
  it('normalizes words and digits', () => {
    expect(norm("Turn RIGHT, at 3!")).toEqual(['turn', 'right', 'at', 'three']);
  });
  it('marks a substituted word with what was heard', () => {
    const al = align(norm('turn right at the red light'), norm('turn light at the bread light'));
    expect(al.filter(x => !x.ok).map(x => [x.w, x.h])).toEqual([['right', 'light'], ['red', 'bread']]);
  });
  it('uses the best recognizer alternative', () => {
    const j = judge('I feel fine', ['I feel find', 'I feel fine']);
    expect(j.score).toBe(100);
    expect(j.heard).toBe('I feel fine');
  });
  it('diagnoses typical sounds', () => {
    expect(diag('right', 'light')).toBe('R');
    expect(diag('think', 'sink')).toBe('TH');
    expect(diag('very', 'berry')).toBe('V');
    expect(diag('cold', 'coal')).toBe('OTHER');
    expect(diag('want')).toBe('MISS');
  });
  it('detects the mic hearing Sam', () => {
    expect(isEcho('for here or to go', 'Sure thing! For here or to go?')).toBe(true);
    expect(isEcho('to go please', 'Sure thing! For here or to go?')).toBe(false);
  });
});

describe('spaced repetition', () => {
  it('moves up a box when right and back to tomorrow when wrong', () => {
    expect(nextCard(undefined, true, '2026-12-24')).toEqual({ b: 1, d: '2026-12-25' });
    expect(nextCard({ b: 2 }, true, '2026-12-24')).toEqual({ b: 3, d: '2026-12-31' });
    expect(nextCard({ b: 4 }, false, '2026-12-24')).toEqual({ b: 0, d: '2026-12-25' });
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('銀フレ import', () => {
  const sample = `Some title - YouTube
https://www.youtube.com/watch?v=x

Transcript:
(00:04) Begin. Begin now. Begin now. Work. I work at a school. I work at a school. Company. A new company. A new company.
(01:10) Last. >> The event will last three days. The event will last three days. [music] Need >> I need some help.`;
  it('cleans timestamps and noise into chunks', () => {
    const c = cleanChunks(sample, 6);
    expect(c.length).toBe(1);
    expect(c[0]).not.toMatch(/\(00:04\)|>>|\[music\]|youtube/i);
    expect(c[0]).toMatch(/^Begin\./);
  });
  it('merges overlapping chunks without duplicates and numbers them', () => {
    const items = mergeItems([
      [{ w: 'begin', p: 'Begin now.', wj: '始める', pj: '今始めて' }, { w: 'work', p: 'I work at a school.', wj: '働く', pj: '' }],
      [{ w: 'work', p: 'I work at a school', wj: '働く', pj: '' }, { w: 'fair', p: 'Hold a book fair.' }, { w: 'fair', p: 'Fair increases.' }, { w: 5 } as never]
    ]);
    expect(items.map(x => [x.n, x.w])).toEqual([[1, 'begin'], [2, 'work'], [3, 'fair'], [4, 'fair']]);
  });
});

describe('conversation output', () => {
  it('splits the spoken line from the feedback', () => {
    const { reply, meta } = parseOut('Sure thing! For here or to go?\n###\n```json\n{"heard":"ok","native":"Can I get a small coffee?","level":"A2"}\n```');
    expect(reply).toBe('Sure thing! For here or to go?');
    expect(meta.native).toBe('Can I get a small coffee?');
    expect(estToLv(meta.level!)).toBe(2);
  });
  it('keeps the partial line while the feedback is still streaming', () => {
    expect(parseOut('Hey there! What can I').reply).toBe('Hey there! What can I');
    expect(parseOut('Hi!\n###\n{"heard":"o').meta).toEqual({});
  });
});

describe('Gemini thinking settings', () => {
  it('asks for minimal thinking, falls back when the model refuses, and ignores thought parts', async () => {
    const { ask } = await import('../lib/ai');
    const bodies: { generationConfig: Record<string, unknown> }[] = [];
    const orig = globalThis.fetch;
    globalThis.fetch = (async (_u: string, init: { body: string }) => {
      const body = JSON.parse(init.body); bodies.push(body);
      const tc = body.generationConfig.thinkingConfig;
      if (tc?.thinkingLevel) return new Response('{"error":{"message":"thinking_level is not supported for this model"}}', { status: 400 });
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'hmm', thought: true }, { text: 'OK' }] }, finishReason: 'STOP' }] }), { status: 200 });
    }) as typeof fetch;
    try {
      const t = await ask({ provider: 'gemini', key: 'AQ.x', model: 'gemini-2.5-flash' }, [{ role: 'user', content: 'hi' }], { maxTokens: 10 });
      expect(t).toBe('OK');
      expect(bodies[0].generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'minimal' });
      expect(bodies[1].generationConfig.thinkingConfig).toEqual({ thinkingBudget: 0 });
      expect(bodies[1].generationConfig.maxOutputTokens).toBeGreaterThanOrEqual(2048);
    } finally { globalThis.fetch = orig; }
  });
  it('reports an empty answer instead of returning nothing', async () => {
    const { ask } = await import('../lib/ai');
    const orig = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({ candidates: [{ content: {}, finishReason: 'MAX_TOKENS' }] }), { status: 200 })) as typeof fetch;
    try { await expect(ask({ provider: 'gemini', key: 'AQ.x', model: 'm' }, [{ role: 'user', content: 'hi' }])).rejects.toThrow(/途中で止まりました/); }
    finally { globalThis.fetch = orig; }
  });
});

describe('AI calls never hang', () => {
  it('falls back to a normal request when the stream shows no text', async () => {
    const { ask } = await import('../lib/ai');
    const orig = globalThis.fetch;
    const urls: string[] = [];
    globalThis.fetch = (async (u: string, init: { signal?: AbortSignal }) => {
      urls.push(u);
      if (u.includes('stream')) {
        // A stream that never sends anything, until aborted.
        return new Response(new ReadableStream({ start(c) { init.signal?.addEventListener('abort', () => c.error(Object.assign(new Error('aborted'), { name: 'AbortError' }))); } }), { status: 200 });
      }
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Hi there!\n###\n{}' }] }, finishReason: 'STOP' }] }), { status: 200 });
    }) as typeof fetch;
    const vi = await import('vitest');
    vi.vi.useFakeTimers();
    try {
      let shown = '';
      const p = ask({ provider: 'gemini', key: 'AQ.x', model: 'm' }, [{ role: 'user', content: 'hi' }], { onText: t => { shown = t; } });
      await vi.vi.advanceTimersByTimeAsync(16000);
      vi.vi.useRealTimers();
      await expect(p).resolves.toBe('Hi there!\n###\n{}');
      expect(shown).toBe('Hi there!\n###\n{}');
      expect(urls.some(u => u.includes('stream'))).toBe(true);
      expect(urls.some(u => u.includes(':generateContent'))).toBe(true);
    } finally { vi.vi.useRealTimers(); globalThis.fetch = orig; }
  });
});

describe('question data', async () => {
  const { LISTEN_ALL, GRAMMAR_ALL, SPEAK_ALL } = await import('../data/pools');
  it('listening answers appear in the sentence and the choices', () => {
    for (const x of LISTEN_ALL) {
      expect(x.s.includes(x.c), x.s).toBe(true);
      expect(x.o.includes(x.c), x.s).toBe(true);
      expect(new Set(x.o).size, x.s).toBe(x.o.length);
    }
  });
  it('has no duplicate questions', () => {
    for (const [name, keys] of [['listen', LISTEN_ALL.map(x => x.s)], ['grammar', GRAMMAR_ALL.map(x => x.en)], ['speak', SPEAK_ALL.map(x => x.t)]] as const) {
      const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
      expect(dup, name).toEqual([]);
    }
  });
  it('has plenty per level', () => {
    for (let lv = 0; lv < 5; lv++) {
      expect(LISTEN_ALL.filter(x => x.lv === lv).length).toBeGreaterThanOrEqual(19);
      expect(GRAMMAR_ALL.filter(x => x.lv === lv).length).toBeGreaterThanOrEqual(14);
    }
  });
});

describe('word courses', async () => {
  const { COURSES } = await import('../data/vocab');
  const { cloze, options, overlaps, plan, spelled } = await import('../lib/words');
  const { OPENINGS } = await import('../data/openings');
  const { SCENARIOS } = await import('../data/content');
  const all = COURSES.flatMap(c => c.units.flatMap(u => u.words));
  it('has complete entries and no word in two courses', () => {
    for (const w of all) expect(!!(w.w && w.m && w.e), JSON.stringify(w)).toBe(true);
    const ids = all.map(w => w.id);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
  });
  it('new courses use the exact word in the example', () => {
    const bad = COURSES.filter(c => !['start', 'daily'].includes(c.id)).flatMap(c => c.units.flatMap(u => u.words)).filter(w => !cloze(w)).map(w => w.w);
    expect(bad).toEqual([]);
  });
  it('gives four choices with exactly one right answer', () => {
    for (const w of all) for (const en of [true, false]) {
      const o = options(w, all, en);
      expect(new Set(o).size, w.w).toBe(4);
      expect(o.filter(x => all.some(y => (en ? y.w : y.m) === x && y.id !== w.id && overlaps(y, w)) && x !== (en ? w.w : w.m)), w.w).toEqual([]);
    }
  });
  it('plans the number of questions asked for', () => {
    const steps = plan(COURSES[1].units[0].words, all, 10);
    expect(steps.filter(s => s.k !== 'intro' && s.k !== 'match').length).toBe(10);
    expect(steps.filter(s => s.k === 'intro').length).toBe(5);
  });
  it('accepts a typed answer whatever the case', () => { expect(spelled(' Wake  Up ', 'wake up')).toBe(true); expect(spelled('can’t wait', "can't wait")).toBe(true); expect(spelled('weak up', 'wake up')).toBe(false); });
  it('every scene has a built-in first line', () => { expect(SCENARIOS.map(s => s.n).filter(n => !OPENINGS[n])).toEqual([]); });
});

describe('asking the AI when a model is down', () => {
  const run = async (reply: (model: string, stream: boolean) => Response | 'hang') => {
    const { ask } = await import('../lib/ai');
    const { vi } = await import('vitest');
    const orig = globalThis.fetch; const used: string[] = [];
    globalThis.fetch = ((u: string, init: { signal: AbortSignal }) => new Promise((res, rej) => {
      const m = u.split('/models/')[1].split(':')[0]; used.push(m);
      const r = reply(m, u.includes('stream'));
      if (r === 'hang') init.signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' }))); else res(r);
    })) as unknown as typeof fetch;
    vi.useFakeTimers();
    let out = '', t = 0;
    const p = ask({ provider: 'gemini', key: 'k', model: 'mine-' + Math.random() }, [{ role: 'user', content: 'a' }], { onText: () => {} }).then(x => { out = x; }, e => { out = 'ERR ' + e.message + e.detail; });
    while (!out && t < 60) { await vi.advanceTimersByTimeAsync(1000); t++; }
    await p; vi.useRealTimers(); globalThis.fetch = orig;
    return { out, t, used };
  };
  const ok = (stream: boolean) => { const j = JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Hi!' }] }, finishReason: 'STOP' }] }); return new Response(stream ? `data: ${j}\r\n\r\n` : j); };
  it('moves on when a model accepts the request but never answers', async () => {
    const r = await run((m, s) => m.startsWith('mine') ? 'hang' : ok(s));
    expect(r.out).toBe('Hi!'); expect(r.t).toBeLessThanOrEqual(6);
  });
  it('moves on at once after 503', async () => {
    const r = await run((m, s) => m.startsWith('mine') ? new Response('{}', { status: 503 }) : ok(s));
    expect(r.out).toBe('Hi!'); expect(r.t).toBeLessThanOrEqual(1);
  });
  it('gives up with a reason when nothing answers', async () => {
    const r = await run(() => 'hang');
    expect(r.out).toMatch(/^ERR .*混み合って/); expect(r.t).toBeLessThanOrEqual(26);
  });
});
