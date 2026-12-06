import { describe, expect, it } from 'vitest';

import type { Book } from '../models/book';

import { averageRating, finishedInYear, goalProgress, pagesRead } from './stats';

function book(overrides: Partial<Book>): Book {
  return {
    id: 'x',
    title: 'Book',
    authors: [],
    coverId: null,
    totalPages: 300,
    shelf: 'finished',
    currentPage: 300,
    rating: null,
    notes: [],
    addedAt: 0,
    startedAt: null,
    finishedAt: null,
    updatedAt: 0,
    ...overrides,
  };
}

describe('reading stats', () => {
  it('counts only books finished in the given year toward the goal', () => {
    const books = [
      book({ id: 'a', finishedAt: new Date(2026, 0, 1, 0, 0).getTime() }),
      book({ id: 'b', finishedAt: new Date(2026, 5, 15).getTime() }),
      book({ id: 'c', finishedAt: new Date(2025, 11, 31, 23, 59).getTime() }),
      book({ id: 'd', shelf: 'reading', finishedAt: null }),
    ];

    const finished = finishedInYear(books, 2026);

    expect(finished.map((b) => b.id)).toEqual(['b', 'a']);
    expect(goalProgress(finished.length, 4)).toBe(0.5);
    expect(goalProgress(10, 4)).toBe(1);
    expect(goalProgress(3, 0)).toBe(0);
  });

  it('adds up pages read and averages only rated books', () => {
    const books = [
      book({ currentPage: 120, rating: 4 }),
      book({ currentPage: 80, rating: null }),
      book({ currentPage: 0, rating: 5 }),
    ];

    expect(pagesRead(books)).toBe(200);
    expect(averageRating(books)).toBe(4.5);
    expect(averageRating([book({ rating: null })])).toBeNull();
  });
});
