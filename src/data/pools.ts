import { LISTEN, GRAMMAR, SPEAK } from './content';
import { MORE_LISTEN, MORE_GRAMMAR, MORE_SPEAK } from './more';

export const LISTEN_ALL = [...LISTEN, ...MORE_LISTEN];
export const GRAMMAR_ALL = [...GRAMMAR, ...MORE_GRAMMAR];
export const SPEAK_ALL = [...SPEAK, ...MORE_SPEAK];
