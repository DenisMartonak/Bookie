import { describe, expect, it } from 'vitest';

import type { Book } from '../models/book';

import { applyProgress, applyShelf, newBookFromSearch } from './progress';

const NOW = 1_765_000_000_000;

function book(overrides: Partial<Book> = {}): Book {
  return {
    id: 'OL1W',
    title: 'Dune',
    authors: ['Frank Herbert'],
    coverId: null,
    totalPages: 500,
    shelf: 'reading',
    currentPage: 100,
    rating: null,
    notes: [],
    addedAt: 1,
    startedAt: 1,
    finishedAt: null,
    updatedAt: 1,
    ...overrides,
  };
}

describe('reading progress rules', () => {
  it('keeps the page between 0 and the last page', () => {
    expect(applyProgress(book(), -5, NOW).currentPage).toBe(0);
    expect(applyProgress(book(), 900, NOW).currentPage).toBe(500);
    expect(applyProgress(book(), Number.NaN, NOW)).toEqual({});
  });

  it('finishes the book on the last page', () => {
    expect(applyProgress(book(), 500, NOW)).toEqual({
      currentPage: 500,
      shelf: 'finished',
      finishedAt: NOW,
    });
  });

  it('never finishes a book whose page count is unknown', () => {
    expect(applyProgress(book({ totalPages: null }), 900, NOW)).toEqual({ currentPage: 900 });
  });

  it('moves a "want to read" book to "reading" when progress starts', () => {
    const patch = applyProgress(book({ shelf: 'want', currentPage: 0, startedAt: null }), 10, NOW);
    expect(patch).toEqual({ currentPage: 10, shelf: 'reading', startedAt: NOW });
  });

  it('marks a book as read when it is moved to "finished"', () => {
    expect(applyShelf(book(), 'finished', NOW)).toMatchObject({
      currentPage: 500,
      finishedAt: NOW,
    });

    const added = newBookFromSearch(
      { id: 'OL1W', title: 'Dune', authors: [], coverId: null, totalPages: 600, year: null },
      'finished',
      NOW,
    );
    expect(added).toMatchObject({ shelf: 'finished', currentPage: 600, finishedAt: NOW });
  });
});
