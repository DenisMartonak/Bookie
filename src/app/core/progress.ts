import type { Book, SearchResult, Shelf } from '../models/book';

export function applyProgress(book: Book, page: number, now: number): Partial<Book> {
  if (!Number.isFinite(page)) {
    return {};
  }
  let current = Math.max(0, Math.round(page));
  if (book.totalPages !== null) {
    current = Math.min(current, book.totalPages);
  }
  const patch: Partial<Book> = { currentPage: current };

  const reachedEnd = book.totalPages !== null && current >= book.totalPages;
  if (reachedEnd && book.shelf !== 'finished') {
    patch.shelf = 'finished';
    patch.finishedAt = now;
  } else if (book.shelf === 'finished' && current < (book.totalPages ?? book.currentPage)) {
    patch.shelf = 'reading';
    patch.finishedAt = null;
  } else if (book.shelf === 'want' && current > 0) {
    patch.shelf = 'reading';
    patch.startedAt = book.startedAt ?? now;
  }
  return patch;
}

export function applyShelf(book: Book, shelf: Shelf, now: number): Partial<Book> {
  switch (shelf) {
    case 'finished':
      return {
        shelf,
        currentPage: book.totalPages ?? book.currentPage,
        finishedAt: now,
        startedAt: book.startedAt ?? now,
      };
    case 'reading':
      return { shelf, startedAt: book.startedAt ?? now, finishedAt: null };
    case 'want':
      return { shelf, finishedAt: null };
  }
}

export function newBookFromSearch(result: SearchResult, shelf: Shelf, now: number): Book {
  const finished = shelf === 'finished';
  return {
    id: result.id,
    title: result.title,
    authors: result.authors,
    coverId: result.coverId,
    totalPages: result.totalPages,
    shelf,
    currentPage: finished ? (result.totalPages ?? 0) : 0,
    rating: null,
    notes: [],
    addedAt: now,
    startedAt: shelf === 'want' ? null : now,
    finishedAt: finished ? now : null,
    updatedAt: now,
  };
}

export function progressRatio(book: Book): number | null {
  if (!book.totalPages) {
    return null;
  }
  return Math.min(1, book.currentPage / book.totalPages);
}
