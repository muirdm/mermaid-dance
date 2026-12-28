// A program as one long line, so that a test can look for something in it no matter how it is laid out.
import { readFileSync } from 'node:fs';
export const flat = (f) =>
  readFileSync(f, 'utf8')
    .replace(/\s+/g, ' ')
    .replace(/([([]) /g, '$1')
    .replace(/,? ([)\]])/g, '$1')
    .replace(/, \}/g, ' }');
