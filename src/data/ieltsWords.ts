import { IeltsWordEntry } from '../types/calendar';
import { IELTS_Q1 } from './ieltsQ1';
import { IELTS_Q2 } from './ieltsQ2';
import { IELTS_Q3 } from './ieltsQ3';
import { IELTS_Q4 } from './ieltsQ4';

const RAW_WORDS = [...IELTS_Q1, ...IELTS_Q2, ...IELTS_Q3, ...IELTS_Q4];

export const IELTS_WORDS_2027: IeltsWordEntry[] = RAW_WORDS.map((item, index) => ({
  day: index + 1,
  word: item.word,
  phonetic: item.phonetic,
  pos: item.pos,
  meaning: item.meaning,
  example: item.example,
  exampleZh: item.exampleZh,
}));
