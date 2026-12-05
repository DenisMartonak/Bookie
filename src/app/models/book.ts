export type Shelf = 'want' | 'reading' | 'finished';

export const SHELVES: Shelf[] = ['reading', 'want', 'finished'];

export const SHELF_LABELS: Record<Shelf, string> = {
  want: 'Want to read',
  reading: 'Reading',
  finished: 'Finished',
};

export const SHELF_SHORT_LABELS: Record<Shelf, string> = {
  want: 'To read',
  reading: 'Reading',
  finished: 'Finished',
};

export interface Note {
  text: string;
  createdAt: number;
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  coverId: number | null;
  totalPages: number | null;
  shelf: Shelf;
  currentPage: number;
  rating: number | null;
  notes: Note[];
  addedAt: number;
  startedAt: number | null;
  finishedAt: number | null;
  updatedAt: number;
}

export interface SearchResult {
  id: string;
  title: string;
  authors: string[];
  coverId: number | null;
  totalPages: number | null;
  year: number | null;
}

export interface WorkDetail {
  id: string;
  description: string | null;
}

export function coverUrl(coverId: number | null, size: 'S' | 'M' | 'L' = 'M'): string | null {
  if (coverId === null) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}
