import { describe, expect, test } from 'bun:test';
import { calculateReadingTime, readingTime } from '../eleventy/build-helpers.js';

const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

describe('calculateReadingTime', () => {
  test('a footnote definition and its reference do not count', () => {
    const body = `${words(200)}[^note]\n\n[^note]: ${words(5)}\n    ${words(5)}\n`;
    expect(calculateReadingTime(body)).toBe(1);
  });
});

describe('readingTime', () => {
  const body = `${words(200)}\n\n## Appendix\n\n${words(50)}\n\n## Notes\n\n${words(50)}\n\n## Credits\n\n${words(50)}\n`;

  test('counts every section but Credits when the page names none', () => {
    expect(readingTime(body, {})).toBe(2);
  });

  test('skips sections named as non-reading or folded', () => {
    expect(readingTime(body, { nonReadingSections: ['Appendix'], foldSections: ['Notes'] })).toBe(1);
  });
});
