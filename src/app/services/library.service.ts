import type { Signal } from '@angular/core';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { DocumentData } from 'firebase/firestore';
import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';

import type { Book, Note, SearchResult, Shelf } from '../models/book';

import { AuthService } from './auth.service';
import { FIRESTORE } from '../core/firebase.client';
import { newBookFromSearch } from '../core/progress';

const SHELF_VALUES: Shelf[] = ['want', 'reading', 'finished'];

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly db = inject(FIRESTORE);
  private readonly auth = inject(AuthService);

  private readonly booksState = signal<Book[]>([]);
  private readonly loadedState = signal(false);

  readonly books = this.booksState.asReadonly();
  readonly loaded = this.loadedState.asReadonly();

  readonly byShelf = computed(() => {
    const shelves: Record<Shelf, Book[]> = { want: [], reading: [], finished: [] };
    for (const book of this.books()) {
      shelves[book.shelf].push(book);
    }
    return shelves;
  });

  constructor() {
    effect((onCleanup) => {
      const uid = this.auth.userId();
      this.booksState.set([]);
      this.loadedState.set(false);
      if (!uid) {
        return;
      }
      const unsubscribe = onSnapshot(
        collection(this.db, 'users', uid, 'books'),
        (snapshot) => {
          const books = snapshot.docs.map((d) => toBook(d.id, d.data()));
          books.sort((a, b) => b.updatedAt - a.updatedAt);
          this.booksState.set(books);
          this.loadedState.set(true);
        },
        (error) => {
          console.error('Library listener failed', error);
          this.loadedState.set(true);
        },
      );
      onCleanup(unsubscribe);
    });
  }

  bookById(id: string): Signal<Book | undefined> {
    return computed(() => this.books().find((b) => b.id === id));
  }

  has(id: string): boolean {
    return this.books().some((b) => b.id === id);
  }

  add(result: SearchResult, shelf: Shelf): void {
    const ref = this.bookRef(result.id);
    if (ref) {
      setDoc(ref, newBookFromSearch(result, shelf, Date.now())).catch(logWriteError);
    }
  }

  update(id: string, patch: Partial<Book>): void {
    const ref = this.bookRef(id);
    if (ref) {
      updateDoc(ref, { ...patch, updatedAt: Date.now() }).catch(logWriteError);
    }
  }

  remove(id: string): void {
    const ref = this.bookRef(id);
    if (ref) {
      deleteDoc(ref).catch(logWriteError);
    }
  }

  restore(book: Book): void {
    const ref = this.bookRef(book.id);
    if (ref) {
      setDoc(ref, book).catch(logWriteError);
    }
  }

  private bookRef(id: string) {
    const uid = this.auth.userId();
    return uid ? doc(this.db, 'users', uid, 'books', id) : null;
  }
}

function logWriteError(error: unknown): void {
  console.error('Saving to the library failed', error);
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function toBook(id: string, data: DocumentData): Book {
  const shelf = SHELF_VALUES.includes(data['shelf']) ? (data['shelf'] as Shelf) : 'want';
  const notes: Note[] = Array.isArray(data['notes'])
    ? data['notes'].filter(
        (n: unknown): n is Note =>
          typeof n === 'object' && n !== null && typeof (n as Note).text === 'string',
      )
    : [];
  return {
    id,
    title: typeof data['title'] === 'string' ? data['title'] : 'Untitled',
    authors: Array.isArray(data['authors'])
      ? data['authors'].filter((a: unknown): a is string => typeof a === 'string')
      : [],
    coverId: num(data['coverId']),
    totalPages: num(data['totalPages']),
    shelf,
    currentPage: num(data['currentPage']) ?? 0,
    rating: num(data['rating']),
    notes,
    addedAt: num(data['addedAt']) ?? 0,
    startedAt: num(data['startedAt']),
    finishedAt: num(data['finishedAt']),
    updatedAt: num(data['updatedAt']) ?? 0,
  };
}
