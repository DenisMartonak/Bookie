import type { Book } from '../models/book';

export function finishedInYear(books: Book[], year: number): Book[] {
  return books
    .filter(
      (b) =>
        b.shelf === 'finished' &&
        b.finishedAt !== null &&
        new Date(b.finishedAt).getFullYear() === year,
    )
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
}

export function goalProgress(done: number, goal: number): number {
  if (goal <= 0) {
    return 0;
  }
  return Math.min(1, done / goal);
}

export function pagesRead(books: Book[]): number {
  return books.reduce((sum, b) => sum + b.currentPage, 0);
}

export function averageRating(books: Book[]): number | null {
  const ratings = books.map((b) => b.rating).filter((r): r is number => r !== null);
  if (ratings.length === 0) {
    return null;
  }
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
}
