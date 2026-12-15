import { QuoteEntry } from '../types/calendar';
import { QUOTES_Q1 } from './quotesQ1';
import { QUOTES_Q2 } from './quotesQ2';
import { QUOTES_Q3 } from './quotesQ3';
import { QUOTES_Q4 } from './quotesQ4';

const RAW_QUOTES = [...QUOTES_Q1, ...QUOTES_Q2, ...QUOTES_Q3, ...QUOTES_Q4];

export const QUOTES_2027: QuoteEntry[] = RAW_QUOTES.map((q, index) => ({
  day: index + 1,
  en: q.en,
  zh: q.zh,
  author: q.author,
}));
