export interface Word { id: string; w: string; m: string; e: string }
export interface Level { n: string; c: string; d: string; toeic: string }
export interface ListenItem { lv: number; s: string; c: string; o: string[]; k: string; r: string; n: string }
export interface SpeakItem { lv: number; t: string; f: string; tip: string }
export interface Scenario { g: string; n: string; samJ: string; meJ: string; you: string; me: string; place: string; flow: string }
export interface Rule { t: string; s: string; d: string; ex: [string, string][] }
export interface GrammarItem { lv: number; ja: string; en: string; pt: string }
export interface GinItem { n: number; w: string; p: string; wj: string; pj: string }
export interface Card { b: number; d: string }

export interface DayStat {
  nw: number; rv: number; ls: number; lo: number; sp: number; ss: number;
  gr?: number; go?: number; tk?: number; gn?: number; sec?: number; wq?: number;
}

export interface Types { mean?: boolean; ear?: boolean; listen?: boolean; speak?: boolean; gram?: boolean; talk?: boolean; gin?: boolean }

export interface AppState {
  v: 1;
  t: number;
  per: number;
  cards: Record<string, Card>;
  intro: Record<string, string[]>;
  streak: number;
  last: string;
  st: Record<string, DayStat>;
  lv: number;
  lp: Record<number, number>;
  spp: Record<number, number>;
  gp: Record<number, number>;
  auto: boolean;
  up: boolean;
  goal: number;
  qn: number;
  types: Types;
  ja: 'auto' | 'always' | 'off';
  rate: 'slow' | 'normal' | 'fast';
  hands: boolean;
  talkSend: 'button' | 'auto';
  shadow: boolean;
  est: string;
  gin: Record<number, Card>;
  gu: number;
  /** Word mode: chosen course, difficulty, how often each word was missed, courses made with AI. */
  course: string;
  wl: 'easy' | 'normal' | 'hard';
  miss: Record<string, number>;
  custom: import('../data/vocab').Course[];
  /** How many times each practice item has been shown (to avoid repeats). */
  seen: Record<string, number>;
}

export interface Secrets {
  provider: 'gemini' | 'anthropic';
  geminiKey: string;
  anthropicKey: string;
  model: string;
  ghToken: string;
  ghOwner: string;
  ghRepo: string;
}
